<svelte:head><title>Neyuki — Type</title></svelte:head>

<section class="hero type-hero">
	<p class="eyebrow">Type</p>
	<h1>雪が積もる朝、quiet systems remain legible.</h1>
	<p class="lede">Japanese and English copy share one system font stack. Headings keep tight tracking and balanced wrapping; body text keeps generous line-height for long reading.</p>
</section>

<section class="section">
	<h2>Specimens</h2>
	<div class="grid">
		<article class="card specimen-ja"><p class="eyebrow">Japanese</p><h3>根雪は季節を越えて残る雪。</h3><p>読み物の密度を保ちながら、余白と線で静かな階層をつくる。</p></article>
		<article class="card specimen-en"><p class="eyebrow">English</p><h3>Interface snowpack for local publishing.</h3><p>Calm contrast, compact navigation, and readable prose support editorial and app interfaces.</p></article>
	</div>
</section>

<section class="section">
	<h2>Mixin scale</h2>
	<table>
		<thead><tr><th>Mixin</th><th>Size / line / weight</th><th>Use</th></tr></thead>
		<tbody>
			<tr><td><code>display-lede</code></td><td><code>clamp(23px, 3.2vw, 34px) / 1.12 / 600</code></td><td>Landing lede only.</td></tr>
			<tr><td><code>page-title</code></td><td><code>clamp(26px, 3.6vw, 37px) / 1.16 / 600</code></td><td>Route h1.</td></tr>
			<tr><td><code>section-title</code></td><td><code>20px / 1.35 / 600</code></td><td>Major h2.</td></tr>
			<tr><td><code>feed-title</code></td><td><code>17px / 1.3 / 600</code></td><td>Feed row headline.</td></tr>
			<tr><td><code>card-title</code></td><td><code>16px / 1.25 / 600</code></td><td>Card h3.</td></tr>
			<tr><td><code>article-body</code></td><td><code>17px / 1.78 / 400</code></td><td>Long prose.</td></tr>
			<tr><td><code>ui-body</code></td><td><code>15px / 1.6 / 400</code></td><td>Default UI.</td></tr>
			<tr><td><code>caption</code></td><td><code>13.5px / 1.5 / 400</code></td><td>Secondary notes.</td></tr>
			<tr><td><code>meta-label</code></td><td><code>11px mono / 1.4 / 400</code></td><td>Labels.</td></tr>
			<tr><td><code>data-value</code></td><td><code>24px mono / 1.15 / 500</code></td><td>Numbers and specs.</td></tr>
		</tbody>
	</table>
</section>
