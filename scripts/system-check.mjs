import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { controlStates, controlStep, luminance, over, parse, ratio, selectedPairs } from '../docs/src/lib/contrast-math.mjs'

const publicSurface = {
	tokens: `
		--accent --accent-hover --accent-press --accent-ring --accent-soft --accent-soft-hover --accent-soft-press
		--accent-text --accent-text-press --bg --border --border-strong --control-hover --control-press
		--danger --danger-on-fill --danger-soft --dur-base --dur-fast --dur-slow --ease-in-out --ease-out
		--font --font-mono --gutter --icon-size --icon-size-lg --icon-size-sm --material-blur --material-edge
		--material-ground --material-layer --material-tint --material-veil --material-wash --measure --ok --ok-soft
		--page-max --radius --radius-img --radius-md --radius-pill --radius-sm --shadow-md --shadow-modal
		--shadow-overlay --shadow-popup --shadow-sm --space-0-5 --space-1 --space-1-5 --space-10 --space-12
		--space-14 --space-16 --space-2 --space-2-5 --space-20 --space-24 --space-3 --space-32 --space-4
		--space-5 --space-6 --space-7 --space-8 --surface --surface-2 --surface-3 --tap --text --text-2 --text-3
		--text-on-fill --warn --warn-soft`,
	type: `
		.ny-article-body .ny-caption .ny-card-title .ny-data-value .ny-display-lede .ny-feed-title .ny-meta-label
		.ny-page-title .ny-section-title .ny-ui-body`,
	primitives: `
		.ny-actions .ny-alert .ny-alert--danger .ny-alert--ok .ny-alert--warn .ny-badge .ny-badge--accent
		.ny-badge--danger .ny-badge--ok .ny-badge--warn .ny-badge__dot .ny-breadcrumb .ny-button .ny-button--danger
		.ny-button--icon .ny-button--outline .ny-button--secondary .ny-button--sm .ny-button--subtle
		.ny-button--transparent .ny-button-group .ny-button__label .ny-checkbox .ny-chip .ny-chip--sm .ny-chip__count
		.ny-choice .ny-dialog .ny-disclosure .ny-divider .ny-divider--strong .ny-divider--vertical .ny-empty .ny-field
		.ny-field__addon .ny-field__control .ny-field__error .ny-field__hint .ny-field__label .ny-field__meta
		.ny-focus-ring .ny-form-grid .ny-icon .ny-icon--lg .ny-icon--sm .ny-input .ny-input--mono .ny-link
		.ny-link--quiet .ny-list--compact .ny-list-row .ny-list-row--top .ny-material--ground .ny-material--layer .ny-material--veil .ny-overlay-body
		.ny-menu .ny-menu--end .ny-menu-anchor .ny-menu-item .ny-menu-item--danger .ny-nav-link .ny-page
		.ny-pagination .ny-panel .ny-panel--spacious .ny-prose .ny-prose--embedded .ny-radio .ny-reading .ny-reading__wide .ny-section
		.ny-section--relaxed .ny-sections .ny-sections--relaxed .ny-select .ny-sheet .ny-sheet--bottom .ny-skeleton
		.ny-spinner .ny-split .ny-stack .ny-switch .ny-tab .ny-table .ny-table-scroll .ny-tabpanel .ny-tabs .ny-textarea
		.ny-textarea--mono .ny-toast .ny-toast-region .ny-tooltip .ny-tooltip--end .ny-tooltip-anchor .ny-visually-hidden`
}

for (const entry of ['index', 'tokens', 'type', 'primitives']) {
	const css = readFileSync(`css/${entry}.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
	const variables = [...css.matchAll(/^[ \t]*(--[\w-]+)\s*:/gm)].map(([, name]) => name).filter(name => !name.startsWith('--ny-'))
	// shortcut: Sass의 expanded 출력 형식을 기준으로 검사한다. 입력 형식이 바뀌면 CSS 파서를 쓴다.
	const selectors = [...css.matchAll(/(?:^|[{};])\s*([^{};]+)(?=\{)/g)].map(([, selector]) => selector).filter(selector => !selector.startsWith('@'))
	const classes = selectors.flatMap(selector => selector.match(/\.ny-[\w-]+/g) ?? [])
	const actual = new Set([...variables, ...classes])
	const required = entry === 'index' ? Object.values(publicSurface).join(' ') : publicSurface[entry]
	const missing = required.trim().split(/\s+/).filter(name => !actual.has(name))
	assert.equal(missing.length, 0, `css/${entry}.css 공개 이름 누락: ${missing.join(', ')}`)
}

for (const name of ['index','tokens','reset','type','primitives']) {
	const actual=execFileSync(process.execPath,['node_modules/sass/sass.js',`src/entry/${name}.scss`,'--style=expanded','--no-source-map'],{encoding:'utf8'})
	assert.equal(actual.trim(),readFileSync(`css/${name}.css`,'utf8').trim(),`${name}.css 생성물이 원천과 다르다`)
}
const css=readFileSync('css/index.css','utf8')
const defined=new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]))
for (const [,name] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(name),`정의되지 않은 CSS 변수: ${name}`)
const tokens=JSON.parse(readFileSync('tokens.json','utf8'))
// 문서의 대비 짝을 그대로 검사한다. 장식 border는 컨트롤 식별선이 아니다.
const pairs=readFileSync('docs/src/lib/contrast.ts','utf8').match(/const fixedPairs:[\s\S]+?\n\]/)[0]
for(const mode of ['light','dark'])for(const [,body] of pairs.matchAll(/\{([^{}]+)\}/g)){
	const fields=Object.fromEntries([...body.matchAll(/(fg|bg|base): '([^']+)'/g)].map(m=>[m[1],m[2].slice(2)]))
	if(!fields.fg||fields.fg==='border')continue
	const get=name=>parse(tokens.semantic[mode][name].$value)
	let bg=get(fields.bg);if(fields.base)bg=over(bg,get(fields.base))
	const value=ratio(over(get(fields.fg),bg),bg),limit=body.includes('nonText: true')?3:4.5
	assert.ok(value>=limit,`${mode}/${fields.fg}/${fields.bg}: ${value.toFixed(2)} < ${limit}`)
}
for (const mode of ['light', 'dark']) {
	const get = name => parse(tokens.semantic[mode][name].$value)
	for (const { fg, bg, base } of selectedPairs) {
		const background = over(get(bg.slice(2)), get(base.slice(2)))
		const value = ratio(over(get(fg.slice(2)), background), background)
		assert.ok(value >= 4.5, `${mode}/${fg}/${bg}/${base}: ${value.toFixed(3)} < 4.5`)
	}
	for (const name of ['accent-text', 'accent-hover']) {
		assert.ok(ratio(get(name), get('accent-text-press')) >= controlStep, `${mode}/${name}: 누름 색 구분 부족`)
	}
	for (const name of ['control-hover', 'control-press']) {
		assert.ok(get(name).a > 0 && get(name).a < 1, `${mode}/${name} 알파 틴트 누락`)
	}
	for (const { surface, baseToHover, hoverToPress, ...text } of controlStates(get, mode)) {
		for (const [state, value] of Object.entries({ baseToHover, hoverToPress })) {
			assert.ok(value >= controlStep, `${mode}/${surface}/${state}: ${value.toFixed(3)} < ${controlStep}`)
		}
		for (const [pair, value] of Object.entries(text)) {
			assert.ok(value >= 4.5, `${mode}/${surface}/${pair}: ${value.toFixed(3)} < 4.5`)
		}
	}
}

for(const [name,ramp] of Object.entries(tokens.scale).filter(([name])=>!name.startsWith('$'))){
	let last=Infinity
	for(const [stop,token] of Object.entries(ramp).sort(([a],[b])=>Number(a)-Number(b))){const next=luminance(parse(token.$value));assert.ok(next<=last,`${name}/${stop} 램프 휘도 역전`);last=next}
}

// 바탕의 양 끝과 겹침 표면 뒤의 흑백 극단에서 일반 글자와 누름 색의 대비를 확인한다.
for(const mode of ['light','dark']) {
	const get=name=>parse(tokens.semantic[mode][name].$value)
	const grounds=['material-ground','material-tint','material-wash'].map(name=>over(get(name),get('material-ground')))
	const backgrounds=[...grounds,...grounds.map(bg=>over(get('material-layer'),bg)),...['#000000','#ffffff'].map(hex=>over(get('material-veil'),parse(hex)))]
	for(const bg of backgrounds)for(const name of ['text','text-2','text-3','accent-text-press'])assert.ok(ratio(get(name),bg)>=4.5,`${mode}/${name} 재질 대비 < 4.5`)
}
console.log('system-check: CSS 공개 표면·원천·변수 참조·4표면 상태 합성·라이트/다크 대비·색상 램프 통과')
