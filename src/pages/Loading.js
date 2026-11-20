import '../styles/loading.css';

// 03 AI 경로 분석 중
// - 분석이 끝나면 main.js 의 searchRoutes() 가 자동으로 routeResult 로 이동시킴
// - 취소     data-action="cancel-loading" → destination 으로
// - 뒤로가기  data-action="back"           → destination 으로
export function renderLoading(state) {
  return `
    <main class="screen loading">

      <header class="loading__header">
        <button type="button" class="loading__back" data-action="back" aria-label="뒤로가기">
          <svg class="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <h1 class="loading__header-title">AI 경로 추천</h1>
      </header>

      <div class="body body--center">
        <div class="loader" role="progressbar" aria-label="경로 분석 중">
          <svg class="loader__ring" viewBox="0 0 168 168" aria-hidden="true">
            <defs>
              <linearGradient id="loader-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#A5DB8A"/><stop offset="1" stop-color="#2E7A27"/>
              </linearGradient>
            </defs>
            <circle cx="84" cy="84" r="76" fill="none" stroke="#DFF0D4" stroke-width="12"/>
            <circle cx="84" cy="84" r="76" fill="none" stroke="url(#loader-gradient)" stroke-width="12"
                    stroke-linecap="round" stroke-dasharray="310 480" transform="rotate(-90 84 84)"/>
          </svg>
          <div class="loader__core">
            <svg class="i" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>
          </div>
        </div>
        <h2 class="loading__title">AI가 안심 경로를<br>분석하고 있어요</h2>
        <p class="loading__sub">잠시만 기다려 주세요</p>
      </div>

      <div class="loading__cta">
        <button type="button" class="loading__button" data-action="cancel-loading">취소</button>
      </div>
    </main>`;
}