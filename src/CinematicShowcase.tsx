/**
 * Smart View — High-Energy Hebrew Marketing Promo (Reels / TikTok)
 * 1080×1920 · 30fps · 15s (450 frames) · Hebrew RTL · Centered layout
 *
 * FLOW:
 *   S1  HOOK        0–120   (0–4s)    "הפסיקו לנחש. התחילו לראות."
 *   S2  VALUE       105–255 (3.5–8.5s) Charts + "הנתונים לא משקרים."
 *   S3  COMMUNITY   240–360 (8–12s)    Dashboard + "הקהילה של הטריידרים המובילים"
 *   S4  CTA         345–450 (11.5–15s) Logo + "הצטרפו עכשיו. הלינק בביו."
 */
import {
  AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig,
  interpolate, spring, Easing, Img, staticFile,
} from "remotion";
import { loadFont as loadHeebo } from "@remotion/google-fonts/Heebo";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

// ─── Fonts ────────────────────────────────────────────────────────────
const { fontFamily: HEB } = loadHeebo("normal", {
  weights: ["400", "700", "800", "900"],
  subsets: ["hebrew", "latin"],
});
const { fontFamily: ENG } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

// ─── Palette (strict: deep black + neon green/blue) ───────────────────
const C = {
  bg:       "#020810",
  panel:    "rgba(6,14,38,0.85)",
  border:   "rgba(0,200,255,0.10)",
  cyan:     "#00D4FF",
  blue:     "#0066FF",
  green:    "#00FF88",
  red:      "#FF3B5C",
  gold:     "#FFD700",
  white:    "#FFFFFF",
  gridLine: "rgba(0,180,255,0.04)",
} as const;

const GOLD_GRAD: React.CSSProperties = {
  background: "linear-gradient(92deg,#6B4400 0%,#BF8C0A 20%,#FFD700 46%,#BF8C0A 74%,#6B4400 100%)",
  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
};

// ─── Centered flex helper ─────────────────────────────────────────────
const CENTER_COL: React.CSSProperties = {
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  width: "100%", height: "100%",
};

// ─── Deterministic data ───────────────────────────────────────────────
const seed = (i: number) => Math.sin(i * 127.1 + 311.7) * 43758.5453 % 1;
const abs = Math.abs;

const CANDLES = Array.from({ length: 120 }, (_, i) => {
  const trend = Math.sin(i * 0.04) * 30 + Math.sin(i * 0.11) * 15 + i * 0.25;
  const base = 140 + trend;
  const vol = 2 + abs(seed(i + 1)) * 6;
  const o = base + seed(i) * vol;
  const c = base + seed(i + 50) * vol;
  const high = Math.max(o, c) + abs(seed(i + 100)) * vol * 0.7;
  const low = Math.min(o, c) - abs(seed(i + 200)) * vol * 0.7;
  return { o, c, h: high, l: low };
});
const VOLUMES = CANDLES.map((c, i) => abs(c.h - c.l) * (1 + abs(seed(i + 300))));
const RSI_DATA = Array.from({ length: 120 }, (_, i) =>
  50 + Math.sin(i * 0.07 + 1.2) * 22 + Math.sin(i * 0.19) * 8 + seed(i + 400) * 6
);

// ─── Helpers ──────────────────────────────────────────────────────────
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const priceRange = { min: 120, max: 200 };
const p2y = (p: number, h: number, pad = 10) =>
  pad + (1 - (p - priceRange.min) / (priceRange.max - priceRange.min)) * (h - pad * 2);

// ─── Smooth camera shake (subtle) ────────────────────────────────────
const useShake = (intensity: number) => {
  const frame = useCurrentFrame();
  return {
    x: Math.sin(frame * 0.05) * intensity,
    y: Math.cos(frame * 0.07) * intensity * 0.6,
  };
};

// ═══════════════════════════════════════════════════════════════════════
//  AMBIENT — Background orbs + grid (deliberate subtle movement)
// ═══════════════════════════════════════════════════════════════════════
const Ambient: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const orbs = [
    { x: 540, y: 480,  r: 600, color: "rgba(0,20,120,0.16)",  fx: 0.06, fy: 0.04 },
    { x: 540, y: 960,  r: 700, color: "rgba(0,6,40,0.95)",    fx: 0.03, fy: 0.02 },
    { x: 540, y: 1440, r: 500, color: "rgba(0,80,200,0.06)",  fx: 0.05, fy: 0.07 },
    { x: 300, y: 700,  r: 400, color: "rgba(0,255,136,0.03)", fx: 0.08, fy: 0.05 },
    { x: 780, y: 1200, r: 420, color: "rgba(0,100,255,0.05)", fx: 0.04, fy: 0.06 },
  ];

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {orbs.map((o, i) => (
        <div key={i} style={{
          position: "absolute",
          left: o.x + Math.sin(t * o.fx + i) * 40 - o.r,
          top: o.y + Math.cos(t * o.fy + i * 1.4) * 30 - o.r,
          width: o.r * 2, height: o.r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, ${o.color} 0%, transparent 70%)`,
        }} />
      ))}

      <svg style={{ position: "absolute", inset: 0, opacity: 0.025, pointerEvents: "none" }}
           width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({ length: 13 }, (_, i) =>
          <line key={"v" + i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke={C.cyan} strokeWidth={0.5} />
        )}
        {Array.from({ length: 22 }, (_, i) =>
          <line key={"h" + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke={C.cyan} strokeWidth={0.5} />
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  PARTICLES (deliberate upward drift)
// ═══════════════════════════════════════════════════════════════════════
const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const particles = Array.from({ length: 25 }, (_, i) => ({
    x: abs(seed(i + 1000)) * 1080,
    y: abs(seed(i + 1100)) * 1920,
    speed: 0.3 + abs(seed(i + 1200)) * 0.6,
    size: 1 + abs(seed(i + 1300)) * 1.5,
    opacity: 0.05 + abs(seed(i + 1400)) * 0.08,
  }));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {particles.map((p, i) => (
        <div key={i} style={{
          position: "absolute",
          left: p.x,
          top: (p.y - frame * p.speed + 2000) % 2000 - 40,
          width: p.size, height: p.size, borderRadius: "50%",
          background: C.cyan,
          opacity: p.opacity * (0.6 + 0.4 * Math.sin(frame * 0.06 + i * 2)),
        }} />
      ))}
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  FLASH — smooth white flash on scene cuts
// ═══════════════════════════════════════════════════════════════════════
const Flash: React.FC<{ dur?: number }> = ({ dur = 5 }) => {
  const frame = useCurrentFrame();
  if (frame > dur) return null;
  return (
    <AbsoluteFill style={{
      background: C.white, pointerEvents: "none", zIndex: 50,
      opacity: interpolate(frame, [0, dur], [0.5, 0], { extrapolateRight: "clamp" }),
    }} />
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SPRING TEXT — Hebrew centered text with spring pop-in + drop shadow
// ═══════════════════════════════════════════════════════════════════════
const SpringText: React.FC<{
  text: string; delay?: number; fontSize?: number;
  color?: string; glow?: string; gold?: boolean; eng?: boolean;
  sub?: boolean;
}> = ({ text, delay = 0, fontSize = 72, color = C.white, glow, gold: isGold, eng, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lf = Math.max(0, frame - delay);
  const sp = spring({ frame: lf, fps, config: { damping: 14, stiffness: 320 }, durationInFrames: 10 });
  const scale = interpolate(sp, [0, 1], [0.5, 1]);
  const opacity = interpolate(lf, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  const y = interpolate(sp, [0, 1], [35, 0]);

  return (
    <div dir="rtl" style={{
      width: "100%",
      display: "flex", justifyContent: "center", alignItems: "center",
      fontFamily: eng ? ENG : HEB,
      fontWeight: 900,
      fontSize: sub ? fontSize * 0.6 : fontSize,
      lineHeight: 1.2,
      color: sub ? "rgba(255,255,255,0.6)" : color,
      letterSpacing: eng ? "-0.02em" : "0.01em",
      textAlign: "center", direction: "rtl",
      transform: `translateY(${y}px) scale(${scale})`,
      opacity,
      ...(isGold ? GOLD_GRAD : {}),
      textShadow: [
        "0 3px 12px rgba(0,0,0,0.9)",
        "0 6px 30px rgba(0,0,0,0.6)",
        glow ? `0 0 40px ${glow}, 0 0 80px ${glow}30` : "",
      ].filter(Boolean).join(", "),
    }}>
      {text}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  CHART PANEL — Glassmorphism bezel with outer glow (flow layout)
// ═══════════════════════════════════════════════════════════════════════
const ChartPanel: React.FC<{
  w: number; h: number; children: React.ReactNode;
  glowColor?: string; delayFrames?: number;
}> = ({ w, h, children, glowColor = C.cyan, delayFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lf = Math.max(0, frame - delayFrames);
  const entry = spring({ frame: lf, fps, config: { damping: 16, stiffness: 200 }, durationInFrames: 14 });
  const entryY = interpolate(entry, [0, 1], [25, 0]);
  const entryScale = interpolate(entry, [0, 1], [0.96, 1]);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.04);
  const glow = interpolate(pulse, [0, 1], [0.06, 0.14]);

  return (
    <div style={{
      width: w, height: h, flexShrink: 0,
      opacity: entry,
      transform: `translateY(${entryY}px) scale(${entryScale})`,
      background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16,
      boxShadow: [
        `0 0 ${30 * glow}px ${glowColor}25`,
        `0 0 ${60 * glow}px ${glowColor}12`,
        `0 14px 44px rgba(0,0,0,0.55)`,
        `inset 0 1px 0 rgba(255,255,255,0.04)`,
      ].join(", "),
      backdropFilter: "blur(20px)",
      overflow: "hidden",
    }}>
      {/* Bezel bar */}
      <div style={{
        height: 24, padding: "0 10px",
        display: "flex", alignItems: "center", gap: 5,
        borderBottom: `1px solid ${C.border}`, background: "rgba(0,8,24,0.5)",
      }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#FF5F57", opacity: 0.7 }} />
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#FEBC2E", opacity: 0.5 }} />
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#28C840", opacity: 0.5 }} />
      </div>
      <div style={{ position: "relative", width: "100%", height: h - 24 }}>{children}</div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  CANDLESTICK CHART
// ═══════════════════════════════════════════════════════════════════════
const CandlestickChart: React.FC<{
  w: number; h: number; start?: number; end?: number; speed?: number;
}> = ({ w, h, start = 0, end = 120, speed = 1 }) => {
  const frame = useCurrentFrame();
  const count = end - start;
  const chartH = h * 0.7;
  const volH = h * 0.22;
  const volTop = chartH + h * 0.04;

  const visible = interpolate(frame, [5, 80 / speed], [3, count], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const candleW = (w - 30) / count;
  const candles = CANDLES.slice(start, end);
  const volumes = VOLUMES.slice(start, end);
  const maxVol = Math.max(...volumes);

  const maPoints: string[] = [];
  for (let i = 19; i < Math.min(Math.floor(visible), count); i++) {
    const slice = candles.slice(Math.max(0, i - 19), i + 1);
    const avg = slice.reduce((s, c) => s + c.c, 0) / slice.length;
    maPoints.push(`${(15 + (i + 0.5) * candleW).toFixed(1)},${p2y(avg, chartH).toFixed(1)}`);
  }

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
      {[130, 150, 170, 190].map((p, i) => (
        <line key={i} x1={15} y1={p2y(p, chartH)} x2={w - 8} y2={p2y(p, chartH)}
              stroke={C.gridLine} strokeWidth={0.5} />
      ))}
      {candles.slice(0, Math.floor(visible)).map((c, i) => {
        const x = 15 + (i + 0.5) * candleW;
        const bull = c.c >= c.o;
        const color = bull ? C.green : C.red;
        const top = p2y(Math.max(c.o, c.c), chartH);
        const bot = p2y(Math.min(c.o, c.c), chartH);
        const bH = Math.max(1, bot - top);
        const fade = clamp01((visible - i) * 0.5);
        return (
          <g key={i} opacity={fade}>
            <line x1={x} y1={p2y(c.h, chartH)} x2={x} y2={p2y(c.l, chartH)} stroke={color} strokeWidth={1} opacity={0.7} />
            <rect x={x - candleW * 0.35} y={top} width={candleW * 0.7} height={bH} fill={color} rx={1} opacity={0.9} />
            {i === Math.floor(visible) - 1 && (
              <rect x={x - candleW * 0.35 - 2} y={top - 2} width={candleW * 0.7 + 4} height={bH + 4}
                    fill="none" stroke={color} strokeWidth={1.5} rx={2}
                    opacity={0.4 + 0.3 * Math.sin(frame * 0.15)} />
            )}
          </g>
        );
      })}
      {maPoints.length > 1 && (
        <polyline points={maPoints.join(" ")} fill="none" stroke={C.cyan} strokeWidth={1.5} opacity={0.7}
                  strokeDasharray={2000}
                  strokeDashoffset={interpolate(frame, [15, 90 / speed], [2000, 0], {
                    extrapolateLeft: "clamp", extrapolateRight: "clamp",
                  })} />
      )}
      {candles.slice(0, Math.floor(visible)).map((c, i) => {
        const x = 15 + (i + 0.5) * candleW;
        const bull = c.c >= c.o;
        const vH = (volumes[i] / maxVol) * volH;
        return (
          <rect key={"v" + i} x={x - candleW * 0.35} y={volTop + volH - vH}
                width={candleW * 0.7} height={vH} rx={1}
                fill={bull ? C.green : C.red} opacity={clamp01((visible - i) * 0.5) * 0.3} />
        );
      })}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  OSCILLATOR CHART
// ═══════════════════════════════════════════════════════════════════════
const OscillatorChart: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [10, 70], [0, 120], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const pts = RSI_DATA.slice(0, Math.floor(reveal)).map((v, i) => {
    const x = 8 + (i / 119) * (w - 16);
    const y = 8 + (1 - (v - 20) / 60) * (h - 16);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const areaPath = pts.length > 1
    ? `M${pts[0]} ${pts.slice(1).map(p => `L${p}`).join(" ")} L${8 + ((Math.floor(reveal) - 1) / 119) * (w - 16)},${h} L8,${h} Z`
    : "";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="oFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.cyan} stopOpacity={0.12} />
          <stop offset="100%" stopColor={C.cyan} stopOpacity={0.01} />
        </linearGradient>
      </defs>
      {[30, 50, 70].map(v => {
        const y = 8 + (1 - (v - 20) / 60) * (h - 16);
        return <line key={v} x1={8} y1={y} x2={w - 8} y2={y} stroke={C.gridLine} strokeWidth={0.5} strokeDasharray="3 6" />;
      })}
      {areaPath && <path d={areaPath} fill="url(#oFill)" />}
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={C.cyan} strokeWidth={1.5} opacity={0.8} />}
      {pts.length > 1 && (() => {
        const last = pts[pts.length - 1].split(",").map(Number);
        return <circle cx={last[0]} cy={last[1]} r={3} fill={C.cyan} opacity={0.9} />;
      })()}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE TRANSITION — smooth fade + scale in/out
// ═══════════════════════════════════════════════════════════════════════
const useTx = (dur: number, tf = 8) => {
  const frame = useCurrentFrame();
  const oi = interpolate(frame, [0, tf], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const si = interpolate(frame, [0, tf], [0.95, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const oo = interpolate(frame, [dur - tf, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const so = interpolate(frame, [dur - tf, dur], [1, 1.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: oi * oo, scale: frame < dur - tf ? si : so };
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 1 — HOOK (75 frames / 2.5s)
//  Fast zoom onto candle pair + "הפסיקו לנחש." → "התחילו לראות."
// ═══════════════════════════════════════════════════════════════════════
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale: txScale } = useTx(75);
  const shake = useShake(2);

  // Fast zoom: 2.2x → 1x in 14 frames
  const zoomSp = spring({ frame, fps, config: { damping: 18, stiffness: 220 }, durationInFrames: 14 });
  const zoom = interpolate(zoomSp, [0, 1], [2.2, 1]);

  const candleGlow = 0.5 + 0.5 * Math.sin(frame * 0.2);

  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${txScale})` }}>
      <div style={{
        ...CENTER_COL, gap: 50,
        transform: `scale(${zoom}) translate(${shake.x}px, ${shake.y}px)`,
      }}>
        {/* Centered candle pair */}
        <div style={{
          display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 24,
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 4, height: 60, background: C.green, opacity: 0.6, borderRadius: 2 }} />
            <div style={{
              width: 90, height: 340,
              background: `linear-gradient(180deg, ${C.green}, #00CC66)`, borderRadius: 10,
              boxShadow: `0 0 ${25 + candleGlow * 40}px ${C.green}35, 0 0 ${60 + candleGlow * 70}px ${C.green}18`,
            }} />
            <div style={{ width: 4, height: 50, background: C.green, opacity: 0.6, borderRadius: 2 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 3, height: 40, background: C.red, opacity: 0.5, borderRadius: 2 }} />
            <div style={{
              width: 65, height: 200,
              background: `linear-gradient(180deg, ${C.red}, #CC2244)`, borderRadius: 8, opacity: 0.5,
              boxShadow: `0 0 20px ${C.red}20`,
            }} />
            <div style={{ width: 3, height: 35, background: C.red, opacity: 0.5, borderRadius: 2 }} />
          </div>
        </div>

        {/* Text — fast pop */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%", padding: "0 50px" }}>
          <SpringText text="הפסיקו לנחש." delay={5} fontSize={84} glow={C.red} />
          <SpringText text="התחילו לראות." delay={14} fontSize={84} glow={C.cyan} color={C.cyan} />
        </div>
      </div>

      <Flash dur={4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 2 — VALUE (255 frames / 8.5s)
//  3 sub-views cycling every ~85 frames with different chart configs
//  Sub A (0–85):   Full candlestick + "הנתונים לא משקרים."
//  Sub B (78–163): Oscillator focus + "ניתוח טכני מתקדם."
//  Sub C (156–241): Dashboard stats + "תוצאות שמדברות."
//  (last 14f = exit transition)
// ═══════════════════════════════════════════════════════════════════════

// Sub-view fade helper: 8f in, hold, 8f out
const useSubFade = (start: number, end: number) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [start, start + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [end - 8, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scaleIn = interpolate(frame, [start, start + 8], [0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: fadeIn * fadeOut, scale: scaleIn };
};

const SceneValue: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale: txScale } = useTx(255);
  const shake = useShake(1);

  // Counter helper for Sub C
  const countUp = (target: number, delay: number) => {
    const lf = Math.max(0, frame - 156 - delay);
    const p = interpolate(lf, [0, 20], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return Math.round(target * p);
  };

  // Sub A: Full candlestick (frames 0–85)
  const subA = useSubFade(0, 85);
  // Sub B: Oscillator focus (frames 78–163)
  const subB = useSubFade(78, 163);
  // Sub C: Stats dashboard (frames 156–241)
  const subC = useSubFade(156, 241);

  const stats = [
    { label: "סוחרים פעילים", value: countUp(2847, 4).toLocaleString(), color: C.cyan },
    { label: "אחוז הצלחה", value: `${countUp(87, 7)}%`, color: C.green },
    { label: "סיגנלים היום", value: `${countUp(34, 10)}`, color: C.gold },
    { label: "תשואה ממוצעת", value: `+${countUp(23, 13)}%`, color: C.green },
  ];

  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${txScale})` }}>
      <div style={{
        width: "100%", height: "100%",
        transform: `translate(${shake.x}px, ${shake.y}px)`,
      }}>

        {/* ── Sub A: Big candlestick chart ──────────────────────── */}
        {subA.opacity > 0.01 && (
          <AbsoluteFill style={{ opacity: subA.opacity, transform: `scale(${subA.scale})` }}>
            <div style={{ ...CENTER_COL, gap: 18, padding: "100px 40px 260px" }}>
              <ChartPanel w={1000} h={560} glowColor={C.cyan} delayFrames={0}>
                <CandlestickChart w={1000} h={536} start={0} end={80} speed={2} />
              </ChartPanel>
              <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
                <ChartPanel w={490} h={220} glowColor={C.blue} delayFrames={4}>
                  <OscillatorChart w={490} h={196} />
                </ChartPanel>
                <ChartPanel w={490} h={220} glowColor={C.green} delayFrames={6}>
                  <CandlestickChart w={490} h={196} start={40} end={100} speed={2.5} />
                </ChartPanel>
              </div>
            </div>
            <div style={{
              position: "absolute", left: 0, right: 0, bottom: 200,
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: 10, padding: "0 50px", zIndex: 10,
            }}>
              <SpringText text="הנתונים לא משקרים." delay={8} fontSize={74} glow={C.cyan} />
              <SpringText text="ניתוח מקצועי. בזמן אמת." delay={18} fontSize={40} sub />
            </div>
          </AbsoluteFill>
        )}

        {/* ── Sub B: Oscillator focus + different data ─────────── */}
        {subB.opacity > 0.01 && (
          <AbsoluteFill style={{ opacity: subB.opacity, transform: `scale(${subB.scale})` }}>
            <div style={{ ...CENTER_COL, gap: 18, padding: "100px 40px 260px" }}>
              <ChartPanel w={1000} h={420} glowColor={C.blue} delayFrames={0}>
                <OscillatorChart w={1000} h={396} />
              </ChartPanel>
              <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
                <ChartPanel w={490} h={280} glowColor={C.cyan} delayFrames={3}>
                  <CandlestickChart w={490} h={256} start={60} end={120} speed={2} />
                </ChartPanel>
                <ChartPanel w={490} h={280} glowColor={C.red} delayFrames={5}>
                  <CandlestickChart w={490} h={256} start={10} end={50} speed={2} />
                </ChartPanel>
              </div>
            </div>
            <div style={{
              position: "absolute", left: 0, right: 0, bottom: 200,
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: 10, padding: "0 50px", zIndex: 10,
            }}>
              <SpringText text="ניתוח טכני מתקדם." delay={6} fontSize={74} glow={C.blue} />
              <SpringText text="כל הכלים. במקום אחד." delay={16} fontSize={40} sub />
            </div>
          </AbsoluteFill>
        )}

        {/* ── Sub C: Stats dashboard ───────────────────────────── */}
        {subC.opacity > 0.01 && (
          <AbsoluteFill style={{ opacity: subC.opacity, transform: `scale(${subC.scale})` }}>
            <div style={{ ...CENTER_COL, gap: 32, padding: "0 40px" }}>
              {/* Title */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <SpringText text="SMART VIEW" delay={4} fontSize={86} gold eng />
                <SpringText text="הקהילה של הטריידרים המובילים" delay={10} fontSize={46} glow={C.cyan} />
              </div>

              {/* Stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: "100%", maxWidth: 960 }}>
                {stats.map((s, i) => {
                  const sp = spring({
                    frame: Math.max(0, frame - 156 - 6 - i * 3), fps,
                    config: { damping: 16, stiffness: 300 }, durationInFrames: 10,
                  });
                  return (
                    <div key={i} style={{
                      padding: "24px 18px",
                      background: C.panel, border: `1px solid ${C.border}`, borderRadius: 18,
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      textAlign: "center",
                      transform: `scale(${interpolate(sp, [0, 1], [0.5, 1])})`,
                      opacity: interpolate(sp, [0, 1], [0, 1]),
                      boxShadow: `0 0 24px ${s.color}12, 0 8px 32px rgba(0,0,0,0.5)`,
                      backdropFilter: "blur(16px)",
                    }}>
                      <div style={{ fontFamily: ENG, fontWeight: 900, fontSize: 50, color: s.color, lineHeight: 1 }}>
                        {s.value}
                      </div>
                      <div dir="rtl" style={{
                        fontFamily: HEB, fontWeight: 700, fontSize: 18, color: "rgba(255,255,255,0.45)",
                        marginTop: 8, direction: "rtl", textAlign: "center",
                      }}>
                        {s.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Background chart strip */}
              <div style={{ opacity: 0.25 }}>
                <ChartPanel w={960} h={150} glowColor={C.cyan} delayFrames={8}>
                  <CandlestickChart w={960} h={126} start={20} end={100} speed={3} />
                </ChartPanel>
              </div>

              <SpringText text="תוצאות שמדברות." delay={14} fontSize={56} glow={C.green} />
            </div>
          </AbsoluteFill>
        )}
      </div>

      <Flash dur={3} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 3 — COMMUNITY (120 frames / 4s)
//  Centered title + stat grid + chart backdrop
// ═══════════════════════════════════════════════════════════════════════
const SceneCommunity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale: txScale } = useTx(120);
  const shake = useShake(1);

  const dashSp = spring({ frame, fps, config: { damping: 16, stiffness: 100 }, durationInFrames: 28 });
  const dashScale = interpolate(dashSp, [0, 1], [0.9, 1]);

  const countUp = (target: number, delay: number) => {
    const lf = Math.max(0, frame - delay);
    const p = interpolate(lf, [0, 35], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return Math.round(target * p);
  };

  const stats = [
    { label: "סוחרים פעילים", value: countUp(2847, 12).toLocaleString(), color: C.cyan },
    { label: "אחוז הצלחה", value: `${countUp(87, 16)}%`, color: C.green },
    { label: "סיגנלים היום", value: `${countUp(34, 20)}`, color: C.gold },
    { label: "תשואה ממוצעת", value: `+${countUp(23, 24)}%`, color: C.green },
  ];

  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${txScale})` }}>
      <div style={{
        ...CENTER_COL, gap: 40, padding: "0 40px",
        transform: `scale(${dashScale}) translate(${shake.x}px, ${shake.y}px)`,
      }}>
        {/* Title block — centered */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <SpringText text="SMART VIEW" delay={5} fontSize={88} gold eng />
          <SpringText text="הקהילה של הטריידרים המובילים" delay={14} fontSize={48} glow={C.cyan} />
        </div>

        {/* Stats grid — 2×2, centered */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18, width: "100%", maxWidth: 960,
        }}>
          {stats.map((s, i) => {
            const sp = spring({
              frame: Math.max(0, frame - 10 - i * 4), fps,
              config: { damping: 14, stiffness: 200 }, durationInFrames: 14,
            });
            const sc = interpolate(sp, [0, 1], [0.5, 1]);
            const op = interpolate(sp, [0, 1], [0, 1]);

            return (
              <div key={i} style={{
                padding: "28px 20px",
                background: C.panel, border: `1px solid ${C.border}`, borderRadius: 18,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                textAlign: "center",
                transform: `scale(${sc})`, opacity: op,
                boxShadow: `0 0 24px ${s.color}12, 0 8px 32px rgba(0,0,0,0.5)`,
                backdropFilter: "blur(16px)",
              }}>
                <div style={{ fontFamily: ENG, fontWeight: 900, fontSize: 52, color: s.color, lineHeight: 1 }}>
                  {s.value}
                </div>
                <div dir="rtl" style={{
                  fontFamily: HEB, fontWeight: 700, fontSize: 19, color: "rgba(255,255,255,0.45)",
                  marginTop: 10, direction: "rtl", textAlign: "center",
                }}>
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart backdrop — centered, subdued */}
        <div style={{ opacity: 0.3 }}>
          <ChartPanel w={960} h={170} glowColor={C.cyan} delayFrames={18}>
            <CandlestickChart w={960} h={146} start={20} end={100} speed={2} />
          </ChartPanel>
        </div>
      </div>

      <Flash dur={4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 4 — CTA (105 frames / 3.5s)
//  Centered logo + "הצטרפו עכשיו" + handle
// ═══════════════════════════════════════════════════════════════════════
const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale: txScale } = useTx(105);

  const logoSp = spring({ frame, fps, config: { damping: 11, stiffness: 160 }, durationInFrames: 20 });
  const logoScale = interpolate(logoSp, [0, 1], [0.2, 1]);
  const logoOp = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  const glow = 0.3 + 0.25 * Math.sin(frame * 0.1);

  // Ring — centered with the logo
  const ringScale = 1 + 0.1 * Math.sin(frame * 0.07);
  const ringOp = 0.1 + 0.06 * Math.sin(frame * 0.07 + 1);

  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${txScale})` }}>
      {/* Center radial highlight */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 50% 42%, rgba(0,50,160,0.12) 0%, ${C.bg} 50%)`,
      }} />

      <div style={{ ...CENTER_COL, gap: 44 }}>
        {/* Glow ring — centered behind logo */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            position: "absolute",
            width: 360, height: 360, borderRadius: "50%",
            border: `2px solid ${C.cyan}`, opacity: ringOp,
            transform: `scale(${ringScale})`,
            boxShadow: `0 0 50px ${C.cyan}25, inset 0 0 50px ${C.cyan}08`,
          }} />

          {/* Logo */}
          <div style={{
            transform: `scale(${logoScale})`, opacity: logoOp,
            filter: `drop-shadow(0 0 ${18 + glow * 30}px rgba(0,212,255,${glow}))`,
          }}>
            <Img
              src={staticFile("Gemini_Generated_Image_un4bnaun4bnaun4b-removebg-preview.png")}
              style={{ width: 280, height: "auto", display: "block" }}
            />
          </div>
        </div>

        {/* CTA text — centered */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: "100%", padding: "0 50px" }}>
          <SpringText text="הצטרפו עכשיו." delay={10} fontSize={82} gold />
          <SpringText text="הלינק בביו." delay={20} fontSize={50} sub />
        </div>

        {/* Handle — centered */}
        <div style={{
          opacity: interpolate(Math.max(0, frame - 26), [0, 10], [0, 1], { extrapolateRight: "clamp" }),
          display: "flex", justifyContent: "center", width: "100%",
        }}>
          <div style={{
            fontFamily: ENG, fontWeight: 800, fontSize: 36, color: C.cyan,
            textAlign: "center", letterSpacing: "0.04em",
            textShadow: `0 0 25px ${C.cyan}50, 0 3px 12px rgba(0,0,0,0.8)`,
          }}>
            @smartview_il
          </div>
        </div>
      </div>

      <Flash dur={5} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  ROOT COMPOSITION
// ═══════════════════════════════════════════════════════════════════════
export const CinematicShowcase: React.FC = () => {
  const { fps } = useVideoConfig();
  //
  //  S1 Hook:      from=0,   dur=120  → end=120
  //  S2 Value:     from=105, dur=150  → end=255  (15f overlap)
  //  S3 Community: from=240, dur=120  → end=360  (15f overlap)
  //  S4 CTA:       from=345, dur=105  → end=450  (15f overlap)
  //  Total: 450 frames = 15s
  //
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Ambient />
      <Particles />

      <Sequence from={0} durationInFrames={120} premountFor={0}>
        <SceneHook />
      </Sequence>
      <Sequence from={105} durationInFrames={150} premountFor={fps}>
        <SceneValue />
      </Sequence>
      <Sequence from={240} durationInFrames={120} premountFor={fps}>
        <SceneCommunity />
      </Sequence>
      <Sequence from={345} durationInFrames={105} premountFor={fps}>
        <SceneCTA />
      </Sequence>
    </AbsoluteFill>
  );
};
