---
name: waterfall
description: 페이지 로딩·렌더링·하이드레이션처럼 시간에 따라 진행되는 과정을 실제로 측정해, 이 프로젝트의 공용 Waterfall 컴포넌트로 시간 축 도식을 만들거나 고친다. 사용자가 "waterfall 만들어줘", "워터폴 시각화", "타임라인이 알아보기 힘들다", "로딩 과정을 그려줘", "개선 전후를 시간 축으로 비교"라고 하거나 글의 시간 축 도식을 추가·수정할 때 사용한다. 실제 시간이 없는 순서도·단계 카드(FlowPlayer 등), 수치만 비교하는 표(MetricTable)나 일반 차트에는 사용하지 않는다.
version: 0.1.0
---

# 워터폴 도식 작성

독자가 범례를 오가지 않고 "무엇이 무엇을 기다렸고, 그래서 사용자가 무엇을 겪었는지"를 읽게 만든다.
도식은 `src/components/waterfall.tsx`의 `Waterfall`로 그리고, 모든 막대는 측정값으로 만든다.

## 1. 도식이 답할 질문을 정한다

- 결론이 되는 시각 하나를 고른다(예: 좋아요 버튼이 동작한 시각). 이것이 `goal`이 된다.
- 그 시각을 늦춘 일을 적는다. 결론과 무관한 일은 행에 넣지 않는다.
- 시간값 없이 순서만 중요하면 워터폴을 쓰지 않는다. 단계 도식이 더 알맞다.

## 2. 측정한다

막대의 시작과 끝을 추정하지 않는다. 프로덕션 빌드에서 5회 재고 중앙값을 쓴다.

1. 다른 세션이 `.next`를 쓰고 있는지 확인한다: `pgrep -fl "next (start|build)"`. 쓰고 있으면 빌드하지 않고 기다린다.
2. `pnpm build && pnpm exec next start -p 3210`으로 띄운다. 측정이 끝나면 직접 띄운 서버만 끈다.
3. 측정한다. 측정 중에는 lint나 빌드처럼 CPU를 쓰는 일을 함께 돌리지 않는다.

```bash
node .claude/skills/waterfall/scripts/measure.mjs \
  http://localhost:3210/demo/<slug>/<before> http://localhost:3210/demo/<slug>/<after> \
  --until "window.__marks?.interactive"
```

첫 페인트, HTML 조각 도착, CSS·JS 내려받기, React가 클릭을 듣기 시작한 시각, 최장 Long Task, 데모가 남긴 `window.__marks`가 나온다.
클릭 뒤의 과정처럼 상호작용이 필요하면 스크립트를 스크래치패드에 복사해 조작을 추가한다. 이때 다음을 지킨다.

- 측정값이 다른 시나리오(아무것도 안 누름 / 계속 클릭 / 도중에 한 번 클릭)를 한 도식에 섞지 않는다. 클릭은 하이드레이션 순서 자체를 바꾼다.
- `window.__marks`는 JS가 실행된 시각이다. 앞선 CSS를 기다리느라 네트워크 도착보다 수백 ms 늦을 수 있으므로 HTML 도착 막대에는 네트워크 시각을 쓴다.
- 새로 잰 값이 글의 기존 수치나 설명과 다르면 도식만 맞추지 않는다. 글의 문장, `MetricTable`, 제목, `src/lib/topics.ts`와 `README.md`의 설명까지 함께 고치고 사용자에게 알린다.

## 3. 데이터를 둔다

측정한 시각은 숫자(ms)로 주제의 지표 파일(`_components/metric-definitions.ts`)에 모은다. 측정 조건을 주석으로 남긴다.
막대에 적는 시간은 손으로 쓰지 않고 이 값에서 계산한다. 예시: `HYDRATION_TRACE`(`src/app/topics/suspense/_components/metric-definitions.ts`).

## 4. 패널을 구성한다

도식 컴포넌트는 주제의 `_components/`에 두고 `panels`만 만든다.
완성된 예시는 `src/app/topics/suspense/streaming-hydration/_components/hydration-waterfall.tsx`다.

| 항목 | 규칙 |
|---|---|
| `goal` | 결론 시각 하나. 제목 옆 숫자와 세로선이 된다 |
| `phases` | 사용자가 겪는 상태. 0부터 `max`까지 빈틈없이 잇고, 사용자의 말로 쓴다("눌러도 반응 없음") |
| `rows` | 한 줄에 한 가지 일. 이름은 `주체 · 대상`("HTML · 댓글") |
| `bars` | `wait`(기다림, 점선) · `network`(내려받기, 파랑) · `cpu`(계산, 노랑). 이름이나 시간을 짧게 직접 적는다 |
| `notes` | 패널마다 세 개 안팎. 막대의 `note` 번호와 짝을 맞추고, 한 문장으로 "왜"를 쓴다 |
| `caption` | 색과 세로선의 뜻, 생소한 용어, 측정 횟수 |
| `axisLabel` | 0이 요청이 아니면 바꾼다("클릭 후 시간") |

지킬 것:

- 비교하는 패널은 행의 이름·순서와 `max`를 똑같이 맞춘다. 그래야 줄어든 만큼이 눈에 보인다.
- 빈 구간을 남기지 않는다. 비어 보이면 빠뜨린 일(대개 JS 내려받기나 대기)이 있는 것이다.
- 한 줄에 서버·네트워크·브라우저의 일을 섞지 않는다.
- 값을 `title` 속성에만 두지 않는다. 보이지 않는 값은 없는 값과 같다.
- 전문 용어는 쉬운 말로 바꾸고 `caption`에서 한 번 연결한다("동작 연결은 하이드레이션을 뜻한다").
- 글에서는 도식 바로 앞에 어디를 먼저 볼지 한두 문장으로 안내한다.

## 5. 화면을 검사한다

```bash
node .claude/skills/waterfall/scripts/check-figure.mjs http://localhost:3000/topics/<slug>/<page-slug> <스크래치패드>
```

390·768·1280px, 라이트·다크에서 글자 잘림과 겹침, 도식 밖으로 나간 요소, 가로 스크롤, 콘솔 오류를 검사하고 스크린샷을 남긴다.
PASS여도 스크린샷을 직접 열어 다음을 확인한다.

- 도식만 보고 "왜 빨라졌는지"를 한 문장으로 말할 수 있는가
- 모바일에서 결론 시각이 스크롤 없이 보이는가
- 막대 길이와 적힌 숫자가 맞는가

마지막으로 `pnpm lint`, 타입 체크, 프로덕션 빌드를 통과시킨다.

## 컴포넌트를 고칠 때

`Waterfall`은 여러 주제가 함께 쓴다. 바꾼 뒤에는 `grep -rln "components/waterfall" src`로 찾은 모든 글을 5번으로 다시 검사한다.
한 글에만 필요한 모양은 컴포넌트에 넣지 않고 데이터(행, 라벨)로 표현할 수 있는지 먼저 본다.

## 스크립트

- `scripts/measure.mjs`: 느린 네트워크·CPU 조건으로 페이지 로딩을 여러 번 재고 중앙값을 출력한다
- `scripts/check-figure.mjs`: 도식을 폭·색 모드별로 검사하고 스크린샷을 저장한다
- `scripts/browser.mjs`: 두 스크립트가 함께 쓰는 브라우저 실행 코드
