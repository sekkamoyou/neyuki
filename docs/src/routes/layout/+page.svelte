<script lang="ts">
	import { base } from '$app/paths'
	import { BookOpen, FileText, Info, Layers, Search } from '@lucide/svelte'
	import '$lib/layout-examples.css'
	import consumerCss from '$lib/layout-examples.css?raw'
</script>

<section class="section page-intro">
	<h1>Layout</h1>
	<p class="lede">탐색과 보조 영역을 조합하는 배치 예제입니다. 구획과 패널을 기본으로 배치하고, 필요에 따라 탐색 링크, 보조 영역, 넓은 도판을 추가할 수 있습니다. 요소 사이에는 간격 토큰을 적용하고 본문 너비는 <code>--measure</code>에 맞춥니다.</p>
	<p>블로그와 문서 도구 예제의 보조 영역은 각각 최대 264px와 200px입니다. 블로그 앱 바의 최소 높이는 넓은 화면에서 64px, 작은 화면에서 72px입니다.</p>
</section>

<div id="layout-fixture" class="ny-sections ny-sections--relaxed ny-layout-example">
	<section class="ny-section ny-section--relaxed" aria-labelledby="layout-blog-title">
		<h2 id="layout-blog-title" class="ny-section-title">블로그의 구획과 패널</h2>
		<div class="ny-sections" id="layout-blog-sections">
			<header id="layout-appbar" class="example-appbar example-surface" aria-label="선택형 앱 바 배치 예제">
				<a class="ny-button ny-button--transparent" href="{base}/layout/"><span class="ny-feed-title">기록 공간</span></a>
				<nav aria-label="앱 바 예제 탐색"><a class="ny-nav-link" href="{base}/layout/" aria-current="page">배치</a><a class="ny-nav-link" href="{base}/content/">문서</a></nav>
				<div class="ny-field__control example-search"><Search class="ny-icon ny-field__addon" aria-hidden="true" /><label class="ny-visually-hidden" for="layout-search">검색어 · 배치 예제</label><input class="ny-input" id="layout-search" type="search" placeholder="키워드 입력" /></div>
				<a id="layout-avatar" class="ny-button ny-button--icon" href="{base}/conventions/" aria-label="사용 지침"><span class="example-avatar" aria-hidden="true">N</span></a>
			</header>
			<div class="ny-split" id="layout-blog-split">
				<div class="ny-sections">
					<section id="layout-panel" class="ny-panel example-surface" aria-labelledby="layout-panel-title">
						<h3 id="layout-panel-title" class="ny-card-title">일반 패널</h3>
						<p class="ny-ui-body">안쪽 여백은 24px, 요소 사이는 16px입니다. 패널의 위쪽 구분선은 예제의 별도 스타일로 적용합니다.</p>
						<div class="ny-actions"><a class="ny-button" href="{base}/primitives/">기본 요소</a><a class="ny-button ny-button--outline" href="{base}/patterns/">동작 예제</a></div>
					</section>
					<section id="layout-panel-spacious" class="ny-panel ny-panel--spacious example-surface" aria-labelledby="layout-spacious-title">
						<h3 id="layout-spacious-title" class="ny-card-title">넓은 패널</h3>
						<p class="ny-ui-body">안쪽 여백은 32px, 요소 사이는 24px입니다. 글자를 확대하거나 화면이 좁아지면 내용에 맞춰 패널 높이가 늘어납니다.</p>
					</section>
				</div>
				<aside class="example-aside ny-panel example-surface" aria-label="블로그 예제 보조 영역">
					<h3 class="ny-card-title">탐색과 읽을거리</h3>
					<nav class="example-nav" aria-label="탐색 링크 상태 예제" id="layout-nav">
						<a id="layout-nav-current" class="ny-nav-link" href="{base}/layout/" aria-current="page"><Layers class="ny-icon" aria-hidden="true" /><span>배치와 탐색</span></a>
						<a id="layout-nav-next" class="ny-nav-link" href="{base}/content/"><BookOpen class="ny-icon" aria-hidden="true" /><span>긴 이름의 문서와 읽기 콘텐츠 살펴보기</span></a>
						<a id="layout-nav-disabled" class="ny-nav-link" role="link" aria-disabled="true"><Info class="ny-icon" aria-hidden="true" /><span>접근 권한이 없는 자료</span></a>
					</nav>
				</aside>
			</div>
		</div>
	</section>

	<section class="ny-section" aria-labelledby="layout-guide-title">
		<h2 id="layout-guide-title" class="ny-section-title">문서 도구의 본문과 확장 영역</h2>
		<div class="ny-split" id="layout-guide-split">
			<article class="ny-reading" id="layout-reading" aria-label="넓은 콘텐츠가 있는 읽기 예제">
				<div class="ny-prose" id="layout-reading-before"><h3>본문 읽기 폭</h3><p>본문은 최대 540px로 표시하고, 도판에는 콘텐츠 영역 전체를 사용할 수 있습니다.</p></div>
				<figure class="ny-reading__wide" id="layout-wide">
					<svg viewBox="0 0 480 112" style="width: 100%" role="img" aria-label="읽기 폭보다 넓게 놓인 설명용 도판">
						<rect width="480" height="112" rx="8" fill="var(--surface-2)" />
						<path d="M24 83H456M96 74V92M384 74V92" stroke="var(--border-strong)" fill="none" />
						<text class="figure-label" x="240" y="56" text-anchor="middle" fill="var(--text)">확장 영역 · 배치 표본</text>
					</svg>
					<figcaption>도판을 넓게 표시해도 캡션의 최대 너비는 본문과 같습니다.</figcaption>
				</figure>
				<div class="ny-prose" id="layout-reading-after"><h3>이어서 읽기</h3><p>DOM은 본문, 도판, 이어지는 본문, 보조 영역 순으로 구성합니다. 화면이 좁아져도 읽기와 키보드 이동 순서는 유지하며, 넓은 표와 코드는 해당 영역 안에서 스크롤할 수 있습니다.</p></div>
			</article>
			<aside class="example-guide-aside ny-panel example-surface" aria-label="문서 도구 예제 보조 영역"><h3 class="ny-card-title">문서 도구</h3><nav class="example-nav" aria-label="문서 도구 탐색"><a class="ny-nav-link" href="{base}/content/"><FileText class="ny-icon" aria-hidden="true" /><span>문서와 목록</span></a><a class="ny-nav-link" href="{base}/conventions/"><Info class="ny-icon" aria-hidden="true" /><span>사용 규칙</span></a></nav></aside>
		</div>
	</section>
</div>

<section class="section">
	<h2>배치 클래스 사용 규칙</h2>
	<ul class="list">
		<li><code>ny-sections</code>는 구획 사이를 32px로, <code>ny-section</code>은 제목과 내용 사이를 20px로 띄웁니다. <code>--relaxed</code> 변형에서는 각각 40px와 24px를 사용합니다.</li>
		<li><code>ny-panel</code>은 안쪽 여백 24px, 요소 간격 16px를 제공합니다. <code>--spacious</code> 변형에서는 각각 32px와 24px로 늘어납니다. 배경과 재질은 필요한 스타일을 별도로 적용합니다.</li>
		<li><code>ny-nav-link</code>는 <code>href</code>가 있는 링크에 적용하고, 현재 페이지는 <code>aria-current="page"</code>와 색·굵기·표시선으로 구분합니다. 최소 높이는 44px이며 한 줄 기준 높이는 행간 24px와 위아래 여백 24px를 더한 48px입니다. 비활성 상태는 <code>href</code>를 제거하고 <code>aria-disabled</code>로 표시합니다.</li>
		<li><code>ny-split</code>은 992px부터 두 열을 사용합니다. 그보다 좁으면 DOM 순서대로 쌓이고, 영역 사이 간격은 좁은 화면에서 24px, 두 열에서 32px입니다. 보조 영역 너비나 전환 지점을 바꿀 때는 실제 콘텐츠가 들어가는지 확인해 주세요.</li>
		<li><code>ny-reading</code>은 본문과 전체 너비를 쓰는 도판을 한 흐름에 배치합니다. <code>ny-reading__wide</code>는 직접 자식에 적용하고, 본문 구간에 <code>ny-prose</code>를 적용하면 소제목 크기가 유지됩니다.</li>
		<li>앱 바는 필요한 화면에 추가합니다. 예제의 64px와 72px는 최소 높이이며 줄바꿈, 글자 확대, 안전 영역에 따라 늘어납니다. 32px 아바타를 링크로 쓸 때는 최소 44px의 터치 영역을 확보합니다.</li>
	</ul>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
	<pre tabindex="0" role="region" aria-label="배치 클래스 사용 예시 HTML"><code>{`<div class="ny-sections">
  <section class="ny-section">
    <h2 class="ny-section-title">구획 제목</h2>
    <div class="ny-panel">콘텐츠</div>
  </section>
</div>
<div class="ny-split">
  <main>주 콘텐츠</main>
  <aside class="product-aside">보조 영역</aside>
</div>
<article class="ny-reading">
  <div class="ny-prose">본문</div>
  <figure class="ny-reading__wide">넓은 도판</figure>
  <div class="ny-prose">이어지는 본문</div>
</article>`}</code></pre>
	<h3>예제의 패널 외형, 너비, 앱 바 스타일</h3>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
	<pre id="layout-consumer-css" tabindex="0" role="region" aria-label="배치 예제의 프로젝트 CSS"><code>{consumerCss}</code></pre>
</section>

<style>
	.figure-label { font-size: 24px; }
	@media (min-width: 768px) { .figure-label { font-size: 16px; } }
</style>
