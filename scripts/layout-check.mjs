// ego-browser nodejs < scripts/layout-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 배치 레시피 검증' : neyukiTestSpace)
console.log({ spaceId: task.spaceId })
const page = task.page('p1')
await page.goto('http://localhost:5173/layout/')
await page.waitForSelector('#layout-fixture')
await page.evaluate(async () => {
 await document.fonts.ready
 for (const n of document.querySelectorAll('#layout-fixture :is(h2,h3,p,a,span,input,figcaption)')) n.dataset.baseSize = getComputedStyle(n).fontSize
 const style = document.createElement('style')
 style.id = 'layout-spacing-check'
 document.head.append(style)
})
for (const theme of ['light', 'dark']) {
 await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme)
 for (const width of [320, 390, 767, 768, 991, 992, 1200, 1440]) {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
  for (const variant of ['normal', 'double', 'spacing']) {
   await page.evaluate(variant => {
    for (const n of document.querySelectorAll('#layout-fixture [data-base-size]')) n.style.fontSize = `${parseFloat(n.dataset.baseSize) * (variant === 'double' ? 2 : 1)}px`
    document.querySelector('#layout-spacing-check').textContent = variant === 'spacing' ? '#layout-fixture * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} #layout-fixture p {margin-bottom:2em!important}' : ''
   }, variant)
   const result = await page.evaluate(() => {
    const rect = id => document.getElementById(id).getBoundingClientRect()
    const css = id => getComputedStyle(document.getElementById(id))
    const splits = ['layout-blog-split', 'layout-guide-split'].map(id => {
     const n = document.getElementById(id), a = n.children[0].getBoundingClientRect(), b = n.children[1].getBoundingClientRect()
     return innerWidth >= 992 ? b.left >= a.right + 31 && Math.abs(b.top - a.top) < 1 : b.top >= a.bottom + 23
    })
    const labels = [...document.querySelectorAll('#layout-fixture .ny-nav-link > span')].every(n => {
     const b = n.closest('a').getBoundingClientRect(), range = document.createRange()
     range.selectNodeContents(n)
     return [...range.getClientRects()].every(r => r.left >= b.left && r.right <= b.right + 1 && r.top >= b.top && r.bottom <= b.bottom + 1)
    })
    const before = rect('layout-reading-before'), after = rect('layout-reading-after'), reading = rect('layout-reading'), wide = rect('layout-wide')
    const links = [...document.querySelectorAll('#layout-fixture a')].filter(n => n.getAttribute('aria-disabled') !== 'true')
    const linkRects = links.map(n => n.getBoundingClientRect())
    const noOverlap = linkRects.every((a, i) => linkRects.every((b, j) => i === j || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1))
    return {
     overflow: document.documentElement.scrollWidth > innerWidth, splits, labels, noOverlap,
     sectionGap: css('layout-blog-sections').rowGap, outerGap: css('layout-fixture').rowGap,
     panel: [css('layout-panel').paddingTop, css('layout-panel').rowGap], spacious: [css('layout-panel-spacious').paddingTop, css('layout-panel-spacious').rowGap],
     reading: Math.abs(before.width - Math.min(540, reading.width)) < 1 && Math.abs(after.width - before.width) < 1 && Math.abs(wide.width - reading.width) < 1,
     media: Math.abs(document.querySelector('#layout-wide svg').getBoundingClientRect().width - wide.width) < 1,
     appbar: rect('layout-appbar').height >= (innerWidth < 768 ? 72 : 64), avatar: rect('layout-avatar').width >= 44 && rect('layout-avatar').height >= 44,
     targets: [...document.querySelectorAll('#layout-fixture .ny-nav-link, #layout-search')].every(n => n.getBoundingClientRect().height >= 44)
    }
   })
   const name = `${theme}/${width}/${variant}`
   assert.equal(result.overflow, false, name)
   assert.ok(result.splits.every(Boolean), `${name} 두 영역/쌓임`)
   assert.ok(result.labels && result.noOverlap, `${name} 라벨/행위 경계`)
   assert.equal(result.sectionGap, '32px')
   assert.equal(result.outerGap, '40px')
   assert.deepEqual(result.panel, ['24px', '16px'])
   assert.deepEqual(result.spacious, ['32px', '24px'])
   assert.ok(result.reading && result.media, `${name} 읽기/확장 열`)
   assert.ok(result.appbar && result.avatar && result.targets, `${name} 앱 바/터치 영역`)
  }
 }
}
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
await page.goto('http://localhost:5173/layout/')
await page.waitForSelector('#layout-fixture')
await page.evaluate(() => document.querySelector('#layout-fixture').style.setProperty('--measure', '680px'))
assert.equal(await page.evaluate(() => document.querySelector('#layout-reading-before').getBoundingClientRect().width), 680)
await page.evaluate(() => document.querySelector('#layout-fixture').style.removeProperty('--measure'))
await page.cdp('DOM.enable')
await page.cdp('CSS.enable')
const { root } = await page.cdp('DOM.getDocument')
for (const theme of ['light', 'dark']) {
 await page.evaluate(theme => {
  document.documentElement.dataset.theme = theme
  for (const n of document.querySelectorAll('.ny-nav-link')) n.style.transition = 'none'
 }, theme)
 for (const id of ['layout-nav-current', 'layout-nav-next', 'layout-nav-disabled']) {
  const { nodeId } = await page.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: `#${id}` })
  const get = () => page.evaluate(id => {
   const n = document.getElementById(id), s = getComputedStyle(n), indicator = getComputedStyle(n, '::before')
   return { bg: s.backgroundColor, fg: s.color, lineWidth: indicator.borderInlineStartWidth, lineColor: indicator.borderInlineStartColor }
  }, id)
  const base = await get()
  for (const state of ['hover', 'active']) {
   await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [state] })
   const current = await get()
   if (id === 'layout-nav-disabled') assert.deepEqual(current, base)
   else assert.notEqual(current.bg, base.bg, `${theme}/${id}/${state}`)
   if (id === 'layout-nav-current') {
    assert.equal(current.fg, base.fg, `${theme}/${id}/${state} 현재 항목 글자색`)
    assert.equal(current.lineColor, base.fg, `${theme}/${id}/${state} 현재 항목 표시선 색`)
    assert.equal(current.lineWidth, '2px')
   }
   await page.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })
  }
 }
}
await page.focus('#layout-nav-current')
await page.press('#layout-nav-current', 'Tab')
assert.equal(await page.evaluate(() => document.activeElement.id), 'layout-nav-next')
assert.ok(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineWidth === '2px' && s.outlineOffset === '2px' }))
await page.keyboard.press('Tab')
assert.notEqual(await page.evaluate(() => document.activeElement.id), 'layout-nav-disabled')
assert.ok(await page.evaluate(() => !document.querySelector('#layout-nav-disabled').hasAttribute('href')))
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#layout-nav-current'), '::before').borderInlineStartWidth), '2px')
await page.focus('#layout-nav-current')
await page.keyboard.press('Shift')
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#layout-nav-current')).outlineWidth), '2px')
await page.cdp('Emulation.setEmulatedMedia', { features: [] })
await page.click('#layout-nav-next')
await page.waitForURL('http://localhost:5173/content/')

await page.goto('http://localhost:5173/layout/')
await page.waitForSelector('#layout-fixture')
await page.evaluate(async () => {
 const frame = document.createElement('iframe')
 frame.id = 'layout-css-only'; frame.title = '독립 배치 레시피 검증'
 frame.style.cssText = 'position:fixed;inset:0;width:1200px;height:800px;border:0;z-index:100'
 const loaded = new Promise(resolve => frame.onload = resolve)
 frame.srcdoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/css/index.css?direct"><style>' + document.querySelector('#layout-consumer-css').textContent + '</style></head><body>' + document.querySelector('#layout-fixture').outerHTML + '</body></html>'
 document.body.append(frame); await loaded
})
for (const width of [320, 991, 992, 1200]) for (const mode of ['light', 'dark']) {
 await page.evaluate(({ width, mode }) => {
  const frame = document.querySelector('#layout-css-only')
  frame.style.width = `${width}px`; frame.contentDocument.documentElement.dataset.theme = mode
 }, { width, mode })
 assert.ok(await page.evaluate(() => {
  const d = document.querySelector('#layout-css-only').contentDocument, w = d.defaultView, split = d.querySelector('#layout-blog-split'), a = split.children[0].getBoundingClientRect(), b = split.children[1].getBoundingClientRect()
  return d.styleSheets.length === 2 && d.documentElement.scrollWidth <= w.innerWidth && (w.innerWidth >= 992 ? b.left >= a.right + 31 : b.top >= a.bottom + 23) && d.querySelector('#layout-nav-current').getBoundingClientRect().height === 48
 }), `${width}/${mode} 문서 CSS 없는 표본`)
}
await page.evaluate(() => document.querySelector('#layout-css-only').remove())
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
if (typeof neyukiKeepSpace === 'undefined' || !neyukiKeepSpace) await task.finish({ keep: [] })
console.log('layout-check: 두 소비 구조·8개 너비/경계·라이트/다크·200%/글자 간격·탐색 상태/키보드/강제 색상·확장 열·CSS-only 통과')
