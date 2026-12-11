/**
 * Hilti Fleet Management — motion explainer (Bahasa Indonesia), product-solutions brand mode.
 * Colours: Hilti Red #D2051E (large fill allowed in product mode), Steel #524F53, concrete greys, white.
 * Font: Hilti Roman/Bold are not available here → brand fallback Arial/Helvetica.
 * Claims are concept-level and must be verified on hilti.co.id before publishing.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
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
  CountUp,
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
      <WipeText text="Pengelolaan" delay={24} size={96} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <WipeText text="peralatan menjadi" delay={32} size={96} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <WipeText text="lebih mudah." delay={40} size={96} color={WHITE} font={FONT} weight={700} style={{ lineHeight: 1.05 }} />
      <div style={{ height: 36 }} />
      <WipeText text="Sehingga Anda dapat fokus mengembangkan bisnis." delay={60} size={36} color={WHITE} font={FONT} weight={700} />
    </div>
  </SceneShell>
);

/* 2 — problem network */
const pNodes: NetNode[] = [
  { id: "c", x: 960, y: 600, r: 90, icon: "steps", label: "Proyek Anda", variant: "dark", at: 4 },
  { id: "a", x: 470, y: 420, r: 62, icon: "wrench", label: "Alat rusak", at: 30 },
  { id: "b", x: 1450, y: 420, r: 62, icon: "eye", label: "Alat dicuri", at: 44 },
  { id: "d", x: 470, y: 820, r: 62, icon: "coin", label: "Investasi awal besar", at: 58 },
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

/* small footnote line, as the source page marks these claims with * ¹ ³ */
const Footnote: React.FC<{ text: string; delay?: number; dark?: boolean }> = ({ text, delay = 0, dark }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center" }}>
    <WipeText text={text} delay={delay} size={22} color={dark ? "rgba(255,255,255,0.8)" : "#86828A"} font={FONT} weight={400} />
  </div>
);

/* 3 — dials: what the subscription model gives you (copy from hilti.co.id) */
const Pillars: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const xs = [330, 750, 1170, 1590];
  const items: { icon: IconName; title: string[] }[] = [
    { icon: "wrench", title: ["Alat yang", "Anda butuhkan"] },
    { icon: "gear", title: ["Layanan perbaikan dan", "perawatan menyeluruh*"] },
    { icon: "truck", title: ["Alat pengganti selama", "proses perbaikan"] },
    { icon: "shield", title: ["Perlindungan terhadap", "risiko pencurian"] },
  ];
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 2.1, x: 750, y: 520 }, { f: 45, zoom: 1.8, x: 750, y: 520 }, { f: 95, zoom: 1, x: 960, y: 540 }]}>
        <HLine y={500} x1={0} x2={1920} theme={hiltiLight} delay={2} />
        {xs.map((x, i) => (
          <Dial key={i} x={x} y={500} r={100} theme={hiltiLight} delay={i === 1 ? 0 : 55 + i * 4} turn={prog(f, i === 1 ? 8 : 90 + i * 10, 50, EASE.inOut) * 150} progress={prog(f, 105 + i * 14, 30)} icon={items[i].icon} rings={i === 1 && f < 80} />
        ))}
        {xs.map((x, i) => (
          <div key={"t" + i} style={{ position: "absolute", left: x - 200, width: 400, top: 660, display: "flex", flexDirection: "column", alignItems: "center" }}>
            {items[i].title.map((ln, j) => (
              <WipeText key={j} text={ln} delay={105 + i * 14 + j * 5} size={32} color={STEEL} font={FONT} weight={700} style={{ lineHeight: 1.25 }} />
            ))}
          </div>
        ))}
      </Camera>
      <RedBoxes lines={["Model berlangganan kami", "memberikan Anda:"]} x={110} y={70} size={52} delay={88} />
      <Footnote text="* Syarat & ketentuan berlaku. Info lengkap di hilti.co.id" delay={150} />
    </SceneShell>
  );
};

/* 4 — orbit: predictable monthly cost */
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
        <GlowOrb x={1060} y={650} r={130} theme={hiltiRed} icon="coin" delay={4} />
      </Camera>
      <FlatPerson x={260} y={1220} scale={1.6} shirt="#3B393C" vest="#F2A81D" helmet={WHITE} blur={6} delay={8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <WipeText text="Anggaran yang lebih mudah dikelola" delay={14} size={64} color={WHITE} font={FONT} weight={700} />
        <WipeText text="Biaya peralatan bulanan yang terprediksi" delay={24} size={44} color={WHITE} font={FONT} weight={400} />
      </div>
    </SceneShell>
  );
};

/* 5 — key figures (from hilti.co.id) */
const StatCard: React.FC<{ x: number; delay: number; icon: IconName; pre: string; to: number; suffix: string; range?: string; lines: string[] }> = ({ x, delay, icon, pre, to, suffix, range, lines }) => {
  const p = usePop(delay, 140, 14);
  return (
    <div style={{ position: "absolute", left: x, top: 280, width: 470, height: 480, background: WHITE, borderRadius: 10, boxShadow: "0 26px 50px rgba(60,55,50,0.22)", transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5), padding: "40px 40px", boxSizing: "border-box", fontFamily: FONT }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={42} color={WHITE} stroke={2} />
      </div>
      <div style={{ marginTop: 26, fontSize: 30, color: STEEL, minHeight: 72, display: "flex", alignItems: "flex-end" }}>{pre}</div>
      <div style={{ fontSize: 104, fontWeight: 700, color: RED, lineHeight: 1 }}>
        {range ?? <CountUp to={to} delay={delay + 8} dur={40} suffix={suffix} />}
      </div>
      <div style={{ marginTop: 18 }}>
        {lines.map((l, i) => (
          <WipeText key={i} text={l} delay={delay + 14 + i * 5} size={28} color={STEEL} font={FONT} weight={700} style={{ lineHeight: 1.3 }} />
        ))}
      </div>
    </div>
  );
};
const Figures: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur}>
    <Backdrop theme={hiltiLight} />
    <Camera keys={[{ f: 0, zoom: 1.1, x: 1000 }, { f: dur, zoom: 1, x: 960 }]}>
      <StatCard x={180} delay={10} icon="shield" pre="Hingga" to={80} suffix="%" lines={["kerugian akibat pencurian", "ditanggung¹"]} />
      <StatCard x={725} delay={26} icon="chart" pre="Kurangi biaya pengelolaan alat hingga" to={30} suffix="%" lines={["dengan analisis", "produktivitas"]} />
      <StatCard x={1270} delay={42} icon="clock" pre="Durasi kontrak umumnya" to={0} suffix="" range="3–4 thn" lines={["tergantung jenis alat", "dan aplikasi kerjanya"]} />
    </Camera>
    <TwoTone steel={["Lebih banyak manfaat"]} red={["dengan Fleet Management"]} x={180} y={60} size={60} delay={6} />
    <Footnote text="¹ Syarat & ketentuan berlaku. Laporkan dengan laporan polisi. Info lengkap di hilti.co.id" delay={70} />
  </SceneShell>
);

/* 6 — CTA */
const CTA: React.FC<{ dur: number }> = ({ dur }) => (
  <SceneShell dur={dur} exit="fade">
    <Backdrop theme={hiltiLight} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <WipeText text="Hilti Fleet Management" delay={4} size={36} color={RED} font={FONT} weight={400} />
      <div style={{ height: 18 }} />
      <TwoTone steel={["Kami bantu kelola peralatan Anda,"]} red={["Anda fokus menjalankan bisnis."]} size={74} delay={10} center />
      <div style={{ height: 60 }} />
      <CTAButton label="Jadwalkan konsultasi" delay={42} />
      <div style={{ height: 26 }} />
      <WipeText text="hilti.co.id" delay={56} size={30} color={STEEL} font={FONT} weight={700} />
    </AbsoluteFill>
  </SceneShell>
);

/* 4 — repair process with loan tool (hilti.co.id: Perbaikan cepat tanpa biaya tambahan³ · Alat pinjaman · Perawatan alat) */
const repairSteps: { x: number; icon: IconName; label: string[] }[] = [
  { x: 330, icon: "alert", label: ["Alat perlu", "diperbaiki"] },
  { x: 750, icon: "wrench", label: ["Perbaikan cepat", "tanpa biaya tambahan³"] },
  { x: 1170, icon: "truck", label: ["Alat pinjaman", "selama perbaikan"] },
  { x: 1590, icon: "check", label: ["Tim terus bekerja", "tanpa gangguan"] },
];
const Repair: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const y = 540;
  const line = prog(f, 10, 120, EASE.inOut);
  // token travels the process line
  const tx = interpolate(f, [20, 55, 75, 110, 130, 165], [330, 750, 750, 1170, 1170, 1590], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.inOut });
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 1.5, x: 450, y: 560 }, { f: 90, zoom: 1.3, x: 960, y: 560 }, { f: 170, zoom: 1, x: 960, y: 540 }]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={330} y1={y} x2={lerp(330, 1590, line)} y2={y} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </svg>
        {repairSteps.map((s, i) => (
          <React.Fragment key={i}>
            <Badge x={s.x} y={y} r={68} icon={s.icon} theme={hiltiLight} delay={8 + i * 40} variant={i === 3 ? "dark" : "light"} />
            <div style={{ position: "absolute", left: s.x - 210, width: 420, top: y + 100, display: "flex", flexDirection: "column", alignItems: "center" }}>
              {s.label.map((ln, j) => (
                <WipeText key={j} text={ln} delay={18 + i * 40 + j * 5} size={32} color={j ? "#86828A" : STEEL} font={FONT} weight={j ? 400 : 700} style={{ lineHeight: 1.3 }} />
              ))}
            </div>
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: tx - 26, top: y - 120, width: 52, height: 52, borderRadius: 26, background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(210,5,30,0.35)", opacity: prog(f, 18, 8) }}>
          <Icon name="wrench" size={30} color={WHITE} stroke={2.2} />
        </div>
      </Camera>
      <RedBoxes lines={["Perbaikan cepat", "tanpa biaya tambahan"]} x={110} y={70} size={52} delay={6} />
      <Chip x={1290} y={80} icon="gear" label="Perawatan preventif untuk alat tertentu" delay={180} color={RED} labelColor={STEEL} font={FONT} />
      <Footnote text="³ Syarat & ketentuan berlaku. Info lengkap di hilti.co.id" delay={60} />
    </SceneShell>
  );
};

/* 6 — Tools on Demand (hilti.co.id: Fleksibilitas saat kebutuhan meningkat¹) */
const OnDemand: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const base: IconName[] = ["wrench", "ruler", "gear", "block", "wrench", "ruler"];
  const extra: IconName[] = ["wrench", "gear", "block"];
  const cols = 9;
  const x0 = 960 - ((cols - 1) * 150) / 2;
  const tile = (ic: IconName, i: number, isExtra: boolean, delay: number) => {
    const p = usePop(delay, 170, 11);
    return (
      <div key={(isExtra ? "e" : "b") + i} style={{ position: "absolute", left: x0 + i * 150 - 56, top: 560 - 56, width: 112, height: 112, borderRadius: 56, background: WHITE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: isExtra ? `0 0 0 6px rgba(255,255,255,0.45), 0 16px 30px rgba(70,0,10,0.4)` : "0 14px 26px rgba(70,0,10,0.35)" }}>
        <Icon name={ic} size={56} color={RED} stroke={2} />
        {isExtra && (
          <div style={{ position: "absolute", right: -6, top: -6, width: 40, height: 40, borderRadius: 20, background: STEEL, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>
            <Icon name="plus" size={26} color={WHITE} stroke={3} />
          </div>
        )}
      </div>
    );
  };
  const bracket = prog(f, 120, 25, EASE.out);
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiRed} bokeh />
      <Camera keys={[{ f: 0, zoom: 1.25, x: 800, y: 600 }, { f: 100, zoom: 1.15, x: 860, y: 600 }, { f: 170, zoom: 1, x: 960, y: 560 }]}>
        {base.map((ic, i) => tile(ic, i, false, 10 + i * 6))}
        {extra.map((ic, i) => tile(ic, base.length + i, true, 90 + i * 10))}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${x0 + 6 * 150 - 70} 660 v 30 h ${lerp(0, 2 * 150 + 140, bracket)}`} stroke={WHITE} strokeWidth={4} fill="none" opacity={bracket} />
        </svg>
        <div style={{ position: "absolute", left: x0 + 7 * 150 - 200, width: 400, top: 712, textAlign: "center" }}>
          <WipeText text="Tools on Demand" delay={130} size={38} color={WHITE} font={FONT} weight={700} style={{ display: "inline-block" }} />
        </div>
      </Camera>
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <WipeText text="Fleksibilitas saat kebutuhan meningkat" delay={8} size={64} color={WHITE} font={FONT} weight={700} />
        <WipeText text="Peralatan tambahan untuk kebutuhan jangka pendek–menengah" delay={20} size={38} color={WHITE} font={FONT} weight={400} />
        <WipeText text="atau kebutuhan khusus proyek" delay={26} size={38} color={WHITE} font={FONT} weight={400} />
      </div>
      <Footnote text="¹ Syarat & ketentuan berlaku. Info lengkap di hilti.co.id" delay={60} dark />
    </SceneShell>
  );
};

/* 8 — Fleet Renewal cycle (hilti.co.id: Fleet Renewal · email pengingat · exchange cycle · penggunaan kembali & daur ulang) */
const cycle: { a: number; icon: IconName; label: string[]; side: "top" | "right" | "bottom" | "left" }[] = [
  { a: -90, icon: "mail", label: ["Email pengingat", "menjelang masa perpanjangan"], side: "top" },
  { a: 0, icon: "truck", label: ["Jadwalkan pengiriman", "alat baru sesuai siklus"], side: "right" },
  { a: 90, icon: "star", label: ["Teknologi tepat &", "fitur terbaru"], side: "bottom" },
  { a: 180, icon: "recycle", label: ["Penggunaan kembali &", "daur ulang alat"], side: "left" },
];
const Renewal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const cy = 600;
  const R = 230;
  const ring = prog(f, 6, 40, EASE.inOut);
  const sweep = prog(f, 40, 160, EASE.inOut);
  const dotA = (-90 + sweep * 360) * (Math.PI / 180);
  return (
    <SceneShell dur={dur}>
      <Backdrop theme={hiltiLight} />
      <Camera keys={[{ f: 0, zoom: 1.35, y: 560 }, { f: 60, zoom: 1.15, y: 600 }, { f: dur, zoom: 0.95, y: 600 }]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#DCD9D3" strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={RED} strokeWidth={14} pathLength={1} strokeDasharray={`${sweep} 1`} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
          <circle cx={cx + Math.cos(dotA) * R} cy={cy + Math.sin(dotA) * R} r={16} fill={WHITE} stroke={RED} strokeWidth={6} opacity={sweep > 0 ? 1 : 0} />
        </svg>
        <div style={{ position: "absolute", left: cx - 150, width: 300, top: cy - 50, textAlign: "center" }}>
          <WipeText text="Fleet" delay={20} size={50} color={STEEL} font={FONT} weight={700} style={{ display: "inline-block" }} />
          <br />
          <WipeText text="Renewal" delay={26} size={50} color={RED} font={FONT} weight={700} style={{ display: "inline-block" }} />
        </div>
        {cycle.map((c, i) => {
          const rad = (c.a * Math.PI) / 180;
          const nx = cx + Math.cos(rad) * R;
          const ny = cy + Math.sin(rad) * R;
          const d = 40 + i * 40;
          const lbl: React.CSSProperties =
            c.side === "top"
              ? { left: nx - 260, width: 520, top: ny - 170, alignItems: "center" }
              : c.side === "bottom"
                ? { left: nx - 260, width: 520, top: ny + 80, alignItems: "center" }
                : c.side === "right"
                  ? { left: nx + 90, width: 460, top: ny - 40, alignItems: "flex-start" }
                  : { left: nx - 550, width: 460, top: ny - 40, alignItems: "flex-end" };
          return (
            <React.Fragment key={i}>
              <Badge x={nx} y={ny} r={58} icon={c.icon} theme={hiltiLight} delay={d} />
              <div style={{ position: "absolute", display: "flex", flexDirection: "column", ...lbl }}>
                {c.label.map((ln, j) => (
                  <WipeText key={j} text={ln} delay={d + 8 + j * 5} size={30} color={j ? "#86828A" : STEEL} font={FONT} weight={j ? 400 : 700} style={{ lineHeight: 1.3 }} />
                ))}
              </div>
            </React.Fragment>
          );
        })}
      </Camera>
      <TwoTone steel={["Peralatan Hilti"]} red={["berkualitas tinggi"]} x={110} y={60} size={58} delay={6} />
    </SceneShell>
  );
};

/** Scenes in order; cut times (seconds) are aligned to pauses in the voice-over (public/voice.wav). */
const SCENE_LIST: React.FC<{ dur: number }>[] = [Hero, Problem, Pillars, Repair, Fleet, OnDemand, Figures, Renewal, CTA];
const CUTS = [0, 4.78, 11.13, 22.28, 31.7, 39.07, 47.7, 58.7, 70.24];
const END = 78.2;
const FPS = 30;
const half = Math.round(TRANSITION / 2);
export const SCENES = SCENE_LIST.map((C, i) => {
  const from = i === 0 ? 0 : Math.round(CUTS[i] * FPS) - half;
  const to = i === SCENE_LIST.length - 1 ? Math.round(END * FPS) : Math.round(CUTS[i + 1] * FPS) + half;
  return { C, from, dur: to - from };
});
export const TOTAL = Math.round(END * FPS);

export const HiltiFleet: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* music ducked under the voice, lifted for the intro and the outro */}
    <Audio
      src={staticFile("music.mp3")}
      volume={(f) => interpolate(f, [0, 10, 25, Math.round(75.2 * FPS), Math.round(76.2 * FPS), TOTAL], [0, 0.5, 0.2, 0.2, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    <Sequence from={0}>
      <Audio src={staticFile("voice.wav")} volume={1} />
    </Sequence>
    {SCENES.map(({ C, from, dur }, i) => (
      <Sequence key={i} from={from} durationInFrames={dur}>
        <C dur={dur} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
