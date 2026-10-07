<script lang="ts">
	let solid = $state(false)
	let open = $state(true)
	let trigger: HTMLButtonElement
	const probes = [
		{ id: 'original', title: '원본 배경', detail: '색 띠·가는 선·글자의 원래 모습' },
		{ id: 'opacity', title: '불투명도만', detail: 'Veil과 같은 표면색, 흐림 없음' },
		{ id: 'blur', title: '흐림만 · 설명용', detail: '투명한 면에 12px 흐림. 제품 재질이 아니다.' },
		{ id: 'veil', title: '실제 neyuki Veil', detail: '라이트 96% · 다크 94% 표면색 + 12px 흐림' }
	]
	function closeOnEscape(event: KeyboardEvent) {
		if (event.key === 'Escape' && open && event.target instanceof Node && trigger?.closest('section')?.contains(event.target)) {
			open = false
			trigger?.focus()
		}
	}
</script>

<svelte:window onkeydown={closeOnEscape} />


<section class="section">
	<p class="eyebrow">Materials</p>
	<h1>차분한 표면의 깊이</h1>
	<p class="lede">neyuki의 차가운 중성색과 옅은 색 번짐으로 바탕·콘텐츠·일시적 표면을 구분한다. 바탕과 콘텐츠는 읽기 대비를 유지하고, 잠깐 떠 있는 면에는 높은 불투명도와 배경 흐림을 함께 쓴다.</p>
</section>

<section class="section ny-stack" data-material={solid ? 'solid' : undefined}>
	<h2>같은 작업 화면, 다른 표면</h2>
	<p>적용 전은 불투명한 면, 적용 후는 Ground·Layer·Veil을 사용한다. 문서 옵션을 열어 콘텐츠 위에 겹치는 표면을 비교한다.</p>
	<label class="solid-control ny-choice"><input id="materials-solid" class="ny-checkbox" type="checkbox" bind:checked={solid} /> 불투명 표면으로 비교</label>
	<button id="materials-toggle" class="ny-button ny-button--secondary" bind:this={trigger} aria-expanded={open} aria-controls="materials-before-overlay materials-after-overlay" onclick={() => open = !open}>{open ? '문서 옵션 예시 닫기' : '문서 옵션 예시 열기'}</button>
	<div class="scene-grid">
		{#each ['before', 'after'] as version}
			<article id={`materials-${version}`} class="workspace" class:ny-material--ground={version === 'after'}>
				<p class="eyebrow">{version === 'before' ? 'Before · 적용 전' : 'After · 적용 후'}</p>
				<header class="workspace-header"><h3>이번 주의 기록</h3><span class="ny-badge">3개 문서</span></header>
				<div id={`materials-${version}-layer`} class="workspace-content" class:ny-material--layer={version === 'after'}>
					<p class="eyebrow">{version === 'after' ? 'Layer · 콘텐츠' : '불투명 콘텐츠'}</p>
					<h4>작업 노트</h4>
					<p class="intro">작은 결정을 모아 다음 작업의 바탕으로 남긴다.</p>
					<ul class="notes"><li><strong>화면의 기본 구조</strong><span>오늘 · 초안 정리</span></li><li><strong>표면과 경계</strong><span>어제 · 검토 완료</span></li><li><strong>다음 작업</strong><span>월요일 · 기록 중</span></li></ul>
					<aside id={`materials-${version}-overlay`} class="veil-sample" class:ny-material--veil={version === 'after'} hidden={!open} aria-label={`${version === 'before' ? '적용 전' : '적용 후'} 문서 옵션 외형 예시`}>
						<p class="eyebrow">{version === 'after' ? 'Veil' : '불투명 표면'} · 외형 예시</p>
						<strong>문서 옵션</strong>
						<ul><li>새 탭에서 열기</li><li>링크 복사</li><li>보관함으로 이동</li></ul>
					</aside>
				</div>
			</article>
		{/each}
	</div>
	<p class="ny-field__hint">옵션 목록은 외형을 보여 주는 예시다. 열기·닫기 버튼으로 비교하고 Escape로 닫을 수 있다.</p>
	<h2>무엇이 배경을 부드럽게 만드는가</h2>
	<p>네 칸은 같은 배경을 사용한다. 불투명도만 적용하면 선의 윤곽이 남고, 흐림은 윤곽을 퍼뜨린다. 실제 Veil은 둘을 함께 사용하며 앞의 글자는 선명하게 유지한다.</p>
	<div class="probe-grid">
		{#each probes as probe}
			<figure id={`probe-${probe.id}`}>
				<figcaption><h3>{probe.title}</h3><p>{probe.detail}</p></figcaption>
				<div class="probe-stage">
					<div class="diagnostic" aria-hidden="true"><span>NEYUKI</span></div>
					{#if probe.id !== 'original'}
						<div id={`probe-${probe.id}-surface`} class="probe-surface" class:opacity-only={probe.id === 'opacity'} class:blur-only={probe.id === 'blur'} class:ny-material--veil={probe.id === 'veil'}><strong>선명한 앞면</strong><span>문서 옵션</span></div>
					{/if}
				</div>
			</figure>
		{/each}
	</div>
</section>

<section class="section ny-prose">
	<h2>필요한 면에만 적용</h2>
	<ul>
		<li><code>ny-material--ground</code>: 불투명한 작업 공간 바탕에 넓고 고정된 색 번짐을 더한다.</li>
		<li><code>ny-material--layer</code>: Ground 위의 콘텐츠 면에만 쓴다. 배경 흐림 없이 바탕색을 옅게 통과시킨다.</li>
		<li><code>ny-material--veil</code>: 메뉴 같은 작은 오버레이에 쓴다. 높은 불투명도와 12px 흐림으로 뒤의 형태를 누른다.</li>
	</ul>
	<pre><code>{`<div class="ny-material--ground">
  <main class="ny-material--layer">콘텐츠</main>
  <div class="ny-menu ny-material--veil">팝오버</div>
</div>`}</code></pre>
	<p>기존 컴포넌트는 기본 불투명 표면을 유지한다. 이 클래스는 재질만 바꾸므로 배치, 여백, 테두리와 팝오버 동작은 소비자가 정한다.</p>
	<h2>불투명 표면으로 전환</h2>
	<p>흐림을 지원하지 않는 브라우저에서 Veil은 불투명한 표면을 사용한다. 투명도 줄이기 설정과 강제 색상 모드에서는 모든 재질의 색 번짐과 흐림을 없앤다. 강제 색상 모드는 시스템의 Canvas·CanvasText 색을 따른다.</p>
	<p>제품 설정에서는 <code>data-material="solid"</code>를 문서 루트, 조상 또는 재질 요소 자체에 붙인다. Ground는 바탕색, Layer와 Veil은 불투명한 표면색으로 바뀐다.</p>
</section>

<style>
	.solid-control { display: flex; align-items: center; gap: var(--space-2); }
	#materials-toggle { align-self: start; white-space: normal; }
	.scene-grid, .probe-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }
	.workspace { padding: var(--space-4); border: 1px solid var(--border); border-radius: var(--radius); min-width: 0; }
	.workspace:not(.ny-material--ground) { background: var(--material-ground); }
	.workspace-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding-bottom: var(--space-4); }
	.workspace h3, .workspace h4 { margin: 0; }
	.workspace-content { position: relative; padding: var(--space-4); border: 1px solid var(--border); border-radius: var(--radius); }
	.workspace-content:not(.ny-material--layer) { background: var(--surface); }
	.intro { color: var(--text-2); }
	.notes, .veil-sample ul { list-style: none; padding: 0; margin: 0; }
	.notes li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-5); border-bottom: 1px solid var(--border); }
	.notes span { color: var(--text-3); }
	.veil-sample { position: relative; z-index: 1; margin-top: -130px; margin-left: auto; width: min(220px, 100%); box-sizing: border-box; padding: var(--space-4); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-popup); }
	.veil-sample:not(.ny-material--veil) { background: var(--surface); }
	.veil-sample p { margin: 0 0 var(--space-2); }
	.veil-sample li { padding-block: var(--space-2); }
	figure { margin: 0; min-width: 0; }
	figcaption h3 { margin-bottom: var(--space-2); }
	figcaption p { color: var(--text-2); }
	.probe-stage { position: relative; isolation: isolate; display: grid; min-height: 210px; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
	.diagnostic { position: absolute; inset: 0; display: grid; place-items: center; background: repeating-linear-gradient(0deg, transparent 0 19px, var(--text) 19px 20px), linear-gradient(110deg, var(--accent) 0 33%, var(--ok) 33% 66%, var(--warn) 66%); }
	.diagnostic span { font-size: clamp(1.5rem, 4vw, 2.5rem); font-weight: 800; letter-spacing: .04em; color: var(--text); }
	.probe-surface { z-index: 1; margin: var(--space-5); padding: var(--space-4); display: flex; flex-direction: column; justify-content: center; gap: var(--space-2); border: 1px solid var(--border); border-radius: var(--radius); }
	.opacity-only { background: var(--material-veil); }
	.blur-only { background: transparent; -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
	:global([data-material='solid']) .blur-only, :global([data-material='solid']) .opacity-only,
	.blur-only:global([data-material='solid']), .opacity-only:global([data-material='solid']) { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
	@media (prefers-reduced-transparency: reduce) {
		.blur-only, .opacity-only { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
	}
	@media (forced-colors: active) {
		.blur-only, .opacity-only { background: Canvas; color: CanvasText; border-color: CanvasText; -webkit-backdrop-filter: none; backdrop-filter: none; }
	}
	@media (max-width: 700px) { .scene-grid, .probe-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
