// OpenPencil MCP(Streamable HTTP) 호출 헬퍼.
//
// 앱이 @open-pencil/mcp 를 전역에서 찾아 openpencil-mcp-http 를 스스로 띄운다.
// 그래서 앱이 실행 중이어야 한다 — 파일 기반 경로(fig-push/fig-pull)와 달리
// 캔버스에 그리는 작업은 앱 모드가 필요하다.
//
// 0.15부터 토큰은 로컬 discovery 파일에서 읽는다. 이전 버전은 /health가 준다.

import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

const BASE = process.env.OPENPENCIL_MCP_URL ?? 'http://127.0.0.1:7600'

let session = null
let token = null
let nextId = 1

async function health() {
	const res = await fetch(`${BASE}/health`).catch(() => null)
	if (!res?.ok) {
		throw new Error(
			`MCP 서버에 닿지 않는다 (${BASE}).\n` +
				'  OpenPencil 앱을 실행할 것. @open-pencil/mcp 가 전역에 설치돼 있으면\n' +
				'  앱이 브리지를 스스로 띄운다. 이미 떠 있었다면 앱을 재시작할 것 —\n' +
				'  앱은 시작 시점에만 브리지를 찾는다.'
		)
	}
	return res.json()
}

/** SSE 든 JSON 이든 한 건의 JSON-RPC 응답을 꺼낸다. */
function parseBody(text) {
	const line = text.split('\n').find((l) => l.startsWith('data:')) ?? text
	return JSON.parse(line.replace(/^data:\s*/, ''))
}

async function rpc(method, params) {
	const res = await fetch(`${BASE}/mcp`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json, text/event-stream',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...(session ? { 'mcp-session-id': session } : {})
		},
		body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, params })
	})

	if (!session) session = res.headers.get('mcp-session-id')

	const body = parseBody(await res.text())
	if (body.error) throw new Error(`${method}: ${body.error.message ?? JSON.stringify(body.error)}`)
	return body.result
}

/** 세션을 열고 앱 연결까지 확인한다. */
export async function connect() {
	const info = await health()

	if (info.status !== 'ok') {
		throw new Error(
			`브리지는 떠 있지만 앱이 붙지 않았다 (status: ${info.status}).\n` +
				'  앱을 재시작할 것 — 앱은 시작 시점에만 브리지를 찾는다.'
		)
	}

	token = process.env.OPENPENCIL_MCP_AUTH_TOKEN ?? info.token ?? null
	if (!token && info.authRequired) {
		const dir = process.platform === 'darwin'
			? join(homedir(), 'Library', 'Application Support', 'OpenPencil')
			: process.platform === 'win32'
				? join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'OpenPencil')
				: process.env.XDG_RUNTIME_DIR
					? join(process.env.XDG_RUNTIME_DIR, 'openpencil')
					: join(homedir(), '.openpencil')
		const discovery = JSON.parse(await readFile(
			process.env.OPENPENCIL_MCP_DISCOVERY_PATH ?? join(dir, 'mcp.json'), 'utf8'
		))
		const url = new URL(BASE)
		if (['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) &&
			Number(url.port || 80) === discovery.httpPort) token = discovery.authToken
		if (!token) throw new Error('MCP 인증 정보가 없다. 로컬 discovery 파일과 서버 주소를 확인할 것.')
	}
	await rpc('initialize', {
		protocolVersion: '2024-11-05',
		capabilities: {},
		clientInfo: { name: 'neyuki', version: '0.2.0' }
	})

	return info
}

/** 툴 하나를 부르고 원시 결과를 준다. 이미지 등 text 가 아닌 content 에 쓴다. */
export async function callRaw(name, args = {}) {
	const result = await rpc('tools/call', { name, arguments: args })

	if (result.isError) {
		const msg = (result.content ?? []).map((c) => c.text).join('\n')
		throw new Error(`${name} 실패: ${msg}`)
	}

	return result
}

/** 툴 하나를 부르고 텍스트 결과를 준다. */
export async function call(name, args = {}) {
	const result = await callRaw(name, args)
	return (result.content ?? []).map((c) => c.text ?? '').join('\n')
}

/** 결과가 JSON 이면 파싱해서 준다. */
export async function callJson(name, args = {}) {
	const text = await call(name, args)
	try {
		return JSON.parse(text)
	} catch {
		return text
	}
}

export async function listTools() {
	const { tools } = await rpc('tools/list', {})
	return tools.map((t) => t.name)
}

/**
 * 세션을 닫는다. 반드시 부를 것 — 서버가 동시 세션 수를 제한하므로
 * 열어 두고 끝내면 다음 실행이 "Too many active MCP sessions" 로 막힌다.
 */
export async function close() {
	if (!session) return

	await fetch(`${BASE}/mcp`, {
		method: 'DELETE',
		headers: {
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			'mcp-session-id': session
		}
	}).catch(() => {})

	session = null
}

/** connect → 작업 → close 를 묶는다. 예외가 나도 세션을 닫는다. */
export async function withSession(fn) {
	try {
		await connect()
		return await fn()
	} finally {
		await close()
	}
}
