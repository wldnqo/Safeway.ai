import '../styles/route-result.css';

// 각 경로 ID를 CSS 클래스에 연결
const ROUTE_STYLE = {
  recommended: { card: 'rc--rec', map: 'rec', badge: '안전' },
  shortest: { card: 'rc--short', map: 'short', badge: '주의' },
  safest: { card: 'rc--max', map: 'max', badge: '안전' },
};

// 실제 파일에는 지도와 카드를 생성하는 함수들이 포함돼 있음

export function renderRouteResult(state) {
  // main.js의 state.routes에서 경로 데이터를 읽음
  // 선택된 경로의 카드와 지도 경로를 강조
  // 완성된 HTML을 반환
}