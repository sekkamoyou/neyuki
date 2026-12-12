<script lang="ts">
	import { base } from '$app/paths'
</script>

<section class="section page-intro">
	<h1>neyuki</h1>
	<p class="lede">
		neyuki는 웹사이트와 웹 앱을 위한 디자인 시스템입니다. 사용하는 프레임워크에 관계없이
		토큰, 타입 스케일, 기본 UI를 필요한 만큼 가져다 쓸 수 있습니다.
	</p>
	<p>이름은 겨울 동안 녹지 않고 새로 쌓이는 눈을 받치는 눈층인 根雪에서 가져왔습니다. 이 문서도 배포 파일인 <code>css/index.css</code>를 사용합니다.</p>
</section>

<section class="section" id="installation">
	<h2>설치와 불러오기</h2>
	<p>다음 명령으로 GitHub에서 <code>v0.3.1</code>을 설치할 수 있습니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (코드 스크롤) -->
	<pre tabindex="0" role="region" aria-label="GitHub에서 설치하는 명령어"><code>npm install github:sekkamoyou/neyuki#v0.3.1</code></pre>
	<p>패키지를 직접 만들려면 <code>v0.3.1</code> 소스에서 <code>npm ci</code>, <code>npm run build</code>, <code>npm pack</code>을 차례로 실행합니다. 사용할 프로젝트에서 생성된 tarball을 설치합니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (코드 스크롤) -->
	<pre tabindex="0" role="region" aria-label="로컬 tarball 설치 명령어"><code>npm install /path/to/neyuki/neyuki-0.3.1.tgz</code></pre>
	<p>개발 중에는 <code>npm install /path/to/neyuki</code>로 로컬 저장소를 연결할 수 있습니다.</p>

	<h3>CSS</h3>
	<p>HTML에서는 배포 파일을 <code>&lt;link&gt;</code>로 연결합니다. CSS import를 지원하는 프로젝트에서는 다음과 같이 불러옵니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (코드 스크롤) -->
	<pre tabindex="0" role="region" aria-label="배포 CSS 불러오기 코드"><code>import 'neyuki/css/index.css'</code></pre>
	<p>프로젝트의 리셋을 유지하려면 <code>index.css</code> 대신 <code>tokens.css</code>, <code>type.css</code>, <code>primitives.css</code>를 순서대로 불러옵니다.</p>
	<p><a class="ny-link" href="{base}/smoke/">Smoke</a>에서 프레임워크 없이 구성한 HTML 예제를 확인할 수 있습니다.</p>

	<h3>Sass</h3>
	<p>CSS와 함께 타입·초점·미디어쿼리 믹스인을 사용할 수 있습니다. Dart Sass CLI에서는 <code>--pkg-importer=node</code>를 지정합니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (코드 스크롤) -->
	<pre tabindex="0" role="region" aria-label="Sass 패키지 불러오기 코드"><code>@use 'pkg:neyuki' as ny;</code></pre>

	<h3>폰트</h3>
	<p>Pretendard JP를 사용하려면 <code>npm install pretendard-jp</code>로 설치하고 CSS를 불러옵니다. 불러오지 않으면 시스템 서체로 표시합니다.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (코드 스크롤) -->
	<pre tabindex="0" role="region" aria-label="Pretendard JP CSS 불러오기 코드"><code>import 'pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.css'</code></pre>
</section>

<section class="section">
	<h2>시스템과 프로젝트 구성</h2>
	<div class="doc-grid">
		<div>
			<h3>시스템</h3>
			<p>토큰, 리셋, 타입 스케일, 기본 UI를 제공합니다. <a class="ny-link" href="{base}/primitives/">Primitives</a>와 <a class="ny-link" href="{base}/patterns/">Patterns</a>에서 사용 예를 확인할 수 있습니다.</p>
		</div>
		<div>
			<h3>프로젝트 테마</h3>
			<p>프로젝트에서 변경할 수 있는 토큰은 테마 파일 한 곳에서 관리합니다. 디자인 파일을 재사용하는 방법은 <a class="ny-link" href="{base}/figma/">Figma</a>에 정리했습니다.</p>
		</div>
		<div>
			<h3>프로젝트 UI</h3>
			<p>상품 카드, 활동 목록, 상세 패널처럼 제품에 필요한 UI를 구성합니다. 이벤트 처리, 상태 관리, 초점 이동도 프로젝트에서 구현합니다.</p>
		</div>
	</div>
</section>

<section class="section">
	<h2>적용 전 확인할 규칙</h2>
	<ol class="list">
		<li>
			<strong>루트 글자 크기는 브라우저 기본값으로 유지합니다.</strong> 기본 설정에서 1rem은 16px입니다.
			루트 크기를 62.5%로 낮추면 외부 컴포넌트의 글자와 치수도 함께 작아질 수 있습니다.
		</li>
		<li>
			12열 그리드에는 <code>repeat(12, minmax(0, 1fr))</code>를 사용합니다.
			열 너비를 <code>1fr</code>로만 지정하면 긴 콘텐츠가 열을 밀어 그리드가 넘칠 수 있습니다.
		</li>
		<li>
			행 높이를 맞추려면 그리드에 <code>grid-auto-rows: 1fr</code>를, 자식에 <code>height: 100%</code>를 지정합니다.
			항목마다 너비가 다르면 <code>aspect-ratio</code>로 계산한 높이도 달라집니다.
		</li>
		<li>
			프로젝트에서는 시맨틱 토큰을 참조합니다. 스케일 토큰 <code>--ny-*</code>는 시스템 내부에서 사용합니다.
		</li>
	</ol>
	<p>전체 사용 규칙은 <a class="ny-link" href="{base}/conventions/">Conventions</a>에서 확인할 수 있습니다.</p>
</section>

<section class="section">
	<h2>소스와 배포 파일</h2>
	<div class="doc-grid">
		<div>
			<h3><code>src/</code></h3>
			<p>토큰과 컴포넌트 스타일을 작성하는 원본 디렉터리입니다. SCSS 맵에서 색상 램프와 타입 스케일을 생성합니다.</p>
		</div>
		<div>
			<h3><code>css/</code></h3>
			<p>Sass 없이 사용할 수 있는 배포 파일입니다. <code>tokens</code>, <code>reset</code>, <code>type</code>, <code>primitives</code> 중 필요한 단위를 불러올 수 있습니다.</p>
		</div>
		<div>
			<h3><code>tokens.json</code></h3>
			<p>배포 CSS에서 생성하는 토큰 JSON입니다. Figma 연동에 사용하며 빌드로 갱신합니다.</p>
		</div>
	</div>
	<p class="note">배포 CSS, 토큰 JSON, <code>neyuki.fig</code>를 복사해 사용하거나 다시 배포할 때는 출처 태그와 커밋 해시를 기록하고 <code>LICENSE</code>와 <code>THIRD_PARTY_NOTICES.md</code>를 함께 보관해 주세요.</p>
</section>
