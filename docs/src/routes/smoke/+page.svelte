<script lang="ts">
	import { onMount } from 'svelte'
	import systemCssUrl from '../../../../css/index.css?url'
	let fixture: HTMLDivElement
	let frame: HTMLIFrameElement
	let source = $state('')
	let height = $state(640)
	let sizeObserver: ResizeObserver | undefined
	function syncTheme() {
		if (frame?.contentDocument) frame.contentDocument.documentElement.dataset.theme = document.documentElement.dataset.theme ?? 'light'
	}
	function loaded() {
		const node = frame.contentDocument?.querySelector<HTMLElement>('#smoke-fixture')
		if (!node) return
		syncTheme()
		sizeObserver?.disconnect()
		sizeObserver = new ResizeObserver(() => { height = Math.ceil(node.getBoundingClientRect().height) + 2 })
		sizeObserver.observe(node)
	}
	onMount(() => {
		source = `<!doctype html><html lang="ko"><head><meta name="viewport" content="width=device-width"><title>CSS 독립 표본</title><link rel="stylesheet" href="${systemCssUrl}${systemCssUrl.includes('?') ? '&' : '?'}direct"></head><body>${fixture.outerHTML}</body></html>`
		const observer = new MutationObserver(syncTheme)
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
		return () => { observer.disconnect(); sizeObserver?.disconnect() }
	})
</script>

<section class="section">
	<p class="eyebrow">Smoke</p>
	<h1>CSS 전용 경로 검증</h1>
	<p class="lede">
		빌드 도구나 프레임워크 없이 <strong>시스템이 낸 CSS 클래스와 토큰만</strong> 사용하는 예제다.
		아래 표본은 별도 iframe 문서에 <code>css/index.css</code>만 로드하므로
		문서 사이트의 자체 스타일(<code>app.scss</code>)이 들어가지 않는다.
	</p>
	<p class="note">
		테마는 상위 문서와 동기화한다. 표본에는 웹폰트도 별도로 로드하지 않아 시스템의 서체 폴백을 확인한다.
		표본 안의 체크박스·입력·링크는 네이티브 동작을 유지한다.
	</p>
</section>

<iframe id="smoke-frame" title="neyuki CSS 독립 표본" bind:this={frame} srcdoc={source} onload={loaded} style={`width: 100%; height: ${height}px; border: 0; display: block;`}></iframe>

<div hidden>
<div id="smoke-fixture" bind:this={fixture}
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
			<input class="ny-input" id="smoke-bad" type="text" value="틀린 값" aria-invalid="true" aria-describedby="smoke-error" />
			<p class="ny-field__error" id="smoke-error">형식이 올바르지 않다.</p>
		</div>
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-area">여러 줄</label>
			<textarea class="ny-textarea" id="smoke-area"></textarea>
		</div>
	</div>

 <div class="ny-stack">
  <label class="ny-choice"><input class="ny-checkbox" type="checkbox" checked /> 알림 받기</label>
  <label class="ny-choice"><input class="ny-switch" type="checkbox" role="switch" checked /> 미리보기 켜기</label>
  <div class="ny-field"><label class="ny-field__label" for="smoke-addon">사이트</label><div class="ny-field__control"><span class="ny-field__addon" aria-hidden="true">https://</span><input class="ny-input" id="smoke-addon" aria-describedby="smoke-addon-hint" /></div><p class="ny-field__hint" id="smoke-addon-hint">https 주소의 도메인을 입력한다.</p></div>
  <nav class="ny-breadcrumb" aria-label="표본 위치"><ol><li><a href="/">홈</a><span aria-hidden="true">/</span></li><li aria-current="page">표본</li></ol></nav>
  <details class="ny-disclosure"><summary>상세 정보</summary><p>JavaScript 없이 열고 닫는 설명이다.</p></details>
  <div class="ny-button-group" role="group" aria-label="표본 링크"><a class="ny-button ny-button--outline" href="/content/">문서</a><a class="ny-button ny-button--outline" href="/patterns/">패턴</a></div>
  <ul><li class="ny-list-row"><span>프로젝트 안내</span><span class="ny-badge">준비됨</span></li></ul>
  <div class="ny-alert"><div><strong>안내</strong><p>CSS만으로 읽을 수 있는 상태다.</p></div></div>
  <div class="ny-toast"><div>저장 완료</div></div>
  <div class="ny-empty"><h3>항목 없음</h3><p>새 항목이 여기에 표시된다.</p></div>
  <article class="ny-prose"><h2>기록 안내</h2><p>본문과 <code>inline code</code>.</p><ul><li>확인 후 보관한다.</li></ul><blockquote><p>결정 이유를 남긴다.</p></blockquote><pre><code>status: complete</code></pre><!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard access to horizontal scrolling) -->
 <div class="ny-table-scroll" role="region" aria-label="표본 표" tabindex="0"><table class="ny-table"><caption>작업 결과</caption><thead><tr><th scope="col">항목</th><th scope="col">상태</th></tr></thead><tbody><tr><th scope="row">기록</th><td>완료</td></tr></tbody></table></div><figure><svg viewBox="0 0 240 60" role="img" aria-label="기록에서 보관으로"><text x="10" y="35" fill="var(--text)">기록 → 보관</text></svg><figcaption>완료한 기록은 보관한다.</figcaption></figure></article>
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
