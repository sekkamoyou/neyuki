<script lang="ts">
	import Specimen from '$lib/Specimen.svelte'
	import PageToc from '$lib/PageToc.svelte'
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
	let menuAbove = $state(false)
	let menuAnchor: HTMLDivElement
	let menuTrigger: HTMLButtonElement
	let menu: HTMLDivElement
	let action = $state('작업을 선택해 주세요.')
	async function openMenu(last = false) {
		menuAbove = false
		menuOpen = true
		await tick()
		menuAbove = menuAnchor.getBoundingClientRect().top + menu.offsetTop + menu.offsetHeight > window.innerHeight
		await tick()
		const items = menu.querySelectorAll<HTMLButtonElement>('[role=menuitem]:not(:disabled)')
		items[last ? items.length - 1 : 0].focus({ preventScroll: true })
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
	function choose(value: string) { action = `‘${value}’ 작업을 선택했어요.`; closeMenu() }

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
	const initialNote = '12월 배포 점검\n담당\t디자인 시스템 팀\n모바일 메뉴와 입력 폼을 확인해요.\nRelease notes are ready for review.\n公開前に翻訳を確認します。'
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

	const sections = [
		['tabs', 'tabs'],
		['menu', 'menu'],
		['sheet', 'sheet'],
		['tooltip', 'tooltip'],
		['pagination', 'pagination'],
		['layers', '레이어와 화면 경계'],
		['usage', '적용 규칙'],
		['note-policy', '조회와 초안 보존'],
	] as const
</script>

<svelte:window
	onpointerdown={(event) => { if (menuOpen && !menuAnchor.contains(event.target as Node)) closeMenu(false) }}
	onfocusin={(event) => { if (menuOpen && !menuAnchor.contains(event.target as Node)) closeMenu(false) }}
	onkeydown={(event) => { if (event.key === 'Escape' && tooltipVisible) dismissed = true }}
/>

<section class="section page-intro">
	<h1>Navigation</h1>
	<p class="lede">페이지 안에서 이동하거나 보조 화면을 여는 예제입니다. 탭과 페이지 탐색으로 콘텐츠를 전환하고, 메뉴·시트·툴팁으로 관련 작업과 도움말을 제공합니다.</p>
	<PageToc {sections} />
</section>

<section class="section" id="tabs">
	<h2>tabs</h2>
	<Specimen classes=".ny-tabs · .ny-tab · .ny-tabpanel" layout="stack">
		<div class="ny-tabs" role="tablist" aria-label="항목 정보" bind:this={tablist}>
			{#each tabs as title, i}
				<button class="ny-tab" type="button" role="tab" id={`tab-${i}`} aria-controls={`panel-${i}`} aria-selected={activeTab === i} tabindex={activeTab === i ? 0 : -1} onclick={() => activeTab = i} onkeydown={(event) => moveTab(event, i)}>{title}</button>
			{/each}
		</div>
		{#each tabs as title, i}
			<div class="ny-tabpanel" role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} tabindex="0" hidden={activeTab !== i}>{title} 탭이에요. 방향키로 탭 사이를 이동하고 Enter나 Space로 선택해요.</div>
		{/each}
	</Specimen>
	<Specimen classes=".ny-tab:disabled"><button id="demo-tab-disabled" class="ny-tab" type="button" disabled>권한이 없는 설정</button><span class="ny-field__hint">접근 권한이 없는 탭의 비활성 상태</span></Specimen>
	<p>탭은 한 화면 안에서 패널을 전환할 때 사용합니다. 다른 URL로 이동할 때는 링크를 사용해 주세요. Tab 키는 선택한 탭에 초점을 두고, Home과 End는 첫 탭과 마지막 탭으로 이동합니다.</p>
</section>

<section class="section" id="menu">
	<h2>menu</h2>
	<Specimen classes=".ny-menu · .ny-menu-item" layout="stack">
		<div class="ny-menu-anchor" style="margin-inline-start: auto" bind:this={menuAnchor}>
			<button class="ny-button ny-button--outline" type="button" id="menu-trigger" aria-haspopup="menu" aria-expanded={menuOpen} aria-controls="actions-menu" bind:this={menuTrigger} onclick={() => menuOpen ? closeMenu() : openMenu()} onkeydown={(event) => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); openMenu(event.key === 'ArrowUp') } }}>항목 작업<ChevronDown class="ny-icon" /></button>
			<div class="ny-menu ny-menu--end" class:menu-above={menuAbove} id="actions-menu" role="menu" tabindex="-1" aria-labelledby="menu-trigger" bind:this={menu} hidden={!menuOpen} onkeydown={menuKey}>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" onclick={() => choose('이름 변경')}>이름 변경</button>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" disabled>공유 · 권한 없음</button>
				<button class="ny-menu-item" role="menuitem" tabindex="-1" type="button" onclick={() => choose('복제')}>복제</button>
				<hr class="ny-divider" />
				<button class="ny-menu-item ny-menu-item--danger" role="menuitem" tabindex="-1" type="button" onclick={() => choose('삭제')}>삭제</button>
			</div>
		</div>
		<p role="status">{action}</p>
	</Specimen>
	<p>메뉴 버튼에서 Enter, Space, 아래쪽 방향키를 누르면 첫 항목에, 위쪽 방향키를 누르면 마지막 항목에 초점을 둡니다. 열린 메뉴에서는 위아래 방향키, Home, End 또는 항목의 첫 글자로 이동할 수 있으며 방향키는 비활성 항목을 건너뜁니다.</p>
	<p>Escape를 누르거나 작업을 선택하면 메뉴 버튼으로 초점이 돌아갑니다. Tab을 누르면 메뉴가 닫히고 다음 요소로 이동합니다.</p>
</section>

<section class="section" id="sheet">
	<h2>sheet</h2>
	<Specimen classes=".ny-sheet" layout="stack">
		<label class="ny-field"><span class="ny-field__label">위치</span><span class="ny-select"><select bind:value={placement}><option value="side">오른쪽</option><option value="bottom">아래쪽</option></select><ChevronDown class="ny-icon" /></span></label>
		<button class="ny-button ny-button--outline" id="sheet-trigger" type="button" bind:this={sheetTrigger} onclick={openSheet}>필터 열기</button>
		<p role="status">적용된 필터: {applied}</p>
	</Specimen>
	<dialog class="ny-sheet" class:ny-sheet--bottom={placement === 'bottom'} aria-labelledby="sheet-title" aria-describedby="sheet-description" bind:this={sheet} onkeydown={sheetKey} onclose={() => sheetTrigger.focus()}>
		<div class="ny-stack">
			<div class="sheet-heading"><h2 id="sheet-title">목록 필터</h2><button class="ny-button ny-button--icon" aria-label="필터 닫기" type="button" onclick={() => sheet.close()}><X class="ny-icon" /></button></div>
			<p id="sheet-description">적용하기 전까지 목록의 조건은 유지돼요.</p>
			<label class="ny-field"><span class="ny-field__label">표시 범위</span><span class="ny-select"><select bind:value={draft}><option>모든 항목</option><option>보관된 항목</option></select><ChevronDown class="ny-icon" /></span></label>
			<div class="ny-actions"><button class="ny-button ny-button--secondary" type="button" onclick={() => sheet.close()}>취소</button><button class="ny-button" type="button" onclick={applySheet}>필터 적용</button></div>
		</div>
	</dialog>
	<p>Escape나 취소로 닫으면 아직 적용하지 않은 변경을 버립니다. <code>dialog.showModal()</code>로 초점이 시트 안에 머물게 하고, 닫을 때는 시트를 연 버튼으로 돌려보냅니다. 내용이 길면 시트 안에서 스크롤할 수 있습니다.</p>
</section>

<section class="section" id="tooltip">
	<h2>tooltip</h2>
	<Specimen classes=".ny-tooltip">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<span class="ny-tooltip-anchor" style="margin-inline-start: auto" onpointerenter={() => hovered = true} onpointerleave={leaveTooltip} onfocusin={() => focused = true} onfocusout={blurTooltip}>
			<button class="ny-button ny-button--icon" id="tooltip-trigger" type="button" aria-label="자동 저장 도움말" aria-describedby="autosave-tip" onclick={() => dismissed = false}><Info class="ny-icon" /></button>
			<span class="ny-tooltip ny-tooltip--end" id="autosave-tip" role="tooltip" hidden={!tooltipVisible}>이 기기에 변경 내용을 자동으로 저장해요.</span>
		</span>
	</Specimen>
	<p>아이콘에 포인터를 올리거나 초점을 두거나 터치하면 짧은 설명이 표시됩니다. 툴팁 위로 포인터를 옮겨도 열린 상태를 유지하며, Escape로 닫을 수 있습니다. 툴팁에는 짧은 텍스트만 넣고 필수 안내나 조작 요소는 본문 또는 필드 설명에 배치해 주세요.</p>
</section>

<section class="section" id="pagination">
	<h2>pagination</h2>
	<Specimen classes=".ny-pagination · .ny-page" layout="stack">
		<ul class="ny-stack" aria-label="기록 목록">{#each pageItems as item}<li>{item}</li>{/each}</ul>
		<nav class="ny-pagination" aria-label="기록 페이지">
			<button class="ny-page" type="button" disabled={currentPage === 1} onclick={(event) => changePage(event, currentPage - 1)}>이전</button>
			{#each [1, 2, 3] as n}<button class="ny-page" type="button" aria-label={`${n}페이지`} aria-current={currentPage === n ? 'page' : undefined} onclick={(event) => changePage(event, n)}>{n}</button>{/each}
			<button class="ny-page" type="button" disabled={currentPage === 3} onclick={(event) => changePage(event, currentPage + 1)}>다음</button>
		</nav>
		<p role="status">{currentPage} / 3페이지 · 총 9개</p>
	</Specimen>
	<p>현재 화면에서 목록만 바꾸는 예제는 버튼을 사용합니다. 다른 페이지 URL로 이동할 때는 <code>href</code>가 있는 링크를 사용하고 현재 페이지에 <code>aria-current="page"</code>를 지정합니다. 이동할 수 없는 링크는 <code>href</code>를 제거하고 <code>aria-disabled="true"</code>로 표시합니다.</p>
	<p>목록 아래에는 현재 페이지와 전체 결과 수를 함께 표시합니다.</p>
</section>

<section class="section" id="layers">
	<h2>레이어와 화면 경계</h2>
	<p>메뉴와 툴팁은 기본적으로 호출 버튼의 시작 쪽에 맞춥니다. 버튼이 화면 끝에 가까우면 <code>--end</code> 변형으로 끝선을 맞춥니다. 예제 메뉴는 아래쪽 공간이 부족할 때 버튼 위에 열립니다.</p>
	<p>메뉴와 토스트는 <code>z-index: 10</code>, 툴팁은 <code>z-index: 20</code>을 사용합니다. 대화상자와 시트는 브라우저의 최상위 레이어에 표시되므로, 모달에서 여는 팝업과 결과 알림은 모달 안에 배치합니다. 시트와 토스트에는 화면의 안전 영역 여백을 유지합니다.</p>
</section>

<section class="section" id="usage"><h2>적용 규칙</h2><p>neyuki는 SCSS와 CSS를 제공하며, 상태와 키보드 동작은 각 프로젝트에서 구현합니다. 적용 후에는 <a class="ny-link" href="https://www.w3.org/WAI/ARIA/apg/patterns/tabs/">WAI 탭 패턴</a>, <a class="ny-link" href="https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/">메뉴 버튼 패턴</a>, <a class="ny-link" href="https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html">hover·focus 콘텐츠 규칙</a>에 따라 동작을 확인해 주세요.</p></section>

<section class="section" id="note-policy">
	<h2>조회와 초안 보존</h2>
	<Specimen classes=".ny-button · .ny-dialog" layout="stack">
		<div class="ny-actions">
			<button id="note-view-trigger" class="ny-button ny-button--outline" type="button" onclick={(event) => openNote('view', event.currentTarget)}>저장된 메모 조회</button>
			<button id="note-edit-trigger" class="ny-button ny-button--secondary" type="button" onclick={(event) => openNote('edit', event.currentTarget)}>메모 초안 편집</button>
		</div>
		<p id="note-status" role="status">{noteStatus}</p>
	</Specimen>
	<p>조회 화면은 저장된 메모를 표시하고 닫기 버튼에 초점을 둡니다. 편집 화면에서는 메모 입력란에 초점을 두며, 닫기나 Escape로 나가도 초안을 유지합니다.</p>
	<p>저장을 누르면 초안을 확정하고, 초안 버리기를 누르면 마지막으로 저장한 값으로 되돌립니다. 이 예제의 메모는 페이지를 새로고침하면 초기화됩니다.</p>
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
	.menu-above { bottom: calc(100% + var(--space-1)); top: auto; }
	.sheet-heading { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }
	#note-dialog { height: min(560px, calc(100dvh - var(--space-12))); }
	.note-layout { display: flex; flex-direction: column; height: 100%; }
	.note-layout > .ny-field { flex: 1; min-height: 0; grid-template-rows: auto minmax(var(--tap), 1fr); }
	.note-layout > .ny-actions { flex: none; }
	#note-input { height: 100%; min-height: var(--tap); resize: none; }
</style>
