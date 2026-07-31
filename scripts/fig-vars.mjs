// tokens.json → OpenPencil 변수 매핑. 이 파일이 그 매핑의 유일한 원천이다.
//
// fig-push.mjs(내보내기)와 fig-pull.mjs(되돌리기) 양쪽이 이것을 쓴다.
// 매핑이 두 곳에 적히면 왕복이 어긋난다.
//
// 대상은 OpenPencil 0.13.x. 문서 형식은 .fig(네이티브, ZIP + Kiwi 바이너리)이고
// 변수 모델은 컬렉션 + 컬렉션별 모드다.
//
// 실측으로 확인한 제약 네 가지:
//   1. VARIABLE_ALIAS 값은 .fig 쓰기에서 null 로 소실된다. 그래서 Semantic 은
//      램프를 별칭으로 가리키지 않고 해석된 리터럴을 싣는다. 램프와의 관계는
//      SCSS 가 계속 소유한다.
//   2. FLOAT 는 float32 로 저장된다(1.78 → 1.7799999713897705). 읽을 때 반올림.
//   3. 변수 ID 는 저장/로드마다 바뀐다. 이름으로만 주소지정한다.
//   4. addMode 에 넘긴 modeId 도 재매핑된다. 모드는 이름으로 조회한다.

export const MODE_VALUE = 'Value'
export const MODE_LIGHT = 'Light'
export const MODE_DARK = 'Dark'

/** "16px" · "140ms" → 16 · 140 */
function num(value) {
	const parsed = Number.parseFloat(value)
	if (!Number.isFinite(parsed)) throw new Error(`수치로 읽을 수 없다: ${value}`)
	return parsed
}

/** "#rrggbb" · "#rrggbbaa" → { r, g, b, a } 0…1 */
export function hexToRgba(hex) {
	const h = hex.replace('#', '')
	const at = (i) => Number.parseInt(h.slice(i, i + 2), 16) / 255
	return { r: at(0), g: at(2), b: at(4), a: h.length === 8 ? at(6) : 1 }
}

/** { r, g, b, a } → "#rrggbb" · "#rrggbbaa". float32 노이즈를 반올림으로 흡수한다. */
export function rgbaToHex({ r, g, b, a = 1 }) {
	const ch = (x) => Math.round(x * 255).toString(16).padStart(2, '0')
	const alpha = Math.round(a * 255)
	return `#${ch(r)}${ch(g)}${ch(b)}${alpha === 255 ? '' : ch(a)}`
}

/** float32 왕복 노이즈를 걷어낸다. 정수에 가까우면 정수로. */
export function cleanNumber(value) {
	const rounded = Math.round(value * 1000) / 1000
	return Math.abs(rounded - Math.round(rounded)) < 1e-6 ? Math.round(rounded) : rounded
}

/**
 * 컬렉션 3개를 만든다.
 *
 * Primitives — 램프. 내부용이라 단일 모드다.
 * Semantic   — 제품이 쓰는 것. Light/Dark 두 모드.
 * Metrics    — 간격·형태·치수·모션·타입 수치. 단일 모드.
 *
 * 각 변수에 origin(어느 SCSS 맵의 어느 잎에서 왔는지)과 tier 를 붙인다.
 * tier A = 기계적으로 되돌린다. B = 사람 판단. C = 왕복 대상 아님.
 */
export function buildCollections(tokens) {
	const skipped = []

	const primitives = { name: 'Primitives', modes: [MODE_VALUE], variables: [] }
	const semantic = { name: 'Semantic', modes: [MODE_LIGHT, MODE_DARK], variables: [] }
	const metrics = { name: 'Metrics', modes: [MODE_VALUE], variables: [] }

	// ── Primitives ────────────────────────────────────────────
	for (const [ramp, stops] of Object.entries(tokens.scale)) {
		if (ramp.startsWith('$')) continue
		for (const [stop, token] of Object.entries(stops)) {
			if (stop.startsWith('$')) continue
			primitives.variables.push({
				name: `ny-${ramp}-${stop}`,
				type: 'COLOR',
				values: { [MODE_VALUE]: token.$value },
				origin: { tier: 'A', file: 'src/_tokens.scss', map: '$ramps', path: [ramp, stop] }
			})
		}
	}

	// ── Semantic ──────────────────────────────────────────────
	// 별칭이 파일에 남지 않으므로 리터럴을 싣는다. 값이 바뀌면 램프를 옮기려는
	// 것인지 매핑을 바꾸려는 것인지 의도가 갈리고 대비도 다시 재야 하므로 tier B.
	for (const [name, light] of Object.entries(tokens.semantic.light)) {
		if (name.startsWith('$')) continue
		const dark = tokens.semantic.dark[name]

		if (light.$type !== 'color') {
			skipped.push(`semantic.${name} — ${light.$type} 는 변수 종류가 아니다`)
			continue
		}

		semantic.variables.push({
			name,
			type: 'COLOR',
			values: { [MODE_LIGHT]: light.$value, [MODE_DARK]: dark.$value },
			origin: {
				tier: 'B',
				kind: 'semantic',
				alias: {
					[MODE_LIGHT]: light.$extensions?.neyuki?.alias ?? null,
					[MODE_DARK]: dark.$extensions?.neyuki?.alias ?? null
				}
			}
		})
	}

	// ── Metrics ───────────────────────────────────────────────
	const metric = (name, value, origin) => {
		metrics.variables.push({ name, type: 'FLOAT', values: { [MODE_VALUE]: value }, origin })
	}

	for (const [step, token] of Object.entries(tokens.space)) {
		if (step.startsWith('$')) continue
		metric(`space-${step}`, num(token.$value), {
			tier: 'A',
			file: 'src/_spacing.scss',
			map: '$scale',
			path: [step],
			unit: 'px'
		})
	}

	for (const [key, token] of Object.entries(tokens.radius)) {
		if (key.startsWith('$')) continue
		const name = key === 'default' ? 'radius' : `radius-${key}`
		metric(name, num(token.$value), {
			tier: 'A',
			file: 'src/_tokens.scss',
			map: '$invariant',
			path: [name],
			unit: 'px',
			quoted: true
		})
	}

	for (const [key, token] of Object.entries(tokens.size)) {
		if (key.startsWith('$')) continue
		const name = key === 'tap' ? 'tap' : key.replace(/^icon/, 'icon-size')
		metric(name, num(token.$value), {
			tier: 'A',
			file: 'src/_tokens.scss',
			map: '$invariant',
			path: [name],
			unit: 'px',
			quoted: true
		})
	}

	for (const [key, token] of Object.entries(tokens.layout)) {
		if (key.startsWith('$')) continue
		metric(key, num(token.$value), {
			tier: 'A',
			file: 'src/_tokens.scss',
			map: '$invariant',
			path: [key],
			unit: 'px',
			quoted: true
		})
	}

	for (const [key, token] of Object.entries(tokens.duration)) {
		if (key.startsWith('$')) continue
		metric(`dur-${key}`, num(token.$value), {
			tier: 'A',
			file: 'src/_motion.scss',
			map: '$durations',
			path: [key],
			unit: 'ms'
		})
	}

	// 타입 스케일 수치. letterSpacing 과 fontFamily 는 빼둔다 — 전자는 em 단위라
	// FLOAT 로 실으면 픽셀로 오해되고, 후자는 문자열이라 편집 대상이 아니다.
	for (const [name, token] of Object.entries(tokens.typography)) {
		if (name.startsWith('$')) continue
		const v = token.$value
		const responsive = token.$extensions?.neyuki?.responsive

		// clamp() 인 크기는 최대값만 실린다. 되돌리면 clamp 식을 덮어써
		// 반응형이 사라지므로 tier B.
		metric(`type-${name}-size`, num(v.fontSize), {
			tier: responsive ? 'B' : 'A',
			file: 'src/_type-scale.scss',
			map: '$scale',
			path: [name, 'size'],
			unit: 'px',
			responsive: responsive ?? null
		})

		// 행간은 퍼센트 정수로 싣는다. .fig 의 FLOAT 는 32비트라 무단위 배수를
		// 그대로 넣으면 1.78 이 1.7799999713897705 로 보인다. 178 은 정확히
		// 저장되고 디자인 도구의 관용(행간 = %)에도 맞는다.
		metric(`type-${name}-line-pct`, Math.round(v.lineHeight * 100), {
			tier: 'A',
			file: 'src/_type-scale.scss',
			map: '$scale',
			path: [name, 'line'],
			scale: 100
		})

		metric(`type-${name}-weight`, v.fontWeight, {
			tier: 'A',
			file: 'src/_type-scale.scss',
			map: '$scale',
			path: [name, 'weight']
		})

		if (responsive) skipped.push(`typography.${name} — clamp() 이므로 최대값만 실었다 (${responsive})`)
	}

	skipped.push('easing — cubic-bezier 는 변수 종류가 없다. SCSS 에서 직접 고친다')
	skipped.push('font · font-mono — 서체 스택은 문자열이고 제품이 theme.css 에서 덮는다')
	skipped.push('shadow-sm · shadow-md — 합성 그림자는 변수가 아니라 이펙트다')

	const collections = [primitives, semantic, metrics]

	const origins = new Map()
	for (const c of collections) {
		for (const v of c.variables) origins.set(v.name, { ...v.origin, collection: c.name })
	}

	return { collections, origins, skipped }
}
