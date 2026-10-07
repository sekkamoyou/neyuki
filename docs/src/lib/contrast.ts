// 대비는 tokens.json 값에서 계산한다. 문서에 숫자를 적어 두지 않는다 —
// 토큰이 바뀌면 표가 따라 바뀌어야 한다.

import { semanticValue, type Mode } from './tokens'

type Rgba = { r: number; g: number; b: number; a: number }

function parse(hex: string): Rgba {
	const h = hex.replace('#', '')
	const at = (i: number) => Number.parseInt(h.slice(i, i + 2), 16)
	return { r: at(0), g: at(2), b: at(4), a: h.length === 8 ? at(6) / 255 : 1 }
}

/** 알파가 있는 면을 아래 표면 위에 합성한다. */
function over(fg: Rgba, bg: Rgba): Rgba {
	return {
		r: fg.r * fg.a + bg.r * (1 - fg.a),
		g: fg.g * fg.a + bg.g * (1 - fg.a),
		b: fg.b * fg.a + bg.b * (1 - fg.a),
		a: 1
	}
}

function luminance({ r, g, b }: Rgba): number {
	const channel = (c: number) => {
		const s = c / 255
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
	}
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function ratio(a: Rgba, b: Rgba): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
	return (hi + 0.05) / (lo + 0.05)
}

export type Pair = {
	fg: string
	bg: string
	/** bg 가 반투명할 때 그 아래에 놓이는 표면. */
	base?: string
	/** 글자가 아닌 짝은 3:1 기준으로 본다. */
	nonText?: boolean
}

export const pairs: Pair[] = [
	{ fg: '--text', bg: '--bg' },
	{ fg: '--text', bg: '--surface' },
	{ fg: '--text-2', bg: '--bg' },
	{ fg: '--text-2', bg: '--surface' },
	{ fg: '--text-2', bg: '--surface-2' },
	{ fg: '--text-2', bg: '--surface-3' },
	{ fg: '--text', bg: '--control-hover' },
	{ fg: '--text', bg: '--control-press' },
	{ fg: '--text-2', bg: '--control-hover' },
	{ fg: '--text-2', bg: '--control-press' },
	{ fg: '--accent-hover', bg: '--surface' },
	{ fg: '--accent-text-press', bg: '--surface' },
	{ fg: '--accent-text', bg: '--accent-soft-hover', base: '--surface' },
	{ fg: '--accent-text', bg: '--accent-soft-press', base: '--surface' },
	{ fg: '--text-3', bg: '--bg' },
	{ fg: '--text-3', bg: '--surface' },
	{ fg: '--accent-text', bg: '--bg' },
	{ fg: '--accent-text', bg: '--surface' },
	{ fg: '--accent-text', bg: '--accent-soft', base: '--surface' },
	{ fg: '--text-on-fill', bg: '--accent' },
	{ fg: '--text-on-fill', bg: '--accent-hover' },
	{ fg: '--text-on-fill', bg: '--accent-press' },
	{ fg: '--danger-on-fill', bg: '--danger' },
	{ fg: '--ok', bg: '--bg' },
	{ fg: '--warn', bg: '--bg' },
	{ fg: '--danger', bg: '--bg' },
	{ fg: '--ok', bg: '--ok-soft', base: '--surface' },
	{ fg: '--warn', bg: '--warn-soft', base: '--surface' },
	{ fg: '--danger', bg: '--danger-soft', base: '--surface' },
	{ fg: '--accent', bg: '--bg', nonText: true },
	{ fg: '--border-strong', bg: '--surface', nonText: true },
	{ fg: '--border-strong', bg: '--surface-2', nonText: true },
	{ fg: '--border-strong', bg: '--surface-3', nonText: true },
	{ fg: '--border', bg: '--surface', nonText: true }
]

export function measure(pair: Pair, mode: Mode): number {
	const get = (name: string) => parse(semanticValue(name.slice(2), mode))
	let bg = get(pair.bg)
	if (pair.base) bg = over(bg, get(pair.base))
	return ratio(over(get(pair.fg), bg), bg)
}

export function threshold(pair: Pair): number {
	return pair.nonText ? 3 : 4.5
}

export const rows = pairs.map((pair) => ({
	label: `${pair.fg} on ${pair.bg}${pair.base ? ` (over ${pair.base})` : ''}`,
	limit: threshold(pair),
	light: measure(pair, 'light'),
	dark: measure(pair, 'dark')
}))
