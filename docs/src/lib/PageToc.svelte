<script lang="ts">
	let { sections }: {
		sections: readonly (readonly [id: string, label: string])[]
	} = $props()
	const headingId = $props.id()
</script>

<nav class="page-toc" aria-labelledby={headingId}>
	<h2 id={headingId}>이 페이지에서</h2>
	<ul>
		{#each sections as [id, label] (id)}
			<li><a class="ny-link" href={'#' + id}>{label}</a></li>
		{/each}
	</ul>
</nav>
