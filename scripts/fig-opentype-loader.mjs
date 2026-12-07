export async function resolve(specifier, context, nextResolve) {
	if (specifier === 'opentype.js' && context.parentURL?.endsWith('/@open-pencil/core/dist/text/opentype.js')) {
		// OpenPencil은 Node에서 기본 UMD 파일이 제공하지 않는 parse 이름으로 가져온다.
		const { url } = await nextResolve(specifier, context)
		return nextResolve(new URL('opentype.mjs', url).href, context)
	}
	return nextResolve(specifier, context)
}
