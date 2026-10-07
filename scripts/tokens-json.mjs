// css/ 산출물을 읽어 tokens.json 을 만든다.
//
// SCSS 가 단일 원천이고 tokens.json 은 생성물이다. 손으로 고치지 말 것.
// 이 스크립트가 CSS 를 읽는 이유는, 그래야 원천이 두 개가 되지 않기
// 때문이다 — SCSS 맵을 따로 파싱하면 방출 로직과 어긋날 수 있다.
//
// 형식은 W3C Design Tokens(DTCG). 최상위 키가 Figma 컬렉션에, semantic
// 아래의 light/dark 가 모드에 대응한다. 임포트 절차는 DESIGN.md 참고.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const skipped = []

// ── CSS 파싱 ────────────────────────────────────────────────
// 우리가 방출한 CSS 만 읽으므로 완전한 파서는 필요 없다.

function parseBlocks(css) {
	const source = css.replace(/\/\*[\s\S]*?\*\//g, '')
	const blocks = []
	const stack = []
	let buf = ''

	for (const ch of source) {
		if (ch === '{') {
			stack.push(buf.trim())
			buf = ''
		} else if (ch === '}') {
			const decls = parseDecls(buf)
			if (decls.size > 0) blocks.push({ path: [...stack], decls })
			buf = ''
			stack.pop()
		} else {
			buf += ch
		}
	}

	return blocks
}

function parseDecls(body) {
	const decls = new Map()

	for (const part of body.split(';')) {
		const at = part.indexOf(':')
		if (at === -1) continue
		const name = part.slice(0, at).trim()
		const value = part.slice(at + 1).trim()
		if (name && value) decls.set(name, value)
	}

	return decls
}

// ── 값 해석 ─────────────────────────────────────────────────
// var() 사슬을 끝까지 따라가 Figma 가 받을 수 있는 리터럴로 만든다.
// 별칭 관계는 $extensions 에 남긴다.

function resolve(value, vars, seen = new Set()) {
	const alpha = value.match(/^rgb\(\s*var\((--[\w-]+)\)\s*\/\s*([\d.]+)\s*\)$/)
	if (alpha) {
		const triplet = resolve(`var(${alpha[1]})`, vars, seen)
		return tripletToHex(triplet, Number(alpha[2]))
	}

	const ref = value.match(/^var\((--[\w-]+)\)$/)
	if (ref) {
		const name = ref[1]
		if (seen.has(name)) throw new Error(`토큰 참조가 순환한다: ${name}`)
		const next = vars.get(name)
		if (next === undefined) throw new Error(`정의되지 않은 토큰 참조: ${name}`)
		return resolve(next, vars, new Set([...seen, name]))
	}

	return value
}

function tripletToHex(triplet, alpha) {
	const channels = triplet.trim().split(/\s+/).map(Number)
	if (channels.length !== 3 || channels.some(Number.isNaN)) {
		throw new Error(`3원값을 해석할 수 없다: ${triplet}`)
	}

	const hex = channels.map((n) => n.toString(16).padStart(2, '0')).join('')
	const a = Math.round(alpha * 255)
		.toString(16)
		.padStart(2, '0')

	return `#${hex}${a}`
}

function aliasOf(value) {
	const ref = value.match(/^var\((--ny-([\w]+)-([\w]+))\)$/)
	return ref ? `{scale.${ref[2]}.${ref[3]}}` : undefined
}

// ── 토큰 분류 ───────────────────────────────────────────────

function color(value, vars, rawForAlias) {
	const token = { $type: 'color', $value: resolve(value, vars) }
	const alias = aliasOf(rawForAlias ?? value)
	if (alias) token.$extensions = { neyuki: { alias } }
	return token
}

function dimension(name, value, vars) {
	const resolved = resolve(value, vars)

	// clamp() 같은 반응형 값은 Figma 변수가 담을 수 없다. 조용히 빠지지
	// 않도록 건너뛴 목록에 남긴다.
	if (!/^-?[\d.]+(px|rem|em|%)$/.test(resolved)) {
		skipped.push(`${name}: ${resolved} (Figma 변수로 표현 불가)`)
		return null
	}

	return { $type: 'dimension', $value: resolved }
}

function fontFamily(value, vars) {
	const stack = resolve(value, vars)
		.split(',')
		.map((part) => part.trim().replace(/^["']|["']$/g, ''))
		.filter(Boolean)

	return { $type: 'fontFamily', $value: stack }
}

function cubicBezier(value) {
	const nums = value.match(/cubic-bezier\(([^)]+)\)/)
	if (!nums) {
		skipped.push(`easing: ${value} (cubic-bezier 아님)`)
		return null
	}

	return { $type: 'cubicBezier', $value: nums[1].split(',').map((n) => Number(n.trim())) }
}

// 저작한 rgb(var(...)/alpha) 그림자만 해석한다. 다른 형식은 실패로 알린다.
function shadowToken(value, vars) {
	return { $type: 'shadow', $value: value.split(', ').map(layer => {
		const match = layer.match(/^(0|-?[\d.]+px) (0|-?[\d.]+px) (0|[\d.]+px)(?: (0|-?[\d.]+px))? (rgb\(.+\))$/)
		if (!match) throw new Error(`그림자 토큰 형식: ${layer}`)
		return { color: resolve(match[5], vars), offsetX: `${Number.parseFloat(match[1])}px`, offsetY: `${Number.parseFloat(match[2])}px`, blur: `${Number.parseFloat(match[3])}px`, spread: `${Number.parseFloat(match[4] ?? '0')}px` }
	}) }
}

function set(group, key, token) {
	if (token) group[key] = token
}

// ── tokens.css 읽기 ─────────────────────────────────────────

const tokensCss = readFileSync(join(root, 'css', 'tokens.css'), 'utf8')
const blocks = parseBlocks(tokensCss)

const base = new Map()
const lightOnly = new Map()
const darkOnly = new Map()

for (const { path, decls } of blocks) {
	// 감소 모션 블록은 토큰 정의가 아니라 재정의다.
	if (path.some((p) => p.includes('prefers-reduced-motion'))) continue

	const selector = path.at(-1)
	let target = null

	if (selector === ':root') target = base
	else if (selector === ':root[data-theme=light]') target = lightOnly
	else if (selector === ':root[data-theme=dark]') target = darkOnly
	else if (selector.startsWith(':root:not(')) continue // data-theme=dark 와 같은 내용
	else throw new Error(`예상하지 못한 선택자: ${path.join(' > ')}`)

	// color-scheme 같은 일반 선언은 토큰이 아니다.
	for (const [name, value] of decls) {
		if (name.startsWith('--')) target.set(name, value)
	}
}

const lightVars = new Map([...base, ...lightOnly])
const darkVars = new Map([...base, ...darkOnly])

// ── 조립 ────────────────────────────────────────────────────

const scale = {}
const space = {}
const radius = {}
const size = {}
const duration = {}
const easing = {}
const font = {}
const layout = {}
const semantic = { light: {}, dark: {} }
const shadow = { light: {}, dark: {} }

for (const [name, value] of base) {
	const key = name.slice(2)

	if (name.endsWith('-rgb')) continue

	if (key.startsWith('ny-')) {
		const [, ramp, stop] = key.match(/^ny-([a-z]+)-(\d+)$/) ?? []
		if (!ramp) continue
		scale[ramp] ??= {}
		scale[ramp][stop] = color(value, base)
		continue
	}

	if (key.startsWith('space-')) {
		set(space, key.slice(6), dimension(name, value, base))
		continue
	}

	if (key.startsWith('dur-')) {
		set(duration, key.slice(4), { $type: 'duration', $value: resolve(value, base) })
		continue
	}

	if (key.startsWith('ease-')) {
		set(easing, key.slice(5), cubicBezier(value))
		continue
	}

	if (key === 'radius' || key.startsWith('radius-')) {
		set(radius, key === 'radius' ? 'default' : key.slice(7), dimension(name, value, base))
		continue
	}

	if (key === 'tap' || key === 'material-blur' || key.startsWith('icon-size')) {
		const alias = key === 'icon-size' ? 'icon' : key.replace('icon-size-', 'icon-')
		set(size, key === 'tap' ? 'tap' : alias, dimension(name, value, base))
		continue
	}

	if (key === 'font' || key === 'font-mono') {
		font[key === 'font' ? 'sans' : 'mono'] = fontFamily(value, base)
		continue
	}

	if (key === 'page-max' || key === 'measure' || key === 'gutter') {
		set(layout, key, dimension(name, value, base))
		continue
	}

	// 남은 것은 시맨틱 색. 그림자는 Figma 변수가 아니라 이펙트 스타일이므로
	// 여기서 다루지 않는다.
	if (key.startsWith('shadow-')) {
		shadow.light[key.slice(7)] = shadowToken(lightVars.get(name), lightVars)
		shadow.dark[key.slice(7)] = shadowToken(darkVars.get(name), darkVars)
		continue
	}

	const rawLight = lightVars.get(name)
	const rawDark = darkVars.get(name)
	semantic.light[key] = color(rawLight, lightVars, rawLight)
	semantic.dark[key] = color(rawDark, darkVars, rawDark)
}

// ── 타입 스케일 ─────────────────────────────────────────────
// type.css 의 .ny-* 클래스를 DTCG typography 합성 토큰으로 옮긴다.
// clamp() 크기는 최대값(데스크톱 값)을 쓰고 원식은 $extensions 에 남긴다.

const typography = {}
const typeCss = readFileSync(join(root, 'css', 'type.css'), 'utf8')

for (const { path, decls } of parseBlocks(typeCss)) {
	const name = path.at(-1).match(/^\.ny-([\w-]+)$/)?.[1]
	if (!name) continue

	const rawSize = decls.get('font-size')
	const clamp = rawSize.match(/^clamp\(([^,]+),[^,]+,([^)]+)\)$/)
	const fontSize = clamp ? clamp[2].trim() : rawSize

	const value = {
		fontFamily: fontFamily(decls.get('font-family'), base).$value,
		fontSize,
		fontWeight: Number(decls.get('font-weight')),
		lineHeight: Number(decls.get('line-height')),
	}

	const tracking = decls.get('letter-spacing')
	if (tracking) value.letterSpacing = tracking

	typography[name] = { $type: 'typography', $value: value }

	if (clamp) {
		typography[name].$extensions = { neyuki: { responsive: rawSize } }
	}
}

// ── 출력 ────────────────────────────────────────────────────

const out = {
	$description:
		'neyuki 디자인 토큰. css/ 산출물에서 생성된다 — 손으로 고치지 말 것. 원천은 src/ 의 SCSS 다.',
	semantic: {
		$description: 'Figma 컬렉션 하나 + light/dark 두 모드로 임포트한다.',
		...semantic,
	},
	scale: {
		$description: '내부용 램프. 제품 UI 는 참조하지 않는다.',
		...scale,
	},
	shadow,
	space,
	radius,
	size,
	duration,
	easing,
	font,
	layout,
	typography,
}

writeFileSync(join(root, 'tokens.json'), `${JSON.stringify(out, null, '\t')}\n`)

const counts = [
	`semantic ${Object.keys(semantic.light).length}×2`,
	`scale ${Object.values(scale).reduce((n, r) => n + Object.keys(r).length, 0)}`,
	`space ${Object.keys(space).length}`,
	`typography ${Object.keys(typography).length}`,
]

console.log(`tokens.json 생성: ${counts.join(', ')}`)

if (skipped.length > 0) {
	console.log('건너뛴 토큰:')
	for (const line of skipped) console.log(`  - ${line}`)
}
