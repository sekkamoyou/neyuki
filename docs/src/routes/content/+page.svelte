<script lang="ts">
	import { base } from '$app/paths'
	import Specimen from '$lib/Specimen.svelte'
</script>

<section class="section page-intro">
	<h1>Content</h1>
	<p class="lede">문서와 목록을 구성하는 예제입니다. 접이식 설명은 <code>details</code>를 사용해 브라우저의 열기·닫기와 키보드 동작을 유지합니다.</p>
</section>

<section class="section">
	<h2>문서 탐색과 목록</h2>
	<Specimen classes=".ny-breadcrumb · .ny-disclosure · .ny-button-group · .ny-list-row" layout="stretch">
		<nav class="ny-breadcrumb" aria-label="현재 위치"><ol><li><a href="{base}/">홈</a><span aria-hidden="true">/</span></li><li aria-current="page">Content</li></ol></nav>
		<details class="ny-disclosure"><summary>기록은 어디에 보관하나요?</summary><p>기록은 프로젝트별로 모아요. 완료한 항목은 보관 목록에서 찾을 수 있어요.</p><a class="ny-link" href="{base}/patterns/">보관 예제 보기</a></details>
		<div class="ny-button-group" role="group" aria-label="문서 이동"><a class="ny-button ny-button--outline" href="{base}/primitives/">기본 요소</a><a class="ny-button ny-button--outline" href="{base}/patterns/">화면 조합</a></div>
		<ul><li class="ny-list-row"><div><strong>프로젝트 안내</strong><p class="ny-field__hint">작업 전에 읽는 기본 규칙</p></div><a class="ny-link" href="{base}/conventions/">읽기</a></li></ul>
	</Specimen>
</section>

<section class="section">
 <h2>독립 읽기 콘텐츠</h2>
 <div class="specimen">
 <p class="specimen-meta"><code>.ny-prose · .ny-table</code></p>
 <article class="ny-prose content-example">
  <h2>작업 기록 작성법</h2>
  <p>다른 사람이 결정의 배경을 이해할 수 있도록 작업의 목적과 결과를 기록합니다. 기록을 관리하는 흐름은 <a class="ny-link" href="{base}/patterns/">화면 조합 예제</a>에서 확인할 수 있습니다.</p>
  <h3>기록할 내용</h3>
  <ul><li>해결하려는 문제</li><li>선택한 방법과 확인한 결과</li></ul>
  <h3>마무리 순서</h3>
  <ol><li>변경 내용을 확인합니다.</li><li>관련 문서의 링크를 추가합니다.</li></ol>
  <blockquote><p>모바일에서는 결과 목록 위에 필터 버튼을 배치합니다. 목록을 확인하면서 검색 조건을 바로 바꿀 수 있습니다.</p></blockquote>
  <p>완료 상태는 <code>status: complete</code>로 표시합니다.</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
  <pre tabindex="0" role="region" aria-label="작업 기록의 상태 예시"><code>title: 작업 기록
status: complete</code></pre>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard access to horizontal scrolling) -->
 <div class="ny-table-scroll" role="region" aria-label="보관 기준" tabindex="0"><table class="ny-table readable-table"><caption>기록 보관 기준</caption><thead><tr><th scope="col">상태</th><th scope="col">처리</th></tr></thead><tbody><tr><th scope="row">진행 중</th><td>목록에 유지</td></tr><tr><th scope="row">완료</th><td>결과 확인 후 보관</td></tr><tr><th scope="row">긴 식별자</th><td><code id="long-table-word">doc_20261206_design_tokens_dtcg_v202510_sha256_9f86d081884c7d65</code></td></tr></tbody></table></div>
  <p>이 표는 <code>overflow-wrap: normal</code>을 적용해 긴 식별자를 한 줄에 표시합니다. 표가 화면보다 넓으면 표 영역 안에서 가로로 스크롤할 수 있습니다.</p>
  <figure><svg viewBox="0 0 480 100" role="img" aria-label="작성, 확인, 보관 순서"><rect width="480" height="100" rx="8" fill="var(--surface-2)" /><text x="240" y="58" text-anchor="middle" fill="var(--text)" font-size="20">작성 → 확인 → 보관</text></svg><figcaption>작성한 기록은 내용을 확인한 뒤 보관합니다.</figcaption></figure>
 </article>
 </div>
</section>

<section class="section">
	<h2>패널 안의 안내문</h2>
	<Specimen classes=".ny-prose · .ny-prose--embedded" layout="stretch">
		<div class="ny-panel embedded-note">
			<article class="ny-prose ny-prose--embedded">
				<h2>기록 보관 안내</h2>
				<p>완료한 기록은 프로젝트별 보관함으로 옮깁니다.</p>
				<h3>함께 보관할 자료</h3>
				<p>결정 근거와 관련 문서의 링크를 기록에 남겨 주세요.</p>
			</article>
		</div>
	</Specimen>
	<p>카드나 패널에 본문을 넣을 때는 <code>.ny-prose--embedded</code>로 내부 제목 크기와 상단 여백을 줄일 수 있습니다.</p>
</section>

<style>
 .content-example { max-width: none; }
 .readable-table { overflow-wrap: normal; }
 .embedded-note { border: 1px solid var(--border); border-radius: var(--radius); }
</style>
