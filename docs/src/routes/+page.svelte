<section class="section">
	<p class="eyebrow">Overview</p>
	<h1>neyuki</h1>
	<p class="lede">
		根雪 — 겨울 동안 녹지 않고 남아 그 위에 쌓이는 눈을 받치는 바닥층. 여러 프로젝트가 하나의 디자인
		언어를 공유하기 위한 디자인 시스템이다. 토큰만 나누는 것이 아니라 시각 언어의 공통 층 전부를
		시스템이 소유한다.
	</p>
	<p class="note">
		이 문서 사이트는 시스템 자신의 토큰·타입·프리미티브로 만들어져 있다. 시스템 층은
		<code>css/index.css</code> 로 들어온다.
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
			<h3>제품 테마</h3>
			<p class="note">
				각 제품의 <code>theme.css</code> 한 파일. 오버라이드 허용 토큰만 덮는다.
			</p>
		</div>
		<div class="card">
			<h3>제품 컴포넌트</h3>
			<p class="note">도메인을 인코딩하는 것 전부. 장비 카드, 작업 항목, 연결 패널.</p>
		</div>
	</div>
</section>

<section class="section">
	<h2>소비자</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>제품</th><th>스택</th><th>소비 경로</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>웹 앱 (SCSS)</td>
					<td>SvelteKit</td>
					<td><code>neyuki/src</code> — SCSS, 믹스인까지</td>
				</tr>
				<tr>
					<td>SvelteKit (SCSS)</td>
					<td>SvelteKit</td>
					<td><code>neyuki/src</code> — SCSS, 믹스인까지</td>
				</tr>
				<tr>
					<td>일반 웹 (CSS)</td>
					<td>React + Vite, 순수 CSS</td>
					<td><code>neyuki/css/*.css</code></td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		CSS 전용 경로만으로 시스템 전체를 쓸 수 있어야 한다 —
		이것이 파일 분할 방식을 결정한다. <a class="ny-link" href="/smoke/">Smoke</a> 가 그 증거다.
	</p>
</section>

<section class="section">
	<h2>저작과 배포</h2>
	<p class="note">
		SCSS 로 저작하고 CSS 로 배포한다. 램프·타입 스케일을 손으로 쓴 CSS 로 유지하는 것은 불가능하고,
		소비 프로젝트는 SCSS 없이도 사용할 수 있다.
	</p>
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
