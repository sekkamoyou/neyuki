// ego-browser nodejs < scripts/content-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 콘텐츠 검증' : neyukiTestSpace)
console.log({ spaceId: task.spaceId })
const page = task.page('p1')
await page.goto('http://localhost:5173/patterns/')
await page.waitForSelector('#select-all-rows')
assert.ok(await page.evaluate(() => {
 const s = getComputedStyle(document.querySelector('#table-pattern th[scope="row"]'))
 return s.fontSize === '15px' && s.whiteSpace === 'normal'
}), '문서용 표 스타일이 컴포넌트 표에 섞인다')
await page.click('loc=role:checkbox[name="작업 기록 선택"]')
assert.equal(await page.evaluate(() => document.querySelectorAll('#table-pattern tr[aria-selected="true"]').length), 1)
await page.click('loc=role:button[name="작업 기록 삭제"]')
await page.click('loc=css:dialog button[type="button"]')
await page.waitForFunction(() => document.activeElement.id === 'pattern-list-title')
assert.equal(await page.evaluate(() => document.querySelector('#table-selection').textContent), '총 2개 · 0개 선택')
assert.equal(await page.evaluate(() => document.querySelector('#bulk-archive').disabled), true)
await page.click('loc=role:checkbox[name="참고 자료 선택"]')
await page.click('loc=role:button[name="예시 초기화"]')
assert.equal(await page.evaluate(() => document.querySelector('#table-selection').textContent), '총 3개 · 0개 선택')
assert.equal(await page.evaluate(() => document.querySelectorAll('#table-pattern tbody input:checked').length), 0)
await page.click('#select-all-rows')
assert.equal(await page.evaluate(() => document.querySelector('#bulk-archive').disabled), false)
await page.click('#bulk-archive')
assert.equal(await page.evaluate(() => document.querySelectorAll('#table-pattern tbody td:last-child').length), 3)
assert.ok(await page.evaluate(() => [...document.querySelectorAll('#table-pattern tbody td:last-child')].every(n => n.textContent === '보관됨')))
assert.equal(await page.evaluate(() => document.querySelector('#table-result').textContent), '2개 항목을 보관했어요.')
assert.equal(await page.evaluate(() => document.querySelector('#table-selection').textContent), '총 3개 · 0개 선택')
await page.click('loc=role:checkbox[name="작업 기록 선택"]')
assert.equal(await page.evaluate(() => document.querySelector('#table-result').textContent), '')
assert.equal(await page.evaluate(() => document.querySelector('#table-selection').textContent), '총 3개 · 1개 선택')
await page.click('#bulk-archive')
assert.equal(await page.evaluate(() => document.querySelector('#table-result').textContent), '0개 항목을 보관했어요.')
for (const title of ['작업 기록', '참고 자료', '지난 프로젝트']) {
 await page.click(`loc=role:button[name="${title} 삭제"]`)
 await page.click('loc=css:dialog button[type="button"]')
 await page.waitForFunction(() => document.activeElement.id === 'pattern-list-title')
}
assert.equal(await page.evaluate(() => document.querySelector('#select-all-rows').disabled), true)
assert.equal(await page.evaluate(() => document.querySelector('#bulk-archive').disabled), true)
await page.click('loc=role:button[name="예시 항목 추가"]')
assert.equal(await page.evaluate(() => document.querySelector('#table-selection').textContent), '총 3개 · 0개 선택')
await page.click('#sort-title')
assert.equal(await page.evaluate(() => document.querySelector('#table-pattern [aria-sort]').getAttribute('aria-sort')), 'descending')
await page.goto('http://localhost:5173/content/')
await page.waitForSelector('.ny-disclosure')
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false })
assert.ok(await page.evaluate(() => {
 const word = document.querySelector('#long-table-word'), range = document.createRange(), table = word.closest('.ny-table-scroll')
 range.selectNodeContents(word)
 return range.getClientRects().length === 1 && table.scrollWidth > table.clientWidth && document.documentElement.scrollWidth <= innerWidth
}), '긴 표 단어가 글자 단위로 잘리거나 페이지를 밀어낸다')
await page.cdp('Emulation.clearDeviceMetricsOverride')
await page.focus('.ny-disclosure summary')
await page.keyboard.press('Enter')
assert.equal(await page.evaluate(() => document.querySelector('.ny-disclosure').open), true)
await page.goto('http://localhost:5173/smoke/')
await page.waitForSelector('#smoke-frame')
// 새 iframe에는 문서 사이트 CSS나 Svelte 동작을 넣지 않는다.
await page.evaluate(async () => {
 const frame = document.createElement('iframe')
 frame.id = 'css-only-check'
 frame.style.cssText = 'width:360px;height:800px;border:0'
 const loaded = new Promise(resolve => frame.onload = resolve)
 frame.srcdoc = '<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/css/index.css?direct">' + document.querySelector('#smoke-fixture').outerHTML
 document.body.append(frame)
 await loaded
})
assert.ok(await page.evaluate(() => {
 const d = document.querySelector('#css-only-check').contentDocument, w = d.defaultView
 return w.getComputedStyle(d.querySelector('.ny-button')).minHeight === '44px' && w.getComputedStyle(d.querySelector('.ny-prose ul')).listStyleType === 'disc' && d.documentElement.scrollWidth <= w.innerWidth
}), '문서 CSS 없는 360px fixture')
await page.evaluate(() => document.querySelector('#css-only-check').remove())

for (const width of [320, 390]) {
 await page.cdp('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false })
 await page.goto('http://localhost:5173/patterns/')
 await page.waitForSelector('#wrapping-actions')
 await page.evaluate(() => {
  for (const n of document.querySelectorAll('#wrapping-actions button')) n.style.fontSize = `${parseFloat(getComputedStyle(n).fontSize) * 2}px`
 })
 assert.ok(await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('#wrapping-actions button')], rects = buttons.map(n => n.getBoundingClientRect())
  return document.documentElement.scrollWidth <= innerWidth && buttons.every((n, i) => {
   const range = document.createRange(), r = rects[i]
   range.selectNodeContents(n.querySelector('span'))
   return [...range.getClientRects()].every(t => t.left >= r.left - 1 && t.right <= r.right + 1 && t.top >= r.top - 1 && t.bottom <= r.bottom + 1) && rects.every((other, j) => i === j || r.right <= other.left || other.right <= r.left || r.bottom <= other.top || other.bottom <= r.top)
  })
 }), `${width}px/200% 라벨 경계·이웃 버튼 겹침`)
 await page.click('loc=css:#wrapping-actions button >> nth=1')
 assert.equal(await page.evaluate(() => document.querySelectorAll('#wrapping-actions button[aria-pressed="true"]').length), 1)
 assert.ok(await page.evaluate(() => document.querySelector('#wrapping-actions [role="status"]').textContent.includes('상세 정보 보기')))
}
await page.cdp('Emulation.clearDeviceMetricsOverride')

for (const route of ['primitives', 'patterns', 'content', 'smoke', 'navigation']) {
 await page.goto(`http://localhost:5173/${route}/`)
 await page.waitForSelector('main')
 await page.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false })
 await page.evaluate(() => {
  const style = document.createElement('style')
  style.textContent = '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }'
  document.head.append(style)
 })
 assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}/320px text spacing overflow`)
 if (route === 'primitives') assert.ok(await page.evaluate(() => [...document.querySelectorAll('main .ny-button, main .ny-chip, main .ny-choice')].every(n => n.scrollWidth <= n.clientWidth + 2)), '긴 라벨 잘림 없음')
}
await page.cdp('Emulation.clearDeviceMetricsOverride')
if (typeof neyukiKeepSpace === 'undefined' || !neyukiKeepSpace) await task.finish({ keep: [] })
console.log('content-check: 표 선택·보관·정렬, disclosure, 독립 CSS fixture, 320px 텍스트 간격 검증 통과')
