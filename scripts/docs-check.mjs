// ego-browser nodejs < scripts/docs-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 문서 회귀 검증' : neyukiTestSpace)
const page = task.page('p1')
console.log({ spaceId: task.spaceId })
const routes = ['Overview', 'Tokens', 'Materials', 'Type', 'Primitives', 'Patterns', 'Layout', 'Content', 'Navigation', 'Icons', 'Conventions', 'Figma', 'Smoke']
for (const label of routes) {
 await page.goto(`http://localhost:5173/${label === 'Overview' ? '' : label.toLowerCase() + '/'}`)
 await page.waitForFunction(label => document.title === `${label} · neyuki`, label)
 assert.equal(await page.evaluate(() => document.head.querySelectorAll('title').length), 1)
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
await page.click('.site-nav a[href="/tokens/"]')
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
 assert.ok(await page.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().height < 150))
 assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.site-nav')).display), 'none')
 await page.click('.docs-nav-toggle')
 assert.ok(await page.evaluate(() => document.querySelector('.docs-nav-toggle').getAttribute('aria-expanded') === 'true' && [...document.querySelectorAll('.site-nav a')].every(n => n.getBoundingClientRect().height >= 44)))
 await page.press('.docs-nav-toggle', 'Escape')
 assert.ok(await page.evaluate(() => document.activeElement.classList.contains('docs-nav-toggle') && getComputedStyle(document.querySelector('.site-nav')).display === 'none'))
 await page.click('.docs-nav-toggle')
 await page.click('.site-nav a[href="/materials/"]')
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
console.log(`docs-check: ${routes.length}개 제목·SPA 제목·${ratios.length}개 램프 대비·토큰 분류·320/375px 메뉴·헤더 가림·재질 폴백·표시한 독립 CSS/테마 동기화 통과`)
