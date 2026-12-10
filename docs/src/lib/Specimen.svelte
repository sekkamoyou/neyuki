<script lang="ts">
	import type { Snippet } from 'svelte'

	let { classes, layout = 'row', children }: {
		classes: string
		layout?: 'row' | 'stack' | 'stretch'
		children: Snippet
	} = $props()
</script>

<div class="specimen">
	<p class="specimen-meta"><code>{classes}</code></p>
	<div class="demo" class:demo--stack={layout !== 'row'} class:demo--stretch={layout === 'stretch'}>
		{@render children()}
	</div>
</div>
