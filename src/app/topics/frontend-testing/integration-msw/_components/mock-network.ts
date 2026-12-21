// 데모용 가짜 네트워크. 경로마다 응답을 정해 두고, 그 규칙으로 답하는 fetch 함수를 만든다.
// MSW는 같은 일을 Service Worker(브라우저)나 Node의 요청 가로채기로 하므로 앱 코드를 바꿀 필요가 없다.
// 데모는 브라우저 전체에 영향을 주지 않으려고 fetch 함수를 바꿔 끼우는 방식으로 흉내 낸다.

export interface MockRoute {
  path: string;
  respond: () => Response;
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export function createMockFetch(routes: MockRoute[], latency = 30): typeof fetch {
  return async (input) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const route = routes.find((item) => url.endsWith(item.path));
    // MSW의 onUnhandledRequest: "error"처럼, 정하지 않은 요청은 실패로 만든다
    if (!route) throw new Error(`처리할 핸들러가 없는 요청: ${url}`);
    await new Promise((resolve) => setTimeout(resolve, latency));
    return route.respond();
  };
}
