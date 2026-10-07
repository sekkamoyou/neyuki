// tokens.json 소비자 계약을 유지하면서 DTCG 2025.10 교환 파일을 별도로 만든다.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

export function color(value) {
	if (typeof value !== 'string' || !/^#(?:[\da-f]{6}|[\da-f]{8})$/i.test(value)) throw new Error(`잘못된 hex 색: ${value}`)
	const bytes = value.slice(1).match(/../g).map(part => Number.parseInt(part, 16) / 255)
	return { colorSpace: 'srgb', components: bytes.slice(0, 3), alpha: bytes[3] ?? 1 }
}

function quantity(value, units) {
	const match = typeof value === 'string' && value.match(/^(-?(?:\d+(?:\.\d+)?|\.\d+))([a-z]+)$/)
	if (!match || !units.includes(match[2]) || !Number.isFinite(Number(match[1]))) throw new Error(`지원하지 않는 단위 값: ${value}`)
	return { value: Number(match[1]), unit: match[2] }
}

export const dimension = value => quantity(value, ['px', 'rem'])
export const duration = value => quantity(value, ['ms', 's'])

export function convertValue(type, value) {
	switch (type) {
		case 'color': return color(value)
		case 'dimension': return dimension(value)
		case 'duration': return duration(value)
		case 'typography': {
			const fontSize = dimension(value.fontSize)
			const tracking = quantity(value.letterSpacing ?? '0px', ['px', 'rem', 'em'])
			const letterSpacing = tracking.unit === 'em'
				? { value: Number((tracking.value * fontSize.value).toPrecision(15)), unit: fontSize.unit }
				: tracking
			return { ...value, fontSize, letterSpacing }
		}
		case 'shadow': {
			const layer = item => ({ ...item, color: color(item.color), ...Object.fromEntries(['offsetX', 'offsetY', 'blur', 'spread'].map(key => [key, dimension(item[key])])) })
			return Array.isArray(value) ? value.map(layer) : layer(value)
		}
		case 'fontFamily':
		case 'cubicBezier':
		case 'number':
		case 'fontWeight': return structuredClone(value)
		default: throw new Error(`지원하지 않는 토큰 타입: ${type}`)
	}
}

export function convertTokens(source) {
	function walk(node, inheritedType) {
		if (!node || typeof node !== 'object' || Array.isArray(node)) throw new Error('토큰/그룹은 객체여야 한다')
		const type = node.$type ?? inheritedType
		if (Object.hasOwn(node, '$value')) {
			if (Object.keys(node).some(key => !key.startsWith('$'))) throw new Error('토큰은 자식 그룹을 가질 수 없다')
			return { ...structuredClone(node), $value: convertValue(type, node.$value) }
		}
		return Object.fromEntries(Object.entries(node).map(([key, value]) => {
			if (key.startsWith('$')) return [key, structuredClone(value)]
			if (/[{}.]/.test(key)) throw new Error(`잘못된 토큰/그룹 이름: ${key}`)
			return [key, walk(value, type)]
		}))
	}
	const result = walk(source)
	result.$extensions = { ...result.$extensions, 'org.neyuki.dtcg': { version: '2025.10', source: 'tokens.json' } }
	return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const source = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8'))
	writeFileSync(new URL('../tokens.dtcg.json', import.meta.url), `${JSON.stringify(convertTokens(source), null, '\t')}\n`)
	console.log('tokens.dtcg.json 생성: DTCG 2025.10')
}
