"use client";

import { createContext, memo, useContext, useReducer, type Dispatch } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderCard,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

const TRACKS = ["새벽 산책", "푸른 신호등", "늦은 퇴근길"];

interface PlayerState {
  volume: number;
  trackIndex: number;
}

type PlayerAction = { type: "volumeUp" } | { type: "nextTrack" };

const INITIAL_STATE: PlayerState = { volume: 5, trackIndex: 0 };

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "volumeUp":
      return { ...state, volume: state.volume + 1 };
    case "nextTrack":
      return { ...state, trackIndex: (state.trackIndex + 1) % TRACKS.length };
  }
}

type CardId = "volume" | "track" | "skip" | "playlist";
const CARD_IDS: CardId[] = ["volume", "track", "skip", "playlist"];

// 개선 전/후 데모의 렌더 기록
const singleLog = createRenderLog(CARD_IDS, "single");
const splitLog = createRenderLog(CARD_IDS, "split");

// ── 카드의 화면. 두 데모가 같이 쓰고, 값을 어디서 읽는지만 다르다 ──

function VolumeView({ log, volume, dispatch }: { log: RenderLog<CardId>; volume: number; dispatch: Dispatch<PlayerAction> }) {
  return (
    <RenderCard log={log} id="volume" title="볼륨" value={volume}>
      <DemoButton
        variant="primary"
        data-action={`${log.name}-volume-up`}
        onClick={() => {
          log.mark("볼륨을 올렸습니다");
          dispatch({ type: "volumeUp" });
        }}
      >
        +1
      </DemoButton>
    </RenderCard>
  );
}

function TrackView({ log, title }: { log: RenderLog<CardId>; title: string }) {
  return (
    <RenderCard log={log} id="track" title="재생 곡" value={<span className="font-sans text-base">{title}</span>} />
  );
}

function SkipView({ log, dispatch }: { log: RenderLog<CardId>; dispatch: Dispatch<PlayerAction> }) {
  return (
    <RenderCard log={log} id="skip" title="곡 넘기기">
      <DemoButton
        data-action={`${log.name}-next-track`}
        onClick={() => {
          log.mark("다음 곡으로 넘겼습니다");
          dispatch({ type: "nextTrack" });
        }}
      >
        다음 곡
      </DemoButton>
    </RenderCard>
  );
}

// Context를 읽지 않는 카드. memo가 부모 때문에 생기는 렌더를 막는지 보는 기준이다
const PlaylistCard = memo(function PlaylistCard({ log }: { log: RenderLog<CardId> }) {
  useRenderCount(log, "playlist", "");
  return (
    <RenderCard log={log} id="playlist" title="재생 목록" value={<span className="font-sans text-base">출근길</span>} />
  );
});

// ── 개선 전: Context 하나 ──

interface PlayerValue extends PlayerState {
  dispatch: Dispatch<PlayerAction>;
}

const PlayerContext = createContext<PlayerValue | null>(null);

function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("PlayerContext의 Provider가 필요합니다");
  return value;
}

const SingleVolumeCard = memo(function SingleVolumeCard() {
  const { volume, dispatch } = usePlayer();
  useRenderCount(singleLog, "volume", String(volume));
  return <VolumeView log={singleLog} volume={volume} dispatch={dispatch} />;
});

const SingleTrackCard = memo(function SingleTrackCard() {
  const { trackIndex } = usePlayer();
  useRenderCount(singleLog, "track", TRACKS[trackIndex]);
  return <TrackView log={singleLog} title={TRACKS[trackIndex]} />;
});

const SingleSkipCard = memo(function SingleSkipCard() {
  const { dispatch } = usePlayer();
  useRenderCount(singleLog, "skip", "");
  return <SkipView log={singleLog} dispatch={dispatch} />;
});

export function SingleContextPlayer() {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_STATE);
  return (
    <LiveDemo
      title="Context 하나에 모두 담은 경우"
      task="볼륨의 +1을 누르고, 어느 카드가 다시 렌더되는지 보세요."
      action={<RenderResetButton log={singleLog} />}
    >
      {/* value는 이 컴포넌트가 렌더될 때마다 새 객체다 */}
      <PlayerContext value={{ ...state, dispatch }}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <SingleVolumeCard />
          <SingleTrackCard />
          <SingleSkipCard />
          <PlaylistCard log={singleLog} />
        </div>
      </PlayerContext>
      <RenderResult log={singleLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}

// ── 개선 후: 값 조각별 Context와 dispatch Context ──

const VolumeContext = createContext(INITIAL_STATE.volume);
const TrackIndexContext = createContext(INITIAL_STATE.trackIndex);
const DispatchContext = createContext<Dispatch<PlayerAction>>(() => {});

const SplitVolumeCard = memo(function SplitVolumeCard() {
  const volume = useContext(VolumeContext);
  const dispatch = useContext(DispatchContext);
  useRenderCount(splitLog, "volume", String(volume));
  return <VolumeView log={splitLog} volume={volume} dispatch={dispatch} />;
});

const SplitTrackCard = memo(function SplitTrackCard() {
  const trackIndex = useContext(TrackIndexContext);
  useRenderCount(splitLog, "track", TRACKS[trackIndex]);
  return <TrackView log={splitLog} title={TRACKS[trackIndex]} />;
});

const SplitSkipCard = memo(function SplitSkipCard() {
  const dispatch = useContext(DispatchContext);
  useRenderCount(splitLog, "skip", "");
  return <SkipView log={splitLog} dispatch={dispatch} />;
});

export function SplitContextPlayer() {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_STATE);
  return (
    <LiveDemo
      title="값과 dispatch를 나눠 담은 경우"
      task="같은 +1과 다음 곡을 누르고, 위 데모와 비교해 보세요."
      action={<RenderResetButton log={splitLog} />}
    >
      <DispatchContext value={dispatch}>
        <VolumeContext value={state.volume}>
          <TrackIndexContext value={state.trackIndex}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <SplitVolumeCard />
              <SplitTrackCard />
              <SplitSkipCard />
              <PlaylistCard log={splitLog} />
            </div>
          </TrackIndexContext>
        </VolumeContext>
      </DispatchContext>
      <RenderResult log={splitLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}
