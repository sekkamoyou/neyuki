// ego-browser nodejs < scripts/consumer-check.mjs (docs:dev 필요)
const assert = (await import('node:assert/strict')).default
const task = await taskSpace(typeof neyukiTestSpace === 'undefined' ? 'neyuki 소비 계약 검증' : neyukiTestSpace)
console.log({ spaceId: task.spaceId })
const page = task.page('p1')
await page.goto('http://localhost:5173/primitives/')
await page.waitForSelector('#demo-native-range')
for (const mode of ['light', 'dark']) {
 await page.evaluate(mode => document.documentElement.dataset.theme = mode, mode)
 assert.ok(await page.evaluate(() => {
  const n = document.querySelector('#demo-mode'), s = getComputedStyle(n)
  return n.parentElement.classList.contains('ny-select') && n.labels.length === 1 && n.nextElementSibling.getAttribute('aria-hidden') === 'true' && s.minHeight === '44px' && s.borderTopWidth === '1px'
 }))
 await page.focus('#demo-key')
 await page.press('#demo-key', 'Tab')
 assert.equal(await page.evaluate(() => document.activeElement.id), 'demo-mode')
 assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).boxShadow === 'none'), false)
 await page.focus('#demo-native-range')
 await page.keyboard.press('Home')
 assert.equal(await page.evaluate(() => document.querySelector('#demo-native-range').value), '80')
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.evaluate(() => document.querySelector('#demo-native-range').value), '90')
 await page.keyboard.press('End')
 assert.equal(await page.evaluate(() => document.querySelector('#demo-native-range').value), '200')
 assert.ok(await page.evaluate(() => {
  const n = document.querySelector('#demo-native-range')
  return getComputedStyle(n).appearance === 'auto' && n.getBoundingClientRect().height >= 44 && n.labels.length === 1 && n.nextElementSibling.textContent === '200%'
 }))
}

await page.goto('http://localhost:5173/conventions/')
await page.waitForSelector('#product-theme-example')
await page.evaluate(async () => {
 const frame = document.createElement('iframe')
 frame.id = 'consumer-theme-check'
 frame.title = '제품 테마 검사'
 const loaded = new Promise(resolve => frame.onload = resolve)
 frame.srcdoc = '<!doctype html><html><head><link rel="stylesheet" href="/css/index.css?direct"><style>' + document.querySelector('#product-theme-example').textContent + '</style></head><body><button class="ny-button">저장</button></body></html>'
 document.body.append(frame)
 await loaded
})
for (const os of ['light', 'dark']) {
 await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: os }] })
 for (const explicit of [null, 'light', 'dark']) {
  const mode = explicit ?? os
  const result = await page.evaluate(async explicit => {
   const { pairs } = await import('/docs/src/lib/contrast.ts')
   const { controlStates } = await import('/docs/src/lib/contrast-math.mjs')
   const { semanticValue } = await import('/docs/src/lib/tokens.ts')
   const d = document.querySelector('#consumer-theme-check').contentDocument
   if (explicit) d.documentElement.dataset.theme = explicit
   else delete d.documentElement.dataset.theme
   const style = d.defaultView.getComputedStyle(d.documentElement), get = name => style.getPropertyValue(name).trim()
   const probe = d.createElement('span')
   d.body.append(probe)
   const parse = value => {
    probe.style.color = value
    const c = d.defaultView.getComputedStyle(probe).color.match(/[\d.]+/g).map(Number)
    return { rgb: c.slice(0, 3), a: c[3] ?? 1 }
   }
   const over = (a, b) => ({ rgb: a.rgb.map((v, i) => v * a.a + b.rgb[i] * (1 - a.a)), a: 1 })
   const l = c => c.rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
   const mode = explicit ?? (d.defaultView.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
   const controls = controlStates(name => {
    const { rgb: [r, g, b], a } = parse(get(`--${name}`))
    return { r, g, b, a }
   }, mode)
   const result = { accent: get('--accent'), foreground: get('--text-on-fill'), danger: get('--danger-on-fill'), baseDanger: semanticValue('danger-on-fill', mode), controls, ratios: pairs.filter(p => p.fg !== '--border').map(p => {
    let bg = parse(get(p.bg))
    if (p.base) bg = over(bg, parse(get(p.base)))
    const [hi, lo] = [l(over(parse(get(p.fg)), bg)), l(bg)].sort((a, b) => b - a)
    return { pair: `${p.fg}/${p.bg}`, ratio: (hi + .05) / (lo + .05), limit: p.nonText ? 3 : 4.5 }
   }) }
   probe.remove()
   return result
  }, explicit)
  assert.equal(result.accent, mode === 'light' ? '#2948b1' : '#b8c7ff', `${os}/${explicit} 테마`)
  assert.equal(result.foreground, mode === 'light' ? '#ffffff' : '#142454')
  assert.equal(result.danger, result.baseDanger)
  for (const r of result.ratios) assert.ok(r.ratio >= r.limit, `${os}/${explicit}/${r.pair}: ${r.ratio}`)
  for (const row of result.controls) assert.ok(row.baseToHover >= 1.08 && row.hoverToPress >= 1.08, `${os}/${explicit}/${row.surface} 상태 구분`)
 }
}
await page.cdp('Emulation.setEmulatedMedia', { features: [] })
await page.evaluate(() => document.querySelector('#consumer-theme-check').remove())

await page.goto('http://localhost:5173/navigation/')
await page.waitForSelector('#note-view-trigger')
const draft = Array.from({ length: 20 }, (_, i) => `${i + 1}. 한글 English 日本語\t메모 끝`).join('\n')
for (const mode of ['light', 'dark']) {
 await page.evaluate(mode => document.documentElement.dataset.theme = mode, mode)
 await page.click('#note-view-trigger')
 await page.waitForFunction(() => document.querySelector('#note-dialog').open && document.activeElement.id === 'note-close')
 const saved = await page.evaluate(() => document.querySelector('#note-input').value)
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').readOnly), true)
 await page.press('#note-close', 'Escape')
 await page.waitForFunction(() => document.activeElement.id === 'note-view-trigger')
 await page.click('#note-edit-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-input')
 await page.fill('#note-input', draft)
 await page.press('#note-input', 'Tab')
 assert.equal(await page.evaluate(() => document.activeElement.id), 'note-close')
 await page.press('#note-close', 'Shift+Tab')
 assert.equal(await page.evaluate(() => document.activeElement.id), 'note-input')
 await page.press('#note-input', 'Escape')
 await page.waitForFunction(() => document.activeElement.id === 'note-edit-trigger')
 await page.click('#note-view-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-close')
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').value), saved, '조회가 미저장 초안을 노출한다')
 await page.click('#note-close')
 await page.waitForFunction(() => document.activeElement.id === 'note-view-trigger')
 await page.click('#note-edit-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-input')
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').value), draft, '조회·닫기가 초안을 바꾼다')
 await page.click('#note-save')
 await page.waitForFunction(() => document.activeElement.id === 'note-edit-trigger')
 await page.click('#note-view-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-close')
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').value), draft)
 await page.focus('#note-input')
 await page.keyboard.press('ControlOrMeta+End')
 assert.ok(await page.evaluate(() => { const n = document.querySelector('#note-input'); return n.scrollTop > 0 && n.selectionEnd === n.value.length }), '긴 조회 본문의 마지막 부분에 키보드로 접근하지 못한다')
 await page.keyboard.press('Backspace')
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').value), draft, '읽기 전용 값이 바뀐다')
 await page.keyboard.press('Escape')
 await page.waitForFunction(() => document.activeElement.id === 'note-view-trigger')
 await page.click('#note-edit-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-input')
 await page.fill('#note-input', '버릴 초안')
 await page.click('#note-discard')
 assert.equal(await page.evaluate(() => document.querySelector('#note-input').value), draft)
 assert.ok(await page.evaluate(() => document.querySelector('#note-dialog [role="status"]').textContent.includes('초안을 버리고')))
 await page.click('#note-close')
 await page.waitForFunction(() => document.activeElement.id === 'note-edit-trigger')
}

for (const size of [{ width: 320, height: 800 }, { width: 720, height: 390 }]) {
 await page.cdp('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 1, mobile: false })
 await page.goto('http://localhost:5173/navigation/')
 await page.waitForSelector('#note-edit-trigger')
 await page.evaluate(() => {
  const style = document.createElement('style')
  style.textContent = '#note-dialog h2{font-size:40px} #note-dialog :is(button,textarea){font-size:30px} #note-dialog label{font-size:27px}'
  document.head.append(style)
 })
 await page.click('#note-edit-trigger')
 await page.waitForFunction(() => document.activeElement.id === 'note-input')
 await page.waitForFunction(() => document.querySelector('#note-dialog').getAnimations().length === 0)
 assert.ok(await page.evaluate(() => ['note-input', 'note-save', 'note-close'].every(id => {
  const n = document.getElementById(id), r = n.getBoundingClientRect(), dialog = document.querySelector('#note-dialog').getBoundingClientRect()
  return r.height >= 44 && r.top >= dialog.top && r.bottom <= dialog.bottom && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
 })), `${size.width}×${size.height}/200% 입력·저장·닫기 가시 영역`)
 await page.screenshot({ path: `/tmp/neyuki-consumer-note-${size.width}.png` })
 await page.keyboard.press('Escape')
}
await page.cdp('Emulation.clearDeviceMetricsOverride')

await page.goto('http://localhost:5173/patterns/')
await page.waitForSelector('#long-dialog-trigger')
const splitStyles = await page.evaluate(async () => {
 const frame = document.createElement('iframe')
 frame.style.pointerEvents = 'none'
 const files = ['tokens', 'type', 'primitives'].map(file => `/css/${file}.css?direct`)
 const fixture = `
  <p class="ny-ui-body" id="root-type">Text</p>
  <button class="ny-button" id="root-button" type="button">Control</button>
  <button class="ny-chip" type="button" aria-pressed="false">Filter</button>
  <div class="ny-field" id="split-fields" style="width: 160px">
   <input class="ny-input" aria-label="Name">
   <textarea class="ny-textarea" aria-label="Notes"></textarea>
   <span class="ny-select"><select aria-label="Mode"><option>Auto</option></select></span>
  </div>
  <button class="ny-tab" type="button">Tab</button>
  <button class="ny-menu-item" type="button">Command</button>
  <button class="ny-page" type="button">2</button>
  <div style="display: flex"><svg class="ny-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m3 8 3 3 7-7" /></svg></div>
  <div class="ny-article-body" lang="ko" id="ko">한국어 <span lang="ja" id="ja-in-ko">日本語 <span lang="ko" id="ko-in-ja">한국어</span></span>
  <span lang="zh" id="zh-in-ko">中文</span><p lang="en" id="en-in-ko">English</p></div>
  <div class="ny-prose" lang="ja" id="ja">日本語 <span lang="ko" id="ko-in-prose">한국어</span>
  <p lang="zh" id="zh-in-ja">中文</p></div>`
 const load = async (styles, extra = '') => {
  const loaded = new Promise(resolve => frame.onload = resolve)
  frame.srcdoc = `<!doctype html>${styles}${fixture}${extra}`
  await loaded
  return frame.contentDocument
 }
 document.body.append(frame)
 let d = await load(files.map(file => `<link rel="stylesheet" href="${file}">`).join(''))
 const styles = ids => Object.fromEntries(ids.map(id => {
  const { wordBreak, lineBreak } = d.defaultView.getComputedStyle(d.getElementById(id))
  return [id, [wordBreak, lineBreak]]
 }))
 const nested = styles(['ko', 'ja-in-ko', 'ko-in-ja', 'zh-in-ko', 'en-in-ko', 'ja', 'ko-in-prose', 'zh-in-ja'])
 const roots = [null, 'ko', 'ja', 'zh'].map(lang => {
  if (lang) d.documentElement.lang = lang
  return Object.values(styles(['root-type', 'root-button']))
 })
 const fieldGroup = d.getElementById('split-fields')
 const fieldBounds = fieldGroup.getBoundingClientRect()
 const fieldsFit = [...fieldGroup.querySelectorAll('input, textarea, select')].map(field => {
  const bounds = field.getBoundingClientRect()
  return bounds.left >= fieldBounds.left && bounds.right <= fieldBounds.right
 })
 const style = selector => d.defaultView.getComputedStyle(d.querySelector(selector))
 const navigation = ['.ny-tab', '.ny-menu-item', '.ny-page'].map(selector => {
  const { appearance, backgroundColor, borderTopWidth } = style(selector)
  return { appearance, backgroundColor, borderTopWidth }
 })
 const select = style('.ny-select select').appearance
 const buttons = ['.ny-button', '.ny-chip'].map(selector => style(selector).appearance)
 const icon = style('.ny-icon').flexShrink
 const sheets = [...d.styleSheets].map(sheet => new URL(sheet.href).pathname)
 const appearance = () => ({
  controls: Object.fromEntries(['.ny-button', '.ny-input', '.ny-select select', '.ny-tab', '.ny-menu-item'].map(selector => {
   const { appearance, backgroundColor, borderTopWidth, borderTopColor, color, fontSize, minHeight } = style(selector)
   return [selector, { appearance, backgroundColor, borderTopWidth, borderTopColor, color, fontSize, minHeight }]
  })),
  type: style('#root-type').fontSize,
  icon: ['width', 'height', 'strokeWidth', 'flexShrink'].map(property => style('.ny-icon')[property])
 })
 const standalone = appearance()

 d = await load(`<style>
  @layer base, neyuki;
  ${files.map(file => `@import url("${file}") layer(neyuki);`).join('')}
  @layer base {
   body :is(button, input, select) { background: #ddd; border: 2px solid #999; font-size: 12px; min-height: 24px; }
   body p { font-size: 11px; }
   body svg { width: 8px; height: 8px; stroke-width: 4; flex-shrink: 1; }
  }
 </style>`, '<button id="external-button" type="button">External control</button>')
 const layered = appearance()
 const external = style('#external-button')
 const externalButton = [external.backgroundColor, external.borderTopWidth, external.fontSize]
 frame.remove()
 return { nested, roots, sheets, fieldsFit, navigation, select, buttons, icon, standalone, layered, externalButton }
})
const normal = ['normal', 'auto'], korean = ['keep-all', 'auto'], japanese = ['normal', 'strict']
assert.deepEqual(splitStyles.sheets, ['/css/tokens.css', '/css/type.css', '/css/primitives.css'])
assert.deepEqual(splitStyles.fieldsFit, [true, true, true], '리셋 없는 입력·텍스트 영역·셀렉트의 가로 경계')
assert.equal(splitStyles.select, 'none')
assert.deepEqual(splitStyles.navigation, ['0px', '0px', '1px'].map(borderTopWidth => ({ appearance: 'none', backgroundColor: 'rgba(0, 0, 0, 0)', borderTopWidth })))
assert.deepEqual(splitStyles.buttons, ['none', 'none'])
assert.equal(splitStyles.icon, '0')
assert.deepEqual(splitStyles.externalButton, ['rgb(221, 221, 221)', '2px', '12px'], '외부 기본 스타일이 일반 버튼에 적용돼야 한다')
assert.deepEqual(splitStyles.layered, splitStyles.standalone, '외부 스타일과 함께 넣으면 neyuki 컨트롤이 달라진다')
assert.deepEqual(splitStyles.roots, [normal, korean, japanese, normal].map(style => [style, style]))
assert.deepEqual(splitStyles.nested, {
 ko: korean, 'ja-in-ko': japanese, 'ko-in-ja': korean, 'zh-in-ko': normal, 'en-in-ko': normal,
 ja: japanese, 'ko-in-prose': korean, 'zh-in-ja': normal
})

const overlaySizes = [
 { width: 900, height: 720, scale: 1 },
 { width: 640, height: 620, scale: 2 },
 { width: 375, height: 800, scale: 1 },
 { width: 320, height: 256, scale: 2 }
]
for (const { width, height, scale } of overlaySizes) {
 await page.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
 await page.evaluate(scale => {
  for (const node of document.querySelectorAll('#long-overlay :is(h2,p,.ny-field__label,input,button)')) {
   node.style.fontSize = ''
   node.style.fontSize = `${parseFloat(getComputedStyle(node).fontSize) * scale}px`
  }
 }, scale)
 for (const kind of ['dialog', 'sheet']) {
  const name = `${kind}/${width}×${height}/${scale * 100}%`
  const trigger = `#long-${kind}-trigger`
  const isHidden = () => page.evaluate(() => {
   const n = document.getElementById('long-overlay')
   return !n.open && getComputedStyle(n).display === 'none'
  })
  assert.ok(await isHidden(), `${name} 닫힌 오버레이`)
  await page.click(trigger)
  await page.waitForFunction(() => {
   const n = document.getElementById('long-overlay')
   return n.open && n.getAnimations().length === 0
  })
  const innerScroll = height > 420
  assert.ok(await page.evaluate(() => {
   const body = document.querySelector('#long-overlay .ny-overlay-body')
   return document.activeElement === body.querySelector('label input')
  }), `${name} 첫 입력 초기 초점`)
  if (kind === 'sheet' && width === 375) {
   assert.ok(await page.evaluate(() => {
    const modal = document.getElementById('long-overlay'), body = modal.querySelector('.ny-overlay-body')
    const clip = body.getBoundingClientRect()
    const top = [...body.querySelectorAll(':scope > p, :scope > label:first-of-type .ny-field__label')]
    return modal.scrollTop === 0 && body.scrollTop === 0 && top.length === 2 && top.every(node => {
     const rect = node.getBoundingClientRect()
     return rect.top >= clip.top && rect.bottom <= clip.bottom
    })
   }), `${name} 대화상자를 스크롤한 뒤 시트의 안내문과 첫 라벨이 보여야 한다`)
  }
  assert.ok(await page.evaluate(innerScroll => {
   const modal = document.getElementById('long-overlay'), body = modal.querySelector('.ny-overlay-body')
   const rect = modal.getBoundingClientRect()
   if (rect.width > innerWidth || rect.height > innerHeight || modal.scrollWidth !== modal.clientWidth) return false
   const scrollport = innerScroll ? body : modal
   const footer = document.getElementById('long-overlay-close').getBoundingClientRect()
   return scrollport.scrollHeight > scrollport.clientHeight && getComputedStyle(scrollport).overflowY === 'auto'
    && (innerScroll ? body.scrollWidth === body.clientWidth && footer.bottom <= rect.bottom && modal.scrollHeight === modal.clientHeight : getComputedStyle(body).overflowY === 'visible')
  }, innerScroll), `${name} 스크롤 영역·가로 넘침·푸터`)
  for (let i = 0; i < 7; i++) await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(innerScroll => {
   const modal = document.getElementById('long-overlay'), body = modal.querySelector('.ny-overlay-body')
   const scrollport = innerScroll ? body : modal
   const active = document.activeElement, rect = active.getBoundingClientRect(), clip = scrollport.getBoundingClientRect()
   const inside = innerScroll ? rect.top >= clip.top + 3.5 && rect.bottom <= clip.bottom - 3.5 : rect.top >= clip.top && rect.bottom <= clip.bottom + 1
   return active === body.querySelector('label:last-child input') && scrollport.scrollTop > 0 && inside
  }, innerScroll), `${name} 마지막 입력 초점·링 여백`)
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => {
   const close = document.getElementById('long-overlay-close'), rect = close.getBoundingClientRect()
   return document.activeElement === close && rect.top >= 0 && rect.bottom <= innerHeight + 1
  }), `${name} 닫기 초점·가시성`)
  await page.keyboard.press('Escape')
  await page.waitForFunction(trigger => document.activeElement === document.querySelector(trigger), trigger)
  assert.ok(await isHidden(), `${name} Escape 후 숨김`)
 }
}
await page.cdp('Emulation.clearDeviceMetricsOverride')
if (typeof neyukiKeepSpace === 'undefined' || !neyukiKeepSpace) await task.finish({ keep: [] })
console.log('consumer-check: 폼과 오버레이, 테마 대비, 초안 보존, 독립 CSS와 외부 레이어 공존 검사 통과')
