// ego-browser nodejs < scripts/materials-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task=await taskSpace(typeof neyukiTestSpace==='undefined'?'neyuki 재질 검증':neyukiTestSpace)
console.log({spaceId:task.spaceId})
const page=task.page('p1')
await page.goto('http://localhost:5173/materials/')
await page.waitForSelector('#materials-after')
assert.equal(await page.evaluate(()=>document.querySelectorAll('.scene-grid > article').length),2)
assert.equal(await page.evaluate(()=>document.querySelectorAll('.probe-grid > figure').length),4)
assert.ok(await page.evaluate(()=>['original','opacity','blur','veil'].every(id=>document.getElementById(`probe-${id}`))))
await page.click('#materials-toggle')
assert.equal(await page.evaluate(()=>document.querySelector('#materials-toggle').getAttribute('aria-expanded')),'false')
assert.ok(await page.evaluate(()=>document.querySelector('#materials-after-overlay').hidden && document.querySelector('#materials-before-overlay').hidden))
await page.click('#materials-toggle')
await page.press('#materials-toggle','Escape')
assert.ok(await page.evaluate(()=>document.querySelector('#materials-after-overlay').hidden && document.activeElement.id==='materials-toggle'))
await page.click('#materials-toggle')
assert.ok(await page.evaluate(()=>document.querySelector('#materials-after .notes li').getBoundingClientRect().right>document.querySelector('#materials-after-overlay').getBoundingClientRect().left),'베일 아래에 실제 콘텐츠가 겹치지 않는다')
const styles=()=>page.evaluate(()=>Object.fromEntries(['ground','layer','veil'].map(kind=>{
	const node=document.getElementById({ground:'materials-after',layer:'materials-after-layer',veil:'materials-after-overlay'}[kind]),style=getComputedStyle(node)
	return [kind,{bg:style.backgroundColor,image:style.backgroundImage,blur:style.backdropFilter}]
})))
const probes=()=>page.evaluate(()=>Object.fromEntries(['opacity','blur','veil'].map(kind=>{
	const style=getComputedStyle(document.getElementById(`probe-${kind}-surface`))
	return [kind,{bg:style.backgroundColor,blur:style.backdropFilter}]
})))
for(const mode of ['light','dark']) {
	await page.evaluate(mode=>document.documentElement.dataset.theme=mode,mode)
	const actual=await styles()
	assert.ok(actual.ground.image.startsWith('linear-gradient'))
	assert.equal(actual.veil.blur,'blur(12px)')
	const observation=await probes()
	assert.equal(observation.opacity.blur,'none')
	assert.equal(observation.opacity.bg,observation.veil.bg)
	assert.equal(observation.blur.blur,'blur(12px)')
	assert.equal(observation.blur.bg,'rgba(0, 0, 0, 0)')
	assert.equal(observation.veil.blur,'blur(12px)')
	assert.match(actual.veil.bg,mode==='light'?/0\.96\)/:/0\.94\)/)
	await page.click('#materials-solid')
	const fallback=await styles()
	assert.equal(fallback.ground.image,'none')
	assert.equal(fallback.veil.blur,'none')
	assert.equal((await probes()).blur.blur,'none')
	assert.ok((await probes()).blur.bg.startsWith('rgb('))
	assert.ok(fallback.layer.bg.startsWith('rgb(')&&fallback.veil.bg.startsWith('rgb('))
	await page.click('#materials-solid')
}
// 같은 노드·문서 루트에 명시한 폴백도 조상 폴백과 같아야 한다.
for(const target of ['#materials-after-overlay','html']) {
	await page.evaluate(target=>document.querySelector(target).dataset.material='solid',target)
	assert.equal((await styles()).veil.blur,'none')
	await page.evaluate(target=>delete document.querySelector(target).dataset.material,target)
}
for(const target of ['#probe-blur-surface','html']) {
	await page.evaluate(target=>document.querySelector(target).dataset.material='solid',target)
	assert.equal((await probes()).blur.blur,'none')
	assert.ok((await probes()).blur.bg.startsWith('rgb('))
	await page.evaluate(target=>delete document.querySelector(target).dataset.material,target)
}
for(const feature of [{name:'prefers-reduced-transparency',value:'reduce'},{name:'forced-colors',value:'active'}]) {
	await page.cdp('Emulation.setEmulatedMedia',{features:[feature]})
	const actual=await styles()
	assert.equal(actual.ground.image,'none')
	assert.equal(actual.veil.blur,'none')
	assert.equal((await probes()).blur.blur,'none')
	assert.ok((await probes()).blur.bg.startsWith('rgb('))
}
await page.cdp('Emulation.setEmulatedMedia',{features:[]})
await page.cdp('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:false})
await page.evaluate(()=>{
	const style=document.createElement('style')
	style.textContent='* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-bottom:2em !important; }'
	document.head.append(style)
})
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'재질 표본 320px 글자 간격 가로 넘침')
await page.cdp('Emulation.clearDeviceMetricsOverride')
if(typeof neyukiKeepSpace==='undefined'||!neyukiKeepSpace)await task.finish({keep:[]})
console.log('materials-check: 전후 비교·4개 관찰 예제·열기/닫기·Escape·라이트·다크·불투명 전환·같은 노드/루트·투명도 줄이기·강제 색상·320px 검증 통과')
