<script lang="ts">
	import { afterNavigate, pushState, replaceState } from '$app/navigation'
	import { page } from '$app/state'
	import { tick, type Snippet } from 'svelte'
	import PageToc from './PageToc.svelte'

	type PanelAttributes = {
		id: string
		class: string
		'aria-labelledby'?: string
		role?: 'tabpanel'
		tabindex?: number
		hidden: boolean
	}
	type TabHistory = App.PageState & { docsPageTab?: string }

	let { label, sections, children }: {
		label: string
		sections: readonly (readonly [id: string, label: string])[]
		children: Snippet<[(id: string) => PanelAttributes]>
	} = $props()

	const instanceId = $props.id()
	const tabId = (id: string) => `${instanceId}-tab-${id}`
	let enhanced = $state(false)
	let activeId = $state<string>()
	let strip = $state<HTMLDivElement>()
	let panels: HTMLDivElement
	let showLeftEdge = $state(false)
	let showRightEdge = $state(false)
	let pathname = ''
	let handledHref = ''

	function panel(id: string): PanelAttributes {
		return {
			id,
			class: 'section ny-tabpanel page-tab-panel',
			role: enhanced ? 'tabpanel' : undefined,
			'aria-labelledby': enhanced ? tabId(id) : undefined,
			tabindex: enhanced ? 0 : undefined,
			hidden: enhanced && activeId !== id
		}
	}

	function updateEdges() {
		if (!strip) return
		const { left, right } = strip.getBoundingClientRect()
		const first = strip.firstElementChild?.getBoundingClientRect()
		const last = strip.lastElementChild?.getBoundingClientRect()
		showLeftEdge = Boolean(first && last && Math.min(first.left, last.left) < left - 1)
		showRightEdge = Boolean(first && last && Math.max(first.right, last.right) > right + 1)
	}

	$effect(() => {
		if (!strip) return
		const observer = new ResizeObserver(() => {
			const button = strip?.querySelector<HTMLElement>(':focus') ??
				strip?.querySelector<HTMLElement>('[aria-selected=true]')
			if (button) revealTab(button)
		})
		observer.observe(strip)
		for (const button of strip.children) observer.observe(button)
		updateEdges()
		return () => observer.disconnect()
	})

	function revealTab(button: HTMLElement) {
		if (!strip) return
		const { left, right } = strip.getBoundingClientRect()
		const bounds = button.getBoundingClientRect()
		const style = getComputedStyle(strip)
		const start = left + parseFloat(style.paddingLeft)
		const end = right - parseFloat(style.paddingRight)
		if (bounds.left < start) strip.scrollBy({ left: bounds.left - start })
		else if (bounds.right > end) strip.scrollBy({ left: bounds.right - end })
		updateEdges()
	}

	function moveFocus(event: KeyboardEvent, index: number) {
		if (!strip || event.altKey || event.ctrlKey || event.metaKey) return
		let next: number
		if (event.key === 'Home') next = 0
		else if (event.key === 'End') next = sections.length - 1
		else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
			const rtl = getComputedStyle(strip).direction === 'rtl'
			const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1
			next = (index + step + sections.length) % sections.length
		} else return
		event.preventDefault()
		const button = strip.children[next] as HTMLButtonElement
		button.focus({ preventScroll: true })
	}

	async function showPanel(id: string) {
		const previous = activeId ? document.getElementById(activeId) : null
		const focused = document.activeElement
		const restoreFocus = id !== activeId && focused?.id !== tabId(id) &&
			(previous?.contains(focused) || strip?.contains(focused))
		if (id !== activeId) {
			// 숨기기 전에 모달을 닫아 브라우저의 최상위 레이어와 초점 제한을 해제합니다.
			previous?.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(dialog => dialog.close())
			activeId = id
		}
		await tick()
		if (!panels?.isConnected || activeId !== id) return
		const button = document.getElementById(tabId(id))
		if (!button) return
		if (restoreFocus) button.focus({ preventScroll: true })
		revealTab(button)
	}

	function targetFor(hash: string) {
		let id: string
		try { id = decodeURIComponent(hash.slice(1)) }
		catch { return }
		if (!id || id === 'content') return
		const target = document.getElementById(id)
		const owner = target?.closest('.page-tab-panel')
		if (target && owner?.parentElement === panels) return { target, id: owner.id }
	}

	async function syncLocation(navigation?: string) {
		const url = new URL(location.href)
		if (url.pathname !== pathname || (!navigation && url.href === handledHref)) return
		handledHref = url.href
		const anchor = targetFor(url.hash)
		const saved = (page.state as TabHistory).docsPageTab
		const fallback = saved && sections.some(([id]) => id === saved) ? saved : activeId
		const id = anchor?.id ?? (url.hash && fallback ? fallback : sections[0][0])

		// #content와 이 그룹 밖의 앵커는 열려 있는 패널을 유지합니다.
		await showPanel(id)
		if (!anchor || !panels?.isConnected || location.href !== url.href) return
		if (navigation === 'popstate' || (!navigation && saved === anchor.target.id)) return
		if (anchor.target.id === id) {
			strip?.scrollIntoView({ block: 'start' })
		} else {
			anchor.target.scrollIntoView({ block: 'start' })
		}
	}

	function handleHistory() {
		// SvelteKit이 히스토리 상태를 복원한 뒤 같은 URL의 이벤트를 한 번만 처리합니다.
		requestAnimationFrame(() => { if (panels?.isConnected && enhanced) void syncLocation() })
	}

	function selectTab(id: string) {
		if (id !== activeId) {
			const url = new URL(location.href)
			// 본문 바로가기 등 탭 외부의 주소로 돌아와도 열려 있던 패널을 복원한다.
			if (url.hash && !targetFor(url.hash)) {
				const current: TabHistory = { ...page.state, docsPageTab: activeId }
				replaceState(url, current)
			}
			url.hash = id
			const state: TabHistory = { ...page.state, docsPageTab: id }
			pushState(url, state)
			handledHref = url.href
		}
		void showPanel(id)
	}

	afterNavigate(({ type }) => {
		pathname = location.pathname
		enhanced = true
		void syncLocation(type)
	})
</script>

<svelte:window onhashchange={handleHistory} onpopstate={handleHistory} />

<div class="page-tabs" data-enhanced={enhanced}>
	{#if enhanced}
		<div class="page-tab-strip" class:show-left-edge={showLeftEdge} class:show-right-edge={showRightEdge}>
			<div class="ny-tabs" role="tablist" aria-label={`${label} 섹션`} bind:this={strip} onscroll={updateEdges}>
				{#each sections as [id, tabLabel], index (id)}
					<button
						class="ny-tab"
						type="button"
						role="tab"
						id={tabId(id)}
						aria-controls={id}
						aria-selected={activeId === id}
						tabindex={activeId === id ? 0 : -1}
						onclick={() => selectTab(id)}
						onfocus={(event) => revealTab(event.currentTarget)}
						onkeydown={(event) => moveFocus(event, index)}
					>{tabLabel}</button>
				{/each}
			</div>
		</div>
	{:else}
		<PageToc {sections} />
	{/if}
	<div class="page-tab-panels" bind:this={panels}>
		{@render children(panel)}
	</div>
</div>
