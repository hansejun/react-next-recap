import type { ReactNode } from "react";
import { Callout } from "@/components/post";

const BOOKS = {
  "micro-state": "「리액트 훅을 활용한 마이크로 상태 관리」(다이시 카토)",
  "hooks-in-action": "「리액트 훅 인 액션」(존 라슨)",
};

/** 책을 바탕으로 한 글의 출처와, 책의 내용과 직접 쓴 내용을 구분하는 기준을 적는다 */
export function BookSource({
  book = "micro-state",
  chapter,
  title,
  children,
}: {
  book?: keyof typeof BOOKS;
  chapter: number;
  title: string;
  children?: ReactNode;
}) {
  return (
    <Callout title="출처와 예제의 구분">
      {BOOKS[book]} {chapter}장 「{title}」을 읽고 정리했습니다. 설명과 예제는 새로 썼고, 코드는 지금 설치된 버전에
      맞췄습니다. {children}
    </Callout>
  );
}
