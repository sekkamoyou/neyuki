<script lang="ts">
	// 배포 CSS와 SCSS 믹스인의 소비 경로를 문서에서 함께 검증합니다.
	import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'
	import '../../../css/index.css'
	import '../app.scss'

	import ThemeToggle from '$lib/ThemeToggle.svelte'
	import { routeGroups, routes } from '$lib/nav'
	import { page } from '$app/state'
	import { afterNavigate } from '$app/navigation'
	import { base } from '$app/paths'
	import { tick } from 'svelte'

	let { children } = $props()
	let navOpen = $state(false)
	let navToggle: HTMLButtonElement
	let header: HTMLElement
	const currentRoute = $derived(routes.find(route => route.id === page.route.id))
	const currentLabel = $derived(currentRoute?.label ?? routes[0].label)

	afterNavigate(async () => {
		navOpen = false
		await tick()
		if (getComputedStyle(header).position !== 'sticky') return

		const currentLink = header.querySelector('.site-nav [aria-current="page"]')
		if (!currentLink) return

		const viewport = header.getBoundingClientRect()
		const link = currentLink.getBoundingClientRect()
		if (link.top < viewport.top || link.bottom > viewport.bottom) {
			currentLink.scrollIntoView({ block: 'nearest' })
		}
	})

	function closeOnEscape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !navOpen || !navToggle.getClientRects().length) return
		navOpen = false
		navToggle.focus()
	}
</script>

<svelte:head><title>{currentLabel} · neyuki</title></svelte:head>
<svelte:window onkeydown={closeOnEscape} />

<div class="docs-shell">
	<a class="skip-link" href="#content">본문으로 이동</a>

	<header class="site-header" bind:this={header}>
		<div class="header-top">
			<a class="brand" href="{base}/">
				<span>neyuki</span>
				<small lang="ja">根雪</small>
			</a>
			<ThemeToggle />
			<button
				class="ny-button ny-button--outline ny-button--sm docs-nav-toggle"
				type="button"
				bind:this={navToggle}
				aria-expanded={navOpen}
				aria-controls="docs-navigation"
				onclick={() => navOpen = !navOpen}
			>문서</button>
		</div>

		<nav class="site-nav" id="docs-navigation" data-open={navOpen} aria-label="문서">
			{#each routeGroups as group, index (group.label)}
				<div class="site-nav-group" role="group" aria-labelledby={'nav-group-' + index}>
					<p class="site-nav-label" id={'nav-group-' + index}>{group.label}</p>
					{#each group.routes as route (route.id)}
						<a
							class="ny-nav-link"
							href={base + (route.id === '/' ? '/' : route.id + '/')}
							aria-current={route === currentRoute ? 'page' : undefined}
						>{route.label}</a>
					{/each}
				</div>
			{/each}
		</nav>
	</header>

	<main class="docs-main" id="content" tabindex="-1">
		{@render children()}
	</main>
</div>
