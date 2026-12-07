<script lang="ts">
	import { base } from '$app/paths'
</script>

<section class="section">
	<p class="eyebrow">Figma</p>
	<h1>디자인 파일과 토큰</h1>
	<p class="lede">
		<code>neyuki.fig</code>에서 토큰, 재사용 컴포넌트, 화면 패턴을 확인할 수 있습니다.
		별도 Figma 파일에 토큰을 가져올 때는 빌드에서 생성한 <code>tokens.dtcg.json</code>을 사용합니다.
	</p>
	<p class="note">
		<code>tokens.json</code>은 배포 CSS에서 생성합니다. 토큰을 변경할 때는 원본인 <code>src/</code>의 SCSS를 수정하고 다시 빌드해 주세요.
	</p>
</section>

<section class="section">
	<h2>OpenPencil 라이브러리</h2>
	<ul class="list">
		<li><strong>neyuki</strong>에서 토큰 표본을, <strong>Components</strong>에서 26개 컴포넌트 세트와 333개 변형을 확인할 수 있습니다.</li>
		<li><strong>Patterns</strong>는 라이트·다크 화면 조합과 배치, 확장 도판, 360px 모바일 폼을 제공합니다.</li>
		<li><strong>Materials</strong>에서는 재질 적용 전후를 비교하고 불투명도와 흐림 효과를 각각 볼 수 있습니다.</li>
	</ul>
	<p class="note">화면을 구성할 프레임에 컴포넌트 인스턴스를 배치한 뒤 Tone, Size, State를 선택하고 Label, Value, Description을 편집합니다. Semantic 모드는 상위 프레임에서 지정하며, 아이콘은 Lucide 원본을 사용합니다.</p>
	<p class="note">표본을 다시 만들려면 앱에서 변경 내용을 저장한 뒤 <code>npm run fig:specimen -- --offline</code>을 실행해 주세요. 기존 인스턴스의 원본 연결과 속성 ID를 유지한 채 라이브러리를 갱신합니다. 캔버스에서 바꾼 스타일을 CSS에도 적용하려면 SCSS를 수정합니다.</p>
	<p class="note">키보드 이동, 비동기 상태, 초점 동작은 <a class="ny-link" href="{base}/patterns/">Patterns</a>와 <a class="ny-link" href="{base}/navigation/">Navigation</a>에서 확인할 수 있습니다.</p>
</section>

<section class="section">
	<h2>구조</h2>
	<p class="note">
		<code>tokens.json</code>은 기존 문자열 형식을 유지합니다. 다른 도구와 토큰을 교환할 때는 DTCG 2025.10 형식의 <code>tokens.dtcg.json</code>을 사용합니다.
		최상위 키는 컬렉션에 대응하고, <code>semantic</code> 아래의 <code>light</code>와 <code>dark</code>는 모드에 대응합니다.
	</p>
	<pre class="card" style="overflow-x: auto"><code
			>{`tokens.json
├── semantic     ← 프로젝트에서 참조하는 light·dark 모드
├── scale        ← 시스템 내부 색상 램프
├── space  radius  size  duration  easing  font  layout
└── typography   ← 텍스트 스타일`}</code
		></pre>
</section>

<section class="section">
	<h2>Figma로 가져오기</h2>
	<ol class="list">
		<li><code>npm run build</code>로 <code>tokens.json</code>과 <code>tokens.dtcg.json</code>을 갱신합니다.</li>
		<li>Figma에서 DTCG를 지원하는 변수 가져오기 플러그인을 열고 <code>tokens.dtcg.json</code>을 선택합니다.</li>
		<li>
			<code>semantic</code>을 <strong>Semantic</strong> 컬렉션으로 가져와 <code>light</code>와 <code>dark</code> 모드를 만듭니다. 제품 파일에서는 <strong>Semantic</strong>만 참조합니다.
		</li>
		<li>
			<code>scale</code>은 단일 모드의 <strong>Scale</strong> 컬렉션으로 가져옵니다. 내부에서만 사용하므로 라이브러리에서 숨겨 주세요.
		</li>
		<li>
			<code>space</code>, <code>radius</code>, <code>size</code>, <code>layout</code>은 단일 모드의 <strong>Metrics</strong> 컬렉션으로 가져옵니다.
		</li>
		<li>
			<code>typography</code>는 <strong>텍스트 스타일</strong>로 만듭니다. 이름은 <code>ny/article-body</code> 형식을 권장합니다.
		</li>
		<li>
			<code>duration</code>과 <code>easing</code>에 대응하는 Figma 변수 타입은 없습니다. 필요하면 프로토타입에 직접 입력하거나 참고 값으로 사용합니다.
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
		시맨틱 토큰이 가리키는 스케일 별칭은 <code>$extensions.neyuki.alias</code>에 저장합니다(<code
			>&#123;scale.slate.25&#125;</code
		>). 별칭을 지원하는 플러그인에서는 두 토큰을 연결할 수 있습니다. 지원하지 않으면 <code>$value</code>에 저장된 색상 값을 사용합니다.
	</p>
</section>

<section class="section">
	<h2>변수로 가져올 수 없는 값</h2>
	<p class="note">빌드에서 제외한 값과 그 이유는 빌드 로그에서 확인할 수 있습니다.</p>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th>토큰</th><th>이유</th></tr>
			</thead>
			<tbody>
				<tr>
					<td><code>--gutter</code></td>
					<td>Figma 변수는 <code>clamp()</code>와 같은 반응형 값을 지원하지 않습니다.</td>
				</tr>
				<tr>
					<td><code>--shadow-*</code></td>
					<td>라이브러리를 생성할 때 <code>tokens.json.shadow</code>의 값을 효과에 적용합니다.</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>clamp()</code>를 사용하는 타입 크기(<code>display-lede</code>, <code>page-title</code>)는
		데스크톱 기준 최댓값을 <code>$value</code>에, 원래 수식을 <code>$extensions.neyuki.responsive</code>에 저장합니다.
	</p>
</section>

<section class="section">
	<h2>편집 후 갱신과 검사</h2>
	<p class="note">앱에서 라벨이나 모드를 편집한 뒤 저장하고 <code>npm run fig:refresh</code>를 실행합니다. 원본 연결과 속성을 유지하면서 OpenPencil의 텍스트 캐시, 투명도, 효과를 갱신합니다.</p>
	<p class="note">저장한 파일을 다시 열어 확인해 주세요. <code>npm run fig:check</code>로 긴 문구, 새 다크 모드, 중첩된 원본 연결, 타입 스타일도 검사할 수 있습니다.</p>
</section>
