import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nativeTokens, swift, kotlin } from './tokens-native.mjs';
const source = JSON.parse(readFileSync(new URL('../tokens.dtcg.json', import.meta.url)));
const tokens = nativeTokens(source);
assert.deepEqual(Object.keys(tokens.light), Object.keys(tokens.dark));
assert.notDeepEqual(tokens.light.bg, tokens.dark.bg);
for (const mode of ['light', 'dark']) {
  const hover = tokens[mode]['control-hover'][3], press = tokens[mode]['control-press'][3];
  assert.ok(0 < hover && hover < press && press < 1, `${mode} 컨트롤 상태 알파`);
  for (const name of ['control-hover', 'control-press']) {
    assert.equal(tokens[mode][name][3], source.semantic[mode][name].$value.alpha);
  }
}
assert.equal(tokens.size.tap, 44);
assert.equal(tokens.type['article-body'][0], 17);
assert.ok(!Object.keys(tokens).includes('scale'));
assert.match(swift(tokens, 'test'), /public static let typography/);
assert.match(kotlin(tokens, 'test'), /package org.neyuki/);
assert.ok(!swift(tokens, 'test').includes('--ny-'));
const unsupported = structuredClone(source); unsupported.size.tap.$value.unit = 'rem';
assert.throws(() => nativeTokens(unsupported), /단위/);
console.log('네이티브 토큰: 시맨틱 색 모드·논리 단위·타입·입력 오류 검사 통과');
