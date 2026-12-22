import { useQuery, type QueryClient } from "@tanstack/react-query";

// 생성된 훅과 정책을 담은 훅이 같은 요청 실패에 어떻게 반응하는지 비교하기 위한 코드.
// 서버만 흉내 내고, 재시도는 실제 TanStack Query가 한다.

export type Failure = "timeout" | "network";

/** 실패 응답. timeout은 서버가 처리하다 시간을 넘긴 504, network는 서버에 닿기 전에 끊긴 요청이다 */
export class RequestError extends Error {
  constructor(readonly status: number | undefined) {
    super(status ? `HTTP ${status}` : "네트워크 끊김");
  }
}

export interface Attempt {
  ok: boolean;
  label: string;
}

/** 요청을 받을 때마다 결과를 기록하는 가짜 서버 */
export function createServer(failure: Failure, record: (attempt: Attempt) => void) {
  let count = 0;
  return async function getStores(): Promise<string[]> {
    count += 1;
    const current = count;
    await new Promise((resolve) => setTimeout(resolve, 350));
    // timeout: 서버가 밀려 있어 몇 번을 보내도 실패한다. network: 첫 요청만 끊긴다
    if (failure === "timeout" || current === 1) {
      const error = new RequestError(failure === "timeout" ? 504 : undefined);
      record({ ok: false, label: error.message });
      throw error;
    }
    record({ ok: true, label: "200" });
    return ["강남점", "명동점", "성수점"];
  };
}

type GetStores = () => Promise<string[]>;
type Retry = (failureCount: number, error: Error) => boolean;

/** Orval이 만든 훅의 자리. 재시도를 정하지 않아 TanStack Query 기본값(3번)을 따른다 */
export function useGetStores(getStores: GetStores, client: QueryClient, options?: { retry: Retry }) {
  return useQuery({ queryKey: ["stores"], queryFn: getStores, ...options }, client);
}

/** 서버가 시간을 넘긴 요청은 다시 보내지 않는다. 그 밖의 실패는 두 번까지 다시 보낸다 */
const shouldRetry: Retry = (failureCount, error) =>
  !(error instanceof RequestError && error.status === 504) && failureCount < 2;

/** 서비스 정책을 담은 훅. 화면은 이 훅만 쓴다 */
export function useStoreList(getStores: GetStores, client: QueryClient) {
  return useGetStores(getStores, client, { retry: shouldRetry });
}
