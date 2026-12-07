// 기존 라이브러리 노드·속성 ID를 유지해 사용자 인스턴스의 참조와 오버라이드를 보존한다.
export function updateLibraryInPlace(graph, api, runtime, previous, generated) {
	const ids = new Map(), properties = new Map(), pairs = []
	function key(node) {
		// 아이콘 슬롯의 일련번호는 생성 순서에 따라 바뀐다.
		if (node.name.startsWith('icon/')) return `${node.type}:${node.name.replace(/\/\d+$/, '')}`
		if (node.type !== 'COMPONENT') return `${node.type}:${node.name}`
		const values = { ...graph.getNode(node.id).componentPropertyValues }
		if(values.Theme==='light')delete values.Theme
		if(values.Material==='solid')delete values.Material
		if (values.Size === 'md' && !Object.hasOwn(values,'Tone')) delete values.Size
		if (values.Strength === 'default') delete values.Strength
		if (values.Content === 'placeholder' || ['filled','readonly'].includes(values.State)) delete values.Content
		return `COMPONENT:${JSON.stringify(Object.entries(values).sort(([a],[b])=>a.localeCompare(b)))}`
	}
	function plan(source, target) {
		ids.set(source.id,target.id); pairs.push([source,target])
		for (const d of graph.getNode(source.id).componentPropertyDefinitions) {
			const old = graph.getNode(target.id).componentPropertyDefinitions.find(p=>p.name===d.name && p.type===d.type)
			if (old) properties.set(d.id,old.id)
		}
		const candidates = new Map()
		for (const child of target.children) { const k=key(child); candidates.set(k,[...candidates.get(k) ?? [],child]) }
		const retained = new Set()
		for (const child of source.children) {
			const matched = candidates.get(key(child))?.shift()
			const dest = matched ?? api.wrapNode(graph.createNode(child.type,target.id,{name:child.name}).id)
			retained.add(dest.id); plan(child,dest)
		}
		for (const child of [...target.children]) if (!retained.has(child.id)) {
			// 공개된 변형이 사라지면 원본을 제거하지 않는다. 새 규약으로 이행할 때 명시적으로 정리한다.
			if (child.type==='COMPONENT' && graph.getInstances(child.id).length) continue
			graph.deleteNode(child.id)
		}
	}
	plan(generated,previous)
	for (const [source,target] of pairs) {
		const data = runtime.cloneNodeProps(graph.getNode(source.id),null)
		delete data.source
		data.componentId = ids.get(data.componentId) ?? data.componentId
		data.textStyleId = ids.get(data.textStyleId) ?? data.textStyleId
		data.componentPropertyDefinitions = data.componentPropertyDefinitions.map(d=>({ ...d,id:properties.get(d.id)??d.id, defaultValue:ids.get(d.defaultValue)??d.defaultValue, preferredValues:d.preferredValues?.map(id=>ids.get(id)??id) }))
		data.componentPropertyReferences = data.componentPropertyReferences.map(r=>({...r,propertyId:properties.get(r.propertyId)??r.propertyId}))
		data.componentPropertyAssignments = Object.fromEntries(Object.entries(data.componentPropertyAssignments).map(([id,value])=>[properties.get(id)??id,ids.get(value)??value]))
		data.variantPropSpecs = data.variantPropSpecs.map(d=>({...d,id:properties.get(d.id)??d.id}))
		graph.updateNode(target.id,data)
	}
	// 제목과 변형 세트는 새 표본의 순서대로 배치한다.
	for (const [source,target] of pairs) for (const [index,child] of source.children.entries()) {
		const id = ids.get(child.id)
		if (graph.getNode(target.id).childIds[index] !== id) graph.reorderChild(id,target.id,index)
	}
	// Patterns도 신규 원본 대신 보존한 원본을 사용한다.
	for (const node of [...graph.getAllNodes()]) if (node.type==='INSTANCE' && ids.has(node.componentId)) {
		graph.updateNode(node.id,{componentId:ids.get(node.componentId),componentPropertyAssignments:Object.fromEntries(Object.entries(node.componentPropertyAssignments).map(([id,value])=>[properties.get(id)??id,ids.get(value)??value]))})
	}
	generated.remove()
	for (const component of previous.findAll(n=>n.type==='COMPONENT')) graph.syncInstances(component.id)
	return previous
}
