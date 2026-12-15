import type { MediaLike } from "./media-store";
import { CONSUMERS, VARIANTS, type Variant } from "./metrics";

// 시뮬레이터가 쓰는 가짜 브라우저 API와 측정값 저장소.
// 값 변경 시점을 버튼과 코드로 정확히 제어하려고 MediaQueryList 대신 직접 만든다.

export interface FakeMedia extends MediaLike {
  readonly listenerCount: number;
  set(next: boolean): void;
}

export function createFakeMedia(initial: boolean): FakeMedia {
  let matches = initial;
  const listeners = new Set<() => void>();
  return {
    get matches() {
      return matches;
    },
    get listenerCount() {
      return listeners.size;
    },
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
    set(next) {
      if (next === matches) return;
      matches = next;
      listeners.forEach((listener) => listener());
    },
  };
}

export interface Session {
  /** 마운트 직후(같은 커밋의 layout 단계)에 값을 바꾸는 시나리오인지 */
  race: boolean;
  media: Record<Variant, FakeMedia>;
  renders: Record<Variant, number>;
  wrongCommits: Record<Variant, number>;
  /** 소비자별로 마지막에 커밋된 값 */
  shown: Record<Variant, boolean[]>;
}

function perVariant<T>(make: () => T) {
  return Object.fromEntries(VARIANTS.map((variant) => [variant, make()])) as Record<Variant, T>;
}

export function createSession(initial: boolean, race: boolean): Session {
  return {
    race,
    media: perVariant(() => createFakeMedia(initial)),
    renders: perVariant(() => 0),
    wrongCommits: perVariant(() => 0),
    shown: perVariant(() => Array<boolean>(CONSUMERS).fill(false)),
  };
}

export function countRender(session: Session, variant: Variant) {
  session.renders[variant] += 1;
}

/** 커밋될 때마다 화면 값과 그 순간의 실제 값을 비교해 기록한다 */
export function recordCommit(session: Session, variant: Variant, index: number, shown: boolean) {
  session.shown[variant][index] = shown;
  if (shown !== session.media[variant].matches) session.wrongCommits[variant] += 1;
}

export function countMissed(session: Session, variant: Variant) {
  const actual = session.media[variant].matches;
  return session.shown[variant].filter((shown) => shown !== actual).length;
}
