import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SingleContextPlayer, SplitContextPlayer } from "./_components/player-demos";

const link = "underline underline-offset-4";

export default function SplittingContextPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Context로 상태 공유하기 · 19.1"
        title="Context 나누기: 값과 dispatch 따로 내려 주기"
        summary="객체 하나를 Context로 내려 주면 memo로 감싼 컴포넌트도 관계없는 값 때문에 다시 렌더됩니다. 값 조각마다 Context를 만들고 dispatch를 따로 내려 주면, 읽는 값이 바뀐 컴포넌트만 렌더됩니다."
      />

      <Section label="문제" title="볼륨만 올렸는데 곡 카드와 버튼 카드도 렌더된다">
        <p>
          음악 플레이어에 카드가 네 개 있습니다. 볼륨 카드는 <code>volume</code>을, 재생 곡 카드는{" "}
          <code>trackIndex</code>를 읽습니다. 곡 넘기기 카드는 값을 읽지 않고 <code>dispatch</code>만 씁니다. 재생 목록
          카드는 Context를 읽지 않습니다. 네 카드는 모두 <code>memo</code>로 감쌌습니다.
        </p>
        <SingleContextPlayer />
        <p>
          +1을 누르면 볼륨, 재생 곡, 곡 넘기기 카드가 렌더됩니다. 뒤의 두 카드는 화면에 보이는 것이 그대로입니다. 재생
          목록 카드만 렌더되지 않습니다.
        </p>
        <SubSection title="memo는 props만 비교한다">
          <p>
            <code>memo</code>는 부모가 다시 렌더될 때 props가 같으면 렌더를 건너뜁니다. 재생 목록 카드가 건너뛴 것이 이
            동작입니다. 하지만 <code>useContext</code>로 읽는 값은 props가 아닙니다. 그래서 Context의 값이 바뀌면{" "}
            <code>memo</code>와 상관없이 렌더됩니다.
          </p>
          <CodeBlock title="context-state/splitting-context/_components/player-demos.tsx" highlightLines={[12, 21]}>{`
// PlayerValue 타입은 { volume, trackIndex, dispatch }
// INITIAL_STATE는 { volume: 5, trackIndex: 0 }
const PlayerContext = createContext<PlayerValue | null>(null);

// useContext(PlayerContext)를 감싼 훅. Provider가 없으면 오류를 던진다
function usePlayer() {
  // ...
}

const SingleSkipCard = memo(function SingleSkipCard() {
  // dispatch만 꺼내지만, 값 객체 전체를 구독한다
  const { dispatch } = usePlayer();
  // ... 렌더 횟수 기록과 버튼 생략
});

export function SingleContextPlayer() {
  // playerReducer는 volumeUp, nextTrack 액션을 처리한다
  const [state, dispatch] = useReducer(playerReducer, INITIAL_STATE);
  return (
    // state가 바뀔 때마다 이 객체는 새로 만들어진다
    <PlayerContext value={{ ...state, dispatch }}>
      <SingleVolumeCard />
      <SingleTrackCard />
      <SingleSkipCard />
      <PlaylistCard />
    </PlayerContext>
  );
}
`}</CodeBlock>
          <p>
            새 객체를 받은 Provider는 <code>PlayerContext</code>를 읽는 카드를 모두 렌더합니다. 어떤 필드를 꺼냈는지는
            보지 않습니다. 이 비교 과정은{" "}
            <Link href="/topics/use-sync-external-store/global-store" className={link}>
              10.4 직접 만드는 전역 스토어
            </Link>
            에서 단계별로 다뤘습니다.
          </p>
          <p>
            <code>useMemo</code>로 객체를 감싸도 이 문제는 남습니다. <code>volume</code>이 바뀌면 객체를 새로 만들어야
            하기 때문입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="Context를 값 조각과 dispatch로 나눈다">
        <p>
          컴포넌트는 자기가 읽는 Context의 값이 바뀔 때만 렌더됩니다. 그래서 함께 읽지 않는 값은 다른 Context에
          담습니다. 방법은 두 가지입니다.
        </p>

        <SubSection title="1. 조각마다 useState와 Provider를 만든다">
          <p>
            값끼리 관계가 없으면 상태부터 따로 만듭니다. 아래 코드에서 <code>VolumeProvider</code>의 상태가 바뀌면{" "}
            <code>VolumeContext</code>를 읽는 컴포넌트만 렌더됩니다.
          </p>
          <CodeBlock title="조각별 Provider" highlightLines={[6, 11]}>{`
const VolumeContext = createContext(null);
const TrackContext = createContext(null);

function VolumeProvider({ children }) {
  const volumeState = useState(5); // [volume, setVolume]
  return <VolumeContext value={volumeState}>{children}</VolumeContext>;
}

function TrackProvider({ children }) {
  const trackState = useState(0); // [trackIndex, setTrackIndex]
  return <TrackContext value={trackState}>{children}</TrackContext>;
}
`}</CodeBlock>
          <p>
            Provider까지 나눠야 합니다. <code>useState</code>는 렌더마다 새 배열을 돌려주기 때문입니다. 한 컴포넌트에서
            두 상태를 만들면 볼륨만 바뀌어도 곡 쪽 배열이 새로 만들어집니다.
          </p>
        </SubSection>

        <SubSection title="2. useReducer 하나를 여러 Context로 내려 준다">
          <p>
            액션 하나가 여러 값을 함께 바꿔야 하면 상태는 <code>useReducer</code> 하나에 둡니다. 내려 줄 때만 나눕니다.
            카드는 필요한 Context만 읽습니다.
          </p>
          <CodeBlock title="context-state/splitting-context/_components/player-demos.tsx" highlightLines={[3, 9]}>{`
// DispatchContext는 다음 블록에서 만든다. 값을 읽지 않는 카드는 이것만 구독한다
const SplitSkipCard = memo(function SplitSkipCard() {
  const dispatch = useContext(DispatchContext);
  // ... 렌더 횟수 기록과 버튼 생략
});

const SplitVolumeCard = memo(function SplitVolumeCard() {
  const volume = useContext(VolumeContext);
  const dispatch = useContext(DispatchContext);
  // ...
});
`}</CodeBlock>
          <p>
            Provider는 세 겹입니다. <code>state.volume</code>과 <code>state.trackIndex</code>는 숫자라서, 값이 그대로면{" "}
            <code>Object.is</code> 비교가 같다고 판단합니다. <code>dispatch</code>는 React가 렌더 사이에 같은 함수를
            유지하므로 바뀌지 않습니다.
          </p>
          <CodeBlock title="context-state/splitting-context/_components/player-demos.tsx" highlightLines={[9, 10, 11]}>{`
// INITIAL_STATE는 { volume: 5, trackIndex: 0 }, PlayerAction은 volumeUp · nextTrack 액션 타입이다
// playerReducer는 액션에 따라 volume을 1 올리거나 trackIndex를 다음 곡으로 바꾼다
const VolumeContext = createContext(INITIAL_STATE.volume);
const TrackIndexContext = createContext(INITIAL_STATE.trackIndex);
const DispatchContext = createContext<Dispatch<PlayerAction>>(() => {});

// SplitContextPlayer 안
const [state, dispatch] = useReducer(playerReducer, INITIAL_STATE);
<DispatchContext value={dispatch}>
  <VolumeContext value={state.volume}>
    <TrackIndexContext value={state.trackIndex}>
      {/* 카드 네 개. 모두 memo로 감싼 컴포넌트다 */}
    </TrackIndexContext>
  </VolumeContext>
</DispatchContext>
`}</CodeBlock>
          <p>
            아래 데모는 위 데모와 카드가 같고 Context만 나눴습니다. +1을 누르면 볼륨 카드만 렌더됩니다.
          </p>
          <SplitContextPlayer />
          <p>
            카드의 <code>memo</code>는 그대로 필요합니다. 상태를 가진 <code>SplitContextPlayer</code>가 다시 렌더되기
            때문입니다. <code>memo</code>가 부모 때문에 생기는 렌더를 막고, Context를 나눈 것이 값 때문에 생기는 렌더를
            줄입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="읽는 값이 바뀐 카드만 렌더된다">
        <OutcomeTable
          columns={["Context 하나", "값과 dispatch를 나눈 Context"]}
          rows={[
            {
              action: "볼륨 +1을 누른다",
              results: ["볼륨, 재생 곡, 곡 넘기기 카드가 렌더됩니다", "볼륨 카드만 렌더됩니다"],
            },
            {
              action: "다음 곡을 누른다",
              results: ["볼륨, 재생 곡, 곡 넘기기 카드가 렌더됩니다", "재생 곡 카드만 렌더됩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Context 하나에 객체를 담으면 그 안에서 필드를 골라 구독할 수 없습니다. 나눈 단위가 렌더 단위입니다.
            </li>
            <li>값 조각이 늘면 Context와 Provider도 함께 늘어납니다.</li>
            <li>
              항상 함께 쓰는 값은 나누지 않는 편이 낫습니다. 예를 들어 사용자의 이름과 성을 늘 같이 보여 준다면 객체
              하나로 둡니다.
            </li>
            <li>
              렌더가 가벼우면 차이를 느끼기 어렵습니다. 저자는 성능 문제가 없다면 추가 렌더를 그대로 둬도 된다고
              봅니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/context-state" className={link}>
          ← 개요: Context로 상태 공유하기
        </Link>
        <Link href="/topics/context-state/state-context-factory" className={link}>
          다음: Provider와 훅을 만드는 팩토리 함수 →
        </Link>
      </PostFooter>
    </article>
  );
}
