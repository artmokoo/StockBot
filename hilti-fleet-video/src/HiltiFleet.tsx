/**
 * Hilti Fleet Management — motion explainer (Bahasa Indonesia), product-solutions brand mode.
 * Colours: Hilti Red #D2051E (large fill allowed in product mode), Steel #524F53, concrete greys, white.
 * Font: Hilti Roman/Bold are not available here → brand fallback Arial/Helvetica.
 * Claims are concept-level and must be verified on hilti.co.id before publishing.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  Theme,
  Backdrop,
  Camera,
  SceneShell,
  TRANSITION,
  WipeText,
  NodeNetwork,
  NetNode,
  NetEdge,
  Dial,
  HLine,
  GlowOrb,
  Orbit,
  Badge,
  FlatPerson,
  GlassPanel,
  Chip,
  Icon,
  IconName,
  prog,
  usePop,
  EASE,
  lerp,
} from "./lib/motion";

/* ---------------- brand ---------------- */
const RED = "#D2051E";
const STEEL = "#524F53";
const CONCRETE = "#B9B6B1";
const CONCRETE_LIGHT = "#EEECE8";
const WHITE = "#FFFFFF";
const FONT = "Arial, Helvetica, sans-serif";

const hiltiRed: Theme = {
  name: "hiltiRed",
  bg: "radial-gradient(ellipse at 40% 45%, #E01530 0%, #D2051E 50%, #A00417 100%)",
  surface: WHITE,
  surfaceDark: STEEL,
  ink: WHITE,
  inkSoft: "#FFD6DB",
  accent: WHITE,
  accent2: CONCRETE,
  glow: "rgba(255,255,255,0.35)",
  shadow: "rgba(70,0,10,0.45)",
  font: FONT,
};
const hiltiLight: Theme = {
  name: "light",
  bg: `radial-gradient(ellipse at 50% 40%, #F8F7F5 0%, ${CONCRETE_LIGHT} 60%, #DCD9D3 100%)`,
  surface: WHITE,
  surfaceDark: STEEL,
  ink: STEEL,
  inkSoft: "#86828A",
  accent: RED,
  accent2: CONCRETE,
  glow: "rgba(210,5,30,0.16)",
  shadow: "rgba(60,55,50,0.30)",
  font: FONT,
  dial: { face: ["#FFFFFF", "#ECE9E4", "#C9C5BE"], knob: ["#FFFFFF", "#DEDBD6", CONCRETE], tick: STEEL },
};

/* ---------------- brand components ---------------- */
/** Light-concrete diagonal strip, bottom-left → top-right (~30°), sliding in. */
const DiagonalStrip: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const f = useCurrentFrame();
  const t = prog(f, delay, 26, EASE.out);
  const off = (1 - t) * 900;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="conc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4F2EE" />
          <stop offset="100%" stopColor={CONCRETE} />
        </linearGradient>
      </defs>
      <polygon points={`${820 + off},1080 ${1290 + off},1080 ${1920 + off},${1080 - 1090 * 0.58} ${1920 + off},${1080 - 1360 * 0.58}`} fill="url(#conc)" opacity={0.96} />
    </svg>
  );
};

/** Headline set in stacked solid red boxes, one per line, staircase edges. */
const RedBoxes: React.FC<{ lines: string[]; x: number; y: number; size?: number; delay?: number; step?: number }> = ({ lines, x, y, size = 64, delay = 0, step = 8 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      {lines.map((ln, i) => {
        const tb = prog(f, delay + i * step, 16, EASE.out);
        const tt = prog(f, delay + i * step + 6, 16, EASE.out);
        return (
          <div key={i} style={{ background: RED, padding: `${size * 0.12}px ${size * 0.3}px`, clipPath: `inset(0 ${(1 - tb) * 100}% 0 0)`, marginTop: i ? -1 : 0 }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: WHITE, opacity: tt, transform: `translateY(${(1 - tt) * 20}px)`, whiteSpace: "nowrap" }}>{ln}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Two-tone headline: steel lines then red key line. */
const TwoTone: React.FC<{ steel: string[]; red: string[]; x?: number; y?: number; size?: number; delay?: number; center?: boolean }> = ({ steel, red, x = 0, y, size = 72, delay = 0, center }) => (
  <div style={{ position: y === undefined ? "relative" : "absolute", left: y === undefined ? undefined : center ? 0 : x, right: center && y !== undefined ? 0 : undefined, top: y, display: "flex", flexDirection: "column", alignItems: center ? "center" : "flex-start" }}>
    {steel.map((l, i) => (
      <WipeText key={"s" + i} text={l} delay={delay + i * 6} size={size} color={STEEL} font={FONT} weight={700} style={{ lineHeight: 1.08 }} />
    ))}
    {red.map((l, i) => (
      <WipeText key={"r" + i} text={l} delay={delay + (steel.length + i) * 6} size={size} color={RED} font={FONT} weight={700} style={{ lineHeight: 1.08 }} />
    ))}
  </div>
);

const CTAButton: React.FC<{ label: string; delay?: number }> = ({ label, delay = 0 }) => {
  const p = usePop(delay, 160, 12);
  const f = useCurrentFrame();
  const shine = ((f - delay) * 0.02) % 1.6;
  return (
    <div style={{ position: "relative", background: RED, color: WHITE, fontFamily: FONT, fontWeight: 700, fontSize: 40, padding: "24px 52px", borderRadius: 4, transform: `scale(${p})`, boxShadow: "0 18px 40px rgba(160,4,23,0.35)", overflow: "hidden", display: "flex", alignItems: "center", gap: 18 }}>
      {label}
      <span style={{ fontSize: 40 }}>→</span>
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 80, left: `${lerp(-20, 120, shine)}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)", transform: "skewX(-20deg)" }} />
    </div>
  );
};

/** Generic cordless power tool silhouette (no product depicted). */
const ToolSilhouette: React.FC<{ x: number; y: number; scale?: number; delay?: number }> = ({ x, y, scale = 1, delay = 0 }) => {
  const p = usePop(delay, 120, 13);
  const f = useCurrentFrame();
  return (
    <svg width={620} height={420} viewBox="0 0 620 420" style={{ position: "absolute", left: x, top: y, transform: `scale(${p * scale}) rotate(${-8 + Math.sin(f / 30) * 1.5}deg)`, transformOrigin: "50% 60%", filter: "drop-shadow(30px 40px 30px rgba(60,0,10,0.4))" }}>
      {/* bit */}
      <rect x={20} y={118} width={150} height={18} rx={4} fill="#8E8A85" />
      <rect x={150} y={100} width={70} height={54} rx={10} fill="#3B393C" />
      {/* body */}
      <path d="M210 70 H470 Q520 70 520 120 V150 Q520 190 470 190 H210 Z" fill={RED} />
      <path d="M215 80 H460" stroke="rgba(255,255,255,0.35)" strokeWidth={8} strokeLinecap="round" />
      {/* handle */}
      <path d="M380 190 L350 330 H440 L460 190 Z" fill="#3B393C" />
      <rect x={395} y={200} width={22} height={50} rx={8} fill={RED} />
      {/* battery */}
      <rect x={320} y={330} width={170} height={70} rx={10} fill={RED} />
      <rect x={320} y={330} width={170} height={16} rx={6} fill="#3B393C" />
      <circle cx={455} cy={372} r={8} fill={WHITE} opacity={0.8} />
    </svg>
  );
};

/* ================= scenes ================= */

/* 1 — red hero */
const Hero: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur} enter="fade">
    <Backdrop theme={hiltiRed} />
    <Camera keys={[{ f: 0, zoom: 1.08 }, { f: dur, zoom: 1 }]}>
      <DiagonalStrip delay={6} />
      <ToolSilhouette x={1150} y={330} scale={1.05} delay={22} />
    </Camera>
    <div style={{ position: "absolute", left: 120, top: 220 }}>
      <WipeText text="Hilti Fleet Management" delay={14} size={40} color={WHITE} font={FONT} weight={400} />
      <div style={{ height: 22 }} />
      <WipeText text="Fokus ke proyek." delay={24} size={104} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <WipeText text="Urusan alat," delay={32} size={104} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <WipeText text="kami yang kelola." delay={40} size={104} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <div style={{ height: 36 }} />
      <WipeText text="Satu solusi untuk seluruh armada alat Anda." delay={60} size={36} color={WHITE} font={FONT} weight={700} />
    </div>
  </SceneShell>
);

/* 2 — problem network */
const pNodes: NetNode[] = [
  { id: "c", x: 960, y: 600, r: 90, icon: "steps", label: "Proyek Anda", variant: "dark", at: 4 },
  { id: "a", x: 470, y: 420, r: 62, icon: "wrench", label: "Alat rusak", at: 30 },
  { id: "b", x: 1450, y: 420, r: 62, icon: "eye", label: "Alat hilang", at: 44 },
  { id: "d", x: 470, y: 820, r: 62, icon: "coin", label: "Biaya tak terduga", at: 58 },
  { id: "e", x: 1450, y: 820, r: 62, icon: "clock", label: "Downtime", at: 72 },
];
const pEdges: NetEdge[] = [
  { from: "c", to: "a", at: 14, elbow: "hv" },
  { from: "c", to: "b", at: 28, elbow: "hv" },
  { from: "c", to: "d", at: 42, elbow: "hv" },
  { from: "c", to: "e", at: 56, elbow: "hv" },
];
const AlertDot: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => {
  const p = usePop(delay, 200, 9);
  const f = useCurrentFrame();
  const pulse = 1 + Math.max(0, Math.sin((f - delay) / 6)) * 0.12;
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: RED, transform: `scale(${p * pulse})`, display: "flex", alignItems: "center", justifyContent: "center", color: WHITE, fontFamily: FONT, fontWeight: 700, fontSize: 28, boxShadow: "0 6px 16px rgba(210,5,30,0.4)" }}>
      !
    </div>
  );
};
const Problem: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const shake = f > 100 && f < 112 ? Math.sin(f * 2.5) * 5 : 0;
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 1.4, y: 600 }, { f: 90, zoom: 1.0, y: 560 }, { f: dur, zoom: 0.94, y: 560 }]}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
          <NodeNetwork nodes={pNodes} edges={pEdges} theme={hiltiLight} />
          {[pNodes[1], pNodes[2], pNodes[3], pNodes[4]].map((n, i) => (
            <AlertDot key={n.id} x={n.x + 48} y={n.y - 48} delay={n.at + 12} />
          ))}
        </div>
      </Camera>
      <TwoTone steel={["Alat rusak di tengah proyek?"]} red={["Pekerjaan ikut berhenti."]} y={70} size={66} delay={10} center />
    </SceneShell>
  );
};

/* 3 — dials: what Fleet Management covers */
const Pillars: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const xs = [440, 960, 1480];
  const items: { icon: IconName; title: string; sub: string }[] = [
    { icon: "coin", title: "Biaya bulanan tetap", sub: "Anggaran alat lebih mudah diprediksi" },
    { icon: "wrench", title: "Servis & perbaikan", sub: "Ditangani oleh Hilti" },
    { icon: "truck", title: "Alat pengganti", sub: "Pekerjaan tetap jalan saat alat diservis" },
  ];
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 1.9, y: 520 }, { f: 45, zoom: 1.6, y: 520 }, { f: 95, zoom: 1, y: 540 }]}>
        <HLine y={500} x1={0} x2={1920} theme={hiltiLight} delay={2} />
        {xs.map((x, i) => (
          <Dial key={i} x={x} y={500} r={120} theme={hiltiLight} delay={i === 1 ? 0 : 58} turn={prog(f, i === 1 ? 8 : 90 + i * 10, 50, EASE.inOut) * 150} progress={prog(f, 105 + i * 16, 30)} icon={items[i].icon} rings={i === 1 && f < 80} />
        ))}
        {xs.map((x, i) => (
          <div key={"t" + i} style={{ position: "absolute", left: x - 230, width: 460, top: 690, textAlign: "center" }}>
            <WipeText text={items[i].title} delay={105 + i * 16} size={42} color={STEEL} font={FONT} weight={700} style={{ display: "inline-block" }} />
            <div style={{ height: 8 }} />
            <WipeText text={items[i].sub} delay={115 + i * 16} size={28} color="#86828A" font={FONT} weight={400} style={{ display: "inline-block" }} />
          </div>
        ))}
      </Camera>
      <RedBoxes lines={["Satu kontrak,", "semua alat terkelola"]} x={110} y={70} size={52} delay={88} />
    </SceneShell>
  );
};

/* 4 — orbit: the whole fleet */
const Fleet: React.FC<{ dur: number }> = ({ dur }) => {
  const icons: IconName[] = ["wrench", "ruler", "gear", "block", "truck", "check"];
  const items = icons.map((ic, i) => ({
    ring: i % 3,
    phase: (i / icons.length) * Math.PI * 2,
    node: (
      <div style={{ width: 86, height: 86, borderRadius: 43, background: WHITE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 26px rgba(70,0,10,0.35)" }}>
        <Icon name={ic} size={46} color={RED} stroke={2} />
      </div>
    ),
  }));
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiRed} bokeh />
      <Camera keys={[{ f: 0, zoom: 1.3, y: 650 }, { f: dur, zoom: 1, y: 560 }]}>
        <Orbit cx={1060} cy={650} rx={420} ry={140} tilts={[-20, 20, 0]} items={items} delay={6} />
        <GlowOrb x={1060} y={650} r={130} theme={hiltiRed} icon="wrench" delay={4} />
      </Camera>
      <FlatPerson x={260} y={1220} scale={1.6} shirt="#3B393C" vest="#F2A81D" helmet={WHITE} blur={6} delay={8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <WipeText text="Seluruh armada alat Anda" delay={14} size={68} color={WHITE} font={FONT} weight={700} />
        <WipeText text="dalam satu tagihan bulanan" delay={24} size={68} color={WHITE} font={FONT} weight={400} />
      </div>
    </SceneShell>
  );
};

/* 5 — online fleet overview */
const rows = [
  { tool: "Rotary hammer", site: "Proyek A", status: "Aktif", c: "#2E8B57" },
  { tool: "Combihammer", site: "Proyek A", status: "Diservis", c: "#E08A00" },
  { tool: "Alat pengganti", site: "Proyek A", status: "Terkirim", c: RED },
  { tool: "Diamond core rig", site: "Proyek B", status: "Aktif", c: "#2E8B57" },
  { tool: "Laser meter", site: "Proyek C", status: "Aktif", c: "#2E8B57" },
];
const FleetTable: React.FC<{ delay: number }> = ({ delay }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ padding: "18px 34px", fontFamily: FONT }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", color: "#86828A", fontSize: 22, fontWeight: 700, paddingBottom: 10, borderBottom: `2px solid ${CONCRETE_LIGHT}` }}>
        <div>Alat</div>
        <div>Lokasi</div>
        <div>Status</div>
      </div>
      {rows.map((r, i) => {
        const t = prog(f, delay + i * 7, 16, EASE.out);
        return (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", alignItems: "center", fontSize: 27, color: STEEL, fontWeight: 700, padding: "16px 0", borderBottom: `2px solid ${CONCRETE_LIGHT}`, opacity: t, transform: `translateX(${(1 - t) * 40}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Icon name="wrench" size={30} color={RED} />
              {r.tool}
            </div>
            <div style={{ fontWeight: 400 }}>{r.site}</div>
            <div>
              <span style={{ background: r.c, color: WHITE, fontSize: 21, padding: "6px 16px", borderRadius: 20 }}>{r.status}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const Online: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 1.12, x: 1010 }, { f: dur, zoom: 1, x: 960 }]}>
        <GlassPanel x={600} y={230} w={900} h={500} delay={6} title="Armada alat saya" solid={{ bg: WHITE, border: "#DCD9D3", ink: STEEL }}>
          <FleetTable delay={22} />
        </GlassPanel>
        <div style={{ position: "absolute", left: 210, top: 760, width: 220, height: 180, background: `linear-gradient(${WHITE}, #DCD9D3)`, borderRadius: 8, boxShadow: "0 20px 40px rgba(60,55,50,0.25)" }} />
        <FlatPerson x={320} y={765} scale={0.85} shirt="#3B393C" vest="#F2A81D" helmet={WHITE} pointing={prog(f, 40, 20)} delay={8} />
        <FlatPerson x={1680} y={1010} scale={1} shirt={STEEL} helmet={RED} flip delay={18} />
        <Chip x={1540} y={260} icon="eye" label="Pantau status alat" delay={60} color={RED} labelColor={STEEL} font={FONT} />
        <Chip x={1540} y={390} icon="chart" label="Biaya transparan" delay={80} color={RED} labelColor={STEEL} font={FONT} />
      </Camera>
      <TwoTone steel={["Kelola armada alat"]} red={["secara online"]} x={110} y={60} size={60} delay={10} />
    </SceneShell>
  );
};

/* 6 — CTA */
const CTA: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur} exit="fade">
    <Backdrop theme={hiltiLight} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <WipeText text="Hilti Fleet Management" delay={4} size={36} color={RED} font={FONT} weight={400} />
      <div style={{ height: 18 }} />
      <TwoTone steel={["Siap kelola alat"]} red={["lebih efisien?"]} size={92} delay={10} center />
      <div style={{ height: 60 }} />
      <CTAButton label="Pelajari di hilti.co.id" delay={42} />
    </AbsoluteFill>
  </SceneShell>
);

export const SCENES: { C: React.FC<{ dur: number }>; dur: number }[] = [
  { C: Hero, dur: 165 },
  { C: Problem, dur: 200 },
  { C: Pillars, dur: 250 },
  { C: Fleet, dur: 170 },
  { C: Online, dur: 210 },
  { C: CTA, dur: 150 },
];
export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0) - TRANSITION * (SCENES.length - 1);

export const HiltiFleet: React.FC = () => {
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
