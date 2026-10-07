<script lang="ts">
	// 시스템 층은 CSS 산출물로 가져온다. 문서 사이트 전체가 소비처와
	// 같은 경로를 지나가므로, 문서가 보이면 CSS 전용 경로가 동작한다는
	// 뜻이다. SCSS 경로는 app.scss 가 믹스인을 쓰면서 함께 검증된다.
	// 서체를 먼저 로드한다. neyuki 는 폰트 파일을 배포하지 않는다 — --font 가
	// Pretendard JP 를 선두에 두고 시스템 스택을 폴백으로 남기므로, 로드하는
	// 것은 각 소비자의 몫이다. 문서 사이트도 소비자로서 직접 로드한다.
	import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'

	import '../../../css/index.css'
	import '../app.scss'

	import ThemeToggle from '$lib/ThemeToggle.svelte'
	import { routes } from '$lib/nav'
	import { page } from '$app/stores'
	import { afterNavigate } from '$app/navigation'

	let { children } = $props()
	let navOpen = $state(false)
	let navToggle: HTMLButtonElement
	const currentRoute = $derived(routes.find(route => route.href.replace(/\/$/, '') === $page.url.pathname.replace(/\/$/, '')) ?? routes[0])
	afterNavigate(() => { navOpen = false })
</script>

<svelte:head><title>{currentRoute.label} · neyuki</title></svelte:head>
<svelte:window onkeydown={(event) => { if(event.key === 'Escape' && navOpen) { navOpen = false; navToggle.focus() } }} />

<div class="docs-shell">
	<a class="skip-link" href="#content">본문으로 이동</a>

	<header class="site-header ny-material--veil">
		<div class="header-top">
		<a class="brand" href="/">
			<span>neyuki</span>
			<small>根雪 system</small>
		</a>
		<ThemeToggle />
		</div>
		<button class="ny-button ny-button--outline docs-nav-toggle" type="button" bind:this={navToggle} aria-expanded={navOpen} aria-controls="docs-navigation" onclick={() => navOpen = !navOpen}>문서 · {currentRoute.label}<span aria-hidden="true">{navOpen ? '−' : '+'}</span></button>

			<nav class="site-nav" id="docs-navigation" data-open={navOpen} aria-label="문서">
				{#each routes as route (route.href)}
					{@const current =
						route.href === '/'
							? $page.url.pathname.replace(/\/$/, '') === ''
							: $page.url.pathname.startsWith(route.href)}
					<a
						class="ny-chip ny-chip--sm"
						href={route.href}
						aria-current={current ? 'page' : undefined}>{route.label}</a
					>
				{/each}
			</nav>
	</header>

	<main id="content" tabindex="-1">
		{@render children()}
	</main>
</div>
