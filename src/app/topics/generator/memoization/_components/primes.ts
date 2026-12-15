// 소수 목록을 만드는 두 가지 방법. 같은 isPrime을 써서 차이가 "다시 계산하느냐"에서만 나오게 한다.

export interface Counter {
  divisions: number;
}

/** 2부터 √n까지 나눠 본다. 나눗셈 한 번마다 counter를 센다. */
function isPrime(n: number, counter: Counter) {
  for (let d = 2; d * d <= n; d++) {
    counter.divisions++;
    if (n % d === 0) return false;
  }
  return n >= 2;
}

/* ---------------- 흔한 구현: 필요할 때마다 처음부터 계산한다 ---------------- */

/** 앞에서부터 count개의 소수. 이전에 계산한 결과를 기억하지 않는다. */
export function firstPrimes(count: number, counter: Counter) {
  const primes: number[] = [];
  for (let n = 2; primes.length < count; n++) {
    if (isPrime(n, counter)) primes.push(n);
  }
  return primes;
}

/* ---------------- 제너레이터: 멈춘 자리에서 이어서 계산하고, 결과를 쌓아 둔다 ---------------- */

/** 끝없는 소수 수열. next()를 부를 때마다 다음 소수 하나만 계산하고 멈춘다. */
export function* primeSequence(counter: Counter): Generator<number> {
  for (let n = 2; ; n++) {
    if (isPrime(n, counter)) yield n;
  }
}

/**
 * 이터레이터에 캐시를 씌운다 (접두사 캐시).
 * 이미 꺼낸 값은 배열에서 바로 돌려주고, 모자란 만큼만 이터레이터를 더 진행한다.
 */
export function memoSequence<T>(iterator: Iterator<T>) {
  const cache: T[] = [];
  return {
    slice(start: number, end: number) {
      // 캐시에 없는 부분만 이어서 계산한다. 제너레이터는 지난번에 멈춘 자리에서 다시 시작한다.
      while (cache.length < end) {
        const result = iterator.next();
        if (result.done) break;
        cache.push(result.value);
      }
      return cache.slice(start, end);
    },
    get size() {
      return cache.length;
    },
  };
}
