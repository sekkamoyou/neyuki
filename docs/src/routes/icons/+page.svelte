<script lang="ts">
	import PageToc from '$lib/PageToc.svelte'
	import Specimen from '$lib/Specimen.svelte'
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

	// 각 프로젝트에서 선택할 수 있는 공통 UI 아이콘 예시입니다.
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

	const sections = [
		['installation', '프로젝트에 아이콘 추가하기'],
		['sizes', '크기와 선 굵기'],
		['alignment', '정렬'],
		['common-icons', '공통 목록'],
		['accessibility', '접근성'],
		['license', '라이선스'],
	] as const
</script>

<section class="section page-intro">
	<h1>Icons</h1>
	<p class="lede">
		아이콘 세트와 크기, 정렬 규칙을 설명합니다. UI 아이콘에는 <a class="ny-link" href="https://lucide.dev">Lucide</a>(ISC)를 사용합니다.
		프로젝트에 맞는 프레임워크 패키지나 SVG를 가져올 수 있습니다. 브랜드 마크는
		<a class="ny-link" href="https://simpleicons.org">Simple Icons</a>(CC0)에서 선택합니다.
	</p>
	<p>공통 UI의 형태와 선 굵기를 유지할 수 있도록 같은 아이콘 세트에서 선택해 주세요.</p>
	<PageToc {sections} />
</section>

<section class="section" id="installation">
	<h2>프로젝트에 아이콘 추가하기</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="프로젝트에 아이콘 추가하기" tabindex="0">
		<table class="ny-table">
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
	<p>
		Svelte 프로젝트에는 <code>@lucide/svelte</code>를 설치합니다. 문서 사이트도 같은 패키지를 사용합니다.
		이 패키지는 <code>lucide-react</code>와 버전 체계를 공유합니다. 기존 이름인 <code>lucide-svelte</code>의 마지막 버전은 1.0.1입니다.
	</p>
</section>

<section class="section" id="sizes">
	<h2>크기와 선 굵기</h2>
	<p>
		<code>.ny-icon</code>은 아이콘 크기별로 선 굵기를 지정합니다. 작은 아이콘에서 선이 뭉치거나
		기본 아이콘이 글자보다 두드러져 보이지 않도록 크기에 따라 굵기를 조정합니다.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="크기와 선 굵기" tabindex="0">
		<table class="ny-table">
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
					<td>기본 크기 · 버튼과 라벨 옆</td>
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

<section class="section" id="alignment">
	<h2>정렬</h2>
	<Specimen classes=".ny-icon · .ny-icon--sm · .ny-icon--lg" layout="stack">
		<p class="ny-ui-body">
			텍스트 옆의 아이콘 <Info class="ny-icon" aria-hidden="true" />은 글자와 나란히 보이도록 기준선에서 위치를 조정합니다.
		</p>
		<div class="ny-actions">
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
	</Specimen>
	<p>
		리셋은 <code>svg</code>가 flex 컨테이너에서 줄어들지 않도록 <code>flex: none</code>을 지정하고,
		인라인 위치는 <code>vertical-align: -0.125em</code>으로 조정합니다. 선 굵기는 <code>.ny-icon</code>이 붙은 아이콘에만 적용합니다.
	</p>
</section>

<section class="section" id="common-icons">
	<h2>공통 목록</h2>
	<p>
		공통 UI에서 자주 사용하는 아이콘입니다. 프로젝트에 필요한 아이콘을 같은 세트에서 선택할 수 있습니다.
	</p>
	<ul class="icon-list specimen" aria-label="공통 아이콘">
		{#each core as item (item.name)}
			<li>
				<item.icon class="ny-icon ny-icon--lg" aria-hidden="true" />
				<code>{item.name}</code>
			</li>
		{/each}
	</ul>
</section>

<section class="section" id="accessibility">
	<h2>접근성</h2>
	<ul class="list">
		<li>
			아이콘만 있는 컨트롤에는 <code>aria-label</code>이나 <code>.ny-visually-hidden</code> 텍스트로 이름을 지정합니다.
		</li>
		<li>
			라벨 옆의 장식 아이콘에는 <code>aria-hidden="true"</code>를 지정해 스크린 리더가 같은 의미를 두 번 읽지 않도록 합니다.
		</li>
		<li>아이콘으로 상태를 표시할 때는 배지처럼 상태를 설명하는 글자를 함께 제공합니다.</li>
	</ul>
</section>

<section class="section" id="license">
	<h2>라이선스</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="라이선스" tabindex="0">
		<table class="ny-table">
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
