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
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 110,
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
          fontSize: 38,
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
  const DURATION = 110;

  const exitOpacity = interpolate(frame, [DURATION - 25, DURATION], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exitOpacity }}>
      <div
        style={{
          opacity: titleOpacity,
          fontSize: 64,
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

      <div style={{ display: "flex", gap: 40, alignItems: "center", justifyContent: "center", width: "100%" }}>
        {stats.map((s, i) => {
          const startFrame = 10 + i * 15;

          return (
            <Sequence key={i} from={startFrame} durationInFrames={DURATION - startFrame} layout="none">
              <StatCard {...s} />
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
