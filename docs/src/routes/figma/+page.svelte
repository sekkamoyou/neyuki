<section class="section">
	<p class="eyebrow">Figma</p>
	<h1>토큰 임포트</h1>
	<p class="lede">
		토큰이 코드에만 있으면 시스템이 아니라 CSS 라이브러리다. 빌드가 <code>tokens.json</code> 을
		만들고, Figma 쪽 변수 생성은 사람이 한다.
	</p>
	<p class="note">
		<code>tokens.json</code> 은 <strong>생성물이다. 손으로 고치지 말 것.</strong> 원천은
		<code>src/</code> 의 SCSS 이고, 스크립트는 SCSS 를 따로 파싱하지 않고
		<code>css/</code> 산출물을 읽는다 — 그래야 원천이 두 개가 되지 않는다.
	</p>
</section>

<section class="section">
	<h2>구조</h2>
	<p class="note">
		형식은 W3C Design Tokens(DTCG). 최상위 키가 컬렉션에, <code>semantic</code> 아래의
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
					<td><code>--shadow-sm</code> · <code>--shadow-md</code></td>
					<td>Figma 에서 변수가 아니라 이펙트 스타일이다</td>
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
