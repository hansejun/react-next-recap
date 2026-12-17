"use client";

import { useSyncExternalStore } from "react";

// 데스크톱 사이드바의 접힘 상태. localStorage에 저장해 새로고침과 페이지 이동 뒤에도 유지한다.
const STORAGE_KEY = "sidebar-collapsed";
const listeners = new Set<() => void>();
// localStorage를 쓸 수 없는 환경에서도 여닫을 수 있게 메모리에 둔 값
let memoryValue = false;

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return memoryValue;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // 다른 탭에서 바꾼 경우
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setSidebarCollapsed(collapsed: boolean) {
  memoryValue = collapsed;
  try {
    localStorage.setItem(STORAGE_KEY, String(collapsed));
  } catch {
    // 저장하지 못해도 현재 화면에서는 memoryValue로 동작한다
  }
  listeners.forEach((listener) => listener());
}

export function useSidebarCollapsed() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

// 서버 HTML은 항상 펼친 상태다. 접어 둔 사용자에게 사이드바가 깜빡이지 않도록
// 첫 페인트 전에 부모 요소의 data-sidebar를 고치는 인라인 스크립트.
export const RESTORE_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="true")document.currentScript.parentElement.dataset.sidebar="collapsed"}catch(e){}`;
