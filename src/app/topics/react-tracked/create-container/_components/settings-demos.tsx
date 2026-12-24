"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { createContainer } from "react-tracked";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderCard,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

type Settings = { size: number; nickname: string };
type SetSettings = Dispatch<SetStateAction<Settings>>;

const DEFAULT_SETTINGS: Settings = { size: 16, nickname: "민트" };
const useSettingsValue = () => useState(DEFAULT_SETTINGS);

type CardId = "size" | "nickname" | "restoreA" | "restoreB";
const CARD_IDS: CardId[] = ["size", "nickname", "restoreA", "restoreB"];

// 개선 전/후 데모의 렌더 기록
const contextLog = createRenderLog(CARD_IDS, "context");
const trackedLog = createRenderLog(CARD_IDS, "tracked");

// ── 카드의 화면. 두 데모가 같이 쓰고, 상태를 어디서 읽는지만 다르다 ──

function SizeView({ log, size, setSettings }: { log: RenderLog<CardId>; size: number; setSettings: SetSettings }) {
  return (
    <RenderCard log={log} id="size" title="글자 크기" value={size}>
      <DemoButton
        variant="primary"
        data-action={`${log.name}-size-up`}
        onClick={() => {
          log.mark("글자 크기를 키웠습니다");
          setSettings((prev) => ({ ...prev, size: prev.size + 1 }));
        }}
      >
        +1
      </DemoButton>
    </RenderCard>
  );
}

function NicknameView({
  log,
  nickname,
  setSettings,
}: {
  log: RenderLog<CardId>;
  nickname: string;
  setSettings: SetSettings;
}) {
  return (
    <RenderCard log={log} id="nickname" title="닉네임" value={<span className="font-sans text-base">{nickname}</span>}>
      <DemoButton
        data-action={`${log.name}-nickname`}
        onClick={() => {
          log.mark("닉네임을 바꿨습니다");
          setSettings((prev) => ({ ...prev, nickname: prev.nickname === "민트" ? "라임" : "민트" }));
        }}
      >
        바꾸기
      </DemoButton>
    </RenderCard>
  );
}

function RestoreView({
  log,
  id,
  title,
  setSettings,
}: {
  log: RenderLog<CardId>;
  id: "restoreA" | "restoreB";
  title: string;
  setSettings: SetSettings;
}) {
  return (
    <RenderCard log={log} id={id} title={title}>
      <DemoButton
        data-action={`${log.name}-${id}`}
        onClick={() => {
          log.mark("기본값으로 되돌렸습니다");
          setSettings({ ...DEFAULT_SETTINGS });
        }}
      >
        기본값 복원
      </DemoButton>
    </RenderCard>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{children}</div>;
}

// ── 개선 전: Context와 useContext ──

const SettingsContext = createContext<[Settings, SetSettings] | null>(null);

function SettingsProvider({ children }: { children: ReactNode }) {
  return <SettingsContext value={useSettingsValue()}>{children}</SettingsContext>;
}

function useSettings() {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("SettingsContext의 Provider가 필요합니다");
  return value;
}

function ContextSizeCard() {
  const [settings, setSettings] = useSettings();
  useRenderCount(contextLog, "size", String(settings.size));
  return <SizeView log={contextLog} size={settings.size} setSettings={setSettings} />;
}

function ContextNicknameCard() {
  const [settings, setSettings] = useSettings();
  useRenderCount(contextLog, "nickname", settings.nickname);
  return <NicknameView log={contextLog} nickname={settings.nickname} setSettings={setSettings} />;
}

function ContextRestoreCard({ id, title }: { id: "restoreA" | "restoreB"; title: string }) {
  const [, setSettings] = useSettings();
  useRenderCount(contextLog, id, "");
  return <RestoreView log={contextLog} id={id} title={title} setSettings={setSettings} />;
}

export function ContextSettingsDemo() {
  return (
    <LiveDemo
      title="useContext로 읽는 설정 화면"
      task="글자 크기의 +1을 누르고, 어느 카드가 다시 렌더되는지 보세요."
      action={<RenderResetButton log={contextLog} />}
    >
      <SettingsProvider>
        <Grid>
          <ContextSizeCard />
          <ContextNicknameCard />
          <ContextRestoreCard id="restoreA" title="복원 A" />
          <ContextRestoreCard id="restoreB" title="복원 B" />
        </Grid>
      </SettingsProvider>
      <RenderResult log={contextLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}

// ── 개선 후: createContainer ──

const { Provider, useTracked, useUpdate } = createContainer(useSettingsValue);

function TrackedSizeCard() {
  const [settings, setSettings] = useTracked();
  useRenderCount(trackedLog, "size", String(settings.size));
  return <SizeView log={trackedLog} size={settings.size} setSettings={setSettings} />;
}

function TrackedNicknameCard() {
  const [settings, setSettings] = useTracked();
  useRenderCount(trackedLog, "nickname", settings.nickname);
  return <NicknameView log={trackedLog} nickname={settings.nickname} setSettings={setSettings} />;
}

// 상태를 하나도 읽지 않는 useTracked
function SetterFromTracked() {
  const [, setSettings] = useTracked();
  useRenderCount(trackedLog, "restoreA", "");
  return <RestoreView log={trackedLog} id="restoreA" title="A: useTracked" setSettings={setSettings} />;
}

function SetterFromUpdate() {
  const setSettings = useUpdate();
  useRenderCount(trackedLog, "restoreB", "");
  return <RestoreView log={trackedLog} id="restoreB" title="B: useUpdate" setSettings={setSettings} />;
}

export function TrackedSettingsDemo() {
  return (
    <LiveDemo
      title="createContainer로 읽는 설정 화면"
      task="같은 +1을 누르고, 복원 A와 B 카드를 비교해 보세요."
      action={<RenderResetButton log={trackedLog} />}
    >
      <Provider>
        <Grid>
          <TrackedSizeCard />
          <TrackedNicknameCard />
          <SetterFromTracked />
          <SetterFromUpdate />
        </Grid>
      </Provider>
      <RenderResult log={trackedLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}
