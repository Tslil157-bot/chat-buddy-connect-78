import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence } from "remotion";

const stats = [
  { value: "3x", label: "יותר לידים", color: "#7c3aed" },
  { value: "24/7", label: "זמינות מלאה", color: "#06b6d4" },
  { value: "30s", label: "זמן תגובה", color: "#10b981" },
];

const StatCard = ({ value, label, color }: { value: string; label: string; color: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const floatY = interpolate(frame, [20, 55, 90], [0, -6, 0]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: 340,
        height: 260,
        borderRadius: 28,
        background: "rgba(255,255,255,0.04)",
        border: `2px solid ${color}33`,
        transform: `scale(${scale}) translateY(${floatY}px)`,
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 90,
          fontWeight: 900,
          fontFamily: "sans-serif",
          color,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 600,
          color: "rgba(255,255,255,0.7)",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginTop: 12,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Scene4Stats = () => {
  const frame = useCurrentFrame();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          opacity: titleOpacity,
          fontSize: 48,
          fontWeight: 900,
          color: "white",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginBottom: 60,
          textAlign: "center",
        }}
      >
        התוצאות מדברות
      </div>

      <div style={{ display: "flex", gap: 40 }}>
        {stats.map((s, i) => (
          <Sequence key={i} from={10 + i * 15} durationInFrames={110 - 10 - i * 15}>
            <StatCard {...s} />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
