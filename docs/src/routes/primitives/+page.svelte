<script lang="ts">
	import { ChevronDown, Settings, Trash2, Search, X, Check } from '@lucide/svelte'
	import { onMount } from 'svelte'

	let archived = $state(false)
	let search = $state('')
	let memo = $state('')
	let fontScale = $state(100)
	let searchInput: HTMLInputElement
	let mixed: HTMLInputElement
	onMount(() => { mixed.indeterminate = true })
</script>

<section class="section">
	<p class="eyebrow">Primitives</p>
	<h1>프리미티브</h1>
	<p class="lede">
		프레임워크 무관한 CSS 클래스 레시피다. 색상·서체·형태·깊이·상태는 neyuki 토큰을 쓰고, 버튼의 강조 정도로 행위의 중요도를 구분한다. 모든 대화형
		프리미티브가 hover · press · focus-visible · disabled 를 정의한다.
	</p>
	<p class="note">
		아래는 실물이다. 탭으로 초점을 옮겨 focus-visible 상태를 확인할 수 있다. 문서 사이트의 내비게이션
		칩과 테마 토글도 이 프리미티브를 그대로 쓰고 있다.
	</p>
</section>

<section class="section">
	<h2>button</h2>
	<div class="demo">
		<button class="ny-button" type="button">저장</button>
		<button class="ny-button ny-button--secondary" type="button">취소</button>
		<button class="ny-button ny-button--danger" type="button">
			<Trash2 class="ny-icon" aria-hidden="true" />
			삭제
		</button>
		<button class="ny-button" type="button" disabled>비활성</button>
		<button class="ny-button ny-button--secondary" type="button" disabled>보조 비활성</button>
		<button class="ny-button ny-button--danger" type="button" disabled>삭제 비활성</button>
		<button class="ny-button ny-button--icon" type="button" disabled aria-label="설정 비활성">
			<Settings class="ny-icon ny-icon--lg" aria-hidden="true" />
		</button>
	</div>
	<div class="demo">
		<button class="ny-button ny-button--sm" type="button">밀집 · sm</button>
		<button class="ny-button ny-button--secondary ny-button--sm" type="button">sm 보조</button>
		<button class="ny-button ny-button--icon" type="button" aria-label="설정">
			<Settings class="ny-icon ny-icon--lg" aria-hidden="true" />
		</button>
		<button class="ny-button ny-button--icon ny-button--sm" type="button" aria-label="설정">
			<Settings class="ny-icon" aria-hidden="true" />
		</button>
	</div>
	<div class="demo">
		<button class="ny-button ny-button--outline" type="button">테두리 · 자세히</button>
		<button class="ny-button ny-button--subtle" type="button">약한 강조 · 더 보기</button>
		<button class="ny-button ny-button--transparent" type="button">투명 · 도움말</button>
		<button class="ny-button ny-button--outline" type="button" disabled>테두리 비활성</button>
		<button class="ny-button ny-button--subtle" type="button" disabled>약한 강조 비활성</button>
		<button class="ny-button ny-button--transparent" type="button" disabled>투명 비활성</button>
	</div>
	<p class="note">primary는 주 행위, secondary는 보조 확정, outline은 중립 보조 행위, subtle은 반복되는 작은 행위, transparent는 텍스트 중심 보조 행위다. icon은 기본적으로 배경 없이 표시한다. 스타일은 링크와 버튼의 의미를 바꾸지 않는다.</p>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>선택적 아이콘 + 라벨. <code>gap</code> 은 <code>--space-1-5</code>.</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover <code>--accent-hover</code> · press <code>--accent-press</code> · focus-visible 링 · disabled <code>--surface-2</code> + <code>--text-3</code>.
				비활성일 때 hover·press 가 발동하지 않는다.
			</dd>
		</div>
		<div>
			<dt>높이</dt>
			<dd>
				기본 <code>--tap</code>(44px). 시스템은 접근 가능한 타깃을 기본값으로 둔다.
				기본 라벨은 <code>ui-body</code>(15px, 600), <code>--sm</code>은 32px 높이와 <code>caption</code>(13.5px, 600)을 쓴다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				아이콘 단독 버튼에 <code>aria-label</code> 필수. 아이콘에는 <code>aria-hidden</code>.
				<code>[aria-disabled="true"]</code>도 같은 색을 쓴다. 실제 클릭·키보드 실행 차단은 제품이 처리한다. 네이티브 버튼에는 <code>disabled</code>를 우선 쓴다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>
				한 화면에 주 행위를 둘 이상 두지 않는다. <code>--sm</code> 을 주 터치 행위에 쓰지 않는다.
			</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>link</h2>
	<div class="demo demo--stack">
		<p class="ny-article-body">
			본문 안의 <a class="ny-link" href="/tokens/">토큰 문서</a> 로 가는 링크. 밑줄은 색만으로 링크를
			알리지 않기 위한 것이므로 지우지 않는다.
		</p>
		<p class="ny-ui-body">
			UI 안의 조용한 링크: <a class="ny-link ny-link--quiet" href="/conventions/">규약 보기</a>
		</p>
		<p><a id="demo-link-disabled" class="ny-link" role="link" aria-disabled="true">접근 권한이 없는 문서</a></p>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>
				<code>--accent-text</code> + 밑줄. 밑줄 색은 <code>currentColor</code> 에서 섞어 만들므로
				<code>--accent-text</code> 변경을 따라온다. 텍스트용 accent 매핑은 채움용 <code>--accent</code>와 독립적이므로 함께 지정한다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover 밑줄이 진해진다 · active <code>--accent-text-press</code> · focus-visible 링 ·
				<code>[aria-disabled]</code> 는 <code>--text-3</code> + 밑줄 제거.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>밑줄을 지우고 색만 남기지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>field</h2>
	<p class="note"><code>.ny-input</code>·<code>.ny-textarea</code>는 컨트롤 자체에 붙인다. <code>.ny-select</code>는 래퍼이며 내부 native select와 표시자 아이콘이 필요하다. 래퍼가 화살표를 그려 주지는 않는다.</p>
	<div class="demo demo--stack">
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-name">표시 이름</label>
			<input class="ny-input" id="demo-name" type="text" placeholder="입력하세요" aria-describedby="demo-name-hint" />
			<p class="ny-field__hint" id="demo-name-hint">피드에 보이는 이름이다.</p>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-key">API 키</label>
			<input
				class="ny-input ny-input--mono"
				id="demo-key"
				type="text"
				value="sk-0000-0000"
				aria-invalid="true"
				aria-describedby="demo-key-error"
			/>
			<p class="ny-field__error" id="demo-key-error">형식이 올바르지 않다.</p>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-mode">모드</label>
			<span class="ny-select">
				<select id="demo-mode">
					<option>자동</option>
					<option>라이트</option>
					<option>다크</option>
				</select>
				<ChevronDown class="ny-icon" aria-hidden="true" />
			</span>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-note">메모</label>
			<textarea class="ny-textarea" id="demo-note" placeholder="여러 줄" maxlength="120" bind:value={memo} aria-describedby="demo-note-count"></textarea>
			<p class="ny-field__hint" id="demo-note-count">{memo.length} / 120자</p>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-off">비활성</label>
			<input class="ny-input" id="demo-off" type="text" value="고정값" disabled />
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-mode-invalid">공개 범위 · 필수</label>
			<span class="ny-select"><select id="demo-mode-invalid" required aria-invalid="true" aria-describedby="demo-mode-error"><option value="">선택하세요</option><option>전체 공개</option><option>나만 보기</option></select><ChevronDown class="ny-icon" aria-hidden="true" /></span>
			<p class="ny-field__error" id="demo-mode-error">공개 범위를 선택해 주세요.</p>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-mode-disabled">조직에서 정한 모드</label>
			<span class="ny-select"><select id="demo-mode-disabled" disabled><option>자동</option></select><ChevronDown class="ny-icon" aria-hidden="true" /></span>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-note-invalid">변경 사유 · 필수</label>
			<textarea class="ny-textarea" id="demo-note-invalid" required aria-invalid="true" aria-describedby="demo-note-error"></textarea>
			<p class="ny-field__error" id="demo-note-error">변경 사유를 입력해 주세요.</p>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-note-disabled">닫힌 기록의 메모</label>
			<textarea class="ny-textarea" id="demo-note-disabled" disabled>검토를 마친 기록이다.</textarea>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-readonly">기록 ID · 읽기 전용</label>
			<input class="ny-input ny-input--mono" id="demo-readonly" value="record-001" readonly aria-describedby="demo-readonly-hint" />
			<p class="ny-field__hint" id="demo-readonly-hint">수정할 수 없지만 초점을 옮겨 복사할 수 있다.</p>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-native-range">글자 크기 · native range 복원 예시</label>
			<input id="demo-native-range" type="range" min="80" max="200" step="10" bind:value={fontScale} style="appearance: auto; min-height: var(--tap); width: 100%" aria-describedby="demo-native-range-hint" />
			<output for="demo-native-range">{fontScale}%</output>
			<p class="ny-field__hint" id="demo-native-range-hint">이 컨트롤에만 appearance: auto를 지정했다. 방향키·Home·End로 값을 바꿀 수 있다. 페이지의 글자 크기를 바꾸지는 않는다.</p>
		</div>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>
				<code>.ny-field</code>가 라벨·컨트롤·힌트를 묶는다. <code>.ny-input</code>·<code>.ny-textarea</code>는 컨트롤에 직접 붙이고 <code>.ny-select</code>는 native select를 감싸는 래퍼다. ny-field 없이 사용해도 select 래퍼와 라벨 연결은 유지한다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover 경계가 <code>--accent</code> 로 · focus-visible 경계 + 3px 번짐 ·
				<code>[aria-invalid="true"]</code> 는 <code>--danger</code> · disabled 는
				<code>--surface-2</code> + <code>not-allowed</code>.
			</dd>
		</div>
		<div>
			<dt>select</dt>
			<dd>
				시스템은 아이콘을 그리지 않는다. <code>.ny-select</code> 래퍼가 자리를 만들고 제품이 lucide
				<code>chevron-down</code> 을 넣는다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				<code>label</code> 의 <code>for</code> 를 반드시 잇는다. 힌트·오류 문안은 <code>aria-describedby</code>로 연결한다. 오류는 힌트를 대체하고 입력값을 보존한다. 검증은 blur 또는 제출 시 실행한다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>플레이스홀더를 라벨 대신 쓰지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>chip</h2>
	<div class="demo">
		<button class="ny-chip" type="button" aria-pressed="true">
			전체 <span class="ny-chip__count">128</span>
		</button>
		<button class="ny-chip" type="button" aria-pressed={archived} onclick={() => archived = !archived}>보관</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="true">sm 켜짐</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="false">sm 꺼짐</button>
		<button class="ny-chip" type="button" aria-pressed="false" disabled>비활성</button>
		<button class="ny-chip" type="button" aria-pressed="true" disabled>선택 · 비활성</button>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>라벨 + 선택적 카운터. 알약 모양(<code>--radius-pill</code>).</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				선택은 <code>aria-pressed="true"</code>(또는 링크일 때
				<code>aria-current="page"</code>) · 미선택도 불투명도 1이다. 선택 후 hover·press에서도 선택색을 유지한다.
				hover 경계 <code>--accent</code> · focus-visible 링 · 비활성만 <code>opacity .5</code>.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				선택 상태는 체크 모양과 <code>aria-pressed</code>로 함께 알린다. 카운터 색은
				<code>--text-2</code> 다(<code>--text-3</code> 은 <code>--surface-3</code> 위에서 4.24:1 로
				미달).
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>켜짐만 있고 꺼짐이 없는 목록에 <code>aria-pressed="false"</code> 를 쓰지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>badge</h2>
	<div class="demo">
		<span class="ny-badge"><span class="ny-badge__dot"></span>idle</span>
		<span class="ny-badge ny-badge--accent">beta</span>
		<span class="ny-badge ny-badge--ok"><span class="ny-badge__dot"></span>connected</span>
		<span class="ny-badge ny-badge--warn">retrying</span>
		<span class="ny-badge ny-badge--danger"><span class="ny-badge__dot"></span>error</span>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>선택적 점 + 글자. <code>caption</code>(13.5px sans, 600)과 <code>--radius-img</code>(4px)를 쓴다.</dd>
		</div>
		<div>
			<dt>용도</dt>
			<dd>상태·분류를 읽는 라벨이다. 칩은 선택 조작에 쓴다. 모노·대문자는 메타데이터에 남긴다.</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>대화형이 아니다 — <code>span</code> 이다. 점은 글자를 대신하지 않고 거든다.</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>점만 두고 글자를 빼지 않는다. 색만으로 상태를 알리는 것이 된다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>focus-ring</h2>
	<div class="demo">
		<span class="ny-focus-ring" tabindex="0" role="button"
			>시스템 밖 컨트롤 (탭으로 초점을 옮겨 볼 것)</span
		>
	</div>
	<dl class="dl">
		<div>
			<dt>용도</dt>
			<dd>
				시스템이 다루지 않는 대화형 요소에 링만 붙일 때. SCSS 소비자는
				<code>focus-ring</code> / <code>focus-ring-soft</code> 믹스인으로 같은 레시피를 쓴다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>초점 링을 지우고 대체하지 않는 것은 없다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>divider</h2>
	<div class="demo demo--stack" style="justify-items: stretch">
		<hr class="ny-divider" />
		<hr class="ny-divider ny-divider--strong" />
	</div>
	<div class="demo">
		<span>왼쪽</span>
		<div class="ny-divider ny-divider--vertical" aria-hidden="true"></div>
		<span>오른쪽</span>
	</div>
	<dl class="dl">
		<div>
			<dt>접근성</dt>
			<dd>
				의미 있는 구분이면 <code>hr</code>, 순수 장식이면 <code>div</code> 에
				<code>aria-hidden</code>.
			</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>경계</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th></th><th>시스템이 소유</th><th>제품이 소유</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>성격</td>
					<td>도메인 지식 없는 반복 사용 기본 UI</td>
					<td>도메인을 인코딩</td>
				</tr>
				<tr>
					<td>예</td>
					<td>button, field, chip, badge, focus</td>
					<td>장비 카드, 작업 항목, 연결 패널</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<a class="ny-link" href="/patterns/">Patterns</a>에서 dialog·폼·목록 동작을,
		<a class="ny-link" href="/navigation/">Navigation</a>에서 tabs·menu·sheet·tooltip·pagination을 확인한다.
	</p>
</section>

<section class="section" id="choice">
	<h2>checkbox · radio · switch</h2>
	<div class="demo demo--stack">
		<label class="ny-choice"><input class="ny-checkbox" type="checkbox" /> 업데이트 받기</label>
		<label class="ny-choice"><input class="ny-checkbox" type="checkbox" checked /> 선택됨</label>
		<label class="ny-choice"><input class="ny-checkbox" type="checkbox" bind:this={mixed} /> 일부 선택</label>
		<label class="ny-choice"><input class="ny-checkbox" type="checkbox" checked disabled /> 선택 비활성</label>
		<fieldset class="ny-stack">
			<legend class="ny-field__label">공개 범위</legend>
			<label class="ny-choice"><input class="ny-radio" type="radio" name="visibility" value="public" checked /> 전체 공개</label>
			<label class="ny-choice"><input class="ny-radio" type="radio" name="visibility" value="private" /> 나만 보기</label>
			<label class="ny-choice"><input class="ny-radio" type="radio" name="visibility" disabled /> 조직 공개 · 비활성</label>
		</fieldset>
		<label class="ny-choice"><input class="ny-switch" type="checkbox" role="switch" /> 자동 저장</label>
		<label class="ny-choice"><input class="ny-switch" type="checkbox" role="switch" checked disabled /> 자동 저장 · 비활성</label>
	</div>
	<p class="note">라벨 전체가 최소 44px 터치 대상이다. checkbox는 복수 선택, radio는 같은 name 안의 단일 선택, switch는 즉시 켜고 끄는 설정에 쓴다. 일부 선택은 DOM의 indeterminate 속성으로 지정한다. 그룹에는 fieldset·legend를 쓰고 오류는 aria-describedby로 연결한다.</p>
</section>

<section class="section" id="feedback">
	<h2>loading · alert · toast · empty</h2>
	<div class="demo">
		<button class="ny-button" aria-busy="true" aria-label="저장 중" disabled><span class="ny-button__label">저장</span><span class="ny-spinner" aria-hidden="true"></span></button>
		<span class="ny-spinner" aria-hidden="true"></span><span>불러오는 중…</span>
	</div>
	<div class="ny-stack">
		<div aria-hidden="true" class="ny-stack"><span class="ny-skeleton" style="width: 60%"></span><span class="ny-skeleton"></span><span class="ny-skeleton" style="width: 80%"></span></div>
		<div class="ny-alert"><div><strong>안내</strong><p>변경 내용은 저장한 뒤 적용된다.</p></div></div>
		<div class="ny-alert ny-alert--ok"><div><strong>저장 완료</strong><p>설정을 저장했다.</p></div></div>
		<div class="ny-alert ny-alert--warn"><div><strong>저장하지 않은 변경</strong><p>페이지를 떠나기 전에 변경 내용을 확인해 주세요.</p></div></div>
		<div class="ny-alert ny-alert--danger"><div><strong>저장하지 못했어요</strong><p>입력값을 유지하고 다시 시도할 수 있다.</p></div></div>
		<div class="ny-toast"><div>변경 내용을 저장했어요.</div><button type="button" class="ny-button ny-button--subtle">닫기</button></div>
		<div class="ny-empty"><h3>아직 항목이 없어요</h3><p>첫 항목을 추가하면 이곳에 표시된다.</p><button class="ny-button" type="button">항목 추가</button></div>
	</div>
	<p class="note">위 표본은 시각 상태를 비교한다. 실제 저장·닫기·재시도 동작은 <a class="ny-link" href="/patterns/">Patterns</a>에서 확인한다. 로딩 버튼은 기존 라벨을 유지해 폭이 바뀌지 않게 하고 disabled로 중복 실행을 차단한다. spinner·skeleton은 장식이며 설명 문구를 별도로 제공한다.</p>
	<p class="note">비동기 결과는 처음부터 존재하는 role="status" 영역에서 알린다. 즉시 확인해야 하는 오류에만 role="alert"를 쓴다. toast는 초점을 뺏지 않고 사용자가 닫을 때까지 유지한다. 필수 복구 안내는 toast 대신 화면 안에 남긴다. 감소 모션에서는 회전·깜빡임을 멈춘다.</p>
</section>

<section class="section">
 <h2>field addons · 긴 라벨</h2>
 <div class="ny-field">
  <label class="ny-field__label" for="addon-search">문서 검색</label>
  <div class="ny-field__control">
   <span class="ny-field__addon" aria-hidden="true"><Search class="ny-icon" /></span>
   <input class="ny-input" id="addon-search" type="search" bind:this={searchInput} bind:value={search} aria-describedby="addon-hint" />
   <button class="ny-button ny-button--icon" type="button" aria-label="검색어 지우기" disabled={!search} onclick={() => { search = ''; searchInput.focus() }}><X class="ny-icon" aria-hidden="true" /></button>
   <span class="ny-field__addon" aria-hidden="true"><Check class="ny-icon" /></span>
  </div>
  <p class="ny-field__hint" id="addon-hint">이름으로 검색한다. 앞뒤 아이콘은 장식이며 지우기 버튼에는 이름과 독립된 터치 영역이 있다.</p>
 </div>
 <div class="ny-actions" style="margin-top: var(--space-4); max-width: 240px">
  <button class="ny-button" type="button">아주 긴 작업 이름도 좁은 화면에서 여러 줄로 읽을 수 있다</button>
  <button class="ny-chip" type="button" aria-pressed="true">긴 필터 이름 LongUnbrokenFilterNameForNarrowScreens</button>
 </div>
</section>
