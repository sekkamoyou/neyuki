// OpenPencil CLI 실행과 .fig 파일 편집을 지원한다.
// CLI의 실행 파일은 Node를 지정하지만 Bun API를 사용하는 버전이 있어 `--bun`으로 실행한다.

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire, register } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

let outlineLoaderRegistered = false

function firstTtcFace(bytes) {
	if (bytes.toString('ascii', 0, 4) !== 'ttcf') return bytes
	// Menlo.ttc의 첫 번째 서체는 Regular다. 컬렉션을 읽지 못하는 윤곽 추출기에 단일 서체로 전달한다.
	const directory = bytes.readUInt32BE(12)
	const size = 12 + 16 * bytes.readUInt16BE(directory + 4)
	const face = Buffer.concat([bytes.subarray(directory, directory + size), bytes])
	for (let record = 12; record < size; record += 16) {
		const table = face.readUInt32BE(record + 8) + size
		face.writeUInt32BE(table, record + 8)
		if (face.toString('ascii', record, record + 4) !== 'cmap') continue
		// Unicode 매핑을 남기고 OpenType.js가 읽지 못하는 구형 Mac 형식을 건너뛴다.
		const count = face.readUInt16BE(table + 2)
		let kept = 0
		for (let i = 0; i < count; i++) {
			const entry = table + 4 + 8 * i
			if (face.readUInt16BE(table + face.readUInt32BE(entry + 4)) === 6) continue
			face.copy(face, table + 4 + 8 * kept++, entry, entry + 8)
		}
		face.writeUInt16BE(kept, table + 2)
	}
	return face
}

/** 설치된 MCP와 같은 버전의 공식 파일·JSX 저작 API를 쓴다. */
export async function figRuntime() {
	if (!outlineLoaderRegistered) {
		register(new URL('./fig-opentype-loader.mjs', import.meta.url))
		outlineLoaderRegistered = true
	}
	const require = createRequire(realpathSync(execFileSync('which', ['openpencil-mcp'], { encoding: 'utf8' }).trim()))
	const modules = await Promise.all(['io', 'design-jsx', 'figma-api', 'layout', 'canvas', 'text'].map(
		(name) => import(require.resolve(`@open-pencil/core/${name}`))
	))
	const runtime = Object.assign({}, ...modules)
	Object.assign(runtime, await import(require.resolve('@open-pencil/scene-graph')))
	const { withFigExportRuntime } = await import(require.resolve('@open-pencil/core'))
	runtime.withFigExportRuntime = withFigExportRuntime

	const assets = join(dirname(require.resolve('@open-pencil/core/package.json')), 'assets')
	// macOS에 설치된 서체를 찾는다.
	runtime.fontManager.setOnlineFontProviders({ google: false, fontsource: false })
	runtime.fontManager.setHostFontLoader(async (family, style) => {
		const name = `${family.replaceAll(' ', '')}-${style.replaceAll(' ', '')}`
		for (const file of [join(homedir(), 'Library', 'Fonts', `${name}.ttf`), join(homedir(), 'Library', 'Fonts', `${name}.otf`), join('/System/Library/Fonts', `${family}.ttc`), join(assets, `${family}-${style}.ttf`)]) {
			try { return new Uint8Array(firstTtcFace(await readFile(file))).buffer } catch (e) { if (e.code !== 'ENOENT') throw e }
		}
		return null
	})
	return runtime
}

export async function prepareFigLayout(runtime, renderer, graph, pageId) {
	// 내보내기 준비가 끝난 뒤에도 글자 크기를 측정할 수 있게 한다.
	return (await renderer.prepareForExport(graph, pageId, []))
		?? runtime.installTextMeasurer((node, width) => renderer.measureTextNode(node, width))
}

export function authoredLineHeight(node) {
	// 불러올 때 반올림될 수 있으므로 파일에 기록된 행간을 우선한다.
	const height = node.source?.fig?.rawNodeFields?.lineHeight
	return height?.units === 'PIXELS' ? height.value : node.lineHeight
}

// 불러온 GUID와 새 GUID가 섞이지 않도록 컴포넌트 속성을 다시 저장한다.
export function normalizeComponentMetadata(graph, nodes) {
	for (const node of nodes) for (const field of ['componentPropertyDefinitions', 'componentPropertyReferences', 'componentPropertyAssignments', 'variantPropSpecs']) {
		const value = structuredClone(graph.getNode(node.id)[field])
		if (!Object.keys(value).length) continue
		graph.updateNode(node.id, { [field]: Array.isArray(value) ? [] : {} })
		graph.updateNode(node.id, { [field]: value })
	}
}

/** CLI 를 실행하고 stdout 을 그대로 준다. */
export function openpencil(args, { input } = {}) {
	return execFileSync('bunx', ['--bun', 'openpencil', ...args], {
		encoding: 'utf8',
		input,
		maxBuffer: 64 * 1024 * 1024
	})
}

/**
 * CLI로 읽기 전용 Figma Plugin API 코드를 실행한다.
 * 새 컴포넌트 속성을 보존해야 하는 쓰기는 figRuntime의 파일 API를 쓴다.
 *
 * 코드는 --stdin 으로 넘긴다. --code 에 인라인하면 셸 인용부호가 얽힌다.
 */
export function evalInFig(file, code, { write = false } = {}) {
	if (write) throw new Error('구 CLI writer는 컴포넌트 속성을 유실시킨다. figRuntime의 파일 API를 사용할 것.')
	const args = ['eval', file, '--json']
	args.push('--stdin')

	const out = openpencil(args, { input: code })

	// CLI 출력에서 앞쪽 JSON만 읽는다.
	const start = out.search(/[[{]/)
	if (start === -1) throw new Error(`CLI 응답에서 JSON 을 찾지 못했다:\n${out}`)

	let depth = 0
	for (let i = start; i < out.length; i += 1) {
		const ch = out[i]
		if (ch === '{' || ch === '[') depth += 1
		else if (ch === '}' || ch === ']') {
			depth -= 1
			if (depth === 0) return JSON.parse(out.slice(start, i + 1))
		}
	}

	throw new Error(`CLI 응답 JSON 이 닫히지 않았다:\n${out}`)
}
