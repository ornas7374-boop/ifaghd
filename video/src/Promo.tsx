import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const sub = interpolate(frame, [20, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#08090a", color: "#f7f8f8", justifyContent: "center", alignItems: "center", fontFamily: "Inter, system-ui, sans-serif" }}>
      <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -3, transform: `translateY(${(1 - enter) * 40}px)`, opacity: enter }}>Relay</div>
      <div style={{ marginTop: 24, fontSize: 44, color: "#8a8f98", opacity: sub }}>Orders. Automations. One calm dashboard.</div>
    </AbsoluteFill>
  );
};
