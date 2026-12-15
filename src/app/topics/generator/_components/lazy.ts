// 제너레이터로 만든 지연(lazy) 연산자. 07.2 무한 스트림과 07.3 파이프라인이 함께 쓴다.
// 각 연산자는 이터러블을 받아 이터러블을 돌려주고, 값이 필요해질 때만 한 개씩 앞 단계에서 꺼낸다.

export function* map<T, U>(source: Iterable<T>, fn: (value: T) => U): Generator<U> {
  for (const value of source) yield fn(value);
}

export function* filter<T>(source: Iterable<T>, predicate: (value: T) => boolean): Generator<T> {
  for (const value of source) if (predicate(value)) yield value;
}

/** 앞에서 count개만 꺼내고 멈춘다. 멈추면 for...of가 앞 단계 제너레이터의 return()을 불러 정리한다. */
export function* take<T>(source: Iterable<T>, count: number): Generator<T> {
  if (count <= 0) return;
  let taken = 0;
  for (const value of source) {
    yield value;
    if (++taken >= count) return;
  }
}

/** 이터러블을 받아 이터러블을 돌려주는 단계 (파이프라인의 부품) */
export type Step<T, U> = (source: Iterable<T>) => Iterable<U>;

// 파이프라인에서 쓰기 좋게 "데이터를 나중에 받는" 형태로 바꾼 연산자
export const mapStep =
  <T, U>(fn: (value: T) => U): Step<T, U> =>
  (source) =>
    map(source, fn);
export const filterStep =
  <T>(predicate: (value: T) => boolean): Step<T, T> =>
  (source) =>
    filter(source, predicate);
export const takeStep =
  <T>(count: number): Step<T, T> =>
  (source) =>
    take(source, count);

/** 단계들을 왼쪽부터 차례로 이어 붙인다. 아무것도 실행하지 않고 연결만 한다. */
export function pipe<A, B, C, D>(source: Iterable<A>, s1: Step<A, B>, s2: Step<B, C>, s3: Step<C, D>): Iterable<D>;
export function pipe<A, B, C, D, E>(
  source: Iterable<A>,
  s1: Step<A, B>,
  s2: Step<B, C>,
  s3: Step<C, D>,
  s4: Step<D, E>,
): Iterable<E>;
export function pipe(source: Iterable<unknown>, ...steps: Step<unknown, unknown>[]): Iterable<unknown> {
  return steps.reduce((acc, step) => step(acc), source);
}
