import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export const Scene2Problem = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const DURATION = 110;

  // Exit fade
  const exitOpacity = interpolate(frame, [DURATION - 25, DURATION], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Counter animation for 90%
  const counter = Math.min(90, Math.round(interpolate(frame, [5, 45], [0, 90], { extrapolateRight: "clamp" })));

  // Big stat
  const statScale = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });
  const statOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // Text lines
  const line1Opacity = interpolate(frame, [35, 50], [0, 1], { extrapolateRight: "clamp" });
  const line1Y = interpolate(spring({ frame: frame - 35, fps, config: { damping: 20 } }), [0, 1], [40, 0]);
  
  const line2Opacity = interpolate(frame, [55, 70], [0, 1], { extrapolateRight: "clamp" });
  const line2Y = interpolate(spring({ frame: frame - 55, fps, config: { damping: 20 } }), [0, 1], [40, 0]);

  // Red glow for drama
  const redGlow = interpolate(frame, [0, 30, 60], [0, 0.3, 0.15]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exitOpacity }}>
      {/* Red warning glow */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(239, 68, 68, ${redGlow}) 0%, transparent 60%)`,
          filter: "blur(60px)",
        }}
      />

      {/* Big percentage */}
      <div
        style={{
          transform: `scale(${statScale})`,
          opacity: statOpacity,
          fontSize: 220,
          fontWeight: 900,
          fontFamily: "sans-serif",
          background: "linear-gradient(135deg, #ef4444, #f97316)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          lineHeight: 1,
        }}
      >
        {counter}%
      </div>

      {/* Problem text */}
      <div
        style={{
          opacity: line1Opacity,
          transform: `translateY(${line1Y}px)`,
          fontSize: 62,
          fontWeight: 800,
          color: "white",
          textAlign: "center",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginTop: 20,
        }}
      >
        מהגולשים עוזבים בלי להשאיר פרטים
      </div>

      <div
        style={{
          opacity: line2Opacity,
          transform: `translateY(${line2Y}px)`,
          fontSize: 46,
          fontWeight: 600,
          color: "rgba(255,255,255,0.5)",
          textAlign: "center",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginTop: 16,
        }}
      >
        אתה יודע למה? עכשיו תדע.
      </div>
    </AbsoluteFill>
  );
};
