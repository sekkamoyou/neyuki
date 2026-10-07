import { hexToRgba } from './fig-vars.mjs'

// Canvas에는 재질의 외관을 기록한다. 동적 배경·폴백은 CSS가 소유한다.
export function applyMaterial(graph, api, node, tokens, mode, runtime) {
	let source = node.type === 'INSTANCE' ? node.mainComponent : node
	while(source?.type === 'INSTANCE') source=source.mainComponent
	const values = source && graph.getNode(source.id).componentPropertyValues
	const family = source?.parent?.name
	const kind = family === 'Material' ? values.Kind : family === 'Menu' ? values.Material
		: node.name.startsWith('material/') ? node.name.split('/')[1] : null
	if (!kind) return
	if (node.type === 'COMPONENT' && values.Theme) mode = values.Theme
	const colors = tokens.semantic[mode]
	const variables = new Map(api.getLocalVariables().map(v => [v.name, v.id]))
	const fill = name => {
		const { a, ...rgb } = hexToRgba(colors[name].$value)
		return { type: 'SOLID', color: { ...rgb, a: 1 }, opacity: a, visible: true, blendMode: 'NORMAL' }
	}
	const name = kind === 'solid' ? 'surface' : `material-${kind}`
	const fills = [fill(name)]
	if (kind === 'ground') {
		const base=hexToRgba(colors['material-ground'].$value)
		const composite=name=>{const c=hexToRgba(colors[name].$value);return {r:c.r*c.a+base.r*(1-c.a),g:c.g*c.a+base.g*(1-c.a),b:c.b*c.a+base.b*(1-c.a),a:1}}
		// core의 gradient stop 색 조회는 solid fill 바인딩과 인덱스를 공유한다.
		// 저장할 외관을 미리 합성한다. 토큰/모드 변경 후 fig:refresh로 다시 계산한다.
		fills.push({
		type: 'GRADIENT_LINEAR', color: { r: 0, g: 0, b: 0, a: 0 }, opacity: 1, visible: true, blendMode: 'NORMAL',
		gradientStops: [{ position: 0, color: composite('material-tint') }, { position: .55, color: composite('material-wash') }, { position: 1, color: base }],
		gradientTransform: { m00: -1, m01: 0, m02: 1, m10: -1, m11: 1, m12: 1 }
		})
	}
	const effects = graph.getNode(node.id).effects.filter(e => e.type !== 'BACKGROUND_BLUR')
	if (kind === 'veil') effects.push({ type: 'BACKGROUND_BLUR', radius: parseFloat(tokens.size['material-blur'].$value), visible: true, color: { r: 0, g: 0, b: 0, a: 0 }, offset: { x: 0, y: 0 }, spread: 0 })
	graph.updateNode(node.id, { fills, effects })
	if(kind==='ground') graph.updateNode(node.id,{boundVariables:Object.fromEntries(Object.entries(graph.getNode(node.id).boundVariables).filter(([field])=>!field.startsWith('fills/')))})
	else api.bindVariable(node.id, 'fills/0/color', variables.get(name))
	if (node.strokes.length) api.bindVariable(node.id, 'strokes/0/color', variables.get('material-edge'))
	if (runtime && node.type === 'INSTANCE') runtime.recordInstanceOverride(graph, node.id, ['fills', 'effects', 'boundVariables'])
}
