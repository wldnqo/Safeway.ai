import './style.css';

import { renderOnboarding } from './pages/Onboarding.js';
import { renderDestination } from './pages/Destination.js';

const app = document.querySelector('#app');

// 현재 보여줄 화면
let currentPage = 'onboarding';

// 화면 렌더링
function render() {
  if (currentPage === 'onboarding') {
    app.innerHTML = renderOnboarding();
  }

  if (currentPage === 'destination') {
    app.innerHTML = renderDestination();
  }
}

// 버튼 이벤트
app.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;

  if (action === 'start') {
    currentPage = 'destination';
    render();
  }

  if (action === 'back') {
    currentPage = 'onboarding';
    render();
  }
});

// 앱 최초 실행
render();