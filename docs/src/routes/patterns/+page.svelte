<script lang="ts">
	const patterns = [
		['feed-row', 'meta + title + excerpt + optional media', '--card, --ink, --ink-2, --hair', 'Use article/link semantics and preserve heading order.', 'Do not make the whole row a nested interactive trap.'],
		['media-band', 'wide media, caption, optional callout', '--plate, --hair, --r-img', 'Caption media purpose and keep contrast on overlays.', 'Do not crop meaningful content without an alternate.'],
		['spec-list', 'term, value, note rows', '--ink, --ink-3, --hair', 'Use dl/table semantics for real data.', 'Do not encode status by color alone.'],
		['prose', 'article flow with headings, lists, quotes', '--measure, --ink, --accent', 'Keep readable measure and visible link/focus states.', 'Do not center long-form copy.'],
		['work-grid', 'responsive cards for projects', '--card-2, --hair, --accent-soft', 'Cards need unique labels and predictable tab order.', 'Do not rely on masonry ordering for meaning.'],
		['pagination', 'previous/next and page position', '--plate, --accent, --hair', 'Expose current page with aria-current.', 'Do not hide disabled state from assistive tech.'],
		['rating', 'score, label, explanation', '--pro, --con, --ink-2', 'Pair visual score with text summary.', 'Do not imply precision the source does not support.']
	];
</script>

<svelte:head><title>Neyuki — Patterns</title></svelte:head>

<section class="hero">
	<p class="eyebrow">Patterns</p>
	<h1>Reusable anatomy for content surfaces.</h1>
	<p class="lede">Patterns are descriptive recipes, not generated variants. They keep projects aligned while leaving each site room to compose.</p>
</section>

<section class="section">
	<div class="grid">
		{#each patterns as [name, anatomy, tokens, accessibility, dont]}
			<article class="card">
				<h2>{name}</h2>
				<p><strong>Anatomy:</strong> {anatomy}</p>
				<p><strong>Tokens:</strong> <code>{tokens}</code></p>
				<p><strong>Accessibility:</strong> {accessibility}</p>
				<p><strong>Don't:</strong> {dont}</p>
			</article>
		{/each}
	</div>
</section>
