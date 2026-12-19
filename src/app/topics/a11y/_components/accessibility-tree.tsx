"use client";

import { computeAccessibleDescription, computeAccessibleName, getRole, isInaccessible } from "dom-accessibility-api";
import { useEffect, useState, type RefObject } from "react";

// 화면의 DOM을 스크린 리더가 받는 정보(역할·이름·상태)로 바꿔 보여 주는 도구.
// 브라우저의 실제 접근성 트리는 JS로 읽을 수 없으므로, Testing Library가 getByRole에 쓰는
// dom-accessibility-api로 같은 규칙(HTML-AAM, accname)을 계산한다.
// 표시는 이 컴포넌트가 따로 읽으므로, 관찰 대상 데모는 다시 렌더되지 않는다.

export interface AxNode {
  depth: number;
  role: string;
  name: string;
  description: string;
  states: string[];
  focusable: boolean;
  focused: boolean;
  /** 같은 묶음 안의 위치 (예: "3개 중 2번째"). 탭·항목·라디오만 */
  position?: string;
  element: Element;
}

// 스크린 리더가 그 자리에서 읽지 않는 역할. 자식만 이어서 보여 준다.
const TRANSPARENT = new Set(["generic", "none", "presentation", "paragraph", "group"]);

const ROLE_KO: Record<string, string> = {
  button: "버튼",
  link: "링크",
  checkbox: "체크 상자",
  radio: "라디오 버튼",
  switch: "스위치",
  textbox: "편집창",
  searchbox: "검색창",
  combobox: "콤보 상자",
  listbox: "목록 상자",
  option: "항목",
  heading: "제목",
  img: "이미지",
  dialog: "대화 상자",
  alertdialog: "경고 대화 상자",
  tab: "탭",
  tablist: "탭 목록",
  tabpanel: "탭 패널",
  list: "목록",
  listitem: "목록 항목",
  navigation: "탐색",
  region: "영역",
  form: "양식",
  alert: "경고",
  status: "상태",
  menu: "메뉴",
  menuitem: "메뉴 항목",
  spinbutton: "숫자 편집창",
  slider: "슬라이더",
};

function readStates(el: Element, role: string): string[] {
  const states: string[] = [];
  const attr = (name: string) => el.getAttribute(name);
  if (role === "heading") {
    const level = attr("aria-level") ?? el.tagName.match(/^H(\d)$/)?.[1];
    if (level) states.push(`level=${level}`);
  }
  // 네이티브 체크 상태는 속성이 아니라 DOM 프로퍼티에 있다
  const checked =
    el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio") ? String(el.checked) : attr("aria-checked");
  if (checked !== null && ["checkbox", "radio", "switch", "menuitemcheckbox"].includes(role)) states.push(`checked=${checked}`);
  for (const name of ["expanded", "selected", "pressed", "invalid", "current", "haspopup"]) {
    const value = attr(`aria-${name}`);
    if (value !== null && value !== "false") states.push(`${name}=${value}`);
  }
  if (attr("aria-required") === "true" || (el as HTMLInputElement).required) states.push("required");
  if (attr("aria-disabled") === "true" || (el as HTMLButtonElement).disabled) states.push("disabled");
  if (attr("aria-modal") === "true" || (el instanceof HTMLDialogElement && el.matches(":modal"))) states.push("modal");
  return states;
}

// 스크린 리더는 탭·항목을 읽을 때 묶음 안의 위치도 알려 준다
function readPosition(el: Element, role: string) {
  if (!["tab", "option", "radio"].includes(role) || !el.parentElement) return undefined;
  const siblings = Array.from(el.parentElement.children).filter((sibling) => getRole(sibling) === role);
  return `${siblings.length}개 중 ${siblings.indexOf(el) + 1}번째`;
}

function isFocusable(el: Element) {
  if (!(el instanceof HTMLElement)) return false;
  if ((el as HTMLButtonElement).disabled) return false;
  // tabIndex는 기본으로 포커스되는 요소(button, a[href], input)에서 0, 나머지는 -1이다
  return el.tabIndex >= 0;
}

/** root 아래의 접근성 정보를 문서 순서대로 펼친다. root 자신은 넣지 않는다. */
export function readAccessibilityTree(root: Element): AxNode[] {
  const nodes: AxNode[] = [];
  // showModal()로 연 dialog가 있으면 브라우저는 그 밖을 inert로 만든다. 속성이 붙지 않으므로 직접 거른다
  const modal = root.ownerDocument.querySelector("dialog:modal");
  const walk = (parent: Element, depth: number) => {
    for (const child of Array.from(parent.childNodes)) {
      // 역할 없는 요소 안의 글자는 스크린 리더가 그냥 읽는 텍스트다
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent?.trim();
        if (text) nodes.push({ depth, role: "text", name: text, description: "", states: [], focusable: false, focused: false, element: parent });
        continue;
      }
      if (!(child instanceof Element)) continue;
      const el = child;
      if (el.hasAttribute("data-ax-ignore")) continue;
      // display:none, hidden, aria-hidden="true", inert 안의 요소는 트리에서 빠진다
      if (isInaccessible(el) || el.closest("[inert]")) continue;
      if (modal && !el.contains(modal) && !modal.contains(el)) continue;
      const role = getRole(el) ?? "generic";
      if (TRANSPARENT.has(role) && !isFocusable(el)) {
        walk(el, depth);
        continue;
      }
      // 이름을 자식 글자에서 계산하는 역할(button, link, heading 등)은 자식을 따로 보여 주지 않는다
      const nameFromContent = ["button", "link", "heading", "tab", "option", "menuitem", "switch", "checkbox", "radio"].includes(role);
      nodes.push({
        depth,
        role,
        name: computeAccessibleName(el).trim(),
        description: computeAccessibleDescription(el).trim(),
        states: readStates(el, role),
        focusable: isFocusable(el),
        focused: el === document.activeElement,
        position: readPosition(el, role),
        element: el,
      });
      if (!nameFromContent) walk(el, depth + 1);
    }
  };
  walk(root, 0);
  return nodes;
}

/** 스크린 리더가 요소에 포커스가 갔을 때 읽는 문장을 흉내 낸다. 실제 낭독은 스크린 리더마다 조금씩 다르다. */
export function announce(node: Pick<AxNode, "role" | "name" | "description" | "states" | "position">) {
  const parts = [node.name || "(이름 없음)", ROLE_KO[node.role] ?? node.role];
  for (const state of node.states) {
    if (state === "checked=true") parts.push("선택됨");
    else if (state === "checked=false") parts.push("선택 안 됨");
    else if (state === "expanded=true") parts.push("펼쳐짐");
    else if (state === "selected=true") parts.push("선택됨");
    else if (state === "pressed=true") parts.push("눌림");
    else if (state === "invalid=true") parts.push("잘못된 값");
    else if (state === "required") parts.push("필수");
    else if (state === "disabled") parts.push("사용할 수 없음");
    else if (state.startsWith("level=")) parts.push(`수준 ${state.slice(6)}`);
  }
  if (node.position) parts.push(node.position);
  if (node.description) parts.push(node.description);
  return parts.join(", ");
}

/** target 안의 DOM이 바뀌거나 포커스가 움직일 때마다 접근성 트리를 다시 읽는다 */
export function useAccessibilityTree(target: RefObject<HTMLElement | null>) {
  const [nodes, setNodes] = useState<AxNode[]>([]);
  useEffect(() => {
    const root = target.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setNodes(readAccessibilityTree(root)));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    root.addEventListener("focusin", update);
    root.addEventListener("focusout", update);
    // 체크 상자의 checked처럼 속성이 아닌 프로퍼티 변화는 MutationObserver가 보지 못한다
    root.addEventListener("input", update);
    root.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("focusin", update);
      root.removeEventListener("focusout", update);
      root.removeEventListener("input", update);
      root.removeEventListener("change", update);
    };
  }, [target]);
  return nodes;
}

/**
 * Playwright의 ARIA 스냅샷과 같은 모양(`- role "name" [state]`)으로 접근성 트리를 보여 준다.
 * 포커스된 항목은 굵게, 이름이 없는 대화형 요소는 빨간 글씨로 표시한다.
 */
export function AccessibilityTreeView({
  target,
  title = "스크린 리더가 받는 정보 (접근성 트리)",
  emptyText = "이 영역에서 스크린 리더가 알 수 있는 요소가 없다",
}: {
  target: RefObject<HTMLElement | null>;
  title?: string;
  emptyText?: string;
}) {
  const nodes = useAccessibilityTree(target);
  return (
    <div className="rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900" data-ax-ignore>
      <p className="border-b border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-500 dark:border-neutral-800">{title}</p>
      <ul className="min-h-24 space-y-0.5 px-3 py-2 font-mono text-xs leading-5" aria-label={title}>
        {nodes.length === 0 && <li className="text-neutral-500">{emptyText}</li>}
        {nodes.map((node, index) => {
          const missingName = !node.name && (node.focusable || ["img", "button", "link", "textbox", "checkbox", "combobox"].includes(node.role));
          return (
            <li
              key={index}
              style={{ paddingLeft: `${node.depth * 1.25}rem` }}
              className={`${node.focused ? "font-semibold text-foreground" : "text-neutral-700 dark:text-neutral-300"} ${missingName ? "text-rose-700 dark:text-rose-400" : ""}`}
            >
              {node.focused ? "▶ " : "- "}
              {node.role === "text" ? `text: ${node.name}` : node.role}
              {node.role !== "text" && (node.name ? ` "${node.name}"` : missingName ? " (이름 없음)" : "")}
              {node.states.length > 0 && ` [${node.states.join(", ")}]`}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 지금 포커스된 요소를 스크린 리더가 읽는 문장으로 보여 준다. 포커스가 target 밖이면 안내 문장을 보여 준다. */
export function FocusAnnouncer({ target, idleText }: { target: RefObject<HTMLElement | null>; idleText: string }) {
  const nodes = useAccessibilityTree(target);
  const focused = nodes.find((node) => node.focused);
  return (
    <p className="font-mono text-xs leading-6 text-neutral-700 dark:text-neutral-300" data-ax-ignore>
      <span className="mr-2 text-neutral-500">스크린 리더:</span>
      {focused ? `“${announce(focused)}”` : idleText}
    </p>
  );
}
