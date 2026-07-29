<script lang="ts">
	import '../app.scss';
	import ThemeToggle from '$lib/ThemeToggle.svelte';
	import { routes } from '$lib/nav';
	import { page } from '$app/stores';
</script>

<div class="docs-shell">
	<a class="skip-link" href="#content">본문으로 이동</a>
	<header class="site-header">
		<a class="brand" href="/">
			<span>Neyuki</span>
			<small>根雪 system</small>
		</a>
		<div class="nav-row">
			<nav class="site-nav" aria-label="문서">
				{#each routes as route}
					{@const current = route.href === '/' ? $page.url.pathname === '/' : $page.url.pathname.startsWith(route.href)}
					<a href={route.href} aria-current={current ? 'page' : undefined}>{route.label}</a>
				{/each}
			</nav>
			<ThemeToggle />
		</div>
	</header>
	<main id="content" tabindex="-1">
		<slot />
	</main>
</div>
