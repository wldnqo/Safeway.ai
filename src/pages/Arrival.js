
import '../styles/arrival.css';

// =========================================================
// 1. 선택한 경로 정보 가져오기
// =========================================================

function getArrivalRoute(state) {
  const routes = Array.isArray(state.routes)
    ? state.routes
    : [];

  // 사용자가 선택한 경로
  const selectedRoute = routes.find(
    route => route.id === state.selectedRouteId
  );

  if (selectedRoute) {
    return selectedRoute;
  }

  // 선택한 경로가 없으면 추천 경로 확인
  const recommendedRoute = routes.find(
    route => route.id === 'recommended'
  );

  if (recommendedRoute) {
    return recommendedRoute;
  }

  // 06번 화면 단독 테스트용 데이터
  return {
    id: 'recommended',
    name: 'AI 추천 경로',
    durationMin: 11,
    distanceM: 780,
    safetyScore: 92
  };
}

// =========================================================
// 2. 데이터 표시 형식
// =========================================================

function formatDuration(value) {
  if (value == null || value === '') {
    return '--';
  }

  const minutes = Number(value);

  if (!Number.isFinite(minutes) || minutes < 0) {
    return '--';
  }

  return `${Math.round(minutes)}분`;
}

function formatDistance(value) {
  if (value == null || value === '') {
    return '--';
  }

  const meters = Number(value);

  if (!Number.isFinite(meters) || meters < 0) {
    return '--';
  }

  if (meters >= 1000) {
    return `${Number((meters / 1000).toFixed(1))}km`;
  }

  return `${Math.round(meters)}m`;
}

function formatSafetyScore(value) {
  if (value == null || value === '') {
    return '--';
  }

  const score = Number(value);

  if (!Number.isFinite(score) || score < 0) {
    return '--';
  }

  return `${Math.round(score)}점`;
}

// =========================================================
// 3. SVG 아이콘
// =========================================================

// 완료 체크 아이콘
function renderCheckIcon() {
  return `
    <svg
      class="i"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12L10 17L20 7"/>
    </svg>
  `;
}

// 홈 아이콘
function renderHomeIcon() {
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
      <path d="M3 10L12 3L21 10"/>
      <path d="M5 9V20H19V9"/>
      <path d="M9 20V13H15V20"/>
    </svg>
  `;
}

// =========================================================
// 4. Arrival 화면 렌더링
// =========================================================

export function renderArrival(state) {
  const route = getArrivalRoute(state);

  const duration = formatDuration(
    route.durationMin
  );

  const distance = formatDistance(
    route.distanceM
  );

  const safetyScore = formatSafetyScore(
    route.safetyScore
  );

  return `
    <section
      class="screen screen--white arrival-screen"
    >

      <!-- =================================
           1. 상단 상태바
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
           2. 중앙 콘텐츠
      ================================== -->

      <main class="arrival-body">

        <div class="arrival-content">

          <!-- 완료 체크 아이콘 -->
          <div
            class="success"
            role="img"
            aria-label="안심 귀가 완료"
          >

            <div class="success__core">
              ${renderCheckIcon()}
            </div>

          </div>

          <!-- 완료 제목 -->
          <h1 class="arrival__title">
            안심 귀가 완료
          </h1>

          <!-- 안내 문구 -->
          <p class="arrival__sub">
            안전하게 도착했어요!
          </p>

          <!-- =================================
               3. 이동 결과 요약
          ================================== -->

          <div class="summary">

            <!-- 소요 시간 -->
            <div class="summary__item">

              <div class="summary__label">
                소요 시간
              </div>

              <div class="summary__value">
                ${duration}
              </div>

            </div>

            <!-- 이동 거리 -->
            <div class="summary__item">

              <div class="summary__label">
                이동 거리
              </div>

              <div class="summary__value">
                ${distance}
              </div>

            </div>

            <!-- 안전 점수 -->
            <div class="summary__item">

              <div class="summary__label">
                안전 점수
              </div>

              <div
                class="summary__value
                       summary__value--safe"
              >
                ${safetyScore}
              </div>

            </div>

          </div>

        </div>

      </main>

      <!-- =================================
           4. 하단 홈 버튼

           공통 cta / btn 클래스를
           사용하지 않음
      ================================== -->

      <footer class="arrival-footer">

        <button
          type="button"
          class="arrival-home-btn"
          data-action="home"
        >

          ${renderHomeIcon()}

          <span>홈으로 가기</span>

        </button>

      </footer>

      <!-- =================================
           5. 홈 인디케이터
      ================================== -->

      <div
        class="home-indicator"
        aria-hidden="true"
      ></div>

    </section>
  `;
}
