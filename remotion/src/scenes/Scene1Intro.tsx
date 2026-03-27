import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, staticFile, Img } from "remotion";

export const Scene1Intro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const DURATION = 130;

  // Exit fade
  const exitOpacity = interpolate(frame, [DURATION - 25, DURATION], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Logo animation
  const logoScale = spring({ frame, fps, config: { damping: 15, stiffness: 80, mass: 1.5 } });
  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  // Tagline
  const tagY = interpolate(spring({ frame: frame - 30, fps, config: { damping: 20 } }), [0, 1], [60, 0]);
  const tagOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });

  // Subtitle
  const subY = interpolate(spring({ frame: frame - 55, fps, config: { damping: 20 } }), [0, 1], [40, 0]);
  const subOpacity = interpolate(frame, [55, 75], [0, 1], { extrapolateRight: "clamp" });

  // Floating glow behind logo
  const glowPulse = interpolate(frame, [0, 60, 120], [0.3, 0.7, 0.3]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exitOpacity }}>
      {/* Glow behind logo */}
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(124, 58, 237, ${glowPulse}) 0%, transparent 70%)`,
          filter: "blur(50px)",
        }}
      />

      {/* Logo */}
      <div
        style={{
          transform: `scale(${logoScale * 1.2})`,
          opacity: logoOpacity,
          marginBottom: 20,
        }}
      >
        <Img
          src={staticFile("images/nxtchat-logo.png")}
          style={{ width: 600, height: "auto" }}
        />
      </div>

      {/* Tagline */}
      <div
        style={{
          transform: `translateY(${tagY}px)`,
          opacity: tagOpacity,
          fontSize: 56,
          fontWeight: 900,
          color: "white",
          textAlign: "center",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginTop: 10,
        }}
      >
        הצ׳אט בוט החכם שמגדיל מכירות
      </div>

      {/* Subtitle */}
      <div
        style={{
          transform: `translateY(${subY}px)`,
          opacity: subOpacity,
          fontSize: 32,
          color: "rgba(255,255,255,0.6)",
          textAlign: "center",
          fontFamily: "sans-serif",
          direction: "rtl",
          marginTop: 20,
        }}
      >
        ● עובד 24/7 בשבילך
      </div>
    </AbsoluteFill>
  );
};
