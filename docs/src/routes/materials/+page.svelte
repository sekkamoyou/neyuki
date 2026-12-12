<script lang="ts">
	let solid = $state(false)
	let open = $state(true)
	let veilStrength = $state(100)
	let trigger: HTMLButtonElement
	const probes = [
		{ id: 'original', title: '원본 배경', detail: '색 띠, 가는 선, 글자가 있는 비교 기준입니다.' },
		{ id: 'opacity', title: '불투명도만', detail: 'Veil과 같은 표면색과 불투명도를 적용하고 배경은 흐리지 않습니다.' },
		{ id: 'blur', title: '흐림만', detail: '투명한 면에 12px 흐림만 적용합니다.' },
		{ id: 'veil', title: 'neyuki Veil', detail: '기본 불투명도는 라이트 96%, 다크 94%입니다. 12px 흐림을 함께 적용합니다.' }
	]
	function closeOnEscape(event: KeyboardEvent) {
		if (event.key === 'Escape' && open && event.target instanceof Node && trigger?.closest('section')?.contains(event.target)) {
			open = false
			trigger?.focus()
		}
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

<section class="section page-intro">
	<h1>Materials</h1>
	<p class="lede">표면 재질은 색과 불투명도로 작업 공간의 바탕, 콘텐츠, 오버레이를 구분합니다. 바탕과 콘텐츠는 텍스트를 읽을 수 있는 대비를 유지하고, 메뉴처럼 잠시 열리는 면에는 높은 불투명도와 배경 흐림을 함께 적용합니다.</p>
</section>

<section class="section material-comparison" data-material={solid ? 'solid' : undefined}>
	<h2>같은 작업 화면, 다른 표면</h2>
	<p>적용 전 화면은 불투명한 면을, 적용 후 화면은 Ground·Layer·Veil을 사용합니다. 문서 옵션을 열면 콘텐츠 위에 겹치는 두 표면을 비교할 수 있습니다.</p>
	<label class="solid-control ny-choice"><input id="materials-solid" class="ny-checkbox" type="checkbox" bind:checked={solid} /> 불투명 표면으로 비교</label>
	<button id="materials-toggle" class="ny-button ny-button--secondary" bind:this={trigger} aria-expanded={open} aria-controls="materials-before-overlay materials-after-overlay" onclick={() => open = !open}>{open ? '문서 옵션 예시 닫기' : '문서 옵션 예시 열기'}</button>
	<div class="scene-grid">
		{#each ['before', 'after'] as version}
			<article id={`materials-${version}`} class="workspace" class:ny-material--ground={version === 'after'}>
				<p class="material-label">{version === 'before' ? '적용 전' : '적용 후'}</p>
				<header class="workspace-header"><h3>12월 배포 점검</h3><span class="ny-badge">3개 문서</span></header>
				<div id={`materials-${version}-layer`} class="workspace-content" class:ny-material--layer={version === 'after'}>
					<p class="material-label">{version === 'after' ? 'Layer' : '불투명 콘텐츠'}</p>
					<h4>검토할 항목</h4>
					<p class="intro">배포 전에 확인할 디자인 변경 사항을 모았어요.</p>
					<ul class="notes"><li><strong>화면의 기본 구조</strong><span>오늘 · 초안 정리</span></li><li><strong>표면과 경계</strong><span>어제 · 검토 완료</span></li><li><strong>다음 작업</strong><span>월요일 · 기록 중</span></li></ul>
					<aside id={`materials-${version}-overlay`} class="veil-sample" class:ny-material--veil={version === 'after'} hidden={!open} aria-label={`${version === 'before' ? '적용 전' : '적용 후'} 문서 옵션 외형 예시`}>
						<p class="material-label">{version === 'after' ? 'Veil' : '불투명 표면'}</p>
						<strong>문서 옵션</strong>
						<ul><li>새 탭에서 열기</li><li>링크 복사</li><li>보관함으로 이동</li></ul>
					</aside>
				</div>
			</article>
		{/each}
	</div>
	<p class="ny-field__hint">문서 옵션을 열어 뒤쪽 표면이 비치는 정도를 비교해 보세요. Escape로 닫을 수 있습니다.</p>
</section>

<section class="section material-comparison" data-material={solid ? 'solid' : undefined}>
	<h2>불투명도와 흐림 비교</h2>
	<p>네 표본은 같은 배경을 사용합니다. 농도를 낮추면 배경색과 선이 더 잘 보입니다. Veil은 흐림을 더해 배경의 윤곽을 부드럽게 합니다.</p>
	<div class="ny-field probe-control">
		<div class="ny-field__meta">
			<label class="ny-field__label" for="veil-strength">Veil 농도</label>
			<span class="ny-field__hint" aria-hidden="true">{veilStrength}%</span>
		</div>
		<input id="veil-strength" type="range" min="70" max="100" bind:value={veilStrength} disabled={solid} aria-describedby="veil-strength-hint" aria-controls="probe-opacity-surface probe-veil-surface" />
		<p class="ny-field__hint" id="veil-strength-hint">100%는 기본 농도입니다. 불투명 표면으로 전환하면 농도 조정이 꺼집니다.</p>
	</div>
	<div class="probe-grid" style:--probe-strength={`${veilStrength}%`}>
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

<section class="section">
	<h2>필요한 면에만 적용</h2>
	<ul class="list">
		<li><code>ny-material--ground</code>는 작업 공간의 불투명한 바탕에 은은한 그라데이션을 더합니다.</li>
		<li><code>ny-material--layer</code>는 Ground 위의 콘텐츠 면에 적용합니다. 배경은 흐리지 않고 바탕색이 약하게 비칩니다.</li>
		<li><code>ny-material--veil</code>은 메뉴처럼 작은 오버레이에 적용합니다. 높은 불투명도와 12px 흐림으로 뒤쪽 요소를 덜 두드러지게 표시합니다.</li>
	</ul>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
	<pre tabindex="0" role="region" aria-label="Ground, Layer, Veil 적용 HTML"><code>{`<div class="ny-material--ground">
  <main class="ny-material--layer">콘텐츠</main>
  <div class="ny-menu ny-material--veil">팝오버</div>
</div>`}</code></pre>
	<p>기본 컴포넌트에는 불투명한 표면을 사용합니다. 재질 클래스는 표면 효과만 바꾸므로 배치, 여백, 테두리와 팝오버 동작은 프로젝트에서 정합니다.</p>
</section>

<section class="section">
	<h2>불투명 표면으로 전환</h2>
	<p>브라우저가 흐림을 지원하지 않으면 Veil은 불투명한 표면으로 표시됩니다. 투명도 줄이기를 켜거나 강제 색상 모드를 사용하면 색 번짐과 흐림을 없애고, 강제 색상 모드에서는 시스템의 Canvas와 CanvasText 색을 사용합니다.</p>
	<p>프로젝트에서 불투명한 표면을 지정하려면 문서 루트, 상위 요소 또는 재질 요소에 <code>data-material="solid"</code>를 추가합니다. Ground는 기본 바탕색으로, Layer와 Veil은 불투명한 표면색으로 표시됩니다.</p>
</section>

<style>
	.material-comparison { container-type: inline-size; }
	.material-label { font-size: 13.5px; line-height: 1.5; font-weight: 600; color: var(--text-2); }
	.solid-control { display: flex; align-items: center; gap: var(--space-2); }
	#materials-toggle { justify-self: start; white-space: normal; }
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
	.probe-control { max-inline-size: var(--measure); }
	.probe-control input { appearance: auto; min-height: var(--tap); width: 100%; accent-color: var(--accent); }
	.probe-stage { position: relative; isolation: isolate; display: grid; min-height: 210px; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
	.diagnostic { position: absolute; inset: 0; display: grid; place-items: center; background: repeating-linear-gradient(0deg, transparent 0 19px, var(--text) 19px 20px), linear-gradient(110deg, var(--accent) 0 33%, var(--ok) 33% 66%, var(--warn) 66%); }
	.diagnostic span { font-size: clamp(1.5rem, 4vw, 2.5rem); font-weight: 800; letter-spacing: .04em; color: var(--text); }
	.probe-surface { z-index: 1; margin: var(--space-5); padding: var(--space-4); display: flex; flex-direction: column; justify-content: center; gap: var(--space-2); border: 1px solid var(--border); border-radius: var(--radius); }
	.opacity-only { background: var(--material-veil); }
	.blur-only { background: transparent; -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
	@supports (color: color-mix(in srgb, black, transparent)) {
		.probe-grid { --probe-veil: color-mix(in srgb, var(--material-veil) var(--probe-strength), transparent); }
		.opacity-only, .probe-surface.ny-material--veil { --material-veil: var(--probe-veil); }
	}
	@supports not (color: color-mix(in srgb, black, transparent)) {
		.probe-control { display: none; }
	}
	:global([data-material='solid']) .blur-only, :global([data-material='solid']) .opacity-only,
	.blur-only:global([data-material='solid']), .opacity-only:global([data-material='solid']) { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
	@media (prefers-reduced-transparency: reduce) {
		.probe-control { display: none; }
		.blur-only, .opacity-only { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
	}
	@media (forced-colors: active) {
		.probe-control { display: none; }
		.blur-only, .opacity-only { background: Canvas; color: CanvasText; border-color: CanvasText; -webkit-backdrop-filter: none; backdrop-filter: none; }
	}
	@container (max-width: 719px) { .scene-grid, .probe-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
