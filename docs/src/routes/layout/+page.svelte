<script lang="ts">
	import { BookOpen, FileText, Info, Layers, Search } from '@lucide/svelte'
	import '$lib/layout-examples.css'
	import consumerCss from '$lib/layout-examples.css?raw'
</script>

<section class="section">
	<p class="eyebrow">Layout</p>
	<h1>배치와 탐색 조합</h1>
	<p class="lede">구획·패널·탐색 링크·보조 영역·넓은 도판을 필요한 곳에 조합한다. 간격은 기존 space 토큰을 사용하고 읽기 폭은 measure를 따른다.</p>
	<p class="note">블로그와 문서 도구의 두 소비 예제다. 264px·200px 보조 영역 너비와 앱 바 64/72px 최소 높이는 이 예제의 제품 값이다. Fluent 기준안에서 검토한 후보이며 공식 Fluent 규격을 뜻하지 않는다. 검색 입력은 배치 관찰용이며 검색 결과를 만들지 않는다.</p>
</section>

<div id="layout-fixture" class="ny-sections ny-sections--relaxed ny-layout-example">
	<section class="ny-section ny-section--relaxed" aria-labelledby="layout-blog-title">
		<h2 id="layout-blog-title" class="ny-section-title">블로그 · 구획과 패널</h2>
		<div class="ny-sections" id="layout-blog-sections">
			<header id="layout-appbar" class="example-appbar example-surface" aria-label="선택형 앱 바 배치 예제">
				<a class="ny-button ny-button--transparent" href="/layout/"><span class="ny-feed-title">기록 공간</span></a>
				<nav aria-label="앱 바 예제 탐색"><a class="ny-nav-link" href="/layout/" aria-current="page">배치</a><a class="ny-nav-link" href="/content/">문서</a></nav>
				<div class="ny-field__control example-search"><Search class="ny-icon ny-field__addon" aria-hidden="true" /><label class="ny-visually-hidden" for="layout-search">검색어 · 배치 예제</label><input class="ny-input" id="layout-search" type="search" placeholder="키워드 입력" /></div>
				<a id="layout-avatar" class="ny-button ny-button--icon" href="/conventions/" aria-label="사용 지침"><span class="example-avatar" aria-hidden="true">N</span></a>
			</header>
			<div class="ny-split" id="layout-blog-split">
				<div class="ny-sections">
					<section id="layout-panel" class="ny-panel example-surface" aria-labelledby="layout-panel-title">
						<h3 id="layout-panel-title" class="ny-card-title">일반 패널</h3>
						<p class="ny-ui-body">안쪽 24px, 자식 간격 16px. 배경·테두리는 이 예제의 별도 외형 클래스가 제공한다.</p>
						<div class="ny-actions"><a class="ny-button" href="/primitives/">기본 요소</a><a class="ny-button ny-button--outline" href="/patterns/">동작 예제</a></div>
					</section>
					<section id="layout-panel-spacious" class="ny-panel ny-panel--spacious example-surface" aria-labelledby="layout-spacious-title">
						<h3 id="layout-spacious-title" class="ny-card-title">넓은 패널</h3>
						<p class="ny-ui-body">안쪽 32px, 자식 간격 24px. 큰 글자·좁은 화면에서도 내용에 맞춰 높이가 늘어난다.</p>
					</section>
				</div>
				<aside class="example-aside ny-panel example-surface" aria-label="블로그 예제 보조 영역">
					<h3 class="ny-card-title">탐색과 읽을거리</h3>
					<nav class="example-nav" aria-label="탐색 링크 상태 예제" id="layout-nav">
						<a id="layout-nav-current" class="ny-nav-link" href="/layout/" aria-current="page"><Layers class="ny-icon" aria-hidden="true" /><span>배치와 탐색</span></a>
						<a id="layout-nav-next" class="ny-nav-link" href="/content/"><BookOpen class="ny-icon" aria-hidden="true" /><span>긴 이름의 문서와 읽기 콘텐츠 살펴보기</span></a>
						<a id="layout-nav-disabled" class="ny-nav-link" role="link" aria-disabled="true"><Info class="ny-icon" aria-hidden="true" /><span>접근 권한이 없는 자료</span></a>
					</nav>
				</aside>
			</div>
		</div>
	</section>

	<section class="ny-section" aria-labelledby="layout-guide-title">
		<h2 id="layout-guide-title" class="ny-section-title">문서 도구 · 본문과 확장 영역</h2>
		<div class="ny-split" id="layout-guide-split">
			<article class="ny-reading" id="layout-reading" aria-label="넓은 콘텐츠가 있는 읽기 예제">
				<div class="ny-prose" id="layout-reading-before"><h3>본문 읽기 폭</h3><p>본문은 기본 measure 540px 안에 둔다. 이 문단과 아래 문단 사이에 놓인 도판만 확장 열을 사용한다. 아래 도형은 배치를 설명하는 표본이며 측정 결과가 아니다.</p></div>
				<figure class="ny-reading__wide" id="layout-wide">
					<svg viewBox="0 0 900 180" style="width: 100%" role="img" aria-label="읽기 폭보다 넓게 놓인 설명용 도판"><rect width="900" height="180" rx="8" fill="var(--surface-2)" /><path d="M30 140H870M270 30V150M630 30V150" stroke="var(--border-strong)" fill="none" /><text x="450" y="100" text-anchor="middle" fill="var(--text)" font-size="24">확장 영역 · 배치 표본</text></svg>
					<figcaption>설명은 다시 읽기 폭에 맞춘다. 도판의 표시 폭과 본문 읽기 폭은 별도다.</figcaption>
				</figure>
				<div class="ny-prose" id="layout-reading-after"><h3>이어서 읽기</h3><p>DOM 순서는 본문·도판·본문·보조 영역이다. 화면이 좁아져도 읽기와 키보드 순서를 시각 배치에 맞춰 뒤집지 않는다. 표·코드는 필요한 구간 안에서 스크롤한다.</p></div>
			</article>
			<aside class="example-guide-aside ny-panel example-surface" aria-label="문서 도구 예제 보조 영역"><h3 class="ny-card-title">문서 도구</h3><nav class="example-nav" aria-label="문서 도구 탐색"><a class="ny-nav-link" href="/content/"><FileText class="ny-icon" aria-hidden="true" /><span>문서와 목록</span></a><a class="ny-nav-link" href="/conventions/"><Info class="ny-icon" aria-hidden="true" /><span>사용 규칙</span></a></nav></aside>
		</div>
	</section>
</div>

<section class="section">
	<h2>사용 계약</h2>
	<ul class="list">
		<li>ny-sections는 구획 사이 32px, --relaxed는 40px이다. ny-section은 제목 블록과 내용 사이 20px, --relaxed는 24px이다.</li>
		<li>ny-panel은 배치만 제공한다. 외형·재질은 별도로 조합한다. 일반 24/16px, --spacious 32/24px는 안쪽 패딩/자식 간격이다.</li>
		<li>ny-nav-link는 실제 href 링크와 aria-current="page"를 사용한다. 최소 44px이며 기본 한 줄은 행간 24px + 상하 패딩 24px로 48px이다. 현재 위치는 색·굵기·표시선으로 구분한다. 비활성 링크는 href를 제거하고 aria-disabled를 지정한다.</li>
		<li>ny-split은 992px부터 두 열, 아래에서는 DOM 순서대로 쌓인다. 간격은 24/32px이며 보조 영역 너비는 제품이 지정한다. 제품의 분기 변경은 내용이 들어가는지 확인한 뒤 정한다.</li>
		<li>ny-reading은 읽기 열과 전체 폭을 분리한다. wide는 직접 자식으로 두고, 필요한 본문 구간에 ny-prose를 조합한다. 기존 ny-prose 소제목 크기는 유지한다.</li>
		<li>앱 바는 선택형 배치 후보다. 64/72px은 고정 높이가 아니며 줄바꿈·확대·안전 영역에 따라 늘어난다. 32px 아바타의 링크 영역은 최소 44px이다.</li>
	</ul>
	<pre class="card" style="overflow-x: auto"><code>{`<div class="ny-sections">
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
	<h3>소비 예제의 외형·너비·앱 바 CSS</h3>
	<pre id="layout-consumer-css" class="card" style="overflow-x: auto"><code>{consumerCss}</code></pre>
</section>
