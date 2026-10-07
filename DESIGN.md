# neyuki

根雪 — 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층.

프로젝트와 프레임워크에 독립적인 웹 디자인 시스템이다. 웹사이트·웹 앱에서 토큰, 타입 스케일, 기본 UI와 사용 규칙을 전체 또는 필요한 부분만 재사용한다. 특정 프로젝트나 소비처 수를 사용 조건으로 두지 않는다.

## 3계층

| 층 | 소유 | 내용 |
| --- | --- | --- |
| 시스템 | neyuki | 토큰, 리셋, 타입 스케일, 프리미티브, 규약 |
| 프로젝트 테마 | 각 프로젝트의 테마 파일 | 오버라이드 허용 토큰만 |
| 프로젝트 UI | 각 프로젝트 | 도메인을 인코딩하는 것 전부 |

## 사용 방법

| 환경 | 소비 경로 | 용도 |
| --- | --- | --- |
| 일반 HTML | 배포 CSS를 복사해 `<link>`로 로드 | 빌드 도구 없이 사용 |
| CSS import를 지원하는 웹 프로젝트 | `neyuki/css/index.css` 또는 개별 CSS | 프레임워크와 무관한 클래스·토큰 |
| Sass를 사용하는 웹 프로젝트 | `neyuki/src/index` | CSS와 타입·초점·미디어쿼리 믹스인 |

패키지로 설치하려면 neyuki에서 배포 파일을 생성하고 tarball을 만든다. 사용하는 프로젝트에서는 생성된 파일 경로로 설치한다.

```bash
# neyuki 저장소
npm run build
npm pack

# 사용하는 프로젝트
npm install /path/to/neyuki/neyuki-0.2.0.tgz
```

개발 중에는 `npm install /path/to/neyuki`로 로컬 경로 의존을 사용할 수도 있다. HTML에서 직접 사용하거나 vendoring할 때는 필요한 배포 CSS와 MIT 라이선스를 함께 보관하고 원본 버전을 기록한다. 폰트 로드와 CSS 외의 이벤트·상태·초점 동작은 사용하는 프로젝트가 구현한다.


---

## 저작과 배포

**SCSS로 저작하고 CSS로 배포한다.** 램프·타입 스케일은 맵에서 생성하고, 소비 프로젝트는 Sass 없이도 배포 CSS를 사용할 수 있다.

```
src/                  저작 (SCSS) — 단일 원천
├── _tokens.scss        램프 + 라이트/다크 시맨틱 매핑
├── _spacing.scss       간격 스케일
├── _motion.scss        duration · easing
├── _type-scale.scss    타입 맵 + ny-text() 믹스인 (CSS 방출 없음)
├── _type.scss          같은 맵에서 .ny-* 클래스 생성
├── _destyle.scss       destyle.css v4.0.1 (MIT)
├── _reset.scss         destyle + neyuki 베이스
├── _mixins.scss        mq-up 등. 저작 전용
├── _utilities.scss
├── primitives/
├── entry/              css/ 산출물별 진입점
└── index.scss          SCSS 소비자 진입점

css/                  배포 산출물 — 커밋한다
├── tokens.css  reset.css  type.css  primitives.css
└── index.css           위 전부를 캐스케이드 순서대로

tokens.json           생성물. Figma 연동용
```

```bash
npm run build
```

`build:css`는 `sass src/entry:css`, `build:tokens`는 `css/`를 읽어 `tokens.json`을 만든다. 아토믹 CSS 엔진·자체 DSL·Figma 자동 동기화는 없다.

### 파일을 나누는 기준

소비자가 **개별로 고를 수 있는 단위**로 나눈다. 그래서 `_type-scale.scss`(값)와 `_type.scss`(클래스 방출)가 분리되어 있다 — 프리미티브가 타입 값을 참조해도 `primitives.css`가 타입 클래스를 중복해 품지 않는다.

```js
import 'neyuki/css/index.css'        // 전부
import 'neyuki/css/tokens.css'       // 토큰만
```

```scss
@use 'neyuki/src/index' as ny;       // 믹스인까지
```

프레임워크 없이 전체 CSS를 사용할 수도 있다. 자신의 리셋을 유지하려면 `tokens.css`·`type.css`·`primitives.css`만 순서대로 로드한다.

```html
<link rel="stylesheet" href="/vendor/neyuki/index.css">
<button class="ny-button" type="button">저장</button>
```

---

## 시각 규칙

행위의 중요도는 버튼의 강조 정도로, 표면의 역할은 형태와 깊이로 구분한다. 색상·서체·상태·모션은 neyuki 토큰으로 정의하고, 기본 터치 영역은 44px로 둔다.

- `.ny-button--outline`은 테두리형 보조 행위, `--subtle`은 hover에서 면이 나타나는 반복 행위, `--transparent`는 면 없이 글자 색으로 응답하는 보조 행위다. `--secondary`의 기존 공개 이름은 유지한다. icon·sm과 조합할 수 있다.
- secondary의 기본·hover·pressed 면은 `--surface` → `--control-hover` → `--control-press`다. 라이트·다크 모두 기본과 hover 면이 구분된다.
- 입력 필드는 `--border-strong`으로 식별성을 유지한다. 팝업·보조 버튼·페이지 버튼의 장식 경계는 `--border`를 쓴다. 경계보다 라벨·표면·초점이 행위를 구분한다.
- `--radius-sm` 4px: 컨트롤. `--radius-md` 8px: 컨테이너·피드백. `--radius` 12px: 떠 있는 패널. `--radius-img` 4px와 pill은 유지한다.
- 중립 상태는 `--control-hover` / `--control-press`, 링크·투명 버튼 누름은 `--accent-text-press`, 선택 페이지는 `--accent-soft-hover` / `--accent-soft-press`로 응답한다. 기존 선택 칩의 색 유지 계약은 보존한다.
- `--shadow-popup`은 메뉴·툴팁·toast, `--shadow-overlay`는 sheet, `--shadow-modal`은 dialog. 기존 `--shadow-sm`·`--shadow-md`도 유지한다. `tokens.json.shadow.light/dark`의 DTCG 합성 토큰을 `.fig`의 DROP_SHADOW 이펙트로 싣는다.
- 메뉴·툴팁·dialog는 140ms, sheet는 방향에 맞춰 180ms 진입한다. 탭은 라벨 아래 짧은 둥근 표시선으로 선택을 알린다. 초점·Escape·닫기 동작은 지연하지 않는다. 닫기는 즉시 반영하며 감소 모션에서는 진입 애니메이션을 없앤다.

## 색 토큰

### 스케일 램프 (`--ny-*`)

**내부용이다. 제품 UI는 참조하지 않는다.** 각 정지점은 실제 프로덕션에서 검증된 색을 그 자리에 앉힌 것이고, 사이 값만 보간해 채웠다. 램프는 상대 휘도 기준 단조 감소한다.

- `--ny-slate-{0…1000}` — 20 정지점. 청색이 미세하게 섞인 무채색
- `--ny-blue-{50…900}` · `--ny-green-*` · `--ny-amber-*` · `--ny-red-*` — 각 10 정지점

모든 정지점에 `-rgb` 3원값이 함께 있다(`--ny-blue-600-rgb: 0 118 180`). 알파를 씌운 토큰이 램프를 그대로 재사용하기 위한 것이다.

### 시맨틱 매핑

라이트/다크를 한 쌍으로 묶어 `_tokens.scss` 한 곳에서 정의하고, 모드 블록을 그 맵에서 생성한다. 값이 두 곳에 적히면 반드시 어긋나기 때문이다.

| 시맨틱 | 라이트 | 다크 | 용도 |
| --- | --- | --- | --- |
| `--bg` | `--ny-slate-25` | `--ny-slate-950` | 페이지 배경 |
| `--surface` | `--ny-slate-0` | `--ny-slate-900` | 주 표면 |
| `--surface-2` | `--ny-slate-50` | `--ny-slate-875` | 보조 표면 |
| `--surface-3` | `--ny-slate-75` | `--ny-slate-850` | 채워진 컨트롤·칩 배경 |
| `--border` | `--ny-slate-150` | `--ny-slate-800` | 기본 경계 |
| `--border-strong` | `--ny-slate-500` | `--ny-slate-500` | 입력 필드 경계 |
| `--text` | `--ny-slate-925` | `--ny-slate-100` | 본문 |
| `--text-2` | `--ny-slate-600` | `--ny-slate-300` | 보조 텍스트 |
| `--text-3` | `--ny-slate-550` | `--ny-slate-400` | 메타 텍스트 |
| `--text-on-fill` | `--ny-slate-0` | `--ny-slate-950` | 채워진 강조·상태 면 위의 글자 |
| `--accent` | `--ny-blue-600` | `--ny-blue-400` | 강조 면·초점 링·활성 표시 |
| `--accent-hover` | `--ny-blue-700` | `--ny-blue-300` | 강조 면 호버 |
| `--accent-press` | `--ny-blue-800` | `--ny-blue-500` | 강조 면 누름 |
| `--accent-text-press` | `--ny-blue-800` | `--ny-blue-400` | 텍스트·링크 누름 |
| `--accent-text` | `--ny-blue-700` | `--ny-blue-300` | 강조색 글자·링크 |
| `--accent-soft` | `blue-600 / 10%` | `blue-400 / 18%` | 조용한 강조 면 |
| `--accent-ring` | `blue-600 / 35%` | `blue-400 / 35%` | 초점 번짐 |
| `--ok` | `--ny-green-700` | `--ny-green-300` | 정상 |
| `--ok-soft` | `green-600 / 12%` | `green-300 / 14%` | 정상 면 |
| `--warn` | `--ny-amber-700` | `--ny-amber-300` | 주의 |
| `--warn-soft` | `amber-600 / 12%` | `amber-300 / 14%` | 주의 면 |
| `--danger` | `--ny-red-600` | `--ny-red-300` | 위험 |
| `--danger-soft` | `red-600 / 10%` | `red-300 / 14%` | 위험 면 |
| `--control-hover` · `--control-press` | slate-50 / slate-100 | slate-875 / slate-850 | 중립 컨트롤 상태 |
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

`:not([data-theme="light"])`가 있어야 미디어쿼리가 명시적 라이트 지정과 싸우지 않는다.

**`--accent`가 모드마다 한 정지점씩 비켜 있는 이유.** `#0086cc`(blue-500)는 중간 톤이라 흰 글자로 3.98:1, 검은 글자로 4.38:1 — 어느 쪽도 AA를 넘지 못한다. 그래서 면으로 쓰이는 `--accent`는 라이트에서 한 단계 어둡고(blue-600) 다크에서 한 단계 밝다(blue-400). blue-500은 두 모드가 공유하는 앵커(라이트 hover 아래, 다크 press)로 남는다. 같은 이유로 `--text-on-fill`도 모드마다 다르다.

---

## 대비 실측값

`tokens.json`에서 계산한 WCAG 2.x 대비다. 알파가 있는 면은 아래 표면에 합성한 뒤 측정했다. 기준: 본문 텍스트 4.5:1, 큰 텍스트·컨트롤 경계 3:1. 비활성 컨트롤은 WCAG 대비 기준에서 제외되지만 문구를 읽을 수 있게 둔다.

| 짝 | 라이트 | 다크 |
| --- | --- | --- |
| `--text` on `--bg` | 16.19 | 16.34 |
| `--text` on `--surface` | 17.40 | 14.83 |
| `--text-2` on `--bg` | 5.57 | 7.66 |
| `--text-2` on `--surface` | 5.99 | 6.95 |
| `--text-2` on `--surface-2` | 5.47 | 6.29 |
| `--text-2` on `--surface-3` | 5.13 | 5.60 |
| `--text-3` on `--bg` | 4.61 | 6.28 |
| `--text-3` on `--surface` | 4.96 | 5.70 |
| `--accent-text` on `--bg` | 5.35 | 8.28 |
| `--accent-text` on `--surface` | 5.75 | 7.52 |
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

문서의 허용된 글자/표면 짝은 양쪽 모드에서 4.5:1 이상이다. 테마 변경 후에는 `npm run check`와 브라우저 검사를 다시 실행한다.

**컨트롤과 장식 경계.** `--border-strong`은 입력·미선택 칩에 쓰며 표면 위 3:1 이상이다. `--border`는 장식 구분선·비활성 컨트롤에 쓰는 약한 경계다(표면 위 1.22 / 1.32). 입력에는 라벨과 초점·오류 표시를 함께 둔다.

**쓰면 안 되는 짝.** `--text-3` on `--surface-3`은 라이트 4.24:1로 미달이다. 그래서 배지와 칩 카운터는 `--text-2`를 쓴다.

---

## 간격 스케일

4px 기반. **단계 번호 × 4 = px** 이므로 이름에서 값이 읽힌다. 촘촘한 UI(아이콘 여백, 칩 안쪽)에 실제로 필요한 2·6·10px은 반 단계로 둔다.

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

기존 소비처에서 조사한 이행 예시다. 스케일에 앉지 않는 값을 새 토큰으로 추가하지 않고 가장 가까운 단계에 대응했다. 아래 rem 값은 당시 `62.5%` 하에서 렌더된 px로 환산한 것이며, 새 프로젝트의 필수 치수는 아니다.

| 실측 | 가장 가까운 단계 | 실측 | 가장 가까운 단계 |
| --- | --- | --- | --- |
| 3px | `--space-0-5` (2) | 18px | `--space-4` (16) |
| 5px · 4.5px | `--space-1` (4) | 22px | `--space-5` (20) |
| 7px · 6.5px | `--space-1-5` (6) | 30px | `--space-7` (28) |
| **9px** | `--space-2` (8) | 50px (`5rem`) | `--space-12` (48) |
| 11px · 13px | `--space-3` (12) | 60px (`6rem`) | `--space-14` (56) |
| 14px · 15px | `--space-4` (16) | 112px | `--space-24` (96) |

소비 프로젝트는 자신의 레이아웃과 실제 렌더링을 기준으로 적용한다.

---

## 모션 토큰

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--dur-fast` | 140ms | 기본값. 색·경계·1px 이동 |
| `--dur-base` | 180ms | 형태가 움직이는 것 — 트랙, 펼침 |
| `--dur-slow` | 200ms | 면적이 큰 것 — 이미지 전환 |
| `--ease-out` | `cubic-bezier(.22,.61,.36,1)` | 들어오는 것, 상태 변화 |
| `--ease-in-out` | `cubic-bezier(.45,0,.55,1)` | 왕복하는 것 |

**감소 모션 처리는 시스템에 내장되어 있다.** 소비자가 매번 쓰지 않는다.

1. `prefers-reduced-motion: reduce`에서 `--dur-*` 토큰 자체가 `0ms`가 된다 (`tokens.css`)
2. 토큰을 쓰지 않는 코드까지 덮는 안전망이 `reset.css`에 있다 — `transition-duration`·`animation-duration`을 `0.01ms`로. 0이 아닌 이유는 `animationend`가 계속 발생해야 하기 때문이다.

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
| `--font-mono` | 시스템 mono 스택 | Pretendard 에 고정폭이 없다 |
| `--page-max` | 1120px | 페이지 최대 폭 |
| `--measure` | 540px | 읽기 measure |
| `--gutter` | `clamp(--space-5, 3vw, --space-8)` | 좌우 여백 |

---

## 서체

**기본 서체는 Pretendard JP다.** 영문·한국어·일본어가 함께 쓰이는 UI의 기본값이다. 프로젝트의 언어와 정체성에 맞춰 `--font`·`--font-mono`를 바꿀 수 있다.

```
--font: "Pretendard JP Variable", "Pretendard JP", <기존 시스템 스택>
```

**neyuki 는 폰트 파일을 배포하지 않는다.** 시스템 스택이 폴백으로 남아 있으므로 폰트를 로드하지 않은 소비자는 이전과 똑같이 렌더된다 — 이 변경은 아무것도 깨지 않는다. 로드는 각 소비자의 몫이다.

```bash
npm i pretendard-jp
```

```js
// 가변 + 동적 서브셋. 필요한 글리프만 받는다
import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'
```

문서 사이트도 소비자로서 직접 로드한다(`docs/src/routes/+layout.svelte`).

Pretendard JP를 사용하려면 소비 프로젝트가 폰트를 로드한다. 다른 서체를 사용할 때도 타입 스케일의 크기·행간·굵기 계약은 그대로 적용한다.

**고정폭은 Pretendard 에 없다.** `--font-mono` 는 시스템 mono 스택을 그대로 쓴다. `meta-label` · `data-value` 가 이것을 쓴다.

## 타입 스케일

`_type-scale.scss`의 **맵 하나**에서 클래스(`.ny-article-body`)와 믹스인(`ny-text(article-body)`) 양쪽을 생성한다. 값이 두 곳에 적히지 않는다.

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

- `font-family`는 `var(--font)` / `var(--font-mono)`를 참조한다. 제품이 서체를 바꿔도 스케일은 그대로다.
- 전부 `word-break: keep-all`. 제목 계열은 `text-wrap: balance`까지.
- **색은 타입 층에 넣지 않는다.** 강조색 문맥 안에 놓였을 때 색을 덮어써서 깨지기 때문이다. `caption`은 `--text-2`, `meta-label`은 `--text-3`과 짝지어 쓴다.
- `body`의 기본값은 `ui-body`다. 리셋이 믹스인으로 참조하므로 값 중복이 없다.

```scss
@use 'neyuki/src/index' as ny;
.excerpt { @include ny.ny-text(article-body); }
```

```html
<p class="ny-article-body">…</p>
```

---

## 프리미티브

프레임워크 무관한 CSS 클래스 레시피다. 도메인 지식 없는 반복 사용 기본 UI를 제공한다.

| 클래스 | 변형 | 비고 |
| --- | --- | --- |
| `.ny-button` | `--secondary` `--outline` `--subtle` `--transparent` `--danger` `--icon` `--sm` | 한 화면의 주 행위는 하나 |
| `.ny-link` | `--quiet` | 밑줄을 지우지 않는다 |
| `.ny-field` | `__label` `__hint` `__error` | 라벨·컨트롤 그룹 |
| `.ny-input` `.ny-textarea` `.ny-select` | `--mono` | 컨트롤. 단독으로도 쓴다 |
| `.ny-chip` | `__count` `--sm` | 선택 상태는 체크 모양 + `aria-pressed` |
| `.ny-badge` | `__dot` `--accent` `--ok` `--warn` `--danger` | 대화형이 아니다 |
| `.ny-focus-ring` | — | 시스템 밖 컨트롤에 링만 붙일 때 |
| `.ny-divider` | `--strong` `--vertical` | |
| `.ny-icon` | `--sm` `--lg` | 크기·선 굵기 통일 |

`.ny-visually-hidden`은 유틸이다. 아이콘 단독 버튼에 이름을 줄 때 쓴다.

### flex 컨테이너 안에서 눌리지 않게

`.ny-button` · `.ny-chip` · `.ny-badge` 에 `flex: none` 이 박혀 있다.

destyle 이 `* { min-width: 0 }` 을 걸어 **flex 항목의 자동 최소 크기를 무력화**한다. 그래서 `display: flex` 부모 안에서 프리미티브가 내용보다 작게 눌린다 — 실측으로 버튼이 34px(padding 32 + 텍스트 2)로 줄어 라벨이 잘렸다. 캔버스 표본과 CSS 렌더가 달라 보였던 원인이 이것이다.

입력 컨트롤(`.ny-input` 등)은 폭이 늘어나야 하므로 걸지 않는다.

### 상태

모든 대화형 프리미티브가 **hover · press · focus-visible · disabled**를 정의한다. `disabled`는 `:disabled`와 `[aria-disabled="true"]` 양쪽에 걸리고, 비활성일 때 hover·press가 발동하지 않는다.

버튼은 `ui-body` 15px/600, `--sm`은 `caption` 13.5px/600이다. 배지는 `caption` 13.5px/600과 4px 반경을 쓴다. 모노·대문자는 메타데이터·수치에만 쓴다.

미선택 칩은 불투명도 1이며 선택한 칩은 hover·press에서도 선택색을 유지한다. 비활성 칩만 불투명도 .5를 쓴다. 비활성 버튼은 변형과 무관하게 `--surface-2`·`--text-3`·`--border`의 중립색을 쓴다. `aria-disabled`는 표시와 의미만 제공하므로 실행 차단은 제품이 구현한다. 네이티브 버튼은 `disabled`를 우선 쓴다.

### 높이 — 의도된 이탈

기본 높이가 `--tap`(44px)이다. 시스템은 접근 가능한 타깃 크기를 **기본값**으로 둔다. 밀집 구간은 `--sm`(32px)이 명시적으로 받는다. `--sm`은 44px 타깃이 필요한 주 행위에 쓰지 않는다.

히트 영역을 pseudo-element로 넓히는 방법도 있지만, 간격 6px짜리 밀집 행에서 히트 영역이 겹쳐 엉뚱한 것이 눌리므로 쓰지 않았다.

### 하드코딩하지 않은 것 / 남긴 것

치수·간격은 간격 스케일, 전환은 모션 토큰, 서체는 타입 스케일을 참조한다. `primitives.css`의 리터럴은 선·초점 기하와 레시피의 최대 폭·레이어·상대 타이포 등이다. 공통 색·간격·모션은 토큰을 사용한다. 이것들은 간격이 아니라 선의 두께이므로 간격 스케일에 넣지 않았다.

### select의 표시자

시스템은 아이콘을 그리지 않는다. `.ny-select`가 래퍼로 자리를 만들고 제품이 lucide `chevron-down`을 넣는다.

```html
<span class="ny-select">
  <select>…</select>
  <ChevronDown class="ny-icon" aria-hidden="true" />
</span>
```

### 프리미티브 / 피처 경계

| | 시스템이 소유 | 제품이 소유 |
| --- | --- | --- |
| 성격 | 도메인 지식 없는 반복 사용 기본 UI | 도메인을 인코딩 |
| 예 | button, field, chip, badge, focus | 장비 카드, 작업 항목, 연결 패널 |

한 제품에서 먼저 필요해져도 다른 화면에 반복 사용할 기본 UI라면 시스템에 넣는다. 피처의 데이터·업무 규칙·서버 요청은 제품이 소유한다.

### 선택 · 피드백 · 화면 패턴

| 요소 | 계약 |
| --- | --- |
| `.ny-choice` + `.ny-checkbox` / `.ny-radio` | 네이티브 input과 연결된 라벨. 라벨 전체 최소 44px. 복수 선택은 checkbox, 같은 name의 단일 선택은 radio. 그룹은 fieldset·legend. `indeterminate`는 DOM 속성으로 지정 |
| `.ny-choice` + `.ny-switch` | `input[type=checkbox][role=switch]`. 즉시 적용되는 설정에 사용. checked·disabled는 네이티브 동작을 유지 |
| loading 버튼 | `.ny-button[aria-busy=true]` + `disabled`. 원래 문구는 `.ny-button__label`로 폭을 유지하고 `.ny-spinner[aria-hidden=true]`를 겹친다. 접근 가능한 이름에 진행 상태를 제공 |
| `.ny-spinner` / `.ny-skeleton` | 장식 표시. 로딩 컨테이너에 aria-busy, 별도 상태 문구. 감소 모션에서는 애니메이션 없음 |
| `.ny-alert` | 안내·ok·warn·danger. 오류는 제목과 복구 방법을 함께 제공. 필수 안내는 화면 안에 유지. 동적 긴급 오류에만 role=alert |
| `.ny-toast` / `.ny-toast-region` | 처음부터 존재하는 role=status 영역의 내용만 갱신. 초점을 뺏지 않으며 자동 소멸하지 않는다. 닫기 버튼 제공 |
| `.ny-empty` | 데이터 없음·필터 결과 없음·조회 오류를 구분. 각각 추가·필터 초기화·재시도 행위 제공 |
| `.ny-dialog` | native dialog + showModal(). 제목·설명 연결, 취소에 초기 초점, Escape 허용. 호출 버튼이 삭제되면 남은 목록 제목으로 복귀 |
| `.ny-stack` / `.ny-actions` / `.ny-form-grid` | 세로 간격·줄바꿈 가능한 행위 묶음·좁은 화면의 한 열 폼. 전체 화면 레이아웃은 제품 소유 |

CSS는 표시를 제공한다. 클릭 차단·값 검증·비동기 처리·상태 알림·dialog 열고 닫기는 제품 코드가 구현한다. `/patterns/`의 동작 예제가 기본 계약이다. 저장 중 사용자가 초점을 옮겼다면 결과 알림이 이를 되돌리지 않는다. 실패 시 입력값과 검색 조건을 보존한다.

### 이동 · 오버레이

| 요소 | 계약 |
| --- | --- |
| `.ny-tabs` · `.ny-tab` · `.ny-tabpanel` | 패널 전환. tablist/tab/tabpanel과 id 연결. 선택 탭만 tabindex=0. 좌우·Home·End는 초점만 이동하고 Enter·Space로 선택. URL 이동은 링크 |
| `.ny-menu-anchor` · `.ny-menu` · `.ny-menu-item` | 행위 메뉴. aria-haspopup/expanded/controls, menu/menuitem. ↑↓·Home·End·첫 글자로 이동, 비활성 행위 건너뜀. Escape·선택 시 트리거 복귀, Tab·외부 클릭·외부 초점 시 닫기. 사이트 탐색은 nav |
| `.ny-sheet` · `.ny-sheet--bottom` | native dialog + showModal(). 오른쪽/아래쪽 패널. 제목·설명·초기 초점·Escape·호출 버튼 복귀. 취소는 초안 폐기, 적용은 확정. 배경 클릭으로 닫지 않음 |
| `.ny-tooltip-anchor` · `.ny-tooltip` | aria-describedby + role=tooltip. hover·focus·터치 지원, 툴팁 위 hover 유지, Escape로 해제. 대화형 내용 금지, 필수 정보는 본문에 표시 |
| `.ny-pagination` · `.ny-page` | nav와 aria-current=page. 로컬 변경은 버튼, URL 변경은 링크. 이전/다음 경계 비활성, 페이지와 결과 수 안내, 44px 터치 대상 |

`/navigation/`에 실행 가능한 예제가 있다. CSS는 동작을 만들지 않으므로 소비 제품은 예제의 상태·이벤트 처리와 초점 계약을 함께 구현한다. 시트는 최대 viewport 높이에서 내부 스크롤하고 툴팁·메뉴는 왼쪽 정렬을 기본으로 한다. 화면 가장자리에서는 제품이 공간에 맞춰 위치를 조정한다.

---

## 아이콘

**세트: [lucide](https://lucide.dev) — ISC 라이선스.** 사용하는 프레임워크의 패키지 또는 SVG를 선택한다. 브랜드 마크는 [simple-icons](https://simpleicons.org)(CC0)를 쓴다. **직접 그리지 않는다.**

| 환경 | 소비 방식 |
| --- | --- |
| React | `lucide-react` |
| Svelte | `@lucide/svelte` |
| 일반 HTML | Lucide SVG + `.ny-icon` |

`lucide-svelte`(스코프 없는 옛 이름)는 1.0.1에 멈춰 있다. `@lucide/svelte`를 쓴다 — `lucide-react`와 같은 버전열이다.

`.ny-icon`은 **크기와 선 굵기의 공통 규칙**을 제공한다. 각 프로젝트는 같은 아이콘 세트에서 필요한 목록을 선택한다.

| 클래스 | 크기 | 선 굵기 | 용도 |
| --- | --- | --- | --- |
| `.ny-icon--sm` | 14px | 2 | 배지·칩 안 |
| `.ny-icon` | 16px | 1.75 | 기본. 버튼·라벨 옆 |
| `.ny-icon--lg` | 20px | 1.5 | 단독 아이콘 버튼 |

작은 크기에서 굵기를 올리는 것은 광학 보정이다 — 16px에서 2는 뭉치고, 20px에서 2는 무겁다.

정렬 규칙은 리셋에 있다. 모든 `svg`가 `flex: none`(줄어들지 않는다)과 `vertical-align: -0.125em`(텍스트 기준선에 광학적으로 앉는다)을 받는다. 선 굵기는 `.ny-icon`만 정하므로 삽화 SVG를 덮지 않는다.

아이콘 단독 버튼에는 접근 가능한 이름을 반드시 준다.

```html
<button class="ny-button ny-button--icon" aria-label="설정">
  <Settings class="ny-icon" aria-hidden="true" />
</button>
```

---

## 오버라이드 계약

오버라이드는 **프로젝트의 테마 파일 한 곳에서** 관리한다(예: `theme.css` 또는 SCSS 테마 모듈). 여러 파일에 흩어지면 어떤 값을 바꿨는지 알 수 없게 된다.

| 구분 | 토큰 | 비고 |
| --- | --- | --- |
| **허용** | `--accent` 계열 전체 + `--text-on-fill`, `--font` / `--font-mono`, `--radius` 계열, `--page-max` / `--measure` / `--gutter` | 제품 정체성 |
| **주의** | `--bg` / `--surface*` / `--text*` | **짝으로만** 바꿀 것. 하나만 바꾸면 대비가 깨진다 |
| **금지** | `--ny-*`(스케일 램프), `--space-*`, `--dur-*` / `--ease-*` | 시스템 일관성의 근거. 바꾸면 제품 간 리듬이 어긋난다 |

`--font` 의 기본값은 이미 Pretendard JP 다(위 "서체"). 제품이 덮을 이유는 줄었지만 허용은 유지한다.

`--accent`를 밝은 색으로 덮으면 `--text-on-fill`도 함께 덮어야 한다. 흰 글자가 밝은 면 위에 남으면 대비가 깨진다. 파괴적 행위는 별도 `--danger-on-fill`을 사용해 브랜드 전경색 변경의 영향을 받지 않는다. 덮은 뒤에는 위 대비 표의 짝들을 다시 재어 볼 것.

```css
/* 제품의 theme.css */
:root {
  --accent: #0076b4;
  --accent-hover: #006ba6;
  --accent-press: #00659b;
  --accent-text: #006ba6;
  --accent-text-press: #00659b;
  --text-on-fill: #ffffff;
  --font: 'Pretendard JP Variable', system-ui, sans-serif;
}
:root[data-theme='dark'] {
  --accent: #0d97e0;
  --accent-hover: #4cb5ea;
  --accent-press: #0086cc;
  --accent-text: #4cb5ea;
  --accent-text-press: #0d97e0;
  --text-on-fill: #0b1015;
}
```

---

## 규약

### rem

**`html { font-size: 62.5% }`를 쓰지 않는다.** 1rem = 16px 브라우저 기본값이다. 이 선언은 과거 사고의 원인이었다 — 모든 치수가 의도의 62.5%가 됐다.

치수는 px로 쓴다. rem은 사용자 글자 크기 설정을 따라야 하는 곳에만 쓴다.

### 그리드 함정

- **12컬럼 그리드에 `repeat(12, minmax(0, 1fr))` 필수.** 맨 `1fr`은 자식의 min-content를 존중하므로, 긴 단어 하나가 컬럼을 밀어내고 그리드가 넘친다.
- **균일 행 높이는 `grid-auto-rows` + 자식 `height: 100%`.** `aspect-ratio`로는 폭이 다른 항목의 높이가 맞지 않는다.

### 스케일 토큰

`--ny-*`는 내부용이다. 제품은 시맨틱 토큰만 참조한다. 램프를 직접 참조하면 모드 전환이 따라오지 않는다.

### 국문 타이포

- `word-break: keep-all` — 어절 단위로 끊는다. 타입 스케일에 내장되어 있다.
- 제목은 `text-wrap: balance`.
- 긴 URL은 리셋의 `overflow-wrap: break-word`가 받는다.
- 읽기 measure는 `--measure`(540px). 장문을 가운데 정렬하지 않는다.

### 다크모드

토큰 레벨에서만 전환한다. **컴포넌트 안에서 모드 분기 금지.** 컴포넌트는 시맨틱 토큰을 소비하고 `[data-theme]`를 상속받는다.

### 인터랙션

- 기본 전환은 `--dur-fast`.
- hover·pressed는 배경·경계·텍스트 색으로 응답한다. 버튼의 위치는 유지한다.
- **색 반전 금지.** 호버에서 전경/배경을 뒤집지 않는다.
- `prefers-reduced-motion` 필수 — 시스템이 처리하므로 토큰만 쓰면 된다.
- **focus-visible 가시 상태 필수.** 초점 링을 지우고 대체하지 않는 것은 없다.

### 색 사용

`--accent`는 링크·인용선·활성 라벨·태그·프리미티브 상태에만. **넓은 색면 금지.** 대문자는 `meta-label`에만.

상태를 **색만으로 알리지 않는다.** 배지에는 글자가 함께 있고, 칩은 체크 모양과 `aria-pressed`로 선택 상태를 함께 전달한다.

### 이미지

- `object-fit: cover` + `object-position`으로 초점을 제어한다.
- 첫 이미지는 `loading="eager"` `fetchpriority="high"`, 이후는 `lazy`.
- `width`/`height`를 명시한다(레이아웃 이동 방지).
- 콘텐츠 이미지에 빈 `alt` 금지. 장식 이미지에만 `alt=""`.

### 접근성

- 본문 텍스트 대비 **4.5:1 이상**, 큰 텍스트·컨트롤 경계 **3:1 이상**. 라이트·다크 양쪽에서.
- 터치 대상 44px(`--tap`).
- 아이콘 단독 컨트롤에 접근 가능한 이름.
- 비활성 상태를 보조기술에서 감추지 않는다(`aria-disabled` 또는 `:disabled`).

---

## Figma 토큰 임포트

`tokens.json`은 **생성물이다. 손으로 고치지 말 것.** 원천은 `src/`의 SCSS다. Figma 쪽 변수 생성은 사람이 수행한다.

`tokens.json`은 기존 문자열 값 소비 계약이다. 외부 도구에는 DTCG 2025.10 교환 형식인 `tokens.dtcg.json`을 사용한다. dimension/duration은 value·unit 객체, color는 sRGB 객체이며 typography·shadow의 하위 값도 변환된다. 기존 consumers는 `tokens.json`을 계속 쓴다. DTCG는 W3C Community Group 보고서이며 W3C Recommendation 표준은 아니다. 최상위 키가 컬렉션에, `semantic` 아래의 `light`/`dark`가 모드에 대응한다.

```
tokens.json
├── semantic     ← light · dark 두 모드. 제품이 쓰는 것
├── scale        ← 램프. 내부용 별도 컬렉션
├── space  radius  size  duration  easing  font  layout
└── typography   ← 텍스트 스타일
```

### 절차

1. `npm run build`로 `tokens.json`과 `tokens.dtcg.json`을 새로 만든다.
2. Figma에서 DTCG를 읽는 변수 임포트 플러그인을 연다.
3. **컬렉션 `Semantic`** — `semantic`을 임포트하고 모드를 `light`/`dark` 두 개로 만든다. 제품 파일이 참조하는 것은 이 컬렉션뿐이다.
4. **컬렉션 `Scale`** — `scale`을 단일 모드로 임포트한다. 라이브러리에서 숨긴다(내부용).
5. **컬렉션 `Metrics`** — `space` `radius` `size` `layout`을 단일 모드로 임포트한다.
6. `typography`는 변수가 아니라 **텍스트 스타일**로 만든다. 이름은 `ny/article-body` 형태를 권한다.
7. `duration` · `easing`은 대응하는 Figma 변수 타입이 없다. 프로토타이핑 값으로 손으로 넣거나 참고용으로만 둔다.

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

시맨틱→스케일 별칭은 `$extensions.neyuki.alias`에 남아 있다(`{scale.slate.25}`). 플러그인이 별칭을 지원하면 그것으로 잇고, 아니면 `$value`의 리터럴 색을 쓴다. 양쪽 다 되도록 리터럴과 별칭을 함께 넣어 두었다.

### 담기지 않는 것

빌드가 건너뛴 것을 로그로 알린다. 조용히 빠지지 않는다.

| 토큰 | 이유 |
| --- | --- |
| `--gutter` | `clamp()` — Figma 변수가 반응형 값을 담지 못한다 |
| `--shadow-*` | 변수로 왕복하지 않는다. tokens.json.shadow에서 생성 라이브러리의 이펙트로 적용한다 |

`clamp()`인 타입 크기(`display-lede`, `page-title`)는 최대값(데스크톱 값)을 `$value`로 쓰고 원식을 `$extensions.neyuki.responsive`에 남긴다.

---

## OpenPencil 왕복

토큰 값을 디자인 파일(`.fig`)에서 시각적으로 편집하고 그 편집이 소스로 돌아오는 경로다. 쓰기 경로는 설치된 MCP와 동일한 [OpenPencil](https://openpencil.dev) core 0.15.1이다. 구 CLI는 읽기 전용으로만 사용한다.

```bash
npm run fig:push      # tokens.json → neyuki.fig 변수로 심기 (멱등, 앱 불필요)
npm run fig:diff      # 편집분 확인 (쓰지 않음, 앱 불필요)
npm run fig:pull      # tier A 를 SCSS 에 반영 (앱 불필요)
npm run fig:specimen  # 캔버스 표본 갱신 (--offline이면 앱 불필요)
```

값 왕복은 파일 기반이라 앱이 꺼져 있어도 된다. 표본은 `--offline`에서 앱 없이 생성하며, 앱을 연결하면 저장 결과를 표시한다.

### 준비

공식 문서가 정한 설치 방법은 **bun**이다.

```bash
bun add -g @open-pencil/cli
bun add -g @open-pencil/mcp
```

이 프로젝트의 저작 스크립트는 기존 `neyuki.fig`를 입력으로 사용한다. 파일 기반 생성은 앱이 떠 있지 않아도 된다.

**CLI 호출은 `bunx --bun openpencil`이다.** 패키지의 bin shim이 `#!/usr/bin/env node`인데 내부에서 `Bun.file()`을 쓴다(0.13.2 기준 상류 문제). `--bun`이 shebang을 무시하고 bun 런타임으로 강제한다. `scripts/fig-cli.mjs`가 이 처리를 감춘다.

### 앱 모드

`@open-pencil/mcp`가 전역에 설치돼 있으면 **앱이 `openpencil-mcp-http`를 스스로 띄운다.** 파일 인자를 생략하면 CLI가 앱에 열린 문서를 직접 다룬다.

```bash
curl -s http://127.0.0.1:7600/health     # {"status":"ok", …} 면 붙은 것
bunx --bun openpencil variables --json   # 파일 인자 없음 = 앱 모드
```

`status`가 `no_app`이면 패키지 설치 후 앱을 재시작하면 된다 — 앱은 시작 시점에만 브리지를 찾는다.

파일 기반 왕복에는 앱 모드가 필요 없다. 캔버스에 표본을 그리는 작업(`render`)에 쓴다.


### 컬렉션 구조

| 컬렉션 | 모드 | 내용 |
| --- | --- | --- |
| `Primitives` | Value | 램프 정지점 60개. 내부용 |
| `Semantic` | **Light · Dark** | 제품이 쓰는 28개 |
| `Metrics` | Value | 간격·형태·치수·모션·타입 수치 62개 |

### 등급 — 무엇이 되돌아오는가

| 등급 | 대상 | 처리 |
| --- | --- | --- |
| **A** | 램프 정지점, `--space-*`, `--dur-*`, radius·size·layout, 타입 line/weight, clamp 아닌 size | `fig:pull`이 SCSS 맵의 잎을 제자리 치환 |
| **B** | 시맨틱 색, `clamp()`인 타입 크기 | **보고만 한다** |
| **C** | easing, 서체 스택, 그림자 | 변수로 싣지 않는다 |

**시맨틱이 B인 이유.** `.fig`의 시맨틱 값은 램프를 가리킨 *결과*(리터럴)다. `surface` 라이트가 바뀌었을 때 의도가 둘로 갈린다 — 램프 정지점 `slate-0`을 옮기려는 것인지(그 정지점을 쓰는 **모든** 토큰이 바뀐다), `surface`의 매핑을 다른 정지점으로 바꾸려는 것인지. 어느 쪽이든 대비를 다시 재야 한다.

램프 정지점을 직접 편집하면 의도가 하나이므로 A다. 파급은 `fig:diff`가 알려 준다 — `ny-blue-600`을 바꾸면 `accent`·`accent-soft`·`accent-ring`이 B로 함께 뜬다.

### 어떤 API 를 쓰는가

공식 문서([CLI scripting](https://openpencil.dev/programmable/cli/scripting.md))가 지원 표면으로 명시한 `figma.*` 변수 API만 쓴다.

```
figma.createVariableCollection(name)          figma.getLocalVariableCollections()
figma.createVariable(name, type, colId, val)  figma.getLocalVariables(type?)
figma.setVariableValue(varId, modeId, value)  figma.getVariableCollectionById(id)
figma.deleteVariable(id)                      figma.bindVariable(nodeId, field, varId)
```

**예외 두 개.** 모드 추가·이름변경은 문서화된 대응 API가 없다 — 문서는 UI 조작으로만 안내한다. 그래서 `figma.graph.addMode` / `figma.graph.renameMode`를 쓰고 코드에 주석으로 표시했다. 라이트/다크 모드가 필요하므로 불가피하다. 미문서화 내부이므로 버전이 올라가면 여기가 먼저 깨진다.

### 실측으로 확인한 제약

| 제약 | 대응 |
| --- | --- |
| **`VARIABLE_ALIAS`가 `.fig` 쓰기에서 `null`로 소실된다** | Semantic은 별칭이 아니라 리터럴을 싣는다. 램프와의 관계는 SCSS가 계속 소유한다 |
| MCP `set_variable`의 `value`는 문자열만 받는다 | 별칭을 넣을 수 없다. 색은 hex 문자열로 |
| **FLOAT가 32비트다** (`1.78` → `1.7799999713897705`) | 행간은 **퍼센트 정수**로 싣는다(`178`). 그 밖의 값은 읽을 때 반올림 |
| 변수 ID와 modeId가 저장/로드마다 바뀐다 | 컬렉션·변수·모드 전부 **이름으로** 주소지정 |

**별칭은 공식 API로도 안 남는다.** `figma.setVariableValue`에 `{type:'VARIABLE_ALIAS', id}`를 넣으면 메모리에는 들어가지만 파일에 쓰고 다시 읽으면 `null`이다 — 따라서 Semantic은 리터럴을 싣고 램프와의 관계는 SCSS가 소유한다.

**노드 바인딩은 다르다 — 그건 저장을 견딘다.** 별칭은 *변수 값*이고 바인딩은 *노드 속성*이라 인코더가 다르게 다룬다. CLI eval 샌드박스는 `node.setBoundVariable`을 노출하지 않으므로, 바인딩 확인은 core 파일 API 기준으로 검증한다.

**행간이 `type-*-line-pct`인 이유.** `.fig`의 FLOAT는 32비트라 무단위 배수를 넣으면 `1.78`이 변수 패널에 `1.7799999713897705`로 보인다. 퍼센트 정수는 정확히 저장되고 디자인 도구의 관용(행간 = %)에도 맞는다. `fig:pull`이 100으로 나눠 SCSS의 배수로 되돌린다.

**세 컬렉션은 시스템이 소유한다.** 스펙에 없는 변수는 `fig:push`가 `figma.deleteVariable`로 걷어낸다(문서화된 삭제는 안전하다 — 대상만 지운다). `Primitives`·`Semantic`·`Metrics`에 직접 변수를 만들지 말 것. 다른 컬렉션은 건드리지 않는다.

아래 별칭·렌더 제약 중 0.13.x 실측 기록은 현재 버전의 지원 여부와 구분한다.

값이 `null`로 읽히는 변수가 있으면 `fig:diff`가 따로 알린다. 앱에서 변수를 fill에 묶었다가 저장한 경우일 수 있고, 변수 패널에서 리터럴 값으로 다시 넣어야 읽힌다.

### 컴포넌트 라이브러리와 패턴

`Components` 페이지에 Button·Field·Chip·Badge·Choice·Link·Icon·Divider·Progress·Alert·Toast·Empty·Dialog·Tab·MenuItem·Menu·Sheet·Tooltip·Pagination·Disclosure·ListRow·Breadcrumb·ButtonGroup·TableCell·Material의 **25개 컴포넌트 세트, 323개 컴포넌트**를 둔다. Tone·Size·State·Selected·Control 등의 변형을 구분하며 Label·Value·Description 등의 텍스트 속성을 노출한다. 같은 세트의 변형은 텍스트 속성 ID를 공유해 상태 전환 시 편집값을 유지한다. 로딩 버튼도 숨긴 원래 라벨과 중앙 제약을 유지한다. Icon은 설치된 Lucide 원본 경로를 사용한다(ISC). checkbox·radio의 코드 렌더는 플랫폼 네이티브 모양을 따르므로 캔버스는 상태·치수 참고 표본이다.

`Patterns` 페이지의 라이트·다크 화면은 **원본에 연결된 중첩 인스턴스**로 설정 폼·목록 필터·로딩·빈 결과·재시도·삭제 확인·360px 모바일 폼·탭·행위 메뉴·툴팁·페이지 이동·오른쪽/아래쪽 시트를 조합한다. 색은 상위 Semantic 모드를 상속한다. 패턴은 제품 UI의 조합 예시이며 업무 동작을 라이브러리에 넣지 않는다.

생성할 때 이 이름의 프레임만 교체하고 다른 사용자 프레임은 보존한다. 기존 라이브러리 노드와 속성 ID를 대응시켜 갱신하고 사용자 인스턴스의 연결·텍스트 속성·오버라이드를 유지한다. 생성 영역에서 바꾼 라벨·구조는 다음 생성 때 덮어쓴다. 실제 사용 화면은 다른 프레임에 인스턴스로 구성한다. 사용자 인스턴스가 있어도 기존 원본을 제자리에서 갱신한다. 참조 중인 구형 변형은 자동 삭제하지 않는다. 0.15.1의 새 auto-layout 텍스트 저장 동작에 맞춰 첫 저장 후 resize를 복구하고 다시 저장한다. 각 왕복에서 속성 오버라이드·원본 연결·내용 경계를 검사한다. 토큰 쓰기도 같은 writer를 사용하며 컴포넌트·변형·인스턴스 속성 보존을 확인한 뒤 원본을 교체한다.

```bash
npm run fig:specimen -- --offline  # 설치 서체로 파일만 생성, 앱 재열기 없음
node scripts/fig-specimen-check.mjs
```

앱에서 열려 있는 파일에 미저장 편집이 있다면 먼저 저장한다. 생성 후 다시 열면 Components·Patterns 페이지를 사용할 수 있다. 지원 서체의 폭·간격이나 생성기 정의를 바꾸면 재생성하고 검사한다.

### 캔버스 표본

`neyuki` 페이지에 라이트·다크 패널을 나란히 그린다. 시맨틱 스와치, 램프, 간격, 타입, 프리미티브에 **States·Usage** 섹션을 함께 둔다. 타입 표본은 CSS와 같은 행간·자간·굵기·sans/mono 서체를 쓰고 540px 읽기 폭에서 한·영·일 본문을 비교한다. 버튼·칩·필드의 초점·누름·비활성·오류 상태는 CSS 레시피의 정적인 표본이다. 초점 링은 절대 위치로 그려 본체·안내 문구의 배치를 유지한다. 작은 버튼은 비교 행에서 세로 중앙 정렬한다. 고정 폭 국문은 설치 서체로 어절 폭을 측정해 줄바꿈을 기록하므로 폭·서체를 바꾸면 표본을 다시 생성한다.

Menlo에는 Medium이 없으므로 `data-value`의 캔버스 표본은 Regular(400)로 기록한다. CSS·토큰의 500은 유지하며, 웹에서도 Menlo를 사용하면 지원하는 Regular로 대체된다. 존재하지 않는 `Menlo Medium`을 파일에 기록하지 않는다.

`fig:push`와 `fig:specimen`은 전역 설치된 MCP와 같은 버전의 공식 `@open-pencil/core` 파일·JSX 저작 API를 사용한다. 앱에서는 설치 서체 목록을 읽고 결과 파일을 열어 선택·줌한다. 기하는 설치된 실제 서체를 CanvasKit에 로드해 측정한다. **입력은 저장된 `neyuki.fig`다. 앱의 미저장 변수 편집은 먼저 저장할 것.**

**값은 변수에 묶여 있다.** 표본은 색·치수·타입을 변수에 바인딩한다. 색상은 `fills/0/color`·`strokes/0/color`, 수치는 반경·간격·크기·서체 크기에 바인딩한다. 각 패널에 Semantic의 Light/Dark 모드를 명시해 자식이 상속한다. 반투명 색은 현재 렌더러에서 합성되도록 paint opacity도 함께 기록하므로 알파나 기하를 변경하면 표본을 다시 생성한다.

표본 생성은 원본의 사용자 프레임·다른 페이지를 보존하고 생성한 두 패널만 교체한다. 이전 파일의 `t/nobind` 아래에 들어간 비정상 표본은 함께 교체한다. **임시 파일에 저장하고 다시 읽어 구조·모드·타입·상태·내용 경계를 검사한 뒤에만 원본을 교체한다.** 실패한 바인딩을 무시하거나 앱의 다른 문서를 `save_file`로 덮어쓰지 않는다.

```bash
node scripts/fig-specimen-check.mjs
npm run fig:diff
```


### 하지 않는 것

- **프리미티브 CSS 레시피는 왕복하지 않는다.** 캔버스에서 버튼 모양을 고쳐도 `.ny-button`으로 돌아오지 않는다. 돌아오는 것은 그것이 참조하는 **토큰 값**이다. hover·press·focus는 CSS가 소유한다.
- `letterSpacing`은 em 단위라 FLOAT로 실으면 픽셀로 오해된다. 편집 대상이 아니다.
- 캔버스 표본의 서체는 **Pretendard JP**(정적)다. 가변판(`Pretendard JP Variable`)은 weight 축이 일관되게 적용되지 않아 일부 한글 글자가 속 빈 윤곽으로 렌더됐다. 앱은 **시작 시점에 폰트 목록을 캐시**하므로 폰트를 새로 설치하면 앱을 재시작해야 잡힌다.
- JSX에서 `flex` 없는 프레임의 `h="hug"`는 **100px로 굳는다.** 내용에 맞추려면 `flex`를 함께 줄 것.

### 반영 후

```bash
npm run fig:pull && npm run build
```

그다음 문서 사이트 `/tokens`의 대비 표로 AA를 확인한다. 램프를 옮겼으면 반드시 볼 것.

## 문서 사이트

```bash
npm run docs:dev      # 로컬 확인
npm run docs:build    # 정적 빌드
```

시스템 자신의 토큰·타입·프리미티브로 만들어져 있다. `/smoke`는 **CSS 전용 경로**만으로(SCSS 도구 없이) 일반 HTML에서도 토큰·타입·프리미티브를 사용할 수 있는지 확인한다.

배포하지 않는다. 로컬 확인까지다.


## 콘텐츠·목록 레시피와 검증

`.ny-prose`는 본문·제목·목록·인용·코드·표·figure/figcaption의 공통 읽기 규칙이다. `.ny-list-row`, `.ny-table-scroll`/`.ny-table`, `.ny-disclosure`(native details), `.ny-breadcrumb`, `.ny-button-group`를 `/content/`에서 확인한다. 표 선택·정렬·일괄 행위·결과 수는 `/patterns/`에서 확인하며 업무 데이터는 제품이 소유한다.

Field는 `.ny-field__control`·`__addon`으로 접두/접미·보조 아이콘을 배치하고 `__meta`에 안내와 글자 수를 둔다. 검색 지우기는 명시적 버튼이다. 저장 폼에는 checkbox, 즉시 적용 설정에 switch를 쓴다. 긴 문구는 320px에서도 줄바꿈하고 선택 칩에는 체크를 표시한다.

메뉴·툴팁은 `--end`로 오른쪽 가장자리에 정렬한다. 제품은 공간에 따라 start/end를 선택하며 복잡한 충돌·스크롤 컨테이너의 위치 조정은 여전히 제품 책임이다. 시트와 toast는 safe-area를 포함한다. forced-colors에서는 시스템색 경계·outline과 선택 표시를 유지한다.

`.fig`는 하위 Button·MenuItem·Field·Icon 인스턴스로 복합 요소를 구성한다. 버튼 아이콘은 LeadingIcon/TrailingIcon 및 Glyph 교환 속성으로 Tone과 독립적으로 편집한다. 기존 Tone=icon 이름도 유지한다. Field의 Content와 State, Chip의 Size/ShowCount, Badge의 ShowDot, Divider의 Strength를 구분한다. 공통 Text Style은 `ny/<타입>`이다. Menu·Toast·Dialog·Sheet·Tooltip의 Theme 변형은 파일에 모드별 효과를 실제 원본으로 저장한다. 사용자 프레임의 Semantic 모드에 맞춰 `fig:refresh`가 같은 세트의 Theme 변형으로 전환한다. 메뉴·시트의 기존 문구 속성은 직접 텍스트로 연결하고 하위 컨트롤은 원본 인스턴스를 유지한다.

OpenPencil 0.15.1은 파일의 일부 텍스트 derivedLayout와 반투명 fill opacity, 효과 색을 모드 변경에 자동 재계산하지 않는다. 앱에서 라벨·폭·모드를 편집한 뒤 저장하고 `npm run fig:refresh`를 실행하면 모든 사용자 인스턴스의 원본·속성을 유지하며 기하·모드별 paint·그림자를 갱신한다. 저장된 결과를 다시 열어 확인한다. `fig:specimen`도 같은 갱신 경로를 사용한다. 라이브 모드 변경만으로 효과가 자동 전환된다고 간주하지 않는다.

```bash
npm run check           # CSS 원천·변수·대비·램프·DTCG·문서 빌드
npm run fig:check       # 설치 core/서체로 .fig 구조·텍스트·중첩·다크 검사
npm run docs:dev        # 아래 browser 검사에 필요
npm run check:browser   # 로컬 브라우저 회귀 검사 (docs:dev 필요)
```

CI는 `npm run check`와 커밋된 생성물 일치를 검사한다. `.fig` 검사와 브라우저 회귀 검사는 로컬 도구·설치 서체가 필요하므로 로컬에서 수행한다. `/smoke`의 CSS-only iframe은 문서 stylesheet 없이 시스템 CSS만 사용한다.



## neyuki 재질

차가운 중성색과 고정된 색 번짐으로 바탕·콘텐츠·일시적 표면을 구분한다. 읽기 대비를 유지하며, 배경 흐림은 작은 일시적 표면에만 적용한다.

| 역할 | CSS 클래스 | 적용 |
| --- | --- | --- |
| 바탕 | `ny-material--ground` | 불투명 바탕 위 넓고 정적인 색 변화. 앱 바탕·헤더·탐색 공간 |
| 콘텐츠 층 | `ny-material--layer` | Ground 위의 콘텐츠 면. 흐림 없이 바탕색만 옅게 통과 |
| 베일 | `ny-material--veil` | 메뉴 같은 작은 일시적 표면. 라이트 96%·다크 94% 불투명도, 12px 배경 흐림 |

기존 컴포넌트 기본값은 불투명하다. 재질 클래스는 표면만 바꾼다. 배치·크기·여백·테두리·동작은 기존 레시피가 소유한다. Layer를 임의의 사진·영상 위에 놓거나 베일을 여러 겹 중첩하지 않는다.

`--material-ground/tint/wash/layer/veil/edge`는 모드별 색상, `--material-blur`는 치수다. 기존 텍스트·강조·상태 토큰과 분리해 재질이 상호작용 상태를 대신하지 않게 한다.

`data-material="solid"`를 루트·조상·재질 요소에 붙이면 색 번짐과 흐림을 끈다. 투명도 줄이기 설정에서도 불투명 면을 사용하고, forced-colors에서는 Canvas·CanvasText를 사용한다. blur를 지원하지 않는 브라우저의 Veil 기본값도 불투명한 surface다.

캔버스의 Ground 그라데이션은 OpenPencil의 stop 색/solid 바인딩 충돌을 피해 토큰을 바탕 위에 미리 합성한 색으로 저장한다. 변수나 모드를 바꾼 뒤 `fig:refresh`로 다시 계산한다. Layer와 Veil의 표면·경계는 변수에 바인딩한다.

`/materials/`에서 라이트·다크와 불투명 표면을 비교한다. `.fig`의 Material은 Kind=ground/layer/veil/solid와 Theme=light/dark를 제공한다. Menu는 기존 solid와 선택적 veil을 제공한다. Patterns 하단에는 실제 원본을 사용한 재질 조합이 있다. 배경 흐림·알파·그라데이션은 파일 왕복으로 검사한다. Theme 변형은 저장되는 외관을 구분하며 부모 Semantic 모드를 바꾼 뒤 `fig:refresh`로 맞춘다. 브라우저의 설정 폴백은 CSS 동작이며 정적인 `.fig`에는 자동 적용되지 않는다.

디자인 파일의 별도 `Materials` 페이지에 라이트·다크 적용 전/후와 베일의 원본 배경·투명도만·흐림만·최종 조합 관찰 표본을 둔다. 흐림만 표본은 설명용이다. 재질 토큰의 강도를 바꾸지 않고 대비되는 관찰용 배경으로 효과를 확인한다.

## 설계 배경 · 참고

버튼의 행위 위계와 형태·깊이·모션을 정리할 때 Microsoft Fluent 2의 일부 원칙을 참고했다. [Button](https://fluent2.microsoft.design/components/web/react/core/button/usage/) · [Shapes](https://fluent2.microsoft.design/shapes) · [Elevation](https://fluent2.microsoft.design/elevation) · [Motion](https://fluent2.microsoft.design/motion). 재질의 역할 구분에는 Mica와 Acrylic도 참고했다. 색상·서체·토큰·구현은 neyuki의 규칙을 따르며, Fluent UI 패키지에 의존하지 않는다. 재질은 웹 CSS로 구현하며 Windows 바탕화면 연동이나 공식 재질 공식을 복제하지 않는다.
