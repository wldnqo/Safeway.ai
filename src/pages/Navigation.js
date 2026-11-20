
import '../styles/navigation.css';

// =========================================================
// 1. 선택 경로별 디자인 및 시연용 경로
// =========================================================

const NAV_ROUTES = {
  recommended: {
    name: '추천 경로',
    color: '#3E9B35',
    path: 'M180 450V400H90V300H270V100'
  },

  shortest: {
    name: '최단 거리',
    color: '#C2501F',
    path: 'M180 450V300H270V100'
  },

  safest: {
    name: '최대 안전',
    color: '#C98F00',
    path: 'M180 450V400H90V200H180V100H270'
  }
};

// 위험 구간은 05번 화면에서 빨간색 사용
const DANGER_COLOR = '#E03A3A';

// =========================================================
// 2. 시연용 시설물 데이터
// =========================================================

// 실제 도로·시설물 좌표가 아님.
// 백엔드 연결 후 실제 데이터로 교체.
//
// CCTV와 가로등은 선택한 경로의 색상을 사용.
// 위험 구간은 경로와 관계없이 빨간색 사용.

const DEMO_FACILITIES = {
  recommended: [
    {
      type: 'cctv',
      x: 90,
      y: 350
    },
    {
      type: 'streetlight',
      x: 180,
      y: 300
    },
    {
      type: 'warning',
      x: 270,
      y: 210,
      description: '200m 앞 어두운 골목이 인접합니다.'
    }
  ],

  shortest: [
    {
      type: 'cctv',
      x: 180,
      y: 350
    },
    {
      type: 'streetlight',
      x: 230,
      y: 300
    },
    {
      type: 'warning',
      x: 270,
      y: 230,
      description: '200m 앞 주의 구간이 있습니다.'
    }
  ],

  safest: [
    {
      type: 'cctv',
      x: 90,
      y: 330
    },
    {
      type: 'streetlight',
      x: 90,
      y: 240
    },
    {
      type: 'streetlight',
      x: 225,
      y: 100
    }
  ]
};

// =========================================================
// 3. 공통 함수
// =========================================================

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]
  );
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatDistance(value) {
  if (value == null || value === '') return '--';

  const n = Number(value);

  if (!Number.isFinite(n) || n < 0) return '--';

  if (n >= 1000) {
    return `${Number((n / 1000).toFixed(1))}km`;
  }

  return `${Math.round(n)}m`;
}

function formatMinutes(value) {
  if (value == null || value === '') return '--';

  const n = Number(value);

  return Number.isFinite(n) && n >= 0
    ? `${Math.round(n)}분`
    : '--';
}

function formatScore(value) {
  if (value == null || value === '') return '--';

  const n = Number(value);

  return Number.isFinite(n) && n >= 0
    ? `${Math.round(n)}점`
    : '--';
}

// =========================================================
// 4. SVG 아이콘
// =========================================================

function icon(name) {
  const paths = {

    // 왼쪽 회전
    turnLeft: `
      <path d="M9 14L4 9L9 4"/>
      <path d="M4 9H13C17 9 20 12 20 16V20"/>
    `,

    // 음성 ON
    speaker: `
      <path d="M11 5L6 9H3V15H6L11 19Z"/>
      <path d="M15 9C17 11 17 13 15 15"/>
      <path d="M18 6C22 10 22 14 18 18"/>
    `,

    // 음성 OFF
    mute: `
      <path d="M11 5L6 9H3V15H6L11 19Z"/>
      <path d="M16 9L21 15"/>
      <path d="M21 9L16 15"/>
    `,

    // 현재 위치
    crosshair: `
      <circle cx="12" cy="12" r="7"/>
      <circle cx="12" cy="12" r="2"/>
      <path d="
        M12 2V5
        M12 19V22
        M2 12H5
        M19 12H22
      "/>
    `,

    // =================================
    // 수정 1. 경로 재탐색 아이콘
    // =================================
    // 위쪽과 아래쪽에 분리된 곡선.
    // 화살촉과 곡선 사이에 간격을 둠.

    refresh: `
      <!-- 위쪽 회전 곡선 -->
      <path
        d="M20 9A8 8 0 0 0 7 5"
      />

      <!-- 왼쪽 상단 화살촉 -->
      <path
        d="M4.5 3.5V8.5H9.5"
      />

      <!-- 아래쪽 회전 곡선 -->
      <path
        d="M4 15A8 8 0 0 0 17 19"
      />

      <!-- 오른쪽 하단 화살촉 -->
      <path
        d="M19.5 20.5V15.5H14.5"
      />
    `,

    // 확대
    plus: `
      <path d="M12 5V19"/>
      <path d="M5 12H19"/>
    `,

    // 축소
    minus: `
      <path d="M5 12H19"/>
    `,

    // 위험 구간
    warning: `
      <path d="M12 3L22 21H2Z"/>
      <path d="M12 9V14"/>
      <path d="M12 18H12.01"/>
    `,

    // 알림 닫기
    close: `
      <path d="M18 6L6 18"/>
      <path d="M6 6L18 18"/>
    `
  };

  return `
    <svg
      class="i"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      ${paths[name] ?? ''}
    </svg>
  `;
}

// =========================================================
// 5. 선택된 경로 데이터 가져오기
// =========================================================

function getSelectedRoute(state) {
  const routes = Array.isArray(state.routes)
    ? state.routes
    : [];

  const selected = routes.find(
    route => route.id === state.selectedRouteId
  );

  if (selected) return selected;

  // 단독 화면 테스트 시 사용하는 예시
  return {
    id: 'recommended',
    name: 'AI 추천 경로',
    distanceM: 780,
    durationMin: 11,
    safetyScore: 92
  };
}

// =========================================================
// 6. 경로 시설물 데이터 가져오기
// =========================================================

function getFacilities(route, state) {

  // 실제 경로별 시설물 데이터 우선
  if (Array.isArray(route.facilities)) {
    return route.facilities;
  }

  // 지도 전체 시설물 데이터가 있는 경우
  if (Array.isArray(state.mapFacilities)) {
    return state.mapFacilities.filter(facility => {
      if (!Array.isArray(facility.routeIds)) {
        return true;
      }

      return facility.routeIds.includes(route.id);
    });
  }

  // 시연용
  return DEMO_FACILITIES[route.id] ?? [];
}

// =========================================================
// 7. 시설물 마커 생성
// =========================================================

function renderFacility(facility, routeColor) {
  const x = Number(facility.x);
  const y = Number(facility.y);

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return '';
  }

  // CCTV: 선택 경로 색상
  if (facility.type === 'cctv') {
    return `
      <g
        class="nav-map-facility"
        transform="translate(${x} ${y})"
        color="${routeColor}"
      >

        <circle
          r="14"
          fill="#FFFFFF"
          stroke="currentColor"
          stroke-width="2.8"
        />

        <g
          transform="translate(-12 -12)"
          fill="none"
          stroke="currentColor"
          stroke-width="2.1"
          stroke-linecap="round"
          stroke-linejoin="round"
        >

          <path d="M3 9L15 6L18 13L6 16Z"/>
          <path d="M17 9L21 8L22 12L18 13"/>
          <path d="M10 15L12 20"/>
          <path d="M7 20H17"/>

        </g>

      </g>
    `;
  }

  // 가로등: 작은 태양 아이콘
  // 색상은 선택한 경로 색상
  if (facility.type === 'streetlight') {
    return `
      <g
        class="nav-map-facility"
        transform="translate(${x} ${y})"
        color="${routeColor}"
      >

        <circle
          r="14"
          fill="#FFFFFF"
          stroke="currentColor"
          stroke-width="2.8"
        />

        <g
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >

          <circle cx="0" cy="0" r="3"/>

          <path d="M0 -9V-6"/>
          <path d="M0 6V9"/>

          <path d="M-9 0H-6"/>
          <path d="M6 0H9"/>

          <path d="M-6.4 -6.4L-4.4 -4.4"/>
          <path d="M6.4 -6.4L4.4 -4.4"/>

          <path d="M-6.4 6.4L-4.4 4.4"/>
          <path d="M6.4 6.4L4.4 4.4"/>

        </g>

      </g>
    `;
  }

  // =================================
  // 수정 3. 위험 구간은 빨간색 고정
  // =================================

  if (facility.type === 'warning') {
    return `
      <g
        class="nav-map-facility nav-map-warning"
        transform="translate(${x} ${y})"
      >

        <!-- 빨간 원 -->
        <circle
          r="14"
          fill="${DANGER_COLOR}"
          stroke="#FFFFFF"
          stroke-width="2.8"
        />

        <!-- 흰색 경고 삼각형 -->
        <path
          d="M0 -8L8 7H-8Z"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="1.8"
          stroke-linejoin="round"
        />

        <!-- 느낌표 -->
        <path
          d="M0 -3V2"
          stroke="#FFFFFF"
          stroke-width="1.8"
          stroke-linecap="round"
        />

        <circle
          cx="0"
          cy="5"
          r="1"
          fill="#FFFFFF"
        />

      </g>
    `;
  }

  return '';
}

// =========================================================
// 8. 지도 확대·이동 상태 가져오기
// =========================================================

function readMapView() {
  const oldSvg = document.querySelector(
    '#app .navigation-screen .nav-map-svg'
  );

  const zoom = Number(oldSvg?.dataset.zoom ?? 1);
  const panX = Number(oldSvg?.dataset.panX ?? 0);
  const panY = Number(oldSvg?.dataset.panY ?? 0);

  return {
    zoom: Number.isFinite(zoom)
      ? clamp(zoom, 1, 2)
      : 1,

    panX: Number.isFinite(panX) ? panX : 0,
    panY: Number.isFinite(panY) ? panY : 0
  };
}

// =========================================================
// 9. 시연용 지도 생성
// =========================================================

// 수정 5.
//
// 90 × 100 간격의 동일한 지도 격자를 사용.
// 건물 블록과 도로가 동일한 기준을 사용함.
//
// 실제 청주 지도는 아니며,
// 백엔드·지도 API 연결 전 UI 테스트용.

function renderNavigationMap(route, facilities, view) {
  const config =
    NAV_ROUTES[route.id] ?? NAV_ROUTES.recommended;

  const color = config.color;

  const warnings = facilities.filter(
    facility =>
      facility.type === 'warning' &&
      Number.isFinite(Number(facility.x)) &&
      Number.isFinite(Number(facility.y))
  );

  return `
    <svg
      class="route-map-svg nav-map-svg"
      viewBox="0 0 360 510"
      preserveAspectRatio="none"
      data-zoom="${view.zoom}"
      data-pan-x="${view.panX}"
      data-pan-y="${view.panY}"
      style="transform: scale(${view.zoom});"
      aria-label="길 안내 지도 시연"
    >

      <defs>

        <!-- =================================
             일관된 지도 격자
        ================================== -->

        <pattern
          id="nav-city-grid"
          width="90"
          height="100"
          patternUnits="userSpaceOnUse"
        >

          <!-- 도로 바탕 -->
          <rect
            width="90"
            height="100"
            fill="#FFFFFF"
          />

          <!-- 건물 블록 -->
          <rect
            x="9"
            y="9"
            width="72"
            height="82"
            rx="4"
            fill="#E2E5DF"
          />

          <!-- 건물 내부 -->
          <rect
            x="13"
            y="13"
            width="64"
            height="74"
            rx="3"
            fill="#E8EBE5"
          />

        </pattern>

      </defs>

      <!-- 움직일 수 있는 지도 전체 -->
      <g
        class="nav-map-scene"
        transform="translate(${view.panX} ${view.panY})"
      >

        <!-- 화면 밖까지 이어지는 지도 -->
        <rect
          x="-900"
          y="-1000"
          width="2160"
          height="2500"
          fill="url(#nav-city-grid)"
        />

        <!-- 공원: 건물 블록과 정렬 -->
        <rect
          x="99"
          y="109"
          width="72"
          height="82"
          rx="4"
          fill="#D5E9C9"
        />

        <rect
          x="189"
          y="309"
          width="72"
          height="82"
          rx="4"
          fill="#D5E9C9"
        />

        <!-- =================================
             위험 구간 영역
        ================================== -->

        ${warnings.map(facility => {
          const x = Number(facility.x);
          const y = Number(facility.y);

          return `
            <rect
              x="${x - 35}"
              y="${y - 42}"
              width="70"
              height="80"
              rx="10"
              fill="${DANGER_COLOR}"
              fill-opacity=".11"
              stroke="${DANGER_COLOR}"
              stroke-width="1.5"
              stroke-dasharray="5 5"
            />
          `;
        }).join('')}

        <!-- =================================
             현재 선택된 길 안내 경로
        ================================== -->

        <!-- 연한 경로 외곽 -->
        <path
          d="${config.path}"
          fill="none"
          stroke="${color}"
          stroke-width="16"
          stroke-opacity=".18"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- 실제 경로 색상 -->
        <path
          d="${config.path}"
          fill="none"
          stroke="${color}"
          stroke-width="6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- =================================
             CCTV / 가로등 / 위험 구간
        ================================== -->

        <g class="nav-facilities">
          ${facilities.map(facility =>
            renderFacility(facility, color)
          ).join('')}
        </g>

        <!-- =================================
             현재 위치
        ================================== -->

        <!-- 위치 강조 영역 -->
        <circle
          cx="180"
          cy="450"
          r="25"
          fill="${color}"
          fill-opacity=".16"
        />

        <!-- 현재 위치 원 -->
        <circle
          cx="180"
          cy="450"
          r="16"
          fill="${color}"
          stroke="#FFFFFF"
          stroke-width="3"
        />

        <!-- 현재 방향 화살표 -->
        <path
          d="M180 439L173 459L180 454L187 459Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          stroke-width="1"
          stroke-linejoin="round"
        />

        <!-- 시연용 목적지 -->
        <circle
          cx="270"
          cy="100"
          r="10"
          fill="#FFFFFF"
          stroke="#E03A3A"
          stroke-width="4"
        />

      </g>

    </svg>
  `;
}

// =========================================================
// 10. 지도 이동 기능
// =========================================================

function initializeMapInteraction(screen) {
  const svg = screen.querySelector('.nav-map-svg');
  const scene = screen.querySelector('.nav-map-scene');

  if (!svg || !scene) return;

  let dragging = false;
  let startX = 0;
  let startY = 0;

  let initialPanX = 0;
  let initialPanY = 0;

  let scaleX = 1;
  let scaleY = 1;

  // 지도 드래그 시작
  svg.addEventListener('pointerdown', event => {
    if (
      event.pointerType === 'mouse' &&
      event.button !== 0
    ) {
      return;
    }

    const rect = svg.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    dragging = true;

    startX = event.clientX;
    startY = event.clientY;

    initialPanX = Number(svg.dataset.panX || 0);
    initialPanY = Number(svg.dataset.panY || 0);

    scaleX = 360 / rect.width;
    scaleY = 510 / rect.height;

    svg.classList.add('is-panning');
    svg.setPointerCapture(event.pointerId);

    event.preventDefault();
  });

  // 상하좌우 이동
  svg.addEventListener('pointermove', event => {
    if (!dragging) return;

    const deltaX =
      (event.clientX - startX) * scaleX;

    const deltaY =
      (event.clientY - startY) * scaleY;

    const panX = clamp(
      initialPanX + deltaX,
      -500,
      500
    );

    const panY = clamp(
      initialPanY + deltaY,
      -650,
      650
    );

    scene.setAttribute(
      'transform',
      `translate(${panX} ${panY})`
    );

    svg.dataset.panX = String(panX);
    svg.dataset.panY = String(panY);
  });

  // 지도 드래그 종료
  function stopPanning(event) {
    if (!dragging) return;

    dragging = false;
    svg.classList.remove('is-panning');

    if (svg.hasPointerCapture(event.pointerId)) {
      svg.releasePointerCapture(event.pointerId);
    }
  }

  svg.addEventListener('pointerup', stopPanning);
  svg.addEventListener('pointercancel', stopPanning);

  // 시연용 현재 위치 복귀
  screen.addEventListener('click', event => {
    const button = event.target.closest(
      '[data-nav-action="recenter"]'
    );

    if (!button) return;

    svg.dataset.panX = '0';
    svg.dataset.panY = '0';
    svg.dataset.zoom = '1';

    svg.style.transform = 'scale(1)';

    scene.setAttribute(
      'transform',
      'translate(0 0)'
    );
  });
}

// =========================================================
// 11. Navigation 화면
// =========================================================

export function renderNavigation(state) {
  const route = getSelectedRoute(state);

  const config =
    NAV_ROUTES[route.id] ?? NAV_ROUTES.recommended;

  const facilities = getFacilities(route, state);

  const warning = facilities.find(
    facility => facility.type === 'warning'
  );

  const showWarning =
    state.warningVisible === true &&
    Boolean(warning);

  const soundOn = state.soundEnabled === true;

  const view = readMapView();

  // 화면 출력 후 지도 이벤트 연결
  requestAnimationFrame(() => {
    const screen = document.querySelector(
      '#app .navigation-screen'
    );

    if (!screen) return;

    initializeMapInteraction(screen);
  });

  return `
    <section
      class="screen screen--white navigation-screen"
    >

      <!-- 상단 상태바 -->
      <div
        class="statusbar"
        aria-hidden="true"
      >
        <span>9:41</span>
        <span class="statusbar__icons">● ▰</span>
      </div>

      <!-- 본문 -->
      <main class="body body--no-appbar nav-body">

        <!-- =================================
             1. 방향 안내
        ================================== -->

        <div class="turn">

          <div class="turn__icon">
            ${icon('turnLeft')}
          </div>

          <div class="nav-turn-text">

            <div class="turn__main">
              150m 후 좌회전
            </div>

            <div class="turn__sub">
              성봉로 방면
            </div>

          </div>

        </div>

        <!-- =================================
             2. 지도
        ================================== -->

        <div
          class="map nav-map"
          aria-label="길 안내 지도"
        >

          ${renderNavigationMap(route, facilities, view)}

          <!-- =================================
               수정 1. 재탐색 버튼
          ================================== -->

          <button
            type="button"
            class="map-chip nav-map-chip"
            data-action="reroute"
            aria-label="경로 다시 검색"
          >

            ${icon('refresh')}

            <span>경로 다시 검색</span>

          </button>

          <!-- 오른쪽 지도 기능 -->
          <div class="map-fab">

            <!-- 음성 안내 ON/OFF -->
            <button
              type="button"
              class="fab"
              data-action="toggle-sound"
              aria-label="${
                soundOn
                  ? '음성 안내 상태 끄기'
                  : '음성 안내 상태 켜기'
              }"
              aria-pressed="${soundOn}"
              title="음성 상태 변경"
            >
              ${icon(soundOn ? 'speaker' : 'mute')}
            </button>

            <!-- 지도 초기 위치 -->
            <button
              type="button"
              class="fab"
              data-nav-action="recenter"
              aria-label="지도 초기 위치로 이동"
              title="지도 초기 위치"
            >
              ${icon('crosshair')}
            </button>

            <!-- 긴급전화 -->
            <a
              class="fab fab--sos"
              href="tel:112"
              aria-label="112 경찰 긴급전화 연결"
              title="112 경찰 신고"
            >
              SOS
            </a>

          </div>

          <!-- 지도 확대/축소 -->
          <div class="nav-zoom">

            <button
              type="button"
              class="fab"
              data-action="zoom-in"
              aria-label="지도 확대"
            >
              ${icon('plus')}
            </button>

            <button
              type="button"
              class="fab"
              data-action="zoom-out"
              aria-label="지도 축소"
            >
              ${icon('minus')}
            </button>

          </div>

          <!-- =================================
               3. 길 안내 정보
          ================================== -->

          <div class="nav-stats">

            <!-- 남은 거리 -->
            <div class="nav-stat">

              <div class="nav-stat__label">
                남은 거리
              </div>

              <div class="nav-stat__value">
                ${formatDistance(route.distanceM)}
              </div>

            </div>

            <!-- 예상 소요 시간 -->
            <div class="nav-stat">

              <div class="nav-stat__label">
                예상 소요
              </div>

              <div class="nav-stat__value">
                ${formatMinutes(route.durationMin)}
              </div>

            </div>

            <!-- 안전 점수 -->
            <div class="nav-stat">

              <div class="nav-stat__label">
                안전 점수
              </div>

              <div
                class="nav-stat__value nav-stat__value--safe"
                style="color:${config.color}"
              >
                ${formatScore(route.safetyScore)}
              </div>

            </div>

          </div>

        </div>

        <!-- =================================
             4. 위험 구간 알림
        ================================== -->

        ${
          showWarning
            ? `
              <div
                class="alert nav-alert"
                role="status"
              >

                <!-- 수정 3. 빨간색 아이콘 -->
                <div class="alert__icon">
                  ${icon('warning')}
                </div>

                <div class="nav-alert-content">

                  <div class="alert__title">
                    위험 구간 알림
                  </div>

                  <div class="alert__desc">
                    ${escapeHtml(
                      warning.description ??
                      '경로 주변에 주의 구간이 있습니다.'
                    )}
                  </div>

                </div>

                <button
                  type="button"
                  class="icon-btn"
                  data-action="close-warning"
                  aria-label="위험 알림 닫기"
                >
                  ${icon('close')}
                </button>

              </div>
            `
            : ''
        }

      </main>

      <!-- =================================
           수정 2. 안내 종료 아이콘 삭제
      ================================== -->

      <div class="cta">

        <button
          type="button"
          class="btn btn--secondary"
          data-action="end-navigation"
        >
          안내 종료
        </button>

      </div>

      <!-- 홈 인디케이터 -->
      <div
        class="home-indicator"
        aria-hidden="true"
      ></div>

    </section>
  `;
}
