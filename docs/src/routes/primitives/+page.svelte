<script lang="ts">
	import Specimen from '$lib/Specimen.svelte'
	import PageToc from '$lib/PageToc.svelte'
	import { base } from '$app/paths'
	import { ChevronDown, Settings, Trash2, Search, X, Check } from '@lucide/svelte'
	import { onMount } from 'svelte'

	let archived = $state(false)
	let search = $state('')
	let memo = $state('')
	let fontScale = $state(100)
	let searchInput: HTMLInputElement
	let mixed: HTMLInputElement
	onMount(() => { mixed.indeterminate = true })

	const sections = [
		['button', 'button'],
		['link', 'link'],
		['field', 'field'],
		['chip', 'chip'],
		['badge', 'badge'],
		['focus-ring', 'focus-ring'],
		['divider', 'divider'],
		['responsibilities', '시스템과 프로젝트의 역할'],
		['choice', 'checkbox, radio, switch'],
		['feedback', 'loading, alert, toast, empty'],
		['field-addons', '필드 부가 요소와 긴 라벨'],
	] as const
</script>

<section class="section page-intro">
	<h1>Primitives</h1>
	<p class="lede">
		프리미티브는 버튼, 링크, 입력 필드처럼 여러 화면에서 쓰는 기본 요소입니다. 프레임워크에 관계없이 CSS 클래스로 적용할 수 있습니다.
		색상, 서체, 형태, 그림자와 상태 표시는 neyuki의 토큰을 사용합니다.
	</p>
	<p>
		아래 예제에서 Tab 키로 초점을 옮기거나 컨트롤 위에 포인터를 올려 상태를 확인할 수 있습니다.
		문서 사이트의 탐색과 테마 전환에도 같은 기본 요소를 사용합니다.
	</p>
	<PageToc {sections} />
</section>

<section class="section" id="button">
	<h2>button</h2>
	<Specimen classes=".ny-button · .ny-button--secondary · .ny-button--danger">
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
	</Specimen>
	<Specimen classes=".ny-button--sm · .ny-button--icon">
		<button class="ny-button ny-button--sm" type="button">적용</button>
		<button class="ny-button ny-button--secondary ny-button--sm" type="button">취소</button>
		<button class="ny-button ny-button--icon" type="button" aria-label="설정">
			<Settings class="ny-icon ny-icon--lg" aria-hidden="true" />
		</button>
		<button class="ny-button ny-button--icon ny-button--sm" type="button" aria-label="설정">
			<Settings class="ny-icon" aria-hidden="true" />
		</button>
	</Specimen>
	<Specimen classes=".ny-button--outline · .ny-button--subtle · .ny-button--transparent">
		<button class="ny-button ny-button--outline" type="button">자세히</button>
		<button class="ny-button ny-button--subtle" type="button">더 보기</button>
		<button class="ny-button ny-button--transparent" type="button">도움말</button>
		<button class="ny-button ny-button--transparent ny-button--icon" type="button" aria-label="설정">
			<Settings class="ny-icon" aria-hidden="true" />
		</button>
		<button class="ny-button ny-button--outline" type="button" disabled>내보내기</button>
		<button class="ny-button ny-button--subtle" type="button" disabled>다시 시도</button>
		<button class="ny-button ny-button--transparent" type="button" disabled>도움말</button>
	</Specimen>
	<p>화면에서 가장 중요한 작업에는 primary를, 보조 확인에는 secondary를 사용합니다. 일반 보조 작업은 outline, 반복되는 작은 작업은 subtle, 텍스트 중심 작업은 transparent가 적합합니다.</p>
	<p>icon은 기본적으로 배경 없이 표시합니다. 스타일과 관계없이 다른 위치로 이동할 때는 링크를, 현재 화면에서 작업을 실행할 때는 버튼을 사용합니다.</p>
	<dl class="dl">
		<div>
			<dt>구성</dt>
			<dd>버튼은 라벨로 작업을 알리며 필요할 때 아이콘을 추가할 수 있습니다. 아이콘과 라벨 사이는 <code>--space-1-5</code>만큼 띄웁니다.</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				기본 버튼은 포인터를 올렸을 때 <code>--accent-hover</code>, 눌렀을 때 <code>--accent-press</code>를 사용합니다.
				투명 버튼에 포인터를 올리면 라벨에 밑줄을 긋고, 아이콘 단독 버튼에는 배경색을 표시합니다.
				키보드 초점은 링으로 표시하며, 비활성 버튼은 <code>--surface-2</code> 배경과 <code>--text-3</code> 글자색을 유지합니다.
			</dd>
		</div>
		<div>
			<dt>높이</dt>
			<dd>
				기본 버튼은 최소 높이 <code>--tap</code>(44px)과 <code>ui-body</code>(15px, 600) 라벨을 사용합니다.
				<code>--sm</code>은 최소 높이 32px에 <code>caption</code>(13.5px, 600)을 적용합니다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				아이콘만 있는 버튼에는 <code>aria-label</code>로 이름을 지정하고 아이콘은 <code>aria-hidden</code>으로 숨깁니다.
				HTML 버튼에는 <code>disabled</code>를 우선 사용합니다. <code>aria-disabled="true"</code>를 적용하면 같은 비활성 색을 사용하며, 클릭과 키보드 실행은 프로젝트에서 직접 차단해야 합니다.
			</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd>
				한 화면에서 가장 중요한 작업 하나에만 주 버튼을 사용합니다. 터치로 실행하는 주 작업에는 기본 크기를 사용해 주세요.
			</dd>
		</div>
	</dl>
</section>

<section class="section" id="link">
	<h2>link</h2>
	<Specimen classes=".ny-link · .ny-link--quiet" layout="stack">
		<p class="ny-article-body">
			색상과 간격 값은 <a class="ny-link" href="{base}/tokens/">토큰 문서</a>에서 확인할 수 있어요.
		</p>
		<p class="ny-ui-body">
			UI 안의 조용한 링크: <a class="ny-link ny-link--quiet" href="{base}/conventions/">규약 보기</a>
		</p>
		<p><a id="demo-link-disabled" class="ny-link" role="link" aria-disabled="true">접근 권한이 없는 문서</a></p>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>구성</dt>
			<dd>
				링크는 <code>--accent-text</code>와 밑줄을 사용합니다. 밑줄은 <code>currentColor</code>에 따라 함께 바뀝니다.
				테마에서 강조색을 재정의할 때는 텍스트용 <code>--accent-text</code>와 채움용 <code>--accent</code>를 각각 지정합니다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				포인터를 올리면 밑줄이 진해지고, 누르면 <code>--accent-text-press</code>를 적용합니다.
				키보드 초점은 링으로 표시하고, <code>[aria-disabled]</code> 링크는 <code>--text-3</code>을 사용하며 밑줄을 제거합니다.
			</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd>본문에서는 색 외에도 링크를 알아볼 수 있도록 밑줄을 유지합니다.</dd>
		</div>
	</dl>
</section>

<section class="section" id="field">
	<h2>field</h2>
	<p><code>.ny-input</code>과 <code>.ny-textarea</code>는 입력 요소에 직접 적용합니다. 선택 필드는 <code>.ny-select</code> 래퍼 안에 HTML <code>select</code>와 펼침 아이콘을 함께 배치합니다.</p>
	<Specimen classes=".ny-field · .ny-input · .ny-select · .ny-textarea" layout="stack">
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-name">표시 이름</label>
			<input class="ny-input" id="demo-name" type="text" placeholder="이름 입력" aria-describedby="demo-name-hint" />
			<p class="ny-field__hint" id="demo-name-hint">피드에 표시할 이름을 입력해 주세요.</p>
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
			<p class="ny-field__error" id="demo-key-error">API 키 형식을 확인해 주세요.</p>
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
			<textarea class="ny-textarea" id="demo-note-disabled" disabled>검토를 마쳤어요.</textarea>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-readonly">기록 ID · 읽기 전용</label>
			<input class="ny-input ny-input--mono" id="demo-readonly" value="record-001" readonly aria-describedby="demo-readonly-hint" />
			<p class="ny-field__hint" id="demo-readonly-hint">기록 ID를 선택해서 복사할 수 있어요.</p>
		</div>
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-native-range">글자 크기</label>
			<input id="demo-native-range" type="range" min="80" max="200" step="10" bind:value={fontScale} style="appearance: auto; min-height: var(--tap); width: 100%" aria-describedby="demo-native-range-hint" />
			<output for="demo-native-range">{fontScale}%</output>
			<p class="ny-field__hint" id="demo-native-range-hint">방향키나 Home·End 키로 예제의 값을 바꿔 보세요.</p>
		</div>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>구성</dt>
			<dd>
				<code>.ny-field</code>는 라벨, 컨트롤, 도움말이나 오류 메시지를 묶습니다. <code>.ny-field</code> 없이 배치하는 경우에도 <code>select</code> 래퍼와 라벨 연결은 유지합니다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				포인터를 올리면 경계에 <code>--accent</code>를 적용하고, 초점은 경계와 3px 링으로 표시합니다.
				<code>aria-invalid="true"</code> 상태에서는 경계에 <code>--danger</code>를 사용합니다.
				비활성 상태는 <code>--surface-2</code> 배경과 <code>not-allowed</code> 커서로 표시합니다.
			</dd>
		</div>
		<div>
			<dt>select</dt>
			<dd>
				<code>.ny-select</code>는 아이콘 자리를 제공합니다. 펼침 표시는 각 프로젝트에서 Lucide의 <code>chevron-down</code>을 넣어 구성합니다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				<code>label</code>의 <code>for</code>를 컨트롤 ID에 연결합니다. 도움말과 오류 메시지는 <code>aria-describedby</code>로 연결해 주세요.
				초점이 필드를 벗어나거나 폼을 제출할 때 입력값을 검사할 수 있습니다. 오류가 있으면 입력값을 유지하고 도움말 자리에 오류 메시지를 표시합니다.
			</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd>값을 입력한 뒤에도 필드 이름을 확인할 수 있도록 라벨을 항상 표시합니다.</dd>
		</div>
	</dl>
</section>

<section class="section" id="chip">
	<h2>chip</h2>
	<Specimen classes=".ny-chip">
		<button class="ny-chip" type="button" aria-pressed="true">
			전체 <span class="ny-chip__count">128</span>
		</button>
		<button class="ny-chip" type="button" aria-pressed={archived} onclick={() => archived = !archived}>보관</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="true">진행 중</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="false">완료</button>
		<a class="ny-chip" href="{base}/primitives/" aria-current="page">기본 요소</a>
		<button class="ny-chip" type="button" aria-pressed="false" disabled>비활성</button>
		<button class="ny-chip" type="button" aria-pressed="true" disabled>선택 비활성</button>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>구성</dt>
			<dd>칩은 <code>--radius-pill</code>로 모서리를 둥글게 표시합니다. 라벨 옆에 항목 수를 추가할 수 있습니다.</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				버튼 칩의 선택 상태는 <code>aria-pressed="true"</code>, 링크 칩의 현재 위치는 <code>aria-current="page"</code>로 표시합니다.
				선택하면 체크 표시와 라벨, 항목 수를 한 묶음으로 가운데 정렬합니다. 체크 표시에는 <code>--icon-size-sm</code>(14px)을 적용하며, 선택 전후에 칩의 너비는 유지됩니다.
				선택한 칩은 포인터를 올리거나 눌러도 선택색을 유지합니다. 포인터를 올리면 경계에 <code>--accent</code>를 적용하고 키보드 초점에는 링을 표시합니다. 불투명도는 비활성일 때만 0.5를 적용합니다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				시각적으로는 체크 표시를 사용합니다. 항목 수에는 <code>--text-2</code>를 사용합니다.
				<code>--text-3</code>은 <code>--surface-3</code> 위에서 대비가 4.24:1이므로 본문 텍스트 기준에 미치지 못합니다.
			</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd><code>aria-pressed</code>는 사용자가 켜거나 끌 수 있는 버튼에만 사용합니다.</dd>
		</div>
	</dl>
</section>

<section class="section" id="badge">
	<h2>badge</h2>
	<Specimen classes=".ny-badge">
		<span class="ny-badge"><span class="ny-badge__dot"></span>idle</span>
		<span class="ny-badge ny-badge--accent">beta</span>
		<span class="ny-badge ny-badge--ok"><span class="ny-badge__dot"></span>connected</span>
		<span class="ny-badge ny-badge--warn">retrying</span>
		<span class="ny-badge ny-badge--danger"><span class="ny-badge__dot"></span>error</span>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>구성</dt>
			<dd>배지는 <code>caption</code>(13.5px, 600)과 <code>--radius-img</code>(4px)를 사용합니다. 라벨 앞에 상태를 보조하는 점을 추가할 수 있습니다.</dd>
		</div>
		<div>
			<dt>용도</dt>
			<dd>배지는 상태나 분류를 표시하고, 칩은 사용자가 선택할 수 있는 항목에 사용합니다. 고정폭 서체와 영문 대문자 스타일은 메타데이터에 사용합니다.</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>배지는 조작이 필요 없는 정보를 전달하므로 <code>span</code>으로 표시합니다. 점을 추가해도 상태 이름은 글자로 함께 표시합니다.</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd>색을 구분하기 어려운 사용자도 알 수 있도록 상태를 설명하는 이름을 사용합니다.</dd>
		</div>
	</dl>
</section>

<section class="section" id="focus-ring">
	<h2>focus-ring</h2>
	<Specimen classes=".ny-focus-ring">
		<span class="ny-focus-ring" tabindex="0" role="button"
			>Tab 키로 초점 확인</span
		>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>용도</dt>
			<dd>
				프로젝트에서 직접 만든 컨트롤에 초점 링을 추가할 때 사용합니다. SCSS에서는
				<code>focus-ring</code> 또는 <code>focus-ring-soft</code> 믹스인으로 같은 스타일을 적용할 수 있습니다.
			</dd>
		</div>
		<div>
			<dt>사용 규칙</dt>
			<dd>초점 링을 제거할 때는 키보드 초점이 어디에 있는지 알 수 있는 표시를 제공해 주세요.</dd>
		</div>
	</dl>
</section>

<section class="section" id="divider">
	<h2>divider</h2>
	<Specimen classes=".ny-divider · .ny-divider--strong" layout="stretch">
		<hr class="ny-divider" />
		<hr class="ny-divider ny-divider--strong" />
	</Specimen>
	<Specimen classes=".ny-divider--vertical">
		<span>왼쪽</span>
		<div class="ny-divider ny-divider--vertical" aria-hidden="true"></div>
		<span>오른쪽</span>
	</Specimen>
	<dl class="dl">
		<div>
			<dt>접근성</dt>
			<dd>
				내용이 바뀌는 위치에는 <code>hr</code>를 사용합니다. 장식용 구분선은 <code>div</code>로 만들고 <code>aria-hidden</code>을 지정합니다.
			</dd>
		</div>
	</dl>
</section>

<section class="section" id="responsibilities">
	<h2>시스템과 프로젝트의 역할</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="시스템과 프로젝트의 역할" tabindex="0">
		<table class="ny-table">
			<thead>
				<tr><th></th><th>neyuki에서 제공</th><th>프로젝트에서 구현</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>성격</td>
					<td>여러 화면에서 재사용하는 기본 UI</td>
					<td>제품에 필요한 화면과 동작</td>
				</tr>
				<tr>
					<td>예</td>
					<td>button, field, chip, badge, focus</td>
					<td>상품 카드, 활동 목록, 상세 패널</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p>
		대화상자, 폼, 목록의 동작은 <a class="ny-link" href="{base}/patterns/">Patterns</a>에서 확인할 수 있습니다.
		탭, 메뉴, 시트, 툴팁, 페이지 탐색은 <a class="ny-link" href="{base}/navigation/">Navigation</a>에서 다룹니다.
	</p>
</section>

<section class="section" id="choice">
	<h2>checkbox, radio, switch</h2>
	<Specimen classes=".ny-checkbox · .ny-radio · .ny-switch" layout="stack">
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
	</Specimen>
	<p>라벨 전체에 최소 44px의 터치 영역을 제공합니다. 여러 항목을 선택할 때는 체크박스, 같은 <code>name</code> 안에서 하나만 고를 때는 라디오, 설정을 즉시 켜거나 끌 때는 스위치를 사용합니다.</p>
	<p>일부 선택 상태는 DOM의 <code>indeterminate</code> 속성으로 지정합니다. 여러 항목을 묶을 때는 <code>fieldset</code>과 <code>legend</code>를 사용하고, 오류 메시지는 <code>aria-describedby</code>로 연결합니다.</p>
</section>

<section class="section" id="feedback">
	<h2>loading, alert, toast, empty</h2>
	<Specimen classes=".ny-button[aria-busy] · .ny-spinner">
		<button class="ny-button" aria-busy="true" aria-label="저장 중" disabled><span class="ny-button__label">저장</span><span class="ny-spinner" aria-hidden="true"></span></button>
		<span class="ny-spinner" aria-hidden="true"></span><span>불러오는 중…</span>
	</Specimen>
	<Specimen classes=".ny-skeleton · .ny-alert · .ny-toast · .ny-empty" layout="stretch">
		<div aria-hidden="true" class="ny-stack"><span class="ny-skeleton" style="width: 60%"></span><span class="ny-skeleton"></span><span class="ny-skeleton" style="width: 80%"></span></div>
		<div class="ny-alert"><div><strong>안내</strong><p>변경 내용을 저장하면 적용돼요.</p></div></div>
		<div class="ny-alert ny-alert--ok"><div><strong>저장 완료</strong><p>설정을 저장했어요.</p></div></div>
		<div class="ny-alert ny-alert--warn"><div><strong>저장하지 않은 변경</strong><p>페이지를 떠나기 전에 변경 내용을 확인해 주세요.</p></div></div>
		<div class="ny-alert ny-alert--danger"><div><strong>저장하지 못했어요</strong><p>입력값은 그대로 남아 있어요. 다시 저장해 주세요.</p></div></div>
		<div class="ny-toast"><div>변경 내용을 저장했어요.</div><button type="button" class="ny-button ny-button--subtle">닫기</button></div>
		<div class="ny-empty"><h3>아직 항목이 없어요</h3><p>첫 항목을 추가해 보세요.</p><button class="ny-button" type="button">항목 추가</button></div>
	</Specimen>
	<p>위 예제는 상태별 외형을 보여 줍니다. 저장, 닫기, 다시 시도는 <a class="ny-link" href="{base}/patterns/">Patterns</a>에서 직접 확인할 수 있습니다.</p>
	<ul class="list">
		<li>처리 중인 버튼은 기존 라벨을 표시해 너비를 유지하고, <code>disabled</code>로 중복 실행을 막습니다. 스피너와 스켈레톤에는 별도의 상태 문구를 제공하며, 동작 줄이기 설정에서는 회전과 깜빡임을 멈춥니다.</li>
		<li>비동기 작업의 결과는 처음부터 렌더링된 <code>role="status"</code> 영역에서 알립니다. 즉시 확인해야 하는 오류에만 <code>role="alert"</code>를 사용합니다.</li>
		<li>토스트가 열려도 현재 작업에 초점을 유지하며 사용자가 닫을 수 있게 합니다. 다시 시도하는 데 필요한 안내는 해당 화면에 남겨 주세요.</li>
	</ul>
</section>

<section class="section" id="field-addons">
 <h2>필드 부가 요소와 긴 라벨</h2>
	<Specimen classes=".ny-field__addon · .ny-actions" layout="stretch">
		 <div class="ny-field">
		  <label class="ny-field__label" for="addon-search">문서 검색</label>
		  <div class="ny-field__control">
		   <span class="ny-field__addon" aria-hidden="true"><Search class="ny-icon" /></span>
		   <input class="ny-input" id="addon-search" type="search" bind:this={searchInput} bind:value={search} aria-describedby="addon-hint" />
		   <button class="ny-button ny-button--icon" type="button" aria-label="검색어 지우기" disabled={!search} onclick={() => { search = ''; searchInput.focus() }}><X class="ny-icon" aria-hidden="true" /></button>
		   <span class="ny-field__addon" aria-hidden="true"><Check class="ny-icon" /></span>
		  </div>
		  <p class="ny-field__hint" id="addon-hint">문서 이름으로 검색할 수 있어요.</p>
		 </div>
		 <div class="ny-actions" style="margin-top: var(--space-4); max-width: 240px">
		  <button class="ny-button" type="button">선택한 변경 사항을 모든 환경에 배포</button>
		  <button class="ny-chip" type="button" aria-pressed="true">release/2026.12-accessibility-audit-candidate</button>
		 </div>
	</Specimen>
</section>
