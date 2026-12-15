import { cloneElement, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from "react";

// asChild 패턴의 미니 구현. Radix UI의 Slot과 같은 아이디어다.
// 컴포넌트가 자기 요소를 그리는 대신, 자식 요소에 자신의 props를 합쳐 그 자식을 렌더한다.

type AnyProps = Record<string, unknown>;

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps, ...childProps };

  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];

    // 이벤트 핸들러: 둘 다 있으면 자식 것을 먼저, 이어서 Slot 것을 호출한다
    if (/^on[A-Z]/.test(key) && typeof slotValue === "function" && typeof childValue === "function") {
      merged[key] = (...args: unknown[]) => {
        childValue(...args);
        slotValue(...args);
      };
    }
  }

  // className은 덮어쓰지 않고 합친다
  merged.className = [slotProps.className, childProps.className].filter(Boolean).join(" ") || undefined;
  // style은 객체를 합치고 자식이 우선한다
  merged.style = { ...(slotProps.style as object), ...(childProps.style as object) };
  return merged;
}

export function Slot({ children, ...slotProps }: HTMLAttributes<HTMLElement> & { children?: ReactNode }) {
  if (!isValidElement(children)) return null;
  const child = children as ReactElement<AnyProps>;
  return cloneElement(child, mergeProps(slotProps as AnyProps, child.props));
}
