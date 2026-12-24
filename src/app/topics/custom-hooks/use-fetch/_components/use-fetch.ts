"use client";

import { useEffect, useState } from "react";
import { getJson } from "./api";

export type FetchState =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; message: string };

export function useFetch(url: string): FetchState {
  // 어느 주소의 결과인지 함께 저장한다
  const [result, setResult] = useState<{ url: string; state: FetchState } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getJson(url, controller.signal).then(
      (data) => setResult({ url, state: { status: "success", data } }),
      (error: Error) => setResult({ url, state: { status: "error", message: error.message } }),
    );
    return () => controller.abort();
  }, [url]);

  // 저장된 결과가 지금 주소의 것이 아니면 아직 기다리는 중이다
  return result?.url === url ? result.state : { status: "loading" };
}
