import {
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type Ref,
  type RefCallback,
} from "react";

type Handler<E> = ((event: E) => void) | undefined;

/** 핸들러를 순서대로 모두 호출하는 하나의 핸들러로 합친다 (undefined는 건너뛴다) */
export function callAll<E>(...fns: Handler<E>[]) {
  return (event: E) => {
    for (const fn of fns) fn?.(event);
  };
}

/** 사용자의 ref와 훅 내부의 ref를 둘 다 채우는 callback ref로 합친다 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}

// ① 상태만 돌려주는 훅: 접근성 속성은 사용하는 쪽이 알아서 붙여야 한다
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  return { on, toggle: () => setOn((value) => !value) };
}

// ② Props Collection: 미리 만든 props 객체를 돌려준다
export function useDisclosureCollection(initial = false) {
  const { on, toggle } = useToggle(initial);
  const togglerId = useId();
  const panelId = useId();
  return {
    on,
    togglerProps: { id: togglerId, onClick: toggle, "aria-expanded": on, "aria-controls": panelId },
    panelProps: { id: panelId, role: "region", "aria-labelledby": togglerId, hidden: !on },
  };
}

type TogglerProps = ComponentPropsWithRef<"button">;
type PanelProps = ComponentPropsWithRef<"div">;

// ③ Prop Getter: 사용자 props를 받아 내부 props와 합친 결과를 돌려주는 함수를 돌려준다
export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial);
  const togglerRef = useRef<HTMLButtonElement>(null);
  const togglerId = useId();
  const panelId = useId();

  function getTogglerProps({ onClick, ref, ...rest }: TogglerProps = {}): TogglerProps {
    return {
      id: togglerId,
      "aria-expanded": open,
      "aria-controls": panelId,
      // 일반 속성은 사용자 값이 이긴다
      ...rest,
      // ref는 둘 다 채운다
      ref: mergeRefs(ref, togglerRef),
      // 핸들러는 사용자 것을 먼저, 내부 것을 나중에 모두 호출한다
      onClick: callAll(onClick, (event: MouseEvent<HTMLButtonElement>) => {
        // 사용자가 preventDefault()를 부르면 내부 동작(토글)을 건너뛴다
        if (!event.defaultPrevented) setOpen((value) => !value);
      }),
    };
  }

  function getPanelProps(props: PanelProps = {}): PanelProps {
    return { id: panelId, role: "region", "aria-labelledby": togglerId, hidden: !open, ...props };
  }

  // 닫고 토글 버튼으로 포커스를 돌려준다
  function close() {
    setOpen(false);
    togglerRef.current?.focus();
  }

  return { open, close, getTogglerProps, getPanelProps };
}
