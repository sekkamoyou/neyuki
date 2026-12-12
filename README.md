# neyuki (根雪)

neyuki는 웹사이트와 웹 앱을 위한 디자인 시스템입니다. 사용하는 프레임워크나 런타임에 관계없이 필요한 스타일과 토큰을 가져다 쓸 수 있습니다. SCSS를 원본으로 관리하며 배포 CSS, W3C DTCG 토큰, SwiftUI와 Compose용 토큰 생성기, `.fig` 디자인 파일을 제공합니다.

[라이브 데모](https://sekkamoyou.github.io/neyuki/)

## 특징

- 별도 런타임 없이 `css/index.css`를 불러오거나 `tokens`, `reset`, `type`, `primitives` 중 필요한 파일만 선택할 수 있습니다.
- CSS만으로 시스템의 `prefers-color-scheme` 설정을 따르거나, `data-theme="light"`와 `data-theme="dark"`로 테마를 직접 지정할 수 있습니다.
- 자동 검사에서 라이트와 다크의 글자·경계 조합을 WCAG 2.x 대비 기준으로 확인합니다. 4개 기본 표면에는 중립 틴트를 합성해 기본·호버·누름 상태가 구분되는지도 검사합니다.
- 기본 서체는 `Pretendard JP`입니다. 리셋을 사용하지 않아도 중첩된 언어에 맞게 줄을 바꿉니다. 한국어(`:lang(ko)`)는 `keep-all`로 어절 단위로 줄바꿈하고, 일본어(`:lang(ja)`)는 `line-break: strict`를 적용합니다.
- 토큰은 `tokens.json`과 DTCG 2025.10 형식의 `tokens.dtcg.json`에서 사용할 수 있습니다. Swift와 Kotlin 코드는 `scripts/tokens-native.mjs`로 생성합니다.

## 구조

```text
src/            토큰, 리셋, 타입 스케일, 프리미티브의 SCSS 원본
css/            배포용 컴파일 CSS (index, tokens, reset, type, primitives)
tokens.json     Figma·도구 연동용 토큰 산출물
tokens.dtcg.json  W3C DTCG 2025.10 교환용 토큰
neyuki.fig      Figma 호환 디자인 파일 (컴포넌트 라이브러리 및 표본)
docs/           neyuki를 적용한 SvelteKit 문서와 데모 사이트
scripts/        빌드, 대비·공개 표면·DTCG·네이티브 토큰 검사
DESIGN.md       토큰, 프리미티브, 레이아웃, 접근성, 토큰 재정의 규칙
```

## 5분 시작

### 1. HTML에 CSS 연결

[css/index.css](./css/index.css)를 `index.html`과 같은 폴더에 복사합니다. 아래 예제를 `index.html`에 넣고 브라우저에서 확인할 수 있습니다. 배포 CSS, 토큰 JSON, [`neyuki.fig`](./neyuki.fig)를 복사해 사용하거나 다시 배포할 때는 출처 태그와 커밋 해시를 기록하고 [LICENSE](./LICENSE)와 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)를 함께 보관해 주세요.

```html
<!doctype html>
<html lang="ko">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>neyuki 시작</title>
  <link rel="stylesheet" href="./index.css">
  <button class="ny-button" type="button">저장</button>
</html>
```

프로젝트의 리셋을 유지하려면 `tokens.css`, `type.css`, `primitives.css`를 순서대로 연결합니다.

### 2. 웹 프로젝트에 패키지 설치

GitHub에 `v0.3.0` 태그가 게시되면 아래 명령으로 설치할 수 있습니다.

```bash
npm install github:sekkamoyou/neyuki#v0.3.0
```

패키지를 직접 만들려면 `v0.3.0` 소스에서 `npm ci && npm run build && npm pack`을 실행합니다. 사용할 프로젝트에서 생성된 tarball을 설치합니다.

```bash
npm install /path/to/neyuki/neyuki-0.3.0.tgz
```

개발 중에는 `npm install /path/to/neyuki`로 로컬 저장소를 연결할 수 있습니다.

설치한 패키지에서 CSS를 불러옵니다.

```js
import 'neyuki/css/index.css'
```

`private: true`는 npm 레지스트리 발행을 막습니다. `.fig`는 [저장소에서 직접 내려받는 자산](./neyuki.fig)이며 npm tarball에는 포함되지 않습니다.

### 3. Sass에서 믹스인 사용

설치한 패키지를 Dart Sass의 Node 패키지 importer로 불러옵니다.

```scss
@use 'pkg:neyuki' as ny;

.excerpt { @include ny.ny-text(article-body); }
```

```bash
npm install --save-dev sass
npx sass --pkg-importer=node app.scss app.css
```

`Pretendard JP`는 프로젝트에서 [별도로 불러옵니다](./DESIGN.md#서체). 서체가 없으면 시스템 서체를 사용합니다. 모달, 메뉴, 탭의 상태와 키보드 동작, 초점 이동과 복귀도 프로젝트에서 구현합니다.

### 네이티브 토큰 생성

패키지를 설치한 프로젝트에서 실행합니다.

```bash
node node_modules/neyuki/scripts/tokens-native.mjs --swift Neyuki.swift --kotlin Neyuki.kt
```

저장소를 클론한 경우에는 저장소 루트에서 실행합니다.

```bash
npm run tokens:native -- --swift Neyuki.swift --kotlin Neyuki.kt
```

## 개발 및 검증

이 저장소의 개발과 검증에는 Node 22를 사용합니다.

```bash
npm ci
npm run build         # CSS 및 tokens.json / tokens.dtcg.json 생성
npm run check         # 빌드, 공개 표면·대비·DTCG·네이티브·문서 빌드 검사
npm run docs:dev      # 로컬 문서 사이트 실행
```

## 문서

설계 원칙과 토큰 매핑, 대비 측정값, 기본 요소의 선택 기준, 토큰 재정의 규칙은 [DESIGN.md](./DESIGN.md)에서 확인할 수 있습니다.

변경 기록 ([한국어](./CHANGELOG.md) · [English](./CHANGELOG.en.md) · [日本語](./CHANGELOG.ja.md))

## 라이선스

[MIT](./LICENSE) · [제3자 고지](./THIRD_PARTY_NOTICES.md)
