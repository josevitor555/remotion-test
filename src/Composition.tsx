import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import React, { useMemo } from "react";

// ─── Constants & Theme ────────────────────────────────────────────────────────
const COLORS = {
  bg: "#0D0D0D",
  accent: "#FFD60A",
  text: "#FFFFFF",
  muted: "#A8A29E",
  dim: "#525252",
  green: "#22C55E",
};

// ─── Animation Helpers ────────────────────────────────────────────────────────
const useTyping = (text: string, startFrame: number, speed = 2) => {
  const frame = useCurrentFrame();
  const progress = Math.floor((frame - startFrame) / speed);
  return text.slice(0, Math.max(0, progress));
};

const Cursor = () => {
  const frame = useCurrentFrame();
  return (
    <span
      style={{
        display: "inline-block",
        width: 10,
        height: 22,
        backgroundColor: COLORS.accent,
        marginLeft: 4,
        verticalAlign: "middle",
        opacity: frame % 30 < 15 ? 1 : 0,
      }}
    />
  );
};

// ─── Components ───────────────────────────────────────────────────────────────
const TerminalWindow: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        width: 800,
        height: 500,
        backgroundColor: "#111111",
        borderRadius: 12,
        border: "1px solid #333",
        boxShadow: "0 30px 60px rgba(0,0,0,0.8)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          height: 38,
          background: "#1A1A1A",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FF5F56" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FFBD2E" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#27C93F" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            textAlign: "center",
            color: COLORS.dim,
            fontSize: 13,
            fontFamily: "Inter, sans-serif",
          }}
        >
          Terminal
        </div>
      </div>
      {/* Content Area */}
      <div
        style={{
          flex: 1,
          padding: 24,
          fontFamily: "'SF Mono', 'Fira Code', monospace",
          fontSize: 18,
          color: COLORS.text,
          lineHeight: 1.5,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ─── Main Animation ───────────────────────────────────────────────────────────
export const YellowFrogComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 1. Camera Motion (Continuous Zoom)
  const baseZoom = interpolate(frame, [0, durationInFrames], [0.9, 1.1], {
    easing: Easing.out(Easing.quad),
  });

  // 2. Initial State (Zoom-in + Blur)
  const initialZoom = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 100 },
  });
  
  const blur = interpolate(initialZoom, [0, 1], [10, 0]);
  const scale = interpolate(initialZoom, [0, 1], [0.85, 1]) * baseZoom;

  // 3. Typing Logic
  const cmdText = "npx yellowfrog create app";
  const typedCmd = useTyping(cmdText, 30, 2);
  const isTypingDone = frame > 30 + cmdText.length * 2;

  // 4. Output Lines Definition
  const outputStart = 100;
  const lines = useMemo(() => [
    { id: 1, text: "YELLOWFROG", type: "logo", delay: 0, h: 80 },
    { id: 2, text: "YellowFrog v1.0.0", type: "info", delay: 20, h: 28 },
    { id: 3, text: "Smart project generator for developers", type: "dim", delay: 25, h: 28 },
    { id: 4, text: "", type: "gap", delay: 30, h: 12 },
    { id: 5, text: "Selecting stack...", type: "status", delay: 40, h: 28 },
    { id: 6, text: "Backend: NestJS (TypeScript)", type: "bullet", delay: 45, h: 28 },
    { id: 7, text: "Frontend: Next.js (TypeScript)", type: "bullet", delay: 50, h: 28 },
    { id: 8, text: "", type: "gap", delay: 55, h: 12 },
    { id: 9, text: "Adding modules:", type: "status", delay: 65, h: 28 },
    { id: 10, text: "• Authentication (JWT)", type: "bullet", delay: 70, h: 28 },
    { id: 11, text: "• Prisma ORM", type: "bullet", delay: 75, h: 28 },
    { id: 12, text: "• Docker", type: "bullet", delay: 80, h: 28 },
    { id: 13, text: "", type: "gap", delay: 85, h: 12 },
    { id: 14, text: "Installing dependencies...", type: "status", delay: 100, h: 28 },
    { id: 15, text: "Configuring project...", type: "status", delay: 115, h: 28 },
    { id: 16, text: "", type: "gap", delay: 125, h: 12 },
    { id: 17, text: "Project ready.", type: "success", delay: 140, h: 40 },
    { id: 18, text: "Start small. Jump smart.", type: "tagline", delay: 150, h: 40 },
  ], []);

  // 5. Scroll Logic
  const visibleLines = lines.filter(l => frame >= outputStart + l.delay);
  const totalContentHeight = visibleLines.reduce((acc, curr) => acc + curr.h, 0) + 40; // +40 for command line
  const viewportHeight = 414; // Content area height
  
  const rawScroll = Math.max(0, totalContentHeight - viewportHeight);
  const scrollOffset = spring({
    frame,
    fps,
    from: 0,
    to: rawScroll,
    config: { damping: 20, stiffness: 60 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: `blur(${blur}px)`,
        transform: `scale(${scale})`,
      }}
    >
      {/* Cinematic Background Grid */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.05,
          backgroundImage: `linear-gradient(${COLORS.accent} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.accent} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }} 
      />
      
      {/* Background vignette */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.4) 100%)",
        }} 
      />

      <TerminalWindow>
        <div style={{ transform: `translateY(${-scrollOffset}px)` }}>
          <div style={{ marginBottom: 12, height: 28 }}>
            <span style={{ color: COLORS.accent }}>$</span> {typedCmd}
            {!isTypingDone && <Cursor />}
          </div>

          {lines.map((line) => {
            const lineFrame = outputStart + line.delay;
            if (frame < lineFrame) return null;

            const springVal = spring({
              frame: frame - lineFrame,
              fps,
              config: { damping: 15 },
            });

            const opacity = springVal;
            const translateY = interpolate(springVal, [0, 1], [10, 0]);

            const style: React.CSSProperties = {
              opacity,
              transform: `translateY(${translateY}px)`,
              height: line.h,
              display: "flex",
              alignItems: "center",
              marginBottom: 0,
            };

            if (line.type === "logo") {
              return (
                <div
                  key={line.id}
                  style={{
                    ...style,
                    fontSize: 42,
                    fontWeight: 900,
                    color: COLORS.accent,
                    letterSpacing: 4,
                    textShadow: `0 0 20px ${COLORS.accent}44`,
                  }}
                >
                  {line.text}
                </div>
              );
            }

            if (line.type === "success") {
               return (
                 <div key={line.id} style={{ ...style, color: COLORS.green, fontWeight: "bold", fontSize: 20 }}>
                   {line.text}
                 </div>
               );
            }

            if (line.type === "tagline") {
              return (
                <div key={line.id} style={{ ...style, color: COLORS.text, fontStyle: "italic", fontSize: 18, position: "relative" }}>
                  {line.text}
                  {frame > lineFrame + 10 && (
                    <div style={{
                      position: "absolute",
                      inset: -4,
                      background: COLORS.accent,
                      opacity: 0.1,
                      filter: "blur(20px)",
                      borderRadius: 8,
                      zIndex: -1,
                    }} />
                  )}
                </div>
              );
            }

            if (line.type === "bullet") {
              return (
                <div key={line.id} style={{ ...style, paddingLeft: 20, color: COLORS.muted }}>
                  {line.text}
                </div>
              );
            }

            if (line.type === "status") {
               return (
                 <div key={line.id} style={{ ...style, color: COLORS.text }}>
                   {line.text}
                   {line.text.includes("...") && frame % 30 < 20 && "."}
                 </div>
               );
            }

            return (
              <div key={line.id} style={{ ...style, color: line.type === "dim" ? COLORS.dim : COLORS.text }}>
                {line.text}
              </div>
            );
          })}
        </div>
      </TerminalWindow>
    </AbsoluteFill>
  );
};
