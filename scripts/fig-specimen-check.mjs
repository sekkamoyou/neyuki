import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { luminance, parse, ratio } from '../docs/src/lib/contrast-math.mjs'
import { authoredLineHeight, figRuntime, prepareFigLayout } from './fig-cli.mjs'
import { checkFigCompatibility } from './fig-compat.mjs'
import { buildCollections, hexToRgba, rgbaToHex } from './fig-vars.mjs'
import { checkMaterialExamples } from './fig-material-examples.mjs'

export function checkSpecimen(figma, tokens) {
	const styles = Array.from(figma.graph.getAllNodes()).filter(n=>n.sharedStyleType==='TEXT'&&n.source.id&&n.name.startsWith('ny/'))
	assert.deepEqual(styles.map(n=>n.name).sort(), Object.keys(tokens.typography).map(name=>`ny/${name}`).sort(), '타입 스타일 유실')
	const page = figma.root.children.find((n) => n.name === 'neyuki' && n.type === 'CANVAS')
	assert.ok(page, 'neyuki 페이지가 없다')
	const semantic = figma.getLocalVariableCollections().find((c) => c.name === 'Semantic')
	assert.equal(figma.getLocalVariables().length, buildCollections(tokens).collections.reduce((n,c)=>n+c.variables.length,0), '시스템 변수가 유실되거나 추가됐다')
	for (const mode of ['light', 'dark']) {
		const modeId = semantic.modes.find(m => m.name.toLowerCase() === mode).modeId
		for (const name of ['control-hover', 'control-press', 'text-2']) {
			const variable = figma.getLocalVariables().find(v => v.name === name)
			assert.equal(rgbaToHex(variable.valuesByMode[modeId]), tokens.semantic[mode][name].$value)
		}
		const panels = page.children.filter((n) => n.name === `neyuki/${mode}`)
		assert.equal(panels.length, 1, `${mode} 패널은 하나여야 한다`)
		const panel = panels[0]
		const raw = figma.graph.getNode(panel.id)
		assert.equal(raw.variableModes[semantic.id], semantic.modes.find((m) => m.name.toLowerCase() === mode).modeId)
		const nodes = panel.findAll(() => true)
		assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length, '중복 노드 참조')
		const find = (name) => {
			const node = nodes.find((n) => n.name === name)
			assert.ok(node, `표본이 없다: ${mode}/${name}`)
			return node
		}
		for (const node of nodes) {
			const data = figma.graph.getNode(node.id)
			if (node.type === 'TEXT') assert.equal(data.childIds.length, 0, 'TEXT 아래에 자식 노드가 있다')
			if (node.type === 'TEXT' && node.fontName.family === 'Menlo') {
				assert.ok([400, 700].includes(data.fontWeight), `Menlo에 없는 굵기: ${data.fontWeight}`)
			}
			if (node.name.startsWith('ring/')) {
				assert.equal(data.layoutPositioning, 'ABSOLUTE', '초점 링이 레이아웃을 밀어낸다')
				const outset = node.name.startsWith('ring/fld/') ? 3 : 4
				assert.equal(node.x, -outset)
				assert.equal(node.y, -outset)
				assert.equal(node.width, node.parent.width + 2 * outset)
				assert.equal(node.height, node.parent.height + 2 * outset)
			} else if (node.parent?.type === 'FRAME') {
				assert.ok(node.x + node.width <= node.parent.width + 1, `${node.name} 가로 넘침`)
				assert.ok(node.y + node.height <= node.parent.height + 1, `${node.name} 세로 넘침`)
			}
		}
		for (const [name, token] of Object.entries(tokens.typography)) {
			const node = find(`ts/${name}`)
			const data = figma.graph.getNode(node.id)
			const { letterSpacing, fontWeight } = data
			const expected = token.$value
			assert.equal(node.fontSize, Number.parseFloat(expected.fontSize))
			assert.ok(Math.abs(authoredLineHeight(data) - node.fontSize * expected.lineHeight) < 0.001, `${name} 행간 불일치`)
			assert.ok(Math.abs(letterSpacing - Number.parseFloat(expected.letterSpacing ?? '0') * node.fontSize) < 0.001, `${name} 자간 불일치`)
			assert.ok(expected.fontFamily.includes(node.fontName.family), `${name} 서체 불일치`)
			const weight = node.fontName.family === 'Menlo' && expected.fontWeight === 500 ? 400 : expected.fontWeight
			assert.equal(fontWeight, weight)
		}
		assert.ok(find('ts/article-body').characters.includes('冬'), '일본어 본문 표본이 없다')
		assert.match(find('ts/article-body').characters, /다양한\s+프로젝트의\s+바탕이\s+된다\./u, '한국어 본문은 어절 단위로 줄바꿈')
		for (const variant of ['primary', 'secondary', 'danger']) {
			for (const state of ['default', 'hover', 'pressed', 'focus', 'disabled']) find(`btn/${variant}/${state}`)
			assert.equal(find(`btn/${variant}/disabled`).opacity, 1)
		}
		for (const state of ['default', 'hover', 'pressed', 'focus']) {
			checkSecondary(figma, find(`btn/secondary/${state}`), find(`btnt/secondary/${state}`), state, tokens.semantic[mode])
		}
		assert.equal(find('btnt/primary/default').fontSize, 15)
		assert.equal(find('btnt/small').fontSize, 13.5)
		assert.equal(find('btn/small').height, 32)
		assert.equal(find('btn/small').y + 16, find('btn/primary').y + 22, 'sm 버튼 세로 중앙 정렬')
		for (const node of nodes.filter(n => n.name === 'focus-ring')) {
			assert.equal(node.height, 44, '초점 링이 본체 높이를 바꿨다')
			assert.equal(node.children[0].x, 0)
			assert.equal(node.children[0].y, 0)
		}
		assert.equal(find('fld/focus/hint').y, find('fld/default/hint').y, '초점이 안내 문구를 밀어냈다')
		assert.equal(find('fld/error-focus/hint').y, find('fld/error/hint').y, '초점이 오류 문구를 밀어냈다')
		for (const state of ['hover', 'pressed', 'focus', 'disabled']) find(`pill/state/on/${state}`)
		for (const variant of ['ok', 'warn', 'error']) {
			assert.equal(find(`pill/${variant}`).cornerRadius, 4)
			assert.equal(find(`pillt/${variant}`).fontSize, 13.5)
			assert.notEqual(find(`pillt/${variant}`).fontName.family, 'Menlo')
		}
		assert.equal(find('pill/state/off').opacity, 1)
		assert.equal(find('pill/state/disabled').opacity, 0.5)
		const danger = figma.graph.getNode(find('btn/danger/default').id)
		const alpha = Number.parseInt(tokens.semantic[mode]['danger-soft'].$value.slice(7), 16) / 255
		assert.ok(Math.abs(danger.fills[0].opacity - alpha) < 0.001, '반투명 상태색 불일치')
		for (const state of ['default', 'hover', 'focus', 'disabled', 'error', 'error-focus']) find(`fld/${state}/input`)
		assert.ok(find('note/' + mode).characters.includes('다시 생성'))
		find('sec/Usage')
	}
	checkLibrary(figma, semantic, tokens)
	checkMenus(figma)
	checkMaterialExamples(figma)
}

function checkMenus(figma) {
	const rows = ['menu-rename', 'menu-disabled', 'menu-duplicate', 'menu-delete']
	const defaults = ['이름 변경', '공유 · 권한 없음', '복제', '삭제']
	for (const [pageName, expectedCount] of [['Components', 4], ['Patterns', 4], ['Materials', 4]]) {
		const page = figma.root.children.find(n => n.name === pageName)
		const menus = page.findAll(n => n.type === 'COMPONENT' && n.parent?.name === 'Menu' || n.type === 'INSTANCE' && n.mainComponent?.parent?.name === 'Menu')
		assert.ok(menus.length >= expectedCount, `${pageName} 메뉴 표본 유실`)
		for (const menu of menus) {
			const labels = menu.findAll(n => n.type === 'TEXT')
			assert.equal(labels.length, 4, `${pageName}/${menu.name} 메뉴에 중복 문구가 있다`)
			assert.equal(menu.findAll(n => n.type === 'INSTANCE').length, 0, `${pageName}/${menu.name} 중첩 메뉴 항목이 남았다`)
			const props = Object.entries(menu.type === 'INSTANCE' ? menu.componentProperties : menu.componentPropertyDefinitions)
			const fixture = menu.type === 'COMPONENT' || ['Menu/actions/solid', 'Menu/actions/veil', 'example/Menu/actions'].includes(menu.name)
			const overrides = menu.parent?.name === 'material-scene' ? ['새 탭에서 열기', defaults[1], '링크 복사', defaults[3]] : defaults
			for (const [i, name] of rows.entries()) {
				const node = labels.find(n => n.name === name)
				assert.ok(node?.visible && node.parent.visible && node.parent.children.length === 1 && node.parent.name.startsWith('menu-row/'), `${pageName}/${menu.name}/${name} 행의 단일 문구가 없다`)
				assert.ok(figma.graph.getNode(node.parent.id).fills.every(p => !p.visible || p.opacity === 0), `${pageName}/${menu.name}/${name} 메뉴 행이 불투명하다`)
				const property = ['Rename', null, 'Duplicate', 'Delete'][i]
				const entry = props.find(([key]) => property && key.startsWith(`${property}#`))
				if (property) {
					assert.ok(entry, `${pageName}/${menu.name}/${property} 속성 유실`)
					const id = entry[0].split('#')[1]
					assert.ok(figma.graph.getNode(node.id).componentPropertyReferences.some(ref => ref.field === 'TEXT' && ref.propertyId === id), `${pageName}/${menu.name}/${property} 문구 연결 유실`)
				}
				assert.equal(node.characters, fixture ? overrides[i] : entry?.[1].value ?? defaults[i], `${pageName}/${menu.name}/${name} 표시 문구 불일치`)
			}
		}
	}
}

function checkSecondary(figma, body, label, state, colors) {
	const data = figma.graph.getNode(body.id)
	const fill = (node, index) => figma.getVariableById(node.boundVariables[`fills/${index}/color`])?.name
	assert.equal(fill(figma.graph.getNode(label.id), 0), 'text')
	assert.equal(fill(data, 0), 'surface')
	assert.equal(data.fills[0].opacity, 1)
	const tint = { hover: 'control-hover', pressed: 'control-press' }[state]
	assert.equal(data.fills.length, tint ? 2 : 1)
	if (tint) {
		assert.equal(fill(data, 1), tint)
		assert.ok(Math.abs(data.fills[1].opacity - hexToRgba(colors[tint].$value).a) < .001, '보조 버튼 틴트 투명도')
	}
}

function checkLibrary(figma, semantic, tokens) {
	const library = figma.root.children.find(p => p.name === 'Components')?.children.find(n => n.name === 'neyuki/library')
	const patterns = figma.root.children.find(p => p.name === 'Patterns')
	assert.ok(library && patterns, '컴포넌트·패턴 페이지가 없다')
	const sets = library.findAll(n => n.type === 'COMPONENT_SET')
	assert.deepEqual(sets.map(n => n.name).sort(), ['Button', 'Field', 'Chip', 'Badge', 'Choice', 'Link', 'NavLink', 'Icon', 'Divider', 'Progress', 'Alert', 'Toast', 'Empty', 'Dialog', 'Tab', 'MenuItem', 'Menu', 'Sheet', 'Tooltip', 'Pagination','Disclosure','ListRow','Breadcrumb','ButtonGroup','TableCell','Material'].sort())
	assert.ok(library.findAll(n => n.type === 'COMPONENT').length >= 300)
	const graph = figma.graph
	const darkMode = semantic.modes.find(m => m.name === 'Dark').modeId
	const title = library.children.find(n => n.name === 'library-title')
	assert.ok(title && library.children.every(n => n.id === title.id || title.y < n.y), 'Components 페이지 제목이 최상단에 있어야 한다')
	const binding = (node, field) => figma.getVariableById(graph.getNode(node.id).boundVariables[field])?.name
	for (const set of sets) {
		const heading = set.parent.children.find(n => n.name === `title/${set.name}`)
		assert.ok(heading && heading.y < set.y, `${set.name} 제목이 변형 그리드 위에 있어야 한다`)
		const definitions = set.componentPropertyDefinitions
		const variants = set.children.filter(n => n.type === 'COMPONENT')
		assert.equal(set.children.length, variants.length, `${set.name} 세트 안에 변형이 아닌 레이어가 있다`)
		const captions = set.parent.children.find(n => n.name === `variant-captions/${set.name}`)
		assert.equal(captions?.children.length, variants.length, `${set.name} 변형 캡션 유실`)
		assert.deepEqual([captions.x, captions.y, captions.width, captions.height], [set.x, set.y, set.width, set.height], `${set.name} 캡션과 그리드 위치 불일치`)
		if (['Menu', 'Dialog', 'Toast', 'Sheet', 'Tooltip', 'Material'].includes(set.name)) {
			assert.equal(variants.filter(n => graph.getNode(n.id).componentPropertyValues.Theme === 'dark').length, variants.length / 2, `${set.name} 다크 변형 유실`)
		}
		const propertyIds = new Map()
		for (const component of variants) {
			const data = graph.getNode(component.id)
			const values = data.componentPropertyValues
			if (values.Theme === 'dark') {
				assert.equal(data.variableModes[semantic.id], darkMode, `${set.name}/${component.name} 다크 모드 누락`)
				const fillToken = { ground: 'material-ground', layer: 'material-layer', veil: 'material-veil' }[values.Kind] ?? (values.Material === 'veil' ? 'material-veil' : 'surface')
				const strokeToken = ['Menu', 'Material'].includes(set.name) ? 'material-edge' : 'border'
				for (const [field, token] of [['fills', fillToken], ['strokes', strokeToken]]) {
					const paint = data[field][0], id = data.boundVariables[`${field}/0/color`]
					const color = id ? graph.resolveColorVariableForNode(component.id, id) : { ...paint.color, a: paint.opacity }
					const expected = tokens.semantic.dark[token].$value
					assert.equal(rgbaToHex(color), expected, `${set.name}/${component.name} ${field} 해석 색 불일치`)
					assert.equal(rgbaToHex({ ...paint.color, a: paint.opacity }), expected, `${set.name}/${component.name} ${field} 저장 색 불일치`)
					assert.ok(luminance(parse(rgbaToHex(color))) < .1, `${set.name}/${component.name} ${field} 다크 휘도 초과`)
				}
			}
			for (const [axis, value] of Object.entries(values)) assert.ok(definitions[axis].variantOptions.includes(value), `${set.name}/${axis}/${value}`)
			for (const name of Object.keys(component.componentPropertyDefinitions)) {
				const [property, id] = name.split('#')
				if (propertyIds.has(property)) assert.equal(id, propertyIds.get(property), '변형 간 공통 텍스트 속성 ID 불일치')
				propertyIds.set(property, id)
			}
			if (set.name === 'Button' && ['outline', 'subtle', 'transparent', 'icon'].includes(values.Tone) && ['default', 'focus'].includes(values.State)) {
				const body = component.findAll(n => ['btn/library', 'button-icon'].includes(n.name))[0] ?? component
				assert.equal(body.fills.length, 0, '투명 버튼에 불필요한 배경이 생겼다')
			}
			if (set.name === 'Button' && values.Tone === 'outline' && !['disabled', 'loading'].includes(values.State)) {
				const body = component.findAll(n => n.name === 'btn/library')[0] ?? component
				assert.equal(binding(body, 'strokes/0/color'), 'border-strong', '외곽선 버튼의 경계 토큰 불일치')
			}
			if (set.name === 'Button' && values.Tone === 'secondary' && ['default', 'hover', 'pressed', 'focus'].includes(values.State)) {
				const body = component.findAll(n => n.name === 'btn/library')[0] ?? component
				const label = component.findAll(n => n.name === 'btnt/library')[0]
				checkSecondary(figma, body, label, values.State, tokens.semantic.light)
			}
			if (set.name === 'NavLink') {
				const body=component.findAll(n=>n.name==='nav-link')[0]??component
				assert.ok(body.height>=48,'탐색 링크의 한 줄 높이가 패딩·행간과 다르다')
				assert.ok(component.findAll(n=>n.type==='INSTANCE'&&n.mainComponent?.parent?.name==='Icon').length,'탐색 아이콘 원본 유실')
				const label=component.findAll(n=>n.name==='nav-label')[0],color=figma.graph.getNode(label.id).boundVariables['fills/0/color']
				for(const glyph of component.findAll(n=>n.type==='INSTANCE'&&n.mainComponent?.parent?.name==='Icon'))for(const shape of glyph.findAll(n=>n.strokes.length)) {
					assert.equal(figma.graph.getNode(shape.id).boundVariables['strokes/0/color'],color,'탐색 아이콘의 상태 색 불일치')
					assert.equal(shape.strokes[0].weight,1.75,`탐색 아이콘의 선 굵기 유실: ${component.name}/${shape.name}`)
				}
				assert.equal(component.findAll(n=>n.name==='nav-indicator').length,values.Current==='true'?1:0,'현재 위치 표시선 불일치')
			}
			if (set.name === 'Button' && values.State === 'focus') assert.ok(component.findAll(n => n.name.startsWith('ring/')).length, '버튼 컴포넌트의 초점 링이 없다')
			if (set.name === 'Field' && values.State === 'error-focus') {
				const ring = component.findAll(n => n.name.startsWith('ring/'))[0]
				assert.equal(figma.getVariableById(figma.graph.getNode(ring.id).boundVariables['strokes/0/color']).name, 'danger-soft', '오류 필드의 초점 색 불일치')
			}
			for (const name of Object.keys(component.componentPropertyDefinitions).filter(name => name.startsWith('Label#'))) {
				const id = name.slice(name.indexOf('#') + 1)
				const target = component.findAll(n => figma.graph.getNode(n.id).componentPropertyReferences.some(r => r.propertyId === id))[0]
				assert.ok(target,`${set.name}/${component.name}/${name} 라벨 속성 대상이 없다`)
				assert.equal(figma.graph.getNode(target.id).textAutoResize, set.name==='NavLink'?'HEIGHT':'WIDTH_AND_HEIGHT', `${set.name} 재사용 라벨 자동 크기 유실`)
			}
		}
	}
	for (const frame of [library, ...patterns.children.filter(n => ['neyuki/patterns/light', 'neyuki/patterns/dark'].includes(n.name))]) for (const node of frame.findAll(() => true)) {
		if (node.parent.type === 'CANVAS' || node.name.startsWith('ring/') || node.name === 'outline-ring') continue
		let hidden=false; for(let p=node;p&&p.id!==frame.id;p=p.parent)if(!p.visible){hidden=true;break}
		if(hidden)continue
		if (node.name.startsWith('lucide/') || node.type === 'COMPONENT' && node.parent.name === 'Icon' || node.type === 'INSTANCE' && node.mainComponent?.parent?.name === 'Icon') {
			assert.equal(node.fills.length, 0, `${frame.name}/${node.name} 아이콘에 배경 채움이 남았다`)
		}
		assert.ok(node.x >= -1 && node.y >= -1 && node.x + node.width <= node.parent.width + 1 && node.y + node.height <= node.parent.height + 1, `${frame.name}/${node.name} 콘텐츠 넘침: ${node.x},${node.y},${node.width},${node.height} / ${node.parent.name} ${node.parent.width},${node.parent.height}`)
	}
	for (const mode of ['light', 'dark']) {
		const panel = patterns.children.find(n => n.name === `neyuki/patterns/${mode}`)
		assert.ok(panel)
		assert.equal(figma.graph.getNode(panel.id).variableModes[semantic.id], semantic.modes.find(m => m.name.toLowerCase() === mode).modeId)
		const checked = panel.findAll(n => n.name === 'Choice/checkbox/on/default')
		assert.equal(checked.length, 2, `${mode} 선택된 체크박스 표본 유실`)
		for (const checkbox of checked) {
			const mark = checkbox.findAll(n => n.name === 'mark')[0]
			const lines = mark.findAll(n => n.strokes.length)
			assert.ok(lines.length, `${mode} 체크 표시 유실`)
			for (const line of lines) {
				assert.equal(binding(line, 'strokes/0/color'), 'text-on-fill', `${mode} 체크 표시 색 연결 불일치`)
				const resolved = (node, field) => parse(rgbaToHex(graph.resolveColorVariableForNode(node.id, graph.getNode(node.id).boundVariables[field])))
				assert.ok(ratio(resolved(line, 'strokes/0/color'), resolved(mark, 'fills/0/color')) >= 3, `${mode} 체크 표시 대비 부족`)
			}
		}
		const cancel = panel.findAll(n => n.name === 'Dialog/delete')[0].findAll(n => n.name === 'cancel' && n.type === 'INSTANCE')[0]
		assert.equal(cancel.componentProperties.State.value, 'focus', `${mode} 삭제 확인 취소 버튼에 초기 초점이 없다`)
		assert.ok(cancel.findAll(n => n.name.startsWith('ring/') && n.visible && n.strokes.length).length, `${mode} 취소 버튼 초점 링 유실`)
		assert.match(panel.findAll(n => n.name === 'prose-list')[0].characters, /\n• 검증 결과/u)
		assert.match(panel.findAll(n => n.name === 'layout-mobile-body')[0].characters, /주 콘텐츠\n보조 영역/u)
		const instances = panel.findAll(n => n.type === 'INSTANCE')
		const top = instances.filter(n=>{for(let p=n.parent;p&&p.id!==panel.id;p=p.parent)if(p.type==='INSTANCE')return false;return true})
		assert.ok(top.length >= 29)
		for (const instance of instances) {
			const role = { Menu: 'popup', Tooltip: 'popup', Toast: 'popup', Sheet: 'overlay', Dialog: 'modal' }[instance.name.split('/')[0]]
			if (role) {
				const expected = tokens.shadow[mode][role].$value
				const shadows=instance.effects.filter(e=>e.type==='DROP_SHADOW')
				assert.equal(shadows.length, expected.length, '그림자 레이어 유실')
				for (const [i, effect] of shadows.entries()) {
					assert.equal(effect.radius, Number.parseFloat(expected[i].blur), '역할별 그림자 깊이 불일치')
					assert.ok(Math.abs(effect.color.a - Number.parseInt(expected[i].color.slice(7), 16) / 255) < .001, '그림자 모드 오버라이드 유실')
				}
			}
			let main = instance.mainComponent
			if(main?.parent?.name==='NavLink') {
				const label=instance.findAll(n=>n.name==='nav-label')[0],color=figma.graph.getNode(label.id).boundVariables['fills/0/color']
				for(const glyph of instance.findAll(n=>n.type==='INSTANCE'&&n.mainComponent?.parent?.name==='Icon'))for(const shape of glyph.findAll(n=>n.strokes.length))assert.equal(figma.graph.getNode(shape.id).boundVariables['strokes/0/color'],color,'탐색 인스턴스의 아이콘 상태 색 유실')
			}
			const virtual=!figma.graph.getNode(instance.id).source.id,seen=new Set()
			// importer의 가상 중첩 복사는 원본 INSTANCE를 경유한다. 저장된 실노드는 COMPONENT를 직접 참조해야 한다.
			while(virtual&&main?.type==='INSTANCE'&&!seen.has(main.id)){seen.add(main.id);main=main.mainComponent}
			assert.ok(main && main.type === 'COMPONENT', '인스턴스 원본 유실')
			assert.ok(main.parent.name==='Material' || instance.children.length, '인스턴스 내용이 비었다')
			if(virtual)continue
			for (const [name, value] of Object.entries(figma.graph.getNode(main.id).componentPropertyValues)) assert.equal(instance.componentProperties[name].value, value, '인스턴스 변형 불일치')
			for (const [name, property] of Object.entries(instance.componentProperties).filter(([, p]) => p.type === 'TEXT')) {
				const id = name.slice(name.indexOf('#') + 1)
				const target = instance.findAll(n => figma.graph.getNode(n.id).componentPropertyReferences.some(r => r.propertyId === id))[0]
				assert.ok(target, `${name} 텍스트 속성 연결 유실`)
				assert.equal(target.characters, property.value, `${name} 텍스트 오버라이드 유실`)
			}
		}
		const mobile = panel.findAll(n => n.name === 'pattern/mobile')[0]
		const layout = panel.findAll(n=>n.name==='pattern/layout')[0]
		assert.ok(layout,'배치 조합 표본이 없다')
		assert.equal(layout.findAll(n=>n.name==='layout/panel-regular')[0].paddingTop,24)
		assert.equal(layout.findAll(n=>n.name==='layout/panel-spacious')[0].paddingTop,32)
		assert.equal(layout.findAll(n=>n.name==='layout/wide')[0].width,1008)
		assert.equal(layout.findAll(n=>n.name==='layout-reading-before')[0].width,540)
		assert.equal(mobile.width, 360)
		for (const n of mobile.children) assert.ok(n.x + n.width <= 344, '모바일 내부 여백 침범')
		const scene=panel.findAll(n=>n.name==='material-scene')[0]
		assert.ok(scene,'재질 조합 표본이 없다')
		for(const kind of ['ground','layer']) {
			const node=scene.findAll(n=>n.type==='INSTANCE'&&n.mainComponent?.parent?.name==='Material'&&figma.graph.getNode(n.mainComponent.id).componentPropertyValues.Kind===kind)[0]
			assert.ok(node,`${kind} 재질 원본 유실`)
			const data=figma.graph.getNode(node.id)
			if(kind==='layer')assert.equal(figma.getVariableById(data.boundVariables['fills/0/color']).name,'material-layer')
			if(kind==='ground') {
				const gradient=data.fills.find(f=>f.type==='GRADIENT_LINEAR')
				assert.ok(gradient,'바탕 그라데이션 유실')
				const base=hexToRgba(tokens.semantic[mode]['material-ground'].$value),tint=hexToRgba(tokens.semantic[mode]['material-tint'].$value)
				for(const ch of ['r','g','b'])assert.ok(Math.abs(gradient.gradientStops[0].color[ch]-(tint[ch]*tint.a+base[ch]*(1-tint.a)))<.001,'모드별 바탕 색 번짐 불일치')
			}
		}
		const veil=scene.findAll(n=>n.type==='INSTANCE'&&n.mainComponent?.parent?.name==='Menu')[0]
		assert.equal(figma.graph.getNode(veil.mainComponent.id).componentPropertyValues.Material,'veil')
		assert.equal(veil.effects.find(e=>e.type==='BACKGROUND_BLUR')?.radius,parseFloat(tokens.size['material-blur'].$value),'베일 배경 흐림 유실')
		assert.ok(Math.abs(figma.graph.getNode(veil.id).fills[0].opacity-Number.parseInt(tokens.semantic[mode]['material-veil'].$value.slice(7),16)/255)<.001,'베일 모드별 불투명도 불일치')
	}
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
	const file = resolve(process.argv[2] ?? 'neyuki.fig')
	const runtime = await figRuntime()
	const { parseFigFile, FigmaAPI, initCanvasKit, SkiaRenderer, fontManager, computeLayout, computeAllLayouts } = runtime
	const bytes = new Uint8Array(readFileSync(file))
	assert.equal(await checkFigCompatibility(bytes), 26, 'Kiwi에 기록된 컴포넌트 세트 수 불일치')
	const graph = await parseFigFile(bytes, { populate: 'all' })
	const ck = await initCanvasKit()
	const renderer = new SkiaRenderer(ck, ck.MakeSurface(1, 1))
	await renderer.loadFonts()
	for (const family of ['Pretendard JP', 'Menlo']) for (const style of family === 'Menlo' ? ['Regular'] : ['Regular', 'Medium', 'SemiBold']) assert.ok(await fontManager.loadFont(family, style), `검증 서체가 없다: ${family}/${style}`)
	const restore = await prepareFigLayout(runtime, renderer, graph, graph.getPages()[0].id)
	for (const instance of new FigmaAPI(graph).root.children.find(p => p.name === 'Patterns').findAll(n => n.type === 'INSTANCE')) computeLayout(graph, instance.id)
	computeAllLayouts(graph)
	computeAllLayouts(graph)
	checkSpecimen(new FigmaAPI(graph), JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8')))
	const { refreshNodes } = await import('./fig-refresh.mjs')
	const figma = new FigmaAPI(graph), tokens=JSON.parse(readFileSync(new URL('../tokens.json',import.meta.url),'utf8'))
	const host=figma.createFrame(), semantic=figma.getLocalVariableCollections().find(c=>c.name==='Semantic')
	graph.updateNode(host.id,{variableModes:{[semantic.id]:semantic.modes.find(m=>m.name==='Dark').modeId}})
	const find=(family)=>figma.root.children.find(p=>p.name==='Components').findAll(n=>n.type==='COMPONENT_SET'&&n.name===family)[0]
	const source=find('Button').children.find(n=>graph.getNode(n.id).componentPropertyValues.Tone==='primary'&&graph.getNode(n.id).componentPropertyValues.State==='default')
	const external=source.createInstance();host.appendChild(external)
	const key=Object.keys(external.componentProperties).find(k=>k.startsWith('Label#'))
	external.setProperties({[key]:'이름이 긴 항목을 다른 프로젝트로 이동하기'})
	refreshNodes(graph,figma,runtime,tokens,host)
	assert.ok(external.width>250,'긴 문구의 폭 갱신 실패')
	for(const family of ['Dialog','Menu','Sheet']){
	 const instance=find(family).children.find(n=>n.type==='COMPONENT').createInstance();host.appendChild(instance)
	 if (family === 'Menu') {
	  const rename = Object.keys(instance.componentProperties).find(key => key.startsWith('Rename#'))
	  instance.setProperties({ [rename]: '기록 제목 편집' })
	 } else assert.ok(instance.findAll(n=>n.type==='INSTANCE').length,`${family} 하위 인스턴스가 없다`)
	 refreshNodes(graph,figma,runtime,tokens,host)
	 assert.ok(instance.effects[0].color.a>.27,`${family} 신규 다크 인스턴스 그림자 불일치`)
	 if (family === 'Menu') assert.deepEqual(instance.findAll(n => n.name === 'menu-rename').map(n => n.characters), ['기록 제목 편집'], '모드 전환 뒤 메뉴 문구 오버라이드 유실')
	 for(const nested of instance.findAll(n=>n.type==='INSTANCE'))assert.equal(nested.mainComponent.type,'COMPONENT','중첩 인스턴스 원본 유실')
	}
	host.remove(); restore()
	console.log('fig-specimen-check: 표본 배치, 모드와 상태, 타입과 문구, 인스턴스 속성 검증 통과')
}
