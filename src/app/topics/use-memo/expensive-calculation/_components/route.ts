interface Stop {
  name: string;
  x: number;
  y: number;
}

export interface Route {
  order: string[];
  distance: number;
}

const between = (a: Stop, b: Stop) => Math.hypot(a.x - b.x, a.y - b.y);

/** 첫 배송지에서 출발해 나머지를 도는 모든 순서를 비교해 가장 짧은 경로를 찾는다. 배송지가 하나 늘면 시간이 몇 배로 는다 */
function findShortestRoute(stops: Stop[]): Route {
  let best: Stop[] = stops;
  let bestDistance = Infinity;
  const path = [stops[0]];
  const rest = stops.slice(1);

  function visit(distance: number) {
    if (rest.length === 0) {
      if (distance < bestDistance) {
        bestDistance = distance;
        best = [...path];
      }
      return;
    }
    for (let i = 0; i < rest.length; i += 1) {
      const [next] = rest.splice(i, 1);
      const step = between(path[path.length - 1], next);
      path.push(next);
      visit(distance + step);
      path.pop();
      rest.splice(i, 0, next);
    }
  }

  visit(0);
  return { order: best.map((stop) => stop.name), distance: Math.round(bestDistance * 10) / 10 };
}

const NAMES = [
  ["물류센터", "성수", "왕십리", "종로", "마포", "여의도", "반포", "강남", "잠실", "천호"],
  ["물류센터", "일산", "은평", "서대문", "용산", "이태원", "한남", "압구정", "청담", "건대"],
  ["물류센터", "목동", "신림", "사당", "양재", "판교", "분당", "수지", "광교", "수원"],
];

/** 배송 묶음 번호로 차량마다 배송지 10곳의 좌표를 정한다. 같은 번호면 항상 같은 좌표다 */
function createStops(batch: number): Stop[][] {
  return NAMES.map((names, vehicle) =>
    names.map((name, index) => ({
      name,
      x: (index * 37 + batch * 13 + vehicle * 7) % 41,
      y: (index * 23 + batch * 29 + vehicle * 11) % 43,
    })),
  );
}

/** 차량 3대의 가장 짧은 경로 */
export function planRoutes(batch: number): Route[] {
  return createStops(batch).map(findShortestRoute);
}
