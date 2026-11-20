
import './style.css';

// ===================================
// 1. 페이지 불러오기
// ===================================

import { renderOnboarding } from './pages/Onboarding.js';
import { renderDestination } from './pages/Destination.js';
import { renderLoading } from './pages/Loading.js';
import { renderRouteResult } from './pages/RouteResult.js';
import { renderNavigation } from './pages/Navigation.js';
import { renderArrival } from './pages/Arrival.js';

const app = document.querySelector('#app');

// ===================================
// 2. 앱 전체에서 공유할 데이터
// ===================================

const state = {
  // 현재 화면
  screen: 'onboarding', // onboarding, destination, loading, routeResult, navigation, arrival

  // 출발지
  startLocation: {
    name: '현재 위치',
    lat: null,
    lng: null
  },

  // 목적지
  destination: null,

  // 장소 검색
  searchQuery: '',
  destinationTab: 'search',

  // AI 경로 추천 결과
  routes: [],

  // 선택한 경로
  selectedRouteId: null,

  // 길 안내 설정
  soundEnabled: true,
  warningVisible: true,

  // 비동기 요청 구분
  requestId: 0
};

// ===================================
// 3. 페이지 등록
// ===================================

const pages = {
  onboarding: renderOnboarding,
  destination: renderDestination,
  loading: renderLoading,
  routeResult: renderRouteResult,
  navigation: renderNavigation,
  arrival: renderArrival
};

// ===================================
// 4. 화면 출력
// ===================================

function render() {
  const page = pages[state.screen];

  if (!page) {
    console.error('존재하지 않는 화면:', state.screen);
    return;
  }

  app.innerHTML = page(state);
}

// ===================================
// 5. 화면 이동
// ===================================

function navigate(pageName) {
  if (!pages[pageName]) {
    console.error('이동할 수 없는 화면:', pageName);
    return;
  }

  // 로딩 중 다른 화면으로 이동하면
  // 이전 요청 결과가 화면을 바꾸지 못하도록 처리
  if (
    state.screen === 'loading' &&
    pageName !== 'routeResult'
  ) {
    state.requestId++;
  }

  state.screen = pageName;
  render();

  window.scrollTo(0, 0);
}

// 뒤로 가기
function goBack() {
  const previousPages = {
    destination: 'onboarding',
    loading: 'destination',
    routeResult: 'destination',
    navigation: 'routeResult',
    arrival: 'onboarding'
  };

  const previousPage = previousPages[state.screen];

  if (previousPage) {
    navigate(previousPage);
  }
}

// ===================================
// 6. 시연용 AI 경로 데이터
// ===================================

// 실제 서버 연결 전까지만 사용하는 가상 데이터
async function getMockRoutes() {
  await new Promise(resolve => setTimeout(resolve, 800));

  return [
    {
      id: 'recommended',
      name: 'AI 추천 경로',
      distanceM: 780,
      durationMin: 11,
      safetyScore: 92,
      description: 'CCTV 및 안심길 경유',
      coordinates: []
    },
    {
      id: 'shortest',
      name: '최단거리',
      distanceM: 630,
      durationMin: 9,
      safetyScore: 41,
      description: '일부 위험 구간 경유',
      coordinates: []
    },
    {
      id: 'safest',
      name: '최대 안전 경로',
      distanceM: 1100,
      durationMin: 14,
      safetyScore: 98,
      description: '안전시설이 많은 구간 우선',
      coordinates: []
    }
  ];
}

// ===================================
// 7. AI 경로 탐색 요청
// ===================================

async function searchRoutes(options = {}) {
  const isReroute = options.reroute === true;

  // 목적지가 없는 경우
  if (!state.destination) {

    if (isReroute) {
      // 05번 단독 테스트 시에는
      // 목적지가 없는 상태일 수 있음.
      // 불필요한 팝업 없이 목적지 화면으로 이동.
      navigate('destination');
    } else {
      alert('목적지를 선택해 주세요.');
    }

    return;
  }

  // 재탐색 전 선택한 경로 저장
  const previousRouteId = state.selectedRouteId;

  const currentRequestId = ++state.requestId;

  // AI 분석 화면
  state.screen = 'loading';
  render();

  try {

    // 현재는 시연용 데이터 사용
    // 실제 서비스에서는 백엔드 API 호출로 변경
    const routes = await getMockRoutes();

    // 요청이 취소되었다면 결과 무시
    if (currentRequestId !== state.requestId) {
      return;
    }

    state.routes = routes;

    // 재탐색이라면 기존 경로 종류 유지
    if (
      isReroute &&
      routes.some(route => route.id === previousRouteId)
    ) {
      state.selectedRouteId = previousRouteId;
    } else {
      state.selectedRouteId = 'recommended';
    }

    // 최초 탐색과 재탐색 화면 구분
    if (isReroute) {
      navigate('navigation');
    } else {
      navigate('routeResult');
    }

  } catch (error) {

    if (currentRequestId !== state.requestId) {
      return;
    }

    console.error('경로 탐색 실패:', error);

    if (isReroute) {
      navigate('navigation');
    } else {
      navigate('destination');
    }

    alert('경로를 탐색하지 못했습니다.');
  }
}

// ===================================
// 8. 버튼 클릭 이벤트
// ===================================

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');

  if (!button) return;

  const action = button.dataset.action;

  switch (action) {

    // 온보딩 → 목적지 설정
    case 'start':
      navigate('destination');
      break;

    // 뒤로 가기
    case 'back':
      goBack();
      break;

    // 장소 검색 / 저장된 장소 탭
    case 'change-tab':
      state.destinationTab = button.dataset.tab;
      render();
      break;

    // 목적지 선택
    case 'select-destination':
      state.destination = {
        name: button.dataset.place,
        lat: null,
        lng: null
      };
      render();
      break;

    // 목적지 설정 → AI 분석
    case 'next':
      searchRoutes();
      break;

    // AI 분석 취소
    case 'cancel-loading':
      navigate('destination');
      break;

    // 경로 카드 선택
    case 'select-route': {
      const routeId = button.dataset.routeId;

      if (!state.routes.some(route => route.id === routeId)) {
        return;
      }

      state.selectedRouteId = routeId;

      // 가로 슬라이드 위치 유지
      const slider = app.querySelector('[data-route-slider]');
      const previousScroll = slider?.scrollLeft ?? 0;

      render();

      const newSlider = app.querySelector('[data-route-slider]');
      if (newSlider) {
        newSlider.scrollLeft = previousScroll;
      }

      break;
    }

    // 길 안내 시작
    case 'start-navigation':
      if (state.selectedRouteId) {
        state.warningVisible = true;
        navigate('navigation');
      }
      break;

    // 음성 안내 ON/OFF (화면 상태)
    case 'toggle-sound':
      state.soundEnabled = !state.soundEnabled;
      render();
      break;

    // 위험 알림 닫기
    case 'close-warning':
      state.warningVisible = false;
      render();
      break;

    // 경로 재탐색
    case 'reroute':
      searchRoutes({ reroute: true });
      break;

    // 목적지 도착
    case 'arrive':
      navigate('arrival');
      break;

    // 홈으로 이동
    case 'home':
      state.destination = null;
      state.searchQuery = '';
      state.routes = [];
      state.selectedRouteId = null;

      navigate('onboarding');
      break;
    // 시연용 SVG 지도 확대·축소
    case 'zoom-in':
    case 'zoom-out': {
      const svg = app.querySelector('.route-map-svg');

      if (!svg) break;

      const currentZoom = Number(svg.dataset.zoom || 1);
      const change = action === 'zoom-in' ? 0.2 : -0.2;

      const nextZoom = Math.max(
        1,
        Math.min(2, currentZoom + change)
      );

      svg.dataset.zoom = String(nextZoom);
      svg.style.transform = `scale(${nextZoom})`;

      break;
    }

    // 길 안내 종료 → 경로 선택 화면으로 복귀
    case 'end-navigation':
      navigate('routeResult');
      break;


  }
});

// ===================================
// 9. 검색어 입력 관리
// ===================================

app.addEventListener('input', (event) => {
  if (event.target.dataset.field === 'searchQuery') {
    state.searchQuery = event.target.value;
  }
});


// ===================================
// 경로 카드 가로 스크롤 진행 막대
// ===================================

app.addEventListener('scroll', (event) => {
  const slider = event.target;

  if (
    !(slider instanceof Element) ||
    !slider.matches('[data-route-slider]')
  ) {
    return;
  }

  const thumb = app.querySelector('.rbar__thumb');

  if (!thumb) return;

  const visibleRatio = Math.min(
    1,
    slider.clientWidth / slider.scrollWidth
  );

  const maxScroll = slider.scrollWidth - slider.clientWidth;

  const progress = maxScroll > 0
    ? slider.scrollLeft / maxScroll
    : 0;

  const thumbWidth = visibleRatio * 100;

  thumb.style.width = `${thumbWidth}%`;
  thumb.style.left = `${progress * (100 - thumbWidth)}%`;

}, true);


// ===================================
// 10. 앱 최초 실행
// ===================================

render();
