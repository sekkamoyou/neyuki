<script lang="ts">
	import {
		Check,
		ChevronDown,
		Circle,
		Filter,
		Info,
		Link2,
		Radio,
		RefreshCw,
		Search,
		Settings,
		Trash2,
		TriangleAlert,
		X
	} from '@lucide/svelte'
	import { sizes } from '$lib/tokens'

	// 공통 UI에 사용하는 아이콘 예시. 프로젝트는 필요한 목록을 선택한다.
	const core = [
		{ name: 'search', icon: Search },
		{ name: 'filter', icon: Filter },
		{ name: 'settings', icon: Settings },
		{ name: 'chevron-down', icon: ChevronDown },
		{ name: 'check', icon: Check },
		{ name: 'x', icon: X },
		{ name: 'trash-2', icon: Trash2 },
		{ name: 'refresh-cw', icon: RefreshCw },
		{ name: 'info', icon: Info },
		{ name: 'triangle-alert', icon: TriangleAlert },
		{ name: 'link-2', icon: Link2 },
		{ name: 'radio', icon: Radio },
		{ name: 'circle', icon: Circle }
	]
</script>

<section class="section">
	<p class="eyebrow">Icons</p>
	<h1>아이콘</h1>
	<p class="lede">
		세트는 <a class="ny-link" href="https://lucide.dev">lucide</a>다 — ISC 라이선스.
		사용하는 프레임워크의 패키지 또는 SVG를 선택한다. 브랜드 마크는
		<a class="ny-link" href="https://simpleicons.org">simple-icons</a>(CC0)를 쓴다.
	</p>
	<p class="note"><strong>아이콘을 직접 그리지 않는다.</strong></p>
</section>

<section class="section">
	<h2>프레임워크별 소비</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>환경</th><th>소비 방식</th></tr>
			</thead>
			<tbody>
				<tr><td>React</td><td><code>lucide-react</code></td></tr>
				<tr><td>Svelte</td><td><code>@lucide/svelte</code></td></tr>
				<tr><td>일반 HTML</td><td>Lucide SVG + <code>.ny-icon</code></td></tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>lucide-svelte</code>(스코프 없는 옛 이름)는 1.0.1 에 멈춰 있다.
		<code>@lucide/svelte</code> 를 쓴다 — <code>lucide-react</code> 와 같은 버전열이다. 이 페이지가
		실제로 그 패키지를 쓰고 있다.
	</p>
</section>

<section class="section">
	<h2>크기와 선 굵기</h2>
	<p class="note">
		<code>.ny-icon</code>은 크기와 선 굵기의 공통 규칙을 제공한다.
		작은 크기에서 굵기를 올리는 것은 광학 보정이다 — 16px 에서 2 는 뭉치고, 20px 에서 2 는 무겁다.
	</p>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>클래스</th><th>크기</th><th>선 굵기</th><th>용도</th><th>실물</th></tr>
			</thead>
			<tbody>
				<tr>
					<td><code>.ny-icon--sm</code></td>
					<td class="num">{sizes.find((s) => s.name === 'icon-sm')?.value}</td>
					<td class="num">2</td>
					<td>배지 · 칩 안</td>
					<td><Settings class="ny-icon ny-icon--sm" aria-hidden="true" /></td>
				</tr>
				<tr>
					<td><code>.ny-icon</code></td>
					<td class="num">{sizes.find((s) => s.name === 'icon')?.value}</td>
					<td class="num">1.75</td>
					<td>기본. 버튼 · 라벨 옆</td>
					<td><Settings class="ny-icon" aria-hidden="true" /></td>
				</tr>
				<tr>
					<td><code>.ny-icon--lg</code></td>
					<td class="num">{sizes.find((s) => s.name === 'icon-lg')?.value}</td>
					<td class="num">1.5</td>
					<td>단독 아이콘 버튼</td>
					<td><Settings class="ny-icon ny-icon--lg" aria-hidden="true" /></td>
				</tr>
			</tbody>
		</table>
	</div>
</section>

<section class="section">
	<h2>정렬</h2>
	<div class="demo demo--stack">
		<p class="ny-ui-body">
			텍스트 옆의 아이콘 <Info class="ny-icon" aria-hidden="true" /> 은 기준선에 광학적으로 앉는다.
		</p>
		<div class="demo" style="border: 0; padding: 0; background: none">
			<span class="ny-badge ny-badge--ok">
				<Check class="ny-icon ny-icon--sm" aria-hidden="true" />
				ok
			</span>
			<button class="ny-chip" type="button" aria-pressed="true">
				<Filter class="ny-icon ny-icon--sm" aria-hidden="true" />
				필터
			</button>
			<button class="ny-button" type="button">
				<RefreshCw class="ny-icon" aria-hidden="true" />
				다시 시도
			</button>
			<button class="ny-button ny-button--icon" type="button" aria-label="닫기">
				<X class="ny-icon ny-icon--lg" aria-hidden="true" />
			</button>
		</div>
	</div>
	<p class="note">
		정렬 규칙은 리셋에 있다. 모든 <code>svg</code> 가 <code>flex: none</code>(줄어들지 않는다)과
		<code>vertical-align: -0.125em</code>(기준선에 광학적으로 앉는다)을 받는다. 선 굵기는
		<code>.ny-icon</code> 만 정하므로 삽화 SVG 를 덮지 않는다.
	</p>
</section>

<section class="section">
	<h2>공통 목록</h2>
	<p class="note">
		공통 UI에서 사용하는 아이콘 예시다. 각 프로젝트는 같은 아이콘 세트에서 필요한 목록을 선택한다.
	</p>
	<div class="swatch-grid">
		{#each core as item (item.name)}
			<div class="swatch" style="align-items: center; justify-items: center; text-align: center">
				<item.icon class="ny-icon ny-icon--lg" aria-hidden="true" />
				<dt style="font-size: 11px">{item.name}</dt>
			</div>
		{/each}
	</div>
</section>

<section class="section">
	<h2>접근성</h2>
	<ul class="list">
		<li>
			아이콘 단독 컨트롤에 접근 가능한 이름을 반드시 준다 — <code>aria-label</code> 또는
			<code>.ny-visually-hidden</code> 텍스트.
		</li>
		<li>
			라벨 옆의 장식 아이콘에는 <code>aria-hidden="true"</code>. 두 번 읽히지 않게 한다.
		</li>
		<li>아이콘만으로 상태를 알리지 않는다. 배지에는 글자가 함께 있다.</li>
	</ul>
</section>

<section class="section">
	<h2>라이선스</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>세트</th><th>라이선스</th><th>용도</th></tr>
			</thead>
			<tbody>
				<tr><td>lucide</td><td>ISC</td><td>UI 아이콘 전부</td></tr>
				<tr><td>simple-icons</td><td>CC0-1.0</td><td>브랜드 마크만</td></tr>
			</tbody>
		</table>
	</div>
</section>
