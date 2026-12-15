"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import { browser } from "react-dom";

type Theme = "light" | "dark";

const STORAGE_KEY = "demo-theme";

function readTheme(): Theme {
  return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
}

// 카드가 커밋된 횟수 (추가 렌더 지표). 모든 커밋 뒤에 실행되는 effect에서 센다.
function countCommit() {
  window.__cardCommits = (window.__cardCommits ?? 0) + 1;
}

function nextTheme(theme: Theme): Theme {
  const next = theme === "dark" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEY, next);
  return next;
}

function ThemeCardView({
  theme,
  label,
  onToggle,
  suppress = false,
}: {
  theme: Theme;
  label: ReactNode;
  onToggle: () => void;
  suppress?: boolean;
}) {
  useEffect(countCommit);

  return (
    <div
      data-theme-card
      data-theme={theme}
      suppressHydrationWarning={suppress}
      className="group flex items-center justify-between rounded-md border border-neutral-300 bg-neutral-100 p-3 text-neutral-900 data-[theme=dark]:border-neutral-700 data-[theme=dark]:bg-neutral-900 data-[theme=dark]:text-neutral-50"
    >
      <p className="font-medium">{label}</p>
      <button type="button" onClick={onToggle} className="rounded border border-current px-2 py-1 text-xs">
        테마 전환
      </button>
    </div>
  );
}

/** 개선 전: 렌더 중에 localStorage를 읽는다. 서버는 "light", 브라우저는 저장된 값으로 시작한다. */
export function ThemeCardBad() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined" ? "light" : readTheme(), // [!code highlight]
  );
  return (
    <ThemeCardView
      theme={theme}
      label={theme === "dark" ? "다크 테마" : "라이트 테마"}
      onToggle={() => setTheme(nextTheme(theme))}
    />
  );
}

/** 흔한 잘못된 해결: 오류는 없지만 기본 테마로 먼저 그린 뒤 effect에서 바꾼다. */
export function ThemeCardEffect() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 흔한 안티패턴을 재현하는 데모
    setTheme(readTheme());
  }, []);
  return (
    <ThemeCardView
      theme={theme}
      label={theme === "dark" ? "다크 테마" : "라이트 테마"}
      onToggle={() => setTheme(nextTheme(theme))}
    />
  );
}

/**
 * 해결: 인라인 스크립트가 첫 페인트 전에 data-theme을 먼저 바꾼다.
 * React 상태는 같은 출처(localStorage)를 읽는 lazy 초기화로 맞추고, 속성 불일치는 suppressHydrationWarning으로 받아들인다.
 * 라벨은 텍스트가 아니라 CSS로 고르므로 서버 HTML과 텍스트가 어긋나지 않는다.
 */
export function ThemeCardGood() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined" ? "light" : readTheme(),
  );
  return (
    <ThemeCardView
      theme={theme}
      suppress
      label={
        <>
          <span className="group-data-[theme=dark]:hidden">라이트 테마</span>
          <span className="hidden group-data-[theme=dark]:inline">다크 테마</span>
        </>
      }
      onToggle={() => setTheme(nextTheme(theme))}
    />
  );
}

/** 해결: 서버 렌더를 건너뛴다. 서버 HTML에는 Suspense fallback이 들어간다. */
export function ThemeCardBrowserOnly() {
  use(browser("테마는 localStorage에 있다")); // [!code highlight]
  const [theme, setTheme] = useState<Theme>(readTheme);
  return (
    <ThemeCardView
      theme={theme}
      label={theme === "dark" ? "다크 테마" : "라이트 테마"}
      onToggle={() => setTheme(nextTheme(theme))}
    />
  );
}
