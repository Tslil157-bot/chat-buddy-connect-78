import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, staticFile, Img } from "remotion";

export const Scene5CTA = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 15, stiffness: 80 } });
  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  const ctaOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const ctaY = interpolate(spring({ frame: frame - 30, fps, config: { damping: 20 } }), [0, 1], [50, 0]);

  const subOpacity = interpolate(frame, [55, 75], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(spring({ frame: frame - 55, fps, config: { damping: 20 } }), [0, 1], [30, 0]);

  const badgeOpacity = interpolate(frame, [75, 90], [0, 1], { extrapolateRight: "clamp" });
  const badgeScale = spring({ frame: frame - 75, fps, config: { damping: 10, stiffness: 150 } });

  // Glow pulse
  const glowPulse = interpolate(frame, [0, 70, 140], [0.2, 0.6, 0.3]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(124, 58, 237, ${glowPulse}) 0%, transparent 60%)`,
          filter: "blur(60px)",
        }}
      />

      {/* Logo */}
      <div
        style={{
          transform: `scale(${logoScale})`,
          opacity: logoOpacity,
          marginBottom: 30,
        }}
      >
        <Img
          src={staticFile("images/nxtchat-logo.png")}
          style={{ width: 500, height: "auto" }}
        />
      </div>

      {/* CTA text */}
      <div
        style={{
          opacity: ctaOpacity,
          transform: `translateY(${ctaY}px)`,
          fontSize: 76,
          fontWeight: 900,
          color: "white",
          fontFamily: "sans-serif",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        התחל חינם ל-30 יום
      </div>

      {/* Sub text */}
      <div
        style={{
          opacity: subOpacity,
          transform: `translateY(${subY}px)`,
          fontSize: 42,
          color: "rgba(255,255,255,0.5)",
          fontFamily: "sans-serif",
          direction: "rtl",
          textAlign: "center",
          marginTop: 20,
        }}
      >
        ללא כרטיס אשראי • הפעלה תוך 2 דקות
      </div>

      {/* Badge */}
      <div
        style={{
          opacity: badgeOpacity,
          transform: `scale(${badgeScale})`,
          marginTop: 40,
          padding: "16px 48px",
          borderRadius: 100,
          background: "linear-gradient(135deg, #7c3aed, #a855f7)",
          fontSize: 28,
          fontWeight: 800,
          color: "white",
          fontFamily: "sans-serif",
          direction: "rtl",
        }}
      >
        🚀 הצטרף עכשיו
      </div>
    </AbsoluteFill>
  );
};
