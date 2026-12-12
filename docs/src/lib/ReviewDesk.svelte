<script lang="ts">
	import { ArrowDown, ArrowUp } from '@lucide/svelte'

	const documents = [
		{ title: '겨울 산책길의 기록', author: '김지우', date: '12월 12일', mine: true, status: '검토 중' },
		{ title: '첫눈이 내린 날의 사진을 정리하는 법', author: '이서진', date: '12월 11일', mine: false, status: '수정 요청' },
		{ title: '도쿄의 작은 서점들 — 冬の本棚', author: '박윤서', date: '12월 9일', mine: false, status: '승인' },
		{ title: '12월 편집 일정과 원고 마감 안내', author: '장현', date: '12월 7일', mine: true, status: '검토 중' }
	]
	let query = $state('')
	let mine = $state(false)
	let newest = $state(true)
	let search: HTMLInputElement
	const matches = $derived.by(() => {
		const term = query.trim().normalize().toLowerCase()
		const filtered = documents.filter(doc =>
			(!mine || doc.mine) && [doc.title, doc.author].some(value => value.toLowerCase().includes(term))
		)
		return newest ? filtered : filtered.reverse()
	})
</script>

<p>제목이나 작성자로 문서를 찾고, 내가 검토할 문서만 모아 볼 수 있습니다. 정렬 순서를 바꿔도 검색어와 필터는 유지됩니다.</p>
<div class="desk ny-stack">
	<div class="tools ny-actions">
		<label class="ny-field">
			<span class="ny-field__label">문서 검색</span>
			<input class="ny-input" type="search" placeholder="제목 또는 작성자" bind:this={search} bind:value={query} />
		</label>
		<div class="ny-actions">
			<button class="ny-chip" type="button" aria-pressed={mine} onclick={() => mine = !mine}>내 담당</button>
			<button class="ny-button ny-button--secondary" type="button" onclick={() => newest = !newest}>
				{#if newest}<ArrowDown class="ny-icon" aria-hidden="true" />최신순{:else}<ArrowUp class="ny-icon" aria-hidden="true" />오래된순{/if}
			</button>
		</div>
	</div>
	<p class="ny-caption" role="status">문서 {matches.length}개 · {newest ? '최신순' : '오래된순'}</p>
	{#if matches.length}
		<ul class="ny-list--compact" aria-label="검토 문서">
			{#each matches as doc (doc.title)}
				<li class="ny-list-row">
					<div>
						<h3 class="ny-card-title">{doc.title}</h3>
						<p class="ny-caption">{doc.author} · {doc.date}</p>
					</div>
					<span class="ny-badge" class:ny-badge--warn={doc.status === '수정 요청'} class:ny-badge--ok={doc.status === '승인'}>{doc.status}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="ny-empty">
			<h3>조건에 맞는 문서가 없습니다</h3>
			<button class="ny-button ny-button--secondary" type="button" onclick={() => { query = ''; mine = false; search.focus() }}>검색과 필터 초기화</button>
		</div>
	{/if}
</div>
<p class="note">검토 중인 문서는 중립색으로 표시합니다. 수정 요청과 승인에만 상태 색을 쓰고, 배지에 상태 이름을 함께 표시합니다.</p>

<style>
	.desk { background: var(--bg); padding: var(--gutter); border-radius: var(--radius); }
	.tools { align-items: end; gap: var(--space-3); }
	.tools label { flex: 1 1 240px; }
	.tools .ny-button { width: 8em; }
	.ny-caption { color: var(--text-2); }
	ul { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); }
	li:last-child { border-bottom: 0; }
	h3 + p { margin-top: var(--space-1); }
	@media (max-width: 575px) {
		.desk, .ny-list-row { padding-inline: var(--space-3); }
		.ny-list-row { flex-wrap: wrap; gap: var(--space-2); }
		.ny-list-row > div { flex: 1 1 10em; }
	}
</style>
