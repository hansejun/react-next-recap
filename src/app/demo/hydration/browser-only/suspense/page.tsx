import { Suspense } from "react";
import { ThemeDemoShell } from "../_components/theme-demo-shell";
import { ThemeCardBrowserOnly } from "../_components/theme-cards";

export default function Page() {
  return (
    <ThemeDemoShell
      card={
        <Suspense fallback={<div className="h-[62px] rounded-md border border-neutral-200 bg-neutral-50" />}>
          <ThemeCardBrowserOnly />
        </Suspense>
      }
    />
  );
}
