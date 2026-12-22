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

// AI 대화 패널의 넓게 보기를 켜면 본문 자리가 좁아지므로 사이드바를 접는다.
// 넓게 보기가 접은 경우만 기억했다가, 넓게 보기를 끄거나 패널을 닫으면 다시 편다. 사용자가 원래 접어 둔 사이드바는 건드리지 않는다.
// 사이드바가 본문 옆에 고정되는 넓은 화면(xl, 1280px 이상)에서만 동작한다. 더 좁으면 사이드바는 서랍이라 자리를 차지하지 않는다.
let collapsedByWidePanel = false;

export function collapseSidebarForWidePanel() {
  if (!window.matchMedia("(min-width: 1280px)").matches || getSnapshot()) return;
  collapsedByWidePanel = true;
  setSidebarCollapsed(true);
}

export function restoreSidebarAfterWidePanel() {
  if (!collapsedByWidePanel) return;
  collapsedByWidePanel = false;
  // 넓게 보기 중에 사용자가 직접 사이드바를 다시 폈다면 이미 펼쳐져 있다
  if (getSnapshot()) setSidebarCollapsed(false);
}

// 서버 HTML은 항상 펼친 상태다. 접어 둔 사용자에게 사이드바가 깜빡이지 않도록
// 첫 페인트 전에 부모 요소의 data-sidebar를 고치는 인라인 스크립트.
export const RESTORE_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="true")document.currentScript.parentElement.dataset.sidebar="collapsed"}catch(e){}`;

// 사이드바 그룹의 펼침 상태. 사용자가 직접 여닫은 그룹만 기록한다.
// 페이지·레이아웃마다 SiteShell이 따로 마운트되므로 모듈 값으로 두어 이동 뒤에도 유지한다. 새로고침하면 초기화된다.
const EMPTY_GROUPS: Record<string, boolean> = {};
let groupToggles = EMPTY_GROUPS;
const groupListeners = new Set<() => void>();

function subscribeGroups(listener: () => void) {
  groupListeners.add(listener);
  return () => {
    groupListeners.delete(listener);
  };
}

export function setGroupOpen(groupId: string, open: boolean) {
  groupToggles = { ...groupToggles, [groupId]: open };
  groupListeners.forEach((listener) => listener());
}

/** 사용자가 직접 정한 그룹별 펼침 값. 기록이 없는 그룹은 보고 있는지에 따라 정한다. */
export function useGroupToggles() {
  return useSyncExternalStore(
    subscribeGroups,
    () => groupToggles,
    () => EMPTY_GROUPS,
  );
}
