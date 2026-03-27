import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

export const PersistentBackground = () => {
  const frame = useCurrentFrame();

  const gradientAngle = interpolate(frame, [0, 540], [135, 225]);
  const orb1X = interpolate(frame, [0, 540], [15, 85]);
  const orb1Y = interpolate(frame, [0, 270, 540], [20, 70, 30]);
  const orb2X = interpolate(frame, [0, 540], [80, 20]);
  const orb2Y = interpolate(frame, [0, 270, 540], [70, 25, 65]);

  return (
    <AbsoluteFill>
      {/* Deep dark gradient base */}
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `linear-gradient(${gradientAngle}deg, #0a0612 0%, #120a20 30%, #0d0818 60%, #080510 100%)`,
        }}
      />
      {/* Purple orb 1 */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%)",
          filter: "blur(80px)",
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
      {/* Pink orb 2 */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(192, 38, 211, 0.1) 0%, transparent 70%)",
          filter: "blur(60px)",
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
      {/* Subtle grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(124, 58, 237, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124, 58, 237, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />
    </AbsoluteFill>
  );
};
