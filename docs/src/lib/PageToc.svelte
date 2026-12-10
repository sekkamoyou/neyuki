<script lang="ts">
	let { sections, class: extraClass = '' }: {
		sections: readonly (readonly [id: string, label: string])[]
		class?: string
	} = $props()
</script>

<nav class={['page-toc', extraClass]} aria-label="이 페이지 목차">
	<ul>
		{#each sections as [id, label] (id)}
			<li><a class="ny-link" href={'#' + id}>{label}</a></li>
		{/each}
	</ul>
</nav>
