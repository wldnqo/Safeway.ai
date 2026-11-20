
import '../styles/navigation.css';

// =========================================================
// 1. 선택 경로별 설정
// =========================================================

const NAV_ROUTES = {
  recommended: {
    name: '추천 경로',
    color: '#3E9B35',
    path: 'M150 465V355H93V245H240V94'
  },

  shortest: {
    name: '최단 거리',
    color: '#C2501F',
    path: 'M150 465L210 355L240 245V94'
  },

  safest: {
    name: '최대 안전',
    color: '#C98F00',
    path: 'M150 465H77V320H77V200H240V94'
  }
};

// =========================================================
// 2. 테스트용 시설물 및 위험 구간
// =========================================================

// 백엔드에 facilities가 아직 없을 때만 사용.
// 실제 시설물의 위치를 의미하지 않음.

const DEMO_FACILITIES = {
  recommended: [
    { type: 'cctv', x: 93, y: 355 },
    { type: 'streetlight', x: 170, y: 245 },
    {
      type: 'warning',
      x: 260,
      y: 210,
      description: '200m 앞 어두운 골목이 인접합니다.'
    }
  ],

  shortest: [
    { type: 'cctv', x: 210, y: 355 },
    {
      type: 'warning',
      x: 240,
      y: 235,
      description: '200m 앞 주의 구간이 있습니다.'
    }
  ],

  safest: [
    { type: 'cctv', x: 77, y: 320 },
    { type: 'streetlight', x: 120, y: 200 },
    { type: 'streetlight', x: 240, y: 150 }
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
  const distance = Number(value);

  if (!Number.isFinite(distance) || distance < 0) {
    return '--';
  }

  if (distance >= 1000) {
    return `${Number((distance / 1000).toFixed(1))}km`;
  }

  return `${Math.round(distance)}m`;
}

function formatMinutes(value) {
  const minutes = Number(value);

  return Number.isFinite(minutes) && minutes >= 0
    ? `${Math.round(minutes)}분`
    : '--';
}

function formatScore(value) {
  const score = Number(value);

  return Number.isFinite(score) && score >= 0
    ? `${Math.round(score)}점`
    : '--';
}

// =========================================================
// 4. 아이콘 생성
// =========================================================

function icon(name) {
  const paths = {
    turnLeft: `
      <path d="M9 14L4 9L9 4"/>
      <path d="M4 9H13C17 9 20 12 20 16V20"/>
    `,

    speaker: `
      <path d="M11 5L6 9H3V15H6L11 19Z"/>
      <path d="M15 9C17 11 17 13 15 15"/>
      <path d="M18 6C22 10 22 14 18 18"/>
    `,

    mute: `
      <path d="M11 5L6 9H3V15H6L11 19Z"/>
      <path d="M16 9L21 15"/>
      <path d="M21 9L16 15"/>
    `,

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

    refresh: `
      <path d="M20 7V12H15"/>
      <path d="M4 17V12H9"/>
      <path d="M6 9A7 7 0 0 1 18.5 7L20 12"/>
      <path d="M18 15A7 7 0 0 1 5.5 17L4 12"/>
    `,

    plus: `
      <path d="M12 5V19"/>
      <path d="M5 12H19"/>
    `,

    minus: `
      <path d="M5 12H19"/>
    `,

    warning: `
      <path d="M12 3L22 21H2Z"/>
      <path d="M12 9V14"/>
      <path d="M12 18H12.01"/>
    `,

    close: `
      <path d="M18 6L6 18"/>
      <path d="M6 6L18 18"/>
    `,

    stop: `
      <rect x="5" y="5" width="14" height="14" rx="2"/>
    `
  };

  return `
    <svg
      class="i"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      ${paths[name] ?? ''}
    </svg>
  `;
}

// =========================================================
// 5. 선택된 경로 정보 가져오기
// =========================================================

function getSelectedRoute(state) {
  const routes = Array.isArray(state.routes)
    ? state.routes
    : [];

  const selected = routes.find(
    route => route.id === state.selectedRouteId
  );

  if (selected) {
    return selected;
  }

  // 화면을 단독으로 테스트할 때 사용하는 예시
  return {
    id: 'recommended',
    name: 'AI 추천 경로',
    distanceM: 780,
    durationMin: 11,
    safetyScore: 92,
    facilities: undefined
  };
}

// =========================================================
// 6. 선택 경로의 시설물 가져오기
// =========================================================

function getFacilities(route) {
  // 추후 백엔드가 전달하는 경로별 시설물
  if (Array.isArray(route.facilities)) {
    return route.facilities;
  }

  // 백엔드 미연결 시 시연용 시설물
  return DEMO_FACILITIES[route.id] ?? [];
}

// =========================================================
// 7. 지도 시설물 SVG 아이콘
// =========================================================

// 시설물 종류는 아이콘 모양을 결정.
// 색상은 선택한 경로의 색상으로 표시.
//
// 현재 x, y는 시연용 SVG 좌표.
// 실제 지도에서는 위도·경도 변환 필요.

function renderFacility(facility, color) {
  const x = Number(facility.x);
  const y = Number(facility.y);

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return '';
  }

  // CCTV
  if (facility.type === 'cctv') {
    return `
      <g transform="translate(${x} ${y})"
         class="nav-map-facility"
         style="color:${color}">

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

  // 가로등 — 이전에 확정한 작은 태양 아이콘
  if (facility.type === 'streetlight') {
    return `
      <g transform="translate(${x} ${y})"
         class="nav-map-facility"
         style="color:${color}">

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

  // 주의 구간 — 아이콘은 경로 색상,
  // 지도 위험 영역은 별도의 경고색으로 표현
  if (facility.type === 'warning') {
    return `
      <g transform="translate(${x} ${y})"
         class="nav-map-facility"
         style="color:${color}">

        <circle
          r="14"
          fill="currentColor"
          stroke="#FFFFFF"
          stroke-width="2.8"
        />

        <path
          d="M0 -8L8 7H-8Z"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="1.8"
          stroke-linejoin="round"
        />

        <path
          d="M0 -3V2"
          stroke="#FFFFFF"
          stroke-width="1.8"
          stroke-linecap="round"
        />

        <circle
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
// 8. 현재 지도 확대·이동 상태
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
// 9. 길 안내 지도 생성
// =========================================================

function renderNavigationMap(route, facilities, view) {
  const routeConfig =
    NAV_ROUTES[route.id] ?? NAV_ROUTES.recommended;

  const color = routeConfig.color;

  const hasWarning = facilities.some(
    facility => facility.type === 'warning'
  );

  return `
    <svg
      class="route-map-svg nav-map-svg"
      viewBox="0 0 360 510"
      preserveAspectRatio="none"
      data-zoom="${view.zoom}"
      data-pan-x="${view.panX}"
      data-pan-y="${view.panY}"
      style="transform:scale(${view.zoom});"
      aria-label="길 안내 지도 시연"
    >

      <defs>
        <!-- 반복되는 도시 블록 패턴 -->
        <pattern
          id="nav-city-pattern"
          width="94"
          height="104"
          patternUnits="userSpaceOnUse"
        >
          <rect
            width="94"
            height="104"
            fill="#FFFFFF"
          />

          <rect
            x="9"
            y="9"
            width="76"
            height="86"
            rx="4"
            fill="#E1E5DE"
          />
        </pattern>
      </defs>

      <!-- 사용자가 드래그할 지도 내용 -->
      <g
        class="nav-map-scene"
        transform="translate(${view.panX} ${view.panY})"
      >

        <!-- 지도 배경 -->
        <rect
          x="-1000"
          y="-1000"
          width="2500"
          height="2500"
          fill="url(#nav-city-pattern)"
        />

        <!-- 공원 -->
        <rect
          x="95"
          y="92"
          width="75"
          height="90"
          rx="5"
          fill="#D5E9C9"
        />

        <rect
          x="190"
          y="320"
          width="75"
          height="85"
          rx="5"
          fill="#D5E9C9"
        />

        <!-- 주요 도로 -->
        <g
          fill="none"
          stroke="#FFFFFF"
          stroke-width="13"
        >
          <path d="
            M75 -100V700
            M162 -100V700
            M258 -100V700
          "/>

          <path d="
            M-100 94H600
            M-100 200H600
            M-100 306H600
            M-100 410H600
          "/>
        </g>

        <!-- 주의 구간 영역 -->
        ${
          hasWarning
            ? `
              <rect
                x="205"
                y="165"
                width="105"
                height="112"
                rx="13"
                fill="#E8834F"
                fill-opacity=".12"
                stroke="#E8834F"
                stroke-width="2"
                stroke-dasharray="6 5"
              />

              <rect
                x="211"
                y="140"
                width="92"
                height="23"
                rx="10"
                fill="#C2501F"
              />

              <text
                x="257"
                y="155"
                text-anchor="middle"
                fill="#FFFFFF"
                font-size="11"
                font-weight="700"
              >
                위험 구간
              </text>
            `
            : ''
        }

        <!-- 선택 경로 외곽선 -->
        <path
          d="${routeConfig.path}"
          fill="none"
          stroke="${color}"
          stroke-width="16"
          stroke-opacity=".16"
          stroke-linejoin="round"
          stroke-linecap="round"
        />

        <!-- 선택 경로 중심선 -->
        <path
          d="${routeConfig.path}"
          fill="none"
          stroke="${color}"
          stroke-width="6"
          stroke-linejoin="round"
          stroke-linecap="round"
        />

        <!-- 선택 경로에 포함된 시설물 -->
        <g class="nav-facilities">
          ${facilities.map(facility =>
            renderFacility(facility, color)
          ).join('')}
        </g>

        <!-- 현재 위치 외곽 -->
        <circle
          cx="150"
          cy="465"
          r="25"
          fill="${color}"
          fill-opacity=".16"
        />

        <!-- 현재 위치 원 -->
        <circle
          cx="150"
          cy="465"
          r="15"
          fill="${color}"
          stroke="#FFFFFF"
          stroke-width="3"
        />

        <!-- 이동 방향 화살표 -->
        <path
          d="M150 454L143 473L150 468L157 473Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          stroke-width="1"
          stroke-linejoin="round"
        />

      </g>
    </svg>
  `;
}

// =========================================================
// 10. 지도 상하좌우 드래그 및 현재 위치 복귀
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

  svg.addEventListener('pointerdown', event => {
    if (
      event.pointerType === 'mouse' &&
      event.button !== 0
    ) {
      return;
    }

    dragging = true;

    startX = event.clientX;
    startY = event.clientY;

    initialPanX = Number(svg.dataset.panX || 0);
    initialPanY = Number(svg.dataset.panY || 0);

    const rect = svg.getBoundingClientRect();

    if (!rect.width || !rect.height) {
      dragging = false;
      return;
    }

    scaleX = 360 / rect.width;
    scaleY = 510 / rect.height;

    svg.classList.add('is-panning');
    svg.setPointerCapture(event.pointerId);

    event.preventDefault();
  });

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

  // 현재 위치 버튼: 시연용 초기 지도 위치로 복귀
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
  const routeConfig =
    NAV_ROUTES[route.id] ?? NAV_ROUTES.recommended;

  const facilities = getFacilities(route);

  const warning = facilities.find(
    facility => facility.type === 'warning'
  );

  const showWarning =
    state.warningVisible && Boolean(warning);

  const view = readMapView();

  const soundOn = state.soundEnabled === true;

  // HTML 삽입 후 지도 이벤트 연결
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
      <div class="statusbar" aria-hidden="true">
        <span>9:41</span>
        <span class="statusbar__icons">● ▰</span>
      </div>

      <!-- 본문: 상단바 없이 시작 -->
      <main class="body body--no-appbar nav-body">

        <!-- =================================
             1. 방향 안내 배너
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
             2. 길 안내 지도
        ================================== -->

        <div
          class="map nav-map"
          aria-label="길 안내 지도"
        >

          ${renderNavigationMap(route, facilities, view)}

          
          <!-- 지도 위 경로 다시 검색 버튼 -->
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

            <!-- 음성 안내 상태 전환 -->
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
              title="음성 안내 상태 (시연)"
            >
              ${icon(soundOn ? 'speaker' : 'mute')}
            </button>

            <!-- 초기 위치로 복귀 -->
            <button
              type="button"
              class="fab"
              data-nav-action="recenter"
              aria-label="지도 초기 위치로 이동"
              title="지도 초기 위치"
            >
              ${icon('crosshair')}
            </button>

            <!-- SOS: 모바일 전화 앱 열기 -->
            <a
              class="fab fab--sos"
              href="tel:112"
              aria-label="112 경찰 긴급전화 연결"
              title="112 경찰 신고"
            >
              SOS
            </a>

          </div>

          <!-- 지도 확대·축소 -->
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

          <!-- 남은 거리 / 시간 / 안전 점수 -->
          <div class="nav-stats">

            <div class="nav-stat">
              <div class="nav-stat__label">
                남은 거리
              </div>
              <div class="nav-stat__value">
                ${formatDistance(route.distanceM)}
              </div>
            </div>

            <div class="nav-stat">
              <div class="nav-stat__label">
                예상 소요
              </div>
              <div class="nav-stat__value">
                ${formatMinutes(route.durationMin)}
              </div>
            </div>

            <div class="nav-stat">
              <div class="nav-stat__label">
                안전 점수
              </div>
              <div class="nav-stat__value nav-stat__value--safe">
                ${formatScore(route.safetyScore)}
              </div>
            </div>

          </div>

        </div>

        <!-- =================================
             3. 위험 구간 알림
        ================================== -->

        ${
          showWarning
            ? `
              <div
                class="alert nav-alert"
                role="status"
              >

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
           4. 하단 안내 종료 버튼
      ================================== -->

      <div class="cta">

        <button
          type="button"
          class="btn btn--secondary"
          data-action="end-navigation"
        >
          ${icon('stop')}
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
