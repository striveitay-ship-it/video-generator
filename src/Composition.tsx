/**
 * smartview_il — Ultra High-End Agency Promo Reel
 * Bloomberg × Apple Aesthetic · 1080×1920 · 15s · 30fps
 */
import {
  AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig,
  interpolate, spring, Easing, Img, staticFile,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Heebo";

// ─── Font ─────────────────────────────────────────────────────────────
const { fontFamily: F } = loadFont("normal", {
  weights: ["400", "500", "700", "900"],
  subsets: ["hebrew", "latin"],
});

// ─── Design System ────────────────────────────────────────────────────
const P = {
  navy:    "#050A20",
  navy2:   "#081133",
  cyan:    "#00FFFF",
  gold:    "#FFD700",
  green:   "#00FF00",
  red:     "#FF4500",
  white:   "#FFFFFF",
  dim:     "rgba(255,255,255,0.52)",
  dimmer:  "rgba(255,255,255,0.28)",
} as const;

// Gold metallic gradient — applied to text via background-clip
const G: React.CSSProperties = {
  background: "linear-gradient(92deg,#6B4400 0%,#BF8C0A 20%,#FFD700 46%,#BF8C0A 74%,#6B4400 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

// ─── Scene transition ─────────────────────────────────────────────────
const useTx = (dur: number, tf = 15) => {
  const frame = useCurrentFrame();
  const oi = interpolate(frame, [0, tf],       [0, 1],    { extrapolateRight:"clamp", easing:Easing.out(Easing.cubic) });
  const si = interpolate(frame, [0, tf],       [0.92, 1], { extrapolateRight:"clamp", easing:Easing.out(Easing.cubic) });
  const oo = interpolate(frame, [dur-tf, dur], [1, 0],    { extrapolateLeft:"clamp", extrapolateRight:"clamp", easing:Easing.in(Easing.quad) });
  const so = interpolate(frame, [dur-tf, dur], [1, 1.08], { extrapolateLeft:"clamp", extrapolateRight:"clamp" });
  return { opacity: oi * oo, scale: frame < dur - tf ? si : so };
};

// ═══════════════════════════════════════════════════════════════════════
//  PERSISTENT LAYER 1 — Animated mesh gradient + tech grid
// ═══════════════════════════════════════════════════════════════════════
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  type O = { cx:number; cy:number; r:number; c:string };
  const Orb = ({ cx, cy, r, c }: O) => (
    <div style={{
      position:"absolute", left:cx-r, top:cy-r,
      width:r*2, height:r*2, borderRadius:"50%",
      background:`radial-gradient(circle,${c} 0%,transparent 70%)`,
      pointerEvents:"none",
    }}/>
  );

  return (
    <AbsoluteFill style={{ background:P.navy, overflow:"hidden" }}>
      <Orb cx={160+Math.sin(t*.26)*160} cy={300+Math.cos(t*.20)*230} r={540} c="rgba(4,16,85,0.94)" />
      <Orb cx={890+Math.cos(t*.18)*215} cy={970+Math.sin(t*.32)*290} r={500} c="rgba(0,180,240,0.075)" />
      <Orb cx={375+Math.sin(t*.35+1.4)*190} cy={1565+Math.cos(t*.25+2)*220} r={440} c="rgba(0,100,155,0.12)" />
      <Orb cx={650+Math.cos(t*.21+2.8)*135} cy={670+Math.sin(t*.39+.8)*168} r={580} c="rgba(2,7,52,0.96)" />
      <Orb cx={510+Math.sin(t*.14+.5)*230} cy={1250+Math.cos(t*.23+1.2)*265} r={420} c="rgba(175,115,0,0.08)" />

      {/* Tech grid — 3.5% opacity cyan */}
      <svg style={{ position:"absolute", inset:0, pointerEvents:"none", opacity:0.035 }}
           width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({length:13},(_,i) =>
          <line key={"v"+i} x1={i*90} y1={0} x2={i*90} y2={1920} stroke={P.cyan} strokeWidth={0.5}/>
        )}
        {Array.from({length:22},(_,i) =>
          <line key={"h"+i} x1={0} y1={i*90} x2={1080} y2={i*90} stroke={P.cyan} strokeWidth={0.5}/>
        )}
      </svg>

      {/* Side data-stream lines */}
      <svg style={{ position:"absolute", inset:0, pointerEvents:"none", opacity:0.055 }}
           width={1080} height={1920} viewBox="0 0 1080 1920">
        {[52, 192, 888, 1028].map((x, k) => (
          <line key={k}
            x1={x} y1={0} x2={x} y2={1920}
            stroke={P.cyan} strokeWidth={1}
            strokeDasharray="36 76"
            strokeDashoffset={-((frame * 3.5 + k * 180) % (1920 * 2))}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  PERSISTENT LAYER 2 — Market ticker tape (bottom bar)
// ═══════════════════════════════════════════════════════════════════════
const TICKER = "  S&P 500 +1.24%  ·  AAPL +0.87%  ·  BTC +3.42%  ·  TSLA +2.18%  ·  NVDA +4.56%  ·  META +1.89%  ·  AMD +2.34%  ·  AMZN +1.67%  ·  GOOGL +0.95%  ·";
const TICKER_PX = 1380; // estimated width of one copy at font-size 20

const TickerTape: React.FC = () => {
  const frame = useCurrentFrame();
  const x = -((frame * 3.8) % TICKER_PX);
  return (
    <div style={{
      position:"absolute", bottom:0, left:0, right:0, height:42,
      background:"rgba(4,10,32,0.88)",
      borderTop:`1px solid rgba(0,255,255,0.18)`,
      overflow:"hidden", zIndex:200,
    }}>
      <div style={{
        position:"absolute", top:0, left:0, bottom:0,
        display:"flex", alignItems:"center",
        transform:`translateX(${x}px)`,
        whiteSpace:"nowrap",
        fontSize:20, fontFamily:F, letterSpacing:"0.06em",
      }}>
        {[0,1,2].map(k => (
          <span key={k} style={{ color:"rgba(255,255,255,0.72)", paddingRight:0 }}>{TICKER}</span>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SHARED — Logo (pixel-perfect, aspect-ratio preserved)
// ═══════════════════════════════════════════════════════════════════════
const Logo: React.FC<{
  /** Rendered width in px. Height is auto → aspect ratio always intact. */
  width?: number;
  entryDelay?: number;
  shimmerPeriod?: number;
  glow?: boolean;
}> = ({ width = 400, entryDelay = 0, shimmerPeriod = 90, glow = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = Math.max(0, frame - entryDelay);

  // Bouncy entrance
  const sp = spring({ frame:lf, fps, config:{ damping:11, stiffness:185 }, durationInFrames:28 });
  const sc = interpolate(sp, [0,1], [0,1]);
  const op = interpolate(lf, [0,10], [0,1], { extrapolateRight:"clamp" });

  // Gold shimmer strip — one-shot then repeats every period
  const cycle = Math.max(0, lf - 10) % shimmerPeriod;
  const sx = interpolate(cycle, [0, shimmerPeriod*0.68], [-width*0.5, width*1.7], {
    extrapolateLeft:"clamp", extrapolateRight:"clamp",
  });

  // Pulsing green glow (0.3 → 0.55 intensity over ~2s cycle)
  const glowPulse = glow
    ? 0.3 + 0.25 * Math.sin((lf / 60) * Math.PI)
    : 0;
  const glowFilter = glow
    ? `drop-shadow(0 0 18px rgba(34,197,94,${glowPulse.toFixed(3)}))`
    : "none";

  return (
    // NO fixed height, NO overflow:hidden on outer → zero distortion
    <div style={{
      position:"relative", width, flexShrink:0,
      transform:`scale(${sc})`, opacity:op,
      filter: glowFilter,
    }}>
      {/* Ambient glow behind logo (doesn't touch pixels) */}
      <div style={{
        position:"absolute", inset:-40,
        background:"radial-gradient(circle,rgba(255,215,0,0.16) 0%,transparent 70%)",
        pointerEvents:"none",
      }}/>

      {/* The logo — width:100%, height:auto is the ONLY correct way */}
      <Img
        src={staticFile("Gemini_Generated_Image_un4bnaun4bnaun4b-removebg-preview.png")}
        style={{ width:"100%", height:"auto", display:"block" }}
      />

      {/* Gold shimmer — dual-axis feathered mask: all 4 edges fade softly, no hard clip */}
      <div style={{
        position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none",
        // Intersect a horizontal + vertical gradient → feathered rectangle on all 4 edges
        WebkitMaskImage: [
          "linear-gradient(to right,  transparent 0%, black 11%, black 89%, transparent 100%)",
          "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
        ].join(", "),
        WebkitMaskComposite: "source-in",
        maskImage: [
          "linear-gradient(to right,  transparent 0%, black 11%, black 89%, transparent 100%)",
          "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
        ].join(", "),
        maskComposite: "intersect",
      }}>
        <div style={{
          position:"absolute", top:"-12%", left:sx,
          width:width*0.42, height:"124%",
          background:"linear-gradient(90deg,transparent 0%,rgba(255,215,0,0.62) 50%,transparent 100%)",
          transform:"skewX(-13deg)", mixBlendMode:"screen",
        }}/>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SHARED — Kinetic character-by-character typography
// ═══════════════════════════════════════════════════════════════════════
const Char: React.FC<{ ch:string; delay:number }> = ({ ch, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = Math.max(0, frame - delay);
  const sp = spring({ frame:lf, fps, config:{ damping:13, stiffness:480 }, durationInFrames:10 });
  const op = interpolate(lf, [0,6], [0,1], { extrapolateRight:"clamp" });
  const y  = interpolate(sp, [0,1], [44, 0]);
  const rx = interpolate(sp, [0,1], [65, 0]);
  return (
    <span style={{
      display:"inline-block", opacity:op,
      transform:`perspective(460px) translateY(${y}px) rotateX(${rx}deg)`,
      transformOrigin:"center 88%",
    }}>
      {ch === " " ? "\u00A0" : ch}
    </span>
  );
};

const KineticText: React.FC<{
  text:string; fontSize?:number; color?:string;
  startDelay?:number; stagger?:number;
  gold?:boolean; weight?:number;
}> = ({ text, fontSize=78, color=P.white, startDelay=0, stagger=1.7, gold=false, weight=900 }) => (
  <div dir="rtl" style={{
    textAlign:"center", fontSize, fontWeight:weight, fontFamily:F, lineHeight:1.3,
    ...(gold ? G : { color }),
  }}>
    {Array.from(text).map((c,i) => (
      <Char key={i} ch={c} delay={startDelay + i*stagger}/>
    ))}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 1 — Ultra-Premium Branding Hook (from=0, dur=105)
// ═══════════════════════════════════════════════════════════════════════
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { opacity, scale } = useTx(105);

  const L1 = "מוכנים להוביל";
  const L2 = "בשוק ההון?";
  const l1n = Array.from(L1).length;          // 14
  const l2Start = 16 + l1n * 1.7 + 5;        // ~45
  const tagStart = l2Start + Array.from(L2).length * 1.7 + 8; // ~72

  const tagOp = interpolate(frame, [tagStart, tagStart+16], [0,1], { extrapolateRight:"clamp" });
  const tagY  = interpolate(frame, [tagStart, tagStart+18], [22, 0], {
    extrapolateRight:"clamp", easing:Easing.out(Easing.quad),
  });
  const barW  = interpolate(frame, [tagStart+2, tagStart+26], [0, 320], { extrapolateRight:"clamp" });

  return (
    <AbsoluteFill style={{
      justifyContent:"center", alignItems:"center",
      flexDirection:"column", gap:36,
      opacity, transform:`scale(${scale})`,
    }}>
      {/* Logo — 420px wide, height auto, zero distortion */}
      <Logo width={420} entryDelay={0} shimmerPeriod={90} glow/>

      {/* Kinetic two-line headline */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
        <KineticText text={L1} fontSize={82} startDelay={14} stagger={1.7}/>
        <KineticText text={L2} fontSize={82} gold startDelay={l2Start} stagger={1.7}/>
      </div>

      {/* Tagline */}
      <div style={{
        opacity:tagOp, transform:`translateY(${tagY}px)`,
        fontFamily:F, fontSize:30, fontWeight:400, color:P.dim,
        letterSpacing:"0.07em", direction:"rtl", textAlign:"center",
      }}>
        ניתוחים · קהילה · ערך · smartview_il
      </div>

      {/* Cyan accent rule */}
      <div style={{
        width:barW, height:2,
        background:`linear-gradient(90deg,transparent,${P.cyan},transparent)`,
        opacity:0.60,
      }}/>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Live Alert" Glassmorphism Notification (from=90, dur=140)
// ═══════════════════════════════════════════════════════════════════════

/** Simple fade-up helper (uses local frame) */
const FU: React.FC<{ delay:number; children:React.ReactNode; style?:React.CSSProperties }> = ({ delay, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = Math.max(0, frame - delay);
  const sp = spring({ frame:lf, fps, config:{ damping:200 }, durationInFrames:18 });
  const op = interpolate(lf, [0,10], [0,1], { extrapolateRight:"clamp" });
  const y  = interpolate(sp, [0,1], [26, 0]);
  return <div style={{ opacity:op, transform:`translateY(${y}px)`, ...style }}>{children}</div>;
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale } = useTx(140);

  // Card pops from below
  const cardSp = spring({ frame, fps, config:{ damping:14, stiffness:120 }, durationInFrames:36 });
  const cardY  = interpolate(cardSp, [0,1], [580, 0]);
  const cardSc = interpolate(cardSp, [0,1], [0.87, 1]);
  const cardOp = interpolate(frame, [0,14], [0,1], { extrapolateRight:"clamp" });

  // Breathing glow
  const glow = 30 + Math.sin((frame/30)*Math.PI*1.3)*10;

  // Badge bouncy pop
  const badgeSp = spring({ frame:Math.max(0,frame-5), fps, config:{ damping:9, stiffness:380 }, durationInFrames:12 });
  const badgeSc = interpolate(badgeSp,[0,1],[0,1]);

  // Live dot pulse
  const pulse = 1 + Math.sin((frame/30)*Math.PI*2)*0.28;

  return (
    <AbsoluteFill style={{
      justifyContent:"center", alignItems:"center",
      opacity, transform:`scale(${scale})`, padding:"0 38px",
    }}>

      {/* Eyebrow label */}
      <FU delay={8} style={{
        position:"absolute", top:128, fontFamily:F, fontSize:26, fontWeight:500,
        color:`rgba(0,255,255,0.52)`, letterSpacing:"0.20em", direction:"rtl",
      }}>
        ↓&nbsp;&nbsp;עדכונים בזמן אמת&nbsp;&nbsp;↓
      </FU>

      {/* ── Glassmorphism card ── */}
      <div style={{
        width:920,
        transform:`translateY(${cardY}px) scale(${cardSc})`,
        opacity:cardOp,
        borderRadius:32,
        background:"rgba(4,11,36,0.84)",
        backdropFilter:"blur(46px)",
        WebkitBackdropFilter:"blur(46px)",
        border:`1px solid rgba(0,255,255,0.22)`,
        boxShadow:[
          `0 0 ${glow}px rgba(0,255,255,0.13)`,
          `0 0 ${glow*2.2}px rgba(255,215,0,0.055)`,
          "0 34px 110px rgba(0,0,0,0.92)",
          "inset 0 1px 0 rgba(255,255,255,0.07)",
        ].join(","),
        overflow:"hidden",
      }}>

        {/* Header */}
        <div style={{
          background:"rgba(0,255,255,0.055)", padding:"22px 28px",
          display:"flex", alignItems:"center", gap:18, direction:"rtl",
          borderBottom:`1px solid rgba(0,255,255,0.13)`,
        }}>
          {/* Avatar */}
          <div style={{ position:"relative", flexShrink:0 }}>
            <div style={{
              width:62, height:62, borderRadius:16, overflow:"hidden",
              border:`1.5px solid rgba(0,255,255,0.42)`,
              boxShadow:`0 0 20px rgba(0,255,255,0.22)`,
              background:P.navy2,
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>
              <Img src={staticFile("Gemini_Generated_Image_un4bnaun4bnaun4b-removebg-preview.png")}
                   style={{ width:"100%", height:"auto", display:"block", objectFit:"contain" }}/>
            </div>
            {/* Notification count */}
            <div style={{
              position:"absolute", top:-9, left:-9,
              width:27, height:27, borderRadius:"50%",
              background:"#E53935", border:`2px solid ${P.navy}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:13, fontWeight:900, color:P.white, fontFamily:F,
              transform:`scale(${badgeSc})`,
              boxShadow:"0 2px 14px rgba(229,57,53,0.68)",
            }}>3</div>
          </div>

          <div style={{ flex:1 }}>
            <FU delay={10}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:28, fontWeight:900, fontFamily:F, ...G }}>smartview_il</span>
                <div style={{
                  width:10, height:10, borderRadius:"50%", background:P.green, flexShrink:0,
                  transform:`scale(${pulse})`,
                  boxShadow:`0 0 ${8*pulse}px ${P.green}`,
                }}/>
              </div>
            </FU>
            <FU delay={17}>
              <div style={{ fontSize:22, color:`rgba(0,255,255,0.62)`, fontFamily:F, marginTop:4 }}>
                ⚡ עדכון מהקהילה
              </div>
            </FU>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding:"26px 30px", display:"flex", flexDirection:"column", gap:18 }}>
          <FU delay={26}>
            <div dir="rtl" style={{ fontSize:38, fontWeight:900, fontFamily:F, color:P.white, lineHeight:1.38 }}>
              🔴 זיהוי מגמה חמה ב-SPY!
            </div>
          </FU>
          <FU delay={40}>
            <div dir="rtl" style={{ fontSize:30, fontWeight:500, fontFamily:F, color:"rgba(255,255,255,0.82)", lineHeight:1.58 }}>
              פריצה מעל רמת התנגדות מרכזית.{"\n"}ניתוח מלא זמין בקהילה עכשיו.
            </div>
          </FU>
          <FU delay={56}>
            <div dir="rtl" style={{ fontSize:28, fontWeight:700, fontFamily:F, ...G, letterSpacing:"0.02em" }}>
              כנסו לניתוח המלא ←
            </div>
          </FU>
        </div>

        {/* Footer */}
        <div style={{
          padding:"14px 30px", borderTop:"1px solid rgba(255,255,255,0.06)",
          display:"flex", justifyContent:"space-between", alignItems:"center", direction:"rtl",
        }}>
          <FU delay={68}>
            <span style={{ fontSize:20, color:"rgba(255,255,255,0.30)", fontFamily:F }}>עכשיו · 1,247 חברים</span>
          </FU>
          <FU delay={68}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{
                width:8, height:8, borderRadius:"50%", background:P.green,
                transform:`scale(${pulse})`, boxShadow:`0 0 ${6*pulse}px ${P.green}`,
              }}/>
              <span style={{ fontSize:18, color:P.green, fontFamily:F, fontWeight:700 }}>Live</span>
            </div>
          </FU>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 3 — Animated Candlestick Chart Analysis (from=215, dur=135)
// ═══════════════════════════════════════════════════════════════════════

const OHLC = [
  {o:142.0,h:145.8,l:141.2,c:145.0},{o:145.0,h:147.2,l:143.5,c:144.2},
  {o:144.2,h:149.5,l:143.8,c:148.5},{o:148.5,h:152.8,l:147.2,c:151.0},
  {o:151.0,h:153.5,l:148.8,c:149.5},{o:149.5,h:151.2,l:146.0,c:147.2},
  {o:147.2,h:150.5,l:146.8,c:149.8},{o:149.8,h:155.2,l:149.2,c:154.0},
  {o:154.0,h:158.5,l:153.2,c:156.5},{o:156.5,h:160.8,l:155.0,c:159.5},
  {o:159.5,h:162.5,l:157.2,c:158.5},{o:158.5,h:161.8,l:155.5,c:159.0},
  {o:159.0,h:165.5,l:158.2,c:164.5},{o:164.5,h:168.2,l:162.8,c:167.0},
  {o:167.0,h:171.5,l:165.5,c:170.2},{o:170.2,h:173.8,l:168.5,c:172.5},
  {o:172.5,h:175.5,l:170.0,c:173.2},{o:173.2,h:178.5,l:171.8,c:176.5},
  {o:176.5,h:181.2,l:175.2,c:178.8},{o:178.8,h:183.5,l:177.2,c:181.5},
  {o:181.5,h:185.8,l:179.8,c:183.2},{o:183.2,h:188.5,l:181.5,c:186.2},
] as const;

const MIN_P=138, MAX_P=192, CH=462, CPT=22, CBW=28, CST=38, CPL=14;
const p2y = (p:number) => CPT + (1-(p-MIN_P)/(MAX_P-MIN_P))*(CH-CPT*2);
const cX  = (i:number) => CPL + i*CST;

// MA(5) path
const _cl = OHLC.map(c => c.c);
const MA_PTS = Array.from({ length:OHLC.length-4 }, (_,k) => {
  const i = k+4;
  return { x: cX(i)+CBW/2, y: p2y(_cl.slice(i-4,i+1).reduce((a,b)=>a+b,0)/5) };
});
const MA_PATH = "M"+MA_PTS.map(p=>`${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L");
const MA_LEN = 1200;

// Fibonacci retracement (swing 140→186)
const FIBS = [
  { pct:"0%",    price:186.0, col:"rgba(255,88,88,0.72)" },
  { pct:"23.6%", price:175.1, col:"rgba(255,215,0,0.72)" },
  { pct:"50%",   price:163.0, col:"rgba(0,255,255,0.72)" },
  { pct:"61.8%", price:157.6, col:"rgba(0,255,136,0.72)" },
  { pct:"100%",  price:140.0, col:"rgba(255,88,88,0.72)" },
];
const SIGS = [6, 12, 18];

const ChartSVG: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cOp = interpolate(frame, [18,35], [0,1], { extrapolateRight:"clamp" });
  const maP  = interpolate(frame, [42,82], [0,1], {
    extrapolateLeft:"clamp", extrapolateRight:"clamp", easing:Easing.inOut(Easing.quad),
  });
  const fibP = (k:number) => interpolate(frame, [78+k*8, 78+k*8+12], [0,1], {
    extrapolateLeft:"clamp", extrapolateRight:"clamp",
  });
  const sigSc = (k:number) => interpolate(
    spring({ frame:Math.max(0,frame-(94+k*8)), fps, config:{ damping:9,stiffness:340 }, durationInFrames:12 }),
    [0,1],[0,1]
  );

  const W = CPL + 22*CST + 58;

  return (
    <svg width={W} height={CH} viewBox={`0 0 ${W} ${CH}`} style={{ overflow:"visible" }}>
      <defs>
        <linearGradient id="gU" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00E5A0" stopOpacity="0.94"/>
          <stop offset="100%" stopColor="#007A55" stopOpacity="0.94"/>
        </linearGradient>
        <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF5252" stopOpacity="0.94"/>
          <stop offset="100%" stopColor="#B71C1C" stopOpacity="0.94"/>
        </linearGradient>
      </defs>

      {/* Horizontal grid */}
      {[150,160,170,180].map(p => (
        <g key={p}>
          <line x1={0} y1={p2y(p)} x2={W-50} y2={p2y(p)}
                stroke="rgba(255,255,255,0.08)" strokeWidth={1} strokeDasharray="5 10"/>
          <text x={W-44} y={p2y(p)+5} fontSize={17} fill="rgba(255,255,255,0.30)" fontFamily={F}>{p}</text>
        </g>
      ))}

      {/* Fibonacci lines — each draws left→right */}
      {FIBS.map((f,k) => {
        const y=p2y(f.price), dp=fibP(k), off=900*(1-dp);
        return (
          <g key={f.pct} opacity={dp}>
            <line x1={0} y1={y} x2={900} y2={y}
                  stroke={f.col} strokeWidth={1.4}
                  strokeDasharray="900 900" strokeDashoffset={off}/>
            <text x={6} y={y-5} fontSize={15} fill={f.col} fontFamily={F} opacity={0.9}>{f.pct}</text>
          </g>
        );
      })}

      {/* Candlesticks */}
      <g opacity={cOp}>
        {OHLC.map((c,i) => {
          const up = c.c>=c.o;
          const bT=p2y(Math.max(c.o,c.c)), bB=p2y(Math.min(c.o,c.c));
          const bH=Math.max(bB-bT,2), x=cX(i), cx2=x+CBW/2;
          return (
            <g key={i}>
              <line x1={cx2} y1={p2y(c.h)} x2={cx2} y2={p2y(c.l)}
                    stroke={up?"#00E5A0":"#FF5252"} strokeWidth={1.5} opacity={0.8}/>
              <rect x={x} y={bT} width={CBW} height={bH} fill={up?"url(#gU)":"url(#gD)"} rx={3}/>
            </g>
          );
        })}
      </g>

      {/* MA(5) — draws itself via strokeDashoffset */}
      <path d={MA_PATH} fill="none"
            stroke={P.gold} strokeWidth={2.8}
            strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={`${MA_LEN} ${MA_LEN}`}
            strokeDashoffset={MA_LEN*(1-maP)} opacity={0.92}/>
      {maP>0.96 && (
        <text x={MA_PTS[MA_PTS.length-1].x+9} y={MA_PTS[MA_PTS.length-1].y+5}
              fontSize={17} fill={P.gold} fontFamily={F}
              opacity={interpolate(frame,[82,94],[0,1],{extrapolateRight:"clamp"})}>
          MA(5)
        </text>
      )}

      {/* Signal dots — pop in with pulsing ring */}
      {SIGS.map((si,k) => {
        const x=cX(si)+CBW/2, y=p2y(OHLC[si].h)-18, sc=sigSc(k);
        const ring=(frame+k*16)%40;
        const rr=interpolate(ring,[0,40],[10,27]);
        const ro=interpolate(ring,[0,28,40],[0.88,0.30,0]);
        return (
          <g key={k} transform={`translate(${x},${y})`} opacity={sc}>
            <circle r={rr} fill="none" stroke={P.green} strokeWidth={1.5} opacity={ro}/>
            <circle r={7} fill={P.green} opacity={0.96}/>
          </g>
        );
      })}
    </svg>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale } = useTx(135);

  const panelSp = spring({ frame, fps, config:{ damping:200 }, durationInFrames:26 });
  const panelY  = interpolate(panelSp,[0,1],[60,0]);

  const insightOp = interpolate(frame,[97,114],[0,1],{extrapolateRight:"clamp"});
  const insightY  = interpolate(
    spring({ frame:Math.max(0,frame-97), fps, config:{ damping:200 }, durationInFrames:20 }),
    [0,1],[24,0]
  );

  return (
    <AbsoluteFill style={{
      justifyContent:"center", alignItems:"center",
      flexDirection:"column", gap:26,
      opacity, transform:`scale(${scale})`, padding:"0 26px",
    }}>

      {/* Eyebrow */}
      <div style={{
        position:"absolute", top:124,
        fontFamily:F, fontSize:26, fontWeight:500,
        color:`rgba(0,255,255,0.50)`, letterSpacing:"0.20em",
        direction:"rtl",
        opacity:interpolate(frame,[10,26],[0,1],{extrapolateRight:"clamp"}),
      }}>↓&nbsp;&nbsp;ניתוח טכני מקצועי&nbsp;&nbsp;↓</div>

      {/* Chart glassmorphism panel */}
      <div style={{
        width:988, transform:`translateY(${panelY}px)`,
        background:"rgba(4,10,32,0.86)",
        backdropFilter:"blur(38px)", WebkitBackdropFilter:"blur(38px)",
        borderRadius:28,
        border:`1px solid rgba(0,255,255,0.16)`,
        boxShadow:[
          "0 0 60px rgba(0,255,255,0.055)",
          "0 30px 96px rgba(0,0,0,0.90)",
          "inset 0 1px 0 rgba(255,255,255,0.06)",
        ].join(","),
        padding:"24px 22px 18px",
      }}>
        {/* Chart header */}
        <div style={{
          display:"flex", justifyContent:"space-between",
          alignItems:"center", marginBottom:18, direction:"rtl",
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <span style={{ fontSize:26, fontWeight:900, fontFamily:F, color:P.white }}>S&P 500 · SPY</span>
            <span style={{
              background:"rgba(0,229,160,0.12)",
              border:"1px solid rgba(0,229,160,0.38)",
              borderRadius:8, padding:"4px 14px",
              fontSize:19, fontFamily:F, color:"#00E5A0", fontWeight:700,
            }}>+2.84% ▲</span>
          </div>
          <div style={{ display:"flex", gap:18, fontSize:18, fontFamily:F }}>
            {["1D","1W","1M"].map(t=>(
              <span key={t} style={{ color:t==="1D"?P.gold:"rgba(255,255,255,0.35)", fontWeight:t==="1D"?700:400 }}>{t}</span>
            ))}
          </div>
        </div>
        <ChartSVG/>
      </div>

      {/* Analysis badge */}
      <div style={{
        opacity:insightOp, transform:`translateY(${insightY}px)`,
        background:"rgba(0,255,136,0.09)",
        border:"1px solid rgba(0,255,136,0.30)",
        borderRadius:16, padding:"16px 32px",
        fontFamily:F, fontSize:28, fontWeight:700,
        color:P.green, direction:"rtl", textAlign:"center",
      }}>
        ✅ 3 נקודות מסחר זוהו — ניתוח מלא בקהילה
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SCENE 4 — Telegram Community Mockup + Gold CTA (from=335, dur=115)
// ═══════════════════════════════════════════════════════════════════════
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, scale } = useTx(130, 12);

  // Channel panel slides up
  const panelSp = spring({ frame, fps, config:{ damping:200 }, durationInFrames:26 });
  const panelY  = interpolate(panelSp,[0,1],[55,0]);

  // Pulsing live dot
  const liveP = 1 + Math.sin((frame/30)*Math.PI*2)*0.26;

  // Message bubbles slide in from right with stagger
  const bubbleAnim = (delay:number) => {
    const lf = Math.max(0, frame-delay);
    const sp2 = spring({ frame:lf, fps, config:{ damping:200 }, durationInFrames:18 });
    return {
      op: interpolate(lf,[0,10],[0,1],{extrapolateRight:"clamp"}),
      x:  interpolate(sp2,[0,1],[60,0]),
    };
  };

  // CTA section
  const ctaLF = Math.max(0, frame-72);
  const ctaSp = spring({ frame:ctaLF, fps, config:{ damping:200 }, durationInFrames:22 });
  const ctaOp = interpolate(ctaLF,[0,12],[0,1],{extrapolateRight:"clamp"});
  const ctaY  = interpolate(ctaSp,[0,1],[42,0]);

  // Arrow bounce
  const arrowY = Math.sin((frame/30)*Math.PI*2.4)*18;

  // CTA badge
  const badgeSp = spring({ frame:Math.max(0,frame-82), fps, config:{ damping:9,stiffness:270 }, durationInFrames:22 });
  const badgeSc = interpolate(badgeSp,[0,1],[0,1]);
  const badgePulse = 1 + Math.sin((frame/30)*Math.PI*1.9)*0.024;
  const shimX = interpolate((frame-82)%82,[0,62],[-200,920],{
    extrapolateLeft:"clamp", extrapolateRight:"clamp",
  });

  const MESSAGES = [
    { text:"📊 ניתוח טכני חדש – כניסה לנאסד״ק",       delay:18 },
    { text:"🎯 זיהוי מגמה: S&P 500 +2.4% מהבוקר",     delay:32, hi:true },
    { text:"📈 סיכום שבועי – ניתוח ותגובות קהילה",      delay:46 },
  ];

  return (
    <AbsoluteFill style={{
      justifyContent:"center", alignItems:"center",
      flexDirection:"column", gap:24,
      opacity, transform:`scale(${scale})`, padding:"0 36px",
    }}>

      {/* ── Community panel ── */}
      <div style={{
        width:936,
        transform:`translateY(${panelY}px)`,
        background:"rgba(4,11,34,0.86)",
        backdropFilter:"blur(42px)", WebkitBackdropFilter:"blur(42px)",
        borderRadius:30,
        border:`1px solid rgba(0,255,255,0.20)`,
        boxShadow:[
          "0 0 50px rgba(255,215,0,0.08)",
          "0 0 100px rgba(0,255,255,0.06)",
          "0 32px 100px rgba(0,0,0,0.92)",
          "inset 0 1px 0 rgba(255,255,255,0.07)",
        ].join(","),
        overflow:"hidden",
      }}>

        {/* Channel header */}
        <div style={{
          background:"rgba(0,255,255,0.05)",
          padding:"22px 28px",
          display:"flex", alignItems:"center", gap:18, direction:"rtl",
          borderBottom:`1px solid rgba(0,255,255,0.12)`,
        }}>
          {/* Logo avatar */}
          <div style={{
            width:64, height:64, borderRadius:17, overflow:"hidden",
            border:`1.5px solid rgba(0,255,255,0.38)`,
            boxShadow:`0 0 22px rgba(0,255,255,0.20)`,
            background:P.navy2, flexShrink:0,
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <Img src={staticFile("Gemini_Generated_Image_un4bnaun4bnaun4b-removebg-preview.png")}
                 style={{ width:"100%", height:"auto", display:"block", objectFit:"contain" }}/>
          </div>

          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
              <span style={{ fontSize:28, fontWeight:900, fontFamily:F, ...G }}>smartview_il</span>
              <div style={{
                width:10, height:10, borderRadius:"50%", background:P.green, flexShrink:0,
                transform:`scale(${liveP})`,
                boxShadow:`0 0 ${8*liveP}px ${P.green}`,
              }}/>
            </div>
            <div style={{ fontSize:20, color:`rgba(0,255,255,0.60)`, fontFamily:F }}>
              1,247 חברים · 89 אונליין
            </div>
          </div>

          {/* Member count chip */}
          <div style={{
            padding:"8px 18px",
            background:"rgba(255,215,0,0.11)",
            border:`1px solid rgba(255,215,0,0.32)`,
            borderRadius:28, fontSize:20, fontWeight:700,
            fontFamily:F, color:P.gold,
          }}>
            +1,247
          </div>
        </div>

        {/* Messages */}
        <div style={{ padding:"20px 28px", display:"flex", flexDirection:"column", gap:14 }}>
          {MESSAGES.map((m,k)=>{
            const {op,x} = bubbleAnim(m.delay);
            return (
              <div key={k} style={{
                background: m.hi ? "rgba(0,255,255,0.09)" : "rgba(255,255,255,0.05)",
                border:`1px solid ${m.hi?"rgba(0,255,255,0.28)":"rgba(255,255,255,0.08)"}`,
                borderRadius:14, padding:"13px 18px",
                fontSize:25, color:P.white, direction:"rtl",
                textAlign:"right", fontFamily:F,
                opacity:op, transform:`translateX(${x}px)`,
              }}>
                {m.text}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CTA section ── */}
      <div style={{
        opacity:ctaOp, transform:`translateY(${ctaY}px)`,
        display:"flex", flexDirection:"column", alignItems:"center", gap:20,
      }}>
        <div dir="rtl" style={{
          fontSize:54, fontWeight:900, fontFamily:F, textAlign:"center",
          color:P.white, textShadow:"0 4px 24px rgba(0,255,255,0.16)",
        }}>
          הצטרפו עכשיו.{" "}
          <span style={G}>הלינק בביו.</span>
        </div>

        {/* Bouncing arrow */}
        <div style={{
          fontSize:90, lineHeight:1,
          transform:`translateY(${arrowY}px)`,
          filter:`drop-shadow(0 4px 18px rgba(0,255,255,0.78))`,
        }}>👇</div>

        {/* CTA badge */}
        <div style={{
          position:"relative", overflow:"hidden",
          borderRadius:62, padding:"22px 76px",
          background:"linear-gradient(135deg,#0A50AE 0%,#072C62 100%)",
          fontSize:48, fontWeight:900, fontFamily:F,
          color:P.white, direction:"rtl", textAlign:"center",
          letterSpacing:"-0.3px",
          transform:`scale(${badgeSc*badgePulse})`,
          boxShadow:[
            "0 0 44px rgba(0,255,255,0.20)",
            "0 12px 50px rgba(0,0,0,0.62)",
            "0 0 0 1.5px rgba(0,255,255,0.30)",
          ].join(","),
        }}>
          {/* Shimmer sweep */}
          <div style={{
            position:"absolute", top:0, left:shimX,
            width:136, height:"100%",
            background:"linear-gradient(90deg,transparent,rgba(255,215,0,0.32),transparent)",
            transform:"skewX(-13deg)", pointerEvents:"none",
          }}/>
          הצטרפו לקהילה ←
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  ROOT COMPOSITION
// ═══════════════════════════════════════════════════════════════════════
export const SmartViewPromo: React.FC = () => {
  const { fps } = useVideoConfig();
  //
  //  Scene timing  (15f zoom-crossfade at every cut)
  //  S1 Hook:      from=0,   dur=105  →  end=105
  //  S2 Alert:     from=90,  dur=140  →  end=230  (15f overlap)
  //  S3 Chart:     from=215, dur=135  →  end=350  (15f overlap)
  //  S4 Community: from=335, dur=130  →  end=465  (15f overlap) [+15f]
  //  Total: 465 frames = 15.5 s
  //
  return (
    <AbsoluteFill>
      {/* Always-on layers */}
      <Background/>
      <TickerTape/>

      {/* Scenes */}
      <Sequence from={0}   durationInFrames={105} premountFor={0}>
        <Scene1/>
      </Sequence>
      <Sequence from={90}  durationInFrames={140} premountFor={fps}>
        <Scene2/>
      </Sequence>
      <Sequence from={215} durationInFrames={135} premountFor={fps}>
        <Scene3/>
      </Sequence>
      <Sequence from={335} durationInFrames={130} premountFor={fps}>
        <Scene4/>
      </Sequence>
    </AbsoluteFill>
  );
};
