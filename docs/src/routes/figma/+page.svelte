<section class="section">
	<p class="eyebrow">Figma</p>
	<h1>디자인 파일과 토큰</h1>
	<p class="lede">
		<code>neyuki.fig</code>에서 토큰·재사용 컴포넌트·화면 패턴을 함께 확인한다.
		별도 Figma 파일로 토큰을 가져올 때는 빌드가 생성한 <code>tokens.dtcg.json</code>을 사용한다.
	</p>
	<p class="note">
		<code>tokens.json</code> 은 <strong>생성물이다. 손으로 고치지 말 것.</strong> 원천은
		<code>src/</code> 의 SCSS 이고, 스크립트는 SCSS 를 따로 파싱하지 않고
		<code>css/</code> 산출물을 읽는다 — 그래야 원천이 두 개가 되지 않는다.
	</p>
</section>

<section class="section">
	<h2>OpenPencil 라이브러리</h2>
	<p class="note"><code>neyuki.fig</code>의 <strong>neyuki</strong> 페이지는 토큰 표본, <strong>Components</strong>는 26개 컴포넌트 세트와 333개 변형, <strong>Patterns</strong>는 라이트·다크 인스턴스 패턴·배치·확장 도판과 360px 모바일 폼이다. <strong>Materials</strong>는 재질 적용 전/후와 투명도·흐림 분해 표본이다.</p>
	<p class="note">컴포넌트의 Tone·Size·State 등을 선택하고 Label·Value·Description을 편집한다. 실제 화면은 다른 프레임에 인스턴스로 구성한다. Semantic 모드는 상위 프레임에서 지정해 상속한다. 아이콘은 Lucide 원본이다.</p>
	<p class="note">표본을 다시 만들려면 앱의 미저장 변경을 먼저 저장하고 <code>npm run fig:specimen -- --offline</code>을 실행한다. 사용자 인스턴스의 원본과 속성 ID를 유지하면서 기존 라이브러리를 갱신한다. CSS 값의 원천은 SCSS이며, 캔버스 모양 편집이 CSS로 자동 반영되지는 않는다.</p>
	<p class="note">실제 키보드·비동기·초점 동작은 <a class="ny-link" href="/patterns/">Patterns</a>과 <a class="ny-link" href="/navigation/">Navigation</a>에서 확인한다.</p>
</section>

<section class="section">
	<h2>구조</h2>
	<p class="note">
		기존 tokens.json 문자열 계약은 유지하고, 외부 교환은 DTCG 2025.10의 tokens.dtcg.json을 사용한다. 최상위 키가 컬렉션에, <code>semantic</code> 아래의
		<code>light</code>/<code>dark</code> 가 모드에 대응한다.
	</p>
	<pre class="card" style="overflow-x: auto"><code
			>{`tokens.json
├── semantic     ← light · dark 두 모드. 제품이 쓰는 것
├── scale        ← 램프. 내부용 별도 컬렉션
├── space  radius  size  duration  easing  font  layout
└── typography   ← 텍스트 스타일`}</code
		></pre>
</section>

<section class="section">
	<h2>절차</h2>
	<ol class="list">
		<li><code>npm run build</code> 로 <code>tokens.json</code> 을 새로 만든다.</li>
		<li>Figma 에서 DTCG 를 읽는 변수 임포트 플러그인을 연다.</li>
		<li>
			컬렉션 <strong>Semantic</strong> — <code>semantic</code> 을 임포트하고 모드를
			<code>light</code>/<code>dark</code> 두 개로 만든다. 제품 파일이 참조하는 것은 이 컬렉션뿐이다.
		</li>
		<li>
			컬렉션 <strong>Scale</strong> — <code>scale</code> 을 단일 모드로 임포트한다. 라이브러리에서
			숨긴다(내부용).
		</li>
		<li>
			컬렉션 <strong>Metrics</strong> — <code>space</code> <code>radius</code> <code>size</code>
			<code>layout</code> 을 단일 모드로 임포트한다.
		</li>
		<li>
			<code>typography</code> 는 변수가 아니라 <strong>텍스트 스타일</strong>로 만든다. 이름은
			<code>ny/article-body</code> 형태를 권한다.
		</li>
		<li>
			<code>duration</code> · <code>easing</code> 은 대응하는 Figma 변수 타입이 없다. 프로토타이핑
			값으로 손으로 넣거나 참고용으로만 둔다.
		</li>
	</ol>
</section>

<section class="section">
	<h2>이름 매핑</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>CSS</th><th>tokens.json</th><th>Figma 권장 이름</th></tr>
			</thead>
			<tbody>
				<tr>
					<td><code>--bg</code></td>
					<td><code>semantic.light.bg</code> · <code>semantic.dark.bg</code></td>
					<td><code>Semantic/bg</code></td>
				</tr>
				<tr>
					<td><code>--ny-slate-600</code></td>
					<td><code>scale.slate.600</code></td>
					<td><code>Scale/slate/600</code></td>
				</tr>
				<tr>
					<td><code>--space-4</code></td>
					<td><code>space.4</code></td>
					<td><code>Metrics/space/4</code></td>
				</tr>
				<tr>
					<td><code>--space-0-5</code></td>
					<td><code>space.0-5</code></td>
					<td><code>Metrics/space/0-5</code></td>
				</tr>
				<tr>
					<td><code>--radius-sm</code></td>
					<td><code>radius.sm</code></td>
					<td><code>Metrics/radius/sm</code></td>
				</tr>
				<tr>
					<td><code>--tap</code></td>
					<td><code>size.tap</code></td>
					<td><code>Metrics/size/tap</code></td>
				</tr>
				<tr>
					<td><code>--icon-size</code></td>
					<td><code>size.icon</code></td>
					<td><code>Metrics/size/icon</code></td>
				</tr>
				<tr>
					<td><code>.ny-article-body</code></td>
					<td><code>typography.article-body</code></td>
					<td>텍스트 스타일 <code>ny/article-body</code></td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		시맨틱→스케일 별칭은 <code>$extensions.neyuki.alias</code> 에 남아 있다(<code
			>&#123;scale.slate.25&#125;</code
		>). 플러그인이 별칭을 지원하면 그것으로 잇고, 아니면 <code>$value</code> 의 리터럴 색을 쓴다.
		양쪽 다 되도록 리터럴과 별칭을 함께 넣어 두었다.
	</p>
</section>

<section class="section">
	<h2>담기지 않는 것</h2>
	<p class="note">빌드가 건너뛴 것을 로그로 알린다. 조용히 빠지지 않는다.</p>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>토큰</th><th>이유</th></tr>
			</thead>
			<tbody>
				<tr>
					<td><code>--gutter</code></td>
					<td><code>clamp()</code> — Figma 변수가 반응형 값을 담지 못한다</td>
				</tr>
				<tr>
					<td><code>--shadow-*</code></td>
					<td>변수로 왕복하지 않는다. 생성 라이브러리는 tokens.json.shadow에서 이펙트를 적용한다.</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>clamp()</code> 인 타입 크기(<code>display-lede</code>, <code>page-title</code>)는
		최대값(데스크톱 값)을 <code>$value</code> 로 쓰고 원식을
		<code>$extensions.neyuki.responsive</code> 에 남긴다.
	</p>
</section>

<section class="section"><h2>편집 후 갱신과 검사</h2><p class="note">앱에서 라벨·모드를 편집한 뒤 저장하고 <code>npm run fig:refresh</code>를 실행한다. 현재 OpenPencil의 텍스트 캐시·알파·효과를 원본 연결과 속성을 유지하며 갱신한다. 저장 결과를 다시 열어 확인한다. <code>npm run fig:check</code>는 긴 문구·신규 다크·중첩 원본·타입 스타일도 검사한다.</p></section>
