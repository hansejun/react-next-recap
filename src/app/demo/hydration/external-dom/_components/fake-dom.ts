// 브라우저 확장·서드파티 스크립트가 DOM에 하는 일을 흉내 낸 함수들.
// 인라인 스크립트(하이드레이션 전)와 클라이언트 이벤트(하이드레이션 후) 양쪽에서 같은 코드를 쓰려고
// 외부 변수를 쓰지 않는 독립 함수로 만들었다. 인라인으로 넣을 때는 toString()으로 문자열이 된다.

/** 채팅 위젯·광고처럼 서드파티가 요소를 삽입한다. */
export function mountBanner(selector: string) {
  const target = document.querySelector(selector);
  if (!target) return;
  const banner = document.createElement("div");
  banner.setAttribute("data-widget", "");
  banner.textContent = "채팅 상담 위젯 (서드파티가 삽입한 요소)";
  banner.style.cssText = "margin-top:8px;padding:6px 10px;border-radius:6px;background:#fef3c7;color:#92400e;font-size:12px";
  target.appendChild(banner);
  (window as unknown as { __widgetInserted?: boolean }).__widgetInserted = true;
}

/** 번역 확장처럼 텍스트를 번역하고 <font>로 감싼 복사본으로 바꾼다. 원래 텍스트 노드는 DOM에서 빠진다. */
export function wrapTextNodes(selector: string) {
  const nodes: Text[] = [];
  document.querySelectorAll(selector).forEach((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  });
  nodes.forEach((node) => {
    if (!node.nodeValue || !node.nodeValue.trim()) return;
    // 번역기는 translate="no"가 붙은 영역을 건드리지 않는다
    if (node.parentElement && node.parentElement.closest('[translate="no"]')) return;
    const outer = document.createElement("font");
    const inner = document.createElement("font");
    // 번역하듯 글자도 바꾼다 (실제 번역기는 글자를 바꾼다)
    inner.textContent = "[EN] " + node.nodeValue;
    outer.appendChild(inner);
    node.replaceWith(outer);
  });
}

/**
 * 확장이 html·body에 속성을 달고 body에 요소를 붙인다.
 * 파싱이 끝나는 시점(readyState가 interactive)에 실행되어, 하이드레이션 전에 끝난다.
 * mode가 "append"이면 body 끝에, "prepend"이면 body 맨 앞(React가 그린 요소들 앞)에 붙인다.
 */
export function markBody(mode: string) {
  const run = () => {
    document.documentElement.setAttribute("data-extension-html", "installed");
    document.body.setAttribute("data-extension-body", "installed");
    const el = document.createElement("div");
    el.setAttribute("data-extension-el", "");
    el.style.cssText = "display:none";
    if (mode === "prepend") document.body.insertBefore(el, document.body.firstChild);
    else document.body.appendChild(el);
  };
  if (document.readyState === "loading") {
    document.addEventListener("readystatechange", function onChange() {
      if (document.readyState === "loading") return;
      document.removeEventListener("readystatechange", onChange);
      run();
    });
  } else {
    run();
  }
}
