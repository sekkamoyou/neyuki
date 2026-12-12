<script lang="ts">
	import Specimen from '$lib/Specimen.svelte'
	import PageToc from '$lib/PageToc.svelte'
	import ReviewDesk from '$lib/ReviewDesk.svelte'
	import { ChevronDown, Trash2 } from '@lucide/svelte'
	import { onDestroy, tick } from 'svelte'

	let name = $state('neyuki')
	let visibility = $state('public')
	let autosave = $state(true)
	let updates = $state(false)
	let nameError = $state('')
	let saving = $state(false)
	let failSave = $state(false)
	let saveError = $state(false)
	let toast = $state('')
	let longOverlay: HTMLDialogElement
	let longOverlayKind = $state<'dialog' | 'sheet'>('dialog')
	async function openLongOverlay(kind: typeof longOverlayKind) {
		longOverlayKind = kind
		await tick()
		const body = longOverlay.querySelector<HTMLElement>('.ny-overlay-body')!
		longOverlay.scrollTop = 0
		body.scrollTop = 0
		longOverlay.showModal()
		longOverlay.scrollTop = 0
		body.scrollTop = 0
	}
	let query = $state('')
	let archived = $state(false)
	let detailedView = $state(false)
 let selectedRows = $state<number[]>([])
 let ascending = $state(true)
 let tableMessage = $state('')
 const sortedRows = $derived([...items].sort((a, b) => ascending ? a.title.localeCompare(b.title, 'ko') : b.title.localeCompare(a.title, 'ko')))
 function selectRows(ids: number[]) {
  selectedRows = ids.filter(id => items.some(item => item.id === id))
  tableMessage = ''
 }
 function toggleRow(id: number) { selectRows(selectedRows.includes(id) ? selectedRows.filter(value => value !== id) : [...selectedRows, id]) }
 function resetItems() { items = [...initialItems]; selectRows([]) }
 function archiveRows() {
  const count = items.filter(item => selectedRows.includes(item.id) && !item.archived).length
  items = items.map(item => selectedRows.includes(item.id) ? { ...item, archived: true } : item)
  tableMessage = `${count}개 항목을 보관했어요.`
  selectedRows = []
 }
	const initialItems = [
		{ id: 1, title: '작업 기록', archived: false },
		{ id: 2, title: '참고 자료', archived: false },
		{ id: 3, title: '지난 프로젝트', archived: true }
	]
	let items = $state([...initialItems])
	let listState = $state<'ready' | 'loading' | 'error'>('ready')
	let listStatus = $state('')
	let selected = $state<(typeof initialItems)[number] | null>(null)
	let dialog: HTMLDialogElement
	let nameInput: HTMLInputElement
	let listTitle: HTMLHeadingElement
	let saveTimer: ReturnType<typeof setTimeout>
	let listTimer: ReturnType<typeof setTimeout>
	const filtered = $derived(items.filter(item => (!archived || item.archived) && item.title.includes(query.trim())))
	onDestroy(() => { clearTimeout(saveTimer); clearTimeout(listTimer) })

	function save(event: SubmitEvent) {
		event.preventDefault()
		if (saving) return
		nameError = name.trim() ? '' : '표시 이름을 입력해 주세요.'
		if (nameError) { nameInput.focus(); return }
		saveError = false
		toast = ''
		const submitter = event.submitter as HTMLButtonElement | null
		const restoreFocus = document.activeElement === submitter
		saving = true
		saveTimer = setTimeout(async () => {
			saving = false
			if (failSave) saveError = true
			else toast = '설정을 저장했어요.'
			await tick()
			if (restoreFocus && document.activeElement === document.body) submitter?.focus()
		}, 700)
	}

	function reloadList() {
		if (listState === 'loading') return
		listState = 'loading'
		listStatus = '항목을 불러오는 중…'
		listTimer = setTimeout(() => { listState = 'ready'; listStatus = '항목을 불러왔어요.' }, 700)
	}

	function confirmDelete(item: (typeof initialItems)[number]) {
		selected = item
		dialog.returnValue = ''
		dialog.showModal()
	}

	function remove() {
		if (!selected) return
		items = items.filter(item => item.id !== selected!.id)
		selectRows(selectedRows)
		toast = `${selected.title} 항목을 삭제했어요.`
		dialog.close('deleted')
	}

	function afterClose() {
		selected = null
		// 삭제한 항목의 버튼이 사라지면 목록 제목으로 초점을 옮깁니다.
		if (dialog.returnValue === 'deleted') listTitle.focus()
	}

	const sections = [
		['wrapping-actions', '긴 라벨과 보기 방식'],
		['settings', '설정 폼'],
		['list', '목록과 필터'],
		['delete-confirmation', '삭제 확인'],
		['long-form', '긴 폼의 본문 스크롤'],
		['table-pattern', '표 선택과 정렬'],
		['review-desk', '편집실'],
	] as const
</script>

<section class="section page-intro">
	<h1>Patterns</h1>
	<p class="lede">기본 요소를 조합해 설정을 저장하고, 목록을 필터링하며, 삭제를 확인하는 예제입니다.</p>
	<p>저장이나 조회에 실패했을 때 입력값과 검색 조건을 유지하고 다시 시도할 수 있습니다.</p>
	<PageToc {sections} />
</section>

<section class="section" id="wrapping-actions">
	<h2>긴 라벨과 보기 방식</h2>
	<Specimen classes=".ny-actions · .ny-button" layout="stretch">
		<div class="ny-actions" role="group" aria-label="보기 방식">
			<button class="ny-button" class:ny-button--secondary={detailedView} type="button" aria-pressed={!detailedView} onclick={() => detailedView = false}><span>간단한 목록으로 보기</span></button>
			<button class="ny-button" class:ny-button--secondary={!detailedView} type="button" aria-pressed={detailedView} onclick={() => detailedView = true}><span>상세 정보와 함께 보기</span></button>
		</div>
		<p role="status">{detailedView ? '상세 정보 보기' : '간단한 목록 보기'}를 선택했어요.</p>
	</Specimen>
	<p>같은 목록에서 보기 방식만 바꿀 때는 일반 버튼을 사용하고 <code>aria-pressed</code>로 선택 상태를 알립니다. <code>ny-actions</code>는 공간이 부족하면 버튼을 다음 줄에 배치하고, 긴 버튼 라벨도 줄바꿈할 수 있습니다.</p>
	<p><code>flex</code>나 <code>white-space</code>를 재정의했다면 좁은 화면과 글자 확대 상태에서 페이지가 가로로 넘치거나 글자가 옆 버튼에 겹치는지 확인해 주세요.</p>
</section>

<section class="section" id="settings">
	<h2>설정 폼</h2>
	<Specimen classes=".ny-form-grid · .ny-field · .ny-alert" layout="stretch">
		<form class="ny-stack" novalidate onsubmit={save}>
			<div class="ny-form-grid settings-fields">
				<div class="ny-field">
					<label class="ny-field__label" for="pattern-name">표시 이름 · 필수</label>
					<input class="ny-input" id="pattern-name" bind:this={nameInput} bind:value={name} required maxlength="80" aria-invalid={nameError ? 'true' : undefined} aria-describedby={nameError ? 'pattern-name-error' : 'pattern-name-hint'} />
					{#if nameError}<p class="ny-field__error" id="pattern-name-error">{nameError}</p>{:else}<p class="ny-field__hint" id="pattern-name-hint">다른 사람에게 보이는 이름이에요.</p>{/if}
				</div>
				<div class="ny-field">
					<label class="ny-field__label" for="pattern-visibility">공개 범위</label>
					<span class="ny-select"><select id="pattern-visibility" bind:value={visibility}><option value="public">전체 공개</option><option value="private">나만 보기</option></select><ChevronDown class="ny-icon" aria-hidden="true" /></span>
				</div>
			</div>
			<label class="ny-choice"><input class="ny-checkbox" type="checkbox" bind:checked={autosave} /> 자동 저장</label>
			<label class="ny-choice"><input class="ny-checkbox" type="checkbox" bind:checked={updates} /> 업데이트 받기</label>
			{#if saveError}<div class="ny-alert ny-alert--danger" role="alert"><div><strong>저장하지 못했어요</strong><p>입력값은 그대로 남아 있어요. 다시 저장해 주세요.</p></div></div>{/if}
			<div class="ny-actions">
				<button id="pattern-save" class="ny-button" type="submit" disabled={saving} aria-busy={saving ? 'true' : undefined} aria-label={saving ? '설정 저장 중' : undefined}><span class="ny-button__label">설정 저장</span>{#if saving}<span class="ny-spinner" aria-hidden="true"></span>{/if}</button>
				<p class="ny-field__hint" id="pattern-save-status" role="status">{saving ? '저장 중…' : ''}</p>
			</div>
		</form>
	</Specimen>
	<label class="ny-choice"><input class="ny-checkbox" type="checkbox" bind:checked={failSave} /> 저장 실패 상태 보기</label>
	<ul class="list">
		<li>저장 버튼을 눌러 적용하는 설정에는 체크박스를, 변경 즉시 적용하는 설정에는 스위치를 사용합니다.</li>
		<li>필수 값이 비어 있으면 오류 메시지를 해당 필드에 연결하고 초점을 옮깁니다. 제출에 실패하면 입력값을 유지한 채 폼 안에서 다시 저장할 수 있도록 안내합니다.</li>
		<li>짧은 필드는 최대 584px 안에서 나란히 배치하고 입력창의 상단을 맞춥니다. 두 열이 들어가지 않으면 한 열로 배치합니다.</li>
	</ul>
</section>

<section class="section" id="list">
	<h2 bind:this={listTitle} id="pattern-list-title" tabindex="-1">목록과 필터</h2>
	<Specimen classes=".ny-actions · .ny-chip · .ny-list--compact · .ny-list-row · .ny-empty" layout="stretch">
		<div class="ny-field">
			<label class="ny-field__label" for="pattern-search">항목 검색</label>
			<div class="ny-actions">
				<input class="ny-input list-search" type="search" id="pattern-search" bind:value={query} />
				<div class="ny-actions">
					<button class="ny-chip" type="button" aria-pressed={archived} onclick={() => archived = !archived}>보관만 보기</button>
					<button class="ny-button ny-button--secondary" type="button" disabled={listState === 'loading'} onclick={reloadList}>목록 새로고침</button>
				</div>
			</div>
			<p class="ny-field__hint" role="status">{listStatus}</p>
		</div>
		<div aria-busy={listState === 'loading'}>
			{#if listState === 'loading'}
				<div class="ny-stack" aria-hidden="true"><span class="ny-skeleton" style="height: 64px"></span><span class="ny-skeleton" style="height: 64px"></span></div>
			{:else if listState === 'error'}
				<div class="ny-empty"><h3>목록을 불러오지 못했어요</h3><p>검색 조건을 유지하고 다시 시도해 주세요.</p><button class="ny-button" type="button" onclick={reloadList}>다시 시도</button></div>
			{:else if filtered.length === 0}
				<div class="ny-empty"><h3>{items.length ? '검색 결과가 없어요' : '아직 항목이 없어요'}</h3><p>{items.length ? '검색어나 보관 필터를 바꿔 보세요.' : '항목을 추가하면 이곳에 표시돼요.'}</p><button class="ny-button ny-button--secondary" type="button" onclick={() => { query = ''; archived = false; if (!items.length) resetItems() }}>{items.length ? '필터 초기화' : '예시 항목 추가'}</button></div>
			{:else}
				<ul class="ny-list--compact">
					{#each filtered as item (item.id)}<li class="ny-list-row"><div><h3>{item.title}</h3><p class="ny-field__hint">{item.archived ? '보관된 항목' : '현재 항목'}</p></div><button class="ny-button ny-button--icon" type="button" aria-label={`${item.title} 삭제`} onclick={() => confirmDelete(item)}><Trash2 class="ny-icon" aria-hidden="true" /></button></li>{/each}
				</ul>
			{/if}
		</div>
		<div class="ny-actions"><button class="ny-button ny-button--secondary" type="button" onclick={() => { listState = 'error'; listStatus = '목록을 불러오지 못했어요.' }}>조회 오류 상태 보기</button><button class="ny-button ny-button--secondary" type="button" onclick={() => { resetItems(); query = ''; archived = false; listState = 'ready'; listStatus = '' }}>예시 초기화</button></div>
	</Specimen>
	<p>좁은 화면에서는 검색창 아래에 필터와 새로고침 버튼을 함께 배치합니다. 목록에 <code>.ny-list--compact</code>를 적용하면 행 사이의 간격이 사라지고 각 행의 위아래 여백이 줄어듭니다.</p>
	<p>목록을 다시 불러올 때는 선택한 필터를 유지합니다. 불러오는 중, 검색 결과 없음, 항목 없음, 조회 오류를 구분하고 상태에 맞는 작업을 제공합니다. 항목을 삭제하면 목록 제목으로 초점을 옮깁니다.</p>
</section>

<section class="section" id="delete-confirmation">
	<h2>삭제 확인</h2>
	<p>목록의 삭제 버튼을 누르면 <code>dialog.showModal()</code>로 확인 창이 열리고 배경은 비활성화됩니다. 처음에는 취소 버튼에 초점을 두며, Tab은 창 안에서 이동합니다. Escape나 취소로 닫으면 삭제 버튼으로 초점이 돌아갑니다.</p>
	<p>대화상자의 제목은 <code>aria-labelledby</code>, 설명은 <code>aria-describedby</code>로 연결합니다.</p>
</section>

<dialog class="ny-dialog" role="alertdialog" bind:this={dialog} aria-labelledby="delete-title" aria-describedby="delete-description" onclose={afterClose}>
	<form method="dialog" class="ny-stack">
		<h2 id="delete-title">항목을 삭제할까요?</h2>
		<p id="delete-description">{selected?.title} 항목이 목록에서 제거돼요.</p>
		<div class="ny-actions"><button class="ny-button ny-button--secondary" value="cancel">취소</button><button class="ny-button ny-button--danger" type="button" onclick={remove}>삭제</button></div>
	</form>
</dialog>

<!-- 문구가 갱신되기 전에 라이브 영역을 렌더링하고 초점은 현재 작업에 유지합니다. -->
<div class="ny-toast-region">
	<div class:ny-toast={Boolean(toast)}>
		<div role="status">{toast}</div>
		{#if toast}<button class="ny-button ny-button--secondary" type="button" aria-label="알림 닫기" onclick={() => toast = ''}>닫기</button>{/if}
	</div>
</div>

<section class="section" id="long-form">
	<h2>긴 폼의 본문 스크롤</h2>
	<p>높이가 충분하면 제목과 버튼을 고정하고 본문만 스크롤합니다. 창이 낮으면 제목부터 마지막 버튼까지 함께 스크롤할 수 있습니다.</p>
	<Specimen classes=".ny-dialog · .ny-sheet · .ny-overlay-body" layout="stretch">
		<div class="ny-actions">
			<button id="long-dialog-trigger" class="ny-button ny-button--outline" type="button" onclick={() => openLongOverlay('dialog')}>긴 대화상자 열기</button>
			<button id="long-sheet-trigger" class="ny-button ny-button--outline" type="button" onclick={() => openLongOverlay('sheet')}>긴 시트 열기</button>
		</div>
	</Specimen>
</section>

<dialog id="long-overlay" class={longOverlayKind === 'dialog' ? 'ny-dialog' : 'ny-sheet'} bind:this={longOverlay} aria-labelledby="long-overlay-title">
	<form method="dialog" class="ny-stack">
		<h2 id="long-overlay-title">알림 규칙 확인</h2>
		<div class="ny-overlay-body ny-stack">
			<p>알림을 받는 항목의 이름을 바꿀 수 있어요.</p>
			{#each ['작업 기록', '팀 공지', '정기 보고', '공유 폴더', '검토 요청', '마감 일정', '변경 내역', '보관 알림'] as label, index}
				<label class="ny-field">
					<span class="ny-field__label">{label}</span>
					<!-- svelte-ignore a11y_autofocus (showModal()의 초기 초점을 첫 입력으로 지정합니다.) -->
					<input class="ny-input" value={label} autofocus={index === 0} />
				</label>
			{/each}
		</div>
		<div class="ny-actions"><button id="long-overlay-close" class="ny-button ny-button--secondary">닫기</button></div>
	</form>
</dialog>


<section class="section" id="table-pattern">
 <h2>표 선택과 정렬</h2>
	<Specimen classes=".ny-table · .ny-checkbox" layout="stretch">
	 <div class="ny-actions">
	  <button id="bulk-archive" class="ny-button ny-button--secondary" type="button" disabled={!selectedRows.length} onclick={archiveRows}>선택 항목 보관</button>
	  <p id="table-selection" role="status">총 {items.length}개 · {selectedRows.length}개 선택</p>
	  <p id="table-result" role="status">{tableMessage}</p>
	 </div>
	 <!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard access to horizontal scrolling) -->
	 <div class="ny-table-scroll" role="region" aria-label="항목 표" tabindex="0">
	  <table class="ny-table">
	   <caption>프로젝트 항목 · 총 {items.length}개</caption>
	   <thead><tr><th scope="col"><label class="ny-choice"><input id="select-all-rows" class="ny-checkbox" type="checkbox" aria-label="모든 항목 선택" checked={items.length > 0 && selectedRows.length === items.length} indeterminate={selectedRows.length > 0 && selectedRows.length < items.length} disabled={!items.length} onchange={(event) => selectRows(event.currentTarget.checked ? items.map(item => item.id) : [])} /></label></th><th scope="col" aria-sort={ascending ? 'ascending' : 'descending'}><button id="sort-title" class="ny-button ny-button--subtle" type="button" onclick={() => ascending = !ascending}>이름 {ascending ? '↑' : '↓'}</button></th><th scope="col">상태</th></tr></thead>
	   <tbody>{#each sortedRows as item (item.id)}<tr aria-selected={selectedRows.includes(item.id)}><td><label class="ny-choice"><input class="ny-checkbox" type="checkbox" aria-label={`${item.title} 선택`} checked={selectedRows.includes(item.id)} onchange={() => toggleRow(item.id)} /></label></td><th scope="row">{item.title}</th><td>{item.archived ? '보관됨' : '진행 중'}</td></tr>{/each}</tbody>
	  </table>
	 </div>
	</Specimen>
 <p>표와 행 선택에는 HTML의 <code>table</code>과 체크박스를 사용합니다. 열 제목의 버튼으로 행 순서를 바꾸며, <code>aria-sort</code>로 정렬 방향을 알립니다. 좁은 화면에서는 항목 이름을 줄바꿈해 세 열을 함께 표시합니다.</p>
</section>

<section class="section" id="review-desk">
	<h2>편집실</h2>
	<ReviewDesk />
</section>

<style>
	.settings-fields { max-inline-size: calc(560px + var(--space-6)); }
	.list-search { flex: 1 1 240px; min-inline-size: min(100%, 240px); }
	#table-pattern .ny-table { min-width: 0; }
	#table-pattern .ny-table :is(th, td) { vertical-align: middle; }
	#table-pattern .ny-table :is(th, td):first-child {
		width: calc(var(--tap) + 2 * var(--space-2));
		padding: var(--space-1) var(--space-2);
	}
	#table-pattern .ny-choice { justify-content: center; }
	#sort-title { padding-inline: 0; }
	#table-pattern .ny-table :is(th, td):last-child { white-space: nowrap; }
	#table-pattern .ny-table th[scope='row'] { overflow-wrap: anywhere; }
</style>
