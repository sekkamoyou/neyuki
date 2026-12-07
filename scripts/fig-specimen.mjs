// neyuki.fig 캔버스에 시스템 표본을 그린다.
//
//   node scripts/fig-specimen.mjs
//
// --offline은 설치 서체로 파일만 생성한다. 앱의 미저장 편집은 먼저 저장한다.
//
// ── 값을 변수에 묶는다 ──────────────────────────────────────
//
// 노드의 채움, 테두리, 모서리 반경, 너비, 글자 크기 등을 변수에 연결한다.
// 연결은 .fig에 저장된다. 표본의 크기와 배치를 갱신하려면 다시 생성한다.
//
// JSX 리터럴과 변수 바인딩을 함께 기록하고 저장 후 다시 읽어 검증한다.
//
// 저장 과정에서 변수 별칭이 유실되므로 Semantic에는 실제 값을 기록한다(DESIGN.md).
//
// Semantic 컬렉션에 Light/Dark 모드가 있으므로 한 패널만으로도 모드 전환이
// 되지만, 두 모드를 나란히 보는 편이 비교에 낫다.

import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

import { withSession, call, callJson } from './fig-mcp.mjs'
import { authoredLineHeight, figRuntime, normalizeComponentMetadata, prepareFigLayout } from './fig-cli.mjs'
import { patchFigCompatibility } from './fig-compat.mjs'
import { checkSpecimen } from './fig-specimen-check.mjs'
import { buildLibrary } from './fig-library.mjs'
import { buildMaterialExamples } from './fig-material-examples.mjs'
import { refreshNodes, syncTextReferences } from './fig-refresh.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const figPath = join(root, 'neyuki.fig')
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'))

const PAGE = 'neyuki'
const num = (v) => Number.parseFloat(v)

// 캔버스 표본의 서체. 앱이 아는 폰트 중 앞선 것을 고른다.
// 웹폰트로 쓰는 Pretendard JP 가 시스템에 설치돼 있지 않으면 앱이 모른다.
// 그 경우 Apple SD Gothic Neo 로 떨어진다 — neyuki
// --font 스택에 실제로 들어 있는 한글 폰트라 시스템 렌더에 가깝다.
// 정적 Pretendard JP 를 가변보다 앞에 둔다. 가변 폰트는 weight 축이
// 일관되게 적용되지 않아 일부 한글 글자가 속 빈 윤곽으로 렌더됐다.
const FONT_PREFERENCE = [
	'Pretendard JP',
	'Pretendard JP Variable',
	'Pretendard',
	'Apple SD Gothic Neo',
	'Noto Sans CJK JP',
	'Hiragino Sans'
]

let FONT = null
let MONO = null
const fontAttr = (name = 'caption') => ` font="${['meta-label', 'data-value'].includes(name) ? MONO : FONT}"`
const typeAttrs = (name) => {
	const v = tokens.typography[name].$value
	return `lineHeight={${num(v.fontSize) * v.lineHeight}} letterSpacing={${num(v.letterSpacing ?? '0') * num(v.fontSize)}}${fontAttr(name)}`
}

/** 8자리 hex(알파)를 표면 위에 합성해 6자리로 만든다 — 캔버스는 알파를 섞지 않는다. */
function flatten(hex, over) {
	if (hex.length !== 9) return hex
	const ch = (s, i) => Number.parseInt(s.slice(i, i + 2), 16)
	const a = ch(hex.slice(1), 6) / 255
	const mix = (i) => Math.round(ch(hex.slice(1), i) * a + ch(over.slice(1), i) * (1 - a))
	return `#${[0, 2, 4].map((i) => mix(i).toString(16).padStart(2, '0')).join('')}`
}

function theme(mode) {
	const t = Object.fromEntries(
		Object.entries(tokens.semantic[mode])
			.filter(([k]) => !k.startsWith('$'))
			.map(([k, v]) => [k, v.$value])
	)
	// 알파 토큰은 놓이는 표면 위에 미리 합성한다.
	for (const k of ['accent-soft', 'accent-ring', 'ok-soft', 'warn-soft', 'danger-soft']) {
		t[k] = flatten(t[k], t.surface)
	}
	return t
}

// 섹션이 자기 내용에 hug 하면 섹션마다 폭이 달라 오른쪽 끝이 들쭉날쭉해진다.
// 가장 넓은 내용(램프)에서 공통 폭을 계산해 모든 섹션을 같은 폭으로 맞춘다.
const RAMP_CELL = 44
const rampStops = Math.max(
	...Object.entries(tokens.scale)
		.filter(([r]) => !r.startsWith('$'))
		.map(([, stops]) => Object.keys(stops).filter((k) => !k.startsWith('$')).length)
)

const space = (n) => num(tokens.space[n].$value)
const radius = (k) => num(tokens.radius[k].$value)
const type = (name) => {
	const v = tokens.typography[name].$value
	// Menlo에는 Medium이 없다. CSS의 500 대체 동작과 같이 Regular를 기록한다.
	const weight = MONO === 'Menlo' && v.fontFamily.includes('ui-monospace') && v.fontWeight === 500 ? 400 : v.fontWeight
	return { size: num(v.fontSize), weight }
}

// 램프 한 줄 + 섹션 padding + 패널 padding
const SECTION_W = rampStops * RAMP_CELL + (rampStops - 1) + 2 * space('8')
const PANEL_W = SECTION_W + 2 * space('12')

// ── JSX 조립 ────────────────────────────────────────────────
// 문서화된 prop 만 쓴다: w h flex gap p bg rounded stroke size weight color
// items justify (openpencil.dev/programmable/jsx-renderer)

const esc = (s) => String(s).replace(/[{}<>]/g, '')

// ── 바인딩 수집 ─────────────────────────────────────────────
// 노드 이름, 필드, 변수를 모아 두고 렌더링이 끝나면 이름으로 노드를 찾아 연결한다.

let bindings = []

/** 고유 이름을 붙이고 바인딩을 등록한다. JSX 의 name 속성값을 돌려준다. */
function bound(name, fields) {
	for (const [field, variable] of Object.entries(fields)) {
		if (variable) bindings.push({ name, field, variable })
	}
	return name
}

const label = (text, c, t = 'caption', v = null, id = null, width = null, weight = type(t).weight) =>
	`<Text ${id ? `name="${bound(id, { fill: v, fontSize: `type-${t}-size` })}" ` : ''}${width ? `w={${width}} textAutoResize="height"` : 'textAutoResize="width"'} size={${type(t).size}} weight={${weight}} color="${c}"${typeAttrs(t)}>{${JSON.stringify(esc(t === 'meta-label' ? text.toUpperCase() : text))}}</Text>`

function swatch(name, value, t) {
	const chip = bound(`sw/${name}`, {
		fill: name,
		stroke: 'border-strong',
		cornerRadius: 'radius-sm'
	})
	return `<Frame w={128} h="hug" flex="col" gap={${space('1')}}>
  <Frame name="${chip}" w={128} h={56} bg="${value}" rounded={${radius('sm')}} stroke="${t['border-strong']}" />
  ${label(name, t['text-2'], 'caption', 'text-2', `swl/${name}`)}
</Frame>`
}

function section(title, t, children) {
	const id = bound(`sec/${title}`, {
		fill: 'surface',
		stroke: 'border',
		cornerRadius: 'radius',
		itemSpacing: 'space-6'
	})
	return `<Frame name="${id}" w="fill" h="hug" flex="col" gap={${space('6')}} p={${space('8')}} bg="${t.surface}" rounded={${radius('default')}} stroke="${t.border}">
  ${label(title, t.text, 'section-title', 'text', `sect/${title}`)}
  ${children}
</Frame>`
}

const row = (kids, gap = space('2'), items = 'start') =>
	`<Frame name="row" w="hug" h="hug" flex="row" gap={${gap}} items="${items}">${kids}</Frame>`

const col = (kids, gap = space('2')) =>
	`<Frame name="group" w="hug" h="hug" flex="col" gap={${gap}}>${kids}</Frame>`

function chunk(items, size) {
	const out = []
	for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
	return out
}

const SAMPLES = {
	'display-lede': '겨울을 지나 남는 층 — The base that outlasts',
	'page-title': '토큰만 나누지 않는다',
	'section-title': '대비 실측값 · Measured contrast',
	'feed-title': '램프를 직접 참조하지 않는 이유',
	'card-title': '오버라이드 계약 (Override contract)',
	'article-body': '根雪는 겨울을 지나 남아 다음 눈을 받치는 바닥층이다. 같은 디자인 언어가 다양한 프로젝트의 바탕이 된다.\nThe base that outlasts winter supports the next layer of snow.\n根雪は冬を越えて残り、次に積もる雪を支える。',
	'ui-body': '컨트롤과 UI 문구의 기본 크기. Default interface copy.\n名前を入力して、変更を保存する。',
	caption: '보조 설명과 캡션. Notes and captions.',
	'meta-label': 'UPDATED · YYYY-MM-DD',
	'data-value': '1,120 / 540'
}

function button(key, text, t, vars, state = 'default', small = false) {
	const base = vars.base ?? vars.bg
	const box = bound(`btn/${key}`, {
		fill: base,
		'fills/1/color': vars.base ? vars.bg : null,
		stroke: vars.stroke,
		cornerRadius: 'radius-sm',
		height: small ? 'space-8' : 'tap',
		itemSpacing: 'space-1-5'
	})
	const lbl = bound(`btnt/${key}`, { fill: vars.fg, fontSize: small ? 'type-caption-size' : 'type-ui-body-size' })
	// CSS 는 padding: 0 var(--space-4) — 세로 padding 이 없고 높이는 --tap 이
	// 만든다. 균일 p 를 쓰면 세로가 과제약되어 여백이 어긋난다.
	return `<Frame name="${box}" w="hug" h={${small ? space('8') : num(tokens.size.tap.$value)}} flex="row" items="center" justify="center" gap={${space('1-5')}} px={${space(small ? '3' : '4')}} ${base ? `bg="${t[base]}"` : ''} rounded={${radius('sm')}} ${vars.stroke ? `stroke="${t[vars.stroke]}"` : ''}>
  <Text name="${lbl}" size={${type(small ? 'caption' : 'ui-body').size}} weight={600} color="${t[vars.fg]}"${typeAttrs(small ? 'caption' : 'ui-body')}>${esc(text)}</Text>
</Frame>`
}

/**
 * 칩과 배지는 padding·높이 모델이 다르다(CSS 기준).
 *   .ny-chip  — padding: 0 var(--space-3),          min-height: --tap
 *   .ny-badge — padding: var(--space-0-5) var(--space-2), 높이는 내용이 만든다
 */
function pill(key, text, t, vars, shape) {
	const isChip = shape === 'chip'
	const box = bound(`pill/${key}`, {
		fill: vars.bg,
		stroke: isChip ? vars.stroke : null,
		cornerRadius: isChip ? 'radius-pill' : 'radius-img',
		...(isChip ? { height: 'tap' } : {})
	})
	const lbl = bound(`pillt/${key}`, {
		fill: vars.fg,
		fontSize: 'type-caption-size'
	})
	const size = type('caption').size
	const box2 = isChip
		? `h={${num(tokens.size.tap.$value)}} px={${space('3')}}`
		: `h="hug" px={${space('2')}} py={${space('0-5')}}`

	return `<Frame name="${box}" w="hug" ${box2} flex="row" items="center" justify="center" bg="${t[vars.bg]}" rounded={${radius(isChip ? 'pill' : 'img')}} ${isChip ? `stroke="${t[vars.stroke]}"` : ''} opacity={${key.endsWith('/disabled') ? 0.5 : 1}}>
  <Text name="${lbl}" size={${size}} weight={600} color="${t[vars.fg]}"${typeAttrs('caption')}>${esc(text)}</Text>
</Frame>`
}

// 본체만 자동 레이아웃에 참여한다. 링은 크기 측정 후 절대 위치로 얹는다.
function focusRing(content) {
	return `<Frame name="focus-ring" w="hug" h="hug" flex="row">${content}</Frame>`
}

// 고정 폭 표본의 국문만 실측 어절 줄바꿈으로 기록한다.
// 편집으로 폭·서체가 바뀌면 표본을 다시 생성한다.
function wrapKorean(node, measure) {
	return node.text.split('\n').map((paragraph) => {
		if (!/[가-힣]/u.test(paragraph)) return paragraph
		const lines = []
		let line = ''
		for (const word of paragraph.split(/\s+/u)) {
			const candidate = line ? `${line} ${word}` : word
			const size = measure({ ...node, text: candidate }, 1e6)
			if (!size) throw new Error(`줄바꿈용 서체 측정 실패: ${node.name}`)
			if (line && size.width > node.width) { lines.push(line); line = word }
			else line = candidate
		}
		return [...lines, line].join('\n')
	}).join('\n')
}

const STATES = ['default', 'hover', 'pressed', 'focus', 'disabled']

function buttonStates(t) {
	return ['primary', 'secondary', 'danger'].map((variant) => col(
		label(`button / ${variant}`, t['text-2']) + row(STATES.map((state) => {
			const active = state === 'hover' || state === 'pressed'
			const vars = state === 'disabled'
				? { bg: 'surface-2', fg: 'text-3', stroke: 'border' }
				: variant === 'primary'
				? { bg: state === 'hover' ? 'accent-hover' : state === 'pressed' ? 'accent-press' : 'accent', fg: 'text-on-fill', stroke: null }
				: variant === 'secondary'
					? { bg: state === 'pressed' ? 'control-press' : state === 'hover' ? 'control-hover' : 'surface', base: active ? 'surface' : null, fg: 'text', stroke: 'border' }
					: { bg: active ? 'danger' : 'danger-soft', fg: active ? 'danger-on-fill' : 'danger', stroke: null }
			const control = button(`${variant}/${state}`, '변경 저장', t, vars, state)
			return col(label(state, t['text-2']) + (state === 'focus' ? focusRing(control) : control))
		}).join(''), space('4'))
	)).join('')
}

function chipStates(t) {
	return chunk(['off', 'on', 'hover', 'pressed', 'focus', 'disabled', 'on/hover', 'on/pressed', 'on/focus', 'on/disabled'], 5).map((group) => row(group.map((state) => {
		const selected = state === 'on' || state.startsWith('on/')
		const active = state.endsWith('hover') || state.endsWith('pressed')
		const vars = {
			bg: selected ? 'accent-soft' : state === 'pressed' ? 'surface-2' : 'surface',
			fg: selected ? 'accent-text' : active ? 'text' : 'text-2',
			stroke: active ? 'accent' : selected ? 'accent-ring' : 'border-strong'
		}
		const control = pill(`state/${state}`, '필터', t, vars, 'chip')
		return col(label(state, t['text-2']) + (state.endsWith('focus') ? focusRing(control) : control))
	}).join(''), space('4'))).join('')
}

function field(state, t, key = state, control = 'input') {
	const invalid = state.startsWith('error')
	const focus = state.endsWith('focus')
	const bg = state === 'disabled' ? 'surface-2' : 'surface'
	const stroke = invalid ? 'danger' : focus || state === 'hover' ? 'accent' : 'border-strong'
	const id = `fld/${key}`
	const hasValue = ['filled', 'readonly'].includes(state)
	const input = `<Frame name="${bound(`${id}/input`, { fill: bg, stroke, cornerRadius: 'radius-sm', height: control === 'textarea' ? 'space-24' : 'tap' })}" w={280} h={${control === 'textarea' ? space('24') : num(tokens.size.tap.$value)}} flex="row" items="${control === 'textarea' ? 'start' : 'center'}" ${control === 'textarea' ? `py={${space('2')}}` : ''} px={${space('3')}} bg="${t[bg]}" rounded={${radius('sm')}} stroke="${t[stroke]}">
  ${label(hasValue ? state === 'readonly' ? '고정값' : 'neyuki' : control === 'select' ? '선택하세요' : '입력하세요', t[hasValue ? 'text' : 'text-3'], 'ui-body', hasValue ? 'text' : 'text-3', `${id}/placeholder`)}
</Frame>`
	return `<Frame name="${id}" w="hug" h="hug" flex="col" gap={${space('1-5')}}>
  ${label(state, t['text-2'])}
  ${label('표시 이름', t['text-2'], 'caption', 'text-2', `${id}/label`, null, 600)}
  ${focus ? focusRing(input) : input}
  ${label(invalid ? '이름을 입력해 주세요.' : '피드에 표시할 이름을 입력해 주세요.', t[invalid ? 'danger' : 'text-3'], 'caption', invalid ? 'danger' : 'text-3', `${id}/hint`)}
</Frame>`
}

function panel(mode) {
	const t = theme(mode)
	const semanticNames = Object.keys(tokens.semantic.light).filter((k) => !k.startsWith('$'))

	const semantic = section(
		'Semantic',
		t,
		chunk(semanticNames, 6)
			.map((names) => row(names.map((n) => swatch(n, t[n], t)).join('')))
			.join('')
	)

	const ramps = section(
		'Scale ramps',
		t,
		Object.entries(tokens.scale)
			.filter(([r]) => !r.startsWith('$'))
			.map(([ramp, stops]) => {
				const cells = Object.entries(stops)
					.filter(([s]) => !s.startsWith('$'))
					.map(([stop, tok]) => {
						const id = bound(`ramp/${ramp}-${stop}`, { fill: `ny-${ramp}-${stop}`, stroke: 'border' })
						return `<Frame name="${id}" w={${RAMP_CELL}} h={40} bg="${tok.$value}" stroke="${t.border}" />`
					})
					.join('')
				return col(`${label(`ny-${ramp}`, t['text-3'], 'meta-label')}${row(cells, 1)}`, space('1'))
			})
			.join('')
	)

	const spacing = section(
		'Spacing',
		t,
		Object.keys(tokens.space)
			.filter((s) => !s.startsWith('$'))
			.sort((a, b) => space(a) - space(b))
			.map((step) =>
				row(
					`<Text name="${bound(`spl/${step}`, { fill: 'text-2' })}" w={88} size={${type('caption').size}} color="${t['text-2']}"${fontAttr()}>space-${step}</Text>` +
						`<Frame name="${bound(`sp/${step}`, { width: `space-${step}`, fill: 'accent-soft', stroke: 'accent' })}" w={${space(step)}} h={10} bg="${t['accent-soft']}" stroke="${t.accent}" />`,
					space('3'),
					'center'
				)
			)
			.join('')
	)

	const typeSection = section(
		'Type',
		t,
		Object.keys(tokens.typography)
			.filter((n) => !n.startsWith('$'))
			.map((name) => {
				const { size, weight } = type(name)
				const cvar = name === 'caption' ? 'text-2' : name === 'meta-label' ? 'text-3' : 'text'
				const color = t[cvar]
				return col(
					label(name, t['text-3'], 'meta-label', 'text-3', `tl/${name}`) +
						`<Text name="${bound(`ts/${name}`, { fill: cvar, fontSize: `type-${name}-size` })}"${['article-body', 'ui-body'].includes(name) ? ` w={${num(tokens.layout.measure.$value)}} textAutoResize="height"` : ' textAutoResize="width"'} size={${size}} weight={${weight}} color="${color}"${typeAttrs(name)} text={${JSON.stringify(SAMPLES[name] ?? name)}} />`,
					space('1')
				)
			})
			.join('')
	)

	const primitives = section(
		'Primitives',
		t,
		[
			col(
				label('button', t['text-3'], 'meta-label') +
					row(
						button('primary', '주 행위', t, { bg: 'accent', fg: 'text-on-fill', stroke: null }) +
							button('secondary', '보조', t, { bg: 'surface', fg: 'text', stroke: 'border' }) +
							button('danger', '삭제', t, { bg: 'danger-soft', fg: 'danger', stroke: null }) +
							button('small', '밀집 · sm', t, { bg: 'accent', fg: 'text-on-fill', stroke: null }, 'default', true),
						space('2'),
						'center'
					),
				space('2')
			),
			col(
				label('chip · badge', t['text-3'], 'meta-label') +
					row(
						pill('on', '켜짐', t, { bg: 'accent-soft', fg: 'accent-text', stroke: 'accent-ring' }, 'chip') +
							pill('off', '꺼짐', t, { bg: 'surface', fg: 'text-2', stroke: 'border-strong' }, 'chip') +
							pill('ok', 'OK', t, { bg: 'ok-soft', fg: 'ok', stroke: 'ok-soft' }, 'badge') +
							pill('warn', 'WARN', t, { bg: 'warn-soft', fg: 'warn', stroke: 'warn-soft' }, 'badge') +
							pill('error', 'ERROR', t, { bg: 'danger-soft', fg: 'danger', stroke: 'danger-soft' }, 'badge'),
						space('2'),
						'center'
					),
				space('2')
			),
			field('default', t, 'sample'),
			col(
				label('divider', t['text-3'], 'meta-label') +
					`<Frame name="${bound('div/1', { fill: 'border' })}" w={280} h={1} bg="${t.border}" />`,
				space('2')
			)
		].join('')
	)
	const states = section('States', t,
		buttonStates(t) + label('chip / aria-pressed', t['text-2']) + chipStates(t) +
		label('field', t['text-2']) + chunk(['default', 'hover', 'focus', 'disabled', 'error', 'error-focus'], 3)
			.map((group) => row(group.map((state) => field(state, t)).join(''), space('4'))).join('')
	)
	const usage = section('Usage', t, [
		'색상: 제품 UI는 시맨틱 토큰을 쓴다. ny-* 램프는 시스템 내부용이다.',
		'텍스트: text-3 + surface-3 조합은 라이트에서 사용하지 않는다. 배지와 카운터는 text-2를 쓴다.',
		'필드: 기본 경계는 3:1 이상이며 라벨을 함께 둔다. 초점·오류 경계와 오류 문구를 생략하지 않는다.',
		'크기: 기본 터치 대상은 44px이다. 버튼은 15px, sm 버튼과 배지는 caption 13.5px이다. 11px mono는 메타데이터에 쓴다.',
		'상태: 미선택 칩은 흐리지 않는다. 선택한 칩은 hover·press에도 선택색을 유지한다. 비활성 버튼은 중립색이다.',
		'타입: 제목은 반응형 최대 크기를 표시한다. 본문은 읽기 폭 540px에서 한국어·영어·일본어 줄바꿈을 비교한다.',
		'편집: 변수 편집 후 파일을 저장한다. npm run fig:pull && npm run build && npm run fig:specimen. 상태 표본은 CSS 레시피를 설명하며 동작은 CSS가 담당한다.'
	].map((text) => label(text, t['text-2'], 'ui-body', null, null, SECTION_W - 2 * space('8'))).join(''))

	const rootId = bound(`neyuki/${mode}`, { fill: 'bg', itemSpacing: 'space-8' })
	return `<Frame name="${rootId}" w={${PANEL_W}} h="hug" flex="col" gap={${space('8')}} p={${space('12')}} bg="${t.bg}">
  <Text name="${bound(`title/${mode}`, { fill: 'text', fontSize: 'type-page-title-size' })}" textAutoResize="width" size={${type('page-title').size}} weight={600} color="${t.text}"${typeAttrs('page-title')}>neyuki — ${mode}</Text>
  ${label('변수 바인딩으로 토큰 관계를 기록한다. 변수 편집 후 파일을 저장하고 표본을 다시 생성해 기하를 검증한다.', t['text-2'], 'ui-body', 'text-2', `note/${mode}`, SECTION_W)}
  ${semantic}${ramps}${spacing}${typeSection}${primitives}${states}${usage}
</Frame>`
}

// ── 실행 ────────────────────────────────────────────────────

const offline = process.argv.includes('--offline')
async function generate() {
	const { fonts } = offline ? { fonts: ['Pretendard JP', 'Menlo'].filter(f => existsSync(f === 'Menlo' ? '/System/Library/Fonts/Menlo.ttc' : join(homedir(), 'Library/Fonts/PretendardJP-Regular.otf')) || existsSync(join(homedir(), 'Library/Fonts/PretendardJP-Regular.ttf'))) } : await callJson('list_available_fonts')
	const avail = new Set(fonts.map((f) => typeof f === 'string' ? f : f.family ?? f.name))
	FONT = FONT_PREFERENCE.find((f) => avail.has(f))
	MONO = tokens.typography['meta-label'].$value.fontFamily.find((f) => avail.has(f))
	if (!FONT || !MONO) throw new Error('표본에 필요한 sans/mono 서체를 앱에서 찾지 못했다.')

	const runtime = await figRuntime()
	const { IORegistry, BUILTIN_IO_FORMATS, parseFigFile, FigmaAPI, renderJSX, computeLayout, computeAllLayouts, initCanvasKit, SkiaRenderer, fontManager, getTextMeasurer, createSVGNodes } = runtime
	const io = new IORegistry(BUILTIN_IO_FORMATS)
	const graph = await parseFigFile(new Uint8Array(readFileSync(figPath)), { populate: 'all' })
	const figma = new FigmaAPI(graph)
	if (!figma.getLocalVariables().length) throw new Error('변수가 없는 파일은 덮어쓰지 않는다.')
	const page = figma.root.children.find((n) => n.name === PAGE && n.type === 'CANVAS')
	if (!page) throw new Error('neyuki 표본 페이지가 없다.')
	figma.currentPage = page
	const semantic = figma.getLocalVariableCollections().find((c) => c.name === 'Semantic')
	const variables = new Map(figma.getLocalVariables().map((v) => [v.name, v.id]))

	// 생성한 표본만 교체한다. 다른 페이지와 사용자 프레임은 보존한다.
	for (const node of [...page.children]) {
		if (['neyuki/light', 'neyuki/dark'].includes(node.name) ||
			(node.name === 't/nobind' && node.findAll((n) => n.name === 'sec/Type').length)) node.remove()
	}

	const ck = await initCanvasKit()
	const surface = ck.MakeSurface(1, 1)
	const renderer = new SkiaRenderer(ck, surface)
	await renderer.loadFonts()
	for (const family of [FONT, MONO]) {
		for (const style of family === 'Menlo' ? ['Regular'] : ['Regular', 'Medium', 'SemiBold']) {
			if (!await fontManager.loadFont(family, style)) throw new Error(`서체 파일을 읽지 못했다: ${family} ${style}`)
		}
	}
	const restoreTextMeasurer = await prepareFigLayout(runtime, renderer, graph, page.id)
	let count = 0
	async function finishRoot(root, mode) {
		const modeId = semantic.modes.find((m) => m.name.toLowerCase() === mode).modeId
		computeAllLayouts(graph,root.id)
		for (const node of root.findAll((n) => n.type === 'TEXT')) {
			const data = graph.getNode(node.id)
			if (data.textAutoResize === 'HEIGHT' && /[가-힣]/u.test(data.text)) graph.updateNode(node.id, { text: wrapKorean(data, getTextMeasurer()) })
		}
		computeAllLayouts(graph,root.id)
		for (const wrapper of [root, ...root.findAll((n) => n.name === 'focus-ring')].filter(n => n.name === 'focus-ring')) {
			const control = wrapper.children[0]
			const soft = control.name.startsWith('fld/')
			const invalid = bindings.some(b => b.name === control.name && b.field === 'stroke' && b.variable === 'danger')
			const color = soft ? (invalid ? 'danger-soft' : 'accent-ring') : 'accent'
			const outset = soft ? 3 : 4
			await renderJSX(graph, `<Frame name="${bound(`ring/${control.name}`, { stroke: color })}" position="absolute" x={${-outset}} y={${-outset}} w={${control.width + 2 * outset}} h={${control.height + 2 * outset}} rounded={${control.cornerRadius + outset}} stroke="${theme(mode)[color]}" strokeWidth={${soft ? 3 : 2}} strokeAlign="inside" />`, { parentId: wrapper.id })
		}
		const nodes = new Map([root, ...root.findAll(() => true)].map((n) => [n.name, n.id]))
		for (const b of bindings) {
			const field = b.field === 'fill' ? 'fills/0/color' : b.field === 'stroke' ? 'strokes/0/color' : b.field
			const id = nodes.get(b.name), variable = variables.get(b.variable)
			if (!id || !variable) throw new Error(`바인딩 대상이 없다: ${b.name}.${field} → ${b.variable}`)
			if (field === 'fills/1/color') {
				const [base] = graph.getNode(id).fills
				graph.updateNode(id, { fills: [base, { ...base }] })
			}
			figma.bindVariable(id, field, variable)
			const paint = /^(fills|strokes)\/(\d+)\/color$/.exec(field)
			if (paint) {
				const [, key, index] = paint
				const alpha = figma.getVariableById(variable).valuesByMode[modeId]?.a ?? 1
				graph.updateNode(id, { [key]: graph.getNode(id)[key].map((value, i) => i === Number(index) ? { ...value, opacity: alpha } : value) })
			}
			count += 1
		}
	}
	for (const [index, mode] of ['light', 'dark'].entries()) {
		bindings = []
		const [out] = await renderJSX(graph, panel(mode), { parentId: page.id, x: index * 1400, y: 0 })
		const modeId = semantic.modes.find((m) => m.name.toLowerCase() === mode).modeId
		// 공식 scene graph 저작 API: 패널에 모드를 지정해 색상 바인딩이 이를 상속한다.
		graph.updateNode(out.id, { variableModes: { [semantic.id]: modeId } })
		const root = figma.getNodeById(out.id)
		await finishRoot(root, mode)
	}
	const applyLibraryShadows = await buildLibrary({ runtime, graph, figma, renderJSX, computeAllLayouts, createSVGNodes, theme, label, row, col, button, pill, field, focusRing, bound, space, radius, type, fontAttr, typeAttrs, tokens, variables, semantic, finishRoot, resetBindings: () => { bindings = [] } })
	buildMaterialExamples(graph,figma,runtime,tokens)
	const stylePage = graph.getPages(true).find(p=>p.internalOnly)
	for(const [name,token] of Object.entries(tokens.typography)) {
		const v=token.$value
		let node=[...graph.getAllNodes()].find(n=>n.sharedStyleType==='TEXT'&&n.name===`ny/${name}`)
		const size = num(v.fontSize)
		const values = {
			fontFamily: v.fontFamily.includes('ui-monospace') ? MONO : FONT,
			fontSize: size,
			fontWeight: type(name).weight,
			lineHeight: Math.fround(size * v.lineHeight),
			letterSpacing: Math.fround(num(v.letterSpacing ?? '0') * size)
		}
		if (!node) node = graph.createNode('TEXT', stylePage.id, { name: `ny/${name}`, sharedStyleType: 'TEXT', internalOnly: true })
		if (!node.source.id) graph.updateNode(node.id, { source: { ...node.source, id: `style:${node.id}` } })
		if (Object.entries(values).some(([key, value]) => node[key] !== value)) graph.updateNode(node.id, values)
	}
	const styles = runtime.getSharedStyles(graph,'text')
	for(const node of graph.getAllNodes()) if(node.type==='TEXT' && !node.sharedStyleType) {
		const style=styles.find(s=>{const d=graph.getNode(s.nodeId);return d.fontFamily===node.fontFamily&&d.fontWeight===node.fontWeight&&d.fontSize===node.fontSize&&Math.abs(authoredLineHeight(d)-authoredLineHeight(node))<.01&&Math.abs(d.letterSpacing-node.letterSpacing)<.01})
		if(style && node.textStyleId!==style.id) graph.updateNode(node.id,{textStyleId:style.id})
	}
	computeAllLayouts(graph)
	computeAllLayouts(graph) // 인스턴스 텍스트를 측정한 뒤 부모 영역도 다시 배치한다.

	// 파일로 왕복 검증한 뒤에만 원본을 교체한다.
	const staged = join(root, '.neyuki-next.fig')
	normalizeComponentMetadata(graph,graph.getAllNodes())
	const first = await io.writeDocument('fig', graph)
	const loaded = await parseFigFile(first.data, { populate: 'all' })
	const loadedAPI = new FigmaAPI(loaded)
	// 첫 저장에서 크기가 고정값으로 기록될 수 있으므로 원래 자동 크기 규칙을 복구한다.
	function restoreLayout(source,target) {
		const data=graph.getNode(source.id)
		if(data.layoutMode!=='NONE') loaded.updateNode(target.id,{primaryAxisSizing:data.primaryAxisSizing,counterAxisSizing:data.counterAxisSizing,layoutGrow:data.layoutGrow,layoutAlignSelf:data.layoutAlignSelf})
		const children=new Map()
		for(const child of target.children){const key=`${child.type}:${child.name}`;children.set(key,[...children.get(key)??[],child])}
		for(const child of source.children){const match=children.get(`${child.type}:${child.name}`)?.shift();if(match)restoreLayout(child,match)}
	}
	for(const p of figma.root.children){const target=loadedAPI.root.children.find(n=>n.name===p.name);if(target)restoreLayout(p,target)}
	// 인스턴스의 문구를 편집할 때 크기가 자동으로 바뀌도록 원래 설정을 복구한다.
	const library = figma.root.children.find(p => p.name === 'Components').children.find(n => n.name === 'neyuki/library')
	const original = new Map(library.findAll(n => n.type === 'COMPONENT').map(n => [`${n.parent.name}/${n.name}`, n]))
	const loadedLibrary = loadedAPI.root.children.find(p => p.name === 'Components').children.find(n => n.name === 'neyuki/library')
	const patternRoots = loadedAPI.root.children.find(p => p.name === 'Patterns').children.filter(n => ['neyuki/patterns/light', 'neyuki/patterns/dark'].includes(n.name))
	for (const component of loadedLibrary.findAll(n => n.type === 'COMPONENT')) {
		const sizes = new Map(original.get(`${component.parent.name}/${component.name}`).findAll(n => n.type === 'TEXT').map(n => [n.name, graph.getNode(n.id).textAutoResize]))
		for (const text of component.findAll(n => n.type === 'TEXT')) loaded.updateNode(text.id, { textAutoResize: sizes.get(text.name) })
		loaded.syncInstances(component.id)
	}
	// 첫 파일에서는 새 중첩 속성 참조가 원본의 참조만 남을 수 있다. 파일 원천이 생긴 뒤 명시적 오버라이드로 복구한다.
	const relativePath=(node,root)=>{const names=[];for(let p=node;p&&p.id!==root.id;p=p.parent)names.unshift(p.name);return names.join('/')}
	for (const component of loadedLibrary.findAll(n=>n.type==='COMPONENT')) {
		const source=original.get(`${component.parent.name}/${component.name}`)
		const own=new Set(loaded.getNode(component.id).componentPropertyDefinitions.filter(d=>d.type==='TEXT').map(d=>d.id))
		for(const text of component.findAll(n=>n.type==='TEXT')) {
			const data=loaded.getNode(text.id)
			loaded.updateNode(text.id,{componentPropertyReferences:data.componentPropertyReferences.filter(r=>!own.has(r.propertyId))})
		}
		for (const [key,definition] of Object.entries(component.componentPropertyDefinitions).filter(([,d])=>d.type==='TEXT')) {
			const id=key.slice(key.indexOf('#')+1), property=key.split('#')[0]
			const sourceKey=Object.keys(source.componentPropertyDefinitions).find(k=>k.startsWith(`${property}#`))
			const sourceId=sourceKey.slice(sourceKey.indexOf('#')+1)
			const sourceTarget=source.findAll(n=>n.type==='TEXT'&&graph.getNode(n.id).componentPropertyReferences.some(r=>r.propertyId===sourceId))[0]
			const targetName=sourceTarget&&relativePath(sourceTarget,source)
			const target=component.findAll(n=>n.type==='TEXT').find(n=>relativePath(n,component)===targetName)
			if(!target) throw new Error(`중첩 텍스트 속성 복구 실패: ${component.parent.name}/${property}/${targetName}`)
			const data=loaded.getNode(target.id)
			if(!data.componentPropertyReferences.some(r=>r.propertyId===id)) { loaded.updateNode(target.id,{componentPropertyReferences:[...data.componentPropertyReferences,{field:'TEXT',propertyId:id}]}); runtime.recordInstanceOverride(loaded,target.id,['componentPropertyReferences']) }
		}
	}
	syncTextReferences(loaded,loadedAPI,runtime)
	for (const instance of patternRoots.flatMap(n => n.findAll(n => n.type === 'INSTANCE'))) {
		const sizes = new Map(instance.mainComponent.findAll(n => n.type === 'TEXT').map(n => [n.name, loaded.getNode(n.id).textAutoResize]))
		for (const text of instance.findAll(n => n.type === 'TEXT')) loaded.updateNode(text.id, { textAutoResize: sizes.get(text.name) })
		instance.setProperties(Object.fromEntries(Object.entries(instance.componentProperties).filter(([, p]) => ['TEXT','BOOLEAN'].includes(p.type)).map(([name, p]) => [name, p.value])))
		computeLayout(loaded, instance.id)
	}
	// 인스턴스를 동기화할 때 원본의 효과를 복사하므로 모드별 효과를 다시 적용한다.
	for (const frame of patternRoots) applyLibraryShadows(frame, frame.name.endsWith('/dark') ? 'dark' : 'light')
	refreshNodes(loaded,loadedAPI,runtime,tokens)
	// 원본 아이콘의 기본색이 중첩 인스턴스의 상태 색을 덮지 않도록 따로 기록한다.
	const iconColors = new Map(loadedAPI.getLocalVariables().map(v => [v.name, v.id]))
	for (const root of [loadedLibrary, ...patternRoots]) for (const glyph of root.findAll(n => n.type === 'INSTANCE' && n.mainComponent?.parent?.name === 'Icon')) {
		if (!glyph.parent.name.startsWith('icon/')) continue
		const color = iconColors.get(glyph.parent.name.split('/')[2])
		for (const shape of glyph.findAll(n => n.strokes.length)) {
			loadedAPI.bindVariable(shape.id, 'strokes/0/color', color)
			runtime.recordInstanceOverride(loaded, shape.id, ['boundVariables'])
		}
	}
	refreshNodes(loaded,loadedAPI,runtime,tokens,loadedAPI.root,false)
	computeAllLayouts(loaded)
	checkSpecimen(loadedAPI, tokens)
	// 재저장 시 원본의 raw 속성 GUID와 새 GUID가 섞이지 않게 공식 저작
	// 업데이트로 컴포넌트 메타데이터를 다시 직렬화하도록 표시한다.
	normalizeComponentMetadata(loaded, [loadedLibrary, ...patternRoots].flatMap(frame => frame.findAll(() => true)))
	const result = await io.writeDocument('fig', loaded)
	const compatible = await patchFigCompatibility(result.data)
	const saved = await parseFigFile(compatible, { populate: 'all' })
	for (const instance of new FigmaAPI(saved).root.children.find(p => p.name === 'Patterns').findAll(n => n.type === 'INSTANCE')) computeLayout(saved, instance.id)
	computeAllLayouts(saved)
	checkSpecimen(new FigmaAPI(saved), tokens)
	restoreTextMeasurer()
	writeFileSync(staged, compatible)
	renameSync(staged, figPath)

	console.log(`fig-specimen: 라이트·다크 표본 저장. ${FONT} / ${MONO}, 바인딩 ${count}건. 저장 후 재검증 완료.`)
	if (offline) return
	try {
		await call('open_file', { path: figPath })
		await call('switch_page', { page: PAGE })
		// 파일을 다시 읽으면 ID가 재매핑되므로 이름으로 새 ID를 조회한다.
		const visible = []
		for (const mode of ['light', 'dark']) {
			const { nodes } = await callJson('find_nodes', { name: `neyuki/${mode}` })
			const panel = nodes.find((n) => n.name === `neyuki/${mode}`)
			if (!panel) {
				console.warn('MCP 파일 재열기가 앱에 반영되지 않았다. 저장된 neyuki.fig를 다시 열어야 한다.')
				return
			}
			visible.push(panel.id)
		}
		await call('select_nodes', { ids: visible })
		await call('viewport_zoom_to_fit', { ids: visible })
	} catch (error) {
		console.warn(`표본 저장·검증은 완료됐지만 앱 표시에 실패했다: ${error.message}`)
	}
}
if (offline) await generate()
else await withSession(generate)
