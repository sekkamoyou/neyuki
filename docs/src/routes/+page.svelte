<section class="section">
	<p class="eyebrow">Overview</p>
	<h1>neyuki</h1>
	<p class="lede">
		根雪 — 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층.
		프로젝트와 프레임워크에 독립적인 웹 디자인 시스템이다. 웹사이트·웹 앱에서 토큰, 타입 스케일,
		기본 UI와 사용 규칙을 전체 또는 필요한 부분만 재사용한다.
	</p>
	<p class="note">
		이 문서 사이트는 시스템 자신의 토큰·타입·프리미티브로 만들어져 있다. 시스템 층은
		<code>css/index.css</code> 로 들어온다. 특정 프로젝트나 소비처 수를 사용 조건으로 두지 않는다.
	</p>
</section>

<section class="section">
	<h2>3계층</h2>
	<p class="note"><a class="ny-link" href="/primitives/">Primitives</a>에서 입력·선택·피드백 요소를, <a class="ny-link" href="/patterns/">Patterns</a>에서 폼·필터·삭제 확인의 실제 동작을 확인한다. 디자인 파일의 재사용 구조는 <a class="ny-link" href="/figma/">Figma</a>에 정리했다.</p>
	<div class="grid">
		<div class="card">
			<h3>시스템</h3>
			<p class="note">neyuki 가 소유한다. 토큰, 리셋, 타입 스케일, 기본 UI, 화면 패턴과 사용 규칙.</p>
		</div>
		<div class="card">
			<h3>프로젝트 테마</h3>
			<p class="note">
				프로젝트의 테마 파일 한 곳에서 오버라이드 허용 토큰을 관리한다.
			</p>
		</div>
		<div class="card">
			<h3>프로젝트 UI</h3>
			<p class="note">도메인을 인코딩하는 것 전부. 장비 카드, 작업 항목, 연결 패널.</p>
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
					<td><code>neyuki/src/index</code></td>
					<td>CSS와 타입·초점·미디어쿼리 믹스인</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		전체 구성은 <code>index.css</code>로, 일부 구성은 개별 CSS로 사용한다. 프로젝트의 리셋을 유지하려면
		<code>tokens.css</code>·<code>type.css</code>·<code>primitives.css</code>만 순서대로 로드한다.
		<a class="ny-link" href="/smoke/">Smoke</a>에서 프레임워크 없는 HTML 예제를 확인한다.
	</p>
	<pre class="card" style="overflow-x: auto"><code>import 'neyuki/css/index.css'</code></pre>
	<pre class="card" style="overflow-x: auto"><code>@use 'neyuki/src/index' as ny;</code></pre>
	<p class="note">폰트 로드와 CSS 외의 이벤트·상태·초점 동작은 소비 프로젝트가 구현한다.</p>
</section>

<section class="section">
	<h2>저작과 배포</h2>
	<p class="note">
		SCSS로 저작하고 CSS로 배포한다. 램프·타입 스케일은 맵에서 생성하고,
		소비 프로젝트는 Sass 없이도 배포 CSS를 사용할 수 있다.
	</p>
	<p class="note">neyuki에서 <code>npm run build</code>와 <code>npm pack</code>을 실행하고 소비 프로젝트에서 생성된 <code>.tgz</code> 파일을 설치한다. 개발 중에는 <code>npm install /path/to/neyuki</code>로 로컬 경로 의존을 사용할 수 있다. CSS를 복사해 사용할 때는 MIT 라이선스와 원본 버전을 함께 보관한다.</p>
	<div class="grid">
		<div class="card">
			<h3><code>src/</code></h3>
			<p class="note">저작. 단일 원천.</p>
		</div>
		<div class="card">
			<h3><code>css/</code></h3>
			<p class="note">
				배포 산출물. 커밋한다. <code>tokens</code> / <code>reset</code> / <code>type</code> /
				<code>primitives</code> — 소비자가 개별로 고를 수 있는 단위.
			</p>
		</div>
		<div class="card">
			<h3><code>tokens.json</code></h3>
			<p class="note">
				생성물. <code>css/</code> 를 읽어 만든다. Figma 연동용. 손으로 고치지 않는다.
			</p>
		</div>
	</div>
</section>


<section class="section">
	<h2>먼저 알아야 할 것</h2>
	<ol class="list">
		<li>
			<strong><code>html &#123; font-size: 62.5% &#125;</code> 를 쓰지 않는다.</strong> 1rem = 16px
			브라우저 기본값. 이 선언이 과거 사고의 원인이었다.
		</li>
		<li>
			12컬럼 그리드에 <code>repeat(12, minmax(0, 1fr))</code> 필수. 맨 <code>1fr</code> 은 자식의
			min-content 를 존중해 그리드를 넘치게 한다.
		</li>
		<li>
			균일 행 높이는 <code>grid-auto-rows</code> + 자식 <code>height: 100%</code>.
			<code>aspect-ratio</code> 로는 폭이 다른 항목의 높이가 맞지 않는다.
		</li>
		<li>
			스케일 토큰 <code>--ny-*</code> 는 내부용. 제품은 시맨틱만 참조한다.
		</li>
	</ol>
	<p class="note">전문은 <a class="ny-link" href="/conventions/">Conventions</a>.</p>
</section>
