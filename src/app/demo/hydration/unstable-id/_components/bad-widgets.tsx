"use client";

import { useState } from "react";
import { Field } from "./field";
import { GradientIcon } from "./gradient-icon";
import { nextId } from "./module-id";

// 렌더 중에 모듈 카운터로 id를 만든다. 서버와 브라우저의 카운터 값이 서로 다르다.
export function BadField(props: { label: string; hint: string }) {
  const [id] = useState(() => nextId("field"));
  return <Field id={id} {...props} />;
}

export function BadIcon(props: { from: string; to: string }) {
  const [id] = useState(() => nextId("grad"));
  return <GradientIcon id={id} {...props} />;
}
