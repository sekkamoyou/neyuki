<script lang="ts">
	import {
		ramps,
		semanticNames,
		semanticValue,
		semanticAlias,
		spacing,
		radii,
		sizes,
		layout,
		durations,
		easings
	} from '$lib/tokens'
	import { controlStepRows, rows } from '$lib/contrast'

	// 스와치 라벨은 면 위에 얹히므로 밝은 정지점에서는 어두운 글자를 쓴다.
	function labelColor(hex: string): string {
		const h = hex.replace('#', '')
		const at = (i: number) => Number.parseInt(h.slice(i, i + 2), 16)
		const lin = (c: number) => {
			const s = c / 255
			return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
		}
		const l = 0.2126 * lin(at(0)) + 0.7152 * lin(at(2)) + 0.0722 * lin(at(4))
		return (l + 0.05) / 0.05 > 1.05 / (l + 0.05) ? '#000000' : '#ffffff'
	}

	const groups = [
		{ title: '표면', names: ['--bg', '--surface', '--surface-2', '--surface-3'] },
		{ title: '컨트롤 상태', names: ['--control-hover', '--control-press'] },
		{ title: '재질', names: ['--material-ground', '--material-tint', '--material-wash', '--material-layer', '--material-veil', '--material-edge'] },
		{ title: '경계', names: ['--border', '--border-strong'] },
		{ title: '텍스트', names: ['--text', '--text-2', '--text-3', '--text-on-fill'] },
		{
			title: '강조',
			names: [
				'--accent',
				'--accent-hover',
				'--accent-press',
				'--accent-text',
				'--accent-text-press',
				'--accent-soft',
				'--accent-soft-hover',
				'--accent-soft-press',
				'--accent-ring'
			]
		},
		{
			title: '상태',
			names: ['--ok', '--ok-soft', '--warn', '--warn-soft', '--danger', '--danger-on-fill', '--danger-soft']
		}
	]

	// 그룹에 넣지 못한 것이 생기면 조용히 빠지지 않게 드러낸다.
	const grouped = new Set(groups.flatMap((g) => g.names.map((n) => n.slice(2))))
	const ungrouped = semanticNames.filter((n) => !grouped.has(n))
</script>

<section class="section">
	<p class="eyebrow">Tokens</p>
	<h1>토큰</h1>
	<p class="lede">
		모든 값은 빌드 산출물 <code>tokens.json</code> 에서 읽어 렌더한다. 문서용 별도 원천은 없다.
		헤더의 테마 토글로 라이트/다크를 바꾸면 스와치가 실제 모드 매핑대로 따라간다.
	</p>
</section>



{#each groups as group (group.title)}
	<section class="section">
		<h2>{group.title}</h2>
		<div class="swatch-grid">
			{#each group.names as name (name)}
				<dl class="swatch">
					<div class="swatch-chip" style="--swatch: var({name})"></div>
					<dt>{name}</dt>
					<dd>light {semanticAlias(name.slice(2), 'light')}</dd>
					<dd>dark {semanticAlias(name.slice(2), 'dark')}</dd>
				</dl>
			{/each}
		</div>
	</section>
{/each}

{#if ungrouped.length > 0}
	<section class="section">
		<h2>분류되지 않은 시맨틱 토큰</h2>
		<p class="note">
			<code>tokens.json</code> 에는 있지만 위 그룹에 넣지 않은 것들이다: {ungrouped.join(', ')}
		</p>
	</section>
{/if}

<section class="section">
	<h2>스케일 램프</h2>
	<p class="note">
		내부용이다. 제품 UI 는 참조하지 않는다. 각 정지점은 실제 프로덕션에서 검증된 색을 그 자리에
		앉힌 것이고, 사이 값만 보간해 채웠다. 램프는 상대 휘도 기준 단조 감소한다.
	</p>
	{#each ramps as ramp (ramp.name)}
		<h3><code>--ny-{ramp.name}-*</code></h3>
		<div class="ramp">
			{#each ramp.stops as stop (stop.stop)}
				<div
					class="ramp-stop"
					style="--swatch: {stop.value}; --stop-label: {labelColor(stop.value)}"
				>
					<span>{stop.stop}</span>
				</div>
			{/each}
		</div>
	{/each}
</section>

<section class="section">
	<h2>시맨틱 매핑</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>시맨틱</th><th>라이트</th><th>다크</th></tr>
			</thead>
			<tbody>
				{#each semanticNames as name (name)}
					<tr>
						<td><code>--{name}</code></td>
						<td><code>{semanticAlias(name, 'light')}</code></td>
						<td><code>{semanticAlias(name, 'dark')}</code></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>#0086cc</code>(blue-500) 위 대비는 흰색 3.98:1, 순검정 5.28:1, slate-925 4.38:1, slate-950 4.81:1이다.
		라이트의 blue-600은 흰색 4.94:1, 다크의 blue-400은 slate-950 5.93:1을 확보한다.
	</p>
</section>

<section class="section">
	<h2>대비 실측값</h2>
	<p class="note">
		<code>tokens.json</code> 값에서 계산한 WCAG 2.x 대비다. 알파가 있는 면은 아래 표면에 합성한 뒤
		측정했다. 기준은 본문 텍스트 4.5:1, 비텍스트 3:1이다. 중립 상태 사이의 1.08:1은 디자인 시스템의 구분 기준이다.
	</p>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>짝</th><th>기준</th><th>라이트</th><th>다크</th></tr>
			</thead>
			<tbody>
				{#each [...rows, ...controlStepRows] as row (row.label)}
					<tr>
						<td><code>{row.label}</code></td>
						<td class="num">{row.limit}</td>
						<td class="num" class:pass={row.light >= row.limit} class:fail={row.light < row.limit}>
							{row.light.toFixed(2)}
						</td>
						<td class="num" class:pass={row.dark >= row.limit} class:fail={row.dark < row.limit}>
							{row.dark.toFixed(2)}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="note">
		컨트롤의 <code>--border-strong</code>은 기본 표면에서 3:1 이상이다.
		<code>--border</code>는 장식 구분선·비활성 컨트롤용 약한 경계다.
		입력에는 라벨과 초점·오류 표시를 함께 둔다.
	</p>
</section>

<section class="section">
	<h2>간격</h2>
	<p class="note">4px 기반. 단계 번호 × 4 = px 이므로 이름에서 값이 읽힌다.</p>
	<div class="ruler">
		{#each spacing as step (step.name)}
			<div class="ruler-row">
				<code>--space-{step.name}</code>
				<span class="num">{step.value}</span>
				<div class="ruler-bar" style="--bar: {step.value}"></div>
			</div>
		{/each}
	</div>
</section>

<section class="section">
	<h2>모션</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>토큰</th><th>값</th></tr>
			</thead>
			<tbody>
				{#each durations as d (d.name)}
					<tr><td><code>--dur-{d.name}</code></td><td class="num">{d.value}</td></tr>
				{/each}
				{#each easings as e (e.name)}
					<tr><td><code>--ease-{e.name}</code></td><td><code>{e.value}</code></td></tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>prefers-reduced-motion: reduce</code> 에서 duration 토큰 자체가 <code>0ms</code> 가 되고,
		토큰을 쓰지 않는 코드까지 덮는 안전망이 리셋에 있다. 소비자가 매번 쓰지 않는다.
	</p>
</section>

<section class="section">
	<h2>형태 · 치수</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>토큰</th><th>값</th></tr>
			</thead>
			<tbody>
				{#each radii as r (r.name)}
					<tr>
						<td><code>--radius{r.name === 'default' ? '' : `-${r.name}`}</code></td>
						<td class="num">{r.value}</td>
					</tr>
				{/each}
				{#each sizes as s (s.name)}
					<tr>
						<td><code>--{s.name === 'tap' ? 'tap' : s.name.replace('icon', 'icon-size')}</code></td>
						<td class="num">{s.value}</td>
					</tr>
				{/each}
				{#each layout as l (l.name)}
					<tr><td><code>--{l.name}</code></td><td class="num">{l.value}</td></tr>
				{/each}
				<tr>
					<td><code>--gutter</code></td>
					<td><code>clamp(--space-5, 3vw, --space-8)</code></td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>--gutter</code> 는 <code>clamp()</code> 라서 <code>tokens.json</code> 에 담기지 않는다.
		빌드가 건너뛴 이유를 로그로 알린다.
	</p>
</section>

<section class="section">
	<h2>표면과 깊이 · elevation</h2>
	<div class="demo">
		{#each [{ role: 'sm', label: '작은 표면' }, { role: 'md', label: '콘텐츠 표면' }, { role: 'popup', label: '메뉴 · 툴팁 · toast' }, { role: 'overlay', label: 'sheet' }, { role: 'modal', label: 'dialog' }] as level}
			<div class="card" style={`padding: var(--space-6); margin: var(--space-4); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-${level.role});`}>
				<h3>{level.label}</h3><p><code>--shadow-{level.role}</code></p>
			</div>
		{/each}
	</div>
	<p class="note">날카로운 key와 부드러운 ambient 두 그림자를 조합한다. 라이트·다크 값을 따로 정의하며 <code>tokens.json.shadow.light/dark</code>의 합성 토큰을 디자인 파일의 이펙트에 적용한다. 그림자는 Figma 변수로 왕복하지 않는다.</p>
</section>
