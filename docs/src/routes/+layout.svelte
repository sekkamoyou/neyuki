<script lang="ts">
	// 배포 CSS는 문서에서 사용하고, SCSS 믹스인은 app.scss에서 사용합니다.
	// neyuki는 폰트 파일을 배포하지 않으므로 문서 사이트에서 Pretendard JP를 불러옵니다.
	import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'

	import '../../../css/index.css'
	import '../app.scss'

	import ThemeToggle from '$lib/ThemeToggle.svelte'
	import { routeGroups, routes } from '$lib/nav'
	import { page } from '$app/stores'
	import { afterNavigate } from '$app/navigation'
	import { base } from '$app/paths'

	let { children } = $props()
	let navOpen = $state(false)
	let navToggle: HTMLButtonElement
	const currentRoute = $derived(routes.find(route => route.id === $page.route.id))
	const currentLabel = $derived(currentRoute?.label ?? routes[0].label)
	afterNavigate(() => { navOpen = false })
</script>

<svelte:head><title>{currentLabel} · neyuki</title></svelte:head>
<svelte:window onkeydown={(event) => { if(event.key === 'Escape' && navOpen) { navOpen = false; navToggle.focus() } }} />

<div class="docs-shell">
	<a class="skip-link" href="#content">본문으로 이동</a>

	<header class="site-header ny-material--veil">
		<div class="header-top">
		<a class="brand" href="{base}/">
			<span>neyuki</span>
			<small>根雪 system</small>
		</a>
		<ThemeToggle />
		</div>
		<button class="ny-button ny-button--outline docs-nav-toggle" type="button" bind:this={navToggle} aria-expanded={navOpen} aria-controls="docs-navigation" onclick={() => navOpen = !navOpen}>문서 · {currentLabel}<span aria-hidden="true">{navOpen ? '−' : '+'}</span></button>

		<nav class="site-nav" id="docs-navigation" data-open={navOpen} aria-label="문서">
			{#each routeGroups as group (group.label)}
				<div class="site-nav-group">
					<p class="site-nav-label">{group.label}</p>
					{#each group.routes as route (route.id)}
						<a class="ny-chip ny-chip--sm" href={base + (route.id === '/' ? '/' : route.id + '/')}
							aria-current={route === currentRoute ? 'page' : undefined}>{route.label}</a>
					{/each}
				</div>
			{/each}
		</nav>
	</header>

	<main id="content" tabindex="-1">
		{@render children()}
	</main>
</div>
