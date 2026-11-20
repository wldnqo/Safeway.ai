import '../styles/onboarding.css';

// 01 시작 화면
// - HTML만 만들어서 돌려줌 (화면 이동은 main.js 가 처리)
// - '시작하기' → data-action="start" → destination 화면으로 이동
export function renderOnboarding(state) {
  return `
    <main class="screen screen--white onboarding">
      <div class="body body--no-appbar">
        ${illustration()}

        <div class="onboarding__text">
          <span class="onboarding__eyebrow">
            <svg class="i i--xs" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>
            AI 안심 귀가
          </span>
          <h1 class="onboarding__title">늦은 밤 귀갓길,<br>더 안전한 길로 안내해요</h1>
          <p class="onboarding__desc">CCTV · 가로등 · 편의점 위치를 분석해<br>가장 안심되는 경로를 추천해 드려요.</p>
        </div>
      </div>

      <div class="onboarding__cta">
        <button type="button" class="onboarding__button" data-action="start">시작하기</button>
      </div>
    </main>`;
}

// 경로 일러스트 (CCTV → 가로등 → 편의점 → 집)
function illustration() {
  const route = 'M44 336 C 110 330, 84 262, 150 248 S 238 214, 246 156 S 290 80, 316 62';

  // 아이콘 모양 (24x24 기준)
  const cctv  = '<path d="M3.5 8l11.5-3.5 2 6.2L5.5 14.2z"/><path d="M17.2 8.6l3.3-1 .9 3-3.3 1"/><path d="M9 13.2l1 4.8H4"/>';
  const lamp  = '<path d="M8 21V7a4 4 0 0 1 4-4h2"/><path d="M12.5 5h6l1.5 3.5h-9z"/><path d="M5.5 21h5"/><path d="M15.5 11.5v1.5"/>';
  const store = '<path d="M4 9l1.6-5h12.8L20 9"/><path d="M4 9h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 10z"/><path d="M5.5 12.5V20.5h13v-8"/><path d="M10 20.5v-4h4v4"/>';
  const home  = '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11.5h13V9"/><path d="M10 20.5v-6h4v6"/>';
  const shield = '<path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>';

  // 아이콘을 원하는 위치 · 크기로 놓기
  const place = (paths, x, y, size, color, width = 2) => `
    <g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}"
       stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;

  return `
    <svg class="onboarding__art" viewBox="0 0 362 392" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <filter id="onb-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#1B1F1B" flood-opacity=".12"/>
        </filter>
      </defs>
      <circle cx="181" cy="200" r="172" fill="#F1F8EC"/>
      <circle cx="181" cy="200" r="118" fill="#E6F3DD"/>
      <path d="${route}" fill="none" stroke="#DFF0D4" stroke-width="22" stroke-linecap="round"/>
      <path d="${route}" fill="none" stroke="#3E9B35" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>
      <circle cx="44" cy="336" r="11" fill="#2B6CB0" stroke="#fff" stroke-width="4" filter="url(#onb-shadow)"/>

      <g filter="url(#onb-shadow)" fill="#fff">
        <circle cx="100" cy="290" r="28"/><circle cx="196" cy="224" r="28"/><circle cx="250" cy="146" r="28"/>
      </g>
      ${place(cctv, 86, 276, 28, '#2E7A27')}
      ${place(lamp, 182, 210, 28, '#2E7A27')}
      ${place(store, 236, 132, 28, '#2E7A27')}

      <circle cx="316" cy="62" r="30" fill="#3E9B35" filter="url(#onb-shadow)"/>
      ${place(home, 302, 48, 28, '#fff', 2.2)}

      <circle cx="270" cy="292" r="54" fill="#3E9B35" filter="url(#onb-shadow)"/>
      ${place(shield, 244, 266, 52, '#fff', 1.9)}
      <rect x="210" y="358" width="120" height="30" rx="15" fill="#fff" filter="url(#onb-shadow)"/>
      <text x="270" y="378" text-anchor="middle" font-family="Pretendard Variable, Pretendard, sans-serif"
            font-weight="700" font-size="13" fill="#2E7A27">안전 점수 92점</text>
    </svg>`;
}