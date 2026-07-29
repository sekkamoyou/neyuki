<script lang="ts">
	import { scales, semanticMap } from '$lib/tokens';
</script>

<svelte:head><title>Neyuki — Tokens</title></svelte:head>

<section class="hero">
	<p class="eyebrow">Tokens</p>
	<h1>Live CSS variables, not a copied registry.</h1>
	<p class="lede">이 페이지는 Sass 파일을 raw source로 읽어 scale과 semantic mapping을 보여주고, 실제 swatch는 현재 CSS custom property 값으로 렌더링한다. 상단 토글로 light/dark semantic 결과를 확인한다.</p>
</section>

<section class="section">
	<h2>Scale swatches</h2>
	{#each scales as scale}
		<section class="card" aria-labelledby={scale.name}>
			<h3 id={scale.name}>{scale.name}</h3>
			<div class="token-grid">
				{#each scale.tokens as token}
					<div class="swatch" style={`--swatch: var(${token.name})`}>
						<div class="swatch-chip" aria-hidden="true"></div>
						<code>{token.name}</code>
						<small>{token.value}</small>
					</div>
				{/each}
			</div>
		</section>
	{/each}
</section>

<section class="section">
	<h2>Semantic mapping</h2>
	<p class="lede">Public semantic names are unprefixed. Scale tokens keep the <code>--ny-*</code> prefix.</p>
	<table>
		<thead><tr><th>Semantic</th><th>Light source</th><th>Dark source</th><th>Live</th></tr></thead>
		<tbody>
			{#each semanticMap as token}
				<tr>
					<td><code>{token.name}</code></td>
					<td><code>{token.light}</code></td>
					<td><code>{token.dark}</code></td>
					<td><span class="swatch" style={`--swatch: var(${token.name}); width: 12rem`}><span class="swatch-chip" aria-hidden="true"></span></span></td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>
