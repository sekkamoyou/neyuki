<script lang="ts">
	import { onMount } from 'svelte';

	let theme: 'light' | 'dark' = 'light';

	function apply(next: 'light' | 'dark') {
		theme = next;
		document.documentElement.dataset.theme = next;
		localStorage.setItem('neyuki-theme', next);
	}

	onMount(() => {
		const stored = localStorage.getItem('neyuki-theme');
		const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
		apply(stored === 'dark' || stored === 'light' ? stored : preferred);
	});
</script>

<button class="theme-toggle" type="button" aria-label="색상 테마 전환" aria-pressed={theme === 'dark'} on:click={() => apply(theme === 'dark' ? 'light' : 'dark')}>
	<span aria-hidden="true">{theme === 'dark' ? 'Dark' : 'Light'}</span>
</button>
