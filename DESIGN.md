# neyuki

根雪 — 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층.

프로젝트와 프레임워크에 독립적인 웹 디자인 시스템이다. 토큰만 나누는 것이 아니라 시각 언어의 공통 층 전부를 시스템이 소유한다.

## 3계층

| 층 | 소유 | 내용 |
| --- | --- | --- |
| 시스템 | neyuki | 토큰, 리셋, 타입 스케일, 프리미티브, 규약 |
| 제품 테마 | 각 제품의 `theme.css` 한 파일 | 오버라이드 허용 토큰만 |
| 제품 컴포넌트 | 각 제품 | 도메인을 인코딩하는 것 전부 |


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

---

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
| `--border-strong` | `--ny-slate-200` | `--ny-slate-700` | 입력 필드 경계 |
| `--text` | `--ny-slate-925` | `--ny-slate-100` | 본문 |
| `--text-2` | `--ny-slate-600` | `--ny-slate-300` | 보조 텍스트 |
| `--text-3` | `--ny-slate-550` | `--ny-slate-400` | 메타 텍스트 |
| `--text-on-fill` | `--ny-slate-0` | `--ny-slate-950` | 채워진 강조·상태 면 위의 글자 |
| `--accent` | `--ny-blue-600` | `--ny-blue-400` | 강조 면·초점 링·활성 표시 |
| `--accent-hover` | `--ny-blue-700` | `--ny-blue-300` | 강조 면 호버 |
| `--accent-press` | `--ny-blue-800` | `--ny-blue-500` | 강조 면 누름 |
| `--accent-text` | `--ny-blue-700` | `--ny-blue-300` | 강조색 글자·링크 |
| `--accent-soft` | `blue-600 / 10%` | `blue-400 / 18%` | 조용한 강조 면 |
| `--accent-ring` | `blue-600 / 35%` | `blue-400 / 35%` | 초점 번짐 |
| `--ok` | `--ny-green-700` | `--ny-green-300` | 정상 |
| `--ok-soft` | `green-600 / 12%` | `green-300 / 14%` | 정상 면 |
| `--warn` | `--ny-amber-700` | `--ny-amber-300` | 주의 |
| `--warn-soft` | `amber-600 / 12%` | `amber-300 / 14%` | 주의 면 |
| `--danger` | `--ny-red-600` | `--ny-red-300` | 위험 |
| `--danger-soft` | `red-600 / 10%` | `red-300 / 14%` | 위험 면 |
| `--shadow-sm` · `--shadow-md` | 2겹 / 1겹 | 1겹 / 1겹 | 띄움 |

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

`tokens.json`에서 계산한 WCAG 2.x 대비다. 알파가 있는 면은 아래 표면에 합성한 뒤 측정했다. 기준: 본문 텍스트 4.5:1, 큰 텍스트·비활성 요소 3:1.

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
| `--text-on-fill` on `--danger` | 5.92 | 7.10 |
| `--ok` on `--bg` | 6.84 | 10.81 |
| `--warn` on `--bg` | 6.67 | 11.45 |
| `--danger` on `--bg` | 5.51 | 7.10 |
| `--ok` on `--ok-soft` (over `--surface`) | 6.22 | 7.32 |
| `--warn` on `--warn-soft` (over `--surface`) | 6.07 | 7.71 |
| `--danger` on `--danger-soft` (over `--surface`) | 5.03 | 5.25 |
| `--accent` on `--bg` (비텍스트) | 4.60 | 5.93 |

글자를 담는 모든 짝이 양쪽 모드에서 4.5:1 이상이다.

**기록해 둘 미달 항목.** 경계선은 3:1에 못 미친다 — `--border-strong` on `--surface` 1.45 / 1.83, `--border` on `--surface` 1.22 / 1.32. 검증된 기준선의 가볍고 투명한 성격을 버리지 않기로 한 선택이다. 대신 입력 필드는 경계선만으로 식별되지 않게 한다: 라벨과 표면 차이가 함께 있고, 초점 상태는 `--accent` 경계(라이트 4.60:1) + 3px 번짐으로 분명히 보인다.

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

소비자에 실재하지만 스케일에 앉지 않는 값들이다. 스케일에 넣지 않고, 가장 가까운 단계로 대응된다는 사실만 기록한다. 기존 rem 기반 측정치는 px 기준으로 정규화했다.

| 실측 | 가장 가까운 단계 | 실측 | 가장 가까운 단계 |
| --- | --- | --- | --- |
| 3px | `--space-0-5` (2) | 18px | `--space-4` (16) |
| 5px · 4.5px | `--space-1` (4) | 22px | `--space-5` (20) |
| 7px · 6.5px | `--space-1-5` (6) | 30px | `--space-7` (28) |
| **9px** | `--space-2` (8) | 50px (`5rem`) | `--space-12` (48) |
| 11px · 13px | `--space-3` (12) | 60px (`6rem`) | `--space-14` (56) |
| 14px · 15px | `--space-4` (16) | 112px | `--space-24` (96) |

소비자 파일 수정은 각 제품의 이행 세션이 담당한다.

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
| `--radius` | 14px | 카드·패널 |
| `--radius-sm` | 9px | 버튼·필드 |
| `--radius-img` | 4px | 이미지 |
| `--radius-pill` | 999px | 칩·배지 |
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

**기본 서체는 Pretendard JP다.** 영문·한국어·일본어를 한 서체로 일관되게 다루기 위한 기본값이다.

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

`--font` 는 여전히 오버라이드 허용 토큰이다. 다만 이제 **기본값이 이미 공통 서체**이므로 제품이 덮을 이유는 줄어든다 — 기본값만으로도 공통 서체를 바로 사용할 수 있다.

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

프레임워크 무관한 CSS 클래스 레시피다. 간격·모션·타입 토큰만을 참조하는 프레임워크 비종속 레시피다.

| 클래스 | 변형 | 비고 |
| --- | --- | --- |
| `.ny-button` | `--secondary` `--danger` `--icon` `--sm` | 한 화면의 주 행위는 하나 |
| `.ny-link` | `--quiet` | 밑줄을 지우지 않는다 |
| `.ny-field` | `__label` `__hint` `__error` | 라벨·컨트롤 그룹 |
| `.ny-input` `.ny-textarea` `.ny-select` | `--mono` | 컨트롤. 단독으로도 쓴다 |
| `.ny-chip` | `__count` `--sm` | 선택 상태는 `aria-pressed` |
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

### 높이 — 의도된 이탈

기본 높이가 `--tap`(44px)이다. 시스템은 접근 가능한 44px 타깃 크기를 **기본값**으로 둔다. 밀집 구간은 `--sm`(32px)이 명시적으로 받는다. `--sm`은 44px 타깃이 필요한 주 행위에 쓰지 않는다.

히트 영역을 pseudo-element로 넓히는 방법도 있지만, 간격 6px짜리 밀집 행에서 히트 영역이 겹쳐 엉뚱한 것이 눌리므로 쓰지 않았다.

### 하드코딩하지 않은 것 / 남긴 것

치수·간격은 간격 스케일, 전환은 모션 토큰, 서체는 타입 스케일을 참조한다. `primitives.css`에 남은 리터럴은 **선 굵기와 초점 링 기하(1–3px)뿐**이다. 이것들은 간격이 아니라 선의 두께이므로 간격 스케일에 넣지 않았다.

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
| 성격 | 도메인 지식 없음, 공통 기본 UI | 도메인을 인코딩 |
| 예 | button, field, chip, badge, focus | 장비 카드, 작업 항목, 연결 패널 |

`dialog` · `sheet` · `tooltip`은 아직 없다. 필요가 확인되면 넣는다.

---

## 아이콘

**세트: [lucide](https://lucide.dev) — ISC 라이선스.** 사용하는 프레임워크의 패키지 또는 SVG를 선택한다. 브랜드 마크는 [simple-icons](https://simpleicons.org)(CC0)를 쓴다. **직접 그리지 않는다.**

| 제품 | 패키지 |
| --- | --- |

`lucide-svelte`(스코프 없는 옛 이름)는 1.0.1에 멈춰 있다. `@lucide/svelte`를 쓴다 — `lucide-react`와 같은 버전열이다.

전체 인터페이스에서 **아이콘 목록·크기·선 굵기를 일관되게 유지한다.** 그것을 `.ny-icon`이 강제한다.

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

제품별 오버라이드는 **각 제품의 `theme.css` 한 파일에서만** 한다. 여러 파일에 흩어지면 어떤 제품이 무엇을 바꿨는지 알 수 없게 된다.

| 구분 | 토큰 | 비고 |
| --- | --- | --- |
| **허용** | `--accent` 계열 전체 + `--text-on-fill`, `--font` / `--font-mono`, `--radius` 계열, `--page-max` / `--measure` / `--gutter` | 제품 정체성 |
| **주의** | `--bg` / `--surface*` / `--text*` | **짝으로만** 바꿀 것. 하나만 바꾸면 대비가 깨진다 |
| **금지** | `--ny-*`(스케일 램프), `--space-*`, `--dur-*` / `--ease-*` | 시스템 일관성의 근거. 바꾸면 제품 간 리듬이 어긋난다 |

`--font` 의 기본값은 이미 Pretendard JP 다(위 "서체"). 제품이 덮을 이유는 줄었지만 허용은 유지한다.

`--accent`를 밝은 색으로 덮으면 `--text-on-fill`도 함께 덮어야 한다. 흰 글자가 밝은 면 위에 남으면 대비가 깨진다. 덮은 뒤에는 위 대비 표의 짝들을 다시 재어 볼 것.

```css
/* 제품의 theme.css */
:root {
  --accent: #0086cc;
  --accent-hover: #0076b4;
  --accent-press: #00659b;
  --accent-text: #006ba6;
  --font: 'Pretendard JP Variable', system-ui, sans-serif;
}
:root[data-theme='dark'] {
  --accent: #0d97e0;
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
- 호버는 `border-color` 변화 + `translateY(-1px)`. 누름은 `translateY(1px)`.
- **색 반전 금지.** 호버에서 전경/배경을 뒤집지 않는다.
- `prefers-reduced-motion` 필수 — 시스템이 처리하므로 토큰만 쓰면 된다.
- **focus-visible 가시 상태 필수.** 초점 링을 지우고 대체하지 않는 것은 없다.

### 색 사용

`--accent`는 링크·인용선·활성 라벨·태그·프리미티브 상태에만. **넓은 색면 금지.** 대문자는 `meta-label`에만.

상태를 **색만으로 알리지 않는다.** 배지에는 글자가 함께 있고, 칩의 선택 상태는 `aria-pressed`가 함께 진다.

### 이미지

- `object-fit: cover` + `object-position`으로 초점을 제어한다.
- 첫 이미지는 `loading="eager"` `fetchpriority="high"`, 이후는 `lazy`.
- `width`/`height`를 명시한다(레이아웃 이동 방지).
- 콘텐츠 이미지에 빈 `alt` 금지. 장식 이미지에만 `alt=""`.

### 접근성

- 본문 텍스트 대비 **4.5:1 이상**, 큰 텍스트·비활성 요소 **3:1 이상**. 라이트·다크 양쪽에서.
- 터치 대상 44px(`--tap`).
- 아이콘 단독 컨트롤에 접근 가능한 이름.
- 비활성 상태를 보조기술에서 감추지 않는다(`aria-disabled` 또는 `:disabled`).

---

## Figma 토큰 임포트

`tokens.json`은 **생성물이다. 손으로 고치지 말 것.** 원천은 `src/`의 SCSS다. Figma 쪽 변수 생성은 사람이 수행한다.

형식은 W3C Design Tokens(DTCG). 최상위 키가 컬렉션에, `semantic` 아래의 `light`/`dark`가 모드에 대응한다.

```
tokens.json
├── semantic     ← light · dark 두 모드. 제품이 쓰는 것
├── scale        ← 램프. 내부용 별도 컬렉션
├── space  radius  size  duration  easing  font  layout
└── typography   ← 텍스트 스타일
```

### 절차

1. `npm run build`로 `tokens.json`을 새로 만든다.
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
| `--shadow-sm` · `--shadow-md` | Figma에서 변수가 아니라 이펙트 스타일이다 |

`clamp()`인 타입 크기(`display-lede`, `page-title`)는 최대값(데스크톱 값)을 `$value`로 쓰고 원식을 `$extensions.neyuki.responsive`에 남긴다.

---

## OpenPencil 왕복

토큰 값을 디자인 파일(`.fig`)에서 시각적으로 편집하고 그 편집이 소스로 돌아오는 경로다. 대상은 [OpenPencil](https://openpencil.dev) 0.13.x.

```bash
npm run fig:push      # tokens.json → neyuki.fig 변수로 심기 (멱등, 앱 불필요)
npm run fig:diff      # 편집분 확인 (쓰지 않음, 앱 불필요)
npm run fig:pull      # tier A 를 SCSS 에 반영 (앱 불필요)
npm run fig:specimen  # 캔버스에 표본 다시 그리기 (앱 필요)
```

값 왕복은 파일 기반이라 앱이 꺼져 있어도 된다. 표본만 앱이 필요하다.

### 준비

공식 문서가 정한 설치 방법은 **bun**이다.

```bash
bun add -g @open-pencil/cli
bun add -g @open-pencil/mcp
```

`.fig`은 ZIP + Kiwi 바이너리라 **스크립트로 새로 만들 수 없다.** 앱에서 새 문서를 ⌘S로 `neyuki.fig`로 한 번 저장해야 한다. 이후는 전부 파일 기반이라 앱이 떠 있지 않아도 된다.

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
| `Semantic` | **Light · Dark** | 제품이 쓰는 22개 |
| `Metrics` | Value | 간격·형태·치수·모션·타입 수치 61개 |

### 등급 — 무엇이 되돌아오는가

| 등급 | 대상 | 처리 |
| --- | --- | --- |
| **A** | 램프 정지점, `--space-*`, `--dur-*`, radius·size·layout, 타입 line/weight, clamp 아닌 size | `fig:pull`이 SCSS 맵의 잎을 제자리 치환 |
| **B** | 시맨틱 색, `clamp()`인 타입 크기 | **보고만 한다** |
| **C** | easing, 서체 스택, 그림자 | 변수로 싣지 않는다 |

**시맨틱이 B인 이유.** `.fig`의 시맨틱 값은 램프를 가리킨 *결과*(리터럴)다. `surface` 라이트가 바뀌었을 때 의도가 둘로 갈린다 — 램프 정지점 `slate-0`을 옮기려는 것인지(그 정지점을 쓰는 **모든** 토큰이 바뀐다), `surface`의 매핑을 다른 정지점으로 바꾸려는 것인지. 어느 쪽이든 대비를 다시 재야 한다.

램프 정지점을 직접 편집하면 의도가 하나이므로 A다. 파급은 `fig:diff`가 알려 준다 — `ny-blue-600`을 바꾸면 `accent`·`accent-soft`·`accent-ring`이 B로 함께 뜬다.

### 실측으로 확인한 제약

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

값이 `null`로 읽히는 변수가 있으면 `fig:diff`가 따로 알린다. 앱에서 변수를 fill에 묶었다가 저장한 경우일 수 있고, 변수 패널에서 리터럴 값으로 다시 넣어야 읽힌다.

### 캔버스 표본

`neyuki` 페이지에 라이트·다크 패널을 나란히 그린다 — 시맨틱 스와치, 램프, 간격 눈금, 타입 표본(국문·영문 혼용), 프리미티브. `render`(JSX)로 만들고 `fig:specimen`으로 다시 그린다.

**값은 변수에 묶여 있다.** 노드마다 고유 이름을 주고 render 뒤에 `bind_variable`로 건다 — 패널당 **314건, 합계 628건**. 바인딩되는 필드:

| 필드 | 묶이는 토큰 |
| --- | --- |
| `fill` · `stroke` | 시맨틱 색, 램프 정지점 |
| `cornerRadius` | `radius` 계열 |
| `width` | `space-*` (간격 눈금) |
| `height` | `tap` |
| `itemSpacing` | `space-*` |
| `fontSize` | `type-*-size` |

문서는 fill만 언급하지만 위 필드가 전부 걸린다(실측). **바인딩은 `.fig` 저장을 견딘다** — 재로드해도 `node_bindings`가 그대로다.

**다만 변수 값을 바꿨을 때 캔버스가 즉시 따라오지는 않는다.** `accent`를 빨강으로 바꾸고 렌더를 다시 내보내도 버튼은 파란색이었다 — 노드에 남은 리터럴이 그려진다. 바인딩은 기록되지만 페인트를 구동하지 않는 것으로 보인다(0.13.2). 그래서 토큰이 바뀌면 `fig:specimen`을 다시 돌려 표본을 갱신한다.

바인딩의 값은 별개다 — 변수 패널에서 각 노드가 어느 토큰을 참조하는지 드러나므로, 표본과 토큰의 관계가 문서가 아니라 데이터로 남는다.

**`save_file`은 파일에 뭐가 있었는지 모른다.** 앱에 열린 문서를 그대로 덮어쓴다. 그래서 `fig:specimen`은 먼저 `open_file`로 대상 파일을 열고, 변수가 0개면 중단한다. 이 가드가 없어서 한 번 변수 143개를 날렸다.

`open_file`은 현재 페이지를 첫 페이지로 되돌린다. 그래서 `switch_page`를 반드시 다시 불러야 `find_nodes`가 표본을 찾는다.

### 하지 않는 것

- **프리미티브 CSS 레시피는 왕복하지 않는다.** 캔버스에서 버튼 모양을 고쳐도 `.ny-button`으로 돌아오지 않는다. 돌아오는 것은 그것이 참조하는 **토큰 값**이다. hover·press·focus는 CSS가 소유한다.
- `letterSpacing`은 em 단위라 FLOAT로 실으면 픽셀로 오해된다. 편집 대상이 아니다.
- 캔버스 표본의 서체는 **Pretendard JP**(정적)다. 가변판(`Pretendard JP Variable`)은 weight 축이 일관되게 적용되지 않아 일부 한글 글자가 속 빈 윤곽으로 렌더됐다. 앱은 **시작 시점에 폰트 목록을 캐시**하므로 폰트를 새로 설치하면 앱을 재시작해야 잡힌다.
- `openpencil export -f png`는 글꼴 치환 오류로 실패한다(`substFormat: 2 is not yet supported`). 이미지가 필요하면 앱 렌더러를 쓰는 MCP `export_image`로 뽑는다.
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

시스템 자신의 토큰·타입·프리미티브로 만들어져 있다. `/smoke`는 **CSS 전용 경로**만으로(SCSS 도구 없이) 전부 동작하는지 확인하는 페이지다.

배포하지 않는다. 로컬 확인까지다.
