"use client";

import { QueryClient, QueryClientProvider, queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createUserApi, USER_IDS, type Trace, type UserApi } from "./user-api";

const userQuery = (api: UserApi, id: string) =>
  queryOptions({ queryKey: ["user", id], queryFn: () => api.fetchUser(id), staleTime: Infinity });
const activityQuery = (api: UserApi, id: string) =>
  queryOptions({ queryKey: ["activities", id], queryFn: () => api.fetchActivities(id), staleTime: Infinity });

function UserPanel({ api, id }: { api: UserApi; id: string }) {
  const { data: user } = useSuspenseQuery(userQuery(api, id));
  useEffect(() => api.markShown("userShown"), [api, id]);
  return (
    <>
      <p className="font-semibold">
        {user.name} · {user.team}
      </p>
      <Suspense fallback={<p>활동 기록을 불러오는 중</p>}>
        <Activities api={api} id={id} />
      </Suspense>
    </>
  );
}

function Activities({ api, id }: { api: UserApi; id: string }) {
  const { data: activities } = useSuspenseQuery(activityQuery(api, id));
  useEffect(() => api.markShown("shown"), [api, id]);
  return (
    <ul>
      {activities.map((each) => (
        <li key={each}>{each}</li>
      ))}
    </ul>
  );
}

const describe = (range: Trace["user"]) =>
  !range ? "아직 보내지 않음" : range.to === undefined ? `${range.from}ms에 시작` : `${range.from}ms → ${range.to}ms`;

/** 시각만 따로 구독해, 기록이 바뀌어도 측정 대상은 다시 렌더하지 않는다 */
function TraceView({ name, api }: { name: string; api: UserApi }) {
  const trace = useSyncExternalStore(api.subscribe, api.getTrace, api.getTrace);
  const waited = trace.activity && trace.activity.from > 100;
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt>사용자 정보 요청</dt>
        <dd data-stat={`${name}-user`} className="font-mono tabular-nums">{describe(trace.user)}</dd>
        <dt>활동 기록 요청</dt>
        <dd data-stat={`${name}-activity`} className="font-mono tabular-nums">{describe(trace.activity)}</dd>
      </dl>
      <DemoResult>
        <span data-stat={`${name}-shown`} data-trace={JSON.stringify(trace)}>
          {trace.shown === undefined
            ? "활동 기록이 나온 시각이 여기에 나옵니다."
            : `클릭하고 ${trace.shown}ms 뒤에 활동 기록이 나왔습니다. ${waited ? "사용자 정보를 받은 뒤에야 요청했습니다." : "두 요청을 함께 시작했습니다."}`}
        </span>
      </DemoResult>
    </>
  );
}

function Demo({ name, title, api, prefetch }: { name: string; title: string; api: UserApi; prefetch: boolean }) {
  const queryClient = useQueryClient();
  const [id, setId] = useState<string | null>(null);

  function selectUser(next: string) {
    queryClient.removeQueries(); // 데모에서 같은 사용자를 다시 눌러도 요청하도록 캐시를 비운다
    api.startTrace();
    if (prefetch) {
      queryClient.prefetchQuery(userQuery(api, next));
      queryClient.prefetchQuery(activityQuery(api, next));
    }
    setId(next);
  }

  return (
    <LiveDemo title={title} task="사용자를 고르고, 활동 기록 요청이 언제 시작되는지 보세요.">
      <div className="flex flex-wrap gap-2">
        {USER_IDS.filter((each) => each !== id).map((each, index) => (
          <DemoButton
            key={each}
            variant={id === null && index === 0 ? "primary" : "outline"}
            data-action={`${name}-${each}`}
            onClick={() => selectUser(each)}
          >
            {each}
          </DemoButton>
        ))}
      </div>
      <div className={`min-h-24 rounded-md border p-3 text-sm leading-6 ${DEMO_TONE.neutral.card}`}>
        {id ? (
          <Suspense key={id} fallback={<p>사용자 정보를 불러오는 중</p>}>
            <UserPanel api={api} id={id} />
          </Suspense>
        ) : (
          "고른 사용자가 없습니다"
        )}
      </div>
      <TraceView name={name} api={api} />
    </LiveDemo>
  );
}

function DemoWithClient(props: Parameters<typeof Demo>[0]) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <Demo {...props} />
    </QueryClientProvider>
  );
}

const sequentialApi = createUserApi();
const parallelApi = createUserApi();

export function SequentialDemo() {
  return <DemoWithClient name="sequential" title="렌더할 때 요청한 경우" api={sequentialApi} prefetch={false} />;
}

export function ParallelDemo() {
  return <DemoWithClient name="parallel" title="클릭할 때 함께 요청한 경우" api={parallelApi} prefetch />;
}
