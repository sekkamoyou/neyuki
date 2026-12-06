<section class="section">
 <p class="eyebrow">Content</p><h1>문서와 목록</h1>
 <p class="lede">native HTML에 얇은 레시피를 붙인다. disclosure의 열림과 키보드 동작은 브라우저가 처리한다.</p>
</section>
<section class="section ny-stack">
 <nav class="ny-breadcrumb" aria-label="현재 위치"><ol><li><a href="/">홈</a><span aria-hidden="true">/</span></li><li aria-current="page">문서와 목록</li></ol></nav>
 <details class="ny-disclosure"><summary>기록은 어디에 보관하나요?</summary><p>프로젝트별로 기록을 묶고 완료한 항목은 보관 목록으로 옮긴다.</p><a class="ny-link" href="/patterns/">보관 예제 보기</a></details>
 <div class="ny-button-group" role="group" aria-label="문서 이동"><a class="ny-button ny-button--outline" href="/primitives/">기본 요소</a><a class="ny-button ny-button--outline" href="/patterns/">화면 조합</a></div>
 <ul><li class="ny-list-row"><div><strong>프로젝트 안내</strong><p class="ny-field__hint">작업 전에 읽는 기본 규칙</p></div><a class="ny-link" href="/conventions/">읽기</a></li></ul>
</section>
<section class="section">
 <article class="ny-prose">
  <h2>작업 기록 작성법</h2>
  <p>다음 사람이 결정을 이해할 수 있도록 목적과 결과를 남긴다. <a class="ny-link" href="/patterns/">화면 조합 예제</a>에서 기록을 관리할 수 있다.</p>
  <h3>기록할 내용</h3>
  <ul><li>해결하려는 문제</li><li>선택한 방법과 확인한 결과</li></ul>
  <h3>마무리 순서</h3>
  <ol><li>변경 내용을 확인한다.</li><li>관련 문서의 링크를 추가한다.</li></ol>
  <blockquote><p>결정 이유는 결과만큼 오래 남는다.</p></blockquote>
  <p>간단한 상태는 <code>status: complete</code>로 표시한다.</p>
  <pre><code>title: 작업 기록
status: complete</code></pre>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard access to horizontal scrolling) -->
 <div class="ny-table-scroll" role="region" aria-label="보관 기준" tabindex="0"><table class="ny-table readable-table"><caption>기록 보관 기준</caption><thead><tr><th scope="col">상태</th><th scope="col">처리</th></tr></thead><tbody><tr><th scope="row">진행 중</th><td>목록에 유지</td></tr><tr><th scope="row">완료</th><td>결과 확인 후 보관</td></tr><tr><th scope="row">긴 식별자</th><td><code id="long-table-word">LongUnbrokenDocumentIdentifierThatShouldRemainReadableInAScrollingTable</code></td></tr></tbody></table></div>
  <p class="note">이 소비 예제의 표에는 overflow-wrap: normal을 지정해 본문의 anywhere 상속을 해제했다. 긴 식별자를 글자마다 쪼개지 않고 표 안에서 가로 스크롤한다. 표가 스크롤된다는 사실과 실제 단어의 가독성을 함께 검사한다.</p>
  <figure><svg viewBox="0 0 480 100" role="img" aria-label="작성, 확인, 보관 순서"><rect width="480" height="100" rx="8" fill="var(--surface-2)" /><text x="240" y="58" text-anchor="middle" fill="var(--text)" font-size="20">작성 → 확인 → 보관</text></svg><figcaption>기록은 확인을 마친 뒤 보관한다.</figcaption></figure>
 </article>
</section>

<style>
 .readable-table { overflow-wrap: normal; }
</style>
