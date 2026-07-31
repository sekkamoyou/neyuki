// @open-pencil/cli 실행 헬퍼.
//
// 설치는 공식 문서대로 `bun add -g @open-pencil/cli`.
//
// 다만 패키지의 bin shim 이 `#!/usr/bin/env node` 로 시작하는데 내부에서
// Bun.file() 을 쓴다. 그래서 그냥 `openpencil` 로 부르면 문서를 읽는 순간
// "Bun is not defined" 로 죽는다(상류 문제, 0.13.2 기준). bun 의 --bun
// 플래그가 shebang 을 무시하고 bun 런타임으로 강제하므로 그것을 쓴다.

import { execFileSync } from 'node:child_process'

/** CLI 를 실행하고 stdout 을 그대로 준다. */
export function openpencil(args, { input } = {}) {
	return execFileSync('bunx', ['--bun', 'openpencil', ...args], {
		encoding: 'utf8',
		input,
		maxBuffer: 64 * 1024 * 1024
	})
}

/**
 * Figma Plugin API 코드를 문서에 대해 실행한다.
 * write=true 면 변경을 파일에 기록한다.
 *
 * 코드는 --stdin 으로 넘긴다. --code 에 인라인하면 셸 인용부호가 얽힌다.
 */
export function evalInFig(file, code, { write = false } = {}) {
	const args = ['eval', file, '--json']
	if (write) args.push('--write')
	args.push('--stdin')

	const out = openpencil(args, { input: code })

	// --write 는 JSON 뒤에 "Written to …" 를 덧붙인다. 앞쪽 JSON 만 떼어낸다.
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
