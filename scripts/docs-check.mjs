// ego-browser nodejs < scripts/docs-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 문서 회귀 검증' : neyukiTestSpace)
const page = task.page('p1')
console.log({ spaceId: task.spaceId })
const routes = ['Overview', 'Tokens', 'Materials', 'Type', 'Primitives', 'Patterns', 'Layout', 'Content', 'Navigation', 'Icons', 'Conventions', 'Figma', 'Smoke']
for (const label of routes) {
 const url = `http://localhost:5173/${label === 'Overview' ? '' : label.toLowerCase() + '/'}`
 await page.goto(url)
 await page.waitForFunction(label => document.title === `${label} · neyuki`, label)
 assert.equal(await page.evaluate(() => document.head.querySelectorAll('title').length), 1)
 assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.site-nav a[aria-current="page"]')].map(link => link.href)), [url])
 const heading = await page.evaluate(() => {
  const { display, rowGap } = getComputedStyle(document.querySelector('main h1').parentElement)
  return { display, rowGap }
 })
 assert.equal(heading.display, 'grid', `${label} 제목 영역 배치`)
 assert.ok(parseFloat(heading.rowGap) >= 12, `${label} 제목 영역 간격 ${heading.rowGap}`)
 await page.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false })
 for (const theme of ['light', 'dark']) {
  await page.evaluate(theme => {
   document.documentElement.dataset.theme = theme
   if (!document.getElementById('docs-spacing-check')) {
    const style = document.createElement('style')
    style.id = 'docs-spacing-check'
    style.textContent = '* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-bottom:2em !important; }'
    document.head.append(style)
   }
  }, theme)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}/${theme}/320px 글자 간격 넘침`)
 }
 await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
}
await page.goto('http://localhost:5173/materials/')
await page.click('.site-nav a[href$="/tokens/"]')
await page.waitForFunction(() => document.title === 'Tokens · neyuki')
assert.ok(await page.evaluate(() => !document.querySelector('main').textContent.includes('분류되지 않은 시맨틱 토큰')))
const ratios = await page.evaluate(() => {
 const luminance = rgb => {
  const c = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(n => n / 255).map(s => s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4)
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
 }
 return [...document.querySelectorAll('.ramp-stop')].map(n => {
  const a = luminance(getComputedStyle(n.querySelector('span')).color), b = luminance(getComputedStyle(n).backgroundColor)
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
 })
})
assert.ok(ratios.length > 0 && ratios.every(ratio => ratio >= 4.5), `램프 최소 대비 ${Math.min(...ratios)}`)

for (const width of [320, 375]) {
 await page.cdp('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false })
 await page.goto('http://localhost:5173/tokens/')
 await page.waitForSelector('.docs-nav-toggle')
 assert.ok(await page.evaluate(() => {
  const links = [...document.querySelectorAll('.tokens-toc a')]
  const table = document.querySelector('.contrast-table'), row = table.tBodies[0].rows[0]
  return links.length === 8 && links.every(link => document.getElementById(link.hash.slice(1)))
   && getComputedStyle(row.cells[0]).whiteSpace === 'normal'
   && row.cells[0].getBoundingClientRect().width < table.clientWidth / 2
   && table.parentElement.scrollWidth <= table.parentElement.clientWidth
   && row.cells[3].getBoundingClientRect().right <= innerWidth
 }), `${width}px 토큰 목차와 대비표`)
 assert.ok(await page.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().height < 150))
 assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.site-nav')).display), 'none')
 await page.click('.docs-nav-toggle')
 assert.ok(await page.evaluate(() => document.querySelector('.docs-nav-toggle').getAttribute('aria-expanded') === 'true' && [...document.querySelectorAll('.site-nav a')].every(n => n.getBoundingClientRect().height >= 44)))
 assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.site-nav-group')].map(group => group.querySelectorAll('a').length)), [4, 3, 3, 3])
 await page.press('.docs-nav-toggle', 'Escape')
 assert.ok(await page.evaluate(() => document.activeElement.classList.contains('docs-nav-toggle') && getComputedStyle(document.querySelector('.site-nav')).display === 'none'))
 await page.click('.docs-nav-toggle')
 await page.click('.site-nav a[href$="/materials/"]')
 await page.waitForFunction(() => document.title === 'Materials · neyuki' && document.querySelector('.docs-nav-toggle').getAttribute('aria-expanded') === 'false')
 await page.click('.docs-nav-toggle')
 await page.press('.docs-nav-toggle', 'Escape')
 assert.ok(await page.evaluate(() => document.activeElement.classList.contains('docs-nav-toggle') && document.querySelector('#materials-toggle').getAttribute('aria-expanded') === 'true'), '문서 메뉴 Escape가 재질 예제의 상태·초점을 바꾼다')
 assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
for (const feature of [{ name: 'prefers-reduced-transparency', value: 'reduce' }, { name: 'forced-colors', value: 'active' }]) {
 await page.cdp('Emulation.setEmulatedMedia', { features: [feature] })
 assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.site-header')).backdropFilter), 'none')
}
await page.cdp('Emulation.setEmulatedMedia', { features: [] })
await page.evaluate(() => document.documentElement.dataset.material = 'solid')
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.site-header')).backdropFilter), 'none')
await page.evaluate(() => delete document.documentElement.dataset.material)

await page.goto('http://localhost:5173/patterns/')
await page.waitForSelector('#list .ny-field .ny-actions .ny-button')
const alignment = await page.evaluate(() => {
 const rect = selector => {
  const { top, height, bottom } = document.querySelector(selector).getBoundingClientRect()
  return { top, height, bottom, center: top + height / 2 }
 }
 return {
  name: rect('#settings .ny-form-grid #pattern-name'),
  visibility: rect('#settings .ny-form-grid #pattern-visibility'),
  search: rect('#list #pattern-search'),
  chip: rect('#list .ny-actions .ny-chip'),
  refresh: rect('#list .ny-field .ny-actions .ny-button')
 }
})
assert.equal(alignment.name.height, 44, '표시 이름 입력창 높이')
assert.equal(alignment.visibility.height, 44, '공개 범위 셀렉트 높이')
assert.ok(Math.abs(alignment.name.top - alignment.visibility.top) <= 1, '설정 폼 컨트롤 상단선')
for (const [label, control] of [['보관만 보기', alignment.chip], ['목록 새로고침', alignment.refresh]]) {
 assert.ok(Math.abs(control.center - alignment.search.center) <= 1, `항목 검색과 ${label}의 수직 중앙`)
 assert.ok(Math.abs(control.bottom - alignment.search.bottom) <= 1, `항목 검색과 ${label}의 하단선`)
}

await page.goto('http://localhost:5173/navigation/')
await page.focus('#menu-trigger')
assert.ok(await page.evaluate(() => {
 const n = document.querySelector('#menu-trigger'), r = n.getBoundingClientRect()
 return n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
}), '헤더가 메뉴 호출 버튼을 가린다')

await page.goto('http://localhost:5173/smoke/')
await page.waitForFunction(() => {
 const d = document.querySelector('#smoke-frame')?.contentDocument
 return d?.querySelector('.ny-button') && d.defaultView.getComputedStyle(d.querySelector('.ny-button')).minHeight === '44px'
})
assert.ok(await page.evaluate(() => {
 const d = document.querySelector('#smoke-frame').contentDocument, s = d.defaultView.getComputedStyle(d.querySelector('th'))
 return d.styleSheets.length === 1 && s.fontSize === '15px' && s.whiteSpace === 'normal' && !d.querySelector('style')
}), '실제로 표시한 Smoke 표본에 문서 스타일이 섞인다')
for (const theme of ['dark', 'light']) {
 await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme)
 await page.waitForFunction(theme => document.querySelector('#smoke-frame').contentDocument.documentElement.dataset.theme === theme, theme)
}
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false })
await page.evaluate(() => {
 const d = document.querySelector('#smoke-frame').contentDocument, style = d.createElement('style')
 style.textContent = '* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-bottom:2em !important; }'
 d.head.append(style)
})
await page.waitForFunction(() => {
 const f = document.querySelector('#smoke-frame'), d = f.contentDocument
 return f.clientHeight >= d.querySelector('#smoke-fixture').getBoundingClientRect().height
})
assert.ok(await page.evaluate(() => {
 const f = document.querySelector('#smoke-frame')
 return f.contentDocument.documentElement.scrollWidth <= f.contentWindow.innerWidth
}), '320px Smoke 표본 가로 넘침')
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
if (typeof neyukiKeepSpace === 'undefined' || !neyukiKeepSpace) await task.finish({ keep: [] })
console.log(`docs-check: ${routes.length}개 문서 탐색과 제목 배치, 토큰 표와 램프 대비, 재질 폴백, 폼과 필터 정렬, 독립 CSS 통과`)
