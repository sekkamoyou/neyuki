// @open-pencil/cli 실행 헬퍼.
//
// 설치는 공식 문서대로 `bun add -g @open-pencil/cli`.
//
// 다만 패키지의 bin shim 이 `#!/usr/bin/env node` 로 시작하는데 내부에서
// Bun.file() 을 쓴다. 그래서 그냥 `openpencil` 로 부르면 문서를 읽는 순간
// "Bun is not defined" 로 죽는다(상류 문제, 0.13.2 기준). bun 의 --bun
// 플래그가 shebang 을 무시하고 bun 런타임으로 강제하므로 그것을 쓴다.

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** 설치된 MCP와 같은 버전의 공식 파일·JSX 저작 API를 쓴다. */
export async function figRuntime() {
	const require = createRequire(realpathSync(execFileSync('which', ['openpencil-mcp'], { encoding: 'utf8' }).trim()))
	const modules = await Promise.all(['io', 'design-jsx', 'figma-api', 'layout', 'canvas', 'text'].map(
		(name) => import(require.resolve(`@open-pencil/core/${name}`))
	))
	const runtime = Object.assign({}, ...modules)
	Object.assign(runtime, await import(require.resolve('@open-pencil/scene-graph')))

	const assets = join(dirname(require.resolve('@open-pencil/core/package.json')), 'assets')
	// macOS 설치 서체 경로만 지원한다. 다른 OS에서 생성할 때 host loader를 확장한다.
	runtime.fontManager.setOnlineFontProviders({ google: false, fontsource: false })
	runtime.fontManager.setHostFontLoader(async (family, style) => {
		const name = `${family.replaceAll(' ', '')}-${style.replaceAll(' ', '')}`
		for (const file of [join(homedir(), 'Library', 'Fonts', `${name}.ttf`), join(homedir(), 'Library', 'Fonts', `${name}.otf`), join('/System/Library/Fonts', `${family}.ttc`), join(assets, `${family}-${style}.ttf`)]) {
			try { return new Uint8Array(await readFile(file)).buffer } catch (e) { if (e.code !== 'ENOENT') throw e }
		}
		return null
	})
	return runtime
}

// 읽은 .fig의 raw GUID를 새 GUID와 섞지 않도록 공식 저작 업데이트로
// 컴포넌트 속성 메타데이터의 재직렬화를 요청한다(0.15.1).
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
