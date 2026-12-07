# neyuki

neyuki는 웹사이트와 웹 앱을 위한 디자인 시스템입니다. 프로젝트나 프레임워크에 관계없이 토큰, 타입 스케일, 기본 UI와 사용 규칙을 필요한 만큼 가져다 쓸 수 있습니다.

이름은 겨울 동안 녹지 않고 남아 새로 쌓이는 눈을 받치는 눈층인 根雪에서 가져왔습니다.

## 3계층

| 구성 | 관리 위치 | 내용 |
| --- | --- | --- |
| 시스템 | neyuki | 토큰, 리셋, 타입 스케일, 프리미티브, 규약 |
| 프로젝트 테마 | 각 프로젝트의 테마 파일 | 변경이 허용된 토큰 |
| 프로젝트 UI | 각 프로젝트 | 제품에 필요한 화면과 동작 |

## 사용 방법

| 환경 | 소비 경로 | 용도 |
| --- | --- | --- |
| 일반 HTML | 배포 CSS를 복사해 `<link>`로 로드 | 빌드 도구 없이 사용 |
| CSS import를 지원하는 웹 프로젝트 | `neyuki/css/index.css` 또는 개별 CSS | 프레임워크와 무관한 클래스·토큰 |
| Sass를 사용하는 웹 프로젝트 | `@use 'pkg:neyuki'` + Node 패키지 importer | CSS와 타입·초점·미디어쿼리 믹스인 |

패키지로 설치하려면 neyuki 저장소에서 배포 파일을 빌드해 tarball로 묶습니다. 사용할 프로젝트에서 생성된 파일의 경로를 지정해 설치합니다.

```bash
# neyuki 저장소
npm ci
npm run build
npm pack

# 사용하는 프로젝트
npm install /path/to/neyuki/neyuki-0.2.0.tgz
```

개발 중에는 `npm install /path/to/neyuki`로 로컬 저장소를 연결할 수 있습니다. 배포 CSS나 `.fig`를 복사할 때는 원본 버전을 기록하고 [LICENSE](./LICENSE)와 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)를 함께 보관해 주세요.

폰트는 각 프로젝트에서 불러옵니다. 이벤트 처리, 상태 관리, 초점 이동도 프로젝트에서 구현합니다.

---

## 저작과 배포

SCSS에서 스타일을 작성하고 CSS로 배포합니다. 색상 램프와 타입 스케일은 SCSS 맵에서 생성하며, 빌드된 CSS는 Sass 없이 사용할 수 있습니다.

```
src/                  토큰과 스타일을 관리하는 SCSS 원본
├── _tokens.scss        색상 램프와 라이트·다크 시맨틱 매핑
├── _spacing.scss       간격 스케일
├── _motion.scss        duration · easing
├── _type-scale.scss    타입 맵 + ny-text() 믹스인 (CSS 방출 없음)
├── _type.scss          같은 맵에서 .ny-* 클래스 생성
├── _destyle.scss       destyle.css v4.0.1 (MIT)
├── _reset.scss         destyle + neyuki 베이스
├── _mixins.scss        mq-up 등 SCSS에서 사용하는 믹스인
├── _utilities.scss
├── primitives/
├── entry/              css/ 배포 파일별 진입점
└── index.scss          Sass 프로젝트용 진입점

css/                  저장소에서 관리하는 CSS 배포 파일
├── tokens.css  reset.css  type.css  primitives.css
└── index.css           전체 스타일을 캐스케이드 순서로 묶은 파일

tokens.json           빌드에서 생성하는 Figma 연동용 토큰
```

```bash
npm run build
```

`build:css`는 `sass src/entry:css`로 CSS를 빌드하고, `build:tokens`는 `css/`의 배포 파일에서 `tokens.json`을 생성합니다. 아토믹 CSS 엔진, 자체 DSL, Figma 자동 동기화는 제공 범위에 포함되지 않습니다.

### 파일을 나누는 기준

프로젝트에서 필요한 CSS만 선택할 수 있도록 파일을 나눕니다. 타입 값은 `_type-scale.scss`에 정의하고 클래스는 `_type.scss`에서 생성합니다. 프리미티브에서 타입 값을 참조해도 `primitives.css`에 타입 클래스가 중복으로 포함되지 않습니다.

```js
import 'neyuki/css/index.css'        // 전부
import 'neyuki/css/tokens.css'       // 토큰만
```

Dart Sass에서 믹스인까지 가져오려면 Node 패키지 importer를 사용합니다(`sass --pkg-importer=node app.scss app.css`).

```scss
@use 'pkg:neyuki' as ny;
```

일반 HTML에도 전체 CSS를 연결할 수 있습니다. 프로젝트의 리셋을 유지하려면 `tokens.css`, `type.css`, `primitives.css`를 순서대로 불러와 주세요.

```html
<link rel="stylesheet" href="/vendor/neyuki/index.css">
<button class="ny-button" type="button">저장</button>
```

프로젝트에서 캐스케이드 레이어로 적용 순서를 관리한다면 스타일시트 상단에서 `@import url("/vendor/neyuki/index.css") layer(neyuki);`로 불러옵니다. 개별 CSS도 같은 레이어에서 순서대로 가져오고, 프로젝트 스타일은 뒤쪽 레이어나 레이어 밖에 둡니다.

---

## 시각 규칙

버튼의 강조 정도로 작업의 중요도를 구분하고, 표면의 형태와 그림자로 각 영역의 역할을 표시합니다. 색상, 서체, 상태, 모션은 neyuki 토큰을 사용하며 기본 터치 영역은 44px입니다.

- 테두리가 있는 보조 버튼에는 `.ny-button--outline`을 사용합니다. 반복 작업에는 포인터를 올렸을 때 배경이 표시되는 `--subtle`, 글자색으로 상태를 표시하는 보조 작업에는 `--transparent`를 사용합니다. 기존 공개 이름인 `--secondary`도 유지하며, 외형 변형은 icon·sm과 조합할 수 있습니다.
- secondary는 `--text`를 유지하고 `--surface` 위에 중립 틴트를 적용합니다. subtle과 단독 icon은 `--text-2`, outline은 `--text`를 유지합니다. 투명 버튼은 글자색을, danger는 배경을 soft에서 solid로 바꾸며, 선택한 항목과 현재 탐색 위치는 조작 중에도 강조 글자색을 유지합니다.
- 입력 필드는 `--border-strong`으로 구분합니다. 팝업, 보조 버튼, 페이지 버튼의 장식 경계에는 `--border`를 사용하며, 각 작업의 차이는 주로 라벨, 표면, 초점 표시로 알립니다.
- 컨트롤에는 `--radius-sm`(4px), 컨테이너와 피드백 요소에는 `--radius-md`(8px), 떠 있는 패널에는 `--radius`(12px)를 적용합니다. `--radius-img`(4px)와 pill도 기존 값을 유지합니다.
- 중립 상태에는 `--control-hover`와 `--control-press`를 사용합니다. 링크와 투명 버튼을 누르면 `--accent-text-press`, 선택된 페이지의 호버와 누름에는 `--accent-soft-hover`와 `--accent-soft-press`를 적용합니다.
- 장식용 호버는 `(hover: hover) and (pointer: fine)` 조건에서만 적용합니다. 누름과 초점, 툴팁을 열고 유지하는 동작은 각 입력 방식에 맞게 구현합니다.
- 메뉴·툴팁·토스트는 `--shadow-popup`, 시트는 `--shadow-overlay`, 다이얼로그는 `--shadow-modal`을 사용합니다. `--shadow-sm`과 `--shadow-md`도 유지합니다. `tokens.json.shadow.light/dark`의 DTCG 합성 토큰은 `.fig`의 DROP_SHADOW 효과로 적용합니다.
- 메뉴, 툴팁, 다이얼로그의 진입 시간은 140ms이며 시트는 표시 방향에 맞춰 180ms 동안 열립니다. 탭은 라벨 아래 짧고 둥근 표시선으로 선택 상태를 알립니다. 초점 이동, Escape, 닫기는 즉시 처리하며 동작 줄이기 설정에서는 진입 애니메이션을 생략합니다.

표면색으로 그룹을 구분하고, 반복 행에는 `--border`를 사용합니다. 섹션은 `.ny-sections`의 간격이나 `.ny-divider--strong`으로 나누고, 외곽을 식별해야 하는 컨트롤에는 표면과의 대비가 3:1 이상인 `--border-strong`을 사용합니다. 그림자는 떠 있는 표면을 표시하고, 재질은 바탕과 콘텐츠, 위에 겹쳐지는 영역을 구분합니다.

## 색 토큰

### 스케일 램프 (`--ny-*`)

스케일 램프는 시스템 내부에서 시맨틱 색을 정의하는 데 사용합니다. 실제 제품에서 검증한 색을 기준점으로 삼고 그 사이 값을 보간했습니다. 단계가 올라갈수록 상대 휘도는 낮아지며, 제품 UI에서는 시맨틱 색만 참조합니다.

- `--ny-slate-{0…1000}`은 푸른 기가 약하게 도는 무채색이며 기준점 20개를 사용합니다.
- `--ny-blue-{50…900}`, `--ny-green-*`, `--ny-amber-*`, `--ny-red-*`는 각각 기준점 10개를 사용합니다.

각 기준점은 반투명 토큰에서도 같은 색을 쓸 수 있도록 RGB 채널 값 세 개를 `-rgb`로 제공합니다(`--ny-blue-600-rgb: 0 118 180`).

### 시맨틱 매핑

라이트와 다크 값은 `_tokens.scss`의 같은 맵에 쌍으로 정의합니다. 이 맵에서 모드별 CSS를 생성해 두 곳의 값을 따로 관리할 필요가 없습니다.

| 시맨틱 | 라이트 | 다크 | 용도 |
| --- | --- | --- | --- |
| `--bg` | `--ny-slate-25` | `--ny-slate-950` | 페이지 배경 |
| `--surface` | `--ny-slate-0` | `--ny-slate-900` | 주 표면 |
| `--surface-2` | `--ny-slate-50` | `--ny-slate-875` | 보조 표면 |
| `--surface-3` | `--ny-slate-75` | `--ny-slate-850` | 채워진 컨트롤·칩 배경 |
| `--material-ground` | `--ny-slate-0` | `--ny-slate-950` | 불투명 재질 바탕 |
| `--material-tint` | `blue-600 / 4.5%` | `blue-400 / 7.5%` | 바탕 강조색 번짐 |
| `--material-wash` | `slate-300 / 10%` | `slate-300 / 7%` | 바탕 중립색 번짐 |
| `--material-layer` | `slate-0 / 88%` | `slate-900 / 90%` | 반투명 콘텐츠 층 |
| `--material-veil` | `slate-0 / 96%` | `slate-900 / 94%` | 반투명 겹침 표면 |
| `--material-edge` | `--ny-slate-150` | `--ny-slate-800` | 재질 경계 |
| `--material-blur` | 12px | 12px | 베일 배경 흐림 |
| `--border` | `--ny-slate-150` | `--ny-slate-800` | 기본 경계 |
| `--border-strong` | `--ny-slate-500` | `--ny-slate-500` | 입력 필드 경계 |
| `--text` | `--ny-slate-925` | `--ny-slate-100` | 본문 |
| `--text-2` | `--ny-slate-600` | `--ny-slate-300` | 보조 텍스트 |
| `--text-3` | `--ny-slate-550` | `--ny-slate-400` | 메타 텍스트 |
| `--text-on-fill` | `--ny-slate-0` | `--ny-slate-950` | 채워진 강조·상태 면 위의 글자 |
| `--accent` | `--ny-blue-600` | `--ny-blue-400` | 강조 면·초점 링·활성 표시 |
| `--accent-hover` | `--ny-blue-700` | `--ny-blue-300` | 강조 면 호버 |
| `--accent-press` | `--ny-blue-800` | `--ny-blue-500` | 강조 면 누름 |
| `--accent-text-press` | `--ny-blue-800` | `--ny-blue-350` | 링크·투명 버튼 누름 |
| `--accent-text` | `--ny-blue-700` | `--ny-blue-300` | 강조색 글자·링크 |
| `--accent-soft` | `blue-600 / 10%` | `blue-400 / 18%` | 낮은 강조의 배경색 |
| `--accent-ring` | `blue-600 / 35%` | `blue-400 / 35%` | 반투명 초점 링 |
| `--ok` | `--ny-green-700` | `--ny-green-300` | 정상 |
| `--ok-soft` | `green-600 / 12%` | `green-300 / 14%` | 정상 면 |
| `--warn` | `--ny-amber-700` | `--ny-amber-300` | 주의 |
| `--warn-soft` | `amber-600 / 12%` | `amber-300 / 14%` | 주의 면 |
| `--danger` | `--ny-red-600` | `--ny-red-300` | 위험 |
| `--danger-on-fill` | `--ny-slate-0` | `--ny-slate-950` | 채워진 위험 면 위의 글자 |
| `--danger-soft` | `red-600 / 10%` | `red-300 / 14%` | 위험 면 |
| `--control-hover` · `--control-press` | slate-700 / 5.7% · 11% | slate-300 / 6.2% · 11.4% | 표면 위에 합성하는 중립 상태 틴트 |
| `--accent-soft-hover` · `--accent-soft-press` | blue-600 / 14% · 16% | blue-400 / 22% · 28% | 선택 상태의 상호작용 |
| `--shadow-popup` · `--shadow-overlay` · `--shadow-modal` | key + ambient | key + ambient | 메뉴·툴팁 / 시트 / 다이얼로그 |

### 모드 전환

```css
:root { … }                                        /* 라이트가 기본 */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { … }            /* 시스템 다크 */
}
:root[data-theme="dark"]  { … }                    /* 명시 지정이 우선 */
:root[data-theme="light"] { … }
```

시스템 다크 모드의 선택자에 `:not([data-theme="light"])`를 추가하면 사용자가 직접 선택한 라이트 모드가 유지됩니다.

`#0086cc`(blue-500)를 배경으로 쓸 때 대비는 흰색 3.98:1, 순검정(`#000000`) 5.28:1, 라이트의 `--text`인 slate-925 4.38:1, 다크의 `--text-on-fill`인 slate-950 4.81:1입니다.

라이트의 `--accent`는 한 단계 어두운 blue-600을 사용해 흰 글자와의 대비를 4.94:1로 높입니다. 다크는 한 단계 밝은 blue-400을 사용해 slate-950과의 대비를 AA 기준(4.5:1)에서 여유가 있는 5.93:1로 높입니다. blue-500은 라이트 호버 아래 단계와 다크 누름 상태에 쓰이는 공통 기준점입니다.

---

## 대비 실측값

`tokens.json`의 값으로 계산한 WCAG 2.x 대비입니다. 반투명한 면은 아래 표면과 합성한 색으로 측정합니다. 본문 텍스트는 4.5:1, 큰 텍스트와 컨트롤 경계는 3:1이 기준입니다. 비활성 컨트롤은 WCAG 대비 기준에서 제외되지만 문구는 읽을 수 있게 표시합니다.

| 짝 | 라이트 | 다크 |
| --- | --- | --- |
| `--text` on `--bg` | 16.19 | 16.34 |
| `--text` on `--surface` | 17.40 | 14.83 |
| `--text-2` on `--bg` | 6.00 | 7.66 |
| `--text-2` on `--surface` | 6.46 | 6.95 |
| `--text-2` on `--surface-2` | 5.89 | 6.29 |
| `--text-2` on `--surface-3` | 5.52 | 5.60 |
| `--text-3` on `--bg` | 4.61 | 6.28 |
| `--text-3` on `--surface` | 4.96 | 5.70 |
| `--accent-text` on `--bg` | 5.35 | 8.28 |
| `--accent-text` on `--surface` | 5.75 | 7.52 |
| `--accent-text-press` on `--surface-3` | 5.39 | 4.76 |
| `--accent-text` on `--accent-soft` (over `--surface`) | 5.00 | 5.84 |
| `--text-on-fill` on `--accent` | 4.94 | 5.93 |
| `--danger-on-fill` on `--danger` | 5.92 | 7.10 |
| `--ok` on `--bg` | 6.84 | 10.81 |
| `--warn` on `--bg` | 6.67 | 11.45 |
| `--danger` on `--bg` | 5.51 | 7.10 |
| `--ok` on `--ok-soft` (over `--surface`) | 6.22 | 7.32 |
| `--warn` on `--warn-soft` (over `--surface`) | 6.07 | 7.71 |
| `--danger` on `--danger-soft` (over `--surface`) | 5.03 | 5.25 |
| `--accent` on `--bg` (비텍스트) | 4.60 | 5.93 |
| `--border-strong` on `--surface` (비텍스트) | 4.06 | 4.28 |
| `--border-strong` on `--surface-2` (비텍스트) | 3.70 | 3.87 |
| `--border-strong` on `--surface-3` (비텍스트) | 3.47 | 3.45 |

문서에서 허용하는 글자색과 표면색 조합은 두 모드에서 4.5:1 이상입니다. 테마를 변경한 뒤에는 `npm run check`와 브라우저 검사를 다시 실행해 주세요.

중립 틴트는 `--bg`, `--surface`, `--surface-2`, `--surface-3` 각각에 합성합니다. 기본과 호버, 호버와 누름 상태의 대비는 각각 1.08:1 이상이며, 합성된 표면 위의 `--text`와 `--text-2`는 4.5:1 이상을 유지합니다. 두 모드의 결과는 문서 사이트 `/tokens/`의 대비 표에서 확인할 수 있습니다.

입력 필드와 미선택 칩의 경계에는 표면 대비가 3:1 이상인 `--border-strong`을 사용합니다. 대비가 낮은 `--border`(표면 위 라이트 1.22, 다크 1.32)는 장식 구분선과 비활성 컨트롤에 적용합니다. 입력 필드에는 라벨과 초점·오류 표시도 함께 제공합니다.

라이트 모드에서 `--surface-3` 위 `--text-3`의 대비는 4.24:1로 기준에 미치지 못합니다. 배지와 칩의 항목 수에는 `--text-2`를 사용합니다.

---

## 간격 스케일

간격은 4px 단위로 정합니다. 단계 번호에 4를 곱하면 픽셀 값을 확인할 수 있으며, 아이콘 여백과 칩 안쪽처럼 간격이 좁은 곳에는 반 단계인 2·6·10px을 사용합니다.

| 토큰 | px | 토큰 | px | 토큰 | px |
| --- | --- | --- | --- | --- | --- |
| `--space-0-5` | 2 | `--space-3` | 12 | `--space-12` | 48 |
| `--space-1` | 4 | `--space-4` | 16 | `--space-14` | 56 |
| `--space-1-5` | 6 | `--space-5` | 20 | `--space-16` | 64 |
| `--space-2` | 8 | `--space-6` | 24 | `--space-20` | 80 |
| `--space-2-5` | 10 | `--space-7` | 28 | `--space-24` | 96 |
| | | `--space-8` | 32 | `--space-32` | 128 |
| | | `--space-10` | 40 | | |

### 스케일에 없는 소비자 값

기존 프로젝트의 간격을 neyuki의 스케일에 맞춘 예시입니다. 기존 값과 가장 가까운 단계를 사용했으며, 새 프로젝트에서는 실제 배치에 맞춰 간격을 선택합니다. 표의 rem 값은 루트 글자 크기가 `62.5%`였을 때 화면에 표시된 px로 환산했습니다.

| 실측 | 가장 가까운 단계 | 실측 | 가장 가까운 단계 |
| --- | --- | --- | --- |
| 3px | `--space-0-5` (2) | 18px | `--space-4` (16) |
| 5px · 4.5px | `--space-1` (4) | 22px | `--space-5` (20) |
| 7px · 6.5px | `--space-1-5` (6) | 30px | `--space-7` (28) |
| **9px** | `--space-2` (8) | 50px (`5rem`) | `--space-12` (48) |
| 11px · 13px | `--space-3` (12) | 60px (`6rem`) | `--space-14` (56) |
| 14px · 15px | `--space-4` (16) | 112px | `--space-24` (96) |

---

## 모션 토큰

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--dur-fast` | 140ms | 색, 경계, 1px 이동에 사용하는 기본값 |
| `--dur-base` | 180ms | 트랙 이동과 펼침 |
| `--dur-slow` | 200ms | 이미지처럼 면적이 큰 영역의 전환 |
| `--ease-out` | `cubic-bezier(.22,.61,.36,1)` | 진입과 상태 전환 |
| `--ease-in-out` | `cubic-bezier(.45,0,.55,1)` | 왕복 동작 |

동작 줄이기 설정은 배포 CSS에서 처리합니다.

1. `tokens.css`는 `prefers-reduced-motion: reduce`에서 `--dur-*` 토큰을 `0ms`로 바꿉니다.
2. `reset.css`는 토큰을 사용하지 않는 전환에도 `transition-duration`과 `animation-duration`을 `0.01ms`로 적용합니다. `animationend` 이벤트가 계속 발생하도록 0보다 큰 값을 사용합니다.

---

## 형태 · 치수 · 서체

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--radius` | 12px | 팝업·패널 |
| `--radius-md` | 8px | 카드·피드백 |
| `--radius-sm` | 4px | 버튼·필드 |
| `--radius-img` | 4px | 이미지·배지 |
| `--radius-pill` | 999px | 칩 |
| `--tap` | 44px | 최소 터치 대상 |
| `--icon-size` | 16px | 기본 아이콘 |
| `--icon-size-sm` / `-lg` | 14px / 20px | |
| `--font` | **Pretendard JP** + 시스템 폴백 | 아래 "서체" 참고 |
| `--font-mono` | 시스템 고정폭 서체 스택 | Pretendard는 고정폭 서체를 제공하지 않습니다. |
| `--page-max` | 1120px | 페이지 최대 폭 |
| `--measure` | 540px | 읽기 폭 |
| `--gutter` | `clamp(--space-5, 3vw, --space-8)` | 좌우 여백 |

---

## 서체

영어, 한국어, 일본어를 함께 사용하는 UI에 Pretendard JP를 기본으로 적용합니다. 프로젝트에 맞는 서체를 사용하려면 `--font`와 `--font-mono`를 변경할 수 있습니다.

```
--font: "Pretendard JP Variable", "Pretendard JP", <기존 시스템 스택>
```

neyuki CSS와 npm tarball에는 폰트 파일이 포함되지 않습니다. Pretendard JP를 사용하려면 프로젝트에서 직접 불러와 주세요. 불러오지 않으면 시스템 서체가 적용됩니다.

```bash
npm i pretendard-jp
```

```js
// 가변 서체의 동적 서브셋으로 필요한 글리프만 불러옵니다.
import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'
```

문서 사이트는 `docs/src/routes/+layout.svelte`에서 폰트를 불러옵니다. 다른 서체를 지정해도 타입 스케일의 크기, 행간, 굵기 값은 그대로 적용됩니다.

Pretendard에서 고정폭 서체를 제공하지 않으므로 `meta-label`과 `data-value`는 `--font-mono`의 시스템 고정폭 서체를 사용합니다.

## 타입 스케일

`_type-scale.scss`의 같은 맵에서 클래스(`.ny-article-body`)와 믹스인(`ny-text(article-body)`)을 생성합니다.

| 이름 | 크기 | 행간 | 굵기 | 자간 |
| --- | --- | --- | --- | --- |
| `display-lede` | `clamp(23px, 3.2vw, 34px)` | 1.12 | 600 | −.03em |
| `page-title` | `clamp(26px, 3.6vw, 37px)` | 1.16 | 600 | −.03em |
| `section-title` | 20px | 1.35 | 600 | −.015em |
| `feed-title` | 17px | 1.3 | 600 | −.014em |
| `card-title` | 16px | 1.25 | 600 | −.012em |
| `article-body` | 17px | 1.78 | 400 | — |
| `ui-body` | 15px | 1.6 | 400 | — |
| `caption` | 13.5px | 1.5 | 400 | — |
| `meta-label` | 11px mono | 1.4 | 400 | .08em, uppercase |
| `data-value` | 24px mono | 1.15 | 500 | −.02em, tabular |

- `font-family`는 `var(--font)` 또는 `var(--font-mono)`를 참조합니다. 서체를 바꿔도 타입 스케일의 값은 유지됩니다.
- 한국어는 `keep-all`, 일본어는 `line-break: strict`를 적용합니다. 중국어와 언어가 지정되지 않은 텍스트는 기본 줄바꿈을 따릅니다. 제목은 `text-wrap: balance`로 줄 길이를 맞춥니다.
- 강조색 영역에서도 해당 영역의 글자색을 유지할 수 있도록 색과 타입 스타일은 별도로 지정합니다. 기본 조합은 `caption`과 `--text-2`, `meta-label`과 `--text-3`입니다.
- 리셋은 `ui-body` 믹스인을 사용해 `body`의 기본 글자 스타일을 지정합니다.

```scss
@use 'pkg:neyuki' as ny;
.excerpt { @include ny.ny-text(article-body); }
```

```html
<p class="ny-article-body">…</p>
```

---

## 프리미티브

버튼, 링크, 필드와 같은 기본 요소를 CSS 클래스로 제공합니다. 사용하는 프레임워크나 제품에 관계없이 여러 화면에서 재사용할 수 있습니다.

| 클래스 | 변형 | 비고 |
| --- | --- | --- |
| `.ny-button` | `--secondary` `--outline` `--subtle` `--transparent` `--danger` `--icon` `--sm` | 한 화면에서 가장 중요한 작업 하나를 주 버튼으로 표시합니다. |
| `.ny-link` | `--quiet` | 링크를 식별할 수 있도록 밑줄을 유지합니다. |
| `.ny-nav-link` | — | `nav` 안의 실제 링크에 사용합니다. 현재 페이지는 `aria-current="page"`, 표시선, 굵기, 색으로 구분합니다. |
| `.ny-field` | `__label` `__hint` `__error` | 라벨·컨트롤 그룹 |
| `.ny-input` `.ny-textarea` | `--mono` | HTML `input`과 `textarea`에 직접 적용합니다. `.ny-field` 없이도 사용할 수 있습니다. |
| `.ny-select` | — | HTML `select`와 프로젝트의 펼침 아이콘을 감싸는 래퍼에 적용합니다. |
| `.ny-chip` | `__count` `--sm` | 선택 상태는 체크 모양 + `aria-pressed` |
| `.ny-badge` | `__dot` `--accent` `--ok` `--warn` `--danger` | 조작이 필요 없는 상태나 분류를 표시합니다. |
| `.ny-focus-ring` | — | 프로젝트에서 만든 컨트롤에 초점 링을 추가합니다. |
| `.ny-divider` | `--strong` `--vertical` | |
| `.ny-icon` | `--sm` `--lg` | 크기·선 굵기 통일 |

`.ny-visually-hidden`으로 스크린 리더에서만 읽을 텍스트를 지정할 수 있습니다. 아이콘만 있는 버튼에 이름을 제공할 때 사용합니다.

### flex 컨테이너 안에서 눌리지 않게

destyle의 `* { min-width: 0 }` 때문에 `display: flex` 컨테이너의 항목이 콘텐츠보다 좁아질 수 있습니다. 실제로 버튼 너비가 34px(안쪽 여백 32px, 텍스트 2px)까지 줄며 라벨이 잘려 캔버스 표본과 다르게 표시됐습니다.

`.ny-button`, `.ny-chip`, `.ny-badge`에는 `flex: none`을 적용해 필요한 너비를 유지합니다. `.ny-input` 같은 입력 컨트롤은 영역에 맞춰 너비를 늘릴 수 있도록 `flex: none`을 적용하지 않습니다.

### 상태

대화형 기본 요소는 **hover, press, focus-visible, disabled** 상태를 지원합니다. 비활성 스타일은 `:disabled`와 `[aria-disabled="true"]` 모두에 적용하며, 이 상태에서는 호버와 누름 스타일을 표시하지 않습니다.

기본 버튼은 `ui-body`(15px, 600), `--sm` 버튼과 배지는 `caption`(13.5px, 600)을 사용합니다. 배지의 모서리 반경은 4px입니다. 고정폭 서체와 영문 대문자 스타일은 메타데이터와 수치에만 사용합니다.

미선택 칩은 불투명도 1로 표시하며, 선택한 칩은 포인터를 올리거나 눌러도 선택색을 유지합니다. 비활성 칩의 불투명도는 .5입니다. 비활성 버튼은 변형에 관계없이 `--surface-2`, `--text-3`, `--border`의 중립색을 사용합니다.

HTML 버튼에는 `disabled`를 우선 사용합니다. `aria-disabled`는 표시와 의미를 제공하므로, 이를 사용할 때는 프로젝트에서 클릭과 키보드 실행을 차단해야 합니다.

### 기본 높이와 작은 크기

기본 높이는 터치 영역을 확보할 수 있도록 `--tap`(44px)을 사용합니다. 촘촘한 배치에서는 `--sm`(32px)을 선택할 수 있으며, 최소 44px이 필요한 주요 작업에는 기본 크기를 사용해 주세요.

6px 간격의 촘촘한 행에서는 가상 요소로 확장한 터치 영역이 서로 겹칠 수 있으므로, 가상 요소로 터치 영역을 확장하지 않습니다.

### 공통 토큰과 개별 스타일 값

공통 색과 간격에는 토큰을 사용합니다. 치수와 간격은 간격 스케일을, 전환은 모션 토큰을, 서체는 타입 스케일을 참조합니다. 선의 두께와 초점 링의 치수, 개별 패턴의 최대 너비와 레이어, 상대적인 글자 크기는 `primitives.css`에서 값으로 지정합니다.

### select의 표시자

`.ny-select` 래퍼는 펼침 아이콘의 자리를 잡습니다. 아이콘은 각 프로젝트에서 Lucide의 `chevron-down`을 추가합니다.

```html
<label for="kind">자료 유형</label>
<span class="ny-select">
  <select id="kind"><option>전체 자료</option><option>문서</option></select>
  <ChevronDown class="ny-icon" aria-hidden="true" />
</span>
```

커스텀 아이콘을 생략할 때는 `appearance: auto` 등으로 브라우저 기본 표시를 복원합니다. `.ny-select`는 `select` 요소를 감싸는 래퍼에만 적용합니다. `/primitives/`에서 라벨, 초점, 오류, 비활성 상태와 44px 높이를 확인할 수 있습니다.

### 리셋 이후 native 컨트롤 사용

neyuki가 스타일을 제공하지 않는 컨트롤을 사용할 때는 리셋의 영향도 확인합니다. HTML range 입력을 사용할 때는 해당 컨트롤에만 기본 표시를 복원할 수 있습니다.

```html
<label for="font-scale">글자 크기</label>
<input id="font-scale" type="range" min="80" max="200" value="100"
  style="appearance: auto; min-height: var(--tap); width: 100%" />
```

트랙과 손잡이가 보이고 방향키, Home, End로 값을 바꿀 수 있는지 확인합니다. 라벨 연결과 값 보존도 확인하고, `appearance`는 필요한 입력 요소에만 적용해 주세요.

### 프리미티브 / 피처 경계

| | neyuki에서 제공 | 프로젝트에서 구현 |
| --- | --- | --- |
| 성격 | 여러 화면에서 재사용하는 기본 UI | 제품에 필요한 화면과 동작 |
| 예 | button, field, chip, badge, focus | 상품 카드, 활동 목록, 상세 패널 |

한 제품에서 먼저 필요해진 요소도 여러 화면에서 재사용할 수 있다면 시스템에 포함할 수 있습니다. 기능에 필요한 데이터, 업무 규칙, 서버 요청은 각 프로젝트에서 구현합니다.

### 선택 · 피드백 · 화면 패턴

| 요소 | 계약 |
| --- | --- |
| `.ny-choice` + `.ny-checkbox` / `.ny-radio` | HTML 입력과 라벨을 연결해 라벨 전체에 최소 44px의 터치 영역을 제공합니다. 복수 선택에는 체크박스, 같은 `name`에서 하나만 고를 때는 라디오를 사용합니다. 그룹은 `fieldset`과 `legend`로 구성하고 일부 선택은 DOM 속성 `indeterminate`로 지정합니다. |
| `.ny-choice` + `.ny-switch` | 즉시 적용하는 설정에 `input[type=checkbox][role=switch]`를 사용합니다. `checked`와 `disabled`는 HTML 기본 동작을 유지합니다. |
| 처리 중인 버튼 | `.ny-button[aria-busy=true]`와 `disabled`를 적용합니다. `.ny-button__label`에 원래 문구를 유지해 너비를 고정하고 `.ny-spinner[aria-hidden=true]`를 겹쳐 표시합니다. 접근 가능한 이름에도 진행 상태를 포함합니다. |
| `.ny-spinner` / `.ny-skeleton` | 장식 요소입니다. 처리 중인 영역에는 `aria-busy`와 별도의 상태 문구를 제공합니다. 동작 줄이기 설정에서는 애니메이션을 생략합니다. |
| `.ny-alert` | 안내, ok, warn, danger 상태를 제공합니다. 오류에는 제목과 복구 방법을 함께 표시하고 필수 안내는 화면에 남깁니다. 동적으로 발생하는 긴급 오류에만 `role="alert"`를 사용합니다. |
| `.ny-toast` / `.ny-toast-region` | 처음부터 렌더링한 `role="status"`에 메시지만 넣고, 닫기와 실행 취소 버튼은 라이브 영역 밖에 둡니다. 사용자가 닫을 때까지 표시하며 초점은 현재 작업에 유지합니다. |
| `.ny-empty` | 항목이 없는 상태, 필터 결과가 없는 상태, 조회 오류를 구분합니다. 각각 추가, 필터 초기화, 다시 시도 작업을 제공합니다. |
| `.ny-dialog` | HTML `dialog`를 `showModal()`로 엽니다. 제목과 필요한 설명을 연결하고 용도에 맞게 초기 초점을 지정합니다. Escape로 닫을 수 있으며, 닫은 뒤 호출 버튼이 사라졌다면 목록 제목 등 적절한 위치에 초점을 둡니다. |
| `.ny-stack` / `.ny-actions` / `.ny-form-grid` | 각각 세로 간격, 줄바꿈할 수 있는 버튼 묶음, 좁은 화면에서 한 열이 되는 폼을 제공합니다. 전체 화면 배치는 프로젝트에서 정합니다. |

CSS는 요소의 외형을 제공합니다. 클릭 차단, 입력값 검증, 비동기 처리와 상태 알림, 대화상자 열기와 닫기는 프로젝트 코드에서 구현합니다. 기본 동작은 `/patterns/` 예제에서 확인할 수 있습니다.

저장 중 사용자가 초점을 옮겼다면 결과를 알릴 때도 새 초점 위치를 유지합니다. 작업에 실패하면 입력값과 검색 조건을 보존합니다.

### 유사 요소 선택 기준

| 상황 | 요소 선택 |
| --- | --- |
| 화면에 남겨야 할 안내, 완료 알림, 비어 있는 결과 | 안내와 복구 방법을 화면에 남기려면 **Alert**, 작업을 계속할 수 있는 결과 알림에는 **Toast**, 결과가 없는 이유와 다음 작업을 알릴 때는 **Empty**를 사용합니다. |
| 작업을 잠시 멈추거나 맥락을 이어갈 때 | 독립 작업에는 **Dialog**, 응답이 필요한 중요 확인에는 **AlertDialog**, 현재 맥락에서 이어지는 작업에는 **Sheet**를 사용합니다. 한 버튼에서 명령 목록을 열 때는 **Menu**, 짧은 보조 설명에는 **Tooltip**을 사용합니다. |
| 현재 보기나 값을 선택할 때 | 필터는 **Chip**, 연결된 패널 전환은 **Tab**, 같은 영역에서 보기 방식만 바꾸는 경우는 **`aria-pressed` 버튼 그룹**을 사용합니다. 펼치기 전에는 항목을 숨기는 단일 선택에는 **Select**, 항목을 모두 보여 주는 단일 선택에는 **Radio**를 사용합니다. 독립·복수 선택에는 **Checkbox**, 즉시 적용하는 설정에는 **Switch**를 사용합니다. |
| 작업이 진행 중일 때 | 개별 작업의 진행 상태에는 **Spinner**, 형태를 예측할 수 있는 콘텐츠의 로딩에는 **Skeleton**을 사용합니다. |
| 항목을 읽거나 비교할 때 | 항목과 관련 작업을 행마다 표시하려면 **List Row**, 열을 따라 값을 비교하거나 정렬하려면 **Table**을 사용합니다. |

### 피해야 할 조합

| 조합 | 적용 규칙 |
| --- | --- |
| 버튼 외형 수식어 겹침 | secondary, outline, subtle, transparent, danger 중 하나를 선택합니다. danger에는 형태와 크기를 바꾸는 icon·sm만 더할 수 있습니다. |
| 클릭 가능한 List Row 안에 별도 버튼 배치 | 제목 링크와 보조 버튼을 형제 요소로 배치합니다. |
| Dialog의 헤더 닫기와 푸터 취소가 같은 동작 | 같은 닫기 동작을 실행하는 버튼은 한 곳에 둡니다. |
| Field Error와 Hint가 같은 자리 사용 | 오류가 생기면 힌트 자리에 오류를 표시하고, 컨트롤의 설명 연결도 오류 메시지로 바꿉니다. |

### 이동 · 오버레이

| 요소 | 계약 |
| --- | --- |
| `.ny-tabs` · `.ny-tab` · `.ny-tabpanel` | `tablist`, `tab`, `tabpanel` 역할을 지정하고 ID를 연결합니다. 선택한 탭만 `tabindex="0"`을 지정합니다. 좌우 방향키와 Home·End는 초점만 옮기고 Enter·Space로 선택합니다. URL 이동에는 링크를 사용합니다. |
| `.ny-menu-anchor` · `.ny-menu` · `.ny-menu-item` | 호출 버튼 아래에 짧은 명령 목록을 엽니다. 자동 방향 전환과 남은 높이에 따른 조절은 제품에서 구현합니다. `aria-haspopup`, `aria-expanded`, `aria-controls` 및 `menu`와 `menuitem` 역할을 지정합니다. 위아래 방향키, Home·End, 첫 글자로 이동하며 비활성 항목은 건너뜁니다. Escape나 항목 선택은 호출 버튼으로 초점을 돌려보내고, Tab이나 메뉴 밖 클릭·초점 이동은 메뉴를 닫습니다. 사이트 탐색에는 `nav`를 사용합니다. |
| `.ny-sheet` · `.ny-sheet--bottom` | HTML `dialog`를 `showModal()`로 열어 오른쪽이나 아래쪽에 표시합니다. 제목, 필요한 설명, 초기 초점, Escape, 초점 복귀를 연결합니다. 기본 안전 영역 여백과 전체 스크롤을 제공합니다. |
| `.ny-tooltip-anchor` · `.ny-tooltip` | `aria-describedby`와 `role="tooltip"`을 사용합니다. 호버, 초점, 터치로 열고 포인터를 툴팁 위로 옮겨도 열린 상태를 유지합니다. Escape로 닫을 수 있으며, 조작 요소와 필수 정보는 본문에 배치합니다. |
| `.ny-pagination` · `.ny-page` | `nav`로 묶고 현재 페이지에 `aria-current="page"`를 지정합니다. 같은 화면의 목록을 바꿀 때는 버튼, URL을 바꿀 때는 링크를 사용합니다. 첫 페이지의 이전과 마지막 페이지의 다음을 비활성화하며, 페이지와 결과 수를 표시하고 44px의 터치 영역을 확보합니다. |

긴 작업 목록은 `.ny-sheet`, 값 선택은 HTML `<select>`를 사용합니다. 호출 버튼을 기준으로 자동 배치하거나 높이를 조절해야 한다면 프로젝트에서 JavaScript나 CSS Anchor Positioning으로 구현합니다.

상태 관리, 이벤트 처리, 초점 이동은 `/navigation/`의 동작 예제를 참고해 프로젝트에서 구현합니다. 시트는 뷰포트 최대 높이에 도달하면 안에서 스크롤하고, 툴팁과 메뉴는 왼쪽 정렬이 기본입니다. 화면 가장자리에서는 프로젝트에서 가용 공간에 맞게 위치를 조정합니다.

모달은 열 때 초기 초점을 지정하고, 열린 동안 초점을 안에 유지합니다. Escape로 닫을 수 있게 하고 닫은 뒤 초점을 돌려보냅니다. 삭제 확인은 취소 버튼, 조회는 닫기 버튼, 편집은 첫 입력란이 초기 초점의 예입니다. 구조가 복잡하거나 긴 조회 화면에서는 읽기를 시작할 제목도 고려합니다. 초점 이동은 진입 애니메이션과 관계없이 즉시 처리합니다.

닫기, 취소, 적용, 삭제가 데이터에 미치는 영향은 프로젝트에서 정합니다. `/navigation/`의 설정 시트는 취소할 때 미적용 값을 버리지만, 메모 편집 예제는 닫거나 Escape를 눌러도 초안을 유지합니다. 조회에서는 저장된 값만 읽고 초안을 만들거나 수정하지 않습니다. 설정 시트의 취소 동작은 다른 편집기의 데이터 처리 방식에 맞게 조정해 주세요. 시트 방향의 전환 기준과 최대 높이도 프로젝트에서 정합니다.

- 삭제 확인에는 HTML `dialog`에 `role="alertdialog"`를 지정하고, 제목과 설명은 `aria-labelledby`와 `aria-describedby`로 연결합니다. 초기 초점은 취소 버튼에 둡니다.
- 토스트의 보조 작업은 되돌릴 수 있는 작업의 Undo 한 개로 제한합니다. Undo가 있어도 토스트는 사용자가 닫을 때까지 표시하고, 닫은 뒤에도 사용할 수 있는 복구 경로를 제공합니다.
- 시트 바깥을 눌러 닫는 동작은 데이터 손실이 없는 조회나 초안을 보존하는 시트에만 허용합니다.
- 긴 다이얼로그나 시트에서 제목과 버튼을 계속 표시하려면 한 본문에 `.ny-overlay-body`를 적용합니다. 본문은 `dialog`의 직접 자식 또는 `dialog > form`의 직접 자식으로 둡니다. 높이가 420px 이하이면 오버레이 전체가 스크롤됩니다. `/patterns/`의 긴 폼에서 확인할 수 있습니다.
- 폼은 첫 입력란에 초기 초점을 둡니다. 키보드로 읽기 전용 본문을 직접 스크롤해야 할 때만 이름 있는 `region`과 `tabindex="0"`을 사용합니다. 긴 설명부터 읽을 필요가 있다면 제목에 `tabindex="-1"`을 지정하고 초기 초점을 둡니다.
- 조작 요소와 필수 정보는 안전 영역 안에 배치합니다. 스크롤 끝에서 마지막 항목과 초점 표시가 잘리지 않는지 확인해 주세요.

---

## 배치 레시피

화면에 필요한 배치 클래스를 선택해 조합할 수 있습니다. 전체 화면 틀, 사이드바 너비, 사진 크기, 분할 비율은 프로젝트에서 정합니다. 간격은 기존 `space-*`를 사용하고 패널 너비는 해당 화면에 지정합니다. 블로그와 문서 도구 예제는 `/layout/`에서 확인할 수 있습니다.

| 레시피 | 기본 | 선택형 변형 |
| --- | --- | --- |
| `.ny-sections` | 구획 사이 32px (`space-8`) | `--relaxed`: 40px (`space-10`) |
| `.ny-section` | 제목 블록과 내용 사이 20px (`space-5`) | `--relaxed`: 24px (`space-6`) |
| `.ny-panel` | 패딩 24px, 자식 간격 16px | `--spacious`: 패딩 32px, 자식 간격 24px |
| `.ny-split` | 좁은 창 한 열, 간격 24px | 992px부터 주 콘텐츠 + 보조 영역, 간격 32px. 보조 영역 너비는 제품 지정 |
| `.ny-reading` | 중앙 읽기 열은 `--measure` | 직접 자식 `.ny-reading__wide`는 전체 폭 사용 |

```html
<div class="ny-sections ny-sections--relaxed">
  <section class="ny-section">
    <h2 class="ny-section-title">구획 제목</h2>
    <div class="ny-panel">콘텐츠</div>
  </section>
</div>
<div class="ny-split">
  <main>주 콘텐츠</main>
  <aside class="product-aside">보조 영역</aside>
</div>
```

`.ny-panel`은 안쪽 여백과 요소 배치를 제공합니다. 배경, 테두리, 모서리, 재질은 필요한 스타일을 별도로 적용하며, 재질 클래스만 추가해도 여백은 바뀌지 않습니다. 제목과 설명을 묶는 블록 안에는 `.ny-stack`, 제목 블록과 콘텐츠 사이에는 `.ny-section`을 사용합니다. 버튼 묶음에는 `.ny-actions`의 8px 간격을 적용합니다.

`.ny-split`의 DOM은 주 콘텐츠, 보조 영역 순이며 화면이 좁아져도 같은 순서를 유지합니다. 보조 영역은 프로젝트에서 `width: min(100%, 264px)`처럼 너비를 지정합니다. 264px은 예제 값입니다.

최소 너비가 큰 요소나 긴 단어가 본문 열을 밀어내지 않는지 확인합니다. 768/992/1200px 등 기존 전환점을 먼저 검토하고 실제 콘텐츠가 들어가는 위치를 기준으로 선택해 주세요. 네이티브 앱에서는 플랫폼의 배치와 터치 영역 기준을 별도로 적용합니다.

### 아이콘 탐색 링크

```html
<nav aria-label="자료 탐색">
  <a class="ny-nav-link" href="/articles/" aria-current="page">
    <BookOpen class="ny-icon" aria-hidden="true" /><span>전체 글</span>
  </a>
  <a class="ny-nav-link" role="link" aria-disabled="true">
    <Info class="ny-icon" aria-hidden="true" /><span>접근 권한이 없는 자료</span>
  </a>
</nav>
```

아이콘 탐색 링크는 URL을 이동할 때 사용합니다. HTML 링크의 Tab과 Enter 동작을 유지하며, 현재 URL은 프로젝트 라우터에서 갱신합니다. 최소 높이는 44px, 안쪽 여백은 12px 16px, 아이콘과 라벨 사이는 12px입니다. 글자 크기 15px와 행간 1.6을 적용하면 한 줄 높이는 48px이고, 긴 라벨이 줄바꿈하면 높이가 늘어납니다.

현재 위치는 2px 표시선과 글자 굵기 600, 선택색으로 알립니다. 초점에는 2px 링과 2px 바깥 여백을 적용합니다. 비활성 링크는 `href`를 제거해 탐색을 막고 `aria-disabled`로 상태를 알립니다. 호버, 누름, 현재 위치, 비활성의 상태 조합과 강제 색상 모드를 확인해 주세요.

### 장문과 확장 콘텐츠

```html
<article class="ny-reading">
  <div class="ny-prose"><h2>본문 제목</h2><p>읽기 폭의 본문</p></div>
  <figure class="ny-reading__wide">
    <img src="diagram.webp" alt="본문에서 설명하는 비교 도판" width="1200" height="600" />
    <figcaption>캡션은 본문 읽기 폭에 맞춥니다.</figcaption>
  </figure>
  <div class="ny-prose"><p>이어지는 본문</p></div>
</article>
```

확장 콘텐츠는 `.ny-prose`에서 음수 여백으로 늘리는 대신 `.ny-reading`의 직접 자식에 배치합니다. 표나 코드가 확장 열보다 넓으면 `.ny-table-scroll` 같은 내부 스크롤 영역을 사용합니다. 기본 읽기 폭은 540px이며, 프로젝트 테마에서 허용한 `--measure` 변경을 따릅니다.

680px 읽기 폭, 썸네일, 사진 높이, 워드마크, 404 숫자는 프로젝트에서 지정합니다. `page-title`과 `display-lede`의 역할, `.ny-prose`의 소제목 크기는 유지합니다. 역할이 겹치는 32px/34px 스타일이나 검증되지 않은 모바일 23px 규칙은 추가하지 않습니다.

### 선택형 앱 바 후보

`/layout/`의 앱 바는 프로젝트 CSS로 만든 예제입니다. 데스크톱 64px와 모바일 72px를 최소 높이의 참고 값으로 사용합니다. 검색, 탐색, 버튼이 줄바꿈하거나 글자를 확대하면 필요한 만큼 높이를 늘리고 안전 영역을 확보합니다. 모바일에서도 고정 높이에 맞추기 위해 내용을 자르거나 버튼을 숨기지 않습니다. 32px 아바타의 링크 영역은 최소 44px을 확보합니다.

`/layout/`과 배포 CSS만 적용한 표본에서 블로그와 문서 도구 배치를 확인합니다. 라이트와 다크, 320px와 전환점 및 넓은 창, 글자 200% 확대, 텍스트 간격, 키보드, 강제 색상 조건을 검사합니다. `.fig`의 `NavLink`와 Patterns 배치 표본에도 같은 역할과 간격을 적용합니다.

배포 CSS를 복사해 사용하는 프로젝트는 복사본을 별도로 갱신하고 해당 프로젝트의 기존 회귀 검사를 실행합니다.

---

## 아이콘

UI 아이콘은 [Lucide](https://lucide.dev)(ISC), 브랜드 마크는 [Simple Icons](https://simpleicons.org)(CC0)에서 가져옵니다. 아이콘을 직접 그리기보다 각 세트에서 필요한 아이콘을 선택하고, 프로젝트에 맞는 프레임워크 패키지나 SVG로 적용합니다.

| 환경 | 소비 방식 |
| --- | --- |
| React | `lucide-react` |
| Svelte | `@lucide/svelte` |
| 일반 HTML | Lucide SVG + `.ny-icon` |

Svelte에서는 `lucide-react`와 같은 버전 체계를 사용하는 `@lucide/svelte`를 설치합니다. 기존 `lucide-svelte`의 마지막 버전은 1.0.1입니다.

`.ny-icon`은 공통 크기와 선 굵기를 적용합니다. 같은 세트에서 필요한 아이콘을 선택하면 화면 간 형태를 일관되게 유지할 수 있습니다.

| 클래스 | 크기 | 선 굵기 | 용도 |
| --- | --- | --- | --- |
| `.ny-icon--sm` | 14px | 2 | 배지·칩 안 |
| `.ny-icon` | 16px | 1.75 | 기본 크기 · 버튼과 라벨 옆 |
| `.ny-icon--lg` | 20px | 1.5 | 단독 아이콘 버튼 |

아이콘 크기에 따라 선 굵기를 조정합니다. 굵기가 2이면 16px에서는 선이 뭉쳐 보이고 20px에서는 주변 글자보다 두드러져 보일 수 있습니다.

리셋은 `svg`가 flex 컨테이너에서 줄어들지 않도록 `flex: none`을 적용하고, 인라인 위치는 `vertical-align: -0.125em`으로 조정합니다. 선 굵기는 `.ny-icon`이 붙은 아이콘에만 적용하므로 삽화 SVG의 선 굵기는 그대로 유지됩니다.

아이콘만 있는 버튼에는 접근 가능한 이름을 지정합니다.

```html
<button class="ny-button ny-button--icon" aria-label="설정">
  <Settings class="ny-icon" aria-hidden="true" />
</button>
```

---

## 오버라이드 계약

변경한 토큰을 한 곳에서 확인할 수 있도록 프로젝트의 `theme.css`나 SCSS 테마 모듈에서 관리합니다.

| 구분 | 토큰 | 비고 |
| --- | --- | --- |
| **허용** | `--accent` 계열 전체 + `--text-on-fill`, `--font` / `--font-mono`, `--radius` 계열, `--page-max` / `--measure` / `--gutter` | 브랜드 색상, 서체, 모서리, 페이지 너비에 맞춰 변경할 수 있습니다. |
| **주의** | `--bg` / `--surface*` / `--text*` | 대비를 유지할 수 있도록 배경색과 글자색을 함께 바꿉니다. |
| **금지** | `--ny-*`(스케일 램프), `--space-*`, `--dur-*` / `--ease-*` | 제품 간 색상 스케일, 간격, 전환 속도를 일정하게 유지하는 공통 값입니다. |

`--font`의 기본값은 Pretendard JP입니다. 프로젝트에서 사용하는 서체에 맞춰 `--font`와 `--font-mono`를 바꿀 수 있습니다.

`--accent`를 밝은 색으로 변경할 때는 흰 글자와 배경의 대비가 낮아질 수 있으므로 `--text-on-fill`도 함께 조정합니다. 삭제처럼 되돌리기 어려운 작업에는 독립된 `--danger-on-fill`을 사용해 브랜드 글자색을 바꿔도 위험 상태 색을 유지합니다. 변경 후 위 표에 있는 조합의 대비를 다시 측정해 주세요.

```html
<link rel="stylesheet" href="/vendor/neyuki/index.css" />
<link rel="stylesheet" href="/theme.css" />
```

전체 테마 예제는 [product-theme.css](docs/src/lib/product-theme.css)에 있으며, `/conventions/`에서도 복사할 수 있습니다. `:root`만 재정의하면 시스템의 명시적 라이트 선택자가 우선할 수 있으므로 다음 선택자에 각각 지정합니다.

- 기본값과 명시적 라이트는 `:root, :root[data-theme='light']`에 지정합니다.
- 시스템 다크는 미디어쿼리 안에 있는 `:root:not([data-theme='light'])`에 지정합니다.
- 명시적 다크는 `:root[data-theme='dark']`에 지정합니다.

강조색의 soft, hover, pressed, 글자색을 함께 변경하고 danger 글자색은 별도로 유지합니다. 기본값, 시스템 다크, 명시적 라이트와 다크를 모두 확인해 주세요.

앱이 다크 모드여도 PDF 배경이 흰색이면 라이트 팔레트로 주석 대비를 확인합니다. iframe은 별도 문서이므로 테마, 루트 배경, 링크 스타일, 폰트를 직접 연결합니다.

CSS 파일이 복사됐는지와 렌더러가 실제로 불러왔는지를 각각 확인해 주세요. 콘텐츠 엔진의 자산 허용 목록에는 필요한 로컬 파일만 추가합니다.

---

## 규약

### rem

루트 글자 크기는 브라우저 기본값으로 유지합니다. `html { font-size: 62.5% }`를 적용하면 `rem`을 사용하는 치수도 함께 줄어듭니다.

치수와 웹 타입 스케일은 `px`를 기준으로 합니다. 반응형 제목의 `clamp()`에는 최소·최대 글자 크기를 `px`로 지정합니다.

브라우저 페이지를 200% 확대해 읽고 조작할 수 있는지 확인합니다. 브라우저 기본 글꼴 크기 설정을 따르도록 `font-size`만 `rem`으로 전환하는 작업은 별도의 접근성 과제로 다룹니다.

### 그리드 함정

- 12열 그리드에는 `repeat(12, minmax(0, 1fr))`를 사용합니다. `1fr`만 지정하면 콘텐츠의 최소 너비(`min-content`) 때문에 긴 단어가 열을 밀어내 그리드가 넘칠 수 있습니다.
- 행 높이를 맞추려면 그리드의 `grid-auto-rows`와 자식의 `height: 100%`를 함께 사용합니다. 항목 너비가 다르면 `aspect-ratio`로 계산한 높이도 달라집니다.

### 스케일 토큰

제품 UI에서는 시맨틱 토큰만 참조합니다. 내부 스케일 토큰 `--ny-*`를 직접 사용하면 모드를 전환해도 같은 색이 표시됩니다.

### 언어별 타이포

- 한국어 화면은 `<html lang="ko">`를 선언합니다. 다른 언어가 섞이면 해당 구간에 `lang`을 지정해 주세요. 타입 스케일은 리셋 없이도 중첩된 언어에 맞게 줄바꿈합니다.
- 제목은 `text-wrap: balance`로 줄 길이를 고르게 맞춥니다.
- 긴 URL은 리셋의 `overflow-wrap: break-word`로 줄바꿈합니다.
- 읽기 폭은 `--measure`(540px)로 제한하고 긴 본문을 시작 쪽에 정렬합니다.

### 다크모드

테마는 토큰에서만 전환합니다. 컴포넌트의 스타일은 공통으로 작성하고 `[data-theme]`이 적용된 상위 요소에서 시맨틱 토큰을 상속받습니다.

### 인터랙션

- 기본 전환에는 `--dur-fast`를 사용합니다. 포인터를 올리거나 버튼을 누르면 배경, 경계, 글자색으로 반응을 표시합니다. 버튼 위치는 유지하고 호버에서 전경색과 배경색을 뒤집지 않습니다.
- 모션 시간에는 `prefers-reduced-motion` 설정을 반영하는 지속 시간 토큰을 사용합니다.
- 키보드 초점이 보이도록 `:focus-visible` 스타일을 적용합니다. 초점 링을 제거할 때는 대체 표시를 제공해 주세요.

### 색 사용

`--accent`는 링크, 인용선, 활성 라벨, 태그와 기본 요소의 상태에만 사용합니다. 넓은 배경에는 표면색을 사용합니다. 영문 대문자 스타일은 `meta-label`에만 적용합니다.

색을 구분하기 어려운 사용자도 상태를 알 수 있도록 배지는 상태 이름을 글자로 표시합니다. 칩은 체크 표시와 `aria-pressed`로 선택 상태를 함께 알립니다.

### 이미지

- `object-fit: cover`로 영역을 채우고 `object-position`으로 이미지에서 보여 줄 위치를 정합니다.
- 첫 이미지에는 `loading="eager"`와 `fetchpriority="high"`를 지정합니다. 이후 이미지는 `loading="lazy"`로 불러옵니다.
- 이미지 로딩으로 배치가 움직이지 않도록 `width`와 `height`를 지정합니다.
- 콘텐츠 이미지의 `alt`에는 대체 텍스트를 작성합니다. 장식 이미지에만 `alt=""`를 사용합니다.

### 접근성

- 라이트와 다크 양쪽에서 본문 텍스트 대비는 **4.5:1 이상**, 큰 텍스트와 컨트롤 경계는 **3:1 이상**을 유지합니다.
- 기본 터치 영역은 44px(`--tap`)을 확보합니다.
- 아이콘만 있는 컨트롤에는 접근 가능한 이름을 지정합니다.
- 비활성 상태는 `aria-disabled` 또는 `:disabled`에 해당하는 HTML 비활성 상태로 보조 기술에 알립니다.

---

## Figma 토큰 임포트

`tokens.json`은 `src/`의 SCSS를 수정한 뒤 빌드로 갱신합니다. Figma에서 변수를 만들 때는 아래 절차에 따라 직접 가져옵니다.

기존 프로젝트는 문자열 값을 제공하는 `tokens.json`을 계속 사용할 수 있습니다. 외부 도구와 토큰을 교환하려면 DTCG 2025.10 형식의 `tokens.dtcg.json`을 사용합니다. 이 형식은 W3C Community Group 보고서이며 W3C Recommendation 표준은 아닙니다.

dimension과 duration은 value·unit 객체, color는 sRGB 객체로 변환하며 typography와 shadow의 하위 값도 변환합니다. 최상위 키는 컬렉션, `semantic` 아래의 `light`와 `dark`는 모드에 대응합니다.

```
tokens.json
├── semantic     ← 프로젝트에서 참조하는 light·dark 모드
├── scale        ← 내부 색상 램프 컬렉션
├── space  radius  size  duration  easing  font  layout
└── typography   ← 텍스트 스타일
```

### 절차

1. `npm run build`로 `tokens.json`과 `tokens.dtcg.json`을 갱신합니다.
2. Figma에서 DTCG를 지원하는 변수 가져오기 플러그인을 엽니다.
3. `semantic`을 **`Semantic` 컬렉션**으로 가져와 `light`와 `dark` 모드를 만듭니다. 제품 파일에서는 `Semantic`만 참조합니다.
4. `scale`은 단일 모드의 **`Scale` 컬렉션**으로 가져옵니다. 내부에서만 사용하므로 라이브러리에서 숨깁니다.
5. `space`, `radius`, `size`, `layout`은 단일 모드의 **`Metrics` 컬렉션**으로 가져옵니다.
6. `typography`는 **텍스트 스타일**로 만듭니다. 이름은 `ny/article-body` 형식을 권장합니다.
7. `duration`과 `easing`에 해당하는 Figma 변수 타입은 없습니다. 필요하면 프로토타입에 직접 입력하거나 참고 값으로 사용합니다.

### 이름 매핑

| CSS | tokens.json | Figma 권장 이름 |
| --- | --- | --- |
| `--bg` | `semantic.light.bg` · `semantic.dark.bg` | `Semantic/bg` |
| `--ny-slate-600` | `scale.slate.600` | `Scale/slate/600` |
| `--space-4` | `space.4` | `Metrics/space/4` |
| `--space-0-5` | `space.0-5` | `Metrics/space/0-5` |
| `--radius-sm` | `radius.sm` | `Metrics/radius/sm` |
| `--tap` | `size.tap` | `Metrics/size/tap` |
| `--icon-size` | `size.icon` | `Metrics/size/icon` |
| `.ny-article-body` | `typography.article-body` | 텍스트 스타일 `ny/article-body` |

시맨틱 토큰이 참조하는 스케일 별칭은 `$extensions.neyuki.alias`에 저장합니다(`{scale.slate.25}`). 플러그인이 별칭을 지원하면 별칭 경로로 토큰을 연결합니다. 지원하지 않는 경우에도 `$value`에 저장한 색상 값을 사용할 수 있습니다.

### 담기지 않는 것

빌드에서 제외한 값과 이유는 빌드 로그에서 확인할 수 있습니다.

| 토큰 | 이유 |
| --- | --- |
| `--gutter` | Figma 변수는 `clamp()`와 같은 반응형 값을 지원하지 않습니다. |
| `--shadow-*` | 변수로 가져오거나 내보내는 대신 `tokens.json.shadow`의 값을 생성된 라이브러리의 효과에 적용합니다. |

`clamp()`를 사용하는 타입 크기(`display-lede`, `page-title`)는 데스크톱 기준 최댓값을 `$value`에, 원래 수식을 `$extensions.neyuki.responsive`에 저장합니다.

---

## .fig 디자인 파일 왕복

`neyuki.fig`는 Figma 호환 디자인 파일입니다. 토큰 값을 디자인 파일에서 편집하고 지원하는 변경을 SCSS에 반영할 수 있습니다. 스크립트는 [OpenPencil](https://openpencil.dev)의 core API로 파일을 읽고 씁니다.

```bash
npm run fig:push      # tokens.json 값을 neyuki.fig 변수에 기록 (멱등, 앱 불필요)
npm run fig:diff      # 편집분 확인 (쓰지 않음, 앱 불필요)
npm run fig:pull      # 등급 A를 SCSS에 반영 (앱 불필요)
npm run fig:specimen  # 캔버스 표본 갱신 (--offline이면 앱 불필요)
```

토큰 값을 내보내거나 가져오는 작업은 파일 기반이므로 앱을 실행하지 않아도 됩니다. 표본도 `--offline` 옵션으로 앱 없이 생성할 수 있으며, 앱을 연결하면 저장 결과를 확인할 수 있습니다.

### 준비

공식 문서의 설치 절차는 Bun을 사용합니다.

```bash
bun add -g @open-pencil/cli
bun add -g @open-pencil/mcp
```

스크립트는 설치된 `openpencil-mcp`의 core를 사용합니다. 파일 기반 생성과 검사는 OpenPencil 0.16.0에서 확인했습니다. 앱 모드에서는 앱과 MCP 버전을 맞춰 주세요. OpenPencil을 업데이트했다면 `npm run fig:specimen -- --offline`과 `npm run fig:check`를 실행해 저장한 파일을 다시 읽을 수 있는지 확인합니다.

CLI는 `bunx --bun openpencil`로 실행합니다. OpenPencil 0.13.2의 실행 스크립트는 `#!/usr/bin/env node`를 선언하지만 내부에서 `Bun.file()`을 호출합니다. `--bun`을 지정하면 shebang과 관계없이 Bun 런타임으로 실행됩니다. `scripts/fig-cli.mjs`에서도 `--bun`을 사용합니다.

### 앱 모드

`@open-pencil/mcp`를 전역에 설치하면 앱을 시작할 때 `openpencil-mcp-http`가 실행됩니다. CLI에서 파일 인자를 생략하면 앱에 열린 문서를 사용합니다.

```bash
curl -s http://127.0.0.1:7600/health     # {"status":"ok", …}이면 연결됨
bunx --bun openpencil variables --json   # 파일 인자를 생략해 앱 모드로 실행
```

`status`가 `no_app`이면 패키지 설치 후 앱을 다시 시작해 주세요. 앱이 시작될 때만 브리지를 찾습니다.

앱 모드는 캔버스에 표본을 그리는 `render` 작업에 사용합니다. 파일로 토큰 값을 내보내거나 가져올 때는 앱 모드가 필요하지 않습니다.

### 컬렉션 구조

| 컬렉션 | 모드 | 내용 |
| --- | --- | --- |
| `Primitives` | Value | 시스템 내부 색상 램프의 기준점 61개 |
| `Semantic` | **Light · Dark** | 프로젝트에서 참조하는 토큰 34개 |
| `Metrics` | Value | 간격·형태·치수·모션·타입 수치 63개 |

### 등급 — 무엇이 되돌아오는가

| 등급 | 대상 | 처리 |
| --- | --- | --- |
| **A** | 램프 기준점, `--space-*`, `--dur-*`, radius·size·layout, 타입 line/weight와 clamp를 사용하지 않는 size | `fig:pull`로 SCSS 맵의 해당 값을 바꿉니다. |
| **B** | 시맨틱 색, `clamp()`를 사용하는 타입 크기 | 변경 내용을 보고합니다. |
| **C** | easing, 서체 스택, 그림자 | 변수로 내보내지 않습니다. |

`.fig`의 시맨틱 변수에는 램프에서 가져온 색상 값이 기록됩니다. 라이트 모드의 `surface`가 바뀌어도, `slate-0`의 값을 바꾸려는 것인지 `surface`가 참조하는 기준점을 바꾸려는 것인지 파일만으로는 알 수 없습니다. `slate-0`을 바꾸면 같은 기준점을 사용하는 토큰도 함께 바뀝니다. 어느 경우든 적용한 뒤 대비를 다시 측정해야 하므로 시맨틱 색은 변경 내용만 보고합니다.

램프 기준점을 직접 편집하면 변경한 값을 알 수 있으므로 등급 A로 처리합니다. `fig:diff`에서 영향을 받는 토큰도 확인할 수 있습니다. `ny-blue-600`을 바꾸면 `accent`, `accent-soft`, `accent-ring`이 등급 B에 함께 표시됩니다.

### 변수 API

변수 처리는 공식 CLI 스크립팅 문서가 지원하는 다음 `figma.*` API를 사용합니다. [CLI scripting](https://openpencil.dev/programmable/cli/scripting.md)

```
figma.createVariableCollection(name)          figma.getLocalVariableCollections()
figma.createVariable(name, type, colId, val)  figma.getLocalVariables(type?)
figma.setVariableValue(varId, modeId, value)  figma.getVariableCollectionById(id)
figma.deleteVariable(id)                      figma.bindVariable(nodeId, field, varId)
```

공식 문서는 모드 추가와 이름 변경을 앱 UI에서 하는 방법만 안내합니다. 라이트·다크 모드를 자동으로 만들기 위해 두 작업에는 각각 내부 API인 `figma.graph.addMode`와 `figma.graph.renameMode`를 사용하며, 코드 주석에 사용 위치를 표시했습니다. 내부 API는 버전에 따라 달라질 수 있습니다.

### 실측으로 확인한 제약

| 제약 | 대응 |
| --- | --- |
| `.fig`에 쓴 `VARIABLE_ALIAS`를 다시 읽으면 `null`이 됩니다. | Semantic에는 색상 값을 기록하고 램프와의 관계는 SCSS에서 관리합니다. |
| MCP `set_variable`의 `value`는 문자열만 받습니다. | 이 경로에서는 별칭을 전달할 수 없으므로 색상은 hex 문자열로 지정합니다. |
| FLOAT는 32비트입니다(`1.78` → `1.7799999713897705`). | 행간은 퍼센트 정수(이 예에서는 `178`)로 저장하고, 나머지 값은 읽을 때 반올림합니다. |
| 변수 ID와 modeId는 파일을 저장하고 다시 읽을 때 바뀝니다. | 컬렉션, 변수, 모드는 이름으로 찾습니다. |

`figma.setVariableValue`에 `{type:'VARIABLE_ALIAS', id}`를 전달하면 파일을 저장한 뒤 다시 읽을 때 `null`이 됩니다. 그래서 파일의 Semantic에는 실제 색상 값을 쓰고, 시맨틱 토큰이 참조하는 램프 기준점은 SCSS에서 관리합니다.

노드 바인딩은 변수 값에 저장되는 별칭과 달리 노드 속성에 기록되므로 저장 후에도 유지됩니다. CLI eval 샌드박스에서는 `node.setBoundVariable`을 사용할 수 없어, core 파일 API나 앱 모델로 확인합니다.

`.fig`의 32비트 FLOAT에 무단위 행간 `1.78`을 저장하면 변수 패널에 `1.7799999713897705`로 보입니다. 그래서 `type-*-line-pct`에는 디자인 도구의 행간 단위에 맞춘 퍼센트 정수를 저장합니다. `fig:pull`은 퍼센트 값을 100으로 나눠 SCSS의 배수로 변환합니다.

`Primitives`, `Semantic`, `Metrics`는 neyuki에서 생성하고 관리합니다. `fig:push`는 문서화된 `figma.deleteVariable` API로 해당 컬렉션에서 명세에 없는 변수만 삭제합니다. 프로젝트에서 직접 만드는 변수는 별도 컬렉션에 배치해 주세요. 다른 컬렉션은 갱신 대상에서 제외됩니다.

별칭과 렌더링 제약 중 0.13.x 실측값은 해당 버전의 확인 결과입니다. 현재 버전의 지원 여부는 별도로 확인합니다.

`null`로 읽힌 변수는 `fig:diff` 보고서에 따로 표시됩니다. 앱에서 변수를 fill에 연결해 저장한 경우라면 변수 패널에 실제 값을 다시 입력한 뒤 확인해 주세요.

### 컴포넌트 라이브러리와 패턴

`Components` 페이지는 Button·Field·Chip·Badge·Choice·Link·NavLink·Icon·Divider·Progress·Alert·Toast·Empty·Dialog·Tab·MenuItem·Menu·Sheet·Tooltip·Pagination·Disclosure·ListRow·Breadcrumb·ButtonGroup·TableCell·Material의 **26개 컴포넌트 세트와 333개 컴포넌트**를 제공합니다.

Tone, Size, State, Selected, Control 등으로 변형을 선택하고 Label, Value, Description 등으로 텍스트를 편집할 수 있습니다. 같은 세트의 변형은 텍스트 속성 ID를 공유하므로 상태를 바꿔도 편집값이 유지됩니다. 로딩 버튼도 숨겨 둔 원래 라벨과 중앙 정렬 제약을 유지합니다.

Icon은 설치된 Lucide(ISC)의 원본 경로를 사용합니다. 브라우저에서 체크박스와 라디오의 외형은 플랫폼 기본 모양을 따르므로, 캔버스에서는 상태와 치수를 참고할 수 있습니다.

`Patterns` 페이지는 원본에 연결된 중첩 인스턴스로 라이트·다크의 설정 폼, 목록 필터, 로딩, 빈 결과, 다시 시도, 삭제 확인, 360px 모바일 폼을 구성합니다. 탭과 메뉴, 툴팁, 페이지 이동, 오른쪽·아래쪽 시트도 같은 방식으로 구성하며, 색은 상위 Semantic 모드를 상속받습니다. 패턴은 UI 조합 예시이며 실제 업무 동작은 프로젝트에서 구현합니다.

다시 생성하면 이름으로 식별한 생성 프레임의 라벨과 구조를 갱신하고 다른 사용자 프레임은 보존합니다. 편집값을 유지해야 하는 실제 화면은 다른 프레임에 인스턴스로 구성해 주세요.

라이브러리는 기존 원본과 속성 ID를 대응시켜 갱신합니다. 사용자 인스턴스의 연결, 텍스트 속성, 오버라이드를 유지하고, 아직 참조 중인 구형 변형도 보존합니다. 첫 저장 후에는 자동 배치와 텍스트 크기 조정 설정을 생성 원본에 맞춥니다.

저장한 파일을 다시 읽어 오버라이드와 원본 연결, 콘텐츠가 요소 안에 들어가는지 확인합니다. 토큰을 기록할 때도 같은 쓰기 경로를 사용하며 컴포넌트, 변형, 인스턴스 속성이 보존된 것을 확인한 뒤 원본 파일을 교체합니다.

```bash
npm run fig:specimen -- --offline  # 설치 서체로 파일만 생성, 앱 재열기 없음
node scripts/fig-specimen-check.mjs
```

앱에서 편집 중인 파일은 먼저 저장해 주세요. 생성이 끝난 파일을 다시 열면 Components와 Patterns 페이지를 사용할 수 있습니다. 적용하는 서체의 너비나 간격, 생성기 정의를 바꿨다면 표본을 다시 생성하고 검사합니다.

### 캔버스 표본

`neyuki` 페이지의 라이트·다크 패널을 나란히 두고 시맨틱 스와치, 램프, 간격, 타입, 프리미티브와 **States·Usage**를 비교합니다. 타입 표본은 CSS와 같은 행간, 자간, 굵기, sans/mono 서체를 사용하며, 540px 읽기 폭에서 한국어·영어·일본어 본문을 비교할 수 있습니다.

버튼, 칩, 필드의 초점·누름·비활성·오류는 정적인 CSS 상태 표본입니다. 초점 링은 절대 위치에 두어 컨트롤과 안내 문구의 배치가 바뀌지 않게 하고, 작은 버튼은 비교 행의 세로 중앙에 맞춥니다. 고정 너비의 한국어 표본은 설치된 서체로 어절 너비를 측정해 줄바꿈을 기록하므로 너비나 서체를 바꾸면 다시 생성합니다.

Menlo는 `Menlo Medium`을 제공하지 않으므로 `data-value`의 캔버스 표본은 Regular(400)로 저장합니다. CSS와 토큰은 500을 유지하며, 웹에서 Menlo를 사용하면 지원되는 Regular로 대체됩니다.

`fig:push`와 `fig:specimen`은 공식 `@open-pencil/core`의 파일과 JSX 저작 API를 사용합니다. 설치된 서체를 CanvasKit에 불러와 콘텐츠와 배치 치수를 측정합니다. 입력으로 저장된 `neyuki.fig`를 사용하므로, 앱에서 편집 중인 변수는 먼저 저장해 주세요.

표본의 색상은 `fills/0/color`와 `strokes/0/color`에, 치수와 타입은 반경, 간격, 크기, 글자 크기에 바인딩합니다. 각 패널에 Semantic의 Light/Dark 모드를 지정하면 하위 요소가 이를 상속합니다.

반투명 색은 렌더러에서 합성되도록 paint opacity도 함께 기록합니다. 투명도나 배치 치수를 변경했다면 표본을 다시 생성해 주세요.

표본 생성은 생성된 두 패널과 과거 파일의 `t/nobind` 아래에 잘못 들어간 표본만 교체합니다. 사용자 프레임과 다른 페이지는 유지합니다.

임시 파일을 저장하고 다시 읽어 구조, 모드, 타입, 상태, 콘텐츠 경계와 바인딩을 확인한 뒤 원본을 교체합니다. 검사가 실패하면 원본을 보존합니다. 앱에서 다른 문서를 열고 있어도 `save_file`로 그 문서를 덮어쓰지 않습니다.

```bash
node scripts/fig-specimen-check.mjs
npm run fig:diff
```

### 하지 않는 것

- 디자인 파일에서는 지원하는 토큰 값만 SCSS에 반영합니다. 버튼 모양이나 hover, press, focus 스타일을 변경하려면 `.ny-button` 등 해당 CSS 레시피의 SCSS 원본을 수정합니다.
- `letterSpacing`은 em 단위이며 FLOAT로 저장하면 px로 해석될 수 있어 편집 대상에서 제외합니다.
- 캔버스에는 정적 **Pretendard JP**를 사용합니다. 가변 서체(`Pretendard JP Variable`)의 weight 축은 캔버스 렌더러에서 일관되게 적용되지 않을 수 있습니다. 앱은 시작할 때 서체 목록을 캐시하므로 새 서체를 설치하면 앱을 다시 시작해 주세요.
- JSX에서 `flex`가 없는 프레임에 `h="hug"`를 지정하면 높이가 100px로 고정됩니다. 콘텐츠에 맞춰 높이를 정하려면 `flex`를 함께 지정합니다.

### 반영 후

```bash
npm run fig:pull && npm run build
```

변경 사항을 반영한 뒤 문서 사이트 `/tokens`의 대비 표에서 AA 기준을 확인합니다. 특히 램프 기준점을 바꾸면 이를 참조하는 토큰의 대비를 모두 확인해 주세요.

## 문서 사이트

```bash
npm run docs:dev      # 로컬 확인
npm run docs:build    # 정적 빌드
BASE_PATH=/neyuki npm run docs:build  # GitHub Pages 경로로 빌드
```

문서 사이트도 neyuki의 토큰, 타입 스타일, 기본 요소를 사용합니다. `/smoke`에서는 SCSS 도구 없이 배포 CSS만 불러온 일반 HTML에서도 같은 요소를 사용할 수 있는지 확인합니다.

데모는 `build/`에서 생성한 파일을 `/neyuki/` 경로에 배포합니다. [GitHub Pages 데모](https://sekkamoyou.github.io/neyuki/)

저장소의 Settings → Pages에서 Source를 GitHub Actions로 지정합니다. `main`에 푸시하거나 Pages 워크플로를 수동 실행하면 문서와 제3자 고지, 데모에서 불러오는 Pretendard JP의 라이선스를 함께 배포합니다.


## 콘텐츠·목록 레시피와 검증

`.ny-prose`는 본문, 제목, 목록, 인용, 코드, 표, `figure`와 `figcaption`에 공통 읽기 스타일을 적용합니다. `/content/`에서는 `.ny-list-row`, `.ny-table-scroll`과 `.ny-table`, HTML `details`를 사용하는 `.ny-disclosure`, `.ny-breadcrumb`, `.ny-button-group`를 확인할 수 있습니다.

표 선택, 정렬, 일괄 작업, 결과 수는 `/patterns/`에서 확인할 수 있습니다. 실제 데이터와 업무 규칙은 프로젝트에서 관리합니다.

List Row의 아이콘과 문구를 첫 자식 요소에 묶고, 버튼은 둘째 자식 요소로 둡니다. 설명이 여러 줄이면 `.ny-list-row--top`으로 위쪽을 맞춥니다.

```html
<li class="ny-list-row ny-list-row--top">
  <div style="display: flex; align-items: flex-start; gap: var(--space-2)">
    <svg class="ny-icon" aria-hidden="true"><!-- 항목 아이콘 --></svg>
    <div><a href="/records/12">작업 기록</a><p>검토 대기 중</p></div>
  </div>
  <button class="ny-button ny-button--subtle" type="button">보관</button>
</li>
```

필드의 접두사와 접미사, 보조 아이콘은 `.ny-field__control`과 `__addon`으로 배치합니다. `__meta`에는 안내와 글자 수를 표시하고, 검색어 지우기는 이름이 있는 버튼으로 제공합니다.

저장 버튼을 눌러 적용하는 폼에는 체크박스, 즉시 적용하는 설정에는 스위치를 사용합니다. 긴 문구는 320px 화면에서도 줄바꿈하며, 선택한 칩에는 체크 표시를 추가합니다.

메뉴와 툴팁을 오른쪽 가장자리에 맞추려면 `--end`를 사용합니다. 가용 공간에 따라 시작 또는 끝 정렬(start/end)을 선택하고, 화면 경계 충돌이나 스크롤 컨테이너 안의 위치 조정은 프로젝트에서 구현합니다.

시트와 토스트에는 안전 영역 여백을 적용합니다. 강제 색상 모드(`forced-colors`)에서도 시스템 색상의 경계와 초점 외곽선(outline), 선택 표시를 유지합니다.

`.fig`에서는 Button, MenuItem, Field, Icon 인스턴스를 조합해 복합 요소를 구성합니다. 버튼 아이콘은 LeadingIcon/TrailingIcon과 Glyph 교환 속성으로 Tone과 별도로 편집할 수 있습니다. 기존 Tone=icon 이름도 유지합니다.

Field는 Content와 State, Chip은 Size와 ShowCount, Badge는 ShowDot, Divider는 Strength를 제공합니다. 공통 텍스트 스타일 이름은 `ny/<타입>` 형식입니다. 메뉴와 시트의 기존 문구 속성은 텍스트에 직접 연결하고, 하위 컨트롤은 원본에 연결된 인스턴스로 유지합니다.

Menu, Toast, Dialog, Sheet, Tooltip의 Theme 변형에는 모드별 효과를 적용한 원본을 저장합니다. `fig:refresh`를 실행하면 사용자 프레임의 Semantic 모드에 맞춰 같은 세트의 Theme 변형으로 전환됩니다.

앱에서 라벨, 너비, 모드를 편집했다면 파일을 저장한 뒤 `npm run fig:refresh`를 실행합니다. 인스턴스의 원본 연결과 속성을 유지한 채 텍스트 배치, 반투명 채우기, 모드별 그림자를 다시 계산합니다. `fig:specimen`도 같은 갱신 방식을 사용합니다. 저장한 파일을 다시 열어 변경 내용을 확인해 주세요.

```bash
npm run check           # CSS 원천·변수·대비·램프·DTCG·네이티브·문서 빌드
npm run fig:check       # 설치 core/서체로 .fig 구조·텍스트·중첩·다크 검사
npm run docs:dev        # 로컬 문서 사이트 실행
npm run check:browser   # 로컬 브라우저 회귀 검사 (docs:dev 필요)
```

CI에서 `npm run check`를 실행하고 빌드 결과가 저장소의 생성물과 일치하는지 확인합니다. `.fig` 검사와 브라우저 회귀 검사는 로컬 도구와 설치된 서체가 필요하므로 로컬에서 실행합니다. `/smoke`의 iframe은 문서 사이트 스타일 없이 배포 CSS만 사용합니다.


## neyuki 재질

푸른 기가 약하게 도는 중성색과 고정 그라데이션으로 바탕, 콘텐츠, 일시적으로 열리는 표면을 구분합니다. 텍스트를 읽을 수 있는 대비를 유지하고, 배경 흐림은 메뉴처럼 작은 오버레이에만 적용합니다.

| 역할 | CSS 클래스 | 적용 |
| --- | --- | --- |
| 바탕 | `ny-material--ground` | 불투명한 바탕에 넓은 그라데이션을 적용합니다. 앱 바탕, 헤더, 탐색 공간에 사용합니다. |
| 콘텐츠 층 | `ny-material--layer` | Ground 위의 콘텐츠에 적용합니다. 배경은 흐리지 않고 바탕색이 약하게 비칩니다. |
| 베일 | `ny-material--veil` | 메뉴처럼 작은 오버레이에 사용합니다. 불투명도는 라이트 96%, 다크 94%이며 배경 흐림은 12px입니다. |

기본 컴포넌트는 불투명한 표면을 사용합니다. 재질 클래스는 표면 효과만 변경하며, 배치, 크기, 여백, 테두리, 동작은 기존 스타일을 따릅니다. Layer는 Ground 위에 사용하며 사진이나 영상 위에는 적용하지 않습니다. Veil은 한 겹만 사용합니다.

`--material-ground/tint/wash/layer/veil/edge`는 모드별 색상이고 `--material-blur`는 흐림 크기입니다. 텍스트, 강조, 컨트롤 상태는 각각 해당 토큰을 사용합니다.

`data-material="solid"`를 문서 루트, 상위 요소, 재질 요소에 지정하면 그라데이션과 흐림을 끕니다. 투명도 줄이기 설정에서는 불투명한 표면을, 강제 색상 모드에서는 Canvas와 CanvasText를 사용합니다. 배경 흐림을 지원하지 않는 브라우저에서도 Veil을 불투명한 표면색으로 표시합니다.

캔버스에서는 OpenPencil의 그라데이션 기준점 색과 단색 바인딩이 충돌하지 않도록, Ground의 토큰 색을 바탕에 미리 합성해 저장합니다. 변수나 모드를 바꿨다면 `fig:refresh`로 다시 계산합니다. Layer와 Veil의 표면과 경계는 변수에 바인딩합니다.

`/materials/`에서 라이트, 다크, 불투명 표면을 비교할 수 있습니다. `.fig`의 Material은 Kind=ground/layer/veil/solid와 Theme=light/dark를 제공하며, Menu는 기존 solid와 선택 가능한 veil을 제공합니다. Patterns 하단에는 원본 컴포넌트를 조합한 재질 예제가 있습니다.

배경 흐림, 불투명도와 그라데이션은 파일을 저장하고 다시 읽어 검사합니다. Theme 변형에는 모드별 외형을 저장하므로 상위 Semantic 모드를 바꿨다면 `fig:refresh`로 맞춰 주세요. 브라우저 설정에 따른 불투명 표면 전환은 CSS에서 처리하며 정적인 `.fig`에는 자동 적용되지 않습니다.

디자인 파일의 `Materials` 페이지에는 라이트·다크의 재질 적용 전후와 Veil의 원본 배경, 불투명도만 적용한 상태, 흐림만 적용한 상태, 최종 조합을 표시합니다. 흐림만 적용한 표본은 설명용이며, 재질 토큰의 값은 그대로 두고 효과가 잘 드러나는 배경에서 차이를 비교합니다.

## 설계 배경 · 참고

버튼 중요도의 구분과 형태, 표면 깊이, 모션에는 Microsoft Fluent 2의 일부 원칙을 참고했습니다. [Button](https://fluent2.microsoft.design/components/web/react/core/button/usage/) · [Shapes](https://fluent2.microsoft.design/shapes) · [Elevation](https://fluent2.microsoft.design/elevation) · [Motion](https://fluent2.microsoft.design/motion)

재질의 역할을 정할 때는 Mica와 Acrylic도 참고했습니다. neyuki의 색상, 서체, 토큰, 구현은 자체 규칙을 따르며 Fluent UI 패키지 의존성 없이 동작합니다. 웹 CSS로 재질을 구현하며 Windows 바탕화면 연동이나 공식 재질 공식은 포함하지 않습니다.

## 네이티브 토큰 소비

`npm run tokens:native -- --swift /path/Neyuki.swift --kotlin /path/Neyuki.kt`로 현재 DTCG에서 시맨틱 색, 간격, 반경, 크기, 타입을 생성할 수 있습니다. 프로젝트에서 고정한 DTCG 스냅샷을 사용하려면 `--source`로 지정합니다.

값을 바꾸려면 SCSS에서 수정한 뒤 CSS, DTCG 순으로 다시 생성합니다. SwiftUI Color와 Compose Color는 라이트·다크 매핑을 제공하며, 내부 램프, CSS 그림자, 폰트 스택은 네이티브 코드 생성 대상에서 제외합니다.

CSS px의 숫자는 물리 픽셀이 아닌 Swift의 논리 point와 Compose의 dp에 대응합니다. 글자 크기는 기본 point/sp를 사용합니다. 앱에서 OS 글자 확대, 키보드와 스크린 리더, 최소 터치 영역, 프로젝트 폰트와 라이선스, 화면에 따른 제목 크기를 처리합니다.

rem이나 지원하지 않는 색 공간은 변환 오류로 처리합니다. typography의 lineHeight는 배율이며 tracking은 논리 단위입니다. `npm run tokens:native:check`로 두 색 모드, 단위, 타입, 오류 처리를 확인할 수 있습니다.

### 플랫폼 어댑터의 책임

생성 파일의 값을 플랫폼 테마, 폰트, 컨트롤에 연결한 뒤 실제 화면에 적용됐는지 확인합니다.

| 영역 | 적용 규칙 |
| --- | --- |
| Android | 시맨틱 색을 Compose 테마의 역할에 연결하고 Material 컨트롤의 기본 shape, 상태, 키보드, 터치 영역을 유지합니다. 생성 값 tap=44 대신 플랫폼 최소 터치 영역인 48dp를 적용하며, 글자는 sp로 지정해 OS 확대를 지원합니다. |
| macOS | SwiftUI의 표준 toolbar, sidebar, split view, popover와 플랫폼 컨트롤을 우선합니다. 웹 버튼의 형태를 강제하지 않고 치수, 재질, 상태, 사용자 강조색과 크기에 대한 OS 설정을 유지합니다. |
| 콘텐츠 호스트 | WebView와 iframe 내부에도 선택한 앱 테마, 루트 배경, 링크 스타일을 적용합니다. 흰 PDF의 종이색과 문서 내장 글꼴은 앱 UI 테마와 서체와 별도로 처리합니다. |

플랫폼 간에는 시맨틱 색, 간격, 타입의 역할을 공유합니다. 플랫폼의 시트, FAB, 그룹에는 각 플랫폼의 형태를 우선 적용하며, 이를 위해 모든 제품에 큰 반경 토큰을 미리 추가하지 않습니다. 재질도 웹의 Ground·Layer·Veil 효과를 강제하지 않고 플랫폼 기본값을 우선합니다.

Android의 앱 내부 테마와 시스템 표시줄 아이콘 대비는 별도로 적용합니다. 아이콘을 변환한 뒤에도 접근 가능한 기능 이름, 비활성 상태, 플랫폼 터치 영역을 유지합니다. [Android 터치 영역 지침](https://developer.android.com/develop/ui/compose/accessibility/api-defaults#minimum-touch-target-sizes)

### 서체와 실제 타입 연결

사용하는 Pretendard JP 파일과 OFL을 앱에 포함하고 플랫폼에 서체를 등록합니다. 파일이 복사됐는지, 중복 등록은 없는지, 실제로 어떤 서체와 한국어·영어·일본어 글리프를 사용하는지 확인합니다.

WebView의 폰트 정책은 앱 UI의 서체 등록과 별개입니다. CSP와 로컬 자산 허용 목록에는 필요한 글꼴과 테마 파일만 허용하고, 오프라인에서도 불러올 수 있는지 확인합니다.

타입의 크기, 굵기, 자간, 행간을 적용할 때는 플랫폼의 기본 글꼴 메트릭을 고려합니다. `ui-body`의 기본 목표 행 높이는 15 × 1.6 = 24 논리 단위입니다. SwiftUI의 `lineSpacing`에 15 × (1.6 − 1)을 그대로 넣으면 기본 글꼴 높이가 더해져 목표 높이를 넘을 수 있습니다.

등록한 글꼴의 기본 행 높이를 반영해 추가 간격을 정하고 한 줄과 두 줄의 실제 높이 차를 확인합니다. OS 글자 확대를 사용할 때는 행 높이를 24로 고정하지 않습니다. [Apple lineSpacing 문서](https://developer.apple.com/documentation/swiftui/view/linespacing(_:))

폰트나 컨테이너가 바뀌면 콘텐츠 엔진에서 본문과 주석의 위치를 다시 계산합니다. 토큰을 검사한 뒤 폰트가 실제로 로드됐는지와 현재 표시 영역의 크기를 확인하고, 본문과 주석의 위치도 직접 측정합니다.

### 입력·작은 창·오버레이

- 검색어, 주소, 태그는 한 줄 입력으로, 메모는 여러 줄 입력으로 구성합니다. 실제 키 이벤트로 Tab·Shift+Tab의 초점 이동과 Enter의 실행 또는 줄바꿈을 확인하고, 기존 Tab 문자와 Unicode 원문이 보존되는지 검사합니다. 여러 줄 편집기의 Tab 동작은 프로젝트에서 정하고 다이얼로그처럼 초점을 관리하는 영역 안에서 구현합니다.
- 비밀번호는 문자를 가리는 표시와 함께 플랫폼의 비밀번호 입력 유형, 자동 교정, 한 줄 입력 설정을 적용합니다. 저장과 인증 정책은 프로젝트에서 정합니다.
- 조회에서는 저장된 내용에 접근할 수 있으며 내용 변경이나 초안 생성은 발생하지 않습니다. 한국어, 영어, 일본어, Tab 문자, 여러 줄이 포함된 긴 내용도 끝까지 키보드로 접근해 선택하고 복사할 수 있어야 합니다. 편집에서는 입력란에 초점을 두고 닫기, 적용, 삭제가 각각 어떤 결과를 내는지 명시합니다.
- 가로로 길거나 작은 창에서 OS 글자 확대와 키보드를 함께 사용해도 입력란과 저장·닫기 버튼에 접근할 수 있는지 확인합니다. 본문이 스크롤되더라도 고정 제목과 버튼 때문에 입력란이 보이지 않을 수 있습니다. 글자 크기를 줄이는 대신 콘텐츠 스크롤에 실제 IME inset을 반영합니다.
- 기기 방향과 현재 가용 창 영역을 구분하고, 물리 px, dp, CSS px 중 같은 좌표계에서 가시성을 비교합니다. IME 접근성 창의 경계(bounds)는 투명 영역을 포함할 수 있으므로 실제 WindowInsets와 화면에 그려진 키보드 경계도 확인합니다.
- 긴 Picker 항목의 고유 너비가 라벨이나 행을 밀어내지 않는지 확인합니다. 화면 크기 전환점, 최대 높이, Fold 배치, 문서 이동, 초안 정책은 프로젝트에서 정합니다.

### 상태와 검증 범위

로딩, 실제 빈 목록, 필터 결과 없음, 기능 사용 불가, 오류를 각각 표시합니다. 비동기 작업이 준비, 진행, 완료 또는 대기, 실패 상태로 바뀌면 기존 라이브 영역도 갱신합니다. `aria-busy`나 네이티브 busy 값과 함께 처리 중 프레임이 실제로 그려지는지 확인해 주세요.

백그라운드 작업에 실패해도 기존 콘텐츠에 접근할 수 있게 하며, 사용자가 요청한 작업의 오류와 구분해 안내합니다. 저장소, 인증, 재시도 정책은 프로젝트에서 정합니다.

검증한 범위를 구분해 기록합니다.

1. **토큰 값**은 고정한 DTCG의 원본 커밋과 해시, 생성된 단위, 색 모드, 타입을 확인합니다.
2. **화면 적용**은 실제 컨트롤과 폰트, 계산된 색과 행간, 처리 중 프레임, 접근 가능한 이름과 상태를 확인합니다. 토큰을 연결한 뒤 정보의 우선순위와 주요 작업이 분명하게 표시되는지도 확인합니다.
3. **상호작용**은 작은 창, 방향과 분할 변경, OS 글자 확대, IME, 키보드에서 콘텐츠 끝, 입력, 저장과 닫기, 초점, 읽기 위치, 초안 보존을 검사합니다. CSS로 글자를 200% 키운 결과는 OS나 브라우저에서 실제로 확대했을 때의 결과와 따로 기록합니다. 버튼 라벨의 Range 경계와 이웃 요소가 겹치는지도 확인합니다.
4. **보조 기술**은 네이티브 접근성 속성과 캐시를 관찰한 결과와 실제 TalkBack·VoiceOver의 음성, 선택, 제스처 결과를 따로 기록합니다. text와 contentDescription이 함께 있을 때 무엇을 읽는지 확인합니다. 상태가 반복 갱신돼도 현재 초점과 접근성 객체를 유지해야 합니다.

검사할 때는 사용자 데이터, 앱 설정, 암호 저장소, OS 테마를 격리하거나 검사 후 복원합니다. 가상 창 크기와 실제 OS 분할 화면, 시뮬레이터와 실기기 결과를 각각 기록합니다. 네이티브 생성기를 검사한 뒤에도 플랫폼 앱 빌드와 실기기, 스크린 리더 검사를 별도로 수행합니다.
