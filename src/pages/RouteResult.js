
import '../styles/route-result.css';

// =========================================================
// 1. 경로별 스타일 설정
// =========================================================

// main.js의 경로 ID와 CSS 클래스 연결
const ROUTE_TYPES = {
  recommended: {
    cssClass: 'rc--rec',
    mapId: 'rec',
    label: 'AI 추천',
    badge: '안전',
    color: '#3E9B35'
  },
  shortest: {
    cssClass: 'rc--short',
    mapId: 'short',
    label: '최단 거리',
    badge: '주의',
    color: '#E8834F'
  },
  safest: {
    cssClass: 'rc--max',
    mapId: 'max',
    label: '최대 안전',
    badge: '안전',
    color: '#E0A800'
  }
};

// =========================================================
// 2. HTML 특수문자 처리
// =========================================================

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]
  );
}

// =========================================================
// 3. SVG 아이콘
// =========================================================

function icon(name) {

  const icons = {
    back: '<path d="m15 18-6-6 6-6"/>',

    check: '<path d="m5 12 4 4L19 6"/>',

    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',

    plus: '<path d="M12 5v14M5 12h14"/>',

    minus: '<path d="M5 12h14"/>',

    shield: `
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
      <path d="m9 12 2 2 4-4"/>
    `,

    alert: `
      <path d="m12 3 10 18H2L12 3Z"/>
      <path d="M12 9v4m0 4h.01"/>
    `
  };

  return `
    <svg class="i"
         viewBox="0 0 24 24"
         aria-hidden="true">
      ${icons[name] || ''}
    </svg>
  `;
}

// =========================================================
// 4. 시연용 지도 데이터
// =========================================================

// 실제 지도 API 연결 전 사용하는 임시 지도
// 실제 청주 도로 및 AI 분석 결과가 아님

const DEMO_PATHS = [
  {
    id: 'rec',
    color: '#3E9B35',
    d: 'M65 465 V398 H155 V286 H248 V172 H318 V65'
  },
  {
    id: 'short',
    color: '#E8834F',
    d: 'M65 465 L318 65',
    dash: '7 5'
  },
  {
    id: 'max',
    color: '#E0A800',
    d: 'M65 465 V398 H30 V286 H65 V172 H155 V65 H318'
  }
];

// =========================================================
// 5. SVG 지도 생성
// =========================================================

function renderMap(selectedMap, zoom = 1) {

  // 선택한 경로가 마지막에 그려지도록 정렬
  const sortedPaths = [...DEMO_PATHS].sort(
    (a, b) =>
      Number(a.id === selectedMap) -
      Number(b.id === selectedMap)
  );

  // 시연용 건물 데이터
  const buildings = [
    [4, 4, 54, 53],
    [77, 4, 67, 53],
    [164, 4, 77, 53],
    [258, 4, 55, 53],

    [4, 78, 54, 84],
    [77, 78, 67, 84],
    [164, 78, 77, 84],
    [258, 78, 55, 84],

    [4, 191, 54, 86],
    [77, 191, 67, 86],
    [164, 191, 77, 86],
    [258, 191, 55, 86],

    [4, 305, 54, 84],
    [77, 305, 67, 84],
    [164, 305, 77, 84],
    [258, 305, 55, 84],

    [4, 417, 54, 83],
    [77, 417, 67, 83],
    [164, 417, 77, 83],
    [258, 417, 55, 83]
  ];

  return `
    <svg
      class="route-map-svg"
      viewBox="0 0 360 510"
      preserveAspectRatio="none"
      data-zoom="${zoom}"
      style="transform: scale(${zoom});"
      aria-hidden="true"
    >

      <!-- 지도 배경 -->
      <rect
        width="360"
        height="510"
        fill="#EDEFE9"
      />

      <!-- 건물 -->
      <g fill="#DDE4D8">

        ${buildings.map((b, index) => `
          <rect
            x="${b[0]}"
            y="${b[1]}"
            width="${b[2]}"
            height="${b[3]}"
            rx="3"
            fill="${
              [5, 10, 12, 17].includes(index)
                ? '#D5E9C9'
                : '#DDE4D8'
            }"
          />
        `).join('')}

      </g>

      <!-- 도로 -->
      <g
        stroke="#FFFFFF"
        stroke-width="13"
        fill="none"
      >

        <path d="
          M65 0V510
          M155 0V510
          M248 0V510
          M318 0V510
        "/>

        <path d="
          M0 65H360
          M0 172H360
          M0 286H360
          M0 398H360
        "/>

      </g>

      <!-- 경로 3종 -->
      <g
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >

        ${sortedPaths.map(route => `
          <g class="rt rt--${route.id}">

            <!-- 선택된 경로 외곽 강조 -->
            <path
              class="rt-glow"
              d="${route.d}"
              stroke="${route.color}"
              stroke-width="15"
              stroke-opacity=".2"
            />

            <!-- 실제 경로선 -->
            <path
              d="${route.d}"
              stroke="${route.color}"
              stroke-width="5"
              ${
                route.dash
                  ? `stroke-dasharray="${route.dash}"`
                  : ''
              }
            />

          </g>
        `).join('')}

      </g>

      <!-- 출발 위치 -->
      <circle
        cx="65"
        cy="465"
        r="10"
        fill="#FFFFFF"
      />

      <circle
        cx="65"
        cy="465"
        r="6"
        fill="#2B6CB0"
      />

      <!-- 도착 위치 -->
      <path
        d="
          M318 45
          C306 45 299 53 299 64
          C299 79 318 94 318 94
          C318 94 337 79 337 64
          C337 53 330 45 318 45Z
        "
        fill="#E03A3A"
        stroke="white"
        stroke-width="3"
      />

      <circle
        cx="318"
        cy="63"
        r="5"
        fill="white"
      />

      <!-- 안전시설 표시 -->
      <g
        fill="white"
        stroke="#3E9B35"
        stroke-width="2"
      >
        <circle cx="155" cy="398" r="10"/>
        <circle cx="248" cy="286" r="10"/>
        <circle cx="318" cy="172" r="10"/>
      </g>

      <g
        font-size="10"
        font-family="sans-serif"
        font-weight="700"
        text-anchor="middle"
        fill="#3E9B35"
      >
        <text x="155" y="402">C</text>
        <text x="248" y="290">C</text>
        <text x="318" y="176">C</text>
      </g>

      <!-- 위험 구간 표시 -->
      <path
        d="M185 243l11 19h-22Z"
        fill="#C2501F"
        stroke="white"
        stroke-width="2"
      />

      <text
        x="185"
        y="258"
        text-anchor="middle"
        font-size="11"
        font-weight="700"
        fill="white"
      >!</text>

    </svg>
  `;
}

// =========================================================
// 6. 경로 카드 생성
// =========================================================

function renderRouteCard(route, selectedId) {

  const type = ROUTE_TYPES[route.id];

  if (!type) return '';

  const selected = route.id === selectedId;

  const time = Number(route.durationMin);
  const distance = Number(route.distanceM);
  const score = Number(route.safetyScore);

  const timeText = Number.isFinite(time) ? time : '-';

  const distanceText = Number.isFinite(distance)
    ? distance.toLocaleString('ko-KR')
    : '-';

  const scoreText = Number.isFinite(score)
    ? score
    : '-';

  return `
    <button
      type="button"
      class="
        rcard
        ${type.cssClass}
        ${selected ? 'is-selected' : ''}
      "
      data-action="select-route"
      data-route-id="${route.id}"
      aria-pressed="${selected}"
      aria-label="${escapeHtml(route.name)} 선택"
    >

      <!-- 카드 제목 -->
      <div class="rcard__head">

        <span class="rcard__name">

          <span class="rcard__check">
            ${icon('check')}
          </span>

          ${type.label}

        </span>

        <!-- 안전 점수 -->
        <span class="rbadge">
          ${type.badge} ${scoreText}
        </span>

      </div>

      <!-- 예상 시간 -->
      <div class="rcard__time">

        ${timeText}분

        <small>
          (${distanceText}m)
        </small>

      </div>

      <!-- 추천 이유 -->
      <div class="rcard__note">

        ${
          route.id === 'shortest'
            ? icon('alert')
            : icon('shield')
        }

        ${escapeHtml(route.description)}

      </div>

    </button>
  `;
}

// =========================================================
// 7. 가로 스크롤 진행 막대 초기화
// =========================================================

// main.js에는 이미 scroll 이벤트가 있으므로
// 여기서는 화면이 렌더링된 직후 위치만 동기화함

function initializeScrollBar() {

  const screen = document.querySelector(
    '#app .route-result-screen'
  );

  if (!screen) return;

  const slider = screen.querySelector(
    '[data-route-slider]'
  );

  const thumb = screen.querySelector(
    '.rbar__thumb'
  );

  if (!slider || !thumb) return;

  // 슬라이더 전체 너비
  const totalWidth = slider.scrollWidth;

  // 화면에 표시되는 너비
  const visibleWidth = slider.clientWidth;

  if (!totalWidth || !visibleWidth) return;

  // 진행 막대의 너비 계산
  const thumbWidth = Math.min(
    100,
    (visibleWidth / totalWidth) * 100
  );

  // 스크롤 가능한 거리
  const maxScroll = Math.max(
    0,
    totalWidth - visibleWidth
  );

  // 현재 스크롤 진행률
  const progress = maxScroll > 0
    ? Math.max(
        0,
        Math.min(1, slider.scrollLeft / maxScroll)
      )
    : 0;

  // 진행 막대 적용
  thumb.style.width = `${thumbWidth}%`;

  thumb.style.left = `${
    progress * (100 - thumbWidth)
  }%`;
}

// =========================================================
// 8. RouteResult 화면 전체 렌더링
// =========================================================

export function renderRouteResult(state) {

  // main.js의 경로 결과
  const routes = Array.isArray(state.routes)
    ? state.routes.filter(route => ROUTE_TYPES[route.id])
    : [];

  // 선택된 경로
  const selectedId = routes.some(
    route => route.id === state.selectedRouteId
  )
    ? state.selectedRouteId
    : routes[0]?.id;

  // 선택된 경로의 지도 스타일
  const selectedMap =
    ROUTE_TYPES[selectedId]?.mapId ?? 'rec';

  // 기존 지도 확대 비율 보존
  // main.js가 새 HTML로 교체하기 직전에 이전 지도를 읽음
  const oldSvg = document.querySelector(
    '#app .route-result-screen .route-map-svg'
  );

  const oldZoom = Number(oldSvg?.dataset.zoom ?? 1);

  const zoom = Number.isFinite(oldZoom)
    ? Math.max(1, Math.min(2, oldZoom))
    : 1;

  // HTML이 화면에 삽입된 후
  // 진행 막대 위치를 실제 스크롤 상태에 맞춰 초기화
  requestAnimationFrame(() => {
    initializeScrollBar();
  });

  return `
    <section
      class="screen screen--white route-result-screen"
      data-route="${selectedMap}"
    >

      <!-- =================================
           상단 상태바
      ================================== -->

      <div
        class="statusbar"
        aria-hidden="true"
      >

        <span>9:41</span>

        <span class="statusbar__icons">
          ● ▰
        </span>

      </div>

      <!-- =================================
           상단 헤더
      ================================== -->

      <header class="appbar">

        <button
          type="button"
          class="icon-btn"
          data-action="back"
          aria-label="뒤로 가기"
        >
          ${icon('back')}
        </button>

        <h1 class="appbar__title">
          AI 경로 추천
        </h1>

      </header>

      <!-- =================================
           본문
      ================================== -->

      <main class="body route-result-body">

        <!-- 지도 -->
        <div
          class="map"
          aria-label="경로 비교 지도"
        >

          ${renderMap(selectedMap, zoom)}

          <!-- 지도 범례 -->
          <div class="map-legend">

            <div class="map-legend__row">
              <span class="swatch"></span>
              AI 안심 추천 경로
            </div>

            <div class="map-legend__row">
              <span class="swatch swatch--danger"></span>
              최단 경로 · 위험 구간
            </div>

            <div class="map-legend__row">
              <span class="swatch swatch--max"></span>
              최대 안전 경로
            </div>

            <div class="route-map__notice">
              시연용 지도
            </div>

          </div>

          <!-- 출발 위치 안내 -->
          <div class="route-map__start">
            출발
          </div>

          <!-- 도착 위치 안내 -->
          <div class="route-map__end">

            도착 · ${
              escapeHtml(
                state.destination?.name ?? '목적지'
              )
            }

          </div>

          <!-- 지도 확대 / 축소 -->
          <div class="map-zoom">

            <button
              type="button"
              class="icon-btn"
              data-action="zoom-in"
              aria-label="지도 확대"
            >
              ${icon('plus')}
            </button>

            <button
              type="button"
              class="icon-btn"
              data-action="zoom-out"
              aria-label="지도 축소"
            >
              ${icon('minus')}
            </button>

          </div>

        </div>

        <!-- =================================
             경로 3종 가로 슬라이드
        ================================== -->

        ${
          routes.length > 0
            ? `

              <div
                class="rscroll"
                data-route-slider
                aria-label="추천 경로 목록"
              >

                <div class="rtrack">

                  ${routes.map(route =>
                    renderRouteCard(route, selectedId)
                  ).join('')}

                </div>

              </div>

              <!-- 가로 스크롤 진행 막대 -->
              <div
                class="rbar"
                aria-hidden="true"
              >

                <div class="rbar__thumb"></div>

              </div>

            `
            : `

              <div class="route-result-empty">
                경로 정보가 없습니다.
                목적지를 다시 설정해 주세요.
              </div>

            `
        }

      </main>

      <!-- =================================
           하단 안내 시작 버튼
      ================================== -->

      <div class="cta">

        <button
          type="button"
          class="btn btn--primary"
          data-action="start-navigation"
          ${routes.length ? '' : 'disabled'}
        >

          안내 시작

          ${icon('arrow')}

        </button>

      </div>

      <!-- 하단 홈 인디케이터 -->
      <div
        class="home-indicator"
        aria-hidden="true"
      ></div>

    </section>
  `;
}
