import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { figRuntime } from './fig-cli.mjs'
import { buildCollections } from './fig-vars.mjs'
import { hexToRgba } from './fig-vars.mjs'
import { checkMaterialExamples } from './fig-material-examples.mjs'

export function checkSpecimen(figma, tokens) {
	const page = figma.root.children.find((n) => n.name === 'neyuki' && n.type === 'CANVAS')
	assert.ok(page, 'neyuki 페이지가 없다')
	const semantic = figma.getLocalVariableCollections().find((c) => c.name === 'Semantic')
	assert.equal(figma.getLocalVariables().length, buildCollections(tokens).collections.reduce((n,c)=>n+c.variables.length,0), '시스템 변수가 유실되거나 추가됐다')
	for (const mode of ['light', 'dark']) {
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
			const expected = token.$value
			assert.equal(node.fontSize, Number.parseFloat(expected.fontSize))
			assert.ok(Math.abs(node.lineHeight - node.fontSize * expected.lineHeight) < 0.001, `${name} 행간 불일치`)
			assert.ok(Math.abs(node.letterSpacing - Number.parseFloat(expected.letterSpacing ?? '0') * node.fontSize) < 0.001, `${name} 자간 불일치`)
			assert.ok(expected.fontFamily.includes(node.fontName.family), `${name} 서체 불일치`)
			const weight = node.fontName.family === 'Menlo' && expected.fontWeight === 500 ? 400 : expected.fontWeight
			assert.equal(figma.graph.getNode(node.id).fontWeight, weight)
		}
		assert.ok(find('ts/article-body').characters.includes('冬'), '일본어 본문 표본이 없다')
		assert.match(find('ts/article-body').characters, /다양한\s+프로젝트의\s+바탕이\s+된다\./u, '한국어 본문은 어절 단위로 줄바꿈')
		for (const variant of ['primary', 'secondary', 'danger']) {
			for (const state of ['default', 'hover', 'pressed', 'focus', 'disabled']) find(`btn/${variant}/${state}`)
			assert.equal(find(`btn/${variant}/disabled`).opacity, 1)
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
	checkMaterialExamples(figma)
}

function checkLibrary(figma, semantic, tokens) {
	const library = figma.root.children.find(p => p.name === 'Components')?.children.find(n => n.name === 'neyuki/library')
	const patterns = figma.root.children.find(p => p.name === 'Patterns')
	assert.ok(library && patterns, '컴포넌트·패턴 페이지가 없다')
	const sets = library.findAll(n => n.type === 'COMPONENT_SET')
	assert.deepEqual(sets.map(n => n.name).sort(), ['Button', 'Field', 'Chip', 'Badge', 'Choice', 'Link', 'Icon', 'Divider', 'Progress', 'Alert', 'Toast', 'Empty', 'Dialog', 'Tab', 'MenuItem', 'Menu', 'Sheet', 'Tooltip', 'Pagination','Disclosure','ListRow','Breadcrumb','ButtonGroup','TableCell','Material'].sort())
	assert.ok(library.findAll(n => n.type === 'COMPONENT').length >= 300)
	for (const set of sets) {
		const definitions = set.componentPropertyDefinitions
		const propertyIds = new Map()
		for (const component of set.children.filter(n => n.type === 'COMPONENT')) {
			const values = figma.graph.getNode(component.id).componentPropertyValues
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
			if (set.name === 'Menu') for (const item of component.findAll(n => n.name.startsWith('menu-item/'))) {
				const id = figma.graph.getNode(item.id).boundVariables['fills/0/color']
				assert.equal(figma.getVariableById(id)?.name, 'surface', '행위 메뉴 배경의 테마 바인딩 유실')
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
				assert.equal(figma.graph.getNode(target.id).textAutoResize, 'WIDTH_AND_HEIGHT', '재사용 라벨 자동 크기 유실')
			}
		}
	}
	for (const frame of [library, ...patterns.children.filter(n => ['neyuki/patterns/light', 'neyuki/patterns/dark'].includes(n.name))]) for (const node of frame.findAll(() => true)) {
		if (node.parent.type === 'CANVAS' || node.name.startsWith('ring/') || node.name === 'outline-ring') continue
		let hidden=false; for(let p=node;p&&p.id!==frame.id;p=p.parent)if(!p.visible){hidden=true;break}
		if(hidden)continue
		assert.ok(node.x >= -1 && node.y >= -1 && node.x + node.width <= node.parent.width + 1 && node.y + node.height <= node.parent.height + 1, `${frame.name}/${node.name} 콘텐츠 넘침: ${node.x},${node.y},${node.width},${node.height} / ${node.parent.name} ${node.parent.width},${node.parent.height}`)
	}
	for (const mode of ['light', 'dark']) {
		const panel = patterns.children.find(n => n.name === `neyuki/patterns/${mode}`)
		assert.ok(panel)
		assert.equal(figma.graph.getNode(panel.id).variableModes[semantic.id], semantic.modes.find(m => m.name.toLowerCase() === mode).modeId)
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
		for(const child of veil.findAll(n=>n.type==='INSTANCE'&&['rename-control','disabled-control','duplicate-control','delete-control'].includes(n.name)))assert.equal(figma.graph.getNode(child.id).fills[0]?.opacity,0,'베일 아래 행이 불투명하게 복원됐다')
	}
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
	const file = resolve(process.argv[2] ?? 'neyuki.fig')
	const { parseFigFile, FigmaAPI, initCanvasKit, SkiaRenderer, fontManager, computeLayout, computeAllLayouts } = await figRuntime()
	const graph = await parseFigFile(new Uint8Array(readFileSync(file)), { populate: 'all' })
	const ck = await initCanvasKit()
	const renderer = new SkiaRenderer(ck, ck.MakeSurface(1, 1))
	await renderer.loadFonts()
	for (const family of ['Pretendard JP', 'Menlo']) for (const style of family === 'Menlo' ? ['Regular'] : ['Regular', 'Medium', 'SemiBold']) assert.ok(await fontManager.loadFont(family, style), `검증 서체가 없다: ${family}/${style}`)
	const restore = await renderer.prepareForExport(graph, graph.getPages()[0].id, [])
	for (const instance of new FigmaAPI(graph).root.children.find(p => p.name === 'Patterns').findAll(n => n.type === 'INSTANCE')) computeLayout(graph, instance.id)
	computeAllLayouts(graph)
	computeAllLayouts(graph)
	checkSpecimen(new FigmaAPI(graph), JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8')))
	const { refreshNodes } = await import('./fig-refresh.mjs')
	const runtime = await figRuntime()
	const figma = new FigmaAPI(graph), tokens=JSON.parse(readFileSync(new URL('../tokens.json',import.meta.url),'utf8'))
	assert.equal(runtime.getSharedStyles(graph,'text').filter(s=>s.name.startsWith('ny/')).length,10,'타입 스타일 유실')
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
	 assert.ok(instance.findAll(n=>n.type==='INSTANCE').length,`${family} 하위 인스턴스가 없다`)
	 refreshNodes(graph,figma,runtime,tokens,host)
	 assert.ok(instance.effects[0].color.a>.27,`${family} 신규 다크 인스턴스 그림자 불일치`)
	 for(const nested of instance.findAll(n=>n.type==='INSTANCE'))assert.equal(nested.mainComponent.type,'COMPONENT','중첩 인스턴스 원본 유실')
	}
	host.remove(); restore()
	console.log('fig-specimen-check: 구조·모드·타입·상태·컴포넌트·중첩 인스턴스·타입 스타일·신규 다크·긴 문구·속성 오버라이드·모바일 경계 확인 완료')
}
