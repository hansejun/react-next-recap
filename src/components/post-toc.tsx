"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";

// 글 오른쪽의 "이 글의 목차".
// - 목차 항목은 글의 Section(h2)·SubSection(h3)이 달아 둔 data-toc 표식에서 모은다. 글에서 따로 등록하지 않는다.
// - Cache Components는 이동 전 페이지를 숨긴 채 DOM에 남기므로 같은 id가 숨은 페이지에도 있을 수 있다.
//   그래서 화면에 보이는 제목만 모으고, 클릭하면 id로 찾지 않고 모아 둔 요소로 직접 스크롤한다.
// - 지금 읽는 항목은 스크롤 위치로 정한다. 제목이 고정 헤더 아래 여백(scroll-margin-top)에 닿으면 읽는 중으로 본다.

interface TocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

function collect(root: HTMLElement) {
  const elements: HTMLElement[] = [];
  const items: TocItem[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-toc]")) {
    // display: none인 숨은 페이지의 제목은 제외한다
    if (!el.checkVisibility()) continue;
    elements.push(el);
    items.push({ id: el.id, title: el.dataset.tocTitle ?? el.textContent ?? "", level: el.dataset.toc === "3" ? 3 : 2 });
  }
  return { elements, items };
}

const sameItems = (a: TocItem[], b: TocItem[]) =>
  a.length === b.length && a.every((item, i) => item.id === b[i].id && item.title === b[i].title && item.level === b[i].level);

export function PostToc() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const elementsRef = useRef<HTMLElement[]>([]);
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // 지금 읽는 항목: 위 여백선에 닿은 마지막 제목. 맨 아래까지 내려가면 마지막 항목
  const updateActive = useCallback(() => {
    const elements = elementsRef.current;
    if (elements.length === 0) return setActiveId(null);
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let current = elements[0];
    if (atBottom) current = elements[elements.length - 1];
    else {
      for (const el of elements) {
        const line = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (el.getBoundingClientRect().top - line <= 2) current = el;
      }
    }
    setActiveId(current.id);
  }, []);

  useEffect(() => {
    // 목차를 감싼 틀(본문과 목차를 함께 담은 요소) 안만 본다
    const root = navRef.current?.closest<HTMLElement>("[data-post-root]");
    if (!root) return;

    let frame = 0;
    const refresh = () => {
      frame = 0;
      const next = collect(root);
      elementsRef.current = next.elements;
      setItems((prev) => (sameItems(prev, next.items) ? prev : next.items));
      updateActive();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(refresh);
    };

    refresh();
    // 스트리밍으로 제목이 늦게 들어오거나, 페이지가 숨겨지고 보이는 변화를 따라간다
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "hidden"] });
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname, updateActive]);

  const go = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    // 새 탭으로 열기(Cmd/Ctrl 클릭, 가운데 클릭)는 브라우저 기본 동작에 맡긴다
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const el = elementsRef.current[index];
    if (!el) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.pushState(null, "", `#${el.id}`);
    setActiveId(el.id);
  };

  return (
    <nav
      ref={navRef}
      aria-label="이 글의 목차"
      className="sticky top-20 max-h-[calc(100dvh-7rem)] overflow-y-auto xl:top-16 xl:max-h-[calc(100dvh-6rem)]"
    >
      <p className="mb-3 text-sm leading-5 font-medium">이 글의 목차</p>
      <ul className="border-l border-neutral-200 dark:border-neutral-800">
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(event) => go(event, index)}
                aria-current={active ? "location" : undefined}
                className={`-ml-px block border-l py-1.5 text-sm leading-5 transition-colors ${
                  item.level === 3 ? "pl-7" : "pl-4"
                } ${
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-neutral-500 hover:text-foreground"
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
