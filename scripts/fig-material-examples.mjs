import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { figRuntime, normalizeComponentMetadata } from './fig-cli.mjs'
import { hexToRgba } from './fig-vars.mjs'
import { applyMaterial } from './fig-materials.mjs'

export function buildMaterialExamples(graph, api, runtime, tokens) {
	const page=api.root.children.find(p=>p.name==='Materials')??api.createPage()
	page.name='Materials'; api.currentPage=page
	for(const node of [...page.children])if(node.name==='neyuki/material-examples')node.remove()
	const semantic=api.getLocalVariableCollections().find(c=>c.name==='Semantic')
	const variables=new Map(api.getLocalVariables().map(v=>[v.name,v.id]))
	const library=api.root.children.find(p=>p.name==='Components')
	const paint=hex=>{const {a,...color}=hexToRgba(hex);return {type:'SOLID',color:{...color,a:1},opacity:a,visible:true}}
	const make=(parent,name,x,y,width,height,fill,mode='light',radius=0,type='FRAME')=>{
		const node=api.wrapNode(graph.createNode(type,parent.id,{name,x,y,width,height,cornerRadius:radius,clipsContent:false,fills:fill?[paint(tokens.semantic[mode][fill]?.$value??fill)]:[]}).id)
		if(variables.has(fill))api.bindVariable(node.id,'fills/0/color',variables.get(fill))
		return node
	}
	const text=(parent,name,value,x,y,width,size=16,color='text',mode='light',weight=400)=>{
		const node=make(parent,name,x,y,width,Math.ceil(size*1.6),color,mode,0,'TEXT')
		graph.updateNode(node.id,{text:value,fontFamily:'Pretendard JP',fontSize:size,fontWeight:weight,lineHeight:size*1.4,textAutoResize:'NONE'})
		return node
	}
	function instance(parent,family,values,x,y,width,height,mode) {
		const set=library.findAll(n=>n.type==='COMPONENT_SET'&&n.name===family)[0]
		const source=set.children.find(n=>n.type==='COMPONENT'&&Object.entries({...values,Theme:mode}).every(([k,v])=>graph.getNode(n.id).componentPropertyValues[k]===v))
		assert.ok(source,`예시 원본 없음: ${family}/${JSON.stringify(values)}/${mode}`)
		const node=source.createInstance();parent.appendChild(node);node.name=`example/${family}/${values.Kind??values.Material}`
		const definitions=graph.getNode(set.id).componentPropertyDefinitions.filter(d=>d.type==='VARIANT')
		graph.updateNode(node.id,{componentPropertyAssignments:Object.fromEntries(definitions.map(d=>[d.id,graph.getNode(source.id).componentPropertyValues[d.name]]))})
		node.x=x;node.y=y;if(width&&height)node.resize(width,height)
		runtime.recordInstanceOverride(graph,node.id,['x','y','width','height'])
		applyMaterial(graph,api,node,tokens,mode,runtime)
		return node
	}
	const root=make(page,'neyuki/material-examples',0,0,2160,2496,'bg')
	text(root,'examples-title','neyuki · 재질 관찰실',48,36,1968,40,'text','light',600)
	text(root,'examples-intro','같은 화면을 나란히 비교한다. 아래의 관찰 표본에서 투명도와 흐림을 따로 확인한다.',48,98,1968,20,'text-2')
	for(const [index,mode] of ['light','dark'].entries()) {
		const board=make(root,`examples/${mode}`,24,164+index*1152,2112,1120,'bg',mode,16)
		graph.updateNode(board.id,{variableModes:{[semantic.id]:semantic.modes.find(m=>m.name.toLowerCase()===mode).modeId}})
		text(board,`mode-${mode}`,mode==='light'?'LIGHT · 차분한 밝은 면':'DARK · 차가운 어두운 면',24,20,2000,24,'text',mode,600)
		text(board,'before-label','01  적용 전 · 불투명 표면',24,72,1008,20,'text',mode,600)
		text(board,'after-label','02  적용 후 · Ground + Layer + Veil',1080,72,1008,20,'text',mode,600)
		for(const [side,enabled] of [false,true].entries()) {
			const scene=make(board,enabled?'material-after':'material-before',24+side*1056,116,1008,440,null,mode,12)
			if(enabled)instance(scene,'Material',{Kind:'ground'},0,0,1008,440,mode)
			else make(scene,'plain-ground',0,0,1008,440,'material-ground',mode,12)
			text(scene,'scene-title','기록 보드',24,24,600,28,'text',mode,600)
			text(scene,'scene-context','최근 작업 · 표지와 목록 위에서 옵션을 연 상태',24,62,860,16,'text-2',mode)
			if(enabled)instance(scene,'Material',{Kind:'layer'},24,108,960,304,mode)
			else make(scene,'plain-layer',24,108,960,304,'surface',mode,12)
			for(const [i,tone] of ['accent','ok','warn'].entries()) {
				const card=make(scene,`record-cover-${i}`,48+i*304,132,288,160,tone,mode,8)
				make(card,`cover-stripe-${i}`,0,36,288,6,'material-ground',mode)
				make(card,`cover-stripe-${i}-2`,0,100,288,3,'material-ground',mode)
				text(card,`cover-number-${i}`,`0${i+1}`,20,44,220,48,'text-on-fill',mode,600)
				text(scene,`record-title-${i}`,['화면의 기본 구조','표면과 경계','다음 작업'][i],48+i*304,316,288,18,'text',mode,600)
				text(scene,`record-meta-${i}`,'오늘 · 검토 중',48+i*304,350,288,15,'text-2',mode)
			}
			instance(scene,'Menu',{Kind:'actions',Material:enabled?'veil':'solid'},704,124,null,null,mode)
		}
		text(board,'reading-note','위: 색 번짐과 콘텐츠 층의 차이. 메뉴 뒤의 표지색과 가는 선이 비치는 정도를 비교한다.',24,578,2040,17,'text-2',mode)
		text(board,'probe-heading','03  베일의 구성 · 동일한 관찰용 배경 위에서 비교',24,638,2040,24,'text',mode,600)
		const captions=[['원본 배경','색과 선이 선명하다.'],['투명도만','실제 베일의 채움. 배경 흐림 없음.'],['흐림만 · 설명용','12px 배경 흐림. 채움은 투명하다.'],['neyuki Veil · 실제 재질','실제 채움 + 12px 흐림 + 콘텐츠.']]
		for(const [i,[title,caption]] of captions.entries()) {
			const x=24+i*528
			text(board,`probe-label-${i}`,title,x,690,480,20,'text',mode,600)
			const probe=make(board,`material-probe-${i}`,x,732,480,240,'surface-2',mode,12)
			make(probe,'blue-block',0,0,160,240,'accent',mode)
			make(probe,'green-block',160,0,160,240,'ok',mode)
			make(probe,'amber-block',320,0,160,240,'warn',mode)
			for(let line=0;line<9;line++)make(probe,`probe-line-${line}`,0,24+line*24,480,2,'material-ground',mode)
			text(probe,'probe-background-word','NEYUKI',20,66,440,64,'text-on-fill',mode,600)
			if(i===1)make(probe,'tint-only',16,40,448,168,'material-veil',mode,12)
			if(i===2) {
				// Figma는 채움이 완전히 투명하면 배경 흐림을 그리지 않는다.
				const blur=make(probe,'blur-only',16,40,448,168,'#ffffff03',mode,12)
				graph.updateNode(blur.id,{effects:[{type:'BACKGROUND_BLUR',radius:parseFloat(tokens.size['material-blur'].$value),color:{r:0,g:0,b:0,a:0},offset:{x:0,y:0},spread:0,visible:true}]})
			}
			if(i===3) {
				instance(probe,'Material',{Kind:'veil'},16,40,448,168,mode)
				text(probe,'veil-content','읽는 내용은 또렷하게',40,80,400,24,'text',mode,600)
				text(probe,'veil-content-note','배경의 형태는 누르고 색감만 남긴다.',40,130,400,17,'text-2',mode)
			}
			text(board,`probe-caption-${i}`,caption,x,990,480,16,'text-2',mode)
		}
		text(board,'probe-note','관찰용 배경은 효과 확인을 위해 강한 색과 선을 썼다. ‘흐림만’은 설명용이며 제품 표면은 오른쪽의 실제 Veil을 사용한다.',24,1054,2050,16,'text-2',mode)
	}
	return root
}

export function checkMaterialExamples(api) {
	const root=api.root.children.find(p=>p.name==='Materials')?.children.find(n=>n.name==='neyuki/material-examples')
	assert.ok(root,'별도 Materials 예시 페이지가 없다')
	for(const mode of ['light','dark']) {
		const board=root.children.find(n=>n.name===`examples/${mode}`)
		assert.ok(board)
		for (const name of ['material-before', 'material-after']) {
			const scene = board.children.find(n => n.name === name)
			assert.ok(scene)
			const menu = scene.children.find(n => n.name === 'example/Menu/actions')
			const title = scene.children.find(n => n.name === 'record-title-2')
			const cover = scene.children.find(n => n.name === 'record-cover-2')
			const stripe = cover.children.find(n => n.name === 'cover-stripe-2')
			assert.ok(menu.y + menu.height <= title.y, `${mode}/${name} 메뉴가 기록 제목을 가린다`)
			assert.ok(menu.x < cover.x + stripe.x + stripe.width && menu.x + menu.width > cover.x + stripe.x && menu.y < cover.y + stripe.y + stripe.height && menu.y + menu.height > cover.y + stripe.y, `${mode}/${name} 메뉴가 표지의 줄무늬와 겹치지 않는다`)
		}
		assert.equal(board.children.filter(n=>n.name.startsWith('material-probe-')).length,4)
		const blur = board.findAll(n => n.name === 'blur-only')
		assert.equal(blur.length, 1, `${mode} 흐림 표본 수 불일치`)
		assert.ok(blur[0].effects.some(e => e.type === 'BACKGROUND_BLUR' && e.radius === 12 && e.visible), `${mode} 배경 흐림 유실`)
		assert.ok(api.graph.getNode(blur[0].id).fills.some(p => p.visible && p.opacity >= .01), `${mode} 배경 흐림에 필요한 채움 유실`)
	}
	for(const node of root.findAll(()=>true))if(!node.name.startsWith('ring/')&&node.name!=='outline-ring')assert.ok(node.x>=0&&node.y>=0&&node.x+node.width<=node.parent.width+1&&node.y+node.height<=node.parent.height+1,`재질 예시 범위 넘침: ${node.name}`)
}

if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
	const file=resolve('neyuki.fig'),input=resolve(process.argv[2]??file),runtime=await figRuntime()
	const graph=await runtime.parseFigFile(new Uint8Array(readFileSync(input)),{populate:'all'}),api=new runtime.FigmaAPI(graph)
	const before=api.root.children.flatMap(p=>p.findAll(n=>n.type==='COMPONENT')).length
	const tokens=JSON.parse(readFileSync(new URL('../tokens.json',import.meta.url),'utf8'))
	buildMaterialExamples(graph,api,runtime,tokens)
	normalizeComponentMetadata(graph,graph.getAllNodes())
	const {data}=await new runtime.IORegistry(runtime.BUILTIN_IO_FORMATS).writeDocument('fig',graph)
	const checked=new runtime.FigmaAPI(await runtime.parseFigFile(data,{populate:'all'}))
	checkMaterialExamples(checked)
	assert.equal(checked.root.children.flatMap(p=>p.findAll(n=>n.type==='COMPONENT')).length,before,'기존 원본 유실')
	writeFileSync(`${file}.next`,data);renameSync(`${file}.next`,file)
	console.log('Materials 페이지: 적용 전/후·투명도/흐림 분해·라이트/다크 예시 저장')
}
