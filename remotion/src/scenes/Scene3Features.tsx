import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence } from "remotion";

const features = [
  { emoji: "👆", text: "הלקוח רק לוחץ — בלי הקלדה" },
  { emoji: "🎯", text: "זיהוי נטישה חכם בזמן אמת" },
  { emoji: "📱", text: "מעביר ישירות ל-WhatsApp" },
  { emoji: "🤖", text: "אווטאר אנושי לכל תחום" },
];

const FeatureRow = ({ emoji, text, index }: { emoji: string; text: string; index: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const slideX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 120 } }),
    [0, 1],
    [200, 0]
  );
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // Subtle float
  const floatY = interpolate(frame, [20, 60, 100], [0, -4, 0]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 30,
        opacity,
        transform: `translateX(${slideX}px) translateY(${floatY}px)`,
        direction: "rtl",
        padding: "24px 40px",
        borderRadius: 20,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(124, 58, 237, 0.15)",
        marginBottom: 16,
      }}
    >
      <div style={{ fontSize: 52 }}>{emoji}</div>
      <div
        style={{
          fontSize: 38,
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

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, config: { damping: 20 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      {/* Title */}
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

      {/* Feature rows staggered */}
      <div style={{ width: "100%", maxWidth: 900 }}>
        {features.map((f, i) => (
          <Sequence key={i} from={15 + i * 18} durationInFrames={130 - 15 - i * 18}>
            <FeatureRow emoji={f.emoji} text={f.text} index={i} />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
