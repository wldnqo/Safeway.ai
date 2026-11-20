import '../styles/destination.css';

// 검색 결과 · 저장된 장소 (나중에 API로 바꿀 자리)
const PLACES = [
  { name: '전자정보대학3관', sub: '충북 청주시 서원구 · 620m' },
  { name: '전자정보대학4관', sub: '충북 청주시 서원구 · 680m' },
  { name: '전자정보대학5관', sub: '충북 청주시 서원구 · 740m' },
];
const SAVED = [
  { name: '자취방', sub: '복대동 · 1.2km' },
  { name: '기숙사', sub: '교내 · 450m' },
];

// 이 화면에서 쓰는 아이콘
const ICON = {
  back:     '<path d="M15 18l-6-6 6-6"/>',
  arrow:    '<path d="M5 12h14M13 6l6 6-6 6"/>',
  locate:   '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  search:   '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  star:     '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  home:     '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11.5h13V9"/><path d="M10 20.5v-6h4v6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M10 21v-4h4v4"/>',
  check:    '<path d="M5 12.5l4.5 4.5L19 7"/>',
};
const icon = (name, size = '') => `<svg class="i ${size}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

// 검색어에 따옴표 등이 들어가도 HTML 이 깨지지 않게
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// 02 출발지 · 도착지 선택
// 사용하는 state: startLocation, destination, destinationTab, searchQuery
// 버튼 → main.js 처리
//   탭        data-action="change-tab"         data-tab="search | saved"
//   장소 선택  data-action="select-destination" data-place="장소 이름"
//   다음      data-action="next"   (목적지가 없으면 버튼 비활성)
//   뒤로가기   data-action="back"
export function renderDestination(state) {
  const tab = state.destinationTab ?? 'search';
  const selectedName = state.destination?.name ?? null;
  const query = (state.searchQuery ?? '').trim();
  const results = query ? PLACES.filter((p) => p.name.includes(query)) : PLACES;

  // 목록 한 줄
  const row = (place, saved = false) => {
    const selected = place.name === selectedName;
    const rowIcon = selected ? 'check' : saved ? 'home' : 'building';
    return `
      <button type="button" class="list-item ${selected ? 'is-selected' : ''}"
              data-action="select-destination" data-place="${place.name}">
        <span class="list-item__icon ${saved && !selected ? 'list-item__icon--saved' : ''}">${icon(rowIcon, 'i--sm')}</span>
        <span class="list-item__main">
          <span class="list-item__title">${place.name}</span>
          <span class="list-item__sub">${place.sub}</span>
        </span>
        <span class="list-item__trail ${saved ? 'is-on' : ''}">${icon('star')}</span>
      </button>`;
  };

  const listHtml = tab === 'search'
    ? (results.length ? results.map((p) => row(p)).join('') : `<p class="list__empty">검색 결과가 없어요</p>`)
      + `<div class="list__label">저장된 장소</div>`
      + SAVED.map((p) => row(p, true)).join('')
    : SAVED.map((p) => row(p, true)).join('');

  return `
    <main class="screen destination">

      <header class="destination__header">
        <button type="button" class="destination__back" data-action="back" aria-label="뒤로가기">${icon('back')}</button>
        <h1 class="destination__title">안심 귀가 경로 안내</h1>
      </header>

      <div class="body">
        <section class="route-input">
          <div class="route-row">
            <span class="route-dot route-dot--start"></span>
            <span class="route-tag route-tag--start">출발</span>
            <div class="field">${state.startLocation?.name ?? '현재 위치'}
              <span class="field__icon">${icon('locate', 'i--sm')}</span>
            </div>
          </div>
          <div class="route-row">
            <span class="route-dot route-dot--end"></span>
            <span class="route-tag route-tag--end">도착</span>
            <div class="field">${selectedName ?? '<span class="field__placeholder">도착지를 선택하세요</span>'}</div>
          </div>
        </section>

        <div class="segmented" role="tablist">
          <button type="button" class="segmented__item ${tab === 'search' ? 'is-active' : ''}"
                  data-action="change-tab" data-tab="search">${icon('search', 'i--sm')}장소 검색</button>
          <button type="button" class="segmented__item ${tab === 'saved' ? 'is-active' : ''}"
                  data-action="change-tab" data-tab="saved">${icon('star', 'i--sm')}저장된 장소</button>
        </div>

        ${tab === 'search' ? `
        <label class="search">
          ${icon('search')}
          <input type="search" data-field="searchQuery" value="${escape(state.searchQuery ?? '')}"
                 placeholder="도착지를 검색하세요" autocomplete="off">
        </label>` : ''}

        <section class="list">${listHtml}</section>
      </div>

      <div class="destination__cta">
        <button type="button" class="destination__button" data-action="next" ${selectedName ? '' : 'disabled'}>
          다음${icon('arrow')}
        </button>
      </div>
    </main>`;
}