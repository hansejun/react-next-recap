// @a2ui/react는 zod 3을, claude-agent-sdk는 zod 4를 peer로 요구한다.
// 같은 이름의 peer는 루트에서 한 버전으로만 풀리므로, @a2ui/react는 peer 대신 zod 3을 직접 의존성으로 받게 한다.
// package.json의 zod(4)는 claude-agent-sdk의 peer용이고, zod3 별칭은 a2ui-catalog.ts가 @a2ui/*와 같은 zod 3 스키마를 만들 때 쓴다.
// (@a2ui/react는 런타임에서 zod를 쓰지 않고 타입만 쓴다. 이 타입이 web_core의 zod 3 타입과 같아야 컴파일된다)
function readPackage(pkg) {
  if (pkg.name === "@a2ui/react") {
    delete pkg.peerDependencies?.zod;
    pkg.dependencies = { ...pkg.dependencies, zod: "3.25.76" };
  }
  return pkg;
}

module.exports = { hooks: { readPackage } };
