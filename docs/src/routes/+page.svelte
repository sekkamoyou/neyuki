<script lang="ts">
	import { base } from '$app/paths'
</script>

<section class="section">
	<p class="eyebrow">Overview</p>
	<h1>neyuki</h1>
	<p class="lede">
		neyuki는 웹사이트와 웹 앱을 위한 디자인 시스템입니다. 사용하는 프레임워크에 관계없이
		토큰, 타입 스케일, 기본 UI를 필요한 만큼 가져다 쓸 수 있습니다. 이름은 겨울 동안 녹지 않고 남아
		새로 쌓이는 눈을 받치는 눈층인 根雪에서 가져왔습니다.
	</p>
	<p class="note">
		이 문서 사이트도 <code>css/index.css</code>를 불러와 neyuki의 토큰과 컴포넌트를 사용합니다.
	</p>
</section>

<section class="section">
	<h2>시스템과 프로젝트 구성</h2>
	<p class="note"><a class="ny-link" href="{base}/primitives/">Primitives</a>에서 입력·선택·피드백 요소를 살펴볼 수 있습니다. 폼이나 필터를 조합하는 방법은 <a class="ny-link" href="{base}/patterns/">Patterns</a>에, 디자인 파일을 재사용하는 방법은 <a class="ny-link" href="{base}/figma/">Figma</a>에 정리했습니다.</p>
	<div class="grid">
		<div class="card">
			<h3>시스템</h3>
			<p class="note">neyuki는 토큰, 리셋, 타입 스케일, 기본 UI를 제공합니다. 화면을 조합할 때 참고할 패턴과 사용 규칙도 포함합니다.</p>
		</div>
		<div class="card">
			<h3>프로젝트 테마</h3>
			<p class="note">
				프로젝트에서 변경할 수 있는 토큰은 테마 파일 한 곳에서 관리합니다.
			</p>
		</div>
		<div class="card">
			<h3>프로젝트 UI</h3>
			<p class="note">상품 카드, 활동 목록, 상세 패널처럼 제품에 필요한 UI와 동작은 프로젝트에서 구현합니다.</p>
		</div>
	</div>
</section>

<section class="section">
	<h2>사용 방법</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>환경</th><th>소비 경로</th><th>용도</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>일반 HTML</td>
					<td>배포 CSS + <code>&lt;link&gt;</code></td>
					<td>빌드 도구 없이 사용</td>
				</tr>
				<tr>
					<td>CSS import를 지원하는 웹 프로젝트</td>
					<td><code>neyuki/css/index.css</code> 또는 개별 CSS</td>
					<td>프레임워크와 무관한 클래스·토큰</td>
				</tr>
				<tr>
					<td>Sass 프로젝트</td>
					<td><code>pkg:neyuki</code></td>
					<td>CSS와 타입·초점·미디어쿼리 믹스인</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		전체 구성이 필요하면 <code>index.css</code>를 불러옵니다. 프로젝트의 리셋을 유지하려면
		<code>tokens.css</code>, <code>type.css</code>, <code>primitives.css</code>를 순서대로 불러와 주세요.
		<a class="ny-link" href="{base}/smoke/">Smoke</a>에서 프레임워크 없이 구성한 HTML 예제를 확인할 수 있습니다.
	</p>
	<pre class="card" style="overflow-x: auto"><code>import 'neyuki/css/index.css'</code></pre>
	<pre class="card" style="overflow-x: auto"><code>@use 'pkg:neyuki' as ny;</code></pre>
	<p class="note">Dart Sass CLI에서는 <code>--pkg-importer=node</code>를 지정해 주세요.</p>
	<p class="note">폰트는 각 프로젝트에서 불러옵니다. 이벤트 처리, 상태 관리, 초점 이동도 프로젝트에서 구현합니다.</p>
</section>

<section class="section">
	<h2>소스와 배포 파일</h2>
	<p class="note">
		SCSS 맵에서 색상 램프와 타입 스케일을 생성합니다. 빌드한 CSS는 Sass 없이도 사용할 수 있습니다.
	</p>
	<p class="note">neyuki에서 <code>npm run build</code>와 <code>npm pack</code>을 차례로 실행한 뒤, 생성된 <code>.tgz</code> 파일을 프로젝트에 설치합니다. 개발 중에는 <code>npm install /path/to/neyuki</code>로 로컬 경로를 연결할 수 있습니다.</p>
	<p class="note">CSS 파일을 복사해 사용할 때는 <code>LICENSE</code>, <code>THIRD_PARTY_NOTICES.md</code>, 원본 버전을 함께 보관해 주세요.</p>
	<div class="grid">
		<div class="card">
			<h3><code>src/</code></h3>
			<p class="note">토큰과 컴포넌트 스타일을 작성하는 원본 디렉터리입니다.</p>
		</div>
		<div class="card">
			<h3><code>css/</code></h3>
			<p class="note">
				빌드된 CSS 배포 파일입니다. <code>tokens</code>, <code>reset</code>, <code>type</code>,
				<code>primitives</code> 중 필요한 단위만 불러올 수 있습니다.
			</p>
		</div>
		<div class="card">
			<h3><code>tokens.json</code></h3>
			<p class="note">
				<code>css/</code>에서 자동으로 생성되는 토큰 JSON입니다. Figma 연동에 사용하며 빌드로 갱신합니다.
			</p>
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
	<p class="note">전체 사용 규칙은 <a class="ny-link" href="{base}/conventions/">Conventions</a>에서 확인할 수 있습니다.</p>
</section>
