"use client";

import { atom, Provider, useAtomValue, useSetAtom } from "jotai";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderCard,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

const nextCity = (city: string) => (city === "부산" ? "대전" : "부산");

// ── 객체 하나를 담은 atom ──
const profileAtom = atom({ name: "서윤", age: 29, city: "부산" });

// ── 작게 나눈 atom ──
const nameAtom = atom("서윤");
const ageAtom = atom(29);
const cityAtom = atom("부산");

// ── 객체 atom에서 파생 ──
const profileNameAtom = atom((get) => get(profileAtom).name);
const profileAgeAtom = atom((get) => get(profileAtom).age);
// 부를 때마다 새 객체를 돌려준다
const profileIntroAtom = atom((get) => {
  const { name, city } = get(profileAtom);
  return { name, city };
});

// ── 작은 atom에서 파생 ──
const introAtom = atom((get) => ({ name: get(nameAtom), city: get(cityAtom) }));
const ageGroupAtom = atom((get) => `${Math.floor(get(ageAtom) / 10) * 10}대`);

type CardId = "name" | "city" | "age" | "intro" | "group";

const objectLog = createRenderLog<CardId>(["name", "city", "age"], "object");
const derivedLog = createRenderLog<CardId>(["name", "intro", "age"], "derived");
const smallLog = createRenderLog<CardId>(["name", "intro", "group", "age"], "small");

const small = (text: string) => <span className="font-sans text-base">{text}</span>;

// ── 카드의 화면. 세 데모가 같이 쓰고, 값을 어디서 읽는지만 다르다 ──

function AgeView({ log, age, onAdd }: { log: RenderLog<CardId>; age: number; onAdd: () => void }) {
  return (
    <RenderCard log={log} id="age" title="나이" value={age}>
      <DemoButton
        variant="primary"
        data-action={`${log.name}-age`}
        onClick={() => {
          log.mark("나이를 올렸습니다");
          onAdd();
        }}
      >
        +1
      </DemoButton>
    </RenderCard>
  );
}

function CityButton({ log, onChange }: { log: RenderLog<CardId>; onChange: () => void }) {
  return (
    <DemoButton
      data-action={`${log.name}-city`}
      onClick={() => {
        log.mark("도시를 바꿨습니다");
        onChange();
      }}
    >
      도시 바꾸기
    </DemoButton>
  );
}

// ── 1. 객체 atom을 그대로 읽는다 ──

function ObjectNameCard() {
  const { name } = useAtomValue(profileAtom);
  useRenderCount(objectLog, "name", name);
  return <RenderCard log={objectLog} id="name" title="이름" value={small(name)} />;
}

function ObjectCityCard() {
  const { city } = useAtomValue(profileAtom);
  const setProfile = useSetAtom(profileAtom);
  useRenderCount(objectLog, "city", city);
  return (
    <RenderCard log={objectLog} id="city" title="도시" value={small(city)}>
      <CityButton log={objectLog} onChange={() => setProfile((p) => ({ ...p, city: nextCity(p.city) }))} />
    </RenderCard>
  );
}

function ObjectAgeCard() {
  const { age } = useAtomValue(profileAtom);
  const setProfile = useSetAtom(profileAtom);
  useRenderCount(objectLog, "age", String(age));
  return <AgeView log={objectLog} age={age} onAdd={() => setProfile((p) => ({ ...p, age: p.age + 1 }))} />;
}

export function ObjectAtomDemo() {
  return (
    <LiveDemo
      title="객체 atom을 그대로 읽는 경우"
      task="나이의 +1을 누르고, 어느 카드가 다시 렌더되는지 보세요."
      action={<RenderResetButton log={objectLog} />}
    >
      <Provider>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <ObjectNameCard />
          <ObjectCityCard />
          <ObjectAgeCard />
        </div>
      </Provider>
      <RenderResult log={objectLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}

// ── 2. 객체 atom은 두고 파생 atom으로 읽는다 ──

function DerivedNameCard() {
  const name = useAtomValue(profileNameAtom);
  useRenderCount(derivedLog, "name", name);
  return <RenderCard log={derivedLog} id="name" title="이름 (원시 값)" value={small(name)} />;
}

function DerivedIntroCard() {
  const intro = useAtomValue(profileIntroAtom);
  const setProfile = useSetAtom(profileAtom);
  const text = `${intro.name} · ${intro.city}`;
  useRenderCount(derivedLog, "intro", text);
  return (
    <RenderCard log={derivedLog} id="intro" title="소개 (새 객체)" value={small(text)}>
      <CityButton log={derivedLog} onChange={() => setProfile((p) => ({ ...p, city: nextCity(p.city) }))} />
    </RenderCard>
  );
}

function DerivedAgeCard() {
  const age = useAtomValue(profileAgeAtom);
  const setProfile = useSetAtom(profileAtom);
  useRenderCount(derivedLog, "age", String(age));
  return <AgeView log={derivedLog} age={age} onAdd={() => setProfile((p) => ({ ...p, age: p.age + 1 }))} />;
}

export function DerivedFromObjectDemo() {
  return (
    <LiveDemo
      title="객체 atom에서 파생한 값을 읽는 경우"
      task="나이의 +1을 누르고, 이름 카드와 소개 카드를 비교해 보세요."
      action={<RenderResetButton log={derivedLog} />}
    >
      <Provider>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <DerivedNameCard />
          <DerivedIntroCard />
          <DerivedAgeCard />
        </div>
      </Provider>
      <RenderResult log={derivedLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}

// ── 3. atom을 작게 나누고 파생 atom으로 합친다 ──

function SmallNameCard() {
  const name = useAtomValue(nameAtom);
  useRenderCount(smallLog, "name", name);
  return <RenderCard log={smallLog} id="name" title="이름" value={small(name)} />;
}

function SmallIntroCard() {
  const intro = useAtomValue(introAtom);
  const setCity = useSetAtom(cityAtom);
  const text = `${intro.name} · ${intro.city}`;
  useRenderCount(smallLog, "intro", text);
  return (
    <RenderCard log={smallLog} id="intro" title="소개 (새 객체)" value={small(text)}>
      <CityButton log={smallLog} onChange={() => setCity(nextCity)} />
    </RenderCard>
  );
}

function SmallGroupCard() {
  const group = useAtomValue(ageGroupAtom);
  useRenderCount(smallLog, "group", group);
  return <RenderCard log={smallLog} id="group" title="연령대 (원시 값)" value={small(group)} />;
}

function SmallAgeCard() {
  const age = useAtomValue(ageAtom);
  const setAge = useSetAtom(ageAtom);
  useRenderCount(smallLog, "age", String(age));
  return <AgeView log={smallLog} age={age} onAdd={() => setAge((n) => n + 1)} />;
}

export function SmallAtomDemo() {
  return (
    <LiveDemo
      title="atom을 나누고 파생 atom으로 합친 경우"
      task="나이의 +1을 두 번 누르고, 연령대 카드와 소개 카드를 보세요."
      action={<RenderResetButton log={smallLog} />}
    >
      <Provider>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <SmallNameCard />
          <SmallIntroCard />
          <SmallGroupCard />
          <SmallAgeCard />
        </div>
      </Provider>
      <RenderResult log={smallLog} idle="+1을 누르면 렌더된 카드 수가 여기에 나옵니다." />
    </LiveDemo>
  );
}
