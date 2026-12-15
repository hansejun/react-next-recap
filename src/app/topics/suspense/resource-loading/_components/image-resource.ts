// 이미지를 Suspense가 기다릴 수 있는 "리소스"로 만든다.
// 같은 주소는 같은 Promise를 돌려줘야 한다. 렌더할 때마다 새 Promise를 만들면 React는 영원히 기다린다.

const cache = new Map<string, Promise<string>>();

/** 이미지를 내려받고 디코드까지 끝나면 이행되는 Promise. 미리 받기(선캐싱)에도 같은 함수를 쓴다. */
export function loadImage(src: string): Promise<string> {
  let promise = cache.get(src);
  if (!promise) {
    const image = new Image();
    image.src = src;
    // 실패해도 이행시킨다. 실패 처리는 <img>와 에러 바운더리에 맡긴다.
    const loading = image.decode().then(
      () => src,
      () => src,
    );
    // 이행된 상태를 Promise에 적어 두면, use()가 이미 받은 이미지를 기다리지 않고 바로 읽는다
    loading.then(() => Object.assign(loading, { status: "fulfilled", value: src }));
    cache.set(src, loading);
    promise = loading;
  }
  return promise;
}
