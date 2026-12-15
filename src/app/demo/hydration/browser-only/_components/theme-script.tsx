// 첫 페인트 전에 저장된 테마를 카드의 data-theme에 넣는 인라인 스크립트.
// 카드 요소 뒤에 놓여 HTML 파싱 중 동기로 실행된다.
const SCRIPT = `(function(){try{var t=localStorage.getItem("demo-theme");var c=document.querySelector("[data-theme-card]");if(t&&c)c.setAttribute("data-theme",t)}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
