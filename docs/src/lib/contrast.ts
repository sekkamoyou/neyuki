// 토큰을 바꾸면 대비 표에도 반영되도록 tokens.json에서 값을 읽습니다.

import { semanticValue, type Mode } from './tokens'

import { controlStates, controlStep, controlSurfaces, over, parse, ratio, selectedPairs } from './contrast-math.mjs'

export type Pair = {
	fg: string
	bg: string
	/** 반투명한 bg 아래에 합성할 표면입니다. */
	base?: string
	/** 비텍스트 요소의 대비 기준은 3:1입니다. */
	nonText?: boolean
}

const fixedPairs: Pair[] = [
	{ fg: '--text', bg: '--bg' },
	{ fg: '--text', bg: '--surface' },
	{ fg: '--text-2', bg: '--bg' },
	{ fg: '--text-2', bg: '--surface' },
	{ fg: '--text-2', bg: '--surface-2' },
	{ fg: '--text-2', bg: '--surface-3' },
	{ fg: '--accent-hover', bg: '--surface' },
	{ fg: '--accent-text-press', bg: '--bg' },
	{ fg: '--accent-text-press', bg: '--surface' },
	{ fg: '--accent-text-press', bg: '--surface-2' },
	{ fg: '--accent-text-press', bg: '--surface-3' },
	{ fg: '--text-3', bg: '--bg' },
	{ fg: '--text-3', bg: '--surface' },
	{ fg: '--accent-text', bg: '--bg' },
	{ fg: '--accent-text', bg: '--surface' },
	{ fg: '--accent-text', bg: '--surface-2' },
	{ fg: '--accent-text', bg: '--surface-3' },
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
	{ fg: '--accent', bg: '--surface', nonText: true },
	{ fg: '--accent', bg: '--surface-2', nonText: true },
	{ fg: '--accent', bg: '--surface-3', nonText: true },
	{ fg: '--danger', bg: '--surface', nonText: true },
	{ fg: '--danger', bg: '--surface-2', nonText: true },
	{ fg: '--danger', bg: '--surface-3', nonText: true },
	{ fg: '--border-strong', bg: '--surface', nonText: true },
	{ fg: '--border-strong', bg: '--surface-2', nonText: true },
	{ fg: '--border-strong', bg: '--surface-3', nonText: true },
	{ fg: '--border', bg: '--surface', nonText: true }
]

export const pairs: Pair[] = [
	...fixedPairs,
	...selectedPairs,
	...controlSurfaces.flatMap(surface => ['--control-hover', '--control-press'].flatMap(bg =>
		['--text', '--text-2'].map(fg => ({ fg, bg, base: `--${surface}` }))))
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

const controls = (mode: Mode) => controlStates(name => parse(semanticValue(name, mode)), mode)
const light = controls('light'), dark = controls('dark')
export const controlStepRows = light.flatMap((row, i) => [
	{ label: `--${row.surface}: 기본 → hover`, limit: controlStep, light: row.baseToHover, dark: dark[i].baseToHover },
	{ label: `--${row.surface}: hover → press`, limit: controlStep, light: row.hoverToPress, dark: dark[i].hoverToPress }
])
