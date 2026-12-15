// 확장·서드파티 코드를 흉내 낸 함수를 HTML 안의 인라인 스크립트로 만든다.
// 이 스크립트는 파싱 중에 바로 실행되므로 React가 하이드레이션을 시작하기 전에 DOM을 바꾼다.
export function InlineScript({ fn, arg }: { fn: (arg: string) => void; arg?: string }) {
  const code = `(${fn.toString()})(${JSON.stringify(arg ?? "")})`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
