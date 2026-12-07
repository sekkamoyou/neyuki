import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { figRuntime } from './fig-cli.mjs'
import { updateLibraryInPlace } from './fig-library-update.mjs'

const runtime=await figRuntime(), graph=await runtime.parseFigFile(new Uint8Array(readFileSync('neyuki.fig')),{populate:'all'}), api=new runtime.FigmaAPI(graph)
const source=api.root.children.find(p=>p.name==='Components').findAll(n=>n.type==='COMPONENT'&&n.parent?.name==='MenuItem'&&n.name==='Tone=default, State=default')[0]
assert.ok(source, '갱신 검사에 필요한 MenuItem 원본이 없다')
const previous=api.createFrame(), next=api.createFrame(), host=api.createFrame()
const main=api.wrapNode(graph.cloneTree(source.id,previous.id).id)
const iconSlot = api.createFrame()
iconSlot.name = 'icon/check/text-2/1'
main.appendChild(iconSlot)
const instance=main.createInstance();host.appendChild(instance);instance.x=123;instance.y=45
const label=Object.keys(instance.componentProperties).find(k=>k.startsWith('Label#'))
instance.setProperties({[label]:'사용자가 편집한 라벨'})
const edited=instance.findAll(n=>n.type==='TEXT').find(n=>n.characters==='사용자가 편집한 라벨')
graph.updateNode(edited.id,{fontSize:18});runtime.recordInstanceOverride(graph,edited.id,['fontSize'])
graph.updateNode(instance.id,{width:240});runtime.recordInstanceOverride(graph,instance.id,['width'])
const replacement=api.wrapNode(graph.cloneTree(main.id,next.id).id)
replacement.cornerRadius=8
replacement.findAll(n=>n.type==='TEXT')[0].characters='새 기본 라벨'
const renamedSlot = 'icon/check/text-2/10000'
replacement.findAll(n=>n.name===iconSlot.name)[0].name = renamedSlot
const before=main.id, property=label
updateLibraryInPlace(graph,api,runtime,previous,next)
assert.equal(instance.mainComponent.id,before,'원본 ID가 바뀌었다')
assert.equal(main.findAll(n=>n.name===renamedSlot)[0].id,iconSlot.id,'아이콘 슬롯 ID가 바뀌었다')
assert.equal(instance.componentProperties[property].value,'사용자가 편집한 라벨')
assert.equal(instance.findAll(n=>n.type==='TEXT').find(n=>n.characters==='사용자가 편집한 라벨').fontSize,18,'하위 서체 오버라이드 유실')
assert.equal(instance.width,240,'폭 오버라이드 유실')
assert.equal(instance.x,123);assert.equal(instance.y,45)
assert.equal(instance.cornerRadius,8,'새 원본 표현이 반영되지 않았다')
console.log('fig-library-update-check: 원본·속성·위치·폭·하위 서체 오버라이드를 유지하며 새 표현 반영')
