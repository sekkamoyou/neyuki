// neyuki.fig 캔버스에 시스템 표본을 그린다.
//
//   node scripts/fig-specimen.mjs
//
// 앱이 실행 중이어야 한다(MCP render). 파일 기반 왕복(fig-push/fig-pull)과
// 달리 캔버스 작업은 앱 모드가 필요하다.
//
// ── 값을 변수에 묶는다 ──────────────────────────────────────
//
// 노드의 fill·stroke·cornerRadius·width·fontSize 등을 변수에 바인딩한다
// (bind_variable). 바인딩은 .fig 저장을 견딘다 — 그래서 변수 패널에서
// 값을 바꾸면 캔버스가 따라 움직인다.
//
// JSX 의 리터럴은 바인딩이 덮으므로 폴백일 뿐이다. 그래도 넣어 두면
// 바인딩이 실패했을 때 눈에 보인다.
//
// 별칭(VARIABLE_ALIAS)은 다르다 — 그건 저장을 견디지 못하므로 Semantic 은
// Primitives 를 가리키지 않고 리터럴 값을 갖는다(DESIGN.md).
//
// Semantic 컬렉션에 Light/Dark 모드가 있으므로 한 패널만으로도 모드 전환이
// 되지만, 두 모드를 나란히 보는 편이 비교에 낫다.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

import { withSession, call, callJson } from './fig-mcp.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const figPath = join(root, 'neyuki.fig')
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'))

const PAGE = 'neyuki'
const num = (v) => Number.parseFloat(v)

// 캔버스 표본의 서체. 앱이 아는 폰트 중 앞선 것을 고른다.
// Pretendard JP 는 웹폰트로 로드되므로 시스템에 설치돼 있지
// 않으면 앱이 모른다. 그 경우 Apple SD Gothic Neo 로 떨어진다 — neyuki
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
const fontAttr = () => (FONT ? ` font="${FONT}"` : '')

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
	return { size: num(v.fontSize), weight: v.fontWeight }
}

// 램프 한 줄 + 섹션 padding + 패널 padding
const SECTION_W = rampStops * RAMP_CELL + (rampStops - 1) + 2 * space('8')
const PANEL_W = SECTION_W + 2 * space('12')

// ── JSX 조립 ────────────────────────────────────────────────
// 문서화된 prop 만 쓴다: w h flex gap p bg rounded stroke size weight color
// items justify (openpencil.dev/programmable/jsx-renderer)

const esc = (s) => String(s).replace(/[{}<>]/g, '')

// ── 바인딩 수집 ─────────────────────────────────────────────
// 노드에 고유한 이름을 주고 (이름, 필드, 변수) 를 모아 둔다. render 뒤에
// node_tree 로 이름→id 를 한 번에 받아 bind_variable 을 건다.

let bindings = []

/** 고유 이름을 붙이고 바인딩을 등록한다. JSX 의 name 속성값을 돌려준다. */
function bound(name, fields) {
	for (const [field, variable] of Object.entries(fields)) {
		if (variable) bindings.push({ name, field, variable })
	}
	return name
}

const label = (text, c, t = 'caption', v = null, id = null) =>
	`<Text ${id ? `name="${bound(id, { fill: v, fontSize: `type-${t}-size` })}" ` : ''}size={${type(t).size}} weight={${type(t).weight}} color="${c}"${fontAttr()}>${esc(text)}</Text>`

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
	`<Frame w="hug" h="hug" flex="row" gap={${gap}} items="${items}">${kids}</Frame>`

const col = (kids, gap = space('2')) =>
	`<Frame w="hug" h="hug" flex="col" gap={${gap}}>${kids}</Frame>`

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
	'article-body': '根雪는 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층이다.',
	'ui-body': '컨트롤과 UI 문안의 기본 크기. Default size.',
	caption: '보조 설명과 캡션. Notes and captions.',
	'meta-label': 'UPDATED 2026-07-31',
	'data-value': '1,120 / 540'
}

function button(key, text, t, vars) {
	const box = bound(`btn/${key}`, {
		fill: vars.bg,
		stroke: vars.stroke,
		cornerRadius: 'radius-sm',
		height: 'tap',
		itemSpacing: 'space-1-5'
	})
	const lbl = bound(`btnt/${key}`, { fill: vars.fg, fontSize: 'type-caption-size' })
	// CSS 는 padding: 0 var(--space-4) — 세로 padding 이 없고 높이는 --tap 이
	// 만든다. 균일 p 를 쓰면 세로가 과제약되어 여백이 어긋난다.
	return `<Frame name="${box}" w="hug" h={${num(tokens.size.tap.$value)}} flex="row" items="center" justify="center" gap={${space('1-5')}} px={${space('4')}} bg="${t[vars.bg]}" rounded={${radius('sm')}} stroke="${t[vars.stroke]}">
  <Text name="${lbl}" size={${type('caption').size}} weight={600} color="${t[vars.fg]}"${fontAttr()}>${esc(text)}</Text>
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
		stroke: vars.stroke,
		cornerRadius: 'radius-pill',
		...(isChip ? { height: 'tap' } : {})
	})
	const lbl = bound(`pillt/${key}`, {
		fill: vars.fg,
		fontSize: isChip ? 'type-caption-size' : 'type-meta-label-size'
	})
	const size = isChip ? type('caption').size : type('meta-label').size
	const box2 = isChip
		? `h={${num(tokens.size.tap.$value)}} px={${space('3')}}`
		: `h="hug" px={${space('2')}} py={${space('0-5')}}`

	return `<Frame name="${box}" w="hug" ${box2} flex="row" items="center" justify="center" bg="${t[vars.bg]}" rounded={${radius('pill')}} stroke="${t[vars.stroke]}">
  <Text name="${lbl}" size={${size}} weight={600} color="${t[vars.fg]}"${fontAttr()}>${esc(text)}</Text>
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
						`<Text name="${bound(`ts/${name}`, { fill: cvar, fontSize: `type-${name}-size` })}" size={${size}} weight={${weight}} color="${color}"${fontAttr()}>${esc(SAMPLES[name] ?? name)}</Text>`,
					space('1')
				)
			})
			.join('')
	)

	const tap = num(tokens.size.tap.$value)

	const primitives = section(
		'Primitives',
		t,
		[
			col(
				label('button', t['text-3'], 'meta-label') +
					row(
						button('primary', '주 행위', t, { bg: 'accent', fg: 'text-on-fill', stroke: 'accent' }) +
							button('secondary', '보조', t, { bg: 'surface-2', fg: 'text-2', stroke: 'border-strong' }) +
							button('danger', '삭제', t, { bg: 'danger-soft', fg: 'danger', stroke: 'danger-soft' })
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
			col(
				label('field', t['text-3'], 'meta-label') +
					`<Frame w={280} h="hug" flex="col" gap={${space('1-5')}}>
  ${label('표시 이름', t['text-2'], 'caption', 'text-2', 'fld/label')}
  <Frame name="${bound('fld/input', { fill: 'surface', stroke: 'border-strong', cornerRadius: 'radius-sm', height: 'tap' })}" w={280} h={${tap}} flex="row" items="center" px={${space('3')}} bg="${t.surface}" rounded={${radius('sm')}} stroke="${t['border-strong']}">
    ${label('입력하세요', t['text-3'], 'ui-body', 'text-3', 'fld/ph')}
  </Frame>
  ${label('피드에 보이는 이름이다.', t['text-2'], 'caption', 'text-2', 'fld/hint')}
</Frame>`,
				space('2')
			),
			col(
				label('divider', t['text-3'], 'meta-label') +
					`<Frame name="${bound('div/1', { fill: 'border' })}" w={280} h={1} bg="${t.border}" />`,
				space('2')
			)
		].join('')
	)

	const rootId = bound(`neyuki/${mode}`, { fill: 'bg', itemSpacing: 'space-8' })
	return `<Frame name="${rootId}" w={${PANEL_W}} h="hug" flex="col" gap={${space('8')}} p={${space('12')}} bg="${t.bg}">
  <Text name="${bound(`title/${mode}`, { fill: 'text', fontSize: 'type-page-title-size' })}" size={${type('page-title').size}} weight={600} color="${t.text}"${fontAttr()}>neyuki — ${mode}</Text>
  ${label('값은 변수에 묶여 있다. 변수 패널에서 바꾸면 여기가 따라 움직인다. 구조를 바꾸려면 npm run fig:specimen.', t['text-2'], 'ui-body', 'text-2', `note/${mode}`)}
  ${semantic}${ramps}${spacing}${typeSection}${primitives}
</Frame>`
}

// ── 실행 ────────────────────────────────────────────────────

await withSession(async () => {
	// 앱이 아는 폰트에서 서체를 고른다.
	const availRaw = await call('list_available_fonts', {})
	const avail = new Set(
		(() => {
			try {
				const j = JSON.parse(availRaw)
				return (j.fonts ?? j).map((f) => f.family ?? f.name ?? f)
			} catch {
				return []
			}
		})()
	)
	FONT = FONT_PREFERENCE.find((f) => avail.has(f)) ?? null

	// 서체 예열. 버릴 텍스트를 한 번 그려 폰트를 캐시에 올린다.
	//
	// 주의: 이것이 CJK 아래 치우침을 고치지는 못한다. 그 증상은 파일을 새로
	// 열 때마다 재현되는 상류 버그이고(#422, 미릴리스) 문서 쪽에서 못 고친다
	// — DESIGN.md 참고. 예열은 첫 렌더에서 폴백 폰트가 잡히는 것만 줄인다.
	if (FONT) {
		const warm = await callJson('render', {
			jsx: `<Frame name="__warmup" w="hug" h="hug" flex="row"><Text size={14} font="${FONT}">가A漢</Text></Frame>`,
			x: -9999,
			y: -9999
		})
		await new Promise((r) => setTimeout(r, 300))
		await call('delete_node', { id: warm.id })
	}

	// open_file 은 앱에 탭을 새로 연다. 이미 올바른 문서가 열려 있으면
	// 건너뛴다 — 안 그러면 실행마다 탭이 쌓인다.
	const [{ count: vc }, { pages: pg }] = await Promise.all([
		callJson('list_variables', {}),
		callJson('list_pages', {})
	])
	const reused = vc > 0 && pg.some((x) => x.name === PAGE)
	if (!reused) await call('open_file', { path: figPath })

	// 덮어쓰기 가드. 변수가 하나도 없으면 잘못된 문서를 열었거나 파일이
	// 비어 있는 것이다 — 저장하면 손실이 되므로 멈춘다.
	const { count } = await callJson('list_variables', {})
	if (!count) {
		throw new Error(
			'열린 문서에 변수가 없다. neyuki.fig 이 비었거나 다른 문서가 열렸다.\n' +
				'  node scripts/fig-push.mjs 로 토큰을 먼저 심을 것.'
		)
	}

	// 표본 전용 페이지를 쓴다. 다른 페이지의 사용자 프레임은 건드리지 않는다.
	const { pages } = await callJson('list_pages', {})
	let page = pages.find((p) => p.name === PAGE)
	if (!page) {
		await call('create_page', { name: PAGE })
		page = (await callJson('list_pages', {})).pages.find((p) => p.name === PAGE)
	}
	await call('switch_page', { page: PAGE })

	// 이전 표본을 지운다 — 재생성이므로 누적되면 안 된다.
	let removed = 0
	for (const mode of ['light', 'dark']) {
		const found = await callJson('find_nodes', { name: `neyuki/${mode}` })
		for (const n of found.nodes ?? []) {
			await call('delete_node', { id: n.id })
			removed += 1
		}
	}

	// 패널마다 bindings 를 새로 모은다 — 이름이 패널 안에서만 고유하다.
	const ids = []
	const perPanel = []
	let x = 0
	for (const mode of ['light', 'dark']) {
		bindings = []
		const jsx = panel(mode)
		const out = await callJson('render', { jsx, x, y: 0 })
		ids.push(out.id)
		perPanel.push({ mode, id: out.id, list: bindings })
		x += 1400
	}

	// 이름 → id. node_tree 한 번으로 받는다.
	const flatten = (n, into = new Map()) => {
		if (n.name) into.set(n.name, n.id)
		for (const c of n.children ?? []) flatten(c, into)
		return into
	}

	const { variables } = await callJson('list_variables', {})
	const varId = new Map(variables.map((v) => [v.name, v.id]))

	let boundCount = 0
	const failures = []

	for (const panelInfo of perPanel) {
		let nodeId = flatten(await callJson('node_tree', { id: panelInfo.id }))

		// render 직후 트리가 아직 이름을 다 싣지 않은 채로 오는 일이 있다
		// (한 번 425건이 "노드를 찾지 못했다"로 실패했다). 기대한 이름이
		// 없으면 한 번 다시 읽는다.
		const expected = new Set(panelInfo.list.map((b) => b.name))
		const missingNow = [...expected].filter((n) => !nodeId.has(n))
		if (missingNow.length > 0) {
			await new Promise((r) => setTimeout(r, 500))
			nodeId = flatten(await callJson('node_tree', { id: panelInfo.id }))
		}

		for (const b of panelInfo.list) {
			const id = nodeId.get(b.name)
			const vid = varId.get(b.variable)

			if (!id) { failures.push(`${b.name}: 노드를 찾지 못했다`); continue }
			if (!vid) { failures.push(`${b.name}: 변수 ${b.variable} 이 없다`); continue }

			try {
				await call('bind_variable', { node_id: id, field: b.field, variable_id: vid })
				boundCount += 1
			} catch (e) {
				failures.push(`${b.name}.${b.field} → ${b.variable}: ${e.message.split('\n')[0].slice(0, 90)}`)
			}
		}
	}

	await call('select_nodes', { ids })
	await call('viewport_zoom_to_fit', { ids })
	await call('save_file', { path: figPath })

	console.log(`fig-specimen: ${PAGE} 페이지에 라이트·다크 표본을 그렸다 (이전 ${removed}개 교체)`)
	console.log(`  서체 ${FONT ?? '앱 기본값 (CJK 가 깨질 수 있다)'} · ${reused ? '열린 문서 재사용' : '탭을 새로 열었다'}`)
	console.log(`  바인딩 ${boundCount}건`)

	if (failures.length > 0) {
		console.log(`  바인딩 실패 ${failures.length}건:`)
		for (const f of failures.slice(0, 12)) console.log(`    ${f}`)
		if (failures.length > 12) console.log(`    … 그 외 ${failures.length - 12}건`)
	}
})
