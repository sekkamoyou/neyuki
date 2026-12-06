// npm run docs:dev 실행 후: ego-browser nodejs < scripts/primitives-check.mjs
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 프리미티브 회귀 검증' : neyukiTestSpace)
console.log({ spaceId: task.spaceId })
const page = task.page('p1')
await page.goto('http://localhost:5173/primitives/')
await page.waitForFunction(() => document.querySelector('main .ny-badge'))
await page.click('loc=role:button[name="보관"]')
assert.equal(await page.evaluate(() => [...document.querySelectorAll('button.ny-chip')].find(n => n.textContent === '보관').getAttribute('aria-pressed')), 'true')
await page.click('loc=role:button[name="보관"]')
await page.evaluate(() => {
	for (const variant of ['outline', 'subtle', 'transparent', 'icon']) {
		const original = document.querySelector(`main .ny-button--${variant}:not(:disabled)`)
		const danger = original.cloneNode(true)
		danger.classList.add('ny-button--danger')
		original.after(danger)
	}
	const icon = document.querySelector('main .ny-button--icon:not(:disabled)')
	for (const variant of ['outline', 'secondary', 'danger']) {
		const disabled = icon.cloneNode(true)
		disabled.classList.add(`ny-button--${variant}`)
		disabled.disabled = true
		icon.after(disabled)
	}
	// 같은 실물에 aria-disabled도 대입해 모든 버튼 변형을 검사한다.
	for (const node of document.querySelectorAll('main .ny-button:disabled')) {
		const copy = node.cloneNode(true)
		copy.disabled = false
		copy.setAttribute('aria-disabled', 'true')
		node.after(copy)
	}
	for (const [index, node] of [...document.querySelectorAll('main .ny-button, main .ny-chip, nav .ny-chip')].entries()) node.id = `check-${index}`
	const style = document.createElement('style')
	style.textContent = '* { transition: none !important; }'
	document.head.append(style)
})
await page.cdp('DOM.enable')
await page.cdp('CSS.enable')
const { root } = await page.cdp('DOM.getDocument')
const controls = await page.evaluate(() => [...document.querySelectorAll('[id^="check-"]')].map(n => ({
	id: n.id,
	chip: n.classList.contains('ny-chip'),
	secondary: n.classList.contains('ny-button--secondary'),
	danger: n.classList.contains('ny-button--danger'),
	icon: n.classList.contains('ny-button--icon'),
	flat: n.matches('.ny-button--subtle, .ny-button--transparent, .ny-button--icon:not(.ny-button--secondary, .ny-button--outline, .ny-button--danger)'),
	muted: n.matches('.ny-button--subtle:not(.ny-button--danger), .ny-button--icon:not(.ny-button--secondary, .ny-button--outline, .ny-button--danger)'),
	disabled: n.disabled || n.getAttribute('aria-disabled') === 'true',
	selected: n.getAttribute('aria-pressed') === 'true' || n.getAttribute('aria-current') === 'page'
})))
const style = async (id) => page.evaluate(id => {
	const s = getComputedStyle(document.getElementById(id))
	return { background: s.backgroundColor, tint: s.backgroundImage, color: s.color, border: s.borderColor, opacity: s.opacity, transform: s.transform,
		outline: s.outlineWidth, cursor: s.cursor, width: s.width, minHeight: s.minHeight, padding: s.padding }
}, id)
for (const mode of ['light', 'dark']) {
	await page.evaluate(mode => document.documentElement.dataset.theme = mode, mode)
	const colors = await page.evaluate(() => {
		const probe = document.createElement('span')
		document.body.append(probe)
		const colors = Object.fromEntries(['danger', 'danger-soft', 'danger-on-fill', 'text', 'text-2', 'text-3', 'surface', 'surface-2', 'border', 'control-hover', 'control-press'].map(token => {
			probe.style.color = `var(--${token})`
			return [token, getComputedStyle(probe).color]
		}))
		probe.remove()
		return colors
	})
	for (const control of controls) {
		const { nodeId } = await page.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: `#${control.id}` })
		const base = await style(control.id)
		const name = `${mode}/${control.id}`
		assert.equal(base.opacity, control.chip && control.disabled ? '0.5' : '1')
		if (control.icon) {
			assert.equal(base.width, base.minHeight, `${name} 정사각 아이콘 버튼`)
			assert.equal(base.padding, '0px', name)
		}
		if (control.disabled && !control.chip) {
			const transparent = 'rgba(0, 0, 0, 0)'
			assert.deepEqual([base.background, base.border], control.flat ? [transparent, transparent] : [colors['surface-2'], colors.border], `${name} 비활성 면·테두리`)
			assert.equal(base.color, colors['text-3'], name)
			assert.equal(base.cursor, 'not-allowed', name)
		}
		if (!control.disabled && control.secondary) {
			assert.equal(base.color, colors.text, name)
			assert.equal(base.background, colors.surface, name)
			assert.equal(base.tint, 'none', name)
		}
		if (!control.disabled && control.muted) assert.equal(base.color, colors['text-2'], name)
		if (control.danger && !control.disabled) {
			assert.equal(base.background, colors['danger-soft'], `${name} 위험 기본 면`)
			assert.equal(base.color, colors.danger, `${name} 위험 기본 전경`)
		}
		for (const state of ['hover', 'active', 'focus-visible']) {
			await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [state] })
			const current = await style(control.id)
			if (control.secondary && !control.disabled && ['hover', 'active'].includes(state)) {
				const tint = colors[state === 'hover' ? 'control-hover' : 'control-press']
				assert.equal(current.background, base.background, `${name}/${state} 보조 버튼 바탕`)
				assert.ok(current.tint.startsWith(`linear-gradient(${tint}, ${tint})`), `${name}/${state} 보조 버튼 틴트`)
				assert.equal(current.color, base.color, `${name}/${state} 보조 버튼 전경`)
			}
			if (control.muted && !control.disabled) assert.equal(current.color, base.color, `${name}/${state} 중립 전경`)
			if (control.danger && !control.disabled && ['hover', 'active'].includes(state)) {
				assert.equal(current.background, colors.danger, `${name}/${state} 위험 상태 면`)
				assert.equal(current.color, colors['danger-on-fill'], `${name}/${state} 위험 상태 전경`)
			}
			if (control.disabled || control.chip && control.selected) {
				for (const key of ['background', 'color', 'opacity', 'transform']) assert.equal(current[key], base[key], `${mode}/${control.id}/${state}/${key}`)
			}
			if (control.disabled && !control.chip) assert.equal(current.border, base.border, `${name}/${state} 비활성 테두리`)
			if (state === 'focus-visible' && !control.disabled) assert.equal(current.outline, '2px')
			await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })
		}
	}
	for (const selector of ['#demo-name', '#demo-key', '#demo-mode', '#demo-note']) {
		const { nodeId } = await page.cdp('DOM.querySelector', { nodeId: root.nodeId, selector })
		const before = await page.evaluate(selector => {
			const n = document.querySelector(selector)
			return { border: getComputedStyle(n).borderColor, value: n.value, invalid: n.getAttribute('aria-invalid') === 'true' }
		}, selector)
		await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['focus-visible'] })
		const after = await page.evaluate(selector => {
			const n = document.querySelector(selector), s = getComputedStyle(n)
			return { border: s.borderColor, shadow: s.boxShadow, value: n.value, height: n.getBoundingClientRect().height }
		}, selector)
		assert.equal(after.value, before.value, '초점 변경 시 입력값 보존')
		assert.notEqual(after.shadow, 'none')
		assert.ok(after.height >= 44)
		if (before.invalid) assert.equal(after.border, before.border, '오류 + 초점 경계 유지')
		await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })
	}
	const values = await page.evaluate(async mode => {
		const { rows } = await import('/docs/src/lib/contrast.ts')
		const typography = [...document.querySelectorAll('main .ny-button, main .ny-badge')].map(n => {
			const s = getComputedStyle(n)
			return { badge: n.classList.contains('ny-badge'), small: n.classList.contains('ny-button--sm'), size: s.fontSize, weight: s.fontWeight, radius: s.borderRadius, transform: s.textTransform }
		})
		return { rows: rows.filter(r => !r.label.startsWith('--border on')), typography }
	}, mode)
	for (const row of values.rows) assert.ok(row[mode] >= row.limit, `${mode}: ${row.label} ${row[mode]}`)
	for (const t of values.typography) {
		assert.equal(t.size, t.badge || t.small ? '13.5px' : '15px')
		assert.equal(t.weight, '600')
		if (t.badge) { assert.equal(t.radius, '4px'); assert.equal(t.transform, 'none') }
	}
}
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 800, deviceScaleFactor: 1, mobile: true })
await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
assert.ok(await page.evaluate(() => matchMedia('(hover: none) and (pointer: coarse)').matches))
const touchControl = controls.find(n => n.secondary && !n.disabled)
const touchBase = await style(touchControl.id)
const { nodeId: touchNode } = await page.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: `#${touchControl.id}` })
await page.cdp('CSS.forcePseudoState', { nodeId: touchNode, forcedPseudoClasses: ['hover'] })
assert.equal((await style(touchControl.id)).tint, touchBase.tint, '터치 hover 틴트가 남는다')
await page.cdp('CSS.forcePseudoState', { nodeId: touchNode, forcedPseudoClasses: ['active'] })
assert.notEqual((await style(touchControl.id)).tint, touchBase.tint, '터치 active 틴트가 사라졌다')
await page.cdp('CSS.forcePseudoState', { nodeId: touchNode, forcedPseudoClasses: [] })
await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
await page.cdp('Emulation.clearDeviceMetricsOverride')
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: false })
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '360px 문서 가로 넘침')
await page.cdp('Emulation.clearDeviceMetricsOverride')
// 새 입력 요소는 네이티브 동작을 실제 키보드·포인터로 확인한다.
assert.ok(await page.evaluate(() => document.querySelectorAll('.ny-choice').length >= 9))
await page.focus('loc=css:input.ny-checkbox >> nth=0')
await page.keyboard.press('Space')
assert.equal(await page.evaluate(() => document.querySelector('input.ny-checkbox').checked), true)
assert.equal(await page.evaluate(() => document.querySelectorAll('input.ny-checkbox')[2].indeterminate), true)
await page.click('loc=css:input.ny-checkbox >> nth=2')
assert.equal(await page.evaluate(() => document.querySelectorAll('input.ny-checkbox')[2].indeterminate), false)
await page.focus('loc=css:input.ny-radio[value="public"]')
await page.press('loc=css:input.ny-radio[value="public"]', 'ArrowDown')
assert.equal(await page.evaluate(() => document.querySelector('input.ny-radio[value="private"]').checked), true)
await page.click('loc=css:input.ny-switch:not(:disabled)')
assert.equal(await page.evaluate(() => document.querySelector('input.ny-switch').checked), true)
assert.ok(await page.evaluate(() => [...document.querySelectorAll('.ny-choice')].every(n => n.getBoundingClientRect().height >= 44)))
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.ny-checkbox')).appearance), 'auto')
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
assert.ok(await page.evaluate(() => [...document.querySelectorAll('.ny-spinner,.ny-skeleton')].every(n => getComputedStyle(n).animationName === 'none')))
await page.cdp('Emulation.setEmulatedMedia', { features: [] })

// 제품의 primary foreground override가 danger hover에 전파되지 않아야 한다.
const dangerSelector = 'main .ny-button--danger:not(:disabled):not([aria-disabled])'
const { nodeId: dangerNodeId } = await page.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: dangerSelector })
await page.evaluate(selector => document.querySelector(selector).style.setProperty('--text-on-fill', 'rgb(1, 2, 3)'), dangerSelector)
await page.cdp('CSS.forcePseudoState', { nodeId: dangerNodeId, forcedPseudoClasses: ['hover'] })
assert.ok(await page.evaluate(selector => {
 const n = document.querySelector(selector), reference = document.createElement('span')
 reference.style.color = 'var(--danger-on-fill)'
 n.append(reference)
 const same = getComputedStyle(n).color === getComputedStyle(reference).color && getComputedStyle(n).color !== 'rgb(1, 2, 3)'
 reference.remove()
 return same
}, dangerSelector))
await page.cdp('CSS.forcePseudoState', { nodeId: dangerNodeId, forcedPseudoClasses: [] })
await page.evaluate(selector => document.querySelector(selector).style.removeProperty('--text-on-fill'), dangerSelector)

// 색 이외의 선택 표시, addons, 글자 수, 강제 색상 초점.
assert.ok(await page.evaluate(() => { const n = document.querySelector('.ny-chip[aria-pressed="true"]'); return getComputedStyle(n, '::before').borderBottomWidth === '2px' }))
await page.fill('#addon-search', '문서')
await page.click('loc=role:button[name="검색어 지우기"]')
assert.equal(await page.evaluate(() => document.activeElement.id), 'addon-search')
assert.equal(await page.evaluate(() => document.querySelector('#addon-search').value), '')
await page.fill('#demo-note', '기록')
assert.equal(await page.evaluate(() => document.querySelector('#demo-note-count').textContent), '2 / 120자')
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
await page.focus('#demo-name')
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#demo-name')).outlineWidth), '2px')
assert.ok(await page.evaluate(() => { const n = document.querySelector('.ny-switch:checked'), s = getComputedStyle(n); return s.backgroundColor !== getComputedStyle(n, '::before').backgroundColor }))
await page.cdp('Emulation.setEmulatedMedia', { features: [] })

// 오류 문구와 라벨 연결, 비활성 및 읽기 전용의 실제 상호작용 계약.
assert.ok(await page.evaluate(() => ['demo-mode-invalid', 'demo-note-invalid'].every(id => {
 const field = document.getElementById(id)
 return field.labels.length === 1 && field.getAttribute('aria-invalid') === 'true' && document.getElementById(field.getAttribute('aria-describedby')).textContent.trim()
})))
assert.ok(await page.evaluate(() => ['demo-mode-disabled', 'demo-note-disabled'].every(id => {
 const field = document.getElementById(id)
 field.focus()
 return field.disabled && field.labels.length === 1 && document.activeElement !== field
})))
await page.focus('#demo-readonly')
await page.keyboard.press('End')
await page.keyboard.press('Backspace')
assert.equal(await page.evaluate(() => document.querySelector('#demo-readonly').value), 'record-001')
assert.equal(await page.evaluate(() => document.activeElement.id), 'demo-readonly')
assert.ok(await page.evaluate(() => {
 const link = document.querySelector('#demo-link-disabled')
 return link.getAttribute('aria-disabled') === 'true' && !link.hasAttribute('href')
}))

await page.goto('http://localhost:5173/patterns/')
await page.waitForSelector('#pattern-save')
console.log(await page.snapshot({ scope: 'full_page' }))
for (const mode of ['light', 'dark']) {
 await page.evaluate(mode => document.documentElement.dataset.theme = mode, mode)
 await page.fill('#pattern-name', '')
 await page.click('#pattern-save')
 assert.equal(await page.evaluate(() => document.activeElement.id), 'pattern-name')
 assert.equal(await page.evaluate(() => document.querySelector('#pattern-name').getAttribute('aria-describedby')), 'pattern-name-error')
 await page.fill('#pattern-name', '보존할 입력값')
 await page.click('loc=css:#settings > label input')
 const before = await page.evaluate(() => document.querySelector('#pattern-save').getBoundingClientRect().width)
 await page.click('#pattern-save')
 const busy = await page.evaluate(() => { const n=document.querySelector('#pattern-save'); return {disabled:n.disabled,busy:n.getAttribute('aria-busy'),width:n.getBoundingClientRect().width,status:document.querySelector('#pattern-save-status').textContent} })
 assert.equal(busy.disabled,true); assert.equal(busy.busy,'true'); assert.equal(busy.width,before)
 assert.equal(busy.status,'저장 중…','busy와 실제 상태 문구가 함께 갱신된다')
 await page.waitForFunction(() => document.querySelector('#settings [role="alert"]'))
 assert.equal(await page.evaluate(() => document.querySelector('#pattern-name').value), '보존할 입력값')
 await page.click('loc=css:#settings > label input')
 await page.click('#pattern-save')
 await page.waitForFunction(() => !document.querySelector('#pattern-save').disabled && document.querySelector('.ny-toast-region .ny-toast'))
 assert.ok(await page.evaluate(() => {
  const status = document.querySelector('.ny-toast [role="status"]')
  return status.textContent === '설정을 저장했어요.' && !status.contains(document.querySelector('.ny-toast button'))
 }))
 assert.equal(await page.evaluate(() => document.activeElement.id),'pattern-save','toast가 초점을 뺏지 않는다')
 await page.click('loc=role:button[name="알림 닫기"]')
 await page.click('loc=role:button[name="보관만 보기"]')
 assert.equal(await page.evaluate(() => document.querySelectorAll('#list li').length),1)
 await page.fill('#pattern-search','일치하지 않는 검색어')
 await page.waitForFunction(() => document.querySelector('#list .ny-empty'))
 await page.click('loc=role:button[name="필터 초기화"]')
 assert.equal(await page.evaluate(() => document.querySelectorAll('#list li').length),3)
 await page.click('loc=role:button[name="조회 오류 상태 보기"]')
 await page.click('loc=role:button[name="다시 시도"]')
 assert.equal(await page.evaluate(() => document.querySelector('#list [aria-busy]').getAttribute('aria-busy')),'true')
 await page.waitForFunction(() => document.querySelectorAll('#list li').length === 3)
 await page.click('loc=role:button[name="작업 기록 삭제"]')
 assert.equal(await page.evaluate(() => document.querySelector('dialog').open),true)
 assert.equal(await page.evaluate(() => {
  const dialog = document.querySelector('dialog[role="alertdialog"][open]')
  return document.getElementById(dialog.getAttribute('aria-describedby')).textContent
 }), '작업 기록 항목이 목록에서 제거돼요.')
 assert.equal(await page.evaluate(() => document.activeElement.textContent),'취소')
 await page.press('loc=css:dialog button[value="cancel"]','Escape')
 await page.waitForFunction(() => !document.querySelector('dialog').open)
 assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')),'작업 기록 삭제')
 await page.click('loc=role:button[name="작업 기록 삭제"]')
 await page.press('loc=css:dialog button[value="cancel"]','Tab')
 assert.equal(await page.evaluate(() => document.activeElement.textContent),'삭제')
 // 배경으로의 프로그램 초점 이동도 modal이 차단한다.
 assert.ok(await page.evaluate(() => { document.querySelector('#pattern-name').focus(); return document.querySelector('dialog').contains(document.activeElement) }))
 await page.click('loc=css:dialog button[type="button"]')
 await page.waitForFunction(() => document.activeElement.id === 'pattern-list-title')
 assert.equal(await page.evaluate(() => document.querySelectorAll('#list li').length),2)
 assert.equal(await page.evaluate(() => document.activeElement.id),'pattern-list-title')
 await page.click('loc=role:button[name="예시 초기화"]')
 await page.cdp('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:false})
 assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'360px 패턴 가로 넘침')
 assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.ny-form-grid')).gridTemplateColumns.split(' ').length),1)
 await page.cdp('Emulation.clearDeviceMetricsOverride')
}
if (typeof neyukiKeepSpace === 'undefined' || !neyukiKeepSpace) await task.finish({ keep: [] })
console.log('primitives-check: 라이트·다크 상태 조합·선택 동작·초점·필드 오류·타입·대비·360px 레이아웃·선택 컨트롤·loading·입력값 보존·오류 복구·dialog 초점 통과')
