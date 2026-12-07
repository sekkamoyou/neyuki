export const routeGroups = [
	{ label: '기초', routes: [
		{ id: '/', label: 'Overview' },
		{ id: '/tokens', label: 'Tokens' },
		{ id: '/materials', label: 'Materials' },
		{ id: '/type', label: 'Type' }
	] },
	{ label: '컴포넌트', routes: [
		{ id: '/primitives', label: 'Primitives' },
		{ id: '/navigation', label: 'Navigation' },
		{ id: '/icons', label: 'Icons' }
	] },
	{ label: '패턴과 배치', routes: [
		{ id: '/patterns', label: 'Patterns' },
		{ id: '/layout', label: 'Layout' },
		{ id: '/content', label: 'Content' }
	] },
	{ label: '안내', routes: [
		{ id: '/conventions', label: 'Conventions' },
		{ id: '/figma', label: 'Figma' },
		{ id: '/smoke', label: 'Smoke' }
	] }
]

export const routes = routeGroups.flatMap(group => group.routes)
