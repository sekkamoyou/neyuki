<script lang="ts">
	import productTheme from '$lib/product-theme.css?raw'
</script>

<section class="section">
	<p class="eyebrow">Conventions</p>
	<h1>규약</h1>
	<p class="lede">
		시스템이 강제할 수 있는 것은 코드에 넣었다. 여기 남은 것은 사람이 기억해야 하는 것들이다.
	</p>
</section>

<section class="section" id="hazards">
	<h2>사고 유발 항목</h2>
	<ol class="list">
		<li>
			<strong><code>html &#123; font-size: 62.5% &#125;</code> 를 쓰지 않는다.</strong> 1rem = 16px
			브라우저 기본값이다. 이 선언이 과거 사고의 원인이었다 — 모든 치수가 의도의 62.5% 가 됐다.
			치수는 px 로 쓰고, rem 은 사용자 글자 크기 설정을 따라야 하는 곳에만 쓴다.
		</li>
		<li>
			<strong>12컬럼 그리드에 <code>repeat(12, minmax(0, 1fr))</code> 필수.</strong> 맨
			<code>1fr</code> 은 자식의 min-content 를 존중하므로, 긴 단어 하나가 컬럼을 밀어내고 그리드가
			넘친다.
		</li>
		<li>
			<strong>균일 행 높이는 <code>grid-auto-rows</code> + 자식 <code>height: 100%</code>.</strong>
			<code>aspect-ratio</code> 로는 폭이 다른 항목의 높이가 맞지 않는다.
		</li>
		<li>
			<strong>스케일 토큰 <code>--ny-*</code> 는 내부용.</strong> 제품은 시맨틱 토큰만 참조한다. 램프를
			직접 참조하면 모드 전환이 따라오지 않는다.
		</li>
		<li>
			<strong><code>tokens.json</code> 과 <code>css/</code> 는 생성물이다.</strong> 손으로 고치지 않는다.
			원천은 <code>src/</code> 의 SCSS 다.
		</li>
	</ol>
</section>

<section class="section" id="override">
	<h2>오버라이드 계약</h2>
	<p class="note">
		제품마다 톤이 다르다. 무엇을 바꿔도 되는지 시스템이 정해야 제품이 시스템을 깨지 않는다.
		오버라이드는 <strong>프로젝트의 테마 파일 한 곳에서</strong> 관리한다(<code>theme.css</code> 또는 SCSS 테마 모듈). 여러 파일에
		흩어지면 어떤 제품이 무엇을 바꿨는지 알 수 없게 된다.
	</p>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>구분</th><th>토큰</th><th>비고</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>허용</td>
					<td>
						<code>--accent</code> 계열 전체 + <code>--text-on-fill</code>, <code>--font</code> /
						<code>--font-mono</code>, <code>--radius</code> 계열, <code>--page-max</code> /
						<code>--measure</code> / <code>--gutter</code>
					</td>
					<td>제품 정체성</td>
				</tr>
				<tr>
					<td>주의</td>
					<td><code>--bg</code> / <code>--surface*</code> / <code>--text*</code></td>
					<td><strong>짝으로만</strong> 바꿀 것. 하나만 바꾸면 대비가 깨진다</td>
				</tr>
				<tr>
					<td>금지</td>
					<td>
						<code>--ny-*</code>(스케일 램프), <code>--space-*</code>, <code>--dur-*</code> /
						<code>--ease-*</code>
					</td>
					<td>시스템 일관성의 근거. 바꾸면 제품 간 리듬이 어긋난다</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>--accent</code> 를 밝은 색으로 덮으면 <code>--text-on-fill</code> 도 함께 덮어야 한다. 흰
		글자가 밝은 면 위에 남으면 대비가 깨진다. 덮은 뒤에는
		<a class="ny-link" href="/tokens/">대비 표</a> 의 짝들을 다시 재어 볼 것.
	</p>
	<p class="note">아래는 neyuki CSS 뒤에 로드하는 제품 theme.css의 전체 예제다. 기본·명시적 라이트·시스템 다크·명시적 다크를 모두 지정한다. :root만 덮으면 시스템의 더 구체적인 light 선택자가 우선할 수 있다. 강조색의 soft·hover·pressed·전경색을 함께 지정하고 danger 전경색은 독립적으로 유지한다. 이 페이지 자체의 테마를 바꾸지는 않는다.</p>
	<pre id="product-theme-example" class="card" style="overflow-x: auto"><code>{productTheme}</code></pre>
	<p class="note">앱이 다크여도 흰 종이를 유지하는 PDF에는 그 흰 면에 맞는 light 팔레트로 주석 대비를 검사한다. iframe의 바탕·링크·폰트는 별도 문서에 연결해야 한다. 패키징과 실제 로딩을 구분하고 WebView 자산 허용 목록에는 필요한 로컬 파일만 추가한다.</p>
</section>

<section class="section" id="typo">
	<h2>국문 타이포</h2>
	<ul class="list">
		<li><code>word-break: keep-all</code> — 어절 단위로 끊는다. 타입 스케일에 내장되어 있다.</li>
		<li>제목은 <code>text-wrap: balance</code>.</li>
		<li>긴 URL 은 리셋의 <code>overflow-wrap: break-word</code> 가 받는다.</li>
		<li>읽기 measure 는 <code>--measure</code>(540px). 장문을 가운데 정렬하지 않는다.</li>
	</ul>
</section>

<section class="section" id="dark">
	<h2>다크모드</h2>
	<p class="note">
		토큰 레벨에서만 전환한다. <strong>컴포넌트 안에서 모드 분기 금지.</strong> 컴포넌트는 시맨틱
		토큰을 소비하고 <code>[data-theme]</code> 를 상속받는다.
	</p>
	<pre class="card" style="overflow-x: auto"><code
			>{`:root { … }                                       /* 라이트가 기본 */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { … }           /* 시스템 다크 */
}
:root[data-theme="dark"]  { … }                   /* 명시 지정이 우선 */
:root[data-theme="light"] { … }`}</code
		></pre>
	<p class="note">
		<code>:not([data-theme="light"])</code> 가 있어야 미디어쿼리가 명시적 라이트 지정과 싸우지 않는다.
	</p>
</section>

<section class="section" id="interaction">
	<h2>인터랙션</h2>
	<ul class="list">
		<li>기본 전환은 <code>--dur-fast</code>(140ms).</li>
		<li>
			hover·pressed는 배경·경계·텍스트 색으로 응답하고 버튼의 위치는 유지한다.
		</li>
		<li><strong>색 반전 금지.</strong> 호버에서 전경/배경을 뒤집지 않는다.</li>
		<li>
			<code>prefers-reduced-motion</code> 필수 — 시스템이 처리하므로 토큰만 쓰면 된다. duration 토큰
			자체가 0ms 가 되고, 토큰을 쓰지 않는 코드까지 덮는 안전망이 리셋에 있다.
		</li>
		<li><strong>focus-visible 가시 상태 필수.</strong> 초점 링을 지우고 대체하지 않는 것은 없다.</li>
	</ul>
</section>

<section class="section" id="color">
	<h2>색 사용</h2>
	<ul class="list">
		<li>
			<code>--accent</code> 는 링크 · 인용선 · 활성 라벨 · 태그 · 프리미티브 상태에만.
			<strong>넓은 색면 금지.</strong>
		</li>
		<li>대문자는 <code>meta-label</code> 에만.</li>
		<li>
			<strong>상태를 색만으로 알리지 않는다.</strong> 배지에는 글자가 함께 있고, 칩의 선택 상태는
			체크 모양과 <code>aria-pressed</code>로 함께 알린다.
		</li>
	</ul>
</section>

<section class="section" id="images">
	<h2>이미지</h2>
	<ul class="list">
		<li><code>object-fit: cover</code> + <code>object-position</code> 으로 초점을 제어한다.</li>
		<li>
			첫 이미지는 <code>loading="eager"</code> <code>fetchpriority="high"</code>, 이후는
			<code>lazy</code>.
		</li>
		<li><code>width</code>/<code>height</code> 를 명시한다(레이아웃 이동 방지).</li>
		<li>콘텐츠 이미지에 빈 <code>alt</code> 금지. 장식 이미지에만 <code>alt=""</code>.</li>
	</ul>
</section>

<section class="section" id="a11y">
	<h2>접근성</h2>
	<ul class="list">
		<li>
			본문 텍스트 대비 <strong>4.5:1 이상</strong>, 큰 텍스트 · 컨트롤 경계 <strong>3:1 이상</strong>.
			라이트 · 다크 양쪽에서. 실측값은 <a class="ny-link" href="/tokens/">Tokens</a> 에 있다.
		</li>
		<li>터치 대상 44px(<code>--tap</code>).</li>
		<li>아이콘 단독 컨트롤에 접근 가능한 이름.</li>
		<li>
			비활성 상태를 보조기술에서 감추지 않는다(<code>aria-disabled</code> 또는
			<code>:disabled</code>).
		</li>
	</ul>
</section>

<section class="section" id="not">
	<h2>만들지 않는 것</h2>
	<p class="note">
		아토믹 CSS 엔진 · 프레임워크별 런타임 variants API · Figma 자동 동기화 · 런타임 테마 생성기 · 자체 토큰 DSL. 아이콘을
		직접 그리지 않는다. 도메인 의미를 가진 피처는 제품이 소유한다. 반복 사용할 기본 UI는 한 제품에서 먼저 필요해져도 시스템에 추가할 수 있다.
	</p>
</section>

<section class="section" id="native">
	<h2>네이티브 소비와 검증</h2>
	<p class="note">tokens:native로 생성한 시맨틱 색·간격·크기·타입을 플랫폼 어댑터에서 연결한다. 값의 변환과 실제 UI 적용은 별도 단계다. OS 기본 컨트롤의 형태·상태·재질·크기 설정을 보존한다.</p>
	<ul class="list">
		<li>CSS px의 수치는 논리 point/dp, 글자는 기본 point/sp에 대응한다. 물리 px 변환이 아니다. 웹의 44px을 Android 터치 영역에 그대로 강제하지 않으며 플랫폼의 최소 48dp를 보존한다.</li>
		<li>앱이 폰트 파일·OFL·등록을 담당한다. 생성 타입의 크기·굵기·자간·행간을 실제 글꼴 메트릭과 연결한다. SwiftUI lineSpacing은 전체 행 높이가 아니므로 한 줄·두 줄 실제 높이 차를 확인한다. OS 글자 확대를 제거하지 않는다.</li>
		<li>검색·주소·태그는 단일 행, 메모는 여러 줄로 구분한다. 실제 Tab·Shift+Tab·Enter와 IME 동작을 확인한다. 비밀번호는 표시뿐 아니라 플랫폼 입력 역할도 연결한다.</li>
		<li>작은 창·가로 창·OS 글자 확대·키보드가 함께 있는 상태에서 입력란, 내용 마지막 부분과 저장·닫기를 확인한다. OS 방향과 현재 가용 창 크기, CSS px·물리 px·dp, IME 접근성 창 경계와 실제 inset을 구분한다.</li>
		<li>WebView·iframe은 테마·루트 바탕·링크와 오프라인 폰트의 실제 로딩을 확인한다. 폰트·크기 변경 이후 읽기 위치와 주석 위치는 콘텐츠 엔진에서 검사한다. Android 시스템 표시줄 아이콘 대비도 앱 내부 색과 별도로 연결한다.</li>
		<li>진행 플래그뿐 아니라 실제 처리 중 프레임과 상태 문구가 갱신되는지 확인한다. 자동 배경 작업 실패가 기존 콘텐츠 접근을 막지 않게 하고 직접 요청한 작업의 오류와 구분한다.</li>
		<li>접근성 이름·disabled·전체 클릭 영역·텍스트 보존을 확인한다. 접근성 속성 검사는 실제 TalkBack·VoiceOver의 읽기와 제스처 검증을 대신하지 않는다. 검사 데이터와 소비자 설정을 격리하거나 복원한다.</li>
	</ul>
</section>
