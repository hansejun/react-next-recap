// 파일 편집을 막을지 정하는 조건 세 개를, 사람이 미리 판단해 둔 같은 편집 여섯 건에 적용한다.
// 편집 사례와 조건은 발표의 Observe 방식을 따라 해 보려고 만든 예제다.

export interface EditCase {
  file: string;
  work: string;
  /** 파일이 TanStack Query를 import하는지 */
  usesQuery: boolean;
  /** 이번 세션에서 스킬 목록을 조회했는지 */
  listViewed: boolean;
  /** TanStack Query 스킬 본문을 읽었는지 */
  skillRead: boolean;
  /** 사람의 판단. 사용법을 확인하지 않고 라이브러리 코드를 고치면 막아야 한다 */
  shouldBlock: boolean;
}

export const EDITS: EditCase[] = [
  { file: "Store.module.css", work: "간격 수정", usesQuery: false, listViewed: false, skillRead: false, shouldBlock: false },
  { file: "Button.tsx", work: "버튼 글자 수정", usesQuery: false, listViewed: false, skillRead: false, shouldBlock: false },
  { file: "useStores.ts", work: "쿼리 키 변경", usesQuery: true, listViewed: false, skillRead: false, shouldBlock: true },
  { file: "useOrders.ts", work: "목록만 조회하고 캐시 시간 변경", usesQuery: true, listViewed: true, skillRead: false, shouldBlock: true },
  { file: "StorePage.tsx", work: "화면에서 useQuery 옵션 추가", usesQuery: true, listViewed: true, skillRead: false, shouldBlock: true },
  { file: "useStock.ts", work: "스킬을 읽고 재시도 변경", usesQuery: true, listViewed: true, skillRead: true, shouldBlock: false },
];

export interface Policy {
  id: string;
  name: string;
  blocks: (edit: EditCase) => boolean;
}

export const POLICIES: Policy[] = [
  { id: "list", name: "스킬 목록을 조회했는가", blocks: (edit) => !edit.listViewed },
  { id: "filename", name: "use*.ts 파일이면 스킬을 읽었는가", blocks: (edit) => /^use.*\.ts$/.test(edit.file) && !edit.skillRead },
  { id: "import", name: "라이브러리를 import하면 스킬을 읽었는가", blocks: (edit) => edit.usesQuery && !edit.skillRead },
];

export type Judgement = "correct" | "missed" | "overblocked";

export function judge(policy: Policy, edit: EditCase): Judgement {
  const blocked = policy.blocks(edit);
  if (blocked === edit.shouldBlock) return "correct";
  return blocked ? "overblocked" : "missed";
}
