// Ego 하나의 공간에서 기존 회귀 검사들을 순서대로 실행한다. 실패 공간은 진단용으로 남긴다.
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const checks=['primitives','navigation','content','materials','docs','consumer','layout'].map(name=>readFileSync(new URL(`./${name}-check.mjs`,import.meta.url),'utf8'))
const code=`const shared=await taskSpace('neyuki 디자인 시스템 검증'); console.log({spaceId:shared.spaceId}); const neyukiTestSpace=shared.spaceId, neyukiKeepSpace=true;\n${checks.map(code=>`{\n${code}\n}`).join('\n')}\nawait shared.finish({keep:[]});`
execFileSync('ego-browser',['nodejs'],{input:code,stdio:['pipe','inherit','inherit']})
