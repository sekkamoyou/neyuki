/** @typedef {{ r: number, g: number, b: number, a: number }} Rgba */

/** @param {string} hex */
export function parse(hex) {
	const h = hex.slice(1)
	const at = (/** @type {number} */ i) => Number.parseInt(h.slice(i, i + 2), 16)
	return { r: at(0), g: at(2), b: at(4), a: h.length === 8 ? at(6) / 255 : 1 }
}

/** @param {Rgba} fg @param {Rgba} bg */
export function over(fg, bg) {
	return {
		r: fg.r * fg.a + bg.r * (1 - fg.a),
		g: fg.g * fg.a + bg.g * (1 - fg.a),
		b: fg.b * fg.a + bg.b * (1 - fg.a),
		a: 1
	}
}

/** @param {Rgba} color */
export function luminance({ r, g, b }) {
	const channel = (/** @type {number} */ c) => {
		const s = c / 255
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
	}
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** @param {Rgba} a @param {Rgba} b */
export function ratio(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
	return (hi + 0.05) / (lo + 0.05)
}

export const controlSurfaces = ['bg', 'surface', 'surface-2', 'surface-3']
export const controlStep = 1.08

// 선택된 탐색 링크와 페이지는 파란 틴트, 선택된 탭은 중립 틴트 위에 강조 글자를 유지합니다.
export const selectedPairs = controlSurfaces.flatMap(surface =>
	['accent-soft', 'accent-soft-hover', 'accent-soft-press', 'control-hover', 'control-press'].map(tint => ({
		fg: '--accent-text', bg: `--${tint}`, base: `--${surface}`
	}))
)

/** @param {(name: string) => Rgba} get @param {'light' | 'dark'} mode */
export function controlStates(get, mode) {
	return controlSurfaces.map(surface => {
		const base = get(surface)
		const hover = over(get('control-hover'), base)
		const press = over(get('control-press'), base)
		// 대비의 방향이 뒤집히면 값이 1 미만이 됩니다.
		const step = (/** @type {Rgba} */ from, /** @type {Rgba} */ to) => {
			const [a, b] = [luminance(from) + 0.05, luminance(to) + 0.05]
			return mode === 'light' ? a / b : b / a
		}
		return {
			surface,
			baseToHover: step(base, hover),
			hoverToPress: step(hover, press),
			textOnHover: ratio(get('text'), hover),
			textOnPress: ratio(get('text'), press),
			text2OnHover: ratio(get('text-2'), hover),
			text2OnPress: ratio(get('text-2'), press)
		}
	})
}
