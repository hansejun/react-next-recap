"use client";

import { useId } from "react";
import { Field } from "./field";
import { GradientIcon } from "./gradient-icon";

// useId는 트리 위치로 id를 만들어 서버와 브라우저가 같은 값을 얻는다.
export function GoodField(props: { label: string; hint: string }) {
  const id = useId();
  return <Field id={id} {...props} />;
}

export function GoodIcon(props: { from: string; to: string }) {
  const id = useId();
  return <GradientIcon id={id} {...props} />;
}
