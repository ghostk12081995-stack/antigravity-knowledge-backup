import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface HelloWorldProps {
  titleText: string;
  subtitleText: string;
  accentColor: string;
}

export const HelloWorld: React.FC<HelloWorldProps> = ({
  titleText = "Welcome to Remotion",
  subtitleText = "Create videos programmatically in React",
  accentColor = "#3b82f6",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring animation for container scale
  const entrance = spring({
    frame,
    fps,
    config: {
      damping: 12,
      mass: 0.5,
      stiffness: 100,
    },
  });

  const scale = interpolate(entrance, [0, 1], [0.8, 1]);
  const opacity = interpolate(entrance, [0, 1], [0, 1]);

  // Title slide up
  const titleY = interpolate(entrance, [0, 1], [40, 0]);

  // Subtitle delayed spring
  const subtitleEntrance = spring({
    frame: frame - 12, // Delayed by 12 frames
    fps,
    config: { damping: 14, mass: 0.6 },
  });
  const subtitleOpacity = interpolate(subtitleEntrance, [0, 1], [0, 1]);
  const subtitleY = interpolate(subtitleEntrance, [0, 1], [20, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090d16",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        <h1
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "#ffffff",
            margin: 0,
            transform: `translateY(${titleY}px)`,
            letterSpacing: "-0.02em",
          }}
        >
          {titleText}
        </h1>
        <p
          style={{
            fontSize: 32,
            color: accentColor,
            fontWeight: 500,
            marginTop: 16,
            transform: `translateY(${subtitleY}px)`,
            opacity: subtitleOpacity,
          }}
        >
          {subtitleText}
        </p>
      </div>
    </AbsoluteFill>
  );
};
