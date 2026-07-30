<script lang="ts">
	import { typography } from '$lib/tokens'

	// 국문·영문 혼용 표본. 스케일마다 실제로 섞어 쓰는 문장을 둔다.
	const samples: Record<string, string> = {
		'display-lede': '겨울을 지나 남는 층 — The base that outlasts the season',
		'page-title': '토큰만 나누는 것이 아니라 시각 언어를 나눈다',
		'section-title': '대비 실측값 · Measured contrast',
		'feed-title': '스케일 램프를 직접 참조하지 않는 이유',
		'card-title': '오버라이드 계약 (Override contract)',
		'article-body':
			'根雪는 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층이다. 시스템이 소유하는 것은 오래 남는 바닥뿐이고, 제품마다 다른 표현은 각 제품에 둔다. A system owns only what outlasts a redesign.',
		'ui-body':
			'컨트롤과 UI 문안의 기본 크기. 리셋이 body 에 이 스케일을 건다. Default size for controls.',
		caption: '보조 설명과 캡션. 색은 --text-2 와 짝지어 쓴다. Notes and captions.',
		'meta-label': 'Updated 2026-07-30 · 12 items',
		'data-value': '1,120 / 540'
	}
</script>

<section class="section">
	<p class="eyebrow">Type</p>
	<h1>타입 스케일</h1>
	<p class="lede">
		10개 스타일. <code>_type-scale.scss</code> 의 맵 하나에서 클래스(<code>.ny-article-body</code>)와
		믹스인(<code>ny-text(article-body)</code>) 양쪽을 생성한다. 값이 두 곳에 적히지 않는다.
	</p>
	<p class="note">
		아래 표의 수치는 <code>tokens.json</code> 에서 읽고, 표본은 실제 클래스로 렌더한다. 표와 표본이
		어긋날 수 없다.
	</p>
</section>

<section class="section">
	<h2>스펙시멘</h2>
	{#each typography as style (style.name)}
		<div class="specimen">
			<p class="specimen-meta">
				<span>.ny-{style.name}</span>
				<span>{style.size}</span>
				<span>/ {style.lineHeight}</span>
				<span>{style.weight}</span>
				<span>{style.tracking}</span>
			</p>
			<p class="ny-{style.name}">{samples[style.name] ?? style.name}</p>
		</div>
	{/each}
</section>

<section class="section">
	<h2>규칙</h2>
	<ul class="list">
		<li>
			<code>font-family</code> 는 <code>var(--font)</code> / <code>var(--font-mono)</code> 를
			참조한다. 제품이 서체를 바꿔도 스케일은 그대로다.
		</li>
		<li>
			전부 <code>word-break: keep-all</code> — 국문을 어절 단위로 끊는다. 제목 계열은
			<code>text-wrap: balance</code> 까지. 긴 URL 은 리셋의 <code>overflow-wrap</code> 이 받는다.
		</li>
		<li>
			<strong>색은 타입 층에 넣지 않는다.</strong> 강조색 문맥 안에 놓였을 때 색을 덮어써서 깨지기
			때문이다. <code>caption</code> 은 <code>--text-2</code>,
			<code>meta-label</code> 은 <code>--text-3</code> 과 짝지어 쓴다.
		</li>
		<li>
			<code>body</code> 의 기본값은 <code>ui-body</code> 다. 리셋이 믹스인으로 참조하므로 값 중복이
			없다.
		</li>
		<li>대문자는 <code>meta-label</code> 에만.</li>
	</ul>
</section>

<section class="section">
	<h2>측정 표본 — 읽기 measure</h2>
	<p class="note">
		장문의 폭은 <code>--measure</code>(540px)로 제한한다. 아래 문단이 그 폭이다. 장문을 가운데
		정렬하지 않는다.
	</p>
	<p class="ny-article-body" style="max-width: var(--measure)">
		시스템이 규약을 문서에만 적어 두면 지켜지지 않는다. 그래서 <code>word-break</code> 와
		<code>text-wrap</code> 은 타입 스케일 안에 들어가 있고, 감소 모션은 토큰 자체가 0ms 가 되도록
		만들었다. 소비자가 기억해야 하는 것을 줄이는 것이 시스템이 하는 일이다. The less a consumer has
		to remember, the more the system is actually doing.
	</p>
</section>
