import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { figRuntime } from './fig-cli.mjs'

async function figFormat() {
	const require = createRequire(realpathSync(execFileSync('which', ['openpencil-mcp'], { encoding: 'utf8' }).trim()))
	const coreRequire = createRequire(require.resolve('@open-pencil/core/io'))
	const fig = coreRequire.resolve('@open-pencil/fig')
	const figRequire = createRequire(fig)
	const modules = await Promise.all([
		import(fig),
		import(figRequire.resolve('@open-pencil/fig/node-change')),
		import(figRequire.resolve('fflate')),
		import(figRequire.resolve('@open-pencil/kiwi/schema-runtime')),
		import(figRequire.resolve('@open-pencil/kiwi/fig/container')),
		import(figRequire.resolve('@open-pencil/kiwi/fig/guid')),
		import(figRequire.resolve('@open-pencil/scene-graph/order-keys'))
	])
	return Object.assign({}, ...modules)
}

function componentSetChanges(document, { decodeBinarySchema, inflateSync, guidToString, siblingOrderKeys }) {
	const schema = decodeBinarySchema(inflateSync(document.figSchemaDeflated))
	for (const [type, fields] of [
		['NodeChange', ['isStateGroup', 'stateGroupPropertyValueOrders', 'componentPropDefs', 'variantPropSpecs']],
		['ComponentPropDef', ['sortPosition']],
		['VariantPropSpec', ['propDefId', 'value']]
	]) {
		const definition = schema.definitions.find(d => d.name === type)
		for (const name of fields) assert.ok(definition?.fields.some(field => field.name === name), `Kiwi 스키마에 ${type}.${name} 필드가 없다`)
	}
	const sets = document.nodeChanges.filter(node => node.pluginData?.some(
		data => data.pluginID === 'open-pencil' && data.key === 'nodeType' && data.value === 'COMPONENT_SET'
	))
	assert.ok(sets.length, 'OpenPencil 컴포넌트 세트가 없다')
	const changes = new Map()
	for (const node of sets) {
		assert.equal(node.type, 'FRAME', `${node.name}의 Kiwi 타입이 FRAME이 아니다`)
		const id = guidToString(node.guid)
		const children = document.nodeChanges.filter(child => child.parentIndex?.guid && guidToString(child.parentIndex.guid) === id)
		assert.ok(children.length && children.every(child => child.type === 'SYMBOL'), `${node.name}에 변형이 아닌 직접 자식이 있다`)
		const definitions = node.componentPropDefs?.filter(definition => definition.type === 'VARIANT') ?? []
		assert.ok(definitions.length && definitions.every(definition => definition.id), `${node.name}의 VARIANT 속성 ID가 없다`)
		assert.equal(new Set(definitions.map(definition => guidToString(definition.id))).size, definitions.length, `${node.name}의 변형 속성 ID가 중복됐다`)
		const propIds = new Map(definitions.map(definition => [definition.name, definition.id]))
		const values = new Map(definitions.map(({ name }) => [name, new Set()]))
		assert.equal(values.size, definitions.length, `${node.name}의 변형 속성 이름이 중복됐다`)
		const combinations = new Set()
		for (const child of children) {
			const pairs = child.name?.split(', ').map(part => /^([^=,]+)=([^=,]+)$/.exec(part)) ?? []
			assert.ok(pairs.length === values.size && pairs.every(Boolean), `${node.name}/${child.name}의 변형 이름을 확인할 수 없다`)
			const variant = new Map(pairs.map(([, property, value]) => [property, value]))
			assert.deepEqual(new Set(variant.keys()), new Set(values.keys()), `${node.name}/${child.name}의 변형 속성이 맞지 않는다`)
			const combination = JSON.stringify([...values.keys()].map(property => variant.get(property)))
			assert.ok(!combinations.has(combination), `${node.name}/${child.name}의 변형 조합이 중복됐다`)
			combinations.add(combination)
			for (const [property, value] of variant) values.get(property).add(value)
			const variantPropSpecs = [...variant].map(([name, value]) => ({ propDefId: propIds.get(name), value }))
			if (child.variantPropSpecs?.length !== variantPropSpecs.length || variantPropSpecs.some(({ propDefId, value }, i) => {
				const spec = child.variantPropSpecs[i]
				return !spec.propDefId || guidToString(spec.propDefId) !== guidToString(propDefId) || spec.value !== value
			})) changes.set(child, { variantPropSpecs })
		}
		const generatedOrders = definitions.map(definition => ({
			property: definition.name,
			values: definition.preferredValues?.stringValues ?? [...values.get(definition.name)]
		}))
		for (const { property, values: order } of generatedOrders) {
			assert.deepEqual(new Set(order), values.get(property), `${node.name}/${property}의 변형 옵션이 맞지 않는다`)
		}
		const orders = node.stateGroupPropertyValueOrders ?? generatedOrders
		assert.deepEqual(new Map(orders.map(order => [order.property, new Set(order.values)])), values, `${node.name}의 변형 순서 정보가 맞지 않는다`)
		const set = {}
		if (node.isStateGroup !== true) set.isStateGroup = true
		if (!node.stateGroupPropertyValueOrders) set.stateGroupPropertyValueOrders = orders
		const positions = definitions.map(definition => definition.sortPosition)
		if (positions.some(position => !position) || new Set(positions).size !== positions.length) {
			const sortPositions = new Map(siblingOrderKeys(positions).map((position, i) => [definitions[i], position]))
			set.componentPropDefs = node.componentPropDefs.map(definition => sortPositions.has(definition)
				? { ...definition, sortPosition: sortPositions.get(definition) }
				: definition)
		}
		if (Object.keys(set).length) changes.set(node, set)
	}
	return { count: sets.length, changes }
}

const pretendardFamilies = new Set(['Pretendard JP', 'Pretendard JP Variable', 'Pretendard'])

function compactFontStyle(font) {
	if (!pretendardFamilies.has(font?.family)) return font
	const style = font.style.replace(/^(Extra Light|Semi Bold|Extra Bold)(?= |$)/u, weight => weight.replace(' ', ''))
	return style === font.style ? font : { ...font, style }
}

function changedEntries(entries, update) {
	const next = entries?.map(update)
	return next?.some((entry, i) => entry !== entries[i]) ? next : undefined
}

function fontStyleChanges(node) {
	const set = {}
	const fontName = compactFontStyle(node.fontName)
	if (fontName !== node.fontName) set.fontName = fontName
	for (const field of ['derivedTextData', 'textData']) {
		const fontMetaData = changedEntries(node[field]?.fontMetaData, entry => {
			const key = compactFontStyle(entry.key)
			return key === entry.key ? entry : { ...entry, key }
		})
		if (fontMetaData) set[field] = { ...node[field], fontMetaData }
	}
	for (const [field, list] of [['textData', 'styleOverrideTable'], ['symbolData', 'symbolOverrides']]) {
		const entries = changedEntries(node[field]?.[list], patchFontRecord)
		if (entries) set[field] = { ...(set[field] ?? node[field]), [list]: entries }
	}
	const derivedSymbolData = changedEntries(node.derivedSymbolData, patchFontRecord)
	if (derivedSymbolData) set.derivedSymbolData = derivedSymbolData
	return set
}

function patchFontRecord(node) {
	const set = fontStyleChanges(node)
	return Object.keys(set).length ? { ...node, ...set } : node
}

const specimenPostscripts = new Map([
	['Pretendard JP/Regular', 'PretendardJP-Regular'],
	['Pretendard JP/Medium', 'PretendardJP-Medium'],
	['Pretendard JP/SemiBold', 'PretendardJP-SemiBold'],
	['Menlo/Regular', 'Menlo-Regular']
])

function postscriptFontName(font) {
	const postscript = specimenPostscripts.get(`${font?.family}/${font?.style}`)
	return postscript && postscript !== font.postscript ? { ...font, postscript } : font
}

function hasGlyphOutlines(node, blobs) {
	const glyphs = node.derivedTextData?.glyphs
	return glyphs?.length > 0 && glyphs.every(({ commandsBlob }) => Number.isInteger(commandsBlob) && blobs[commandsBlob]?.length > 0)
}

function textNeedsOutlines(node, blobs) {
	return node.type === 'TEXT' && node.textData?.characters && !hasGlyphOutlines(node, blobs)
}

async function repairTextOutlines(data, document, format, blobs) {
	const missing = document.nodeChanges.filter(node => textNeedsOutlines(node, blobs))
	const changes = new Map()
	if (!missing.length) return changes

	const schema = format.compileSchema(format.decodeBinarySchema(format.inflateSync(document.figSchemaDeflated)))
	const runtime = await figRuntime()
	const session = format.createFigDocumentSession(data)
	for (const page of session.pages) if (!page.internalOnly) session.loadPage(page.id)
	const { graph } = session
	const owners = format.figCheckpointRecords(session.checkpoint())
	const { fontManager, weightToStyle } = runtime
	const fonts = new Map()
	for (const node of missing) {
		const face = compactFontStyle(node.fontName)
		if (face) fonts.set(`${face.family}/${face.style}`, face)
	}
	for (const { family, style } of fonts.values()) {
		assert.ok(await fontManager.loadFont(family, weightToStyle(runtime.styleToWeight(style), /Italic/i.test(style))), `윤곽 추출용 서체를 읽을 수 없다: ${family}/${style}`)
	}
	const glyphBlobMap = new Map(blobs.map((blob, index) => [Buffer.from(blob).toString('hex'), index]))
	const ck = await runtime.initCanvasKit()
	await runtime.withFigExportRuntime(graph, ck, exportRuntime => {
		for (const node of missing) {
			const source = graph.getNode(owners.get(format.guidToString(node.guid)))
			assert.equal(source?.text, node.textData.characters, `${node.name}의 텍스트 원본이 달라졌다`)
			// 원본 글리프 데이터를 빼야 내보내기가 새 윤곽을 보존한다.
			const rawNodeFields = { ...source.source.fig.rawNodeFields }
			delete rawNodeFields.derivedTextData
			const text = {
				...source,
				derivedTextGlyphs: [],
				source: { ...source.source, fig: { ...source.source.fig, rawNodeFields } }
			}
			const [encoded] = format.sceneNodeToKiwi(text, node.parentIndex.guid, 0, { value: 1 }, graph, blobs, {
				fontDigestMap: new Map(), glyphBlobMap, runtime: exportRuntime, writeChildren: false
			})
			assert.ok(hasGlyphOutlines(encoded, blobs), `${node.name}의 글리프 윤곽을 추출할 수 없다`)
			const { fontMetaData } = node.derivedTextData ?? {}
			const derived = { ...encoded.derivedTextData, fontMetaData: fontMetaData ?? encoded.derivedTextData.fontMetaData }
			// 보존 검증에서 새 글리프 좌표는 Kiwi의 float 정밀도로 비교한다.
			changes.set(node, { derivedTextData: schema.decodeDerivedTextData(schema.encodeDerivedTextData(derived)) })
		}
	})
	return changes
}

export async function checkFigCompatibility(data) {
	const format = await figFormat()
	const document = format.parseFigBuffer(data)
	const { count, changes } = componentSetChanges(document, format)
	assert.equal(changes.size, 0, `${changes.keys().next().value?.name} 변형 정보 누락`)
	for (const node of document.nodeChanges) {
		assert.deepEqual(fontStyleChanges(node), {}, `${node.name ?? node.type}에 공백이 있는 Pretendard 굵기 이름이 남았다`)
		assert.equal(postscriptFontName(node.fontName), node.fontName, `${node.name}의 PostScript 이름 불일치`)
		assert.ok(node.derivedTextData?.fontMetaData?.every(({ key }) => key.postscript === '') ?? true, `${node.name}의 글리프 서체 키에 PostScript 이름이 남았다`)
		assert.ok(!textNeedsOutlines(node, document.blobs), `${node.name}의 글리프 윤곽 누락`)
	}
	return count
}

export async function patchFigCompatibility(data) {
	const format = await figFormat()
	const document = format.parseFigBuffer(data)
	const { changes: sets } = componentSetChanges(document, format)
	const blobs = [...document.blobs]
	const outlines = await repairTextOutlines(data, document, format, blobs)
	const fields = document.nodeChanges.flatMap(node => {
		const repaired = { ...node, ...outlines.get(node) }
		const set = { ...sets.get(node), ...outlines.get(node), ...fontStyleChanges(repaired) }
		const fontName = postscriptFontName(set.fontName ?? node.fontName)
		if (fontName !== node.fontName) set.fontName = fontName
		if (!Object.keys(set).length) return []
		assert.ok(node.guid, `${node.name ?? node.type}에 패치할 Kiwi 레코드 ID가 없다`)
		return [{ guid: node.guid, set, unset: [] }]
	})
	if (!fields.length) return data

	const entries = format.unzipSync(data)
	const canvas = entries['canvas.fig']
	const chunks = canvas && format.parseFigKiwiChunks(canvas)
	assert.ok(chunks, 'canvas.fig에서 Kiwi 청크를 찾을 수 없다')
	const patched = format.patchFigArchive(data, { fields, records: [], blobs: blobs.slice(document.blobs.length), removed: [], replaceVariables: false }, {
		thumbnailPNG: document.thumbnailPNG ?? new Uint8Array(),
		metaJSON: document.metaJSON ?? '{}',
		images: []
	})
	// 공식 패처의 canvas만 가져와 원본 ZIP의 나머지 항목을 보존한다.
	const patchedCanvas = format.unzipSync(patched)['canvas.fig']
	const firstTwoChunksEnd = 20 + chunks[0].length + chunks[1].length
	entries['canvas.fig'] = [Buffer.concat([patchedCanvas, canvas.subarray(firstTwoChunksEnd)]), { level: 0 }]
	const output = format.zipSync(entries)
	const changes = new Map(fields.map(({ guid, set }) => [format.guidToString(guid), set]))
	const expected = document.nodeChanges.map(node => node.guid ? { ...node, ...changes.get(format.guidToString(node.guid)) } : node)
	assert.deepEqual(format.parseFigBuffer(output), { ...document, blobs, nodeChanges: expected }, 'Kiwi 변형과 텍스트 호환 필드 이외의 데이터가 바뀌었다')
	return output
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? '')) {
	const file = resolve(process.argv[2] ?? 'neyuki.fig')
	const original = readFileSync(file)
	const patched = await patchFigCompatibility(original)
	const count = await checkFigCompatibility(patched)
	if (patched !== original) {
		const temporary = mkdtempSync(join(dirname(file), '.fig-compat-'))
		try {
			const staged = join(temporary, 'canvas.fig')
			writeFileSync(staged, patched)
			renameSync(staged, file)
		} finally {
			rmSync(temporary, { recursive: true, force: true })
		}
	}
	console.log(`fig-compat: Figma 상태 그룹 ${count}개, 서체 이름과 글리프 윤곽 확인`)
}
