<script lang="ts">
	import { typography } from '$lib/tokens'

	// 각 스타일에 적용하는 한국어와 영어 표본입니다.
	const samples: Record<string, string> = {
		'display-lede': '겨울이 지나도 남는 눈 · Snow that stays through winter',
		'page-title': '프로젝트에 디자인 토큰 적용하기',
		'section-title': '대비 실측값 · Measured contrast',
		'feed-title': '스케일 램프를 직접 참조하지 않는 이유',
		'card-title': '토큰 재정의 규칙 (Token overrides)',
		'article-body':
			'긴 본문에는 읽기 폭을 설정해 시선이 다음 줄로 자연스럽게 이동하도록 돕습니다. 한국어와 영어를 함께 쓸 때는 긴 단어나 링크가 영역을 넘지 않는지 확인합니다. Check line breaks in mixed-language text.',
		'ui-body':
			'컨트롤과 UI 문구의 기본 크기입니다. 리셋에서 문서의 기본 글자 크기로도 사용합니다. Default size for controls.',
		caption: '보조 설명과 캡션에는 --text-2를 사용합니다. Notes and captions.',
		'meta-label': 'Updated 2026-07-30 · 12 items',
		'data-value': '1,120 / 540'
	}
</script>

<section class="section">
	<p class="eyebrow">Type</p>
	<h1>타입 스케일</h1>
	<p class="lede">
		제목, 본문, 캡션 등에 사용할 수 있는 10개 스타일을 제공합니다. <code>_type-scale.scss</code>의
		같은 맵에서 클래스(<code>.ny-article-body</code>)와 믹스인(<code>ny-text(article-body)</code>)을 생성합니다.
	</p>
	<p class="note">
		아래 수치는 <code>tokens.json</code>에서 읽으며, 각 표본에는 배포 CSS의 타입 클래스를 적용합니다.
	</p>
</section>

<section class="section">
	<h2>타입 스타일 표본</h2>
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
			<code>font-family</code>는 <code>var(--font)</code> 또는 <code>var(--font-mono)</code>를 참조합니다.
			프로젝트에서 서체를 바꿔도 타입 스케일의 크기와 간격은 유지됩니다.
		</li>
		<li>
			타입 스타일은 <code>word-break: keep-all</code>로 한국어를 어절 단위로 줄바꿈합니다.
			제목은 <code>text-wrap: balance</code>로 줄 길이를 맞추고, 긴 URL은 리셋의 <code>overflow-wrap</code>으로 줄바꿈합니다.
		</li>
		<li>
			같은 타입 스타일을 다양한 배경에서 사용할 수 있도록 텍스트 색은 별도로 지정합니다.
			기본 조합은 <code>caption</code>과 <code>--text-2</code>, <code>meta-label</code>과 <code>--text-3</code>입니다.
		</li>
		<li>
			리셋은 <code>ui-body</code> 믹스인을 참조해 <code>body</code>의 기본 글자 스타일을 지정합니다.
		</li>
		<li>영문 대문자 스타일은 <code>meta-label</code>에만 사용합니다.</li>
	</ul>
</section>

<section class="section">
	<h2>측정 표본 · 읽기 폭</h2>
	<p class="note">
		긴 본문은 <code>--measure</code>(540px)로 최대 너비를 지정하고 왼쪽에 정렬합니다. 아래 문단에 같은 규칙을 적용했습니다.
	</p>
	<p class="ny-article-body" style="max-width: var(--measure)">
		읽기 영역의 최대 너비를 지정하면 화면이 넓어져도 한 줄이 지나치게 길어지지 않습니다. 좁은 화면에서는 영역이
		가용 너비에 맞춰 줄어들고, 본문은 어절 단위로 줄바꿈합니다. The reading column narrows as the screen gets smaller.
	</p>
</section>
