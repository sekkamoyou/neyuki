// .fig의 재사용 라이브러리와 인스턴스 기반 화면 패턴. 값은 기존 토큰을 소비한다.
import { readFileSync } from 'node:fs'
import { refreshNodes } from './fig-refresh.mjs'
import { updateLibraryInPlace } from './fig-library-update.mjs'
import { applyMaterial } from './fig-materials.mjs'

export async function buildLibrary(c) {
	const { graph, figma, renderJSX, computeAllLayouts, theme, label, row, col, button, pill, field, focusRing, bound, space, radius, type, variables, semantic, finishRoot, resetBindings, tokens } = c
	const t = theme('light')
	const page = figma.root.children.find(p => p.name === 'Components') ?? figma.createPage()
	page.name = 'Components'
	figma.currentPage = page
	const oldLibrary = page.children.find(n => n.name === 'neyuki/library')
	// 마지막에 기존 트리를 갱신한다. 생성 중에는 기존 원본과 사용자 인스턴스를 유지한다.
	if (oldLibrary) oldLibrary.name = 'neyuki/library/previous'
	const patterns = figma.root.children.find(p => p.name === 'Patterns') ?? figma.createPage()
	patterns.name = 'Patterns'
	for (const n of [...patterns.children]) if (['neyuki/patterns/light', 'neyuki/patterns/dark'].includes(n.name)) n.remove()
	let iconSerial = 0
	const icon = (name, color = 'text-2', size = 16) => `<Frame name="icon/${name}/${color}/${size}/${iconSerial++}" w={${size}} h={${size}} />`
	const components = new Map()
	const text = (value, color = 'text', key = 'content', width = null, style = 'ui-body', weight = type(style).weight) => label(value, t[color], style, color, key, width, weight)
	const box = (name, children, width = 400, tone = 'surface', border = 'border', padding = '4') => {
		const corner = ['menu', 'dialog', 'tooltip'].includes(name) ? 'default' : 'md'
		return `<Frame name="${bound(name, { fill: tone, stroke: border, cornerRadius: corner === 'default' ? 'radius' : 'radius-md', ...(name === 'menu' ? {} : { itemSpacing: 'space-3' }) })}" w={${width}} h="hug" flex="col" gap={${name === 'menu' ? 0 : space('3')}} p={${space(padding)}} bg="${t[tone]}" rounded={${radius(corner)}} stroke="${t[border]}">${children}</Frame>`
	}
	const shadowRoles = { menu: 'popup', tooltip: 'popup', toast: 'popup', sheet: 'overlay', dialog: 'modal' }
	function applyShadows(root, mode) {
		for (const node of [root, ...root.findAll(() => true)]) {
			const name = ['INSTANCE','COMPONENT'].includes(node.type) ? node.name.split('/')[0].toLowerCase() : node.name
			const role = shadowRoles[name]
			if (!role) continue
			node.effects = tokens.shadow[mode][role].$value.map(effect => {
				const hex = effect.color.slice(1)
				const channel = i => Number.parseInt(hex.slice(i, i + 2), 16) / 255
				return { type: 'DROP_SHADOW', color: { r: channel(0), g: channel(2), b: channel(4), a: channel(6) }, offset: { x: Number.parseFloat(effect.offsetX), y: Number.parseFloat(effect.offsetY) }, radius: Number.parseFloat(effect.blur), spread: Number.parseFloat(effect.spread), visible: true, blendMode: 'NORMAL' }
			})
		}
	}
	const spinner = () => icon('loader-circle', 'text-3', 16)

	function addIcons(root) {
		for (const slot of root.findAll(n => n.name.startsWith('icon/'))) {
			const [, name, color, sizeValue] = slot.name.split('/')
			const main = components.get(`Icon/${name}/${sizeValue}`)
			if (main) {
				const instance = createVariant(main)
				slot.appendChild(instance)
				instance.name = `glyph/${name}`
				instance.x = 0
				instance.y = 0
				c.runtime.recordInstanceOverride(graph, instance.id, ['x', 'y'])
				for (const shape of instance.findAll(n => n.strokes.length)) {
					figma.bindVariable(shape.id, 'strokes/0/color', variables.get(color))
					c.runtime.recordInstanceOverride(graph, shape.id, ['boundVariables'])
				}
				continue
			}
			// 설치된 Lucide 벡터로 아이콘 원본을 만든다.
			const size = Number(sizeValue)
			const filename = { filter:'funnel' }[name] ?? name
			const source = readFileSync(new URL(`../node_modules/@lucide/svelte/dist/icons/${filename}.svelte`, import.meta.url), 'utf8')
			const nodes = JSON.parse(source.match(/const iconNode = (.*);/)[1])
			const shapes = nodes.map(([kind, attrs]) => `<${kind} ${Object.entries(attrs).map(([key, value]) => `${key}="${value}"`).join(' ')} />`).join('')
			const stroke = size === 20 ? 1.5 : size === 14 ? 2 : 1.75
			const svg = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke * 24 / size}" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`
			const out = c.createSVGNodes(graph, slot.id, svg, { name: `lucide/${name}`, x: 0, y: 0 })
			if (!out) throw new Error(`Lucide SVG 임포트 실패: ${name}`)
			graph.updateNode(out.id, { fills: [] })
			for (const n of figma.getNodeById(out.id).findAll(n => n.strokes.length)) figma.bindVariable(n.id, 'strokes/0/color', variables.get(color))
		}
	}

	async function render(jsx, parent, mode = 'light') {
		resetBindings()
		// 바인딩 수집을 초기화한 뒤 JSX를 조립한다.
		const [out] = await renderJSX(graph, typeof jsx === 'function' ? jsx() : jsx, { parentId: parent.id })
		const n = figma.getNodeById(out.id)
		await finishRoot(n, mode)
		addIcons(n)
		applyShadows(n, mode)
		for (const node of [n, ...n.findAll(() => true)]) applyMaterial(graph, figma, node, tokens, mode, c.runtime)
		computeAllLayouts(graph,n.id)
		for (const line of n.findAll(node => node.name === 'underline')) {
			line.constraints = { horizontal: 'STRETCH', vertical: 'MAX' }
		}
		for (const line of n.findAll(node => node.name === 'tab-indicator')) {
			line.x = 16
			line.resize(line.parent.width - 32, 2)
			line.cornerRadius = 1
			line.constraints = { horizontal: 'STRETCH', vertical: 'MAX' }
		}
		for (const slot of n.findAll(node => node.name === 'loading-spinner')) {
			slot.x = (slot.parent.width - 16) / 2; slot.y = (slot.parent.height - 16) / 2
			slot.constraints = { horizontal: 'CENTER', vertical: 'CENTER' }
		}
		for (const wrapper of [n, ...n.findAll(node => ['choice-focus', 'link-focus'].includes(node.name))].filter(node => ['choice-focus', 'link-focus'].includes(node.name))) {
			const ring = figma.createFrame(); wrapper.appendChild(ring)
			ring.name = 'outline-ring'; ring.fills = []; ring.strokes = [{ type: 'SOLID', color: { r: 0, g: .4, b: .7 } }]
			ring.strokeWeight = 2; ring.cornerRadius = 4
			graph.updateNode(ring.id, { layoutPositioning: 'ABSOLUTE' })
			ring.x = -4; ring.y = -4; ring.resize(wrapper.width + 8, wrapper.height + 8)
			figma.bindVariable(ring.id, 'strokes/0/color', variables.get('accent'))
		}
		return n
	}

	const library = await render(() => `<Frame name="${bound('neyuki/library', { fill: 'bg', itemSpacing: 'space-8' })}" w={1120} h="hug" flex="col" gap={${space('8')}} p={${space('8')}} bg="${t.bg}">${text('neyuki · Components', 'text', 'library-title', null, 'page-title')}${text('변형을 선택하고 인스턴스로 재사용한다. 색상은 Semantic 모드를 상속한다.', 'text-2', 'library-note', 1000)}</Frame>`, page)
	graph.updateNode(library.id, { variableModes: { [semantic.id]: semantic.modes.find(m => m.name === 'Light').modeId } })
	const setColumns = new Map()
	function createVariant(source) {
		const instance=source.createInstance(),values=graph.getNode(source.id).componentPropertyValues
		const definitions=graph.getNode(source.parent.id).componentPropertyDefinitions.filter(d=>d.type==='VARIANT')
		graph.updateNode(instance.id,{componentPropertyAssignments:Object.fromEntries(definitions.map(d=>[d.id,values[d.name]]))})
		return instance
	}
	async function set(name, axes, definitions, columns = 3) {
		if(shadowRoles[name.toLowerCase()] || name === 'Material') {
			axes=[...axes,'Theme']
			definitions=definitions.flatMap(d=>['light','dark'].map(mode=>({...d,values:[...d.values,mode],mode})))
		}
		setColumns.set(name,columns)
		const section = await render(() => box(`library/${name}`, text(name, 'text', `title/${name}`, null, 'section-title') + text(axes.join(' · '), 'text-2', `axes/${name}`), 1056, 'surface', 'border', '6'), library)
		const variants = []
		const textPropertyIds = new Map()
		for (const { values, jsx, properties = {}, slots = [], booleans = {}, mode='light' } of definitions) {
			const frame = await render(jsx, section, mode)
			const component = figma.createComponentFromNode(frame)
			component.name = [name, ...values].join('/')
			if (name === 'Icon') component.fills = []
			applyShadows(component,mode)
			applyMaterial(graph,figma,component,tokens,mode,c.runtime)
			component.clipsContent = false
			if(name==='Field' && values[0]==='select') { const body=component.findAll(n=>n.name==='fld/library/input')[0],indicator=body.children.find(n=>n.name.startsWith('icon/')); if(indicator) { graph.updateNode(indicator.id,{layoutPositioning:'ABSOLUTE',x:252,y:14}); indicator.constraints={horizontal:'MAX',vertical:'CENTER'} } }
			if(name==='Choice') graph.updateNode(component.id,{minWidth:44})
			if(name==='Sheet') graph.updateNode(component.id,{independentCorners:true,topLeftRadius:12,topRightRadius:values[0]==='bottom'?12:0,bottomLeftRadius:values[0]==='side'?12:0,bottomRightRadius:0})
			if(name==='Disclosure' && values[0]==='false') component.findAll(n=>n.name==='disclosure-description')[0].visible=false
			for (const { target, key, values: overrides = {} } of slots) {
				const slot = component.findAll(n=>n.name===target)[0]
				const child = createVariant(components.get(key)); slot.appendChild(child); child.name = target
				for (const textNode of child.findAll(n=>n.type==='TEXT')) textNode.name = `${target}/${textNode.name}`
				for (const [name,value] of Object.entries(overrides)) child.setProperties({[Object.keys(child.componentProperties).find(p=>p.startsWith(`${name}#`))]:value})
				slot.name = `slot/${target}`
			}
			for (const [property, nodeName] of Object.entries(properties)) {
				const target = component.findAll(n => n.type === 'TEXT' && n.name === nodeName)[0]
				if (!target) throw new Error(`텍스트 속성 대상이 없다: ${name}/${nodeName}`)
				const key = component.addComponentProperty(property, 'TEXT', target.characters)
				const local = key.slice(key.indexOf('#') + 1)
				const id = textPropertyIds.get(property) ?? local
				textPropertyIds.set(property, id)
				graph.updateNode(component.id, { componentPropertyDefinitions: graph.getNode(component.id).componentPropertyDefinitions.map(d => d.id === local ? { ...d, id } : d) })
				graph.updateNode(target.id,{componentPropertyReferences:[...graph.getNode(target.id).componentPropertyReferences,{field:'TEXT',propertyId:id}]})
				c.runtime.recordInstanceOverride(graph,target.id,['componentPropertyReferences'])
			}
			for (const [property,{target: nodeName, value = false}] of Object.entries(booleans)) {
				const target = component.findAll(n=>n.name===nodeName)[0]
				const key = component.addComponentProperty(property,'BOOLEAN',value), local = key.slice(key.indexOf('#')+1)
				const id = textPropertyIds.get(property) ?? local; textPropertyIds.set(property,id)
				graph.updateNode(component.id,{componentPropertyDefinitions:graph.getNode(component.id).componentPropertyDefinitions.map(d=>d.id===local?{...d,id}:d)})
				target.componentPropertyReferences = { ...target.componentPropertyReferences, visible:id }; target.visible=value
			}
			components.set([name, ...values].join('/'), component)
			variants.push(component)
		}
		const combined = figma.combineAsVariants(variants, section, 2)
		combined.name = name
		combined.clipsContent = false
		const raw = graph.getNode(combined.id)
		graph.updateNode(combined.id, { fills: [], componentPropertyDefinitions: raw.componentPropertyDefinitions.map((d, i) => ({ ...d, name: axes[i] })) })
		const cellW = (1008 - (columns - 1) * 24) / columns
		const cellH = Math.max(...variants.map(v => v.height)) + 64
		const gridHeight = Math.ceil(variants.length / columns) * cellH
		// Figma 변형 세트의 직계 자식은 컴포넌트여야 하므로 캡션을 별도 프레임에 둔다.
		const captions = await render(() => `<Frame name="variant-captions/${name}" position="absolute" w={1008} h={${gridHeight}} />`, section)
		for (const [i, v] of variants.entries()) {
			v.x = (i % columns) * (cellW + 24); v.y = Math.floor(i / columns) * cellH + 40
			v.name = axes.map((axis, j) => `${axis}=${definitions[i].values[j]}`).join(', ')
			const values = Object.fromEntries(axes.map((a, j) => [a, definitions[i].values[j]]))
			graph.updateNode(v.id, { componentPropertyValues: values })
			if (values.Theme === 'dark') {
				graph.updateNode(v.id, { variableModes: { [semantic.id]: semantic.modes.find(m => m.name === 'Dark').modeId } })
			}
			await render(() => col(text(definitions[i].values.join(' / '), 'text-3', `caption/${i}`, null, 'caption'), 0), captions).then(n => { n.x = v.x; n.y = v.y - 40 })
		}
		// 변형의 크기는 유지하고 그리드만 늘린다.
		combined.resizeWithoutConstraints(1008, gridHeight)
		computeAllLayouts(graph,section.id)
		console.log(`fig-library: ${name} ${variants.length}개 변형`)
		return section
	}

	// 다른 컴포넌트에서 인스턴스로 쓸 아이콘 원본을 먼저 만든다.
	const iconSection = await set('Icon', ['Name', 'Size'], ['settings', 'trash-2', 'chevron-down', 'search', 'check', 'x', 'info', 'circle-alert', 'filter','refresh-cw','triangle-alert','link-2','radio','circle','loader-circle','minus','chevron-right'].flatMap(name => [14, 16, 20].map(size => ({ values: [name, String(size)], jsx: () => `<Frame name="glyph" w={${size}} h={${size}}>${icon(name, 'text-2', size)}</Frame>` }))))
	const states = ['default', 'hover', 'pressed', 'focus', 'disabled', 'loading']
	const buttons = []
	for (const tone of ['primary', 'secondary', 'danger', 'icon', 'outline', 'subtle', 'transparent']) for (const size of ['md', 'sm']) for (const state of states) {
		const active = ['hover', 'pressed'].includes(state)
		const disabled = ['disabled', 'loading'].includes(state)
		const flat = ['icon', 'subtle', 'transparent'].includes(tone)
		const vars = disabled ? { bg: flat ? null : 'surface-2', fg: 'text-3', stroke: flat ? null : 'border' }
			: tone === 'primary' ? { bg: state === 'hover' ? 'accent-hover' : state === 'pressed' ? 'accent-press' : 'accent', fg: 'text-on-fill' }
			: tone === 'danger' ? { bg: active ? 'danger' : 'danger-soft', fg: active ? 'danger-on-fill' : 'danger' }
			: tone === 'transparent' ? { bg: null, fg: state === 'hover' ? 'accent-hover' : state === 'pressed' ? 'accent-text-press' : 'accent-text' }
			: { bg: state === 'pressed' ? 'control-press' : state === 'hover' ? 'control-hover' : tone === 'secondary' ? 'surface' : null, base: tone === 'secondary' && active ? 'surface' : null, fg: ['secondary', 'outline'].includes(tone) ? 'text' : 'text-2', stroke: tone === 'outline' ? 'border-strong' : tone === 'secondary' ? 'border' : null }

		buttons.push({ values: [tone, size, state], properties: tone === 'icon' ? {} : { Label: 'btnt/library' }, booleans: tone === 'icon' ? {} : { LeadingIcon: { target:'leading-icon' }, TrailingIcon: { target:'trailing-icon' } }, jsx: () => {
			let control = tone === 'icon' ? '' : button('library', tone === 'danger' ? '삭제' : '저장', t, vars, state, size === 'sm')
			if (tone === 'icon') control = `<Frame name="${bound('button-icon', { fill: vars.bg, stroke: vars.stroke, cornerRadius: 'radius-sm', height: size === 'sm' ? 'space-8' : 'tap', width: size === 'sm' ? 'space-8' : 'tap' })}" w={${size === 'sm' ? 32 : 44}} h={${size === 'sm' ? 32 : 44}} flex="row" items="center" justify="center" rounded={${radius('sm')}} ${vars.bg ? `bg="${t[vars.bg]}"` : ''} ${vars.stroke ? `stroke="${t[vars.stroke]}"` : ''}>${icon('settings', vars.fg, size === 'sm' ? 16 : 20)}</Frame>`
			if (tone !== 'icon') control = control.replace('<Text ', '<Frame name="leading-icon" w={16} h={16}>' + icon('check', vars.fg) + '</Frame><Text ').replace('</Text>', '</Text><Frame name="trailing-icon" w={16} h={16}>' + icon('chevron-down', vars.fg) + '</Frame>')
			if (state === 'loading') {
				if (tone === 'icon') control = control.replace(/<Frame name="icon\/[^"]+"[^>]*\/>/, spinner())
				else { control = control.replace('<Text ', '<Text opacity={0} '); const end=control.lastIndexOf('</Frame>'); control=control.slice(0,end)+'<Frame name="loading-spinner" position="absolute" x={0} y={0} w={16} h={16}>'+spinner()+'</Frame>'+control.slice(end) }
			}
			return state === 'focus' ? focusRing(control) : control
		} })
	}
	await set('Button', ['Tone', 'Size', 'State'], buttons)

	const fields = []
	for (const control of ['input', 'textarea', 'select']) for (const state of ['default', 'filled', 'hover', 'focus', 'disabled', 'readonly', 'error', 'error-focus','embedded']) for (const content of ['filled','readonly','embedded'].includes(state) ? ['filled'] : ['placeholder','filled']) {
		if (control === 'select' && state === 'readonly' || state==='embedded'&&control!=='select') continue
		fields.push({ values: [control, content, state], properties: { Label: 'fld/library/label', Value: 'fld/library/placeholder', Description: 'fld/library/hint' }, booleans:{ShowLabel:{target:'fld/library/label',value:state!=='embedded'},ShowDescription:{target:'fld/library/hint',value:state!=='embedded'},ShowValue:{target:'fld/library/placeholder',value:state!=='embedded'}}, jsx: () => {
			let jsx = field(state, t, 'library', control).replace(/<Text[^>]*>[^<]*<\/Text>\s*/, '')
			if (content === 'filled') jsx = jsx.replace('입력하세요','neyuki').replace('선택하세요','neyuki')
			if (content === 'filled' && !['filled','readonly','disabled'].includes(state)) {
				bound('fld/library/placeholder',{fill:'text'})
			}
			if (control === 'select') jsx = jsx.replace('flex="row" items="center"', 'flex="row" items="center" justify="between"').replace('</Frame>', `${icon('chevron-down')} </Frame>`)
			return jsx
		} })
	}
	await set('Field', ['Control', 'Content', 'State'], fields)
	await set('Chip', ['Selected', 'State', 'Size'], [false, true].flatMap(selected => ['default', 'hover', 'pressed', 'focus', 'disabled'].flatMap(state => ['md','sm'].map(size => ({ values: [String(selected), state, size], properties: { Label: 'pillt/library', Count:'chip-count' }, booleans:{ ShowCount:{target:'chip-count'} }, jsx: () => {
		const active = ['hover', 'pressed'].includes(state)
		let jsx = pill('library', '필터', t, { bg: selected ? 'accent-soft' : state === 'pressed' ? 'surface-2' : 'surface', fg: selected ? 'accent-text' : active ? 'text' : 'text-2', stroke: active ? 'accent' : selected ? 'accent-ring' : 'border-strong' }, 'chip')
		jsx = jsx.replace('<Text ', `${selected ? icon('check','accent-text',14) : ''}<Text `).replace('</Text>', '</Text>'+text('12','text-2','chip-count',null,'caption',600))
		if (size === 'sm') { bound('pill/library',{height:'space-8'}); jsx=jsx.replace('h={44}','h={32}').replace('px={12}','px={10}') }
		// disabled 이름도 속성 대상은 동일하게 유지한다.
		const control = state === 'disabled' ? jsx.replace('opacity={1}', 'opacity={0.5}') : jsx
		return state === 'focus' ? focusRing(control) : control
	} })))))
	await set('Badge', ['Tone'], ['neutral', 'accent', 'ok', 'warn', 'danger'].map(tone => ({ values: [tone], properties: { Label: 'pillt/library' }, booleans: { ShowDot:{target:'badge-dot'} }, jsx: () => pill('library', tone === 'neutral' ? '기본' : tone === 'accent' ? '안내' : tone === 'ok' ? '완료' : tone === 'warn' ? '주의' : '오류', t, { bg: tone === 'neutral' ? 'surface-3' : `${tone}-soft`, fg: tone === 'neutral' ? 'text-2' : tone === 'accent' ? 'accent-text' : tone }, 'badge').replace('<Text ', '<Ellipse name="badge-dot" w={6} h={6} bg="'+t[tone==='neutral'?'text-2':tone==='accent'?'accent-text':tone]+'" /><Text ') })))

	const choices = []
	for (const control of ['checkbox', 'radio', 'switch']) for (const value of control === 'checkbox' ? ['off', 'on', 'mixed'] : ['off', 'on']) for (const state of ['default', 'hover', 'focus', 'disabled']) choices.push({ values: [control, value, state], properties: { Label: 'choice-label' }, booleans:{ShowLabel:{target:'choice-label',value:true}}, jsx: () => {
		const selected = value !== 'off'
		let mark = control === 'switch'
			? `<Frame name="${bound('track', { fill: selected ? 'accent' : 'surface-3', stroke: selected ? 'accent' : 'border-strong', cornerRadius: 'radius-pill' })}" w={40} h={24} bg="${t[selected ? 'accent' : 'surface-3']}" rounded={999} stroke="${t[selected ? 'accent' : 'border-strong']}"><Ellipse name="${bound('thumb', { fill: selected ? 'text-on-fill' : 'text-2' })}" x={${selected ? 20 : 4}} y={4} w={16} h={16} bg="${t[selected ? 'text-on-fill' : 'text-2']}" /></Frame>`
			: `<Frame name="${bound('mark', { fill: selected ? 'accent' : 'surface', stroke: selected ? 'accent' : state === 'hover' ? 'accent' : 'border-strong', cornerRadius: control === 'radio' ? 'radius-pill' : 'radius-img' })}" w={20} h={20} flex="row" items="center" justify="center" bg="${t[selected ? 'accent' : 'surface']}" stroke="${t[selected ? 'accent' : state === 'hover' ? 'accent' : 'border-strong']}" rounded={${control === 'radio' ? 999 : 4}}>${!selected ? '' : control === 'radio' ? `<Ellipse name="${bound('radio-dot', { fill: 'text-on-fill' })}" w={8} h={8} bg="${t['text-on-fill']}" />` : icon(value === 'mixed' ? 'minus' : 'check', 'text-on-fill', 14)}</Frame>`
		if (state === 'focus') mark = `<Frame name="choice-focus" w="hug" h="hug" flex="row">${mark}</Frame>`
		return `<Frame name="choice" w="hug" h={44} flex="row" items="center" gap={12} opacity={${state === 'disabled' ? .5 : 1}}>${mark}${text(control === 'switch' ? '自動保存 · 자동 저장' : '선택 항목', 'text', 'choice-label')}</Frame>`
	} })
	await set('Choice', ['Control', 'Value', 'State'], choices)
	await set('Link', ['Tone', 'State'], ['default', 'quiet'].flatMap(tone => ['default', 'hover', 'pressed', 'focus', 'disabled'].map(state => ({ values: [tone, state], properties: { Label: 'link-label' }, jsx: () => {
		const content = col(text('자세히 보기', state === 'disabled' ? 'text-3' : tone === 'quiet' ? 'text-2' : state === 'pressed' ? 'accent-text-press' : 'accent-text', 'link-label') + (state === 'disabled' || tone === 'quiet' && state === 'default' ? '' : `<Frame name="${bound('underline', { fill: tone === 'quiet' ? 'text-2' : 'accent-text' })}" w="fill" h={1} bg="${t[tone === 'quiet' ? 'text-2' : 'accent-text']}" />`), 2)
		return state === 'focus' ? `<Frame name="link-focus" w="hug" h="hug" flex="col">${content}</Frame>` : content
	} }))))
	await set('NavLink', ['Current', 'State'], [false, true].flatMap(current => ['default', 'hover', 'pressed', 'focus', 'disabled'].map(state => ({ values: [String(current), state], properties: { Label: 'nav-label' }, jsx: () => {
		const fg = state === 'disabled' ? 'text-3' : current ? 'accent-text' : 'text-2'
		const bg = current ? state === 'hover' ? 'accent-soft-hover' : state === 'pressed' ? 'accent-soft-press' : 'accent-soft' : state === 'hover' ? 'control-hover' : state === 'pressed' ? 'control-press' : null
		const control = `<Frame name="${bound('nav-link', { fill: bg, cornerRadius: 'radius-sm', itemSpacing: 'space-3', paddingTop: 'space-3', paddingBottom: 'space-3', paddingLeft: 'space-4', paddingRight: 'space-4' })}" w={200} h="hug" flex="row" items="center" gap={12} px={16} py={12} rounded={4} bg="${bg ? t[bg] : '#00000000'}">${icon('info', fg)}${text('문서와 목록', fg, 'nav-label', 140, 'ui-body', current ? 600 : 400)}${current ? `<Frame name="${bound('nav-indicator', { fill: fg })}" position="absolute" x={0} y={12} w={2} h={24} bg="${t[fg]}" />` : ''}</Frame>`
		return state === 'focus' ? focusRing(control) : control
	} }))))
	graph.reorderChild(iconSection.id, library.id, library.children.length - 1)
	await set('Divider', ['Direction','Strength'], ['horizontal', 'vertical'].flatMap(direction => ['default','strong'].map(strength => ({ values: [direction,strength], jsx: () => `<Frame name="${bound('line', { fill: strength==='strong'?'border-strong':'border' })}" w={${direction === 'horizontal' ? 280 : 1}} h={${direction === 'horizontal' ? 1 : 44}} bg="${t[strength==='strong'?'border-strong':'border']}" />` }))))
	await set('Progress', ['Kind'], [
		{ values: ['spinner'], jsx: () => row(spinner() + text('불러오는 중…', 'text-2', 'progress-label'), 12, 'center') },
		{ values: ['skeleton'], jsx: () => col([280, 200, 240].map((w, i) => `<Frame name="${bound(`skeleton/${i}`, { fill: 'surface-3', cornerRadius: 'radius-img' })}" w={${w}} h={16} bg="${t['surface-3']}" rounded={4} />`).join(''), 12) }
	])
	await set('Alert', ['Tone'], ['info', 'ok', 'warn', 'danger'].map(tone => ({ values: [tone], properties: { Title: 'alert-title', Description: 'alert-description' }, jsx: () => box('alert', row(icon(tone === 'danger' || tone === 'warn' ? 'circle-alert' : tone === 'ok' ? 'check' : 'info', tone === 'info' ? 'text' : tone) + col(text(tone === 'danger' ? '저장하지 못했어요' : tone === 'warn' ? '변경 내용을 확인해 주세요' : tone === 'ok' ? '설정을 저장했어요' : '변경 사항 안내', tone === 'info' ? 'text' : tone, 'alert-title', 300) + text('변경 사항과 다음 작업을 확인해 주세요.', tone === 'info' ? 'text-2' : tone, 'alert-description', 300)), 12), 400, tone === 'info' ? 'surface-2' : `${tone}-soft`, tone === 'info' ? 'border' : tone) })), 2)
	await set('Toast', ['State'], [{ values: ['default'], properties: { Message: 'toast-message' }, slots:[{target:'toast-close',key:'Button/icon/md/default'}], jsx: () => box('toast', row(text('변경 내용을 저장했어요.', 'text', 'toast-message', 280) + '<Frame name="toast-close" w="hug" h="hug" flex="row" />', 16, 'center'), 400, 'surface', 'border') }], 2)
	await set('Empty', ['State'], ['initial', 'filtered', 'error'].map(state => ({ values: [state], properties: { Title: 'empty-title', Description: 'empty-description' }, slots:[{target:'empty-action',key:'Button/primary/md/default',values:{Label:state==='initial'?'항목 추가':state==='filtered'?'필터 초기화':'다시 시도'}}], jsx: () => box('empty', text(state === 'initial' ? '아직 항목이 없어요' : state === 'filtered' ? '검색 결과가 없어요' : '목록을 불러오지 못했어요', 'text', 'empty-title', 330, 'card-title') + text(state === 'initial' ? '첫 항목을 추가하면 이곳에 표시돼요.' : state === 'filtered' ? '검색어나 필터를 바꿔 보세요.' : '검색 조건을 유지하고 다시 시도해 주세요.', 'text-2', 'empty-description', 330) + '<Frame name="empty-action" w="hug" h="hug" flex="row" />', 400, 'surface', 'border', '8') })), 2)
	await set('Dialog', ['Intent'], [{ values: ['delete'], properties: { Title: 'dialog-title', Description: 'dialog-description' }, slots:[{target:'cancel',key:'Button/secondary/md/focus',values:{Label:'취소'}},{target:'delete',key:'Button/danger/md/default',values:{Label:'삭제'}}], jsx: () => box('dialog', text('항목을 삭제할까요?', 'text', 'dialog-title', 340, 'card-title') + text('선택한 항목이 목록에서 제거돼요.', 'text-2', 'dialog-description', 340) + '<Frame name="dialog-actions" w={352} h="hug" flex="row" justify="end" gap={8}><Frame name="cancel" w="hug" h="hug" flex="row" /><Frame name="delete" w="hug" h="hug" flex="row" /></Frame>', 400, 'surface', 'border', '6') }], 2)

	await set('Tab', ['Selected', 'State'], [false, true].flatMap(selected => ['default', 'hover', 'pressed', 'focus', 'disabled'].map(state => ({ values: [String(selected), state], properties: { Label: 'tab-label' }, jsx: () => {
		const fg = state === 'disabled' ? 'text-3' : selected ? 'accent-text' : 'text-2'
		const bg = state === 'pressed' ? 'control-press' : state === 'hover' ? 'control-hover' : null
		const control = `<Frame name="${bound('tab', { cornerRadius:'radius-sm', fill: bg, height: 'tap' })}" w="hug" h={44} flex="row" rounded={4} items="center" px={16} ${bg ? `bg="${t[bg]}"` : ''}>${text('개요', fg, 'tab-label',null,'ui-body',selected?600:400)}${selected ? `<Frame name="${bound('tab-indicator', { fill: state === 'disabled' ? 'text-3' : 'accent' })}" position="absolute" x={0} y={42} w={1} h={2} bg="${t[state === 'disabled' ? 'text-3' : 'accent']}" />` : ''}</Frame>`
		return state === 'focus' ? focusRing(control) : control
	} }))))
	const menuItem = ({ tone = 'default', state = 'default', value = '이름 변경', key = 'menu-label', name = `menu-item/${key}` }) => {
		const bg = state === 'pressed' ? 'control-press' : state === 'hover' || state === 'focus' ? 'control-hover' : null
		return `<Frame name="${bound(name, { fill: bg, cornerRadius: 'radius-img', height: 'tap' })}" w={232} h={44} flex="row" items="center" px={12} rounded={4}${bg ? ` bg="${t[bg]}"` : ''}>${text(value, state === 'disabled' ? 'text-3' : tone === 'danger' ? 'danger' : 'text', key)}</Frame>`
	}
	await set('MenuItem', ['Tone', 'State'], ['default', 'danger'].flatMap(tone => ['default', 'hover', 'pressed', 'focus', 'disabled'].map(state => ({ values: [tone, state], properties: { Label: 'menu-label' }, booleans:{ShowLabel:{target:'menu-label',value:true}}, jsx: () => state === 'focus' ? focusRing(menuItem({ tone, state })) : menuItem({ tone, state }) }))))
	const menuRows = [
		{ name: 'menu-row/rename-control', key: 'menu-rename', value: '이름 변경' },
		{ name: 'menu-row/disabled-control', key: 'menu-disabled', value: '공유 · 권한 없음', state: 'disabled' },
		{ name: 'menu-row/duplicate-control', key: 'menu-duplicate', value: '복제' },
		{ name: 'menu-row/delete-control', key: 'menu-delete', value: '삭제', tone: 'danger' }
	]
	await set('Menu', ['Kind','Material'], ['solid','veil'].map(material => ({ values:['actions',material], properties:{Rename:'menu-rename',Duplicate:'menu-duplicate',Delete:'menu-delete'},
		jsx: () => box('menu', menuRows.map(menuItem).join(''), 240, material === 'veil' ? 'material-veil' : 'surface', 'material-edge', '1') })))
	await set('Sheet', ['Placement'], ['side', 'bottom'].map(placement => ({ values: [placement], properties: { Title: 'sheet-title', Description: 'sheet-description', Label:'fld/sheet/label',Value:'fld/sheet/placeholder' }, slots:[{target:'sheet-close',key:'Button/icon/md/default'},{target:'sheet-field',key:'Field/select/filled/embedded',values:{Label:'표시 범위',Value:'모든 항목',Description:'목록에 표시할 항목을 선택해 주세요.',ShowLabel:false,ShowDescription:false,ShowValue:false}},{target:'sheet-cancel',key:'Button/secondary/md/default',values:{Label:'취소'}},{target:'sheet-apply',key:'Button/primary/md/default',values:{Label:'필터 적용'}}], jsx: () => {
		const width = placement === 'bottom' ? 360 : 480
		const content = width - 48
		const close = '<Frame name="sheet-close" w="hug" h="hug" flex="row" />'
		const heading = `<Frame name="sheet-heading" w={${content}} h="hug" flex="row" items="center" justify="between" gap={16}>${text('목록 필터', 'text', 'sheet-title', null, 'card-title')}${close}</Frame>`
		const control = `<Frame name="fld/sheet" w={280} h="hug" flex="col" gap={6}>${text('표시 범위','text-2','fld/sheet/label',null,'caption',600)}<Frame name="sheet-proxy-control" w={280} h={44} flex="row" p={0} gap={0}><Frame name="sheet-field" w="hug" h="hug" flex="row" />${text('모든 항목','text','fld/sheet/placeholder').replace('<Text ','<Text position="absolute" x={12} y={10} ')}</Frame>${text('목록에 표시할 항목을 선택해 주세요.','text-3','fld/sheet/hint',280,'caption')}</Frame>`
		return `<Frame name="${bound('sheet', { fill: 'surface', stroke: 'border', cornerRadius: 'radius', itemSpacing: 'space-4' })}" w={${width}} h="hug" flex="col" gap={16} p={24} bg="${t.surface}" stroke="${t.border}" rounded={${radius('default')}}>${heading}${text('적용하기 전까지 목록의 조건은 유지돼요.', 'text-2', 'sheet-description', content)}${control}<Frame name="sheet-actions" w="hug" h="hug" flex="row" gap={8}><Frame name="sheet-cancel" w="hug" h="hug" flex="row" /><Frame name="sheet-apply" w="hug" h="hug" flex="row" /></Frame></Frame>`
	} })), 2)
	await set('Tooltip', ['State'], [{ values: ['visible'], properties: { Description: 'tooltip-description' }, jsx: () => box('tooltip', text('변경한 내용을 이 기기에 자동으로 저장해요.', 'text', 'tooltip-description', 256, 'caption'), 280, 'surface', 'border', '3') }])
	await set('Pagination', ['Kind', 'State'], ['page', 'current', 'previous', 'next'].flatMap(kind => ['default', 'hover', 'pressed', 'focus', 'disabled'].filter(state => !(kind === 'current' && state === 'disabled')).map(state => ({ values: [kind, state], properties: { Label: 'pagination-label' }, jsx: () => {
		const bg = kind === 'current' ? state === 'hover' ? 'accent-soft-hover' : state === 'pressed' ? 'accent-soft-press' : 'accent-soft' : state === 'pressed' ? 'control-press' : state === 'hover' ? 'control-hover' : 'surface'
		const fg = state === 'disabled' ? 'text-3' : kind === 'current' ? 'accent-text' : 'text-2'
		const stroke = state === 'disabled' ? 'border' : kind === 'current' ? 'accent-ring' : 'border'
		const control = `<Frame name="${bound('pagination', { fill: bg, stroke, cornerRadius: 'radius-sm', height: 'tap' })}" w={${['previous', 'next'].includes(kind) ? 60 : 44}} h={44} flex="row" items="center" justify="center" bg="${t[bg]}" stroke="${t[stroke]}" rounded={${radius('sm')}}>${text(kind === 'previous' ? '이전' : kind === 'next' ? '다음' : kind === 'current' ? '1' : '2', fg, 'pagination-label',null,'ui-body',kind==='current'?600:400)}</Frame>`
		return state === 'focus' ? focusRing(control) : control
	} }))))

	await set('Disclosure',['Open'],[false,true].map(open=>({values:[String(open)],properties:{Title:'disclosure-title',Description:'disclosure-description'},jsx:()=>box('disclosure',row(icon(open?'chevron-down':'chevron-right')+text('자세한 설명','text','disclosure-title',null,'ui-body',600),8,'center')+(open?text('요약을 다시 누르면 상세 내용을 접을 수 있어요.','text-2','disclosure-description',280):text('','text-2','disclosure-description',280)),320,'surface','border','3')})))
	await set('ListRow',['Selected'],[false,true].map(selected=>({values:[String(selected)],properties:{Title:'list-row-title',Description:'list-row-description'},slots:[{target:'row-select',key:`Choice/checkbox/${selected?'on':'off'}/default`,values:{Label:'행 선택',ShowLabel:false}},{target:'row-action',key:'Button/icon/md/default'}],jsx:()=>`<Frame name="${bound('list-row',{fill:selected?'accent-soft':'surface',stroke:'border',cornerRadius:'radius-md'})}" w={480} h="hug" flex="row" items="center" gap={16} p={16} bg="${t[selected?'accent-soft':'surface']}" stroke="${t.border}" rounded={8}><Frame name="row-select" w="hug" h="hug" flex="row" />${col(text('작업 기록','text','list-row-title',280,'card-title')+text('선택·보조 설명·행위를 함께 제공한다.','text-2','list-row-description',280))}<Frame name="row-action" w="hug" h="hug" flex="row" /></Frame>`})),2)
	await set('Breadcrumb',['State'],[{values:['default'],properties:{Current:'breadcrumb-current'},slots:[{target:'breadcrumb-link',key:'Link/default/default',values:{Label:'문서'}}],jsx:()=>row('<Frame name="breadcrumb-link" w="hug" h="hug" flex="row" />'+text('/','text-3','breadcrumb-separator')+text('현재 페이지','text','breadcrumb-current'),8,'center')}])
	await set('ButtonGroup',['State'],[{values:['default'],properties:{},slots:[{target:'group-first',key:'Button/primary/md/default',values:{Label:'적용'}},{target:'group-second',key:'Button/outline/md/default',values:{Label:'취소'}}],jsx:()=>row('<Frame name="group-first" w="hug" h="hug" flex="row" /><Frame name="group-second" w="hug" h="hug" flex="row" />',4,'center')}])
	await set('TableCell',['Kind'],['header','text','number'].map(kind=>({values:[kind],properties:{Value:'table-cell-value'},jsx:()=>`<Frame name="${bound('table-cell',{stroke:'border'})}" w={200} h="hug" flex="row" p={12} stroke="${t.border}">${text(kind==='header'?'항목':kind==='number'?'1,120':'작업 기록','text','table-cell-value',176,kind==='number'?'caption':'ui-body',kind==='header'?600:400)}</Frame>`})))
	await set('Material',['Kind'],['ground','layer','veil','solid'].map(kind=>({values:[kind],jsx:()=>`<Frame name="material/${kind}" w={320} h={180} rounded={12} stroke="${t['material-edge']}" />`})))
	for(const component of library.findAll(n=>n.type==='COMPONENT'&&n.parent?.name==='Badge')) {
		const tone=graph.getNode(component.id).componentPropertyValues.Tone,variable=tone==='neutral'?'text-2':tone==='accent'?'accent-text':tone
		figma.bindVariable(component.findAll(n=>n.name==='badge-dot')[0].id,'fills/0/color',variables.get(variable))
	}
	for(const [family,property,wrapperName] of [['Button','LeadingGlyph','leading-icon'],['Button','TrailingGlyph','trailing-icon'],['Button','Glyph','button-icon'],['NavLink','Glyph','nav-link']]) {
		const componentSet=library.findAll(n=>n.type==='COMPONENT_SET'&&n.name===family)[0]
		const slots=componentSet.findAll(n=>{
			if(n.type!=='INSTANCE')return false
			if(family==='NavLink')return n.mainComponent?.parent?.name==='Icon'
			if(wrapperName!=='button-icon')return n.parent?.parent?.name===wrapperName
			for(let p=n.parent;p&&p.id!==componentSet.id;p=p.parent)if(p.type==='COMPONENT'){const v=graph.getNode(p.id).componentPropertyValues;return v.Tone==='icon'&&v.State!=='loading'}
			return false
		})
		if(!slots.length) continue
		const key=componentSet.addComponentProperty(property,'INSTANCE_SWAP',slots[0].mainComponent.id),id=key.slice(key.indexOf('#')+1)
		graph.updateNode(componentSet.id,{componentPropertyDefinitions:graph.getNode(componentSet.id).componentPropertyDefinitions.map(d=>d.id===id?{...d,preferredValues:[...components.entries()].filter(([name])=>name.startsWith('Icon/')).map(([,n])=>n.id)}:d)})
		for(const slot of slots) slot.componentPropertyReferences={...slot.componentPropertyReferences,mainComponent:id}
	}
	for(const control of library.findAll(n=>n.type==='INSTANCE'&&['toast-close','sheet-close','row-action'].includes(n.name))) {
		const key=Object.keys(control.componentProperties).find(k=>k.startsWith('Glyph#'))
		if(key) control.setProperties({[key]:components.get(`Icon/${control.name==='row-action'?'settings':'x'}/20`).id})
	}

	// 컴포넌트 인스턴스로 조합해 구조와 속성을 재사용한다.
	for (const [index, mode] of ['light', 'dark'].entries()) {
		figma.currentPage = patterns
		const root = await render(() => `<Frame name="${bound(`neyuki/patterns/${mode}`, { fill: 'bg', itemSpacing: 'space-8' })}" w={1120} h="hug" flex="col" gap={32} p={32} bg="${t.bg}">${text(`neyuki · Patterns / ${mode}`, 'text', 'patterns-title', null, 'page-title')}${text('설정 폼 · 목록과 필터 · 삭제 확인 · 이동과 시트 / 360px 모바일 조합', 'text-2', 'patterns-note', 1000)}</Frame>`, patterns, mode)
		root.x = index * 1400
		graph.updateNode(root.id, { variableModes: { [semantic.id]: semantic.modes.find(m => m.name.toLowerCase() === mode).modeId } })
		async function instance(key, parent, values = {}) {
			const source = components.get(key) ?? components.get(`${key}/${mode}`)
			if (!source) throw new Error(`컴포넌트가 없다: ${key}`)
			const n = source.createInstance(); parent.appendChild(n); n.name = key
			const definitions = graph.getNode(source.parent.id).componentPropertyDefinitions.filter(d=>d.type==='VARIANT')
			graph.updateNode(n.id, { componentPropertyAssignments: Object.fromEntries(definitions.map(d => [d.id, graph.getNode(source.id).componentPropertyValues[d.name]])) })
			for (const [name, value] of Object.entries(values)) {
				const property = Object.keys(n.componentProperties).find(p => p.startsWith(`${name}#`))
				if (!property) throw new Error(`속성이 없다: ${key}/${name}`)
				n.setProperties({ [property]: value })
			}
			return n
		}
		const settings = await render(() => box('pattern/settings', text('설정 폼', 'text', 'settings-title', null, 'section-title'), 1056, 'surface', 'border', '6'), root, mode)
		const formRow = await render(() => row('', 24), settings, mode)
		await instance('Field/input/filled/filled', formRow, { Label: '표시 이름 · 필수', Value: 'neyuki' })
		await instance('Field/select/filled/filled', formRow, { Label: '공개 범위', Value: '전체 공개', Description: '항목을 볼 수 있는 사람을 선택해 주세요.' })
		await instance('Choice/checkbox/on/default', settings, { Label: '자동 저장' })
		await instance('Choice/checkbox/off/default', settings, { Label: '업데이트 받기' })
		await instance('Button/primary/md/default', settings, { Label: '설정 저장' })
		const list = await render(() => box('pattern/list', text('목록과 필터', 'text', 'list-title', null, 'section-title'), 1056, 'surface', 'border', '6'), root, mode)
		const toolbar = await render(() => row('', 16, 'center'), list, mode)
		await instance('Field/input/filled/filled', toolbar, { Label: '항목 검색', Value: '작업', Description: '검색어를 입력해 목록을 좁힌다.' })
		await instance('Chip/true/default/md', toolbar, { Label: '보관만 보기' })
		await instance('Button/secondary/md/default', toolbar, { Label: '새로고침' })
		const listItem = await render(() => `<Frame name="${bound('list/item', { fill: 'surface', stroke: 'border', cornerRadius: 'radius-sm', itemSpacing: 'space-4' })}" w={600} h="hug" flex="row" gap={16} p={16} items="center" justify="between" bg="${t.surface}" rounded={${radius('sm')}} stroke="${t.border}">${col(text('작업 기록', 'text', 'item-title', null, 'card-title') + text('보관된 항목', 'text-2', 'item-caption'), 4)}</Frame>`, list, mode)
		await instance('Button/danger/md/default', listItem, { Label: '삭제' })
		const feedback = await render(() => box('pattern/feedback', text('로딩 · 결과 없음 · 실패 후 재시도', 'text', 'feedback-title', null, 'section-title'), 1056, 'surface', 'border', '6'), root, mode)
		await instance('Progress/skeleton', feedback)
		const resultRow = await render(() => row('', 24), feedback, mode)
		await instance('Empty/filtered', resultRow); await instance('Empty/error', resultRow)
		const overlay = await render(() => box('pattern/delete', text('삭제 확인 · 취소로 초기 초점', 'text', 'delete-title', null, 'section-title'), 1056, 'surface', 'border', '6'), root, mode)
		await instance('Dialog/delete', overlay); await instance('Toast/default', overlay)
		const mobile = await render(() => box('pattern/mobile', text('모바일 설정 · 360px', 'text', 'mobile-title', 290, 'card-title'), 360, 'surface', 'border', '4'), root, mode)
		await instance('Field/input/filled/filled', mobile, { Label: '표시 이름 · 필수' })
		await instance('Field/select/filled/filled', mobile, { Label: '공개 범위', Value: '전체 공개', Description: '항목을 볼 수 있는 사람을 선택해 주세요.' })
		await instance('Choice/checkbox/on/default', mobile, { Label: '자동 저장' })
		await instance('Button/primary/md/default', mobile, { Label: '설정 저장' })
		const navigation = await render(() => box('pattern/navigation', text('탭 · 메뉴 · 툴팁 · 페이지 이동', 'text', 'navigation-title', null, 'section-title'), 1056, 'surface', 'border', '6'), root, mode)
		const tabRow = await render(() => row('', 4), navigation, mode)
		await instance('Tab/true/default', tabRow, { Label: '개요' })
		await instance('Tab/false/default', tabRow, { Label: '활동' })
		await instance('Tab/false/default', tabRow, { Label: '설정' })
		const menuRow = await render(() => row('', 24), navigation, mode)
		await instance('Menu/actions/solid', menuRow)
		await instance('Tooltip/visible', menuRow)
		const pagination = await render(() => row('', 4), navigation, mode)
		await instance('Pagination/previous/disabled', pagination)
		await instance('Pagination/current/default', pagination)
		await instance('Pagination/page/default', pagination)
		await instance('Pagination/next/default', pagination)
		const sheets = await render(() => box('pattern/sheets', text('시트 · 오른쪽 / 아래쪽 360px', 'text', 'sheets-title', null, 'section-title') + text('열린 패널의 내용 표본. 배경 차단·닫기·초점 복귀는 Navigation에서 검증한다.', 'text-2', 'sheets-note', 980), 1056, 'surface', 'border', '6'), root, mode)
		const sheetRow = await render(() => row('', 24), sheets, mode)
		await instance('Sheet/side', sheetRow)
		await instance('Sheet/bottom', sheetRow)
		const content = await render(()=>box('pattern/content',text('콘텐츠 · 목록 · 데이터','text','content-title',null,'section-title'),1056,'surface','border','6'),root,mode)
		await instance('Breadcrumb/default',content)
		await instance('Disclosure/true',content)
		await instance('ListRow/true',content)
		await instance('ButtonGroup/default',content)
		const table=await render(()=>col('',0),content,mode)
		for(const [kind,values] of [['header',['항목','상태','수량']],['text',['작업 기록','진행 중','1,120']]]) {
			const tableRow=await render(()=>row('',0),table,mode)
			for(const value of values) await instance(`TableCell/${kind}`,tableRow,{Value:value})
		}
		await render(()=>col(text('결정 이유를 남기는 기록','text','prose-heading',540,'section-title')+text('根雪는 겨울을 지나 남아 다음 눈을 받친다.\nThe base supports the next layer.\n判断の理由を記録する。','text','prose-body',540,'article-body')+text('• 목적과 변경 내용을 기록한다.\n• 검증 결과와 다음 행위를 함께 둔다.','text','prose-list',540,'article-body')+text('기록은 확인을 마친 뒤 보관한다.','text-2','prose-caption',540,'caption'),16),content,mode)

		const layout = await render(() => `<Frame name="${bound('pattern/layout', { fill:'surface', stroke:'border', itemSpacing:'space-8' })}" w={1056} h="hug" flex="col" gap={32} p={24} bg="${t.surface}" stroke="${t.border}">${text('배치 · 구획과 패널 / 탐색 / 읽기와 확장 열','text','layout-title',1008,'section-title')}${text('고정 화면 셸이 아닌 선택형 레시피. 보조 영역 너비는 이 표본의 제품 값이다.','text-2','layout-note',1008)}</Frame>`,root,mode)
		for(const [name,padding,gap] of [['regular',24,16],['spacious',32,24]]) {
			await render(()=>`<Frame name="${bound(`layout/panel-${name}`, { stroke:'border', itemSpacing:`space-${gap/4}`, paddingTop:`space-${padding/4}`, paddingBottom:`space-${padding/4}`, paddingLeft:`space-${padding/4}`, paddingRight:`space-${padding/4}` })}" w={1008} h="hug" flex="col" p={${padding}} gap={${gap}} stroke="${t.border}">${text(name==='regular'?'일반 패널 · 24 / 16':'넓은 패널 · 32 / 24','text',`layout-${name}-title`,1008-padding*2,'card-title')}${text('배치와 외형을 분리해 기존 토큰으로 조합한다.','text-2',`layout-${name}-body`,1008-padding*2)}</Frame>`,layout,mode)
		}
		const split=await render(()=>`<Frame name="${bound('layout/split', {itemSpacing:'space-8'})}" w={1008} h="hug" flex="row" gap={32} items="start" />`,layout,mode)
		await render(()=>`<Frame name="layout/main" w={712} h="hug" flex="col" gap={20}>${text('주 콘텐츠','text','layout-main-title',712,'section-title')}${text('읽기와 작업의 순서를 먼저 정한다.\n좁은 창에서는 주 콘텐츠 다음에 보조 영역이 놓인다.','text','layout-main-body',712,'article-body')}</Frame>`,split,mode)
		const aside=await render(()=>`<Frame name="layout/aside" w={264} h="hug" flex="col" gap={16} p={24}>${text('보조 영역 · 제품 너비 264','text-2','layout-aside-title',216,'caption')}</Frame>`,split,mode)
		await instance('NavLink/true/default',aside,{Label:'배치와 탐색'})
		await instance('NavLink/false/default',aside,{Label:'문서와 목록'})
		await instance('NavLink/false/disabled',aside,{Label:'접근 권한 없음'})
		await render(()=>`<Frame name="${bound('layout/reading', {itemSpacing:'space-4'})}" w={1008} h="hug" flex="col" gap={16} items="center">${text('본문 읽기 폭 · 540px','text','layout-reading-before',540,'article-body')}<Frame name="${bound('layout/wide', {fill:'surface-2'})}" w={1008} h={128} flex="row" items="center" justify="center" bg="${t['surface-2']}">${text('도판 확장 열 · 배치 설명용 표본','text-2','layout-wide-label',null,'section-title')}</Frame>${text('설명과 이어지는 본문은 읽기 폭으로 돌아온다.','text-2','layout-reading-after',540,'caption')}</Frame>`,layout,mode)
		const layoutMobile=await render(()=>`<Frame name="layout/mobile" w={360} h="hug" flex="col" gap={24} p={24}>${text('좁은 창 · 순서 유지','text','layout-mobile-title',312,'section-title')}${text('주 콘텐츠\n보조 영역과 탐색은 그다음에 놓인다.','text','layout-mobile-body',312,'article-body')}</Frame>`,layout,mode)
		await instance('NavLink/true/default',layoutMobile,{Label:'배치와 탐색'})

		const materials = await render(() => box('pattern/materials', text('재질 · 바탕 / 콘텐츠 층 / 베일','text','materials-title',null,'section-title') + text('기본 표면은 불투명하다. 재질은 필요한 면에 선택해서 적용한다.','text-2','materials-note',980),1056,'surface','border','6'), root, mode)
		const scene = await render(() => '<Frame name="material-scene" w={1008} h={360} />',materials,mode)
		async function surface(kind,parent,width,height,x=0,y=0) {
			const n=await instance(`Material/${kind}`,parent)
			n.resize(width,height); n.x=x; n.y=y
			graph.updateNode(n.id,{layoutPositioning:'ABSOLUTE'})
			c.runtime.recordInstanceOverride(graph,n.id,['width','height','x','y','layoutPositioning'])
			return n
		}
		await surface('ground',scene,1008,360)
		const header=await render(()=>row(text('12월 배포 점검','text','material-heading',null,'section-title')+text('Ground · 작업 공간','text-2','material-ground-label'),24,'center'),scene,mode)
		graph.updateNode(header.id,{layoutPositioning:'ABSOLUTE',x:24,y:24})
		await surface('layer',scene,960,252,24,84)
		const records=await render(()=>col(text('검토할 항목','text','material-layer-heading',null,'card-title')+text('Layer · 배포 전에 확인할 디자인 변경 사항','text-2','material-layer-description',850)+[['화면의 기본 구조','오늘 · 초안 정리'],['표면과 경계','어제 · 검토 완료'],['다음 작업','월요일 · 기록 중']].map(([title,meta],i)=>row(text(title,'text',`material-record-${i}`,480)+text(meta,'text-2',`material-record-meta-${i}`,350),16,'center')).join(''),16),scene,mode)
		graph.updateNode(records.id,{layoutPositioning:'ABSOLUTE',x:48,y:108})
		const veil=await instance('Menu/actions/veil',scene,{Rename:'새 탭에서 열기',Duplicate:'링크 복사',Delete:'삭제'})
		veil.x=720;veil.y=132;graph.updateNode(veil.id,{layoutPositioning:'ABSOLUTE'})
		c.runtime.recordInstanceOverride(graph,veil.id,['x','y','layoutPositioning'])

		applyShadows(root, mode)
		// 현재 렌더러의 알파 paint는 모드별로 갱신해야 한다. 바인딩 자체는 유지한다.
		for (const n of root.findAll(() => true)) {
			const data = graph.getNode(n.id)
			for (const [field, id] of Object.entries(data.boundVariables)) {
				const variable = figma.getVariableById(id)
				if (variable?.type === 'COLOR' && /-(soft(?:-hover|-press)?|ring)$/.test(variable.name)) {
					const paint = field.startsWith('strokes') ? 'strokes' : 'fills'
					const modeId = semantic.modes.find(m => m.name.toLowerCase() === mode).modeId
					graph.updateNode(n.id, { [paint]: data[paint].map(p => ({ ...p, opacity: variable.valuesByMode[modeId].a })) })
				}
			}
		}
		computeAllLayouts(graph)
	}
	if (oldLibrary) updateLibraryInPlace(graph,figma,c.runtime,oldLibrary,library)
	refreshNodes(graph,figma,c.runtime,tokens)
	const current=oldLibrary??library
	for(const set of current.findAll(n=>n.type==='COMPONENT_SET')) {
		const variants=set.children.filter(n=>n.type==='COMPONENT'),columns=setColumns.get(set.name)??3
		const cellW=(1008-(columns-1)*24)/columns,cellH=Math.max(...variants.map(n=>n.height))+64
		const captions = set.parent.children.find(n => n.name === `variant-captions/${set.name}`)
		const labels = new Map(captions.children.map(n => [n.children[0].name, n]))
		for(const [i,variant] of variants.entries()) {
			variant.x=(i%columns)*(cellW+24); variant.y=Math.floor(i/columns)*cellH+40
			const caption=labels.get(`caption/${i}`)
			if(caption){caption.x=variant.x;caption.y=variant.y-40}
		}
		set.resizeWithoutConstraints(1008,Math.ceil(variants.length/columns)*cellH)
		graph.updateNode(set.id,{derivedLayout:{width:set.width,height:set.height}})
	}
	refreshNodes(graph,figma,c.runtime,tokens)
	for (const set of current.findAll(n => n.type === 'COMPONENT_SET')) {
		const captionLayer = set.parent.children.find(n => n.name === `variant-captions/${set.name}`)
		const bounds = { x: set.x, y: set.y, width: set.width, height: set.height }
		graph.updateNode(captionLayer.id, { ...bounds, derivedLayout: bounds })
	}
	// shortcut: 0.16.0에서 다른 페이지의 인스턴스를 읽을 때 라이브러리 순서가 바뀔 수 있어 계산된 위치를 저장한다. 배치를 바꾸려면 다시 생성한다.
	for (const frame of [current, ...current.children.filter(n => n.name.startsWith('library/'))]) {
		graph.updateNode(frame.id, { layoutMode: 'NONE' })
	}
	console.log(`fig-library: ${components.size}개 컴포넌트와 라이트·다크 인스턴스 패턴 생성`)
	return applyShadows
}
