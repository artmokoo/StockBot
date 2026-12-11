/**
 * Motion-explainer component library.
 * Recreates the "corporate 2D motion graphics" look: soft neumorphic shapes,
 * draw-on lines, overshoot pops, camera push-through transitions, kinetic type,
 * bokeh backdrops, orbits, glass dashboards and flat-vector characters.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/oswald/600.css";
import "@fontsource/oswald/700.css";

/* ============================ THEMES ============================ */
export type Theme = {
  name: string;
  bg: string; // css background
  surface: string; // node / dial fill
  surfaceDark: string;
  ink: string; // text on bg
  inkSoft: string;
  accent: string; // lines, highlights
  accent2: string;
  glow: string;
  shadow: string;
  /** optional brand font for labels/titles (default Oswald) */
  font?: string;
  /** optional dial colours: face gradient [light, mid, dark], knob gradient [light, mid, dark], tick colour */
  dial?: { face: [string, string, string]; knob: [string, string, string]; tick: string };
};
const DEFAULT_DIAL = { face: ["#a8d99a", "#6fae78", "#3f6f5c"] as [string, string, string], knob: ["#f2fbfa", "#b8d3d0", "#7fa3a0"] as [string, string, string], tick: "#2e5547" };

export const THEMES = {
  /** Dark teal neumorphic (reference clip 1) */
  teal: {
    name: "teal",
    bg: "radial-gradient(ellipse at 50% 40%, #3d5c5e 0%, #2a4446 55%, #1b2e30 100%)",
    surface: "#b9e0da",
    surfaceDark: "#3b5a5c",
    ink: "#e8f4f1",
    inkSoft: "#9cc2bc",
    accent: "#8fe05a",
    accent2: "#5fb37a",
    glow: "rgba(143,224,90,0.45)",
    shadow: "rgba(8,20,22,0.55)",
  },
  /** Bright azure corporate (reference clip 2) */
  azure: {
    name: "azure",
    bg: "radial-gradient(ellipse at 50% 45%, #2fa8e0 0%, #1478b8 55%, #0b4f86 100%)",
    surface: "#ffffff",
    surfaceDark: "#0f6aa6",
    ink: "#ffffff",
    inkSoft: "#bfe6ff",
    accent: "#3ee0ff",
    accent2: "#9ff0ff",
    glow: "rgba(110,230,255,0.55)",
    shadow: "rgba(4,40,80,0.45)",
  },
  /** Clean white with blue corner glows (logo reveals) */
  light: {
    name: "light",
    bg: "#fbfcff",
    surface: "#ffffff",
    surfaceDark: "#2b2f8f",
    ink: "#23287a",
    inkSoft: "#7a7fb8",
    accent: "#3a40a8",
    accent2: "#e2335a",
    glow: "rgba(120,150,255,0.35)",
    shadow: "rgba(30,40,120,0.18)",
  },
} satisfies Record<string, Theme>;

export const FONT_DISPLAY = "'Oswald', 'Arial Narrow', sans-serif";
export const FONT_BODY = "'Inter', 'Helvetica Neue', Arial, sans-serif";

/* ============================ EASING / TIMING ============================ */
export const EASE = {
  /** the signature smooth ease-in-out of motion-graphics camera moves */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** fast start, long settle — use for things arriving */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 over [start, start+dur] with an easing */
export const prog = (frame: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: ease });

/** springy 0→1 with overshoot (the "pop") */
export const usePop = (delay = 0, stiff = 180, damping = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { stiffness: stiff, damping, mass: 0.8 } });
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ============================ BACKDROP ============================ */
export const Backdrop: React.FC<{ theme: Theme; bokeh?: boolean; grid?: boolean; glows?: boolean }> = ({ theme, bokeh, grid, glows }) => {
  const f = useCurrentFrame();
  const dots = React.useMemo(
    () =>
      Array.from({ length: 22 }).map((_, i) => {
        const r = (n: number) => {
          const x = Math.sin(i * 999 + n * 77) * 10000;
          return x - Math.floor(x);
        };
        return { x: r(1) * 1920, y: r(2) * 1080, s: 18 + r(3) * 70, sp: 0.15 + r(4) * 0.4, ph: r(5) * 6, blur: r(6) * 8 };
      }),
    []
  );
  return (
    <AbsoluteFill style={{ background: theme.bg, overflow: "hidden" }}>
      {glows && (
        <>
          <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", left: -350 + Math.sin(f / 60) * 40, top: 500, background: `radial-gradient(circle, ${theme.glow}, transparent 65%)`, filter: "blur(20px)" }} />
          <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", right: -350, top: -380 + Math.cos(f / 70) * 40, background: `radial-gradient(circle, ${theme.glow}, transparent 65%)`, filter: "blur(20px)" }} />
        </>
      )}
      {grid && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.08 }}>
          {Array.from({ length: 49 }).map((_, i) => (
            <line key={"v" + i} x1={i * 40} y1={0} x2={i * 40} y2={1080} stroke="#fff" strokeWidth={1} />
          ))}
          {Array.from({ length: 28 }).map((_, i) => (
            <line key={"h" + i} x1={0} y1={i * 40} x2={1920} y2={i * 40} stroke="#fff" strokeWidth={1} />
          ))}
        </svg>
      )}
      {bokeh &&
        dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x + Math.sin(f / 50 + d.ph) * 30,
              top: d.y - ((f * d.sp) % 1200) + (d.y < 200 ? 1200 : 0),
              width: d.s,
              height: d.s,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.35), rgba(255,255,255,0.06))",
              filter: `blur(${d.blur}px)`,
            }}
          />
        ))}
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none", opacity: theme.name === "light" ? 0 : 1 }} />
    </AbsoluteFill>
  );
};

/* ============================ CAMERA ============================ */
/**
 * Virtual camera. Give keyframes; it eases between them with the signature in-out curve.
 * zoom 1 = framing the 1920x1080 stage; x/y = stage point at the centre of the frame.
 */
export type CamKey = { f: number; zoom?: number; x?: number; y?: number; rot?: number };
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode; blurOnMove?: boolean }> = ({ keys, children, blurOnMove }) => {
  const f = useCurrentFrame();
  const val = (k: "zoom" | "x" | "y" | "rot", def: number) => {
    const ks = keys.map((kk) => ({ f: kk.f, v: kk[k] ?? def }));
    if (ks.length === 1) return ks[0].v;
    return interpolate(
      f,
      ks.map((k2) => k2.f),
      ks.map((k2) => k2.v),
      { ...clamp, easing: EASE.inOut }
    );
  };
  const zoom = val("zoom", 1);
  const x = val("x", 960);
  const y = val("y", 540);
  const rot = val("rot", 0);
  const zoomPrev = interpolate(f - 1, keys.map((k) => k.f), keys.map((k) => k.zoom ?? 1), { ...clamp, easing: EASE.inOut });
  const speed = Math.abs(zoom - zoomPrev) * 60;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate(960px, 540px) rotate(${rot}deg) scale(${zoom}) translate(${-x}px, ${-y}px)`,
          filter: blurOnMove && speed > 0.2 ? `blur(${Math.min(8, speed * 2)}px)` : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* ============================ SCENE SHELL (push-through transitions) ============================ */
/**
 * Wrap every scene. Entering: scale up from 0.88 + de-blur. Exiting: push through (scale 1.3) + blur + fade.
 * Overlap consecutive <Sequence>s by `TRANSITION` frames for continuous motion.
 */
export const TRANSITION = 14;
export const SceneShell: React.FC<{ dur: number; children: React.ReactNode; enter?: "push" | "fade" | "none"; exit?: "push" | "fade" | "none" }> = ({
  dur,
  children,
  enter = "push",
  exit = "push",
}) => {
  const f = useCurrentFrame();
  const tin = prog(f, 0, TRANSITION, EASE.out);
  const tout = prog(f, dur - TRANSITION, TRANSITION, EASE.in);
  let scale = 1;
  let blur = 0;
  let opacity = 1;
  if (enter === "push") {
    scale *= lerp(0.88, 1, tin);
    blur += (1 - tin) * 14;
  }
  if (enter !== "none") opacity *= tin;
  if (exit === "push") {
    scale *= lerp(1, 1.3, tout);
    blur += tout * 16;
  }
  if (exit !== "none") opacity *= 1 - tout;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, filter: blur > 0.1 ? `blur(${blur}px)` : undefined, opacity }}>{children}</AbsoluteFill>
  );
};

/* ============================ KINETIC TYPE ============================ */
/** Letters rise out of a mask one by one (the "OWN / FLEX / MONETISE" effect). */
export const KineticText: React.FC<{
  text: string;
  delay?: number;
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
  stagger?: number;
  tracking?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
}> = ({ text, delay = 0, size = 80, color = "#fff", font = FONT_DISPLAY, weight = 700, stagger = 1.6, tracking = 0.02, align = "center", style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, letterSpacing: `${tracking}em`, lineHeight: 1.1, textAlign: align, whiteSpace: "pre", ...style }}>
      {text.split("").map((ch, i) => {
        const t = prog(f, delay + i * stagger, 14, EASE.out);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - t) * 105}%)`, opacity: Math.min(1, t * 2) }}>{ch === " " ? " " : ch}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Whole line slides in under a left→right wipe mask. */
export const WipeText: React.FC<{ text: string; delay?: number; size?: number; color?: string; font?: string; weight?: number; dur?: number; style?: React.CSSProperties }> = ({
  text,
  delay = 0,
  size = 36,
  color = "#fff",
  font = FONT_BODY,
  weight = 600,
  dur = 18,
  style,
}) => {
  const f = useCurrentFrame();
  const t = prog(f, delay, dur, EASE.out);
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`, transform: `translateX(${(1 - t) * -30}px)`, ...style }}>{text}</div>
  );
};

/** Animated number that counts up. */
export const CountUp: React.FC<{ to: number; delay?: number; dur?: number; decimals?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({
  to,
  delay = 0,
  dur = 40,
  decimals = 0,
  prefix = "",
  suffix = "",
  style,
}) => {
  const f = useCurrentFrame();
  const v = to * prog(f, delay, dur, EASE.out);
  return (
    <span style={style}>
      {prefix}
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
};

/* ============================ ICONS (24x24 line icons, stroke=currentColor) ============================ */
export type IconName = "person" | "pyramid" | "steps" | "sun" | "block" | "shield" | "chart" | "gear" | "eye" | "crown" | "coin" | "clock" | "ruler" | "star" | "check" | "map" | "wrench" | "alert" | "truck" | "mail" | "recycle" | "plus";
const ICONS: Record<IconName, React.ReactNode> = {
  person: (
    <>
      <circle cx={12} cy={8} r={4} />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>
  ),
  pyramid: (
    <>
      <path d="M12 3 L22 20 H2 Z" />
      <path d="M12 3 L14.5 20" />
    </>
  ),
  steps: <path d="M3 20 H21 V16 H18 V12 H15 V8 H9 V12 H6 V16 H3 Z" />,
  sun: (
    <>
      <circle cx={12} cy={12} r={4.5} />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </>
  ),
  block: (
    <>
      <path d="M3 8 L12 4 L21 8 L12 12 Z" />
      <path d="M3 8 V16 L12 20 V12 M21 8 V16 L12 20" />
    </>
  ),
  shield: <path d="M12 3 L20 6 V12 C20 16.5 16.5 19.5 12 21 C7.5 19.5 4 16.5 4 12 V6 Z" />,
  chart: <path d="M4 20 V10 M10 20 V4 M16 20 V13 M22 20 H2" />,
  gear: (
    <>
      <circle cx={12} cy={12} r={3.2} />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12 C5 6 19 6 22 12 C19 18 5 18 2 12 Z" />
      <circle cx={12} cy={12} r={3} />
    </>
  ),
  crown: <path d="M3 18 L4 7 L9 12 L12 5 L15 12 L20 7 L21 18 Z" />,
  coin: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M14.5 8.5 C13.5 7.5 9.5 7.5 9.5 10 S14.5 12 14.5 14.5 S10.5 16.5 9.5 15.5 M12 6v12" />
    </>
  ),
  clock: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M12 7v5l3 3" />
    </>
  ),
  ruler: <path d="M3 17 L17 3 L21 7 L7 21 Z M7 13l2 2M10 10l2 2M13 7l2 2" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z" />,
  check: <path d="M4 12 L10 18 L20 6" />,
  map: <path d="M3 6 L9 3 L15 6 L21 3 V18 L15 21 L9 18 L3 21 Z M9 3 V18 M15 6 V21" />,
  wrench: <path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 1 5-5l-2.5 2.5.5 2 2 .5Z" />,
  alert: (
    <>
      <path d="M12 3 L22 20 H2 Z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  mail: (
    <>
      <rect x={3} y={5} width={18} height={14} rx={2} />
      <path d="M3 7 L12 13 L21 7" />
    </>
  ),
  recycle: (
    <>
      <path d="M7 19H4.5a1.5 1.5 0 0 1-1.3-2.25L6 12M10 5.5l1.2-2a1.5 1.5 0 0 1 2.6 0L17 9M14 19h5.5a1.5 1.5 0 0 0 1.3-2.25L19 14" />
      <path d="M8 9 6 12 3 11M17 6 17 9 14 9M11 21 14 19 11 17" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  truck: (
    <>
      <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z" />
      <circle cx={6} cy={18} r={2} />
      <circle cx={17} cy={18} r={2} />
    </>
  ),
};
export const Icon: React.FC<{ name: IconName; size?: number; color?: string; stroke?: number; draw?: number }> = ({ name, size = 48, color = "#fff", stroke = 1.8, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <g style={{ strokeDasharray: 200, strokeDashoffset: 200 * (1 - draw) }}>{ICONS[name]}</g>
  </svg>
);

/* ============================ NEUMORPHIC NODE / BADGE ============================ */
export const Badge: React.FC<{
  x: number;
  y: number;
  r?: number;
  icon?: IconName;
  label?: string;
  theme: Theme;
  delay?: number;
  variant?: "light" | "dark";
  children?: React.ReactNode;
}> = ({ x, y, r = 50, icon, label, theme, delay = 0, variant = "light", children }) => {
  const p = usePop(delay);
  const fill = variant === "light" ? theme.surface : theme.surfaceDark;
  const ink = variant === "light" ? theme.surfaceDark : theme.surface;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%, ${fill}, ${fill} 55%, color-mix(in srgb, ${fill} 80%, black))`,
        boxShadow: `${r * 0.25}px ${r * 0.35}px ${r * 0.6}px ${theme.shadow}, inset -3px -4px 8px rgba(0,0,0,0.12), inset 3px 3px 6px rgba(255,255,255,0.35)`,
        transform: `scale(${p})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        color: ink,
      }}
    >
      {icon && <Icon name={icon} size={r * 1.0} color={ink} stroke={2} />}
      {children}
      {label && (
        <div style={{ position: "absolute", top: r * 2 + 14, whiteSpace: "nowrap", fontFamily: theme.font ?? FONT_DISPLAY, fontWeight: 700, fontSize: Math.max(22, r * 0.45), color: theme.ink, letterSpacing: "0.04em", opacity: p, background: theme.name === "light" ? "rgba(255,255,255,0.85)" : "rgba(20,40,42,0.85)", padding: "4px 14px", borderRadius: 8 }}>
          {label}
        </div>
      )}
    </div>
  );
};

/* ============================ NODE NETWORK (draw-on circuit lines) ============================ */
export type NetNode = { id: string; x: number; y: number; r?: number; icon?: IconName; label?: string; variant?: "light" | "dark"; at: number };
export type NetEdge = { from: string; to: string; at: number; dur?: number; elbow?: "hv" | "vh" };
export const NodeNetwork: React.FC<{ nodes: NetNode[]; edges: NetEdge[]; theme: Theme; lineWidth?: number }> = ({ nodes, edges, theme, lineWidth = 4 }) => {
  const f = useCurrentFrame();
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {edges.map((e, i) => {
          const a = byId[e.from];
          const b = byId[e.to];
          const d = e.elbow === "hv" ? `M ${a.x} ${a.y} H ${b.x} V ${b.y}` : `M ${a.x} ${a.y} V ${(a.y + b.y) / 2} H ${b.x} V ${b.y}`;
          const t = prog(f, e.at, e.dur ?? 18, EASE.inOut);
          return (
            <g key={i}>
              <path d={d} stroke={theme.glow} strokeWidth={lineWidth * 3} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} opacity={0.35} />
              <path d={d} stroke={theme.accent} strokeWidth={lineWidth} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {nodes.map((n) => (
        <Badge key={n.id} x={n.x} y={n.y} r={n.r ?? 44} icon={n.icon} label={n.label} theme={theme} delay={n.at} variant={n.variant} />
      ))}
    </AbsoluteFill>
  );
};

/* ============================ DIAL (neumorphic knob) ============================ */
const knurlPath = (r: number, bumps = 36, depth = 2.4) => {
  let d = "";
  for (let i = 0; i <= bumps * 4; i++) {
    const a = (i / (bumps * 4)) * Math.PI * 2;
    const rr = r + Math.cos(a * bumps) * depth;
    d += `${i === 0 ? "M" : "L"} ${Math.cos(a) * rr} ${Math.sin(a) * rr} `;
  }
  return d + "Z";
};
export const Dial: React.FC<{ x: number; y: number; r?: number; theme: Theme; delay?: number; turn?: number; progress?: number; icon?: IconName; rings?: boolean }> = ({
  x,
  y,
  r = 110,
  theme,
  delay = 0,
  turn = 0,
  progress = 0,
  icon,
  rings,
}) => {
  const f = useCurrentFrame();
  const p = usePop(delay, 140, 13);
  const ringT = prog(f, delay + 5, 40, EASE.out);
  const dc = theme.dial ?? DEFAULT_DIAL;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p})` }}>
      <svg width={r * 6} height={r * 6} viewBox={`${-r * 3} ${-r * 3} ${r * 6} ${r * 6}`} style={{ position: "absolute", left: -r * 3, top: -r * 3, overflow: "visible" }}>
        <defs>
          <radialGradient id={`dg${x}${y}`} cx="35%" cy="30%">
            <stop offset="0%" stopColor={dc.face[0]} />
            <stop offset="60%" stopColor={dc.face[1]} />
            <stop offset="100%" stopColor={dc.face[2]} />
          </radialGradient>
          <radialGradient id={`kn${x}${y}`} cx="35%" cy="30%">
            <stop offset="0%" stopColor={dc.knob[0]} />
            <stop offset="70%" stopColor={dc.knob[1]} />
            <stop offset="100%" stopColor={dc.knob[2]} />
          </radialGradient>
          <filter id={`ds${x}${y}`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx={r * 0.12} dy={r * 0.18} stdDeviation={r * 0.14} floodColor={theme.shadow} floodOpacity={1} />
          </filter>
        </defs>
        {rings &&
          [1.7, 2.1, 2.6].map((k, i) => (
            <circle
              key={i}
              r={r * k}
              fill="none"
              stroke={i === 1 ? theme.accent : theme.inkSoft}
              strokeWidth={i === 1 ? 3 : 2}
              opacity={0.45}
              pathLength={1}
              strokeDasharray={`${0.55 * ringT} 1`}
              transform={`rotate(${f * (i % 2 ? -0.6 : 0.4) + i * 120})`}
            />
          ))}
        {/* outer tick marks */}
        {Array.from({ length: 11 }).map((_, i) => {
          const a = ((i - 5) * 12 - 90) * (Math.PI / 180);
          const big = i === 5;
          return <line key={i} x1={Math.cos(a) * r * 1.2} y1={Math.sin(a) * r * 1.2} x2={Math.cos(a) * r * (big ? 1.34 : 1.24)} y2={Math.sin(a) * r * (big ? 1.34 : 1.24)} stroke={theme.ink} strokeWidth={big ? 4 : 3} strokeLinecap="round" opacity={0.8} />;
        })}
        {/* progress arc */}
        <circle r={r * 1.28} fill="none" stroke={theme.accent} strokeWidth={5} pathLength={1} strokeDasharray={`${progress * 0.2} 1`} transform="rotate(-90)" strokeLinecap="round" />
        <circle r={r * 1.05} fill={theme.surfaceDark} filter={`url(#ds${x}${y})`} />
        <circle r={r * 0.92} fill={`url(#dg${x}${y})`} />
        {/* inner ticks that rotate with the knob */}
        <g transform={`rotate(${turn})`}>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * r * 0.68} y1={Math.sin(a) * r * 0.68} x2={Math.cos(a) * r * 0.8} y2={Math.sin(a) * r * 0.8} stroke={dc.tick} strokeWidth={3} strokeLinecap="round" opacity={0.7} />;
          })}
          <path d={`M ${-r * 0.82} 0 l ${r * 0.09} ${-r * 0.06} v ${r * 0.12} Z`} fill={theme.accent} />
        </g>
        <path d={knurlPath(r * 0.5)} fill={`url(#kn${x}${y})`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={1} transform={`rotate(${turn})`} />
        <circle r={r * 0.36} fill={`url(#kn${x}${y})`} stroke={dc.knob[2]} strokeWidth={1.5} />
      </svg>
      {icon && (
        <div style={{ position: "absolute", left: -r * 0.24, top: -r * 0.24 }}>
          <Icon name={icon} size={r * 0.48} color={theme.accent} stroke={2.2} draw={prog(f, delay + 15, 25)} />
        </div>
      )}
    </div>
  );
};

/* ============================ GLOW ORB + ORBITS ============================ */
export const GlowOrb: React.FC<{ x: number; y: number; r: number; theme: Theme; icon?: IconName; delay?: number }> = ({ x, y, r, theme, icon, delay = 0 }) => {
  const p = usePop(delay, 120, 14);
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 12) * 0.02;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        transform: `scale(${p * pulse})`,
        background: `radial-gradient(circle at 40% 35%, rgba(255,255,255,0.55), ${theme.glow} 45%, rgba(255,255,255,0.05) 72%)`,
        boxShadow: `0 0 ${r * 0.6}px ${theme.glow}, inset 0 0 ${r * 0.4}px rgba(255,255,255,0.4)`,
        border: "2px solid rgba(255,255,255,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon && <Icon name={icon} size={r * 0.8} color="#ffffff" stroke={1.6} />}
    </div>
  );
};

/** Elements travelling on tilted elliptical orbits around (cx, cy). */
export const Orbit: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tilts: number[];
  items: { ring: number; phase: number; node: React.ReactNode }[];
  speed?: number;
  delay?: number;
}> = ({ cx, cy, rx, ry, tilts, items, speed = 0.012, delay = 0 }) => {
  const f = useCurrentFrame();
  const draw = prog(f, delay, 40, EASE.inOut);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {tilts.map((t, i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${t} ${cx} ${cy})`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        ))}
      </svg>
      {items.map((it, i) => {
        const a = it.phase + f * speed;
        const t = (tilts[it.ring] * Math.PI) / 180;
        const ex = Math.cos(a) * rx;
        const ey = Math.sin(a) * ry;
        const px = cx + ex * Math.cos(t) - ey * Math.sin(t);
        const py = cy + ex * Math.sin(t) + ey * Math.cos(t);
        const depth = 0.85 + 0.15 * Math.sin(a);
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, transform: `translate(-50%,-50%) scale(${depth * draw})` }}>
            {it.node}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Small round avatar (flat face) for orbits/crowds. */
export const Avatar: React.FC<{ size?: number; skin?: string; hair?: string; shirt?: string }> = ({ size = 70, skin = "#e9b48f", hair = "#2a1f1a", shirt = "#ff8a3d" }) => (
  <svg width={size} height={size} viewBox="0 0 70 70">
    <circle cx={35} cy={35} r={34} fill="#ffffff" />
    <clipPath id="avc">
      <circle cx={35} cy={35} r={31} />
    </clipPath>
    <g clipPath="url(#avc)">
      <rect width={70} height={70} fill="#dff4ff" />
      <path d="M10 70 C12 50 58 50 60 70 Z" fill={shirt} />
      <rect x={30} y={40} width={10} height={10} fill={skin} />
      <ellipse cx={35} cy={32} rx={12} ry={14} fill={skin} />
      <path d="M22 30 C22 14 48 14 48 30 C44 24 30 22 22 30 Z" fill={hair} />
    </g>
  </svg>
);

/* ============================ FLAT CHARACTER ============================ */
export const FlatPerson: React.FC<{
  x: number;
  y: number; // feet position
  scale?: number;
  shirt?: string;
  pants?: string;
  skin?: string;
  hair?: string;
  pointing?: number; // 0..1 arm raise
  flip?: boolean;
  delay?: number;
  blur?: number;
  /** hard-hat colour (construction PPE); omit for no helmet */
  helmet?: string;
  /** hi-vis vest colour over the shirt; omit for none */
  vest?: string;
}> = ({ x, y, scale = 1, shirt = "#f7a531", pants = "#1d1d2b", skin = "#e9b48f", hair = "#1b1622", pointing = 0, flip, delay = 0, blur = 0, helmet, vest }) => {
  const f = useCurrentFrame();
  const enter = prog(f, delay, 22, EASE.out);
  const sway = Math.sin(f / 18) * 1.2;
  const arm = -20 - pointing * 120;
  return (
    <svg
      width={220}
      height={520}
      viewBox="-110 -500 220 520"
      style={{
        position: "absolute",
        left: x - 110 * scale,
        top: y - 500 * scale,
        width: 220 * scale,
        height: 520 * scale,
        overflow: "visible",
        transform: `translateY(${(1 - enter) * 60}px) scaleX(${flip ? -1 : 1})`,
        opacity: enter,
        filter: blur ? `blur(${blur}px)` : undefined,
      }}
    >
      <ellipse cx={0} cy={2} rx={60} ry={10} fill="rgba(0,0,0,0.18)" />
      {/* legs */}
      <path d="M-26 -230 L-30 -5 L-12 -5 L-2 -200 L8 -5 L26 -5 L26 -230 Z" fill={pants} />
      <path d="M-34 -5 h26 v8 h-30 Z M8 -5 h26 v8 h-26 Z" fill="#111" />
      {/* torso */}
      <g transform={`rotate(${sway} 0 -230)`}>
        <path d="M-40 -380 Q0 -400 40 -380 L36 -225 L-36 -225 Z" fill={shirt} />
        {vest && (
          <>
            <path d="M-36 -378 L-14 -386 L-10 -226 L-34 -226 Z M36 -378 L14 -386 L10 -226 L34 -226 Z" fill={vest} />
            <path d="M-35 -290 H-11 M11 -290 H35 M-34 -260 H-10 M10 -260 H34" stroke="#e8e8e8" strokeWidth={6} />
          </>
        )}
        {/* back arm */}
        <path d="M-38 -370 Q-58 -300 -46 -240" stroke={shirt} strokeWidth={22} strokeLinecap="round" fill="none" />
        <circle cx={-46} cy={-236} r={10} fill={skin} />
        {/* front arm (pointing) */}
        <g transform={`rotate(${arm} 36 -368)`}>
          <path d="M36 -368 L36 -290" stroke={shirt} strokeWidth={22} strokeLinecap="round" />
          <path d="M36 -290 L36 -250" stroke={skin} strokeWidth={16} strokeLinecap="round" />
        </g>
        {/* neck + head */}
        <rect x={-9} y={-405} width={18} height={30} fill={skin} />
        <ellipse cx={0} cy={-428} rx={27} ry={31} fill={skin} />
        {helmet ? (
          <>
            <path d="M-31 -438 C-31 -478 31 -478 31 -438 Z" fill={helmet} />
            <rect x={-38} y={-442} width={76} height={9} rx={4} fill={helmet} />
            <path d="M-4 -474 h8 v32 h-8 Z" fill="rgba(0,0,0,0.12)" />
          </>
        ) : (
          <path d="M-29 -430 C-32 -470 28 -475 30 -436 C20 -452 -10 -452 -29 -430 Z" fill={hair} />
        )}
      </g>
    </svg>
  );
};

/* ============================ GLASS PANEL + BAR CHART ============================ */
export const GlassPanel: React.FC<{ x: number; y: number; w: number; h: number; delay?: number; children?: React.ReactNode; title?: string; solid?: { bg: string; border: string; ink: string } }> = ({
  x,
  y,
  w,
  h,
  delay = 0,
  children,
  title,
  solid,
}) => {
  const f = useCurrentFrame();
  const t = prog(f, delay, 26, EASE.out);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 18,
        background: solid ? solid.bg : "linear-gradient(160deg, rgba(255,255,255,0.42), rgba(255,255,255,0.12))",
        border: solid ? `2px solid ${solid.border}` : "2px solid rgba(255,255,255,0.55)",
        boxShadow: "0 30px 60px rgba(0,30,70,0.25)",
        backdropFilter: "blur(6px)",
        transform: `perspective(1200px) rotateX(${(1 - t) * 25}deg) translateY(${(1 - t) * 80}px)`,
        opacity: t,
        overflow: "hidden",
      }}
    >
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 8, paddingLeft: 18, borderBottom: `1px solid ${solid ? solid.border : "rgba(255,255,255,0.4)"}` }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: solid ? solid.border : "rgba(255,255,255,0.8)" }} />
        ))}
        {title && <div style={{ marginLeft: 14, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, color: solid ? solid.ink : "#fff" }}>{title}</div>}
      </div>
      {children}
    </div>
  );
};

export const BarChart: React.FC<{ values: number[]; labels?: string[]; w: number; h: number; delay?: number; color?: string; max?: number }> = ({
  values,
  labels,
  w,
  h,
  delay = 0,
  color = "rgba(255,255,255,0.85)",
  max,
}) => {
  const f = useCurrentFrame();
  const m = max ?? Math.max(...values);
  const bw = w / values.length;
  return (
    <svg width={w} height={h + 40} style={{ overflow: "visible" }}>
      {values.map((v, i) => {
        const t = prog(f, delay + i * 5, 30, EASE.out);
        const bh = (v / m) * h * t;
        return (
          <g key={i}>
            <rect x={i * bw + bw * 0.18} y={h - bh} width={bw * 0.64} height={bh} rx={6} fill={color} />
            {labels && (
              <text x={i * bw + bw / 2} y={h + 30} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={600} fontSize={20} fill="#fff" opacity={t}>
                {labels[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** A floating pill/chip with icon + label (e.g. "Trust", "Innovation"). */
export const Chip: React.FC<{ x: number; y: number; icon: IconName; label: string; delay?: number; color?: string; labelColor?: string; font?: string }> = ({
  x,
  y,
  icon,
  label,
  delay = 0,
  color = "#1478b8",
  labelColor = "#fff",
  font = FONT_BODY,
}) => {
  const p = usePop(delay);
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin((f + delay * 7) / 20) * 6, display: "flex", alignItems: "center", gap: 16, transform: `scale(${p})`, transformOrigin: "left center" }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px rgba(0,30,70,0.3)" }}>
        <Icon name={icon} size={44} color={color} />
      </div>
      <WipeText text={label} delay={delay + 6} size={32} color={labelColor} font={font} weight={700} />
    </div>
  );
};

/* ============================ LOGO REVEAL ============================ */
/** Arc sweeps around, morphs into a ring, icon pops inside, then title + subtitle wipe in. */
export const LogoReveal: React.FC<{ theme: Theme; icon: IconName; title: string; subtitle?: string; delay?: number; size?: number }> = ({ theme, icon, title, subtitle, delay = 0, size = 220 }) => {
  const f = useCurrentFrame();
  const sweep = prog(f, delay, 26, EASE.inOut);
  const settle = prog(f, delay + 20, 20, EASE.out);
  const iconP = usePop(delay + 28, 160, 12);
  const titleUp = prog(f, delay + 40, 24, EASE.inOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateY(${-titleUp * 80}px)`, position: "relative", width: size, height: size }}>
        <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <circle r={48} fill="none" stroke={theme.accent} strokeOpacity={0.12} strokeWidth={14} opacity={1 - settle} />
          <circle
            r={48}
            fill="none"
            stroke={theme.accent}
            strokeWidth={lerp(14, 10, settle)}
            pathLength={1}
            strokeDasharray={`${lerp(0.25, 0.86, sweep)} 1`}
            strokeLinecap="butt"
            transform={`rotate(${lerp(-200, 40, sweep)})`}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${iconP})` }}>
          <Icon name={icon} size={size * 0.48} color={theme.accent} stroke={2.4} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 540 + size / 2 - 20, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <KineticText text={title} delay={delay + 48} size={96} color={theme.ink} stagger={1.4} tracking={0.04} font={theme.font ?? FONT_DISPLAY} />
        {subtitle && <WipeText text={subtitle} delay={delay + 66} size={30} color={theme.inkSoft} font={FONT_BODY} weight={600} style={{ letterSpacing: "0.18em", marginTop: 6 }} />}
      </div>
    </AbsoluteFill>
  );
};

/* ============================ INFINITY LOOP ============================ */
export const InfinityLoop: React.FC<{ cx: number; cy: number; w: number; theme: Theme; delay?: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ cx, cy, w, theme, delay = 0, left, right }) => {
  const f = useCurrentFrame();
  const draw = prog(f, delay, 40, EASE.inOut);
  const run = ((f - delay) * 0.008) % 1;
  const h = w * 0.25;
  const d = `M ${cx} ${cy} C ${cx + w * 0.2} ${cy - h * 1.6}, ${cx + w * 0.5} ${cy - h * 1.6}, ${cx + w * 0.5} ${cy} C ${cx + w * 0.5} ${cy + h * 1.6}, ${cx + w * 0.2} ${cy + h * 1.6}, ${cx} ${cy} C ${cx - w * 0.2} ${cy - h * 1.6}, ${cx - w * 0.5} ${cy - h * 1.6}, ${cx - w * 0.5} ${cy} C ${cx - w * 0.5} ${cy + h * 1.6}, ${cx - w * 0.2} ${cy + h * 1.6}, ${cx} ${cy}`;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={w * 0.09} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinecap="round" />
        <path d={d} fill="none" stroke={theme.accent} strokeWidth={w * 0.05} pathLength={1} strokeDasharray="0.22 0.78" strokeDashoffset={-run} strokeLinecap="round" opacity={draw} />
      </svg>
      {left && <div style={{ position: "absolute", left: cx - w * 0.32, top: cy, transform: "translate(-50%,-50%)" }}>{left}</div>}
      {right && <div style={{ position: "absolute", left: cx + w * 0.32, top: cy, transform: "translate(-50%,-50%)" }}>{right}</div>}
    </AbsoluteFill>
  );
};

/** Horizontal connector line through dials (draws on). */
export const HLine: React.FC<{ y: number; x1: number; x2: number; theme: Theme; delay?: number }> = ({ y, x1, x2, theme, delay = 0 }) => {
  const f = useCurrentFrame();
  const t = prog(f, delay, 30, EASE.inOut);
  const mid = (x1 + x2) / 2;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <line x1={lerp(mid, x1, t)} y1={y} x2={lerp(mid, x2, t)} y2={y} stroke={theme.accent} strokeWidth={3} opacity={0.8} />
    </svg>
  );
};

/** Bottom caption bar for narration-style text. */
export const Caption: React.FC<{ text: string; delay?: number; theme: Theme }> = ({ text, delay = 0, theme }) => (
  <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <WipeText text={text} delay={delay} size={38} color={theme.ink} weight={600} font={theme.font ?? FONT_BODY} style={{ textShadow: `0 2px 14px ${theme.shadow}` }} />
  </div>
);
