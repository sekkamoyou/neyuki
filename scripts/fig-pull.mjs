// neyuki.fig 에서 편집된 변수를 읽어 SCSS 맵으로 되돌린다.
//
//   node scripts/fig-pull.mjs           바뀐 것만 보고한다 (쓰지 않음)
//   node scripts/fig-pull.mjs --write   tier A 를 SCSS 에 반영한다
//
// tier A 는 맵의 잎 값이라 의도가 하나뿐이므로 기계적으로 반영한다.
// tier B 는 사람 판단이 필요하다 — 시맨틱 값이 바뀌었을 때 램프를 옮기려는
// 것인지 매핑을 바꾸려는 것인지 알 수 없고, 어느 쪽이든 대비를 다시 재야 한다.
//
// 반영 후에는 npm run build 로 css/ 와 tokens.json 을 다시 내고, 문서 사이트
// /tokens 의 대비 표로 AA 를 확인할 것.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

import { buildCollections, rgbaToHex, cleanNumber, MODE_LIGHT, MODE_DARK } from './fig-vars.mjs'
import { evalInFig } from './fig-cli.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const write = process.argv.includes('--write')
const figPath = join(root, 'neyuki.fig')

if (!existsSync(figPath)) {
	console.error('fig-pull: neyuki.fig 이 없다. 먼저 node scripts/fig-push.mjs 를 돌릴 것.')
	process.exit(1)
}

const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'))
const { collections, origins } = buildCollections(tokens)

// ── 읽기 ────────────────────────────────────────────────────
// 변수 ID 와 modeId 는 저장/로드마다 바뀌므로 전부 이름으로 뽑는다.

const actual = evalInFig(
	figPath,
	`
// 공식 문서에 나온 figma.* 변수 API 만 쓴다.
const out = {};
const collectionOf = {};
for (const col of figma.getLocalVariableCollections()) {
  const modeName = Object.fromEntries(col.modes.map(m => [m.modeId, m.name]));
  collectionOf[col.id] = { name: col.name, modeName };
}

for (const v of figma.getLocalVariables()) {
  const col = collectionOf[v.variableCollectionId] || collectionOf[v.collectionId];
  if (!col) continue;
  out[v.name] = {
    collection: col.name,
    type: v.type,
    values: Object.fromEntries(
      Object.entries(v.valuesByMode).map(([id, val]) => [col.modeName[id] || id, val])
    ),
  };
}

return out;
`
)

// ── 비교 ────────────────────────────────────────────────────

const expected = new Map()
for (const c of collections) {
	for (const v of c.variables) expected.set(v.name, { ...v, collection: c.name })
}

const changes = []
const missing = []
const added = []
const detached = []

for (const [name, spec] of expected) {
	const got = actual[name]

	if (!got) {
		missing.push(name)
		continue
	}

	for (const [mode, want] of Object.entries(spec.values)) {
		const raw = got.values[mode]

		// 별칭은 .fig 쓰기에서 소실된다. 앱에서 변수를 fill 에 묶었다가
		// 저장한 경우 null 로 돌아올 수 있으므로 변경이 아니라 경고로 다룬다.
		if (raw === null || raw === undefined) {
			detached.push(`${name} [${mode}]`)
			continue
		}

		const have = spec.type === 'COLOR' ? rgbaToHex(raw) : cleanNumber(raw)
		const wantNorm = spec.type === 'COLOR' ? want.toLowerCase() : want

		if (String(have) === String(wantNorm)) continue

		const origin = origins.get(name)

		// 캔버스 단위와 SCSS 단위가 다른 토큰이 있다(행간은 % 로 싣는다).
		// 보고는 캔버스 값으로, 반영은 SCSS 값으로 한다.
		const toScss = origin?.scale ? cleanNumber(have / origin.scale) : have

		changes.push({ name, mode, from: wantNorm, to: have, toScss, origin })
	}
}

for (const name of Object.keys(actual)) {
	if (!expected.has(name)) added.push(name)
}

if (changes.length === 0 && missing.length === 0 && added.length === 0 && detached.length === 0) {
	console.log('fig-pull: 변경 없음. neyuki.fig 이 현재 토큰과 일치한다.')
	process.exit(0)
}

// ── SCSS 맵 편집 ────────────────────────────────────────────
// 맵 하나를 열고 path 를 따라 내려가 잎 값만 제자리 치환한다.
// 구조를 건드리지 않으므로 주석과 서식이 그대로 남는다.

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&')

function closeParen(source, open) {
	let depth = 0
	for (let i = open; i < source.length; i += 1) {
		if (source[i] === '(') depth += 1
		else if (source[i] === ')') {
			depth -= 1
			if (depth === 0) return i
		}
	}
	throw new Error('짝이 맞는 ) 를 찾지 못했다')
}

/** [from, to) 범위에서 `key:` 선언의 값 시작 위치를 찾는다. 인용부호는 있어도 없어도 된다. */
function findEntry(source, from, to, key) {
	const re = new RegExp(`(^|\\n)[\\t ]*(?:'${esc(key)}'|"${esc(key)}"|${esc(key)})[\\t ]*:`, 'g')
	re.lastIndex = from

	let m
	while ((m = re.exec(source)) !== null) {
		if (m.index >= to) break
		return { valueStart: m.index + m[0].length }
	}

	return null
}

function replaceLeaf(source, mapName, path, nextValue) {
	const mapAt = source.indexOf(`${mapName}:`)
	if (mapAt === -1) throw new Error(`${mapName} 을 찾지 못했다`)

	let from = source.indexOf('(', mapAt)
	let to = closeParen(source, from)

	for (const key of path.slice(0, -1)) {
		const entry = findEntry(source, from, to, key)
		if (!entry) throw new Error(`${mapName} 안에서 ${key} 를 찾지 못했다`)
		from = source.indexOf('(', entry.valueStart)
		to = closeParen(source, from)
	}

	const leaf = findEntry(source, from, to, path[path.length - 1])
	if (!leaf) throw new Error(`${mapName}.${path.join('.')} 을 찾지 못했다`)

	// 값은 다음 콤마 또는 닫는 괄호까지다. 주석은 값 뒤에 오므로 건드리지 않는다.
	const rest = source.slice(leaf.valueStart, to)
	const stop = rest.search(/[,)]/)
	const end = leaf.valueStart + (stop === -1 ? rest.length : stop)

	return {
		source: `${source.slice(0, leaf.valueStart)} ${nextValue}${source.slice(end)}`,
		before: source.slice(leaf.valueStart, end).trim()
	}
}

function scssValue(value, origin) {
	if (origin.map === '$ramps') return String(value).toLowerCase()
	const raw = origin.unit ? `${value}${origin.unit}` : String(value)
	return origin.quoted ? `'${raw}'` : raw
}

// ── 보고 ────────────────────────────────────────────────────

const tierA = changes.filter((c) => c.origin?.tier === 'A')
const tierB = changes.filter((c) => c.origin?.tier === 'B')

function report(title, rows, extra = () => '') {
	if (rows.length === 0) return
	console.log(`\n${title}`)
	for (const c of rows) {
		const mode = c.mode && c.mode !== 'Value' ? ` [${c.mode}]` : ''
		console.log(`  ${c.name}${mode}  ${c.from} → ${c.to}${extra(c)}`)
	}
}

report(
	`tier A — SCSS 에 반영한다 (${tierA.length}건)`,
	tierA,
	(c) =>
		`   ${c.origin.file} ${c.origin.map}.${c.origin.path.join('.')}` +
		(c.origin.scale ? ` → ${c.toScss}` : '')
)

report(`tier B — 사람 판단이 필요하다 (${tierB.length}건)`, tierB, (c) => {
	if (c.origin.kind === 'semantic') {
		const alias = c.origin.alias?.[c.mode === MODE_DARK ? MODE_DARK : MODE_LIGHT]
		return `   현재 ${alias ?? '리터럴'} 을 가리킨다`
	}
	if (c.origin.responsive) return `   clamp 식: ${c.origin.responsive}`
	return ''
})

if (detached.length > 0) {
	console.log(`\n값이 비어 있는 변수 (${detached.length}건) — 별칭은 .fig 에 남지 않는다:`)
	console.log(`  ${detached.slice(0, 12).join(', ')}${detached.length > 12 ? ' …' : ''}`)
	console.log('  변수 패널에서 리터럴 값으로 다시 넣어야 읽힌다.')
}

if (missing.length > 0) {
	console.log(`\nneyuki.fig 에 없는 변수 (${missing.length}건) — node scripts/fig-push.mjs 로 다시 심을 것:`)
	console.log(`  ${missing.slice(0, 12).join(', ')}${missing.length > 12 ? ' …' : ''}`)
}

if (added.length > 0) {
	console.log(`\nneyuki.fig 에만 있는 변수 (${added.length}건) — 시스템에 없는 토큰이다. 무시한다:`)
	console.log(`  ${added.slice(0, 12).join(', ')}${added.length > 12 ? ' …' : ''}`)
}

if (tierB.length > 0) {
	console.log(
		'\ntier B 를 반영하려면: 램프를 옮길 것인지(그 정지점을 쓰는 모든 토큰이 바뀐다)' +
			'\n시맨틱 매핑을 다른 정지점으로 바꿀 것인지 정한 뒤 SCSS 를 직접 고친다.' +
			'\n어느 쪽이든 반영 후 대비를 다시 잴 것.'
	)
}

if (!write) {
	console.log(`\n반영하려면 --write 를 붙일 것 (tier A ${tierA.length}건).`)
	process.exit(0)
}

if (tierA.length === 0) {
	console.log('\n반영할 tier A 변경이 없다.')
	process.exit(0)
}

// ── 반영 ────────────────────────────────────────────────────

const files = new Map()
const applied = []

for (const c of tierA) {
	const { file, map, path } = c.origin
	if (!files.has(file)) files.set(file, readFileSync(join(root, file), 'utf8'))

	const next = scssValue(c.toScss, c.origin)
	const result = replaceLeaf(files.get(file), map, path, next)
	files.set(file, result.source)
	applied.push(`${file} ${map}.${path.join('.')}: ${result.before} → ${next}`)
}

for (const [file, source] of files) writeFileSync(join(root, file), source)

console.log(`\n반영 완료 (${applied.length}건):`)
for (const line of applied) console.log(`  ${line}`)
console.log('\n이제 npm run build 를 돌리고, 문서 사이트 /tokens 의 대비 표로 AA 를 확인할 것.')
