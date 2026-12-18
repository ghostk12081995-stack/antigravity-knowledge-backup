---
name: remotion
description: Master programmatic video creation with Remotion (React-based video framework). Use when creating, editing, animating, or rendering videos using React, TypeScript, HTML/CSS, Canvas, WebGL, SVG, audio visualizers, dynamic captions, and Remotion CLI/Lambda/Player.
---

# Remotion Master Skill: Programmatic Video Creation in React

Remotion allows developers to write real MP4/WebM videos and still graphics using React, TypeScript, CSS, Canvas, and SVG. Every frame is rendered deterministically by a headless browser running React components.

---

## 1. Core Architecture & Mental Model

### The Frame-Driven Paradigm
Traditional video editors (Premiere, After Effects, CapCut) operate on absolute timecodes (`00:01:23:15`). Remotion operates on **discrete frame numbers** ($0, 1, 2, \dots$):

$$\text{Time in seconds} = \frac{\text{frame}}{\text{fps}}$$
$$\text{Frame number} = \lfloor \text{time in seconds} \times \text{fps} \rfloor$$

- **Framerate (`fps`)**: Usually 30 or 60.
- **Duration (`durationInFrames`)**: Total length of the composition in frames ($30\text{ fps} \times 10\text{s} = 300\text{ frames}$).
- **Width & Height**: Canvas dimensions (e.g. $1920 \times 1080$ for Landscape 16:9, $1080 \times 1920$ for Vertical 9:16).

---

## 2. The Golden Rules of Remotion (Determinism)

Remotion achieves massive rendering speed by distributing frame renders across multiple CPU threads or cloud workers (Remotion Lambda). Frames may render **in parallel or completely out of order**.

### ❌ Strict Prohibitions
1. **NO CSS Animations or Transitions**: Never use `@keyframes`, CSS `transition`, or CSS `animation`. They run on browser wall-clock time and will flicker or render blank frames.
2. **NO JavaScript Timers**: Never use `setTimeout`, `setInterval`, or `requestAnimationFrame`.
3. **NO `Math.random()`**: `Math.random()` generates different values on different worker threads, causing severe frame-to-frame jitter. Use `random(seed)` instead.
4. **NO `Date.now()` or Wall Clocks**: Time must always be derived from `useCurrentFrame()`.

###  The Golden Formula
All motion and visual state must be a **pure, deterministic function** of `useCurrentFrame()`:
$$\text{Visual State} = f(\text{frame})$$

---

## 3. Project Structure & Entry Points

Standard structure of a Remotion project:
```text
my-video/
├── public/                 # Static assets (images, music, srt, fonts)
│   ├── background.png
│   └── audio.mp3
├── src/
│   ├── Root.tsx            # Composition registration & metadata
│   ├── index.ts            # Entry point calling registerRoot()
│   ├── compositions/       # Individual video components
│   │   └── MainVideo.tsx
│   └── components/         # Reusable animation components
├── package.json
└── remotion.config.ts      # Build & render settings (concurrency, codecs, chromium flags)
```

### Entry Point (`src/index.ts`)
```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

### Root Registry (`src/Root.tsx`)
```tsx
import { Composition, Folder } from "remotion";
import { MainVideo } from "./compositions/MainVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={300} // 10 seconds @ 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Programmatic Video with Remotion",
          themeColor: "#6366f1",
        }}
      />
    </>
  );
};
```

---

## 4. Essential Primitives & Components

### 1. `<AbsoluteFill>`
A pre-styled `<div>` that fills 100% of the canvas with absolute positioning and flex-column layout. Ideal for stacking background, visual layers, and text overlays:
```tsx
import { AbsoluteFill } from "remotion";

export const BackgroundLayer = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", justifyContent: "center", alignItems: "center" }}>
      <h1 style={{ color: "#ffffff", fontSize: 80 }}>Hello Remotion</h1>
    </AbsoluteFill>
  );
};
```

### 2. `<Sequence>` (Time-Shifting & Layering)
Delays or limits the visibility of components on the timeline:
- **`from`**: Frame index where the sequence starts.
- **`durationInFrames`**: Length in frames that the sequence is active.
- **Relative Frame**: Inside a `<Sequence from={60}>`, calling `useCurrentFrame()` returns `0` at frame 60!
```tsx
import { AbsoluteFill, Sequence } from "remotion";

export const VideoTimeline = () => {
  return (
    <AbsoluteFill>
      {/* Plays from frame 0 to 90 */}
      <Sequence durationInFrames={90}>
        <IntroScene />
      </Sequence>

      {/* Starts at frame 90, plays for 120 frames */}
      <Sequence from={90} durationInFrames={120}>
        <BodyScene />
      </Sequence>
    </AbsoluteFill>
  );
};
```

### 3. `<Series>` & `<Series.Sequence>`
For sequentially arranging scenes one after another without manually calculating the cumulative `from` frames:
```tsx
import { Series } from "remotion";

export const MultiSceneVideo = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={60}>
        <SceneOne />
      </Series.Sequence>
      {/* offset={-15} creates a 15-frame cross-overlap */}
      <Series.Sequence durationInFrames={90} offset={-15}>
        <SceneTwo />
      </Series.Sequence>
      <Series.Sequence durationInFrames={60}>
        <OutroScene />
      </Series.Sequence>
    </Series>
  );
};
```

### 4. Media Elements (`<Audio>`, `<Video>`, `<OffthreadVideo>`, `staticFile`)
- Assets in `/public` **must** be loaded via `staticFile("filename.ext")`.
- Use `<OffthreadVideo>` when rendering headless on server/CLI to bypass browser video decoding bottlenecks and prevent dropped frames.
```tsx
import { Audio, staticFile } from "remotion";
import { OffthreadVideo } from "remotion";

export const MediaScene = () => {
  return (
    <>
      <OffthreadVideo src={staticFile("b-roll.mp4")} />
      <Audio src={staticFile("soundtrack.mp3")} volume={0.8} />
    </>
  );
};
```

---

## 5. Animation Mastery: Interpolation & Springs

### 1. `interpolate()`: Linear & Eased Keyframing
Maps an input frame range to an output value range. Always specify clamp options to prevent overshoot:
```tsx
import { interpolate, useCurrentFrame, Easing } from "remotion";

const frame = useCurrentFrame();

// Fade-in from frame 0 to 20
const opacity = interpolate(frame, [0, 20], [0, 1], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});

// Smooth slide-up with cubic easing
const translateY = interpolate(frame, [0, 30], [100, 0], {
  easing: Easing.bezier(0.25, 0.1, 0.25, 1.0),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
```

### 2. `spring()`: Organic Physics-Based Motion
Simulates mass, tension, and damping for natural, snappy animations (Apple/Nike style):
```tsx
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

const frame = useCurrentFrame();
const { fps } = useVideoConfig();

const entrance = spring({
  frame,
  fps,
  config: {
    damping: 12,    // Lower = bouncier, Higher = stiffer (default 10)
    mass: 0.5,      // Lower = faster acceleration (default 1)
    stiffness: 100, // Higher = snappier snap (default 100)
  },
});

// Scale from 0.3 to 1.0 with a gentle bounce
const scale = interpolate(entrance, [0, 1], [0.3, 1.0]);
```

### 3. Deterministic Randomness (`random()`)
```tsx
import { random } from "remotion";

// Generates a float between 0 and 1, consistent across all render instances
const particleX = random(`particle-x-${index}`) * 1920;
const particleY = random(`particle-y-${index}`) * 1080;
```

---

## 6. Transitions with `@remotion/transitions`

Install: `npm i @remotion/transitions`

`<TransitionSeries>` automatically coordinates cross-fades, slides, wipes, and flips between scenes:
```tsx
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";

export const VideoWithTransitions = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={90}>
        <SceneA />
      </TransitionSeries.Sequence>

      {/* Slide transition over 20 frames */}
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 20 })}
      />

      <TransitionSeries.Sequence durationInFrames={90}>
        <SceneB />
      </TransitionSeries.Sequence>

      {/* Fade transition with spring physics */}
      <TransitionSeries.Transition
        presentation={fade()}
        timing={springTiming({ config: { damping: 15 } })}
      />

      <TransitionSeries.Sequence durationInFrames={90}>
        <SceneC />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
```

---

## 7. Asynchronous Assets & Dynamic Metadata

### Handling Async Data (`delayRender` & `continueRender`)
If a component fetches an API or loads custom web fonts:
```tsx
import { delayRender, continueRender, cancelRender } from "remotion";
import { useEffect, useState } from "react";

export const DynamicDataComponent = () => {
  const [data, setData] = useState(null);
  const [handle] = useState(() => delayRender("Fetch dynamic video data"));

  useEffect(() => {
    fetch("https://api.example.com/stats")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        continueRender(handle);
      })
      .catch((err) => {
        cancelRender(err);
      });
  }, [handle]);

  if (!data) return null;
  return <div>{data.metric}</div>;
};
```

### Dynamic Composition Metadata (`calculateMetadata`)
Instead of fetching inside individual components across dozens of render threads, use `calculateMetadata` on the `<Composition>`. Remotion calls it **once** before rendering begins:
```tsx
<Composition
  id="DynamicVideo"
  component={DynamicVideo}
  durationInFrames={1} // placeholder overridden by metadata
  fps={30}
  width={1920}
  height={1080}
  calculateMetadata={async ({ props }) => {
    const res = await fetch(`https://api.example.com/video-config/${props.videoId}`);
    const meta = await res.json();
    return {
      durationInFrames: meta.totalFrames,
      props: {
        ...props,
        serverData: meta,
      },
    };
  }}
/>
```

---

## 8. Audio Visualization & Dynamic Subtitles

### Audio Visualization with `@remotion/media-utils`
Install: `npm i @remotion/media-utils`
```tsx
import { Audio } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const audioSrc = staticFile("beat.mp3");

export const AudioSpectrum = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioData = useAudioData(audioSrc);

  if (!audioData) return null;

  const frequencyFrequencies = visualizeAudio({
    fps,
    frame,
    audioData,
    numberOfSamples: 32, // Must be power of 2: 16, 32, 64, 128
  });

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 300 }}>
      <Audio src={audioSrc} />
      {frequencyFrequencies.map((value, i) => (
        <div
          key={i}
          style={{
            width: 12,
            height: `${value * 100}%`,
            backgroundColor: "#38bdf8",
            borderRadius: 6,
          }}
        />
      ))}
    </div>
  );
};
```

### Captions & Subtitles with `@remotion/captions`
Install: `npm i @remotion/captions`
- Parse `.srt` or `.vtt` strings into `Caption[]`.
- Chunk words into dynamic captions (TikTok / Reels style):
```tsx
import { parseSrt, createTikTokStyleCaptions } from "@remotion/captions";

const captions = parseSrt(rawSrtContent);
const { pages } = createTikTokStyleCaptions({
  captions,
  combineTokensIntoPages: {
    maxDurationMs: 1800,
    maxWordsPerLine: 4,
  },
});
```

---

## 9. Interactive Web Player (`@remotion/player`)

Embed compositions in web apps (React, Next.js, Vite):
```bash
npm i @remotion/player
```
```tsx
import { Player } from "@remotion/player";
import { MainVideo } from "./compositions/MainVideo";

export const VideoPreview = () => {
  return (
    <Player
      component={MainVideo}
      inputProps={{ title: "Interactive Title", themeColor: "#ec4899" }}
      durationInFrames={300}
      fps={30}
      compositionWidth={1920}
      compositionHeight={1080}
      style={{ width: "100%", maxWidth: 800, aspectRatio: "16 / 9" }}
      controls
      autoPlay
      loop
    />
  );
};
```

---

## 10. CLI Commands & Production Workflows

### 1. Scaffold a New Project
```bash
# Recommended starter templates: hello-world, blank, tiktok, next
npx create-video@latest my-video
```

### 2. Preview in Remotion Studio
```bash
# Opens interactive browser timeline with scrubbing, prop editor, and live reload
npx remotion studio
# or with custom port & custom props:
npx remotion studio --port=3001 --props=./custom-props.json
```

### 3. Render Video (CLI)
```bash
# Render to MP4
npx remotion render MainVideo out/video.mp4

# Render with custom dynamic props
npx remotion render MainVideo out/video.mp4 --props='{"title":"Dynamic Export"}'

# Fast preview draft (render every 2nd frame)
npx remotion render MainVideo out/draft.mp4 --every-nth-frame=2

# High-quality production flags
npx remotion render MainVideo out/final.mp4 \
  --codec=h264 \
  --crf=18 \
  --concurrency=100% \
  --gl=angle
```

### 4. Render Still Image
```bash
# Render thumbnail at frame 45
npx remotion still MainVideo out/thumbnail.png --frame=45
```

---

## 11. Production Recipes & Patterns

### Recipe A: Snappy Kinetic Typography Reveal
```tsx
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const KineticTitle: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = text.split(" ");

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 16 }}>
      {words.map((word, i) => {
        // Stagger each word by 4 frames
        const delay = i * 4;
        const progress = spring({
          frame: frame - delay,
          fps,
          config: { damping: 12, mass: 0.6, stiffness: 120 },
        });

        const translateY = interpolate(progress, [0, 1], [60, 0]);
        const opacity = interpolate(progress, [0, 1], [0, 1]);

        return (
          <span
            key={i}
            style={{
              fontSize: 64,
              fontWeight: 800,
              fontFamily: "system-ui, sans-serif",
              color: "#ffffff",
              display: "inline-block",
              transform: `translateY(${translateY}px)`,
              opacity,
            }}
          >
            {word}
          </span>
        );
      })}
    </AbsoluteFill>
  );
};
```

### Recipe B: Smooth Progress Bar (Stories / TikTok)
```tsx
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const VideoProgressBar = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPercent = (frame / durationInFrames) * 100;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 16, left: 16, right: 16, height: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3 }}>
        <div
          style={{
            width: `${progressPercent}%`,
            height: "100%",
            backgroundColor: "#ffffff",
            borderRadius: 3,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
```

---

## 12. Troubleshooting & Debugging Checklist

| Symptom | Probable Cause | Fix |
| :--- | :--- | :--- |
| **Animation freezes or jumps during render** | CSS animations (`@keyframes`) or `transition` used | Convert to `useCurrentFrame()` + `interpolate()` or `spring()`. |
| **Visual flickering / noise across frames** | `Math.random()` or unseeded random logic | Replace with Remotion's `random(seed)`. |
| **Render hangs with `Timeout waiting for continueRender`** | A `delayRender()` handle was never released | Ensure `continueRender(handle)` is called in both success and catch blocks. |
| **Heavy video files cause out-of-memory or frame drops** | `<Video>` tag struggling with browser seeking | Switch to `<OffthreadVideo>` or increase `--concurrency` buffer. |
| **Missing custom fonts in exported video** | Font loaded asynchronously without `delayRender` | Use `@remotion/google-fonts` or wrap font loading in `delayRender()`. |
