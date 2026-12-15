// 가짜 팀원 API. 클라이언트에서 setTimeout으로 네트워크 지연과 실패를 흉내 낸다.

export type Role = "design" | "frontend" | "backend";

export interface Member {
  id: string;
  name: string;
  role: Role;
}

export const ROLES: { value: Role | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "design", label: "디자인" },
  { value: "frontend", label: "프론트엔드" },
  { value: "backend", label: "백엔드" },
];

/** 데모에서 네트워크 상황을 만드는 인자. 느린 응답 / 빈 응답 / 실패 / 정상 */
export type Scenario = "slow" | "empty" | "error" | "ok";

export const MEMBERS: Member[] = [
  { id: "m1", name: "민지", role: "design" },
  { id: "m2", name: "서준", role: "frontend" },
  { id: "m3", name: "하윤", role: "frontend" },
  { id: "m4", name: "도현", role: "backend" },
];

// 호출 수는 이벤트 핸들러·effect에서 호출될 때만 증가한다
export const apiStats = { calls: 0 };

export function fetchTeam(scenario: Scenario = "ok"): Promise<Member[]> {
  apiStats.calls += 1;
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        if (scenario === "error") reject(new Error("503 Service Unavailable"));
        else if (scenario === "empty") resolve([]);
        else resolve(MEMBERS);
      },
      scenario === "slow" ? 2000 : 400,
    );
  });
}
