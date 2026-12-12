<script lang="ts">
	import PageToc from '$lib/PageToc.svelte'
	import { base } from '$app/paths'
	import productTheme from '$lib/product-theme.css?raw'

	const sections = [
		['hazards', '기본 설정'],
		['override', '토큰 재정의'],
		['typo', '한국어 타이포그래피'],
		['dark', '다크 모드'],
		['interaction', '인터랙션'],
		['color', '색 사용'],
		['images', '이미지'],
		['a11y', '접근성'],
		['not', '제공 범위'],
		['native', '네이티브 앱'],
	] as const
</script>

<section class="section page-intro">
	<h1>Conventions</h1>
	<p class="lede">
		neyuki를 프로젝트에 적용하는 규약입니다. 토큰을 변경하거나 직접 화면을 구성할 때 참고해 주세요.
	</p>
	<PageToc {sections} />
</section>

<section class="section" id="hazards">
	<h2>기본 설정</h2>
	<ol class="list">
		<li>
			<strong>루트 글자 크기는 브라우저 기본값으로 유지합니다.</strong> 기본 설정에서 1rem은 16px입니다.
			<code>html &#123; font-size: 62.5% &#125;</code>처럼 루트 크기를 낮추면 외부 컴포넌트의 치수도 함께 작아질 수 있습니다.
			일반 치수는 px로 지정하고, 사용자 글자 크기 설정을 따라야 하는 곳에 rem을 사용합니다.
		</li>
		<li>
			<strong>12열 그리드에는 <code>repeat(12, minmax(0, 1fr))</code>를 사용합니다.</strong>
			<code>1fr</code>로만 지정하면 콘텐츠의 최소 너비(<code>min-content</code>) 때문에 긴 단어가 열을 밀어낼 수 있습니다.
		</li>
		<li>
			<strong>행 높이를 맞추려면 <code>grid-auto-rows: 1fr</code>과 자식의 <code>height: 100%</code>를 사용합니다.</strong>
			항목 너비가 서로 다르면 <code>aspect-ratio</code>로 계산한 높이도 달라집니다.
		</li>
		<li>
			<strong>제품 UI에서는 시맨틱 토큰을 참조합니다.</strong> 내부 스케일 토큰 <code>--ny-*</code>를 직접 참조하면
			라이트·다크 테마를 전환해도 같은 색이 표시됩니다.
		</li>
		<li>
			<strong><code>tokens.json</code>과 <code>css/</code>는 빌드로 갱신합니다.</strong>
			변경이 필요하면 <code>src/</code>의 SCSS를 수정해 주세요.
		</li>
	</ol>
</section>

<section class="section" id="override">
	<h2>프로젝트에서 변경할 수 있는 토큰</h2>
	<p>
		제품에 맞게 토큰을 변경할 때는 아래 범위를 따릅니다. 변경한 값을 한 곳에서 확인할 수 있도록
		프로젝트의 <code>theme.css</code> 또는 SCSS 테마 모듈에서 관리해 주세요.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (표 스크롤) -->
	<div class="ny-table-scroll" role="region" aria-label="프로젝트에서 변경할 수 있는 토큰" tabindex="0">
		<table class="ny-table">
			<thead>
				<tr><th class="keep-together" scope="col">구분</th><th scope="col">토큰</th><th scope="col">비고</th></tr>
			</thead>
			<tbody>
				<tr>
					<th class="keep-together" scope="row">허용</th>
					<td>
						<code>--accent</code> 계열 전체 + <code>--text-on-fill</code>, <code>--font</code> /
						<code>--font-mono</code>, <code>--radius</code> 계열, <code>--page-max</code> /
						<code>--measure</code> / <code>--gutter</code>
					</td>
					<td>브랜드 색상, 서체, 모서리, 페이지 너비에 사용합니다.</td>
				</tr>
				<tr>
					<th class="keep-together" scope="row">주의</th>
					<td><code>--bg</code> / <code>--surface*</code> / <code>--text*</code></td>
					<td>배경색과 그 위의 글자색을 함께 바꿔 대비를 유지합니다.</td>
				</tr>
				<tr>
					<th class="keep-together" scope="row">금지</th>
					<td>
						<code>--ny-*</code>(스케일 램프), <code>--space-*</code>, <code>--dur-*</code> /
						<code>--ease-*</code>
					</td>
					<td>제품 간 간격과 전환 속도를 일정하게 유지하는 공통 값입니다.</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p>
		<code>--accent</code>를 밝은 색으로 바꿀 때는 <code>--text-on-fill</code>도 함께 조정합니다.
		밝은 배경 위의 흰 글자는 읽기 어려울 수 있으므로, 변경 후 <a class="ny-link" href="{base}/tokens/">대비 표</a>에 있는 색 조합을 다시 측정해 주세요.
	</p>
	<h3>프로젝트 테마 적용</h3>
	<p>프로젝트의 <code>theme.css</code>를 neyuki CSS 뒤에 불러옵니다. <code>:root</code>에만 값을 지정하면 neyuki의 라이트 모드 선택자가 우선할 수 있습니다. 아래 예제에서는 기본값과 시스템 다크 모드, 사용자가 직접 선택한 라이트·다크 모드에 각각 값을 지정합니다.</p>
	<p>강조색을 변경할 때는 옅은 배경색과 호버·누름 상태의 색, 전경색도 함께 지정합니다. 위험 상태의 전경색은 별도로 유지합니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
	<pre id="product-theme-example" tabindex="0" role="region" aria-label="프로젝트 테마 재정의 CSS"><code>{productTheme}</code></pre>
	<h3>문서를 다른 화면에 표시할 때</h3>
	<ul class="list">
		<li>PDF 배경이 다크 모드에서도 흰색이면 라이트 팔레트로 주석 대비를 확인합니다.</li>
		<li>iframe에는 바탕색, 링크 스타일, 폰트를 별도로 지정합니다.</li>
		<li>WebView에서는 필요한 로컬 파일만 허용합니다. 파일이 패키지에 포함됐는지, 화면에서 실제로 불러오는지 확인해 주세요.</li>
	</ul>
</section>

<section class="section" id="typo">
	<h2>한국어 타이포그래피</h2>
	<ul class="list">
		<li>타입 스케일은 <code>word-break: keep-all</code>을 사용해 한국어를 어절 단위로 줄바꿈합니다.</li>
		<li>제목은 <code>text-wrap: balance</code>로 여러 줄의 길이를 고르게 맞춥니다.</li>
		<li>긴 URL이 영역을 넘지 않도록 리셋에 <code>overflow-wrap: break-word</code>를 적용합니다.</li>
		<li>긴 글에는 읽기 폭 <code>--measure</code>(540px)를 적용하고 왼쪽에 정렬합니다. 표와 코드 예제를 설명하는 문단은 해당 콘텐츠의 너비에 맞춥니다.</li>
	</ul>
</section>

<section class="section" id="dark">
	<h2>다크 모드</h2>
	<p>
		테마는 토큰에서 전환합니다. 컴포넌트에는 공통 스타일을 작성하고,
		<code>[data-theme]</code>이 적용된 상위 요소에서 시맨틱 토큰을 상속받습니다.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (키보드로 코드를 가로 스크롤할 수 있게 합니다.) -->
	<pre tabindex="0" role="region" aria-label="다크 모드와 명시적 테마의 CSS 선택자"><code
			>{`:root { … }                                       /* 라이트가 기본 */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { … }           /* 시스템 다크 */
}
:root[data-theme="dark"]  { … }                   /* 명시 지정이 우선 */
:root[data-theme="light"] { … }`}</code
		></pre>
	<p>
		시스템 다크 모드의 선택자에 <code>:not([data-theme="light"])</code>를 추가하면 사용자가 직접 선택한 라이트 모드를 유지할 수 있습니다.
	</p>
</section>

<section class="section" id="interaction">
	<h2>인터랙션</h2>
	<ul class="list">
		<li>기본 전환에는 <code>--dur-fast</code>(140ms)를 사용합니다.</li>
		<li>
			포인터를 올리거나 버튼을 누르면 배경, 경계, 글자색으로 반응을 표시합니다. 버튼 위치는 유지하고 포인터를 올렸을 때 전경색과 배경색을 뒤집지 않습니다.
		</li>
		<li>
			모션에는 지속 시간 토큰을 사용합니다. 사용자가 동작 줄이기를 설정하면
			<code>prefers-reduced-motion</code>에 따라 지속 시간 토큰이 0ms로 바뀌며, 리셋도 토큰 사용 여부와 관계없이 전환 시간을 줄입니다.
		</li>
		<li>키보드로 이동하는 위치를 알 수 있도록 <code>:focus-visible</code>의 초점 표시를 유지합니다. 링을 제거할 때는 대체 표시를 제공해 주세요.</li>
	</ul>
</section>

<section class="section" id="color">
	<h2>색 사용</h2>
	<ul class="list">
		<li>
			<code>--accent</code>는 링크, 인용선, 활성 라벨, 태그와 기본 요소의 상태에 사용합니다. 넓은 배경에는 표면 토큰을 사용해 주세요.
		</li>
		<li>영문 대문자 스타일은 <code>meta-label</code>에만 사용합니다.</li>
		<li>
			색을 구분하기 어려운 사용자도 상태를 알 수 있도록 배지에는 상태 이름을 표시합니다. 토글 버튼 칩의 선택 상태는
			<code>aria-pressed="true"</code>, 링크 칩의 현재 위치는 <code>aria-current="page"</code>로 알립니다. 두 경우 모두 체크 표시와 선택 스타일을 적용합니다.
		</li>
	</ul>
</section>

<section class="section" id="images">
	<h2>이미지</h2>
	<ul class="list">
		<li><code>object-fit: cover</code>로 영역을 채우고, <code>object-position</code>으로 이미지에서 보여 줄 위치를 정합니다.</li>
		<li>
			첫 이미지에는 <code>loading="eager"</code>와 <code>fetchpriority="high"</code>를 지정합니다. 이후 이미지는 <code>loading="lazy"</code>로 불러옵니다.
		</li>
		<li>이미지를 불러오는 동안 배치가 바뀌지 않도록 <code>width</code>와 <code>height</code>를 지정합니다.</li>
		<li>정보를 전달하는 이미지에는 대체 텍스트를 작성합니다. 장식 이미지에만 <code>alt=""</code>를 사용합니다.</li>
	</ul>
</section>

<section class="section" id="a11y">
	<h2>접근성</h2>
	<ul class="list">
		<li>
			라이트와 다크 테마에서 본문 텍스트는 <strong>4.5:1 이상</strong>, 큰 텍스트와 컨트롤 경계는 <strong>3:1 이상</strong>의 대비를 유지합니다.
			실측값은 <a class="ny-link" href="{base}/tokens/">Tokens</a>에서 확인할 수 있습니다.
		</li>
		<li>터치 영역은 최소 44px(<code>--tap</code>)을 확보합니다.</li>
		<li>아이콘만 있는 컨트롤에는 접근 가능한 이름을 지정합니다.</li>
		<li>
			비활성 상태는 <code>disabled</code> 또는 <code>aria-disabled</code>로 보조 기술에 알립니다.
		</li>
	</ul>
</section>

<section class="section" id="not">
	<h2>제공 범위</h2>
	<p>neyuki는 토큰과 공통 UI 스타일을 제공합니다. 한 제품에서 먼저 필요해진 기본 UI도 여러 곳에서 재사용할 수 있으면 시스템에 추가할 수 있습니다.</p>
	<p>아이콘은 Lucide에서 가져오고, 제품별 기능은 각 프로젝트에서 구현합니다.</p>
	<p>아토믹 CSS 엔진, 프레임워크별 런타임 variants API, Figma 자동 동기화, 런타임 테마 생성기와 자체 토큰 DSL은 제공하지 않습니다.</p>
</section>

<section class="section" id="native">
	<h2>네이티브 앱에 적용하기</h2>
	<p><code>tokens:native</code>로 생성한 시맨틱 색상, 간격, 크기, 타입을 플랫폼 어댑터에서 연결합니다. 토큰 값을 변환한 뒤 실제 UI에 적용할 때는 OS 기본 컨트롤의 형태, 상태, 재질, 크기 설정을 유지합니다.</p>
	<ul class="list">
		<li>CSS px에 적힌 숫자는 논리 단위인 point나 dp에 대응하며, 글자 크기에는 point나 sp를 사용합니다. Android에서는 플랫폼 최소 터치 영역인 48dp를 유지합니다.</li>
		<li>앱에서 폰트 파일과 OFL 라이선스를 관리하고 폰트를 등록합니다. 크기, 굵기, 자간, 행간은 실제 글꼴 메트릭에 맞춰 적용합니다. SwiftUI의 <code>lineSpacing</code>은 줄 사이 간격이므로, 한 줄과 두 줄의 실제 높이를 비교하고 OS 글자 확대가 적용되는지 확인해 주세요.</li>
		<li>검색어, 주소, 태그는 한 줄 입력으로, 메모는 여러 줄 입력으로 구성합니다. 실제 키보드에서 Tab·Shift+Tab·Enter와 IME 동작을 확인하고, 비밀번호에는 플랫폼의 비밀번호 입력 역할도 지정합니다.</li>
		<li>작거나 가로로 긴 창에서 글자 확대와 화면 키보드를 함께 사용해도 입력란, 본문 끝, 저장·닫기 버튼에 접근할 수 있는지 확인합니다. 기기 방향과 실제 창 크기, CSS px와 물리 px 및 dp, IME 접근성 창 경계와 실제 여백(inset)을 구분해 측정합니다.</li>
		<li>WebView와 iframe에서 테마, 루트 배경색, 링크 스타일을 확인하고 폰트를 오프라인에서도 불러오는지 확인합니다. 서체나 크기를 바꾼 뒤 읽기 위치와 주석 위치는 콘텐츠 엔진에서 검사합니다. Android 시스템 표시줄 아이콘 대비는 앱 내부 색상과 별도로 설정합니다.</li>
		<li>작업이 진행되는 동안 화면과 상태 문구가 실제로 갱신되는지 확인합니다. 백그라운드 작업이 실패해도 기존 콘텐츠에 접근할 수 있게 하고, 사용자가 직접 요청한 작업의 오류와 구분해 안내합니다.</li>
		<li>접근 가능한 이름, 비활성 상태, 전체 클릭 영역, 입력값 보존을 확인합니다. 접근성 속성과 함께 실제 TalkBack·VoiceOver의 읽기와 제스처도 검사해 주세요. 검사 데이터는 사용자 설정과 분리하거나 검사 후 복원합니다.</li>
	</ul>
</section>
