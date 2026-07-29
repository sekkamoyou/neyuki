import neutralSource from '../../../src/scale/_neutral.scss?raw';
import indigoSource from '../../../src/scale/_indigo.scss?raw';
import greenSource from '../../../src/scale/_green.scss?raw';
import redSource from '../../../src/scale/_red.scss?raw';
import semanticSource from '../../../src/semantic/_index.scss?raw';

export type Token = { name: string; value: string };
export type Scale = { name: string; tokens: Token[] };

const tokenPattern = /--([\w-]+):\s*([^;]+);/g;

function parseTokens(source: string, prefix?: string): Token[] {
	return Array.from(source.matchAll(tokenPattern), ([, name, value]) => ({ name: `--${name}`, value: value.trim() }))
		.filter((token) => (prefix ? token.name.startsWith(prefix) : true))
		.filter((token) => !token.name.endsWith('-rgb'));
}

function sourceForTheme(source: string, selector: string): string {
	const start = source.indexOf(selector);
	if (start === -1) return '';
	const blockStart = source.indexOf('{', start);
	let depth = 0;
	for (let i = blockStart; i < source.length; i += 1) {
		if (source[i] === '{') depth += 1;
		if (source[i] === '}') depth -= 1;
		if (depth === 0) return source.slice(blockStart + 1, i);
	}
	return '';
}

export const scales: Scale[] = [
	{ name: 'Neutral', tokens: parseTokens(neutralSource, '--ny-n-') },
	{ name: 'Indigo', tokens: parseTokens(indigoSource, '--ny-indigo-') },
	{ name: 'Green', tokens: parseTokens(greenSource, '--ny-green-') },
	{ name: 'Red', tokens: parseTokens(redSource, '--ny-red-') }
];

export const semanticNames = [
	'--canvas', '--card', '--card-2', '--plate', '--ink', '--ink-2', '--ink-3', '--hair', '--hair-2', '--accent', '--accent-soft', '--pro', '--con'
];

export const semanticLight = parseTokens(sourceForTheme(semanticSource, ":root[data-theme='light']"))
	.filter((token) => semanticNames.includes(token.name));
export const semanticDark = parseTokens(sourceForTheme(semanticSource, ":root[data-theme='dark']"))
	.filter((token) => semanticNames.includes(token.name));

export const semanticMap = semanticNames.map((name) => ({
	name,
	light: semanticLight.find((token) => token.name === name)?.value ?? 'source pending',
	dark: semanticDark.find((token) => token.name === name)?.value ?? 'source pending'
}));
