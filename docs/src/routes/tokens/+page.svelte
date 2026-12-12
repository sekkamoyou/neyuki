<script lang="ts">
	import PageTabs from '$lib/PageTabs.svelte'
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

	// 밝은 스와치에는 어두운 글자를 써서 대비를 확보합니다.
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

	// 그룹에 배정하지 않은 토큰도 표에 표시합니다.
	const grouped = new Set(groups.flatMap((g) => g.names.map((n) => n.slice(2))))
	const ungrouped = semanticNames.filter((n) => !grouped.has(n))

	const sections = [
		['contrast', '대비 실측값'],
		['semantic-colors', '시맨틱 색'],
		['ramps', '스케일 램프'],
		['semantic-mapping', '시맨틱 매핑'],
		['spacing', '간격'],
		['motion', '모션'],
		['shape', '형태·치수'],
		['elevation', '그림자']
	] as const
</script>

<section class="section page-intro">
	<h1>Tokens</h1>
	<p class="lede">
		디자인 토큰의 색, 간격, 치수와 상태별 대비를 확인할 수 있습니다. 헤더의 테마 전환 버튼으로 라이트와 다크를 비교할 수 있습니다.
	</p>
</section>

<PageTabs label="Tokens" {sections}>
{#snippet children(panel)}
<section {...panel('contrast')}>
	<h2>대비 실측값</h2>
	<p>
		<code>tokens.json</code>의 색상 값으로 대비를 계산합니다. 반투명한 색은 아래 표면과 합성한 뒤 측정합니다.
	</p>
	<ul class="list contrast-criteria">
		<li>본문 텍스트 <strong>4.5:1 이상</strong> (WCAG 2.x)</li>
		<li>비텍스트 요소 <strong>3:1 이상</strong> (WCAG 2.x)</li>
		<li>중립 컨트롤의 상태 간 구분 <strong>1.08:1 이상</strong> (neyuki 기준)</li>
	</ul>
	<p>선택한 탭과 현재 페이지의 글자색은 네 가지 바탕에 호버와 누름 상태를 합성해 검사합니다. 기준에 못 미치는 값에는 ‘미달’을 표시합니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="대비 실측값" tabindex="0">
		<table class="ny-table contrast-table">
			<colgroup><col style="width: 49.5%" /><col span="3" /></colgroup>
			<thead>
				<tr><th>짝</th><th>기준</th><th>라이트</th><th>다크</th></tr>
			</thead>
			<tbody>
				{#each [...rows, ...controlStepRows] as row (row.label)}
					<tr>
						<td>
							{#each row.label.split(/(--[a-z0-9-]+)/g) as part}
								{#if part.startsWith('--')}<code>{part}</code>{:else}{part}{/if}
							{/each}
						</td>
						<td class="num">{row.limit}</td>
						<td class="num" class:pass={row.light >= row.limit} class:fail={row.light < row.limit}>
							{row.light.toFixed(2)}
							{#if row.light < row.limit}<small>미달</small>{/if}
						</td>
						<td class="num" class:pass={row.dark >= row.limit} class:fail={row.dark < row.limit}>
							{row.dark.toFixed(2)}
							{#if row.dark < row.limit}<small>미달</small>{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p>
		<code>--border-strong</code>은 기본 표면에서 컨트롤 경계에 필요한 3:1 이상의 대비를 제공합니다.
		<code>--border</code>는 장식 구분선과 비활성 컨트롤에 사용합니다. 입력 필드에는 라벨을 붙이고 초점과 오류 상태도 표시해 주세요.
	</p>
</section>

<section {...panel('semantic-colors')}>
	<h2>시맨틱 색</h2>
	{#each groups as group (group.title)}
		<h3>{group.title}</h3>
		<ul class="swatch-strip" aria-label={group.title}>
			{#each group.names as name (name)}
				<li>
					<span class="swatch-color" class:swatch-edge={name === '--surface' || name === '--material-ground'} style="--swatch: var({name})" aria-hidden="true"></span>
					<code>{name}</code>
				</li>
			{/each}
		</ul>
	{/each}
	{#if ungrouped.length > 0}
		<section class="section" id="ungrouped">
			<h3>분류되지 않은 시맨틱 토큰</h3>
			<p><code>tokens.json</code>에 있는 {ungrouped.join(', ')} 토큰은 위 그룹에 아직 배정되지 않았습니다.</p>
		</section>
	{/if}
</section>

<section {...panel('ramps')}>
	<h2>스케일 램프</h2>
	<p>
		스케일 램프는 시맨틱 색을 정의하는 내부 팔레트입니다. 실제 제품에서 검증한 색을 기준점으로 두고
		그 사이 값을 보간합니다. 단계가 올라갈수록 상대 휘도가 낮아지며, 프로젝트 UI에서는 시맨틱 색을 참조합니다.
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

<section {...panel('semantic-mapping')}>
	<h2>시맨틱 매핑</h2>
	<p>시맨틱 색이 라이트와 다크 모드에서 참조하는 값입니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="시맨틱 매핑" tabindex="0">
		<table class="ny-table">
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
	<p>
		<code>#0086cc</code>(blue-500)를 배경으로 사용하면 흰색은 3.98:1, 검은색은 5.28:1, slate-925는 4.38:1, slate-950은 4.81:1의 대비를 보입니다.
		라이트 테마에서는 blue-600과 흰색을 조합해 4.94:1, 다크에서는 blue-400과 slate-950을 조합해 5.93:1을 확보합니다.
	</p>
</section>

<section {...panel('spacing')}>
	<h2>간격</h2>
	<p>간격은 4px 단위입니다. <code>--space-3</code>은 12px이며, <code>--space-1-5</code>처럼 반 단계도 제공합니다.</p>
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

<section {...panel('motion')}>
	<h2>모션</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="모션" tabindex="0">
		<table class="ny-table">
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
	<p>
		사용자가 동작 줄이기를 설정하면 <code>prefers-reduced-motion: reduce</code>에서 지속 시간 토큰을 <code>0ms</code>로 바꿉니다.
		토큰을 사용하지 않는 전환과 애니메이션에도 리셋의 줄이기 규칙이 적용됩니다.
	</p>
</section>

<section {...panel('shape')}>
	<h2>형태와 치수</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="형태와 치수" tabindex="0">
		<table class="ny-table">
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
	<p>
		<code>--gutter</code>는 <code>clamp()</code>를 사용하는 반응형 값이므로 고정값을 내보내는 <code>tokens.json</code>에서 제외됩니다.
		제외 이유는 빌드 로그에서 확인할 수 있습니다.
	</p>
</section>

<section {...panel('elevation')}>
	<h2>그림자</h2>
	<div class="elevation-stage">
		{#each [{ role: 'sm', label: '작은 표면' }, { role: 'md', label: '콘텐츠 표면' }, { role: 'popup', label: '메뉴·툴팁·토스트' }, { role: 'overlay', label: '시트' }, { role: 'modal', label: '대화상자' }] as level}
			<div class="elevation-sample" style="--sample-shadow: var(--shadow-{level.role})">
				<h3>{level.label}</h3>
				<p><code>--shadow-{level.role}</code></p>
			</div>
		{/each}
	</div>
	<p>경계가 뚜렷한 key 그림자와 넓게 퍼지는 ambient 그림자를 조합합니다. 라이트와 다크의 값을 따로 정의하며, <code>tokens.json.shadow.light/dark</code>의 합성 토큰을 디자인 파일의 효과에 적용합니다. 그림자는 Figma 변수로 가져오거나 내보내는 대상에서 제외합니다.</p>
</section>
{/snippet}
</PageTabs>

<style>
	.contrast-criteria { gap: var(--space-1); margin-block: var(--space-2) 0; }
	.contrast-criteria + p { margin-block-start: var(--space-3); }
</style>
