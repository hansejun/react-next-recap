"use client";

import dynamic from "next/dynamic";

// ssr: false → 서버에서는 아무것도 그리지 않는다. HTML에는 이 컴포넌트 자리가 비어 있다.
export const ClientOnlyProduct = dynamic(() => import("./client-product").then((mod) => mod.ClientProduct), {
  ssr: false,
});
