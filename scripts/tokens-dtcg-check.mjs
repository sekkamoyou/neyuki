import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { color, dimension, duration, convertValue, convertTokens } from './tokens-dtcg.mjs'

assert.deepEqual(color('#ff008080'), { colorSpace: 'srgb', components: [1, 0, 128 / 255], alpha: 128 / 255 })
assert.equal(color('#00000000').alpha, 0)
assert.equal(color('#FFFFFF').alpha, 1)
assert.deepEqual(dimension('-0.25rem'), { value: -0.25, unit: 'rem' })
assert.deepEqual(duration('0.14s'), { value: 0.14, unit: 's' })
for (const value of ['#abc', '#1234567', '#gg0000', 'red', null]) assert.throws(() => color(value))
for (const value of ['1em', '10%', '2vw', '1.2.3px', 'NaNpx', 0]) assert.throws(() => dimension(value))
for (const value of ['1px', '1min', '1..2s']) assert.throws(() => duration(value))
assert.throws(() => convertValue('unknown', 1))
assert.throws(() => convertTokens({ bad: { $type: 'color', $value: '#ffffff', child: {} } }))
assert.throws(() => convertTokens({ 'bad.name': {} }))
assert.throws(() => convertTokens({ bad: [] }))
assert.deepEqual(convertTokens({ $type: 'dimension', a: { $value: '2rem' } }).a.$value, { value: 2, unit: 'rem' })
assert.deepEqual(convertValue('typography', { fontSize: '2rem', letterSpacing: '-0.03em' }).letterSpacing, { value: -0.06, unit: 'rem' })
assert.deepEqual(convertValue('typography', { fontSize: '16px' }).letterSpacing, { value: 0, unit: 'px' })

const source = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8'))
const before = JSON.stringify(source)
const actual = JSON.parse(readFileSync(new URL('../tokens.dtcg.json', import.meta.url), 'utf8'))
assert.deepEqual(actual, convertTokens(source), 'DTCG 생성물을 갱신해야 한다')
assert.equal(JSON.stringify(source), before, '원본 토큰을 변경하면 안 된다')
let count = 0
function checkDimension(value, original) {
	assert.deepEqual(Object.keys(value).sort(), ['unit', 'value'])
	assert.ok(['px', 'rem'].includes(value.unit))
	assert.ok(Number.isFinite(value.value))
	if (original !== undefined) assert.equal(`${value.value}${value.unit}`, original)
}
function checkColor(value, original) {
	assert.equal(value.colorSpace, 'srgb')
	assert.equal(value.components.length, 3)
	for (const channel of [...value.components, value.alpha]) assert.ok(channel >= 0 && channel <= 1)
	const hex = [...value.components, ...(original.length === 9 ? [value.alpha] : [])].map(n => Math.round(n * 255).toString(16).padStart(2, '0')).join('')
	assert.equal(`#${hex}`, original.toLowerCase())
}
function walk(node, original) {
	assert.ok(node && typeof node === 'object' && !Array.isArray(node))
	if (!Object.hasOwn(node, '$value')) {
		assert.deepEqual(Object.keys(node).filter(k => !k.startsWith('$')), Object.keys(original).filter(k => !k.startsWith('$')))
		for (const [key, child] of Object.entries(original)) {
			if (!key.startsWith('$')) walk(node[key], child)
			else assert.deepEqual(node[key], child)
		}
		return
	}
	count++
	assert.ok(Object.keys(node).every(key => key.startsWith('$')))
	for (const [key, value] of Object.entries(original)) if (key !== '$value') assert.deepEqual(node[key], value)
	const value = node.$value
	const prior = original.$value
	switch (node.$type) {
		case 'color': checkColor(value, prior); break
		case 'dimension': checkDimension(value, prior); break
		case 'duration':
			assert.ok(['ms', 's'].includes(value.unit))
			assert.equal(`${value.value}${value.unit}`, prior)
			break
		case 'shadow':
			assert.equal(value.length, prior.length)
			value.forEach((layer, index) => {
				checkColor(layer.color, prior[index].color)
				for (const key of ['offsetX', 'offsetY', 'blur', 'spread']) checkDimension(layer[key], prior[index][key])
			})
			break
		case 'typography':
			assert.deepEqual(Object.keys(value).sort(), ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'])
			checkDimension(value.fontSize, prior.fontSize)
			checkDimension(value.letterSpacing)
			assert.deepEqual(value.fontFamily, prior.fontFamily)
			assert.equal(value.fontWeight, prior.fontWeight)
			assert.equal(value.lineHeight, prior.lineHeight)
			if (prior.letterSpacing?.endsWith('em') && !prior.letterSpacing.endsWith('rem')) {
				assert.ok(Math.abs(value.letterSpacing.value - Number.parseFloat(prior.letterSpacing) * value.fontSize.value) < 1e-12)
				assert.equal(value.letterSpacing.unit, value.fontSize.unit)
			} else checkDimension(value.letterSpacing, prior.letterSpacing ?? '0px')
			break
		default: assert.deepEqual(value, prior)
	}
}
walk(actual, source)
console.log(`DTCG 검사 통과: ${count}개 토큰, 값/메타데이터 보존 및 잘못된 입력 거부`)
