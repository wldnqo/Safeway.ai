
import '../styles/arrival.css';

// =========================================================
// 1. 선택한 경로 데이터 가져오기
// =========================================================

function getArrivalRoute(state) {
  const routes = Array.isArray(state.routes)
    ? state.routes
    : [];

  const selectedRoute = routes.find(
    route => route.id === state.selectedRouteId
  );

  if (selectedRoute) {
    return selectedRoute;
  }

  // 선택한 경로가 없을 때 추천 경로 사용
  const recommendedRoute = routes.find(
    route => route.id === 'recommended'
  );

  if (recommendedRoute) {
    return recommendedRoute;
  }

  // 단독 화면 테스트용 기본 데이터
  return {
    id: 'recommended',
    name: 'AI 추천 경로',
    distanceM: 780,
    durationMin: 11,
    safetyScore: 92
  };
}

// =========================================================
// 2. 데이터 표시 형식
// =========================================================

// 소요 시간
function formatDuration(minutes) {
  const value = Number(minutes);

  if (!Number.isFinite(value) || value < 0) {
    return '--';
  }

  return `${Math.round(value)}분`;
}

// 이동 거리
function formatDistance(meters) {
  const value = Number(meters);

  if (!Number.isFinite(value) || value < 0) {
    return '--';
  }

  if (value >= 1000) {
    return `${Number((value / 1000).toFixed(1))}km`;
  }

  return `${Math.round(value)}m`;
}

// 안전 점수
function formatSafetyScore(score) {
  const value = Number(score);

  if (!Number.isFinite(value) || value < 0) {
    return '--';
  }

  return `${Math.round(value)}점`;
}

// =========================================================
// 3. SVG 아이콘
// =========================================================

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

  // 선택 경로 가져오기
  const route = getArrivalRoute(state);

  // 화면에 표시할 정보
  const duration = formatDuration(route.durationMin);
  const distance = formatDistance(route.distanceM);
  const safetyScore = formatSafetyScore(route.safetyScore);

  return `
    <section class="screen screen--white arrival-screen">

      <!-- =====================================
           상단 상태바
      ====================================== -->

      <div
        class="statusbar"
        aria-hidden="true"
      >
        <span>9:41</span>

        <span class="statusbar__icons">
          ● ▰
        </span>
      </div>

      <!-- =====================================
           중앙 완료 영역
      ====================================== -->

      <main class="body arrival-body">

        <!-- 체크 아이콘 -->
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

        <!-- 완료 안내 -->
        <p class="arrival__sub">
          안전하게 도착했어요!
        </p>

        <!-- =================================
             이동 결과 요약 카드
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

            <div class="summary__value summary__value--safe">
              ${safetyScore}
            </div>

          </div>

        </div>

      </main>

      <!-- =====================================
           하단 홈 버튼
      ====================================== -->

      <div class="cta">

        <button
          type="button"
          class="btn btn--primary arrival-home-btn"
          data-action="home"
        >

          ${renderHomeIcon()}

          <span>홈으로 가기</span>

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
