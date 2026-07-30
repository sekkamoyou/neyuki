<section class="section">
	<p class="eyebrow">Smoke</p>
	<h1>CSS 전용 경로 검증</h1>
	<p class="lede">
		이 페이지는 <strong>시스템이 낸 CSS 클래스와 토큰만</strong> 으로
		그려져 있다 — 문서 사이트의 자체 스타일(<code>app.scss</code>)을 하나도 쓰지 않는다. 아래가
		제대로 보이면 CSS 전용 소비자가 시스템 전체를 쓸 수 있다는 뜻이다.
	</p>
	<p class="note">
		시스템 층은 문서 사이트 전체가 <code>css/index.css</code> 로 가져온다. 즉 다른 페이지들도 같은
		경로를 지나간다. 이 페이지가 추가로 확인하는 것은 <em>자체 스타일 없이도</em> 성립하는가다.
	</p>
</section>

<div
	style="display: grid; gap: var(--space-8); padding: var(--space-8); background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius);"
>
	<!-- 여기서부터 .ny-* 와 토큰만 쓴다 -->

	<div style="display: grid; gap: var(--space-2);">
		<p class="ny-meta-label" style="color: var(--text-3)">tokens · type</p>
		<p class="ny-page-title">타입 스케일이 살아 있는가</p>
		<p class="ny-article-body" style="max-width: var(--measure); color: var(--text)">
			根雪는 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층이다. 이 문단은
			<code>.ny-article-body</code> 다. A CSS-only consumer must get the same result.
		</p>
		<p class="ny-caption" style="color: var(--text-2)">
			이 줄은 <code>.ny-caption</code> 이고 색은 <code>--text-2</code> 와 짝지었다.
		</p>
		<p class="ny-data-value">1,120 / 540</p>
	</div>

	<hr class="ny-divider" />

	<div style="display: flex; gap: var(--space-2-5); flex-wrap: wrap; align-items: center;">
		<button class="ny-button" type="button">주 행위</button>
		<button class="ny-button ny-button--secondary" type="button">보조</button>
		<button class="ny-button ny-button--danger" type="button">삭제</button>
		<button class="ny-button ny-button--sm" type="button">sm</button>
		<button class="ny-button" type="button" disabled>비활성</button>
		<a class="ny-link" href="/tokens/">링크</a>
	</div>

	<div style="display: flex; gap: var(--space-2-5); flex-wrap: wrap; align-items: center;">
		<button class="ny-chip" type="button" aria-pressed="true">
			켜짐 <span class="ny-chip__count">12</span>
		</button>
		<button class="ny-chip" type="button" aria-pressed="false">꺼짐</button>
		<span class="ny-badge"><span class="ny-badge__dot"></span>idle</span>
		<span class="ny-badge ny-badge--ok">ok</span>
		<span class="ny-badge ny-badge--warn">warn</span>
		<span class="ny-badge ny-badge--danger">error</span>
	</div>

	<div style="display: grid; gap: var(--space-3); max-width: 320px;">
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-text">입력</label>
			<input class="ny-input" id="smoke-text" type="text" placeholder="placeholder" />
			<p class="ny-field__hint">힌트 문안</p>
		</div>
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-bad">오류 상태</label>
			<input class="ny-input" id="smoke-bad" type="text" value="틀린 값" aria-invalid="true" />
			<p class="ny-field__error">형식이 올바르지 않다.</p>
		</div>
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-area">여러 줄</label>
			<textarea class="ny-textarea" id="smoke-area"></textarea>
		</div>
	</div>

	<hr class="ny-divider ny-divider--strong" />

	<div style="display: grid; gap: var(--space-2);">
		<p class="ny-meta-label" style="color: var(--text-3)">surfaces</p>
		<div style="display: flex; gap: var(--space-2); flex-wrap: wrap;">
			{#each ['--bg', '--surface', '--surface-2', '--surface-3', '--accent', '--ok', '--warn', '--danger'] as name (name)}
				<div
					style="width: var(--space-16); height: var(--space-12); background: var({name}); border: 1px solid var(--border-strong); border-radius: var(--radius-sm);"
					title={name}
				></div>
			{/each}
		</div>
	</div>

	<div style="display: grid; gap: var(--space-2);">
		<p class="ny-meta-label" style="color: var(--text-3)">motion</p>
		<p class="ny-caption" style="color: var(--text-2)">
			위 버튼과 칩에 hover · press 해 볼 것. 전환은 <code>--dur-fast</code> ·
			<code>--ease-out</code> 을 쓴다. 시스템 설정에서 동작 줄이기를 켜면 토큰 자체가
			<code>0ms</code> 가 되어 즉시 멈춘다.
		</p>
	</div>
</div>

<section class="section">
	<h2>무엇이 확인되었는가</h2>
	<ul class="list">
		<li><code>tokens.css</code> — 색 · 간격 · 모션 · 형태 토큰이 라이트/다크 양쪽에서 해석된다.</li>
		<li><code>reset.css</code> — 기본 요소가 정규화되고 초점 링이 살아 있다.</li>
		<li><code>type.css</code> — <code>.ny-*</code> 타입 클래스가 적용된다.</li>
		<li>
			<code>primitives.css</code> — 버튼 · 링크 · 필드 · 칩 · 배지 · 구분선의 상태가 전부 동작한다.
		</li>
		<li>SCSS 도구 없이 위 전부가 성립한다.</li>
	</ul>
</section>
