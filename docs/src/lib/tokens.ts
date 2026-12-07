// 문서의 토큰 값은 빌드에서 생성한 tokens.json에서 읽습니다.

import tokens from '../../../tokens.json'

type ColorToken = {
	$type: 'color'
	$value: string
	$extensions?: { neyuki?: { alias?: string } }
}

type DimensionToken = { $type: 'dimension'; $value: string }

export type Mode = 'light' | 'dark'

const semantic = tokens.semantic as unknown as Record<Mode, Record<string, ColorToken>>
const scaleRamps = tokens.scale as unknown as Record<string, Record<string, ColorToken>>

/** 시맨틱 토큰 이름을 tokens.json에 정의된 순서로 제공합니다. */
export const semanticNames = Object.keys(semantic.light)

/** 스케일 램프에서 `$description` 같은 메타데이터 키를 제외합니다. */
export const ramps = Object.entries(scaleRamps)
	.filter(([, stops]) => typeof stops === 'object' && stops !== null && !Array.isArray(stops))
	.map(([name, stops]) => ({
		name,
		stops: Object.entries(stops)
			.filter(([, token]) => token?.$type === 'color')
			.map(([stop, token]) => ({ stop, value: token.$value }))
	}))
	.filter((ramp) => ramp.stops.length > 0)

export function semanticValue(name: string, mode: Mode): string {
	return semantic[mode][name].$value
}

export function semanticAlias(name: string, mode: Mode): string {
	const alias = semantic[mode][name].$extensions?.neyuki?.alias
	if (!alias) return semantic[mode][name].$value
	// {scale.slate.25} → --ny-slate-25
	return alias.replace(/^\{scale\.(\w+)\.(\w+)\}$/, '--ny-$1-$2')
}

function dimensionGroup(group: Record<string, unknown>): { name: string; value: string }[] {
	return Object.entries(group)
		.filter(([, token]) => (token as DimensionToken)?.$type === 'dimension')
		.map(([name, token]) => ({ name, value: (token as DimensionToken).$value }))
}

/** '0-5'처럼 키에 소수점이 드러나지 않는 값도 픽셀 기준으로 정렬합니다. */
export const spacing = dimensionGroup(tokens.space).sort(
	(a, b) => Number.parseFloat(a.value) - Number.parseFloat(b.value)
)

export const radii = dimensionGroup(tokens.radius)
export const sizes = dimensionGroup(tokens.size)
export const layout = dimensionGroup(tokens.layout)

export const durations = Object.entries(tokens.duration).map(([name, token]) => ({
	name,
	value: (token as { $value: string }).$value
}))

export const easings = Object.entries(tokens.easing).map(([name, token]) => ({
	name,
	value: `cubic-bezier(${(token as { $value: number[] }).$value.join(', ')})`
}))

export const typography = Object.entries(tokens.typography).map(([name, token]) => {
	const t = token as {
		$value: { fontSize: string; lineHeight: number; fontWeight: number; letterSpacing?: string }
		$extensions?: { neyuki?: { responsive?: string } }
	}
	return {
		name,
		size: t.$extensions?.neyuki?.responsive ?? t.$value.fontSize,
		lineHeight: t.$value.lineHeight,
		weight: t.$value.fontWeight,
		tracking: t.$value.letterSpacing ?? '—'
	}
})
