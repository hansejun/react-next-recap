// limit보다 작은 소수의 개수를 센다 (학습용 무거운 계산). 메인 스레드와 워커가 같은 코드를 쓴다.

export const LIMIT = 3_000_000;
const CHUNK_SIZE = 100_000;

export interface Progress {
  /** 여기까지 확인했다 */
  checked: number;
  /** 지금까지 찾은 소수 개수 */
  primes: number;
  limit: number;
}

function isPrime(n: number) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/**
 * 10만 개씩 확인할 때마다 진행 상황을 yield하고 멈춘다.
 * 계산 코드는 "언제 보고할지"만 정하고, 보고를 어떻게 전달할지(postMessage, setState)는 꺼내 쓰는 쪽이 정한다.
 */
export function* countPrimes(limit: number): Generator<Progress> {
  let primes = 0;
  for (let start = 0; start < limit; start += CHUNK_SIZE) {
    const end = Math.min(limit, start + CHUNK_SIZE);
    for (let n = start; n < end; n++) if (isPrime(n)) primes++;
    yield { checked: end, primes, limit };
  }
}
