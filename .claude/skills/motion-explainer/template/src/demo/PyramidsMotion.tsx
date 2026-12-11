import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  THEMES,
  Backdrop,
  Camera,
  SceneShell,
  TRANSITION,
  KineticText,
  WipeText,
  CountUp,
  NodeNetwork,
  Dial,
  HLine,
  GlowOrb,
  Orbit,
  Avatar,
  FlatPerson,
  GlassPanel,
  BarChart,
  Chip,
  LogoReveal,
  Caption,
  prog,
  EASE,
  FONT_DISPLAY,
  NetNode,
  NetEdge,
} from "../lib/motion";

const T = THEMES;

/* 1 — logo reveal */
const Intro: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur} enter="fade">
    <Backdrop theme={T.light} glows />
    <LogoReveal theme={T.light} icon="pyramid" title="THE PYRAMIDS" subtitle="4,500 YEARS OF ENGINEERING" delay={8} />
  </SceneShell>
);

/* 2 — evolution network with camera pan */
const nodes: NetNode[] = [
  { id: "root", x: 200, y: 540, r: 26, variant: "dark", at: 0 },
  { id: "mastaba", x: 480, y: 380, r: 62, icon: "block", label: "MASTABA · 3100 BC", at: 14 },
  { id: "step", x: 900, y: 640, r: 62, icon: "steps", label: "STEP PYRAMID · 2670 BC", at: 44 },
  { id: "bent", x: 1320, y: 380, r: 62, icon: "pyramid", label: "BENT · 2600 BC", at: 78 },
  { id: "red", x: 1740, y: 640, r: 62, icon: "pyramid", label: "RED · 2590 BC", at: 108 },
  { id: "great", x: 2200, y: 460, r: 90, icon: "crown", label: "GREAT PYRAMID · 2560 BC", at: 140 },
  // decorative satellites
  { id: "s1", x: 300, y: 820, r: 24, icon: "person", variant: "dark", at: 34 },
  { id: "s2", x: 700, y: 840, r: 24, icon: "person", variant: "dark", at: 60 },
  { id: "s3", x: 1100, y: 860, r: 24, icon: "person", variant: "dark", at: 90 },
  { id: "s4", x: 1520, y: 860, r: 24, icon: "person", variant: "dark", at: 120 },
  { id: "s5", x: 1980, y: 860, r: 24, icon: "person", variant: "dark", at: 150 },
  { id: "s6", x: 2420, y: 800, r: 24, icon: "person", variant: "dark", at: 168 },
];
const edges: NetEdge[] = [
  { from: "root", to: "mastaba", at: 0, elbow: "hv" },
  { from: "mastaba", to: "step", at: 26 },
  { from: "step", to: "bent", at: 58 },
  { from: "bent", to: "red", at: 90 },
  { from: "red", to: "great", at: 120 },
  { from: "mastaba", to: "s1", at: 22, elbow: "hv" },
  { from: "step", to: "s2", at: 48, elbow: "hv" },
  { from: "step", to: "s3", at: 78 },
  { from: "bent", to: "s4", at: 108, elbow: "hv" },
  { from: "red", to: "s5", at: 136, elbow: "hv" },
  { from: "great", to: "s6", at: 156, elbow: "hv" },
];
const Evolution: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur}>
    <Backdrop theme={T.teal} grid />
    <Camera
      keys={[
        { f: 0, zoom: 1.35, x: 420, y: 520 },
        { f: 70, zoom: 1.15, x: 900, y: 540 },
        { f: 140, zoom: 1.1, x: 1500, y: 520 },
        { f: 200, zoom: 0.78, x: 1300, y: 520 },
      ]}
    >
      <div style={{ position: "absolute", width: 2600, height: 1080 }}>
        <NodeNetwork nodes={nodes} edges={edges} theme={T.teal} />
      </div>
    </Camera>
    <div style={{ position: "absolute", top: 70, left: 90 }}>
      <KineticText text="FROM BENCH TO WONDER" size={64} color={T.teal.ink} align="left" delay={6} />
      <WipeText text="Each king learned from the last one's mistakes." delay={24} size={30} color={T.teal.inkSoft} />
    </div>
  </SceneShell>
);

/* 3 — dial: one zooms out into three stats */
const Stats: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const split = prog(f, 55, 35, EASE.inOut);
  const turn = (d: number) => prog(f, d, 50, EASE.inOut) * 140;
  const xs = [560, 960, 1360];
  const stats = [
    { to: 146, suffix: " M", label: "TALL", icon: "ruler" as const },
    { to: 2.3, suffix: "M", label: "STONE BLOCKS", icon: "block" as const, dec: 1 },
    { to: 20, suffix: " YRS", label: "TO BUILD", icon: "clock" as const },
  ];
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={T.teal} />
      <Camera keys={[{ f: 0, zoom: 1.9 }, { f: 50, zoom: 1.6 }, { f: 95, zoom: 1 }]}>
        <HLine y={540} x1={0} x2={1920} theme={T.teal} delay={4} />
        {xs.map((x, i) => (
          <Dial key={i} x={x} y={540} r={120} theme={T.teal} delay={i === 1 ? 0 : 60} turn={turn(i === 1 ? 10 : 100 + i * 12)} progress={prog(f, 110 + i * 14, 30)} icon={stats[i].icon} rings={i === 1 && split < 0.5} />
        ))}
        {xs.map((x, i) => (
          <div key={"l" + i} style={{ position: "absolute", left: x - 200, width: 400, top: 720, textAlign: "center", opacity: prog(f, 105 + i * 14, 12) }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: T.teal.ink }}>
              <CountUp to={stats[i].to} delay={105 + i * 14} dur={45} decimals={stats[i].dec ?? 0} suffix={stats[i].suffix} />
            </div>
            <KineticText text={stats[i].label} delay={112 + i * 14} size={30} color={T.teal.inkSoft} />
          </div>
        ))}
      </Camera>
      <div style={{ position: "absolute", top: 70, width: "100%" }}>
        <KineticText text="THE GREAT PYRAMID OF GIZA" size={60} color={T.teal.ink} delay={90} />
      </div>
    </SceneShell>
  );
};

/* 4 — orbit: who built it */
const Builders: React.FC<{ dur: number }> = ({ dur }) => {
  const shirts = ["#ff8a3d", "#3d7bff", "#22b07d", "#ff5a7a", "#8a5cff", "#ffc23d"];
  const items = shirts.map((s, i) => ({ ring: i % 3, phase: (i / shirts.length) * Math.PI * 2, node: <Avatar size={78} shirt={s} hair={i % 2 ? "#3a2416" : "#111"} skin={i % 3 === 0 ? "#c98b62" : "#e0a77e"} /> }));
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={T.azure} bokeh />
      <Camera keys={[{ f: 0, zoom: 1.25, y: 560 }, { f: dur, zoom: 1, y: 540 }]}>
        <Orbit cx={960} cy={560} rx={380} ry={130} tilts={[-22, 22, -68]} items={items} delay={8} />
        <GlowOrb x={960} y={560} r={130} theme={T.azure} icon="pyramid" delay={4} />
      </Camera>
      {/* foreground character, out of focus = depth */}
      <FlatPerson x={300} y={1180} scale={1.5} shirt="#ffb547" blur={7} delay={10} />
      <div style={{ position: "absolute", top: 70, width: "100%" }}>
        <KineticText text="BUILT BY PAID CREWS" size={66} color="#fff" delay={16} />
      </div>
      <Caption text="Not slaves — skilled workers, fed with bread, beer and meat." delay={45} theme={T.azure} />
    </SceneShell>
  );
};

/* 5 — glass dashboard: heights over time */
const Heights: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={T.azure} bokeh />
      <Camera keys={[{ f: 0, zoom: 1.12, x: 1000 }, { f: dur, zoom: 1, x: 960 }]}>
        <GlassPanel x={560} y={200} w={820} h={520} delay={4} title="Height of each new pyramid (m)">
          <div style={{ padding: "40px 40px 0" }}>
            <BarChart values={[62, 92, 105, 105, 146]} labels={["Djoser", "Meidum", "Bent", "Red", "Great"]} w={740} h={340} delay={20} />
          </div>
        </GlassPanel>
        <div style={{ position: "absolute", left: 870, top: 720, width: 200, height: 200, background: "linear-gradient(#e8f6ff,#a9d8f5)", borderRadius: 10, boxShadow: "0 20px 40px rgba(0,30,70,0.3)" }} />
        <FlatPerson x={970} y={725} scale={0.75} shirt="#f7a531" pointing={prog(f, 40, 20)} delay={6} />
        <FlatPerson x={330} y={1000} scale={1} shirt="#36b37e" delay={14} />
        <FlatPerson x={1620} y={1000} scale={1} shirt="#2f5bd3" flip pointing={prog(f, 70, 20) * 0.6} delay={20} />
        <Chip x={90} y={230} icon="crown" label="A tomb for the king" delay={50} />
        <Chip x={1440} y={200} icon="sun" label="A stairway to the sun" delay={75} />
      </Camera>
    </SceneShell>
  );
};

/* 6 — outro */
const Outro: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur} exit="fade">
    <Backdrop theme={T.light} glows />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10 }}>
      <KineticText text="4,500 YEARS LATER" size={56} color={T.light.inkSoft} delay={6} />
      <KineticText text="STILL STANDING." size={130} color={T.light.ink} delay={22} stagger={2} />
    </AbsoluteFill>
  </SceneShell>
);

export const SCENES: { C: React.FC<{ dur: number }>; dur: number }[] = [
  { C: Intro, dur: 130 },
  { C: Evolution, dur: 230 },
  { C: Stats, dur: 220 },
  { C: Builders, dur: 180 },
  { C: Heights, dur: 200 },
  { C: Outro, dur: 110 },
];
export const DEMO_TOTAL = SCENES.reduce((a, s) => a + s.dur, 0) - TRANSITION * (SCENES.length - 1);

export const PyramidsMotion: React.FC = () => {
  let start = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("music.mp3")} volume={0.7} />
      {SCENES.map(({ C, dur }, i) => {
        const from = start;
        start += dur - TRANSITION;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <C dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
