// 저장된 인스턴스의 원본 연결을 유지하면서 문구, 배치, 모드별 색을 갱신한다.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { figRuntime, normalizeComponentMetadata, prepareFigLayout } from './fig-cli.mjs'
import { applyMaterial } from './fig-materials.mjs'

export function syncTextReferences(graph,api,runtime) {
	const path=(node,root)=>{const parts=[];for(let n=node;n&&n.id!==root.id;n=n.parent)parts.unshift(n.name);return parts.join('/')}
	for(const source of api.root.children.flatMap(p=>p.findAll(n=>n.type==='COMPONENT'))) {
		const own=new Set(graph.getNode(source.id).componentPropertyDefinitions.filter(d=>d.type==='TEXT').map(d=>d.id))
		const references=source.findAll(n=>n.type==='TEXT').flatMap(n=>{
			const refs=graph.getNode(n.id).componentPropertyReferences.filter(r=>own.has(r.propertyId))
			return refs.length?[{path:path(n,source),refs}]:[]
		})
		for(const raw of graph.getInstances(source.id)) {
			const instance=api.getNodeById(raw.id),targets=new Map(instance.findAll(n=>n.type==='TEXT').map(n=>[path(n,instance),n]))
			for(const item of references) {
				const target=targets.get(item.path);if(!target)continue
				const old=graph.getNode(target.id).componentPropertyReferences,next=[...old,...item.refs.filter(r=>!old.some(o=>o.propertyId===r.propertyId&&o.field===r.field))]
				if(next.length!==old.length){graph.updateNode(target.id,{componentPropertyReferences:next});runtime.recordInstanceOverride(graph,target.id,['componentPropertyReferences'])}
			}
		}
	}
}

export function reapplyProperties(graph,api,runtime) {
	for(const instance of api.root.children.flatMap(p=>p.findAll(n=>n.type==='INSTANCE'))) {
		for(const [name,property] of Object.entries(instance.componentProperties).filter(([,p])=>['TEXT','BOOLEAN'].includes(p.type))) {
			instance.setProperties({[name]:property.value})
			const id=name.slice(name.indexOf('#')+1),field=property.type==='TEXT'?'TEXT':'VISIBLE'
			// core의 중첩 대상 조회 대신 저장된 참조 대상을 명시적으로 갱신한다.
			for(const target of instance.findAll(n=>graph.getNode(n.id).componentPropertyReferences.some(r=>r.propertyId===id&&r.field===field))) {
				const key=field==='TEXT'?'text':'visible',value=field==='TEXT'?String(property.value):property.value
				graph.updateNode(target.id,{[key]:value});runtime.recordInstanceOverride(graph,target.id,[key])
				// 바깥에 공개한 문구와 중첩 인스턴스의 문구를 같은 값으로 맞춘다.
				if(field==='TEXT')for(let owner=target.parent;owner;owner=owner.parent)if(owner.type==='INSTANCE') {
					const refs=graph.getNode(target.id).componentPropertyReferences.filter(r=>r.field==='TEXT')
					const ids=new Set(Object.keys(owner.componentProperties).filter(k=>owner.componentProperties[k].type==='TEXT').map(k=>k.slice(k.indexOf('#')+1)))
					const assignments={...graph.getNode(owner.id).componentPropertyAssignments}
					for(const ref of refs)if(ids.has(ref.propertyId))assignments[ref.propertyId]=value
					graph.updateNode(owner.id,{componentPropertyAssignments:assignments})
				}
			}
		}
	}
}

export function refreshNodes(graph, api, runtime, tokens, root = api.root, settle = true) {
	const nodes = root.type === 'DOCUMENT' ? api.root.children.flatMap(p => p.findAll(() => true)) : [root, ...root.findAll(() => true)]
	const semantic = api.getLocalVariableCollections().find(c => c.name === 'Semantic')
	const darkMode = semantic.modes.find(m => m.name === 'Dark').modeId
	const roles = { Menu: 'popup', Tooltip: 'popup', Toast: 'popup', Sheet: 'overlay', Dialog: 'modal', menu: 'popup', tooltip: 'popup', toast: 'popup', sheet: 'overlay', dialog: 'modal' }
	const change = (node, fields) => {
		const data=graph.getNode(node.id)
		const changed=Object.keys(fields).filter(k=>k!=='derivedLayout'&&JSON.stringify(data[k])!==JSON.stringify(fields[k]))
		graph.updateNode(node.id, fields)
		if(changed.length) runtime.recordInstanceOverride(graph, node.id, changed)
	}
	for (const node of nodes) {
		let data = graph.getNode(node.id)
		// 복사한 중첩 인스턴스의 대응 관계와 실제 컴포넌트 참조를 분리한다.
		if (node.type === 'INSTANCE') {
			let main = graph.getNode(data.componentId)
			const visited = new Set()
			while (main?.type === 'INSTANCE' && !visited.has(main.id)) { visited.add(main.id); main = graph.getNode(main.componentId) }
			if (main?.type === 'COMPONENT' && main.id !== data.componentId) {
				let outer = node.parent
				while (outer && outer.type !== 'INSTANCE') outer = outer.parent
				if (outer) {
					const raw = graph.getNode(outer.id)
					runtime.setInstanceOverride(raw.instanceOverrides,outer.id,node.id,'sourceComponentId',data.componentId)
					graph.updateNode(outer.id,{instanceOverrides:raw.instanceOverrides})
				}
				graph.updateNode(node.id, { componentId: main.id })
				data = graph.getNode(node.id)
			}
			if(main?.type==='COMPONENT') {
				// 원본에 지정한 미리보기 모드가 인스턴스의 상속을 막지 않게 한다.
				if (main.componentPropertyValues.Theme && data.variableModes[semantic.id] && !runtime.hasInstanceOverride(graph, node.id, 'variableModes')) {
					const variableModes = { ...data.variableModes }
					delete variableModes[semantic.id]
					graph.updateNode(node.id, { variableModes })
				}
				const definitions=graph.getNode(main.parentId)?.componentPropertyDefinitions??[]
				const assignments={...data.componentPropertyAssignments,...Object.fromEntries(definitions.filter(d=>d.type==='VARIANT').map(d=>[d.id,main.componentPropertyValues[d.name]]))}
				if(JSON.stringify(assignments)!==JSON.stringify(data.componentPropertyAssignments)) graph.updateNode(node.id,{componentPropertyAssignments:assignments})
			}
		}
		if (node.type === 'COMPONENT' && node.parent?.parent?.name === `library/${node.parent.name}` && data.componentPropertyValues.Theme === 'dark' && data.variableModes[semantic.id] !== darkMode) {
			graph.updateNode(node.id, { variableModes: { ...data.variableModes, [semantic.id]: darkMode } })
		}
		const modeId = graph.getNodeVariableModeId(node.id, semantic.id)
		const mode = semantic.modes.find(m => m.modeId === modeId).name.toLowerCase()
		if(node.type==='INSTANCE' && node.mainComponent?.type==='COMPONENT') {
			const main=node.mainComponent,values=graph.getNode(main.id).componentPropertyValues
			if(values.Theme && values.Theme!==mode) {
				const target=main.parent.children.find(n=>n.type==='COMPONENT'&&Object.entries(values).every(([key,value])=>graph.getNode(n.id).componentPropertyValues[key]===(key==='Theme'?mode:value)))
				assert.ok(target,'해당 모드의 이펙트 변형이 없다')
				const path=n=>{const names=[];for(let p=n;p&&p.id!==node.id;p=p.parent)names.unshift(p.name);return names.join('/')}
				const overrides=node.findAll(()=>true).map(n=>({path:path(n),fields:Object.fromEntries(runtime.INSTANCE_SYNC_FIELDS.filter(k=>runtime.hasInstanceOverride(graph,n.id,k)).map(k=>[k,structuredClone(graph.getNode(n.id)[k])]))}))
				const props=Object.entries(node.componentProperties).filter(([,p])=>p.type!=='VARIANT').map(([key,p])=>[key.split('#')[0],p.value])
				graph.swapInstanceComponent(node.id,target.id)
				for(const [name,value] of props){const key=Object.keys(node.componentProperties).find(k=>k.startsWith(`${name}#`));if(key)node.setProperties({[key]:value})}
				const children=new Map(node.findAll(()=>true).map(n=>[path(n),n]))
				for(const saved of overrides){const child=children.get(saved.path);if(child&&Object.keys(saved.fields).length){graph.updateNode(child.id,saved.fields);runtime.recordInstanceOverride(graph,child.id,Object.keys(saved.fields))}}
				return refreshNodes(graph,api,runtime,tokens,root,settle)
			}
		}
		const family = node.type === 'INSTANCE' ? node.mainComponent?.parent?.name : node.name
		const role = roles[family]
		if (role) change(node, { effects: [...data.effects.filter(e => e.type !== 'DROP_SHADOW'), ...tokens.shadow[mode][role].$value.map(e => {
			const hex = e.color.slice(1), ch = i => Number.parseInt(hex.slice(i, i + 2), 16) / 255
			return { type: 'DROP_SHADOW', color: { r: ch(0), g: ch(2), b: ch(4), a: ch(6) }, offset: { x: parseFloat(e.offsetX), y: parseFloat(e.offsetY) }, radius: parseFloat(e.blur), spread: parseFloat(e.spread), visible: true, blendMode: 'NORMAL' }
		})] })
		applyMaterial(graph,api,node,tokens,mode,runtime)
		for (const paint of ['fills', 'strokes']) {
			const value = data[paint].map((p, i) => {
				const id = data.boundVariables[`${paint}/${i}/color`]
				const resolved = id && graph.resolveColorVariableForNode(node.id, id)
				if (p.type !== 'SOLID' || !resolved) return p
				const { a: opacity, ...rgb } = resolved
				return { ...p, color: { ...rgb, a: 1 }, opacity }
			})
			if (JSON.stringify(data[paint]) !== JSON.stringify(value)) change(node, { [paint]: value })
		}
		if (node.type !== 'TEXT' || data.sharedStyleType) continue
		const measured = data.text ? runtime.getTextMeasurer()(data, data.textAutoResize === 'WIDTH_AND_HEIGHT' ? 1e6 : Math.max(1, data.width)) : { width:0,height:0 }
		assert.ok(measured, `텍스트 서체를 측정하지 못했다: ${node.name}/${data.fontFamily}/${data.fontWeight}`)
		const width = data.textAutoResize === 'WIDTH_AND_HEIGHT' ? measured.width : data.width
		const height = data.textAutoResize === 'NONE' ? data.height : measured.height
		if (Math.abs(width - data.width) > .01 || Math.abs(height - data.height) > .01) change(node, { width, height, derivedLayout: { ...data.derivedLayout, width, height } })
	}
	// 불러온 배치 크기가 편집한 라벨을 이전 폭에 가두지 않도록 갱신한다.
	for (const node of [...nodes].reverse().filter(n => ['HORIZONTAL', 'VERTICAL'].includes(n.layoutMode))) {
		const d = graph.getNode(node.id), horizontal = d.layoutMode === 'HORIZONTAL'
		const children = graph.getChildren(node.id).filter(n => n.visible && n.layoutPositioning !== 'ABSOLUTE')
		const gap = d.primaryAxisAlign === 'SPACE_BETWEEN' ? 0 : d.itemSpacing * Math.max(0, children.length - 1)
		const w = d.paddingLeft + d.paddingRight + (horizontal ? children.reduce((sum,n) => sum + n.width, gap) : Math.max(0, ...children.map(n => n.width)))
		const h = d.paddingTop + d.paddingBottom + (horizontal ? Math.max(0, ...children.map(n => n.height)) : children.reduce((sum,n) => sum + n.height, gap))
		const managed=key=>d.pluginData.find(entry=>entry.pluginId==='neyuki'&&entry.key===key)?.value
		const fixedWidth=runtime.hasInstanceOverride(graph,node.id,'width') && managed('layout-width')!==String(d.width)
		const fixedHeight=runtime.hasInstanceOverride(graph,node.id,'height') && managed('layout-height')!==String(d.height)
		const width = Math.min(d.maxWidth??Infinity,Math.max(d.minWidth??0,!fixedWidth && (horizontal ? d.primaryAxisSizing : d.counterAxisSizing) === 'HUG' ? w : d.width))
		const height = Math.min(d.maxHeight??Infinity,Math.max(d.minHeight??0,!fixedHeight && (horizontal ? d.counterAxisSizing : d.primaryAxisSizing) === 'HUG' ? h : d.height))
		change(node, { width, height, derivedLayout: { ...d.derivedLayout, width, height } })
		if(node.type==='INSTANCE') {
			let pluginData=[...d.pluginData]
			for(const [key,value,fixed] of [['layout-width',width,fixedWidth],['layout-height',height,fixedHeight]])if(!fixed)pluginData=[...pluginData.filter(e=>!(e.pluginId==='neyuki'&&e.key===key)),{pluginId:'neyuki',key,value:String(value)}]
			graph.updateNode(node.id,{pluginData})
		}
		runtime.computeLayout(graph, node.id)
		// 불러온 프레임의 자식 위치도 편집된 내용에 맞춰 다시 계산한다.
		const current=graph.getNode(node.id), main=horizontal?'width':'height',cross=horizontal?'height':'width'
		const start=horizontal?current.paddingLeft:current.paddingTop,end=horizontal?current.paddingRight:current.paddingBottom
		const crossStart=horizontal?current.paddingTop:current.paddingLeft,crossEnd=horizontal?current.paddingBottom:current.paddingRight
		const available=current[main]-start-end,total=children.reduce((sum,n)=>sum+n[main],0)
		const spacing=current.primaryAxisAlign==='SPACE_BETWEEN'&&children.length>1?Math.max(0,(available-total)/(children.length-1)):current.itemSpacing
		const occupied=total+spacing*Math.max(0,children.length-1)
		let cursor=start+(current.primaryAxisAlign==='CENTER'?Math.max(0,(available-occupied)/2):current.primaryAxisAlign==='MAX'?Math.max(0,available-occupied):0)
		for(const child of children){
			const extra=Math.max(0,current[cross]-crossStart-crossEnd-child[cross])
			const offset=crossStart+(current.counterAxisAlign==='CENTER'?extra/2:current.counterAxisAlign==='MAX'?extra:0)
			const x=horizontal?cursor:offset,y=horizontal?offset:cursor
			change(api.getNodeById(child.id),{x,y,derivedLayout:{...child.derivedLayout,x,y}})
			cursor+=child[main]+spacing
		}
	}
	for (const node of nodes.filter(n => ['underline', 'tab-indicator', 'loading-spinner', 'outline-ring'].includes(n.name) || n.name.startsWith('ring/'))) {
		const p = node.parent
		// 부모의 배치 크기에 맞춰 표시선, 스피너, 초점 링의 위치를 갱신한다.
		if (node.name === 'underline') change(node, { width: p.children.find(n => n.type === 'TEXT').width, height: 1 })
		else if (node.name === 'tab-indicator') change(node, { x: 16, width: Math.max(1, p.width - 32), height: 2 })
		else if (node.name === 'loading-spinner') change(node, { x: (p.width - node.width) / 2, y: (p.height - node.height) / 2 })
		else {
			const outset = node.name.startsWith('ring/fld/') ? 3 : 4
			change(node, { x: -outset, y: -outset, width: p.width + outset * 2, height: p.height + outset * 2 })
		}
	}
	runtime.computeAllLayouts(graph)
	// 불러온 표본의 실제 글자 높이는 첫 배치 계산이 끝난 뒤에 반영된다.
	if(settle) { syncTextReferences(graph,api,runtime); reapplyProperties(graph,api,runtime); refreshNodes(graph,api,runtime,tokens,root,false) }
}

export async function refreshFile(file = resolve('neyuki.fig')) {
	const runtime = await figRuntime()
	const graph = await runtime.parseFigFile(new Uint8Array(readFileSync(file)), { populate: 'all' })
	const api = new runtime.FigmaAPI(graph)
	const tokens = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8'))
	const ck = await runtime.initCanvasKit(), renderer = new runtime.SkiaRenderer(ck, ck.MakeSurface(1,1))
	await renderer.loadFonts()
	for (const [family, styles] of [['Pretendard JP', ['Regular','Medium','SemiBold']], ['Menlo',['Regular']]]) for (const style of styles) assert.ok(await runtime.fontManager.loadFont(family, style))
	const restore = await prepareFigLayout(runtime, renderer, graph, graph.getPages()[0].id)
	const allInstances=api.root.children.flatMap(p=>p.findAll(n=>n.type==='INSTANCE'))
	const preserved=n=>Object.fromEntries(Object.entries(n.componentProperties).filter(([key,p])=>p.type!=='VARIANT'||key!=='Theme'))
	const before = allInstances.filter(n=>graph.getNode(n.id).source.id).map(n => ({ id:n.id, family:n.mainComponent?.parent?.name, props:preserved(n) }))
	refreshNodes(graph, api, runtime, tokens)
	for (const n of before) { const actual = api.getNodeById(n.id); assert.equal(actual.mainComponent.parent.name,n.family); assert.deepEqual(preserved(actual),n.props) }
	normalizeComponentMetadata(graph, graph.getAllNodes())
	const { data } = await new runtime.IORegistry(runtime.BUILTIN_IO_FORMATS).writeDocument('fig',graph)
	const checked = new runtime.FigmaAPI(await runtime.parseFigFile(data,{populate:'all'}))
	assert.equal(checked.root.children.flatMap(p=>p.findAll(n=>n.type==='INSTANCE')).length,allInstances.length)
	const styles = doc => runtime.getSharedStyles(doc, 'text').map(({ id, name }) => [id, name])
	assert.deepEqual(styles(checked.graph), styles(graph), '텍스트 스타일 또는 ID가 바뀌었다')
	writeFileSync(`${file}.next`,data); renameSync(`${file}.next`,file); restore()
	console.log('fig-refresh: 인스턴스 원본·속성을 유지하며 텍스트·배치·모드별 표현 저장')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await refreshFile(process.argv[2] && resolve(process.argv[2]))
