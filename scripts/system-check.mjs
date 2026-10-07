import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

for (const name of ['index','tokens','reset','type','primitives']) {
	const actual=execFileSync('node_modules/.bin/sass',[`src/entry/${name}.scss`,'--style=expanded','--no-source-map'],{encoding:'utf8'})
	assert.equal(actual.trim(),readFileSync(`css/${name}.css`,'utf8').trim(),`${name}.css 생성물이 원천과 다르다`)
}
const css=readFileSync('css/index.css','utf8')
const defined=new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]))
for (const [,name] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(name),`정의되지 않은 CSS 변수: ${name}`)
const tokens=JSON.parse(readFileSync('tokens.json','utf8'))
const parse=value=>{const h=value.slice(1);return {rgb:[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),alpha:h.length===8?parseInt(h.slice(6),16)/255:1}}
const over=(a,b)=>({rgb:a.rgb.map((c,i)=>c*a.alpha+b.rgb[i]*(1-a.alpha)),alpha:1})
const luminance=c=>c.rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
const ratio=(a,b)=>{const [hi,lo]=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (hi+.05)/(lo+.05)}
// 문서의 대비 짝을 그대로 검사한다. 장식 border는 컨트롤 식별선이 아니다.
const pairs=readFileSync('docs/src/lib/contrast.ts','utf8').match(/export const pairs:[\s\S]+?\n\]/)[0]
for(const mode of ['light','dark'])for(const [,body] of pairs.matchAll(/\{([^{}]+)\}/g)){
	const fields=Object.fromEntries([...body.matchAll(/(fg|bg|base): '([^']+)'/g)].map(m=>[m[1],m[2].slice(2)]))
	if(!fields.fg||fields.fg==='border')continue
	const get=name=>parse(tokens.semantic[mode][name].$value)
	let bg=get(fields.bg);if(fields.base)bg=over(bg,get(fields.base))
	const value=ratio(over(get(fields.fg),bg),bg),limit=body.includes('nonText: true')?3:4.5
	assert.ok(value>=limit,`${mode}/${fields.fg}/${fields.bg}: ${value.toFixed(2)} < ${limit}`)
}
for(const [name,ramp] of Object.entries(tokens.scale).filter(([name])=>!name.startsWith('$'))){
	let last=Infinity
	for(const [stop,token] of Object.entries(ramp).sort(([a],[b])=>Number(a)-Number(b))){const next=luminance(parse(token.$value));assert.ok(next<=last,`${name}/${stop} 램프 휘도 역전`);last=next}
}

// 바탕의 양 끝과 겹침 표면 뒤의 흑백 극단에서 가장 옅은 글자도 AA를 유지한다.
for(const mode of ['light','dark']) {
	const get=name=>parse(tokens.semantic[mode][name].$value)
	const grounds=['material-ground','material-tint','material-wash'].map(name=>over(get(name),get('material-ground')))
	const backgrounds=[...grounds,...grounds.map(bg=>over(get('material-layer'),bg)),...['#000000','#ffffff'].map(hex=>over(get('material-veil'),parse(hex)))]
	for(const bg of backgrounds)for(const name of ['text','text-2','text-3'])assert.ok(ratio(get(name),bg)>=4.5,`${mode}/${name} 재질 대비 < 4.5`)
}
console.log('system-check: CSS 원천·변수 참조·라이트/다크 대비·색상 램프 통과')
