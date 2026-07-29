<svelte:head><title>Neyuki — Conventions</title></svelte:head>

<section class="hero">
	<p class="eyebrow">Conventions</p>
	<h1>Shared rules across web projects.</h1>
	<p class="lede">Neyuki keeps a narrow public surface: scale tokens, semantic tokens, type mixins, and a small set of content patterns.</p>
</section>

<section class="section">
	<h2>Rules</h2>
	<ul class="list">
		<li><strong>rem rule</strong>: <code>html</code> is 62.5%, so <code>1rem = 10px</code>. Use rem only for font-relative dimensions; use px for container, measure, media, border, spacing, and fixed dimensions.</li>
		<li><strong>Grid rule</strong>: 12-column grids use <code>repeat(12, minmax(0, 1fr))</code>. A bare <code>1fr</code> track can honor min-content sizing and overflow.</li>
		<li><strong>Semantic first</strong>: components use <code>--canvas</code>, <code>--card</code>, <code>--ink</code>, <code>--accent</code>. Scale <code>--ny-*</code> stays implementation detail except swatches and one-off charts.</li>
		<li><strong>Dark mode</strong>: components do not branch on theme. They consume semantic tokens and inherit the Sass light/dark mapping from <code>[data-theme]</code>.</li>
		<li><strong>Interaction</strong>: transitions default to 140ms; prefer border color, opacity, and small translate changes. Reduced motion removes duration, and every control keeps an accent focus ring.</li>
		<li><strong>Accent limits</strong>: reserve <code>--accent</code> for links, focus, current/selected state, and one primary action. Use <code>--accent-soft</code> for quiet backgrounds.</li>
		<li><strong>Image policy</strong>: use <code>--r-img</code>, meaningful alt/captions for content images, and no text-baked or meaningfully cropped images without an alternate.</li>
		<li><strong>BEM-ish classes</strong>: layout <code>l-</code>, component <code>c-</code>, utility <code>u-</code>. Keep Sass nesting shallow.</li>
		<li><strong>No token forks</strong>: docs may parse Sass source, but must not introduce JSON token truth.</li>
	</ul>
</section>
