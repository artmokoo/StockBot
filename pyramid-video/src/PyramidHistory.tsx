import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

/* ---------- palette ---------- */
const INK = "#1d1a16";
const PAPER = "#f3e6c8";
const SAND = "#e2c48c";
const STONE = "#c9a063";
const STONE_DARK = "#9c7440";
const SUN = "#e8833a";
const RED = "#b5452b";
const FONT = "'Patrick Hand', cursive";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- stick figure ---------- */
type Pose = {
  armL?: number; // degrees from straight down, positive = outward
  armR?: number;
  legL?: number;
  legR?: number;
  lean?: number;
};

const StickFigure: React.FC<{ x: number; y: number; s?: number; pose?: Pose; color?: string; hat?: boolean; flip?: boolean }> = ({
  x,
  y,
  s = 1,
  pose = {},
  color = INK,
  hat,
  flip,
}) => {
  const { armL = 20, armR = 20, legL = 15, legR = 15, lean = 0 } = pose;
  const limb = (deg: number, len: number, side: 1 | -1) => {
    const r = (deg * Math.PI) / 180;
    return { x: Math.sin(r) * len * side, y: Math.cos(r) * len };
  };
  const aL = limb(armL, 55, -1);
  const aR = limb(armR, 55, 1);
  const lL = limb(legL, 65, -1);
  const lR = limb(legR, 65, 1);
  // y is foot level
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={0} y1={-65} x2={lL.x} y2={-65 + lL.y} />
      <line x1={0} y1={-65} x2={lR.x} y2={-65 + lR.y} />
      <line x1={0} y1={-65} x2={0} y2={-150} />
      <line x1={0} y1={-135} x2={aL.x} y2={-135 + aL.y} />
      <line x1={0} y1={-135} x2={aR.x} y2={-135 + aR.y} />
      <circle cx={0} cy={-175} r={25} fill={PAPER} />
      <circle cx={8} cy={-180} r={2.5} fill={color} stroke="none" />
      {hat && (
        <path d="M -27 -185 L 0 -230 L 27 -185 Z" fill="#3b5ba5" stroke={color} strokeWidth={5} strokeLinejoin="round" />
      )}
    </g>
  );
};

const walk = (f: number, speed = 0.35, amp = 25): Pose => ({
  legL: Math.sin(f * speed) * amp,
  legR: -Math.sin(f * speed) * amp,
  armL: 15 - Math.sin(f * speed) * 15,
  armR: 15 + Math.sin(f * speed) * 15,
});

/* ---------- shared pieces ---------- */
const Ground: React.FC<{ y?: number }> = ({ y = 860 }) => (
  <>
    <rect x={0} y={y} width={1920} height={1080 - y} fill={SAND} />
    <line x1={0} y1={y} x2={1920} y2={y} stroke={INK} strokeWidth={5} />
    {[120, 430, 760, 1180, 1520, 1800].map((dx, i) => (
      <path key={i} d={`M ${dx} ${y + 60 + (i % 3) * 30} q 20 -12 40 0`} stroke={STONE_DARK} strokeWidth={4} fill="none" />
    ))}
  </>
);

const Sun: React.FC<{ x?: number; y?: number; r?: number }> = ({ x = 1700, y = 170, r = 70 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${f * 0.4})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={r + 15} x2={0} y2={r + 45} stroke={SUN} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <circle r={r} fill={SUN} stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Pyramid: React.FC<{ cx: number; base: number; w: number; h: number; fill?: string }> = ({ cx, base, w, h, fill = STONE }) => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d={`M ${cx - w / 2} ${base} L ${cx} ${base - h} L ${cx + w / 2} ${base} Z`} fill={fill} />
    <path d={`M ${cx} ${base - h} L ${cx + w * 0.12} ${base} L ${cx + w / 2} ${base} Z`} fill={STONE_DARK} opacity={0.55} stroke="none" />
  </g>
);

const Header: React.FC<{ year: string; title: string }> = ({ year, title }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 50,
        left: 70,
        transform: `translateX(${(1 - p) * -400}px)`,
        opacity: p,
        fontFamily: FONT,
        color: INK,
      }}
    >
      <div style={{ display: "inline-block", background: INK, color: PAPER, padding: "6px 22px", borderRadius: 12, fontSize: 34, fontWeight: 700 }}>
        {year}
      </div>
      <div style={{ fontSize: 64, fontWeight: 700, marginTop: 10 }}>{title}</div>
    </div>
  );
};

/** Caption that swaps lines at given frames */
const Captions: React.FC<{ lines: { from: number; text: string }[] }> = ({ lines }) => {
  const f = useCurrentFrame();
  let idx = 0;
  lines.forEach((l, i) => {
    if (f >= l.from) idx = i;
  });
  const local = f - lines[idx].from;
  const o = interpolate(local, [0, 10], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 40,
        left: 160,
        right: 160,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 42,
        lineHeight: 1.3,
        color: INK,
        background: "rgba(255,250,236,0.92)",
        border: `4px solid ${INK}`,
        borderRadius: 22,
        padding: "18px 34px",
        opacity: o,
        transform: `translateY(${(1 - o) * 20}px)`,
      }}
    >
      {lines[idx].text}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; text: string; size?: number; delay?: number; color?: string }> = ({ x, y, text, size = 34, delay = 0, color = INK }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - delay, [0, 12], [0, 1], clamp);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fontWeight={700} fill={color} opacity={o}>
      {text}
    </text>
  );
};

const SceneFrame: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, dur - 12, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ background: PAPER, opacity: o }}>{children}</AbsoluteFill>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    {children}
  </svg>
);

/* ---------- scenes ---------- */
const S1Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const px = interpolate(f, [0, 70], [-100, 560], { ...clamp, easing: Easing.out(Easing.quad) });
  const walking = f < 70;
  const waveArm = 150 + Math.sin(f * 0.5) * 25;
  const t = spring({ frame: f - 10, fps, config: { damping: 12 } });
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun />
        <Pyramid cx={1350} base={860} w={760} h={460} />
        <Pyramid cx={1720} base={860} w={380} h={230} />
        <Ground />
        <StickFigure x={px} y={860} pose={walking ? walk(f) : { armR: waveArm, armL: 20 }} />
      </Svg>
      <div style={{ position: "absolute", top: 130, left: 90, fontFamily: FONT, color: INK, transform: `scale(${t})`, transformOrigin: "left center" }}>
        <div style={{ fontSize: 40, letterSpacing: 6 }}>A STICK-FIGURE HISTORY OF</div>
        <div style={{ fontSize: 130, fontWeight: 700, lineHeight: 1 }}>The Pyramids</div>
        <div style={{ fontSize: 38, marginTop: 14 }}>4,500 years in 75 seconds</div>
      </div>
    </SceneFrame>
  );
};

const S2Mastaba: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame: f - 20, fps, config: { damping: 15 } });
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1750} y={150} r={55} />
        <Ground />
        <g transform={`translate(0 ${(1 - rise) * 200})`} opacity={rise}>
          <path d="M 760 860 L 820 700 L 1240 700 L 1300 860 Z" fill={STONE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={985} y={780} width={50} height={80} fill={INK} />
        </g>
        <Label x={1030} y={670} text={'"Mastaba" = "bench"'} delay={50} />
        {/* buried chamber */}
        <g opacity={interpolate(f, [90, 110], [0, 1], clamp)}>
          <line x1={1030} y1={860} x2={1030} y2={960} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
          <rect x={980} y={960} width={100} height={60} fill={STONE_DARK} stroke={INK} strokeWidth={5} />
          <Label x={1210} y={1000} text="burial chamber" size={28} delay={95} />
        </g>
        <StickFigure x={480} y={860} pose={{ armR: 115, armL: 20 }} />
      </Svg>
      <Header year="c. 3100 BC" title="Before the pyramids" />
      <Captions
        lines={[
          { from: 0, text: "Egypt's first kings were buried under flat, mud-brick tombs called mastabas." },
          { from: 120, text: "The body rested deep underground. The 'bench' on top marked the spot." },
        ]}
      />
    </SceneFrame>
  );
};

const S3Djoser: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = 6;
  const baseW = 760;
  const stepH = 75;
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1750} y={150} r={55} />
        <Ground />
        {Array.from({ length: steps }).map((_, i) => {
          const p = spring({ frame: f - 20 - i * 18, fps, config: { damping: 12 } });
          const w = baseW - i * 110;
          const top = 860 - (i + 1) * stepH;
          return (
            <g key={i} transform={`translate(0 ${(1 - p) * -500})`} opacity={p > 0.01 ? 1 : 0}>
              <path
                d={`M ${1180 - w / 2} ${top + stepH} L ${1180 - w / 2 + 14} ${top} L ${1180 + w / 2 - 14} ${top} L ${1180 + w / 2} ${top + stepH} Z`}
                fill={STONE}
                stroke={INK}
                strokeWidth={6}
                strokeLinejoin="round"
              />
            </g>
          );
        })}
        <StickFigure x={430} y={860} hat pose={{ armR: 100 + Math.sin(f * 0.15) * 10, armL: 25 }} />
        <Label x={430} y={570} text="Imhotep" delay={10} />
        <Label x={430} y={605} text="(architect)" size={26} delay={10} />
      </Svg>
      <Header year="c. 2670 BC" title="The Step Pyramid of Djoser" />
      <Captions
        lines={[
          { from: 0, text: "Then a genius named Imhotep had an idea: why build one mastaba... when you can stack six?" },
          { from: 150, text: "Made of stone, not mud. The world's first pyramid — about 62 m (200 ft) tall." },
        ]}
      />
    </SceneFrame>
  );
};

const S4Sneferu: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a1 = spring({ frame: f - 5, fps, config: { damping: 14 } });
  const a2 = spring({ frame: f - 100, fps, config: { damping: 14 } });
  const a3 = spring({ frame: f - 190, fps, config: { damping: 14 } });
  // Meidum collapse
  const collapse = interpolate(f, [45, 75], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const shake = f > 40 && f < 50 ? Math.sin(f * 3) * 6 : 0;
  // figure walks between pyramids
  const fx = interpolate(f, [0, 90, 110, 180, 200, 260], [180, 180, 730, 730, 1290, 1290], clamp);
  const moving = (f > 90 && f < 110) || (f > 180 && f < 200);
  const sad = f > 75 && f < 95;
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1780} y={140} r={50} />
        <Ground />
        {/* Meidum */}
        <g opacity={a1} transform={`translate(${shake} ${(1 - a1) * 80})`}>
          <path d="M 330 860 L 400 560 L 520 560 L 590 860 Z" fill={STONE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* outer casing that collapses */}
          <g opacity={1 - collapse}>
            <path d="M 230 860 L 380 560 L 400 560 L 330 860 Z" fill={STONE_DARK} stroke={INK} strokeWidth={5} transform={`translate(${-collapse * 60} ${collapse * 40}) rotate(${-collapse * 25} 280 860)`} />
            <path d="M 690 860 L 540 560 L 520 560 L 590 860 Z" fill={STONE_DARK} stroke={INK} strokeWidth={5} transform={`translate(${collapse * 60} ${collapse * 40}) rotate(${collapse * 25} 640 860)`} />
          </g>
          {/* rubble mounds */}
          <g opacity={collapse}>
            <path d="M 200 860 Q 270 790 340 860 Z" fill={STONE_DARK} stroke={INK} strokeWidth={5} />
            <path d="M 580 860 Q 650 790 720 860 Z" fill={STONE_DARK} stroke={INK} strokeWidth={5} />
          </g>
          <Label x={460} y={520} text="Meidum" delay={5} />
          {f > 50 && <Label x={460} y={480} text="COLLAPSED!" color={RED} size={30} delay={50} />}
        </g>
        {/* Bent */}
        <g opacity={a2} transform={`translate(0 ${(1 - a2) * 80})`}>
          <path d="M 1010 860 L 1090 640 L 1150 520 L 1210 640 L 1290 860 Z" fill={STONE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={1090} cy={640} r={14} fill="none" stroke={RED} strokeWidth={4} opacity={interpolate(f, [130, 140], [0, 1], clamp)} />
          <Label x={1150} y={480} text="Bent Pyramid" delay={100} />
        </g>
        {/* Red */}
        <g opacity={a3} transform={`translate(0 ${(1 - a3) * 80})`}>
          <Pyramid cx={1600} base={860} w={460} h={300} fill="#c98a5c" />
          <Label x={1600} y={520} text="Red Pyramid" delay={190} />
          {f > 215 && <Label x={1600} y={480} text="Success!" color="#2f7a3a" size={30} delay={215} />}
        </g>
        <StickFigure
          x={fx}
          y={860}
          s={0.7}
          pose={moving ? walk(f) : sad ? { armL: 160, armR: 160, lean: 0 } : f > 220 ? { armL: 160, armR: 160 } : { armL: 20, armR: 20 }}
        />
      </Svg>
      <Header year="c. 2600 BC" title="King Sneferu learns by failing" />
      <Captions
        lines={[
          { from: 0, text: "Pharaoh Sneferu wanted smooth sides. His first try at Meidum eventually collapsed." },
          { from: 100, text: "Next, the Bent Pyramid: builders changed the angle halfway up so it wouldn't crack." },
          { from: 190, text: "Third try: the Red Pyramid — the first true, smooth-sided pyramid!" },
        ]}
      />
    </SceneFrame>
  );
};

const S5Giza: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const layers = 14;
  const built = interpolate(f, [10, 150], [0, layers], clamp);
  const W = 900;
  const H = 560;
  const cx = 1250;
  const base = 860;
  const stat = (i: number) => interpolate(f, [150 + i * 35, 165 + i * 35], [0, 1], clamp);
  const blocks = Math.round(interpolate(f, [185, 225], [0, 2.3], clamp) * 10) / 10;
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1780} y={140} r={50} />
        <Ground />
        {Array.from({ length: layers }).map((_, i) => {
          const vis = Math.min(1, Math.max(0, built - i));
          if (vis <= 0) return null;
          const lh = H / layers;
          const y0 = base - i * lh;
          const y1 = y0 - lh;
          const w0 = W * (1 - i / layers);
          const w1 = W * (1 - (i + 1) / layers);
          return (
            <path
              key={i}
              d={`M ${cx - w0 / 2} ${y0} L ${cx - w1 / 2} ${y1} L ${cx + w1 / 2} ${y1} L ${cx + w0 / 2} ${y0} Z`}
              fill={i % 2 ? STONE : "#d2ab70"}
              stroke={INK}
              strokeWidth={3}
              opacity={vis}
              transform={`translate(0 ${(1 - vis) * -40})`}
            />
          );
        })}
        {built >= layers && (
          <path d={`M ${cx - W / 2} ${base} L ${cx} ${base - H} L ${cx + W / 2} ${base} Z`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        )}
        {/* tiny figure for scale */}
        <StickFigure x={640} y={860} s={0.25} pose={{ armR: 130 }} />
        <Label x={640} y={790} text="you, for scale" size={24} delay={60} />
        {/* stats */}
        <g fontFamily={FONT} fill={INK}>
          <text x={90} y={330} fontSize={44} fontWeight={700} opacity={stat(0)}>📏 146 m tall (481 ft)</text>
          <text x={90} y={400} fontSize={44} fontWeight={700} opacity={stat(1)}>🧱 ~{blocks.toFixed(1)} million blocks</text>
          <text x={90} y={470} fontSize={44} fontWeight={700} opacity={stat(2)}>⏳ Tallest building on Earth</text>
          <text x={90} y={520} fontSize={44} fontWeight={700} opacity={stat(2)}>     for ~3,800 years</text>
        </g>
      </Svg>
      <Header year="c. 2560 BC" title="The Great Pyramid of Giza" />
      <Captions
        lines={[
          { from: 0, text: "Sneferu's son, Khufu, went BIG. His Great Pyramid took around 20 years to build." },
          { from: 160, text: "It's the only one of the Seven Wonders of the Ancient World still standing." },
        ]}
      />
    </SceneFrame>
  );
};

const S6Builders: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const drift = f * 2.2;
  const pullers = [0, 1, 2, 3];
  const pour = f > 150;
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1780} y={140} r={50} />
        <Ground />
        <g transform={`translate(${drift} 0)`}>
          {/* rope */}
          <line x1={560} y1={760} x2={1080} y2={760} stroke="#7a5a2b" strokeWidth={6} />
          {/* sled + block */}
          <rect x={250} y={640} width={290} height={190} fill={STONE} stroke={INK} strokeWidth={6} />
          <line x1={250} y1={700} x2={540} y2={700} stroke={STONE_DARK} strokeWidth={4} />
          <path d="M 230 830 L 560 830 Q 590 830 590 805" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
          {pullers.map((i) => (
            <StickFigure key={i} x={650 + i * 120} y={860} pose={{ ...walk(f + i * 4, 0.22, 18), armR: 70, armL: 70, lean: 14 }} />
          ))}
          {/* water pourer */}
          <g opacity={interpolate(f, [140, 155], [0, 1], clamp)}>
            <StickFigure x={500} y={640} s={0.7} pose={{ armR: 75, armL: 30 }} />
            <path d="M 545 560 l 30 -10 l 10 30 l -30 10 Z" fill="#8b6b3d" stroke={INK} strokeWidth={4} />
          </g>
        </g>
        {pour &&
          Array.from({ length: 6 }).map((_, i) => {
            const t = (f * 0.08 + i / 6) % 1;
            return <circle key={i} cx={drift + 590 + t * 15} cy={575 + t * 280} r={7} fill="#4a8fd1" opacity={1 - t * 0.4} />;
          })}
        {pour && <ellipse cx={drift + 620} cy={862} rx={60} ry={8} fill="#a98a55" opacity={0.6} />}
        {/* village label */}
        <g opacity={interpolate(f, [70, 90], [0, 1], clamp)}>
          <rect x={1460} y={380} width={380} height={170} rx={18} fill="#fffaec" stroke={INK} strokeWidth={4} />
          <text x={1650} y={430} textAnchor="middle" fontFamily={FONT} fontSize={30} fontWeight={700} fill={INK}>Workers' menu</text>
          <text x={1650} y={475} textAnchor="middle" fontFamily={FONT} fontSize={28} fill={INK}>🍞 bread  🍺 beer</text>
          <text x={1650} y={520} textAnchor="middle" fontFamily={FONT} fontSize={28} fill={INK}>🐟 fish  🥩 meat</text>
        </g>
      </Svg>
      <Header year="Who built them?" title="Not slaves — skilled crews" />
      <Captions
        lines={[
          { from: 0, text: "Archaeologists found the workers' town and tombs: they were paid laborers, not slaves." },
          { from: 150, text: "Their trick: pour water on the sand in front of the sled. Wet sand cuts friction roughly in half!" },
        ]}
      />
    </SceneFrame>
  );
};

const S7Why: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ka = spring({ frame: f - 80, fps, config: { damping: 20, mass: 2 } });
  const kaY = interpolate(ka, [0, 1], [380, 120]);
  return (
    <SceneFrame dur={dur}>
      <Svg>
        {/* rays from sun to pyramid */}
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={i}
            x1={960}
            y1={20}
            x2={660 + i * 100}
            y2={860}
            stroke={SUN}
            strokeWidth={10}
            opacity={interpolate(f, [10 + i * 4, 30 + i * 4], [0, 0.35], clamp)}
          />
        ))}
        <circle cx={960} cy={20} r={90} fill={SUN} stroke={INK} strokeWidth={5} />
        <Ground />
        <Pyramid cx={960} base={860} w={700} h={460} />
        {/* pharaoh's spirit rising */}
        <g opacity={ka > 0.02 ? 0.85 : 0}>
          <StickFigure x={960} y={kaY + 200} s={0.6} pose={{ armL: 150, armR: 150 }} color="#6b4fa3" />
        </g>
        <Label x={1340} y={330} text="the pharaoh's soul" size={30} delay={110} color="#6b4fa3" />
      </Svg>
      <Header year="But why?" title="A stairway to the sun" />
      <Captions
        lines={[
          { from: 0, text: "A pyramid's shape may copy the sun's rays slanting down to Earth." },
          { from: 90, text: "It was a tomb AND a launch pad: helping the pharaoh's soul rise to join the sun god Ra." },
        ]}
      />
    </SceneFrame>
  );
};

const S8Decline: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showNubia = f > 190;
  const thiefX = interpolate(f, [90, 180], [-100, 2000], clamp);
  const nub = spring({ frame: f - 195, fps, config: { damping: 14 } });
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <Sun x={1780} y={140} r={50} />
        <Ground />
        {!showNubia ? (
          <>
            <Pyramid cx={600} base={860} w={640} h={420} />
            <Pyramid cx={1150} base={860} w={600} h={400} />
            <Pyramid cx={1560} base={860} w={300} h={190} />
            <Label x={600} y={410} text="Khufu" delay={5} />
            <Label x={1150} y={430} text="Khafre" delay={15} />
            <Label x={1560} y={640} text="Menkaure" delay={25} />
            {/* tomb robber */}
            <g transform={`translate(${thiefX} 0)`}>
              <StickFigure x={0} y={860} s={0.8} pose={{ ...walk(f, 0.6, 30), armR: 60 }} />
              <circle cx={50} cy={720} r={35} fill="#8b6b3d" stroke={INK} strokeWidth={5} />
              <text x={50} y={732} textAnchor="middle" fontSize={34} fontFamily={FONT} fill={PAPER} fontWeight={700}>$</text>
              <rect x={-30} y={-185 * 0.8 + 860 - 8} width={60} height={14} fill={INK} />
            </g>
          </>
        ) : (
          <g opacity={nub} transform={`translate(0 ${(1 - nub) * 60})`}>
            {[200, 420, 640, 860, 1080, 1300, 1520, 1740].map((x, i) => (
              <g key={i}>
                <path d={`M ${x - 70} 860 L ${x} ${860 - 260 - (i % 3) * 40} L ${x + 70} 860 Z`} fill={i % 2 ? "#b77d4d" : STONE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              </g>
            ))}
            <Label x={960} y={420} text="Meroë, Sudan" size={40} delay={200} />
          </g>
        )}
      </Svg>
      <Header year={showNubia ? "c. 750 BC – AD 350" : "c. 2500 – 1550 BC"} title={showNubia ? "The pyramids of Nubia" : "Too easy to find"} />
      <Captions
        lines={[
          { from: 0, text: "Khufu's son Khafre and grandson Menkaure added two more pyramids at Giza." },
          { from: 90, text: "But a giant pyramid screams 'TREASURE HERE!' Robbers emptied nearly all of them." },
          { from: 150, text: "So by about 1550 BC, kings switched to hidden tombs in the Valley of the Kings." },
          { from: 195, text: "Down south, the kings of Kush built 200+ steep, narrow pyramids — more than Egypt ever did!" },
        ]}
      />
    </SceneFrame>
  );
};

const S9Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: f - 15, fps, config: { damping: 12 } });
  const timeline = [
    { x: 260, y: "3100 BC", t: "Mastabas" },
    { x: 620, y: "2670 BC", t: "Step Pyramid" },
    { x: 980, y: "2600 BC", t: "Sneferu's tries" },
    { x: 1340, y: "2560 BC", t: "Great Pyramid" },
    { x: 1700, y: "1550 BC", t: "Hidden tombs" },
  ];
  return (
    <SceneFrame dur={dur}>
      <Svg>
        <line x1={200} y1={300} x2={1760} y2={300} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {timeline.map((p, i) => {
          const o = interpolate(f, [5 + i * 8, 18 + i * 8], [0, 1], clamp);
          return (
            <g key={i} opacity={o}>
              <circle cx={p.x} cy={300} r={16} fill={SUN} stroke={INK} strokeWidth={5} />
              <text x={p.x} y={260} textAnchor="middle" fontFamily={FONT} fontSize={30} fontWeight={700} fill={INK}>{p.y}</text>
              <text x={p.x} y={355} textAnchor="middle" fontFamily={FONT} fontSize={28} fill={INK}>{p.t}</text>
            </g>
          );
        })}
        <Ground />
        <Pyramid cx={1450} base={860} w={560} h={340} />
        <rect x={640} y={790} width={180} height={70} fill={STONE} stroke={INK} strokeWidth={5} />
        {/* sitting figure: legs forward */}
        <g stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none">
          <line x1={730} y1={790} x2={730} y2={705} />
          <line x1={730} y1={790} x2={800} y2={800} />
          <line x1={800} y1={800} x2={805} y2={860} />
          <line x1={730} y1={720} x2={780} y2={680 + Math.sin(f * 0.4) * 12} />
          <line x1={730} y1={720} x2={690} y2={770} />
          <circle cx={730} cy={680} r={25} fill={PAPER} />
        </g>
      </Svg>
      <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center", fontFamily: FONT, color: INK, transform: `scale(${t})` }}>
        <div style={{ fontSize: 76, fontWeight: 700 }}>4,500 years later...</div>
        <div style={{ fontSize: 50 }}>they're still standing.</div>
      </div>
    </SceneFrame>
  );
};

/* ---------- timeline ---------- */
const SCENES: { C: React.FC<{ dur: number }>; dur: number }[] = [
  { C: S1Title, dur: 150 },
  { C: S2Mastaba, dur: 240 },
  { C: S3Djoser, dur: 300 },
  { C: S4Sneferu, dur: 300 },
  { C: S5Giza, dur: 300 },
  { C: S6Builders, dur: 300 },
  { C: S7Why, dur: 240 },
  { C: S8Decline, dur: 330 },
  { C: S9Outro, dur: 180 },
];

export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);

export const PyramidHistory: React.FC = () => {
  let start = 0;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile("ambient.wav")} volume={0.6} />
      {SCENES.map(({ C, dur }, i) => {
        const from = start;
        start += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <C dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
