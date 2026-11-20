export function renderDestination() {
  return `
    <section class="screen destination">
      <h1>목적지 설정</h1>

      <label for="start">출발지</label>
      <input
        id="start"
        type="text"
        placeholder="현재 위치"
      >

      <label for="destination">목적지</label>
      <input
        id="destination"
        type="text"
        placeholder="목적지를 입력하세요"
      >

      <button data-action="back" class="secondary-button">
        뒤로 가기
      </button>
    </section>
  `;
}