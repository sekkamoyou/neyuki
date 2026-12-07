<script lang="ts">
	import { base } from '$app/paths'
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
		빌드 도구나 프레임워크 없이 <strong>배포 CSS만 불러와</strong> 구성한 예제입니다.
		아래 iframe은 별도 문서에서 <code>css/index.css</code>만 불러오므로 배포 파일만 적용된 상태를 확인할 수 있습니다.
	</p>
	<p class="note">
		표본은 상위 문서와 같은 테마를 사용하고, 웹폰트를 불러오지 않아 대체 서체를 확인할 수 있습니다.
		체크박스, 입력란, 링크는 HTML 기본 동작을 유지합니다.
	</p>
</section>

<iframe id="smoke-frame" title="neyuki CSS 독립 표본" bind:this={frame} srcdoc={source} onload={loaded} style={`width: 100%; height: ${height}px; border: 0; display: block;`}></iframe>

<div hidden>
<div id="smoke-fixture" bind:this={fixture}
	style="display: grid; gap: var(--space-8); padding: var(--space-8); background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius);"
>
	<!-- 표본은 .ny-* 클래스와 토큰만 사용합니다. -->

	<div style="display: grid; gap: var(--space-2);">
		<p class="ny-meta-label" style="color: var(--text-3)">tokens · type</p>
		<p class="ny-page-title">타입 스케일 적용 예시</p>
		<p class="ny-article-body" style="max-width: var(--measure); color: var(--text)">
			이 문단에는 <code>.ny-article-body</code>를 적용했습니다. 배포 CSS만 불러온 문서에서도
			같은 타입 스타일을 사용할 수 있습니다. This paragraph uses the published CSS.
		</p>
		<p class="ny-caption" style="color: var(--text-2)">
			캡션에는 <code>.ny-caption</code>과 보조 텍스트 색 <code>--text-2</code>를 적용했습니다.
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
		<a class="ny-link" href="{base}/tokens/">링크</a>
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
			<p class="ny-field__hint">표시 이름은 프로필에 보여요.</p>
		</div>
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-bad">오류 상태</label>
			<input class="ny-input" id="smoke-bad" type="text" value="틀린 값" aria-invalid="true" aria-describedby="smoke-error" />
			<p class="ny-field__error" id="smoke-error">형식이 올바르지 않아요.</p>
		</div>
		<div class="ny-field">
			<label class="ny-field__label" for="smoke-area">여러 줄</label>
			<textarea class="ny-textarea" id="smoke-area"></textarea>
		</div>
	</div>

 <div class="ny-stack">
  <label class="ny-choice"><input class="ny-checkbox" type="checkbox" checked /> 알림 받기</label>
  <label class="ny-choice"><input class="ny-switch" type="checkbox" role="switch" checked /> 미리보기 켜기</label>
  <div class="ny-field"><label class="ny-field__label" for="smoke-addon">사이트</label><div class="ny-field__control"><span class="ny-field__addon" aria-hidden="true">https://</span><input class="ny-input" id="smoke-addon" aria-describedby="smoke-addon-hint" /></div><p class="ny-field__hint" id="smoke-addon-hint">https:// 뒤에 올 도메인을 입력해 주세요.</p></div>
  <nav class="ny-breadcrumb" aria-label="표본 위치"><ol><li><a href="{base}/">홈</a><span aria-hidden="true">/</span></li><li aria-current="page">표본</li></ol></nav>
  <details class="ny-disclosure"><summary>상세 정보</summary><p>JavaScript 없이도 설명을 열고 닫을 수 있어요.</p></details>
  <div class="ny-button-group" role="group" aria-label="표본 링크"><a class="ny-button ny-button--outline" href="{base}/content/">문서</a><a class="ny-button ny-button--outline" href="{base}/patterns/">패턴</a></div>
  <ul><li class="ny-list-row"><span>프로젝트 안내</span><span class="ny-badge">준비됨</span></li></ul>
  <div class="ny-alert"><div><strong>안내</strong><p>변경 내용을 저장하면 목록에 반영돼요.</p></div></div>
  <div class="ny-toast"><div>변경 내용을 저장했어요.</div></div>
  <div class="ny-empty"><h3>아직 항목이 없어요</h3><p>항목을 추가하면 여기에 표시돼요.</p></div>
  <article class="ny-prose"><h2>기록 안내</h2><p>작업을 마치면 <code>status</code> 값을 갱신합니다.</p><ul><li>기록을 확인한 뒤 보관합니다.</li></ul><blockquote><p>나중에 참고할 수 있도록 결정 이유를 함께 기록합니다.</p></blockquote><pre><code>status: complete</code></pre><!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard access to horizontal scrolling) -->
 <div class="ny-table-scroll" role="region" aria-label="표본 표" tabindex="0"><table class="ny-table"><caption>작업 결과</caption><thead><tr><th scope="col">항목</th><th scope="col">상태</th></tr></thead><tbody><tr><th scope="row">기록</th><td>완료</td></tr></tbody></table></div><figure><svg viewBox="0 0 240 60" role="img" aria-label="기록에서 보관으로"><text x="10" y="35" fill="var(--text)">기록 → 보관</text></svg><figcaption>완료한 기록은 보관 목록으로 옮깁니다.</figcaption></figure></article>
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
			버튼이나 칩에 포인터를 올리거나 눌러 보세요. 전환에는 <code>--dur-fast</code>와
			<code>--ease-out</code>을 사용합니다. 시스템 설정에서 동작 줄이기를 켜면 전환 시간이 <code>0ms</code>로 바뀝니다.
		</p>
	</div>
</div>

</div>

<section class="section">
	<h2>배포 CSS에서 확인할 항목</h2>
	<ul class="list">
		<li><code>tokens.css</code>의 색, 간격, 모션, 형태 토큰은 라이트와 다크 양쪽에 적용됩니다.</li>
		<li><code>reset.css</code>는 기본 요소의 스타일을 정리하고 초점 표시를 유지합니다.</li>
		<li><code>type.css</code>에는 <code>.ny-*</code> 타입 클래스가 포함됩니다.</li>
		<li>
			<code>primitives.css</code>는 버튼, 링크, 필드, 칩, 배지, 구분선의 스타일과 상태를 제공합니다.
		</li>
	</ul>
</section>
