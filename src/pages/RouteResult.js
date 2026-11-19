
import '../styles/routeResult.css';

// =========================================================
// 1. 경로별 설정
// =========================================================

const ROUTE_TYPES = {
  recommended: {
    cssClass: 'rc--rec',
    mapId: 'rec',
    title: '추천 경로',
    badge: '안전',
    color: '#3E9B35'
  },

  shortest: {
    cssClass: 'rc--short',
    mapId: 'short',
    title: '최단 거리',
    badge: '주의',
    color: '#C2501F'
  },

  safest: {
    cssClass: 'rc--max',
    mapId: 'max',
    title: '최대 안전',
    badge: '안전',
    color: '#C98F00'
  }
};

// =========================================================
// 2. 공통 함수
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

// =========================================================
// 3. 공통 SVG 아이콘
// =========================================================

function icon(name) {
  const paths = {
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
    `,

    sun: `
      <circle cx="12" cy="12" r="4"/>
      <path d="
        M12 2v2 M12 20v2
        M2 12h2 M20 12h2
        M4.93 4.93l1.42 1.42
        M17.65 17.65l1.42 1.42
        M4.93 19.07l1.42-1.42
        M17.65 6.35l1.42-1.42
      "/>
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
// 4. 경로 카드 배경 워터마크
// =========================================================

function renderWatermark(routeId) {
  let shape = '';

  if (routeId === 'recommended') {
    shape = `
      <path d="
        M46 8L80 22V47
        C80 70 66 86 46 96
        C26 86 12 70 12 47V22Z
      "/>
    `;
  }

  if (routeId === 'shortest') {
    shape = `
      <path d="M46 8L90 88H2Z"/>
      <path d="M46 35V60"/>
      <circle cx="46" cy="73" r="2"/>
    `;
  }

  if (routeId === 'safest') {
    shape = `
      <circle cx="46" cy="48" r="20"/>
      <path d="
        M46 3V17 M46 79V93
        M1 48H15 M77 48H91
        M14 16L24 26 M68 70L78 80
        M14 80L24 70 M68 26L78 16
      "/>
    `;
  }

  return `
    <svg
      class="rcard__wm"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      ${shape}
    </svg>
  `;
}

// =========================================================
// 5. 시연용 경로 데이터
// =========================================================

// 백엔드 연결 전 사용하는 임시 SVG 경로

const DEMO_PATHS = [
  {
    id: 'rec',
    routeId: 'recommended',
    d: 'M68 450V385H170V285H260V178H315V65'
  },

  {
    id: 'short',
    routeId: 'shortest',
    d: 'M68 450L315 65',
    dash: '7 5'
  },

  {
    id: 'max',
    routeId: 'safest',
    d: 'M68 450V385H25V285H68V178H170V65H315'
  }
];

// =========================================================
// 6. 시연용 시설물 데이터
// =========================================================

// 색상은 저장하지 않음.
// 시설물 모양은 type으로 결정하고,
// 색상은 해당 시설물이 속한 경로에서 가져옴.

const DEMO_FACILITIES = {
  recommended: [
    { type: 'cctv', x: 170, y: 385 },
    { type: 'cctv', x: 315, y: 178 },
    { type: 'streetlight', x: 68, y: 385 },
    { type: 'streetlight', x: 260, y: 285 },
    { type: 'warning', x: 260, y: 220 }
  ],

  shortest: [
    { type: 'cctv', x: 160, y: 306 },
    { type: 'streetlight', x: 265, y: 143 },
    { type: 'warning', x: 205, y: 237 }
  ],

  safest: [
    { type: 'cctv', x: 68, y: 285 },
    { type: 'cctv', x: 170, y: 178 },
    { type: 'streetlight', x: 25, y: 385 },
    { type: 'streetlight', x: 170, y: 65 },
    { type: 'warning', x: 68, y: 178 }
  ]
};

// =========================================================
// 7. 경로별 시설물 가져오기
// =========================================================

function getRouteFacilities(state, routeId) {
  const route = state.routes?.find(
    item => item.id === routeId
  );

  // 백엔드의 경로별 시설물 우선
  if (Array.isArray(route?.facilities)) {
    return route.facilities;
  }

  // 공통 지도 시설물이 제공된 경우
  if (Array.isArray(state.mapFacilities)) {
    return state.mapFacilities.filter(facility => {
      if (!Array.isArray(facility.routeIds)) {
        return true;
      }

      return facility.routeIds.includes(routeId);
    });
  }

  // 백엔드 연결 전 시연용 데이터
  return DEMO_FACILITIES[routeId] ?? [];
}

// =========================================================
// 8. 시설물 아이콘 생성
// =========================================================

// type: 시설물 모양을 결정
// routeColor: 해당 경로의 색상을 결정

function renderFacility(facility, routeColor) {
  const x = Number(facility.x);
  const y = Number(facility.y);

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return '';
  }

  // ---------------------------------
  // CCTV 아이콘
  // ---------------------------------

  if (facility.type === 'cctv') {
    return `
      <g
        class="map-facility map-facility--cctv"
        transform="translate(${x} ${y})"
        color="${routeColor}"
      >

        <!-- 원형 테두리 -->
        <circle
          r="15"
          fill="#FFFFFF"
          stroke="currentColor"
          stroke-width="3"
        />

        <!-- CCTV 카메라 -->
        <g
          transform="translate(-12 -12)"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >

          <!-- 카메라 몸체 -->
          <path d="M3 9L15 6L18 13L6 16Z"/>

          <!-- 렌즈 -->
          <path d="M17 9L21 8L22 12L18 13"/>

          <!-- 거치대 -->
          <path d="M10 15L12 20"/>
          <path d="M7 20H17"/>

        </g>

      </g>
    `;
  }

  // ---------------------------------
  // 가로등 아이콘 — 크기 및 여백 수정
  // ---------------------------------

  if (facility.type === 'streetlight') {
    return `
      <g
        class="map-facility map-facility--streetlight"
        transform="translate(${x} ${y})"
        color="${routeColor}"
      >

        <!-- 바깥 원: 기존 크기 유지 -->
        <circle
          r="15"
          fill="#FFFFFF"
          stroke="currentColor"
          stroke-width="3"
        />

        <!--
          태양형 가로등 아이콘

          수정 사항:
          1. 중심 원 반지름 4.5 → 3
          2. 빛살 길이 축소
          3. 바깥 원과 태양 사이 여백 확보
          4. 색상은 해당 경로의 currentColor
        -->

        <g
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        >

          <!-- 작은 중심 원 -->
          <circle
            cx="0"
            cy="0"
            r="3"
          />

          <!-- 위 -->
          <path d="M0 -9.3V-6.3"/>

          <!-- 아래 -->
          <path d="M0 6.3V9.3"/>

          <!-- 왼쪽 -->
          <path d="M-9.3 0H-6.3"/>

          <!-- 오른쪽 -->
          <path d="M6.3 0H9.3"/>

          <!-- 왼쪽 위 -->
          <path d="M-6.6 -6.6L-4.5 -4.5"/>

          <!-- 오른쪽 위 -->
          <path d="M6.6 -6.6L4.5 -4.5"/>

          <!-- 왼쪽 아래 -->
          <path d="M-6.6 6.6L-4.5 4.5"/>

          <!-- 오른쪽 아래 -->
          <path d="M6.6 6.6L4.5 4.5"/>

        </g>

      </g>
    `;
  }

  // ---------------------------------
  // 주의 구간 아이콘
  // ---------------------------------

  if (facility.type === 'warning') {
    return `
      <g
        class="map-facility map-facility--warning"
        transform="translate(${x} ${y})"
        color="${routeColor}"
      >

        <!-- 경로 색상 원 -->
        <circle
          r="15"
          fill="currentColor"
          stroke="#FFFFFF"
          stroke-width="3"
        />

        <!-- 경고 삼각형 -->
        <path
          d="M0 -9L9 7H-9Z"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linejoin="round"
        />

        <!-- 느낌표 -->
        <path
          d="M0 -3V2"
          stroke="#FFFFFF"
          stroke-width="2"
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
// 9. 모든 경로의 시설물 표시
// =========================================================

// 선택된 경로: 진하게
// 선택되지 않은 경로: 연하게
// 색상은 시설물 종류가 아닌 경로에 따라 적용

function renderAllFacilities(state, selectedId) {
  const routeIds = [
    'recommended',
    'shortest',
    'safest'
  ];

  // 선택된 경로를 마지막에 표시
  const sortedRouteIds = [...routeIds].sort(
    (a, b) =>
      Number(a === selectedId) -
      Number(b === selectedId)
  );

  return sortedRouteIds.map(routeId => {
    const type = ROUTE_TYPES[routeId];

    if (!type) return '';

    const routeExists = state.routes?.some(
      route => route.id === routeId
    );

    if (!routeExists) return '';

    const facilities = getRouteFacilities(
      state,
      routeId
    );

    const isSelected = routeId === selectedId;

    return `
      <g
        class="facility-route-group"
        data-facility-route="${routeId}"
        opacity="${isSelected ? 1 : 0.45}"
      >

        ${facilities.map(facility =>
          renderFacility(facility, type.color)
        ).join('')}

      </g>
    `;
  }).join('');
}

// =========================================================
// 10. 시연용 SVG 지도
// =========================================================

function renderMap(state, selectedId, view) {
  const selectedMap =
    ROUTE_TYPES[selectedId]?.mapId ?? 'rec';

  // 선택 경로를 맨 위에 그리기
  const sortedPaths = [...DEMO_PATHS].sort(
    (a, b) =>
      Number(a.id === selectedMap) -
      Number(b.id === selectedMap)
  );

  return `
    <svg
      class="route-map-svg"
      viewBox="0 0 360 500"
      preserveAspectRatio="none"
      data-zoom="${view.zoom}"
      data-pan-x="${view.panX}"
      data-pan-y="${view.panY}"
      style="transform: scale(${view.zoom});"
      aria-label="경로 비교 지도"
    >

      <!-- 지도 배경 패턴 -->
      <defs>
        <pattern
          id="route-city-blocks"
          width="90"
          height="112"
          patternUnits="userSpaceOnUse"
        >

          <rect
            width="90"
            height="112"
            fill="#FFFFFF"
          />

          <rect
            x="9"
            y="9"
            width="73"
            height="94"
            rx="4"
            fill="#E1E5DE"
          />

          <rect
            x="14"
            y="14"
            width="63"
            height="84"
            rx="4"
            fill="#D5E8CA"
            opacity=".22"
          />

        </pattern>
      </defs>

      <!-- 이동 가능한 지도 전체 -->
      <g
        class="route-map-scene"
        transform="translate(${view.panX} ${view.panY})"
      >

        <!-- 넓은 지도 배경 -->
        <rect
          x="-1000"
          y="-1000"
          width="2500"
          height="2500"
          fill="#FFFFFF"
        />

        <rect
          x="-1000"
          y="-1000"
          width="2500"
          height="2500"
          fill="url(#route-city-blocks)"
        />

        <!-- 공원 -->
        <rect
          x="90"
          y="80"
          width="70"
          height="90"
          rx="5"
          fill="#D5E9C9"
        />

        <rect
          x="270"
          y="290"
          width="70"
          height="90"
          rx="5"
          fill="#D5E9C9"
        />

        <!-- 도로 -->
        <g
          fill="none"
          stroke="#FFFFFF"
          stroke-width="13"
        >
          <path d="
            M68 -100V700
            M170 -100V700
            M260 -100V700
            M315 -100V700
          "/>

          <path d="
            M-100 65H600
            M-100 178H600
            M-100 285H600
            M-100 385H600
          "/>
        </g>

        <!-- 경로선 3종 -->
        <g
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        >

          ${sortedPaths.map(route => {
            const routeColor =
              ROUTE_TYPES[route.routeId]?.color
              ?? '#3E9B35';

            return `
              <g class="rt rt--${route.id}">

                <!-- 선택 경로 외곽 -->
                <path
                  class="rt-glow"
                  d="${route.d}"
                  stroke="${routeColor}"
                  stroke-width="15"
                  stroke-opacity=".22"
                />

                <!-- 경로선 -->
                <path
                  d="${route.d}"
                  stroke="${routeColor}"
                  stroke-width="5"
                  ${
                    route.dash
                      ? `stroke-dasharray="${route.dash}"`
                      : ''
                  }
                />

              </g>
            `;
          }).join('')}

        </g>

        <!--
          시설물:
          CCTV, 태양형 가로등, 주의구간

          시설물 종류 = 아이콘 모양
          시설물 소속 경로 = 아이콘 색상
        -->
        <g class="route-map-facilities">
          ${renderAllFacilities(state, selectedId)}
        </g>

        <!-- 출발점 -->
        <circle
          cx="68"
          cy="450"
          r="10"
          fill="#FFFFFF"
        />

        <circle
          cx="68"
          cy="450"
          r="6"
          fill="#2B6CB0"
        />

        <!-- 도착점 -->
        <path
          d="
            M315 45
            C303 45 296 53 296 64
            C296 79 315 94 315 94
            C315 94 334 79 334 64
            C334 53 327 45 315 45Z
          "
          fill="#E03A3A"
          stroke="#FFFFFF"
          stroke-width="3"
        />

        <circle
          cx="315"
          cy="63"
          r="5"
          fill="#FFFFFF"
        />

      </g>
    </svg>
  `;
}

// =========================================================
// 11. 경로 카드 생성
// =========================================================

function renderRouteCard(route, selectedId) {
  const type = ROUTE_TYPES[route.id];

  if (!type) return '';

  const isSelected = route.id === selectedId;

  const time = Number(route.durationMin);
  const distance = Number(route.distanceM);
  const score = Number(route.safetyScore);

  const timeText = Number.isFinite(time)
    ? time
    : '-';

  const distanceText = Number.isFinite(distance)
    ? distance >= 1000
      ? `${Number((distance / 1000).toFixed(1))}km`
      : `${distance}m`
    : '-';

  const scoreText = Number.isFinite(score)
    ? score
    : '-';

  const smallIcon =
    route.id === 'recommended'
      ? 'shield'
      : route.id === 'shortest'
        ? 'alert'
        : 'sun';

  return `
    <button
      type="button"
      class="rcard ${type.cssClass} ${
        isSelected ? 'is-selected' : ''
      }"
      data-action="select-route"
      data-route-id="${route.id}"
      aria-pressed="${isSelected}"
    >

      <!-- 카드 배경 워터마크 -->
      ${renderWatermark(route.id)}

      <!-- 경로명 및 안전 점수 -->
      <div class="rcard__head">

        <span class="rcard__name">

          <span class="rcard__check">
            ${icon('check')}
          </span>

          ${type.title}

        </span>

        <span class="rbadge">
          ${type.badge} ${scoreText}점
        </span>

      </div>

      <!-- 예상 시간 -->
      <div class="rcard__time">

        ${timeText}분

        <small>
          (${distanceText})
        </small>

      </div>

      <!-- 경로 특징 -->
      <div class="rcard__note">

        ${icon(smallIcon)}

        <span>
          ${escapeHtml(route.description)}
        </span>

      </div>

    </button>
  `;
}

// =========================================================
// 12. 지도 상하좌우 드래그
// =========================================================

function initializeMapPan(screen) {
  const svg = screen.querySelector(
    '.route-map-svg'
  );

  const scene = screen.querySelector(
    '.route-map-scene'
  );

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

    initialPanX = Number(
      svg.dataset.panX || 0
    );

    initialPanY = Number(
      svg.dataset.panY || 0
    );

    const rect = svg.getBoundingClientRect();

    scaleX = 360 / rect.width;
    scaleY = 500 / rect.height;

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
}

// =========================================================
// 13. 경로 카드 가로 스크롤 및 자동 선택
// =========================================================

function initializeRouteSlider(screen) {
  const slider = screen.querySelector(
    '[data-route-slider]'
  );

  const thumb = screen.querySelector(
    '.rbar__thumb'
  );

  if (!slider || !thumb) return;

  const cards = Array.from(
    slider.querySelectorAll('.rcard')
  );

  let dragging = false;
  let moved = false;
  let userScrolling = false;
  let suppressClick = false;

  let startX = 0;
  let initialScroll = 0;
  let selectTimer = null;

  // ---------------------------------
  // 진행 막대 갱신
  // ---------------------------------

  function updateProgressBar() {
    const totalWidth = slider.scrollWidth;
    const visibleWidth = slider.clientWidth;

    if (!totalWidth || !visibleWidth) return;

    const maxScroll = Math.max(
      0,
      totalWidth - visibleWidth
    );

    const visibleRatio = Math.min(
      1,
      visibleWidth / totalWidth
    );

    const progress = maxScroll > 0
      ? clamp(
          slider.scrollLeft / maxScroll,
          0,
          1
        )
      : 0;

    const thumbWidth = visibleRatio * 100;

    thumb.style.width = `${thumbWidth}%`;
    thumb.style.left = `${
      progress * (100 - thumbWidth)
    }%`;
  }

  // ---------------------------------
  // 스크롤 위치에서 가까운 카드 선택
  // ---------------------------------

  function selectNearestCard() {
    if (!slider.isConnected || !userScrolling) {
      return;
    }

    const sliderRect =
      slider.getBoundingClientRect();

    const sliderCenter =
      (sliderRect.left + sliderRect.right) / 2;

    let nearestCard = null;
    let minDistance = Infinity;

    cards.forEach(card => {
      const rect = card.getBoundingClientRect();

      const cardCenter =
        (rect.left + rect.right) / 2;

      const distance = Math.abs(
        cardCenter - sliderCenter
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestCard = card;
      }
    });

    userScrolling = false;

    if (!nearestCard) return;

    if (
      nearestCard.getAttribute('aria-pressed')
      !== 'true'
    ) {
      // main.js의 select-route 이벤트 실행
      nearestCard.click();
    }
  }

  function scheduleSelection() {
    clearTimeout(selectTimer);

    selectTimer = setTimeout(() => {
      selectNearestCard();
    }, 200);
  }

  // ---------------------------------
  // 기본 스크롤 이벤트
  // ---------------------------------

  slider.addEventListener(
    'scroll',
    () => {
      updateProgressBar();

      if (userScrolling && !dragging) {
        scheduleSelection();
      }
    },
    { passive: true }
  );

  // ---------------------------------
  // PC 마우스 드래그
  // ---------------------------------

  function onMouseMove(event) {
    if (!dragging) return;

    const deltaX = event.clientX - startX;

    if (Math.abs(deltaX) > 5) {
      moved = true;
      userScrolling = true;
    }

    if (!moved) return;

    event.preventDefault();

    slider.scrollLeft =
      initialScroll - deltaX;

    updateProgressBar();
  }

  function onMouseUp() {
    if (!dragging) return;

    dragging = false;

    slider.classList.remove('is-dragging');
    slider.style.scrollSnapType = '';

    window.removeEventListener(
      'mousemove',
      onMouseMove
    );

    window.removeEventListener(
      'mouseup',
      onMouseUp
    );

    if (moved) {
      suppressClick = true;

      setTimeout(() => {
        suppressClick = false;
      }, 80);

      scheduleSelection();
    }

    moved = false;
  }

  slider.addEventListener(
    'mousedown',
    event => {
      if (event.button !== 0) return;

      dragging = true;
      moved = false;

      startX = event.clientX;
      initialScroll = slider.scrollLeft;

      slider.classList.add('is-dragging');
      slider.style.scrollSnapType = 'none';

      window.addEventListener(
        'mousemove',
        onMouseMove
      );

      window.addEventListener(
        'mouseup',
        onMouseUp
      );
    }
  );

  // 드래그 후 의도하지 않은 카드 클릭 방지
  slider.addEventListener(
    'click',
    event => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  // ---------------------------------
  // 모바일 스와이프
  // ---------------------------------

  slider.addEventListener(
    'touchstart',
    () => {
      userScrolling = true;
    },
    { passive: true }
  );

  slider.addEventListener(
    'touchend',
    () => {
      scheduleSelection();
    },
    { passive: true }
  );

  // ---------------------------------
  // PC 마우스 휠
  // ---------------------------------

  slider.addEventListener(
    'wheel',
    event => {
      userScrolling = true;

      if (
        Math.abs(event.deltaY) >
        Math.abs(event.deltaX)
      ) {
        event.preventDefault();
        slider.scrollLeft += event.deltaY;
      }

      updateProgressBar();
      scheduleSelection();
    },
    { passive: false }
  );

  // 최초 진행 막대 계산
  updateProgressBar();
}

// =========================================================
// 14. RouteResult 화면 전체
// =========================================================

export function renderRouteResult(state) {
  const routes = Array.isArray(state.routes)
    ? state.routes.filter(
        route => ROUTE_TYPES[route.id]
      )
    : [];

  const selectedId = routes.some(
    route => route.id === state.selectedRouteId
  )
    ? state.selectedRouteId
    : routes[0]?.id;

  const selectedMap =
    ROUTE_TYPES[selectedId]?.mapId ?? 'rec';

  // 이전 지도 확대·이동 상태 보존
  const oldSvg = document.querySelector(
    '#app .route-result-screen .route-map-svg'
  );

  const oldZoom = Number(
    oldSvg?.dataset.zoom ?? 1
  );

  const oldPanX = Number(
    oldSvg?.dataset.panX ?? 0
  );

  const oldPanY = Number(
    oldSvg?.dataset.panY ?? 0
  );

  const view = {
    zoom: Number.isFinite(oldZoom)
      ? clamp(oldZoom, 1, 2)
      : 1,

    panX: Number.isFinite(oldPanX)
      ? oldPanX
      : 0,

    panY: Number.isFinite(oldPanY)
      ? oldPanY
      : 0
  };

  // HTML 삽입 후 이벤트 연결
  requestAnimationFrame(() => {
    const screen = document.querySelector(
      '#app .route-result-screen'
    );

    if (!screen) return;

    initializeMapPan(screen);
    initializeRouteSlider(screen);
  });

  return `
    <section
      class="screen screen--white route-result-screen"
      data-route="${selectedMap}"
    >

      <!-- 상단 상태바 -->
      <div
        class="statusbar"
        aria-hidden="true"
      >
        <span>9:41</span>
        <span class="statusbar__icons">● ▰</span>
      </div>

      <!-- 상단 헤더 -->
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

      <!-- 본문 -->
      <main class="body route-result-body">

        <!-- 지도 -->
        <div
          class="map route-result-map"
          aria-label="경로 비교 지도"
        >

          ${renderMap(state, selectedId, view)}

          <!-- 지도 범례 -->
          <div class="map-legend">

            <div class="map-legend__row">
              <span
                class="swatch"
                style="border-top-color: ${ROUTE_TYPES.recommended.color}"
              ></span>
              추천 경로
            </div>

            <div class="map-legend__row">
              <span
                class="swatch swatch--danger"
                style="border-top-color: ${ROUTE_TYPES.shortest.color}"
              ></span>
              최단 거리
            </div>

            <div class="map-legend__row">
              <span
                class="swatch swatch--max"
                style="border-top-color: ${ROUTE_TYPES.safest.color}"
              ></span>
              최대 안전
            </div>

            <div class="route-map__notice">
              시연용 지도
            </div>

          </div>

          <!-- 지도 확대·축소 -->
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

        <!-- 경로 카드 가로 슬라이드 -->
        ${
          routes.length
            ? `
              <div
                class="rscroll"
                data-route-slider
                aria-label="경로 선택 슬라이드"
              >

                <div class="rtrack">

                  ${routes.map(route =>
                    renderRouteCard(route, selectedId)
                  ).join('')}

                </div>

              </div>

              <!-- 스크롤 진행 막대 -->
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
                목적지를 다시 선택해 주세요.
              </div>
            `
        }

      </main>

      <!-- 하단 안내 시작 버튼 -->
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

      <!-- 홈 인디케이터 -->
      <div
        class="home-indicator"
        aria-hidden="true"
      ></div>

    </section>
  `;
}
