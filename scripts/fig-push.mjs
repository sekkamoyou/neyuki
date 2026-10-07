// tokens.json 의 토큰을 neyuki.fig 의 변수로 심는다.
//
//   node scripts/fig-push.mjs
//
// 멱등하다. 이미 있는 컬렉션·변수는 값만 갱신하고, 없으면 만든다. 그래서
// 캔버스에 사용자가 그려 둔 프레임은 지우지 않는다.
//
// SCSS 가 단일 원천이다. 이 스크립트는 SCSS → 캔버스 방향만 담당하고,
// 반대 방향은 fig-pull.mjs 가 한다.

import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'

import { buildCollections, hexToRgba } from './fig-vars.mjs'
import { figRuntime, normalizeComponentMetadata } from './fig-cli.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const figPath = join(root, 'neyuki.fig')

if (!existsSync(figPath)) {
	console.error(
		'fig-push: neyuki.fig 이 없다.\n' +
			'  OpenPencil 에서 새 문서를 만들고 ⌘S 로 neyuki.fig 로 저장할 것.\n' +
			'  .fig 은 Kiwi 바이너리라 스크립트로 새로 만들 수 없다.'
	)
	process.exit(1)
}

const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'))
const { collections, skipped } = buildCollections(tokens)

// 색은 { r, g, b, a } 로, 숫자는 그대로 넘긴다.
const payload = collections.map((c) => ({
	name: c.name,
	modes: c.modes,
	variables: c.variables.map((v) => ({
		name: v.name,
		type: v.type,
		values: Object.fromEntries(
			Object.entries(v.values).map(([mode, value]) => [
				mode,
				v.type === 'COLOR' ? hexToRgba(value) : value
			])
		)
	}))
}))

// 설치된 MCP와 같은 core를 사용한다. 구 CLI의 writer는 컴포넌트 속성을
// 유실시키므로 토큰 갱신에서도 같은 버전의 공식 파일 API를 사용한다.
const { parseFigFile, FigmaAPI, IORegistry, BUILTIN_IO_FORMATS } = await figRuntime()
const graph = await parseFigFile(new Uint8Array(readFileSync(figPath)), { populate: 'all' })
const figma = new FigmaAPI(graph)

function components(api) {
	const reference = (id) => {
		if (id === undefined) return id
		const node = api.getNodeById(id)
		assert.ok(node, `INSTANCE_SWAP 원본이 없다: ${id}`)
		const path = []
		for (let parent = node; parent; parent = parent.parent) path.unshift(parent.name)
		return path.join('/')
	}
	return api.root.children.flatMap(p => p.findAll(n => ['COMPONENT', 'COMPONENT_SET', 'INSTANCE'].includes(n.type))).map(n => {
		const path = []
		for (let parent = n; parent; parent = parent.parent) path.unshift(parent.name)
		const properties = n.type === 'INSTANCE' ? n.componentProperties : n.componentPropertyDefinitions
		return { path: path.join('/'), type: n.type, main: n.mainComponent?.name, properties: Object.fromEntries(Object.entries(properties).map(([key, p]) => [key.split('#')[0], { type: p.type, value: p.type === 'INSTANCE_SWAP' ? reference(p.value) : p.value, defaultValue: p.type === 'INSTANCE_SWAP' ? reference(p.defaultValue) : p.defaultValue, options: p.variantOptions }]).sort(([a], [b]) => a.localeCompare(b))) }
	}).sort((a, b) => a.path.localeCompare(b.path))
}
const preserved = components(figma)
const SPEC = payload;

const report = { collections: 0, created: 0, updated: 0, modes: 0, stale: [], pruned: [] };

const findCollection = (name) =>
  figma.getLocalVariableCollections().find(c => c.name === name);

for (const spec of SPEC) {
  // 컬렉션·변수·모드는 모두 이름으로 찾는다. ID 는 저장/로드마다 바뀐다.
  let col = findCollection(spec.name);
  if (!col) { col = figma.createVariableCollection(spec.name); report.collections += 1; }

  // 첫 모드는 "Mode 1" 로 자동 생성된다. 이름을 맞춘다.
  // renameMode / addMode 는 문서화된 대응 API 가 없어 figma.graph 를 쓴다.
  const first = spec.modes[0];
  const defaultMode = col.modes.find(m => m.modeId === col.defaultModeId);
  if (defaultMode && defaultMode.name !== first) {
    figma.graph.renameMode(col.id, col.defaultModeId, first);
    report.modes += 1;
  }
  for (const name of spec.modes.slice(1)) {
    if (!col.modes.some(m => m.name === name)) {
      figma.graph.addMode(col.id, 'mode-' + name.toLowerCase(), name, col.defaultModeId);
      report.modes += 1;
    }
  }

  col = figma.getVariableCollectionById(col.id);

  const modeId = (name) => {
    const m = col.modes.find(x => x.name === name);
    if (!m) throw new Error('모드를 찾지 못했다: ' + spec.name + ' / ' + name);
    return m.modeId;
  };

  const mine = () => figma.getLocalVariables().filter(v => v.variableCollectionId === col.id
    || v.collectionId === col.id);
  const existing = new Map(mine().map(v => [v.name, v]));

  for (const want of spec.variables) {
    let v = existing.get(want.name);

    if (!v) {
      const [firstValue] = Object.values(want.values);
      v = figma.createVariable(want.name, want.type, col.id, firstValue);
      report.created += 1;
    } else {
      report.updated += 1;
    }

    // 모드별 값은 문서화된 setter 로 넣는다. valuesByMode 를 직접 변이하지 않는다.
    for (const [mode, value] of Object.entries(want.values)) {
      figma.setVariableValue(v.id, modeId(mode), value);
    }
  }

  // 스펙에 없는 변수는 이름이 바뀌었거나 시스템에서 사라진 것이다.
  // 이 세 컬렉션은 시스템이 소유하므로 걷어낸다.
  const keep = new Set(spec.variables.map(v => v.name));
  for (const v of mine()) {
    if (!keep.has(v.name)) { report.pruned.push(v.name); figma.deleteVariable(v.id); }
  }
}

normalizeComponentMetadata(graph, graph.getAllNodes())
const io = new IORegistry(BUILTIN_IO_FORMATS)
const { data } = await io.writeDocument('fig', graph)
const checked = new FigmaAPI(await parseFigFile(data, { populate: 'all' }))
assert.deepEqual(components(checked), preserved, 'fig-push: 컴포넌트·변형·인스턴스 속성 보존 실패')
const staged = `${figPath}.next`
writeFileSync(staged, data)
renameSync(staged, figPath)

const total = collections.reduce((n, c) => n + c.variables.length, 0)

console.log(
	`fig-push: neyuki.fig — 컬렉션 ${collections.length}개, 변수 ${total}개 ` +
		`(신규 ${report.created}, 갱신 ${report.updated}, 모드 ${report.modes})`
)

for (const c of collections) {
	console.log(`  ${c.name.padEnd(11)} ${String(c.variables.length).padStart(3)}개  모드: ${c.modes.join(' · ')}`)
}

if (report.pruned.length > 0) {
	console.log(`fig-push: 걷어낸 변수 ${report.pruned.length}개 (스펙에 없다) — ${report.pruned.join(', ')}`)
}

for (const note of skipped) console.log(`fig-push: 담지 않음 — ${note}`)
