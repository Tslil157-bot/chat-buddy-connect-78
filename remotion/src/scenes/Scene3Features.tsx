import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

const features = [
  { emoji: "👆", text: "הלקוח רק לוחץ — בלי הקלדה" },
  { emoji: "🎯", text: "זיהוי נטישה חכם בזמן אמת" },
  { emoji: "📱", text: "מעביר ישירות ל-WhatsApp" },
  { emoji: "🤖", text: "אווטאר אנושי לכל תחום" },
];

const FeatureRow = ({ emoji, text, delay }: { emoji: string; text: string; delay: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const adjustedFrame = Math.max(0, frame - delay);
  const slideX = interpolate(
    spring({ frame: adjustedFrame, fps, config: { damping: 18, stiffness: 120 } }),
    [0, 1],
    [200, 0]
  );
  const opacity = interpolate(adjustedFrame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 30,
        opacity,
        transform: `translateX(${slideX}px)`,
        direction: "rtl",
        padding: "20px 36px",
        borderRadius: 20,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(124, 58, 237, 0.15)",
        marginBottom: 14,
      }}
    >
      <div style={{ fontSize: 62 }}>{emoji}</div>
      <div
        style={{
          fontSize: 46,
          fontWeight: 700,
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Scene3Features = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const DURATION = 130;

  const exitOpacity = interpolate(frame, [DURATION - 25, DURATION], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, config: { damping: 20 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80, opacity: exitOpacity }}>
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          fontSize: 52,
          fontWeight: 900,
          color: "white",
          textAlign: "center",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginBottom: 50,
        }}
      >
        מה <span style={{ background: "linear-gradient(135deg, #7c3aed, #c026d3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>NXTCHAT</span> עושה?
      </div>

      <div style={{ width: "100%", maxWidth: 900 }}>
        {features.map((f, i) => (
          <FeatureRow key={i} emoji={f.emoji} text={f.text} delay={15 + i * 18} />
        ))}
      </div>
    </AbsoluteFill>
  );
};