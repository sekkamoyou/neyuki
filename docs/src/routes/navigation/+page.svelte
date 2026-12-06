<script lang="ts">
	import { ChevronDown, Info, X } from '@lucide/svelte'
	import { tick } from 'svelte'

	const tabs = ['개요', '활동', '설정']
	let activeTab = $state(0)
	let tablist: HTMLDivElement
	function moveTab(event: KeyboardEvent, index: number) {
		let next = index
		if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
		else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length
		else if (event.key === 'Home') next = 0
		else if (event.key === 'End') next = tabs.length - 1
		else return
		event.preventDefault()
		tablist.querySelectorAll<HTMLButtonElement>('[role=tab]')[next].focus()
	}

	let menuOpen = $state(false)
	let menuAnchor: HTMLDivElement
	let menuTrigger: HTMLButtonElement
	let menu: HTMLDivElement
	let action = $state('행위를 선택해 주세요.')
	async function openMenu(last = false) {
		menuOpen = true
		await tick()
		const items = menu.querySelectorAll<HTMLButtonElement>('[role=menuitem]:not(:disabled)')
		items[last ? items.length - 1 : 0].focus()
	}
	function closeMenu(restore = true) {
		menuOpen = false
		if (restore) menuTrigger.focus()
	}
	function menuKey(event: KeyboardEvent) {
		const items = [...menu.querySelectorAll<HTMLButtonElement>('[role=menuitem]:not(:disabled)')]
		const index = items.indexOf(document.activeElement as HTMLButtonElement)
		let next = index
		if (event.key === 'ArrowDown') next = (index + 1) % items.length
		else if (event.key === 'ArrowUp') next = (index + items.length - 1) % items.length
		else if (event.key === 'Home') next = 0
		else if (event.key === 'End') next = items.length - 1
		else if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return }
		else if (event.key === 'Tab') { menu.hidden = true; closeMenu(); return }
		else if (event.key.length === 1 && event.key !== ' ') {
			next = items.findIndex((item, i) => i > index && item.textContent?.trim().startsWith(event.key))
			if (next < 0) next = items.findIndex(item => item.textContent?.trim().startsWith(event.key))
			if (next < 0) return
		} else return
		event.preventDefault()
		items[next].focus()
	}
	function choose(value: string) { action = `선택한 행위: ${value}. 실제 데이터는 변경하지 않아요.`; closeMenu() }

	let sheet: HTMLDialogElement
	let sheetTrigger: HTMLButtonElement
	let placement = $state<'side' | 'bottom'>('side')
	let draft = $state('모든 항목')
	let applied = $state('모든 항목')
	function openSheet() { draft = applied; sheet.showModal() }
	function applySheet() { applied = draft; sheet.close('apply') }
	function sheetKey(event: KeyboardEvent) {
		if (event.key !== 'Tab') return
		const controls = [...sheet.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)')]
		const first = controls[0], last = controls[controls.length - 1]
		if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
		else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
	}

	let noteDialog: HTMLDialogElement
	let noteInput: HTMLTextAreaElement
	let noteClose: HTMLButtonElement
	let noteOpener: HTMLButtonElement
	let noteMode = $state<'view' | 'edit'>('view')
	const initialNote = Array.from({ length: 4 }, (_, i) => `${i + 1}. 작은 결정을 기록한다.\nEnglish notes remain readable.\n日本語の記録も残す。\n탭\t뒤의 문장도 보존한다.`).join('\n')
	let savedNote = $state(initialNote)
	let noteDraft = $state(initialNote)
	let noteStatus = $state('')
	async function openNote(mode: 'view' | 'edit', opener: HTMLButtonElement) {
		noteMode = mode
		noteOpener = opener
		noteStatus = ''
		await tick()
		noteDialog.showModal()
		if (mode === 'edit') noteInput.focus()
		else noteClose.focus()
	}
	function saveNote() {
		savedNote = noteDraft
		noteStatus = '메모를 저장했어요.'
		noteDialog.close()
	}

	let hovered = $state(false)
	let focused = $state(false)
	let dismissed = $state(false)
	const tooltipVisible = $derived((hovered || focused) && !dismissed)
	function leaveTooltip() { hovered = false; if (!focused) dismissed = false }
	function blurTooltip() { focused = false; if (!hovered) dismissed = false }

	let currentPage = $state(1)
	const entries = Array.from({ length: 9 }, (_, i) => `기록 ${i + 1}`)
	const pageItems = $derived(entries.slice((currentPage - 1) * 3, currentPage * 3))
	async function changePage(event: MouseEvent, next: number) {
		const trigger = event.currentTarget as HTMLButtonElement
		currentPage = next
		await tick()
		if (trigger.disabled && (document.activeElement === trigger || document.activeElement === document.body)) document.querySelector<HTMLButtonElement>('.ny-page[aria-current=page]')?.focus()
	}
</script>

<svelte:window
	onpointerdown={(event) => { if (menuOpen && !menuAnchor.contains(event.target as Node)) closeMenu(false) }}
	onfocusin={(event) => { if (menuOpen && !menuAnchor.contains(event.target as Node)) closeMenu(false) }}
	onkeydown={(event) => { if (event.key === 'Escape' && tooltipVisible) dismissed = true }}
/>

<header class="page-head"><p class="eyebrow">navigation & overlays</p><h1>이동과 보조 화면</h1><p class="lede">탭 · 행위 메뉴 · 시트 · 툴팁 · 페이지 이동. 아래 예제는 로컬 상태로 동작한다.</p></header>

<section class="section">
	<h2>tabs</h2>
	<div class="demo demo--stack">
		<div class="ny-tabs" role="tablist" aria-label="항목 정보" bind:this={tablist}>
			{#each tabs as title, i}
				<button class="ny-tab" type="button" role="tab" id={`tab-${i}`} aria-controls={`panel-${i}`} aria-selected={activeTab === i} tabindex={activeTab === i ? 0 : -1} onclick={() => activeTab = i} onkeydown={(event) => moveTab(event, i)}>{title}</button>
			{/each}
		</div>
		{#each tabs as title, i}
			<div class="ny-tabpanel" role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} tabindex="0" hidden={activeTab !== i}>{title} 내용. 방향키는 초점만 이동하고 Enter 또는 Space로 선택한다.</div>
		{/each}
	</div>
	<div class="demo" aria-label="탭 비활성 상태 예시"><button id="demo-tab-disabled" class="ny-tab" type="button" disabled>권한이 없는 설정</button><span class="ny-field__hint">접근 권한이 없는 탭의 비활성 상태</span></div>
	<p class="note">한 화면의 패널 전환에 쓴다. URL 이동은 링크로 만든다. 선택한 탭만 Tab 순서에 넣고 Home·End를 지원한다.</p>
</section>

<section class="section">
	<h2>menu</h2>
	<div class="demo demo--stack">
		<div class="ny-menu-anchor" style="margin-inline-start: auto" bind:this={menuAnchor}>
			<button class="ny-button ny-button--outline" type="button" id="menu-trigger" aria-haspopup="menu" aria-expanded={menuOpen} aria-controls="actions-menu" bind:this={menuTrigger} onclick={() => menuOpen ? closeMenu() : openMenu()} onkeydown={(event) => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); openMenu(event.key === 'ArrowUp') } }}>항목 행위<ChevronDown class="ny-icon" /></button>
			<div class="ny-menu ny-menu--end" id="actions-menu" role="menu" tabindex="-1" aria-labelledby="menu-trigger" bind:this={menu} hidden={!menuOpen} onkeydown={menuKey}>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" onclick={() => choose('이름 변경')}>이름 변경</button>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" disabled>공유 · 권한 없음</button>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" onclick={() => choose('복제')}>복제</button>
				<hr class="ny-divider" />
				<button class="ny-menu-item ny-menu-item--danger" role="menuitem" tabindex="-1" type="button" onclick={() => choose('삭제')}>삭제</button>
			</div>
		</div>
		<p role="status">{action}</p>
	</div>
	<p class="note">버튼에서 Enter·Space·↓로 첫 행위, ↑로 마지막 행위를 연다. 메뉴 안에서는 ↑↓·Home·End와 첫 글자로 이동한다. Escape·행위 선택은 트리거로 복귀하고 Tab은 다음 요소로 나간다. 비활성 행위는 건너뛴다. 사이트 메뉴는 nav·링크로 만든다.</p>
</section>

<section class="section">
	<h2>sheet</h2>
	<div class="demo demo--stack">
		<label class="ny-field"><span class="ny-field__label">위치</span><span class="ny-select"><select bind:value={placement}><option value="side">오른쪽</option><option value="bottom">아래쪽</option></select><ChevronDown class="ny-icon" /></span></label>
		<button class="ny-button ny-button--outline" id="sheet-trigger" type="button" bind:this={sheetTrigger} onclick={openSheet}>필터 열기</button>
		<p role="status">적용된 필터: {applied}</p>
	</div>
	<dialog class="ny-sheet" class:ny-sheet--bottom={placement === 'bottom'} aria-labelledby="sheet-title" aria-describedby="sheet-description" bind:this={sheet} onkeydown={sheetKey} onclose={() => sheetTrigger.focus()}>
		<div class="ny-stack">
			<div class="sheet-heading"><h2 id="sheet-title">목록 필터</h2><button class="ny-button ny-button--icon" aria-label="필터 닫기" type="button" onclick={() => sheet.close()}><X class="ny-icon" /></button></div>
			<p id="sheet-description">적용하기 전까지 목록의 조건은 유지돼요.</p>
			<label class="ny-field"><span class="ny-field__label">표시 범위</span><span class="ny-select"><select bind:value={draft}><option>모든 항목</option><option>보관된 항목</option></select><ChevronDown class="ny-icon" /></span></label>
			<div class="ny-actions"><button class="ny-button ny-button--secondary" type="button" onclick={() => sheet.close()}>취소</button><button class="ny-button" type="button" onclick={applySheet}>필터 적용</button></div>
		</div>
	</dialog>
	<p class="note">이 설정 예제는 Escape·취소 시 미적용 필터를 버린다. native dialog.showModal()로 배경을 비활성화하고 초점을 내부에 둔다. 닫으면 호출 버튼으로 돌아간다. 긴 내용은 시트 내부에서 스크롤하고 기본 safe-area 패딩을 유지한다. backdrop 클릭으로 닫지 않는다. 초안 폐기는 이 설정 예제의 정책이며 아래 메모 편집은 닫아도 초안을 유지한다.</p>
</section>

<section class="section">
	<h2>tooltip</h2>
	<div class="demo">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<span class="ny-tooltip-anchor" style="margin-inline-start: auto" onpointerenter={() => hovered = true} onpointerleave={leaveTooltip} onfocusin={() => focused = true} onfocusout={blurTooltip}>
			<button class="ny-button ny-button--icon" id="tooltip-trigger" type="button" aria-label="자동 저장 도움말" aria-describedby="autosave-tip" onclick={() => dismissed = false}><Info class="ny-icon" /></button>
			<span class="ny-tooltip ny-tooltip--end" id="autosave-tip" role="tooltip" hidden={!tooltipVisible}>변경한 내용을 이 기기에 자동으로 저장해요.</span>
		</span>
	</div>
	<p class="note">hover·focus·터치로 짧은 설명을 확인한다. 툴팁 위로 포인터를 옮겨도 유지하고 Escape로 닫는다. 링크나 버튼을 넣지 않으며 필수 안내는 본문·필드 설명에 둔다.</p>
</section>

<section class="section">
	<h2>pagination</h2>
	<div class="demo demo--stack">
		<ul class="ny-stack" aria-label="기록 목록">{#each pageItems as item}<li>{item}</li>{/each}</ul>
		<nav class="ny-pagination" aria-label="기록 페이지">
			<button class="ny-page" type="button" disabled={currentPage === 1} onclick={(event) => changePage(event, currentPage - 1)}>이전</button>
			{#each [1, 2, 3] as n}<button class="ny-page" type="button" aria-label={`${n}페이지`} aria-current={currentPage === n ? 'page' : undefined} onclick={(event) => changePage(event, n)}>{n}</button>{/each}
			<button class="ny-page" type="button" disabled={currentPage === 3} onclick={(event) => changePage(event, currentPage + 1)}>다음</button>
		</nav>
		<p role="status">{currentPage} / 3페이지 · 총 9개</p>
	</div>
	<p class="note">예제는 로컬 목록을 바꾸므로 버튼을 사용한다. 서버 페이지 이동은 실제 href가 있는 링크와 aria-current="page"를 사용한다. 이동 불가능한 링크는 href를 제거하고 aria-disabled="true"로 표시한다. 결과 수·현재 페이지를 함께 안내한다.</p>
</section>

<section class="section"><h2>레이어와 화면 경계</h2><p class="note">menu·tooltip은 오른쪽 끝 예제에서 --end 변형으로 트리거의 끝에 맞춘다. 일반 위치는 기본 시작 정렬을 쓴다. 임의 위치의 충돌 감지는 제품이 좌표를 확인해 처리한다. menu·toast는 z-index 10, tooltip은 20이며 dialog·sheet는 브라우저 top layer다. 모달 안의 팝업은 모달 안에 렌더링하고 결과 알림도 모달 안에 둔다. sheet·toast는 safe-area 여백을 보존한다.</p></section>

<section class="section"><h2>적용 규칙</h2><p class="note">시스템은 SCSS·CSS를 제공한다. 위 예제의 상태·이벤트 처리는 소비 제품이 소유하며 ARIA 속성만 붙여서는 키보드 동작이 생기지 않는다. <a class="ny-link" href="https://www.w3.org/WAI/ARIA/apg/patterns/tabs/">WAI 탭 패턴</a> · <a class="ny-link" href="https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/">메뉴 버튼 패턴</a> · <a class="ny-link" href="https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html">hover·focus 콘텐츠 규칙</a>을 기준으로 동작을 검증한다.</p></section>

<section class="section" id="note-policy">
	<h2>조회와 초안 보존</h2>
	<div class="ny-actions">
		<button id="note-view-trigger" class="ny-button ny-button--outline" type="button" onclick={(event) => openNote('view', event.currentTarget)}>저장된 메모 조회</button>
		<button id="note-edit-trigger" class="ny-button ny-button--secondary" type="button" onclick={(event) => openNote('edit', event.currentTarget)}>메모 초안 편집</button>
	</div>
	<p id="note-status" role="status">{noteStatus}</p>
	<p class="note">조회는 닫기에, 편집은 입력에 초기 초점을 둔다. 조회는 저장된 값만 읽고 초안을 바꾸지 않는다. 편집의 닫기·Escape는 초안을 보존하고 저장은 확정한다. 초안 버리기는 저장된 값으로 되돌린다. 이 예제는 현재 페이지의 메모리에만 보관하며 새로고침하면 초기화된다.</p>
	<dialog id="note-dialog" class="ny-dialog" aria-labelledby="note-title" bind:this={noteDialog} onclose={() => noteOpener.focus()}>
		<p id="note-feedback" class="ny-visually-hidden" role="status">{noteStatus}</p>
		<div class="ny-stack note-layout">
			<h2 id="note-title">{noteMode === 'view' ? '저장된 메모' : '메모 초안 편집'}</h2>
			<div class="ny-field">
				<label class="ny-field__label" for="note-input">{noteMode === 'view' ? '메모 본문 · 읽기 전용' : '메모 본문'}</label>
				<textarea id="note-input" class="ny-textarea" bind:this={noteInput} readonly={noteMode === 'view'} value={noteMode === 'view' ? savedNote : noteDraft} oninput={(event) => noteDraft = event.currentTarget.value}></textarea>
			</div>
			<div class="ny-actions">
				<button id="note-close" class="ny-button ny-button--secondary" type="button" bind:this={noteClose} onclick={() => noteDialog.close()}>닫기</button>
				{#if noteMode === 'edit'}
					<button id="note-discard" class="ny-button ny-button--outline" type="button" onclick={() => { noteDraft = savedNote; noteStatus = '초안을 버리고 저장된 메모로 되돌렸어요.' }}>초안 버리기</button>
					<button id="note-save" class="ny-button" type="button" onclick={saveNote}>메모 저장</button>
				{/if}
			</div>
		</div>
	</dialog>
</section>

<style>
	.sheet-heading { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }
	#note-dialog { height: min(560px, calc(100dvh - var(--space-12))); }
	.note-layout { display: flex; flex-direction: column; height: 100%; }
	.note-layout > .ny-field { flex: 1; min-height: 0; grid-template-rows: auto minmax(var(--tap), 1fr); }
	.note-layout > .ny-actions { flex: none; }
	#note-input { height: 100%; min-height: var(--tap); resize: none; }
</style>
