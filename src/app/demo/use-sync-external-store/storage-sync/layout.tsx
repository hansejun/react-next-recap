import type { ReactNode } from "react";
import { PROBE_SCRIPT } from "./_components/probe";
import { Reporter } from "./_components/reporter";

// localStorage 동기화 데모의 공통 레이아웃. 글 안의 iframe으로 띄우므로 꾸밈 없이 내용만 둔다.
export default function StorageSyncDemoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl bg-white p-4 text-sm text-neutral-900">
      <script dangerouslySetInnerHTML={{ __html: PROBE_SCRIPT }} />
      {children}
      <Reporter />
    </div>
  );
}
