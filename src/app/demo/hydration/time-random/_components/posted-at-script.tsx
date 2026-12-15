"use client";

import { useId } from "react";
import { DATE_OPTIONS } from "./constants";
import { InlineScript } from "./inline-script";

export function PostedAtScript({ iso }: { iso: string }) {
  const id = useId();
  const options = JSON.stringify(DATE_OPTIONS);

  return (
    <>
      <time id={id} data-posted dateTime={iso} suppressHydrationWarning>
        {new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}
      </time>
      <InlineScript
        html={`{var n=document.getElementById(${JSON.stringify(id)});if(n)n.textContent=new Date(${JSON.stringify(iso)}).toLocaleString(undefined,${options})}`}
      />
    </>
  );
}
