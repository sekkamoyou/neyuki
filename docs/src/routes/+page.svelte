<svelte:head><title>Neyuki — Overview</title></svelte:head>

<section class="hero">
	<p class="eyebrow">Overview</p>
	<h1>根雪처럼 오래 남는 인터페이스의 바닥.</h1>
	<p class="lede">neyuki는 프로젝트와 프레임워크에 독립적인 웹 디자인 시스템이다. 계절이 지나도 녹지 않는 根雪의 이미지처럼 색, 타입, 간격, 패턴을 얇게 쌓아 사이트별 표현을 받친다.</p>
</section>

<section class="section">
	<h2>원칙</h2>
	<div class="grid">
		<article class="card"><h3>Sass가 진실</h3><p>토큰은 <code>src</code>의 Sass custom properties와 mixin에서 온다. 문서는 이 소스를 dogfood한다.</p></article>
		<article class="card"><h3>의미 토큰 우선</h3><p>제품 UI는 <code>--canvas</code>, <code>--ink</code>, <code>--accent</code> 같은 공개 semantic token을 사용한다. 색상 scale은 필요할 때만 참조한다.</p></article>
		<article class="card"><h3>작은 표면</h3><p>공통으로 안정적인 기반만 시스템화한다. variants API나 atomic CSS는 목표가 아니다.</p></article>
	</div>
</section>

<section class="section">
	<h2>문서 구조</h2>
	<ul class="list">
		<li><strong>Tokens</strong>: live scale swatch, semantic mapping, light/dark toggle.</li>
		<li><strong>Type</strong>: Japanese/English specimens and mixin scale.</li>
		<li><strong>Conventions</strong>: naming, rem/grid hazard, accessibility defaults.</li>
		<li><strong>Patterns</strong>: reusable anatomy for content-heavy surfaces.</li>
	</ul>
</section>
