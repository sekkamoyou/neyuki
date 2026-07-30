<script lang="ts">
	import { onMount } from 'svelte'

	// data-theme 을 명시로 박는다. 시스템 설정과 싸우지 않게 하는 것은
	// 토큰 쪽 :not([data-theme='light']) 가 담당한다.
	let theme = $state<'light' | 'dark'>('light')

	function apply(next: 'light' | 'dark') {
		theme = next
		document.documentElement.dataset.theme = next
		localStorage.setItem('neyuki-theme', next)
	}

	onMount(() => {
		const stored = localStorage.getItem('neyuki-theme')
		const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
		apply(stored === 'dark' || stored === 'light' ? stored : preferred)
	})
</script>

<button
	class="ny-button ny-button--secondary ny-button--sm"
	type="button"
	aria-label="색상 테마 전환"
	aria-pressed={theme === 'dark'}
	onclick={() => apply(theme === 'dark' ? 'light' : 'dark')}
>
	{theme === 'dark' ? 'Dark' : 'Light'}
</button>
