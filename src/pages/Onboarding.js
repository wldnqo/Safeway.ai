export function renderOnboarding() {
  return `
    <section class="screen onboarding">
      <div class="onboarding-content">
        <h1>SafeWay AI</h1>

        <p>
          AI가 추천하는<br>
          안전한 귀갓길
        </p>
      </div>

      <button data-action="start" class="primary-button">
        시작하기
      </button>
    </section>
  `;
}