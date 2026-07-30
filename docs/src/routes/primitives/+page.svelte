<script lang="ts">
	import { ChevronDown, Settings, Trash2 } from '@lucide/svelte'
</script>

<section class="section">
	<p class="eyebrow">Primitives</p>
	<h1>프리미티브</h1>
	<p class="lede">
		프레임워크 무관한 CSS 클래스 레시피다. 모든 대화형
		프리미티브가 hover · press · focus-visible · disabled 를 정의한다.
	</p>
	<p class="note">
		아래는 실물이다. 탭으로 초점을 옮겨 focus-visible 상태를 확인할 수 있다. 문서 사이트의 내비게이션
		칩과 테마 토글도 이 프리미티브를 그대로 쓰고 있다.
	</p>
</section>

<section class="section">
	<h2>button</h2>
	<div class="demo">
		<button class="ny-button" type="button">저장</button>
		<button class="ny-button ny-button--secondary" type="button">취소</button>
		<button class="ny-button ny-button--danger" type="button">
			<Trash2 class="ny-icon" aria-hidden="true" />
			삭제
		</button>
		<button class="ny-button" type="button" disabled>비활성</button>
	</div>
	<div class="demo">
		<button class="ny-button ny-button--sm" type="button">밀집 · sm</button>
		<button class="ny-button ny-button--secondary ny-button--sm" type="button">sm 보조</button>
		<button class="ny-button ny-button--icon" type="button" aria-label="설정">
			<Settings class="ny-icon ny-icon--lg" aria-hidden="true" />
		</button>
		<button class="ny-button ny-button--icon ny-button--sm" type="button" aria-label="설정">
			<Settings class="ny-icon" aria-hidden="true" />
		</button>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>선택적 아이콘 + 라벨. <code>gap</code> 은 <code>--space-1-5</code>.</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover <code>--accent-hover</code> · press <code>--accent-press</code> +
				<code>translateY(1px)</code> · focus-visible 링 · disabled <code>opacity .5</code>.
				비활성일 때 hover·press 가 발동하지 않는다.
			</dd>
		</div>
		<div>
			<dt>높이</dt>
			<dd>
				기본 <code>--tap</code>(44px). 시스템은 접근 가능한 타깃 크기를 기본값으로
				둔다. 밀집 구간은 <code>--sm</code>(32px)이 명시적으로 받는다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				아이콘 단독 버튼에 <code>aria-label</code> 필수. 아이콘에는 <code>aria-hidden</code>.
				<code>[aria-disabled="true"]</code> 도 <code>:disabled</code> 와 같이 취급된다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>
				한 화면에 주 행위를 둘 이상 두지 않는다. <code>--sm</code> 을 주 터치 행위에 쓰지 않는다.
			</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>link</h2>
	<div class="demo demo--stack">
		<p class="ny-article-body">
			본문 안의 <a class="ny-link" href="/tokens/">토큰 문서</a> 로 가는 링크. 밑줄은 색만으로 링크를
			알리지 않기 위한 것이므로 지우지 않는다.
		</p>
		<p class="ny-ui-body">
			UI 안의 조용한 링크: <a class="ny-link ny-link--quiet" href="/conventions/">규약 보기</a>
		</p>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>
				<code>--accent-text</code> + 밑줄. 밑줄 색은 <code>currentColor</code> 에서 섞어 만들므로
				제품이 <code>--accent</code> 를 덮어도 따라온다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover 밑줄이 진해진다 · active <code>--accent-press</code> · focus-visible 링 ·
				<code>[aria-disabled]</code> 는 <code>--text-3</code> + 밑줄 제거.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>밑줄을 지우고 색만 남기지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>field</h2>
	<div class="demo demo--stack">
		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-name">표시 이름</label>
			<input class="ny-input" id="demo-name" type="text" placeholder="입력하세요" />
			<p class="ny-field__hint">피드에 보이는 이름이다.</p>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-key">API 키</label>
			<input
				class="ny-input ny-input--mono"
				id="demo-key"
				type="text"
				value="sk-0000-0000"
				aria-invalid="true"
				aria-describedby="demo-key-error"
			/>
			<p class="ny-field__error" id="demo-key-error">형식이 올바르지 않다.</p>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-mode">모드</label>
			<span class="ny-select">
				<select id="demo-mode">
					<option>자동</option>
					<option>라이트</option>
					<option>다크</option>
				</select>
				<ChevronDown class="ny-icon" aria-hidden="true" />
			</span>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-note">메모</label>
			<textarea class="ny-textarea" id="demo-note" placeholder="여러 줄"></textarea>
		</div>

		<div class="ny-field" style="width: min(100%, 320px)">
			<label class="ny-field__label" for="demo-off">비활성</label>
			<input class="ny-input" id="demo-off" type="text" value="고정값" disabled />
		</div>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>
				<code>.ny-field</code> 가 라벨·컨트롤·힌트를 묶는다. 컨트롤 클래스(<code>.ny-input</code>
				<code>.ny-textarea</code> <code>.ny-select</code>)는 단독으로도 쓴다.
			</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				hover 경계가 <code>--accent</code> 로 · focus-visible 경계 + 3px 번짐 ·
				<code>[aria-invalid="true"]</code> 는 <code>--danger</code> · disabled 는
				<code>--surface-2</code> + <code>not-allowed</code>.
			</dd>
		</div>
		<div>
			<dt>select</dt>
			<dd>
				시스템은 아이콘을 그리지 않는다. <code>.ny-select</code> 래퍼가 자리를 만들고 제품이 lucide
				<code>chevron-down</code> 을 넣는다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				<code>label</code> 의 <code>for</code> 를 반드시 잇는다. 오류 문안은
				<code>aria-describedby</code> 로 연결한다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>플레이스홀더를 라벨 대신 쓰지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>chip</h2>
	<div class="demo">
		<button class="ny-chip" type="button" aria-pressed="true">
			전체 <span class="ny-chip__count">128</span>
		</button>
		<button class="ny-chip" type="button" aria-pressed="false">보관</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="true">sm 켜짐</button>
		<button class="ny-chip ny-chip--sm" type="button" aria-pressed="false">sm 꺼짐</button>
		<button class="ny-chip" type="button" disabled>비활성</button>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>라벨 + 선택적 카운터. 알약 모양(<code>--radius-pill</code>).</dd>
		</div>
		<div>
			<dt>상태</dt>
			<dd>
				선택은 <code>aria-pressed="true"</code>(또는 링크일 때
				<code>aria-current="page"</code>) · 꺼짐은 <code>aria-pressed="false"</code> 에
				<code>opacity .5</code> · hover 경계 <code>--accent</code> · focus-visible 링.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>
				상태를 색만으로 알리지 않는다 — <code>aria-pressed</code> 가 함께 진다. 카운터 색은
				<code>--text-2</code> 다(<code>--text-3</code> 은 <code>--surface-3</code> 위에서 4.24:1 로
				미달).
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>켜짐만 있고 꺼짐이 없는 목록에 <code>aria-pressed="false"</code> 를 쓰지 않는다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>badge</h2>
	<div class="demo">
		<span class="ny-badge"><span class="ny-badge__dot"></span>idle</span>
		<span class="ny-badge ny-badge--accent">beta</span>
		<span class="ny-badge ny-badge--ok"><span class="ny-badge__dot"></span>connected</span>
		<span class="ny-badge ny-badge--warn">retrying</span>
		<span class="ny-badge ny-badge--danger"><span class="ny-badge__dot"></span>error</span>
	</div>
	<dl class="dl">
		<div>
			<dt>anatomy</dt>
			<dd>선택적 점 + 글자. 타입은 <code>meta-label</code>(11px mono, 대문자).</dd>
		</div>
		<div>
			<dt>왜 mono·대문자인가</dt>
			<dd>
				타입 스케일에 11px sans 가 없고, 상태어를 대문자 모노로 두는 것이 규약(대문자는
				<code>meta-label</code> 에만)에 맞는다.
			</dd>
		</div>
		<div>
			<dt>접근성</dt>
			<dd>대화형이 아니다 — <code>span</code> 이다. 점은 글자를 대신하지 않고 거든다.</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>점만 두고 글자를 빼지 않는다. 색만으로 상태를 알리는 것이 된다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>focus-ring</h2>
	<div class="demo">
		<span class="ny-focus-ring" tabindex="0" role="button"
			>시스템 밖 컨트롤 (탭으로 초점을 옮겨 볼 것)</span
		>
	</div>
	<dl class="dl">
		<div>
			<dt>용도</dt>
			<dd>
				시스템이 다루지 않는 대화형 요소에 링만 붙일 때. SCSS 소비자는
				<code>focus-ring</code> / <code>focus-ring-soft</code> 믹스인으로 같은 레시피를 쓴다.
			</dd>
		</div>
		<div>
			<dt>하지 말 것</dt>
			<dd>초점 링을 지우고 대체하지 않는 것은 없다.</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>divider</h2>
	<div class="demo demo--stack" style="justify-items: stretch">
		<hr class="ny-divider" />
		<hr class="ny-divider ny-divider--strong" />
	</div>
	<div class="demo">
		<span>왼쪽</span>
		<div class="ny-divider ny-divider--vertical" aria-hidden="true"></div>
		<span>오른쪽</span>
	</div>
	<dl class="dl">
		<div>
			<dt>접근성</dt>
			<dd>
				의미 있는 구분이면 <code>hr</code>, 순수 장식이면 <code>div</code> 에
				<code>aria-hidden</code>.
			</dd>
		</div>
	</dl>
</section>

<section class="section">
	<h2>경계</h2>
	<div class="table-scroll">
		<table>
			<thead>
				<tr><th></th><th>시스템이 소유</th><th>제품이 소유</th></tr>
			</thead>
			<tbody>
				<tr>
					<td>성격</td>
					<td>도메인 지식 없음, 공통 기본 UI</td>
					<td>도메인을 인코딩</td>
				</tr>
				<tr>
					<td>예</td>
					<td>button, field, chip, badge, focus</td>
					<td>장비 카드, 작업 항목, 연결 패널</td>
				</tr>
			</tbody>
		</table>
	</div>
	<p class="note">
		<code>dialog</code> · <code>sheet</code> · <code>tooltip</code> 은 아직 없다. 필요가 확인되면
		넣는다.
	</p>
</section>
