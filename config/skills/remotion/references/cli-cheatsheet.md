# Remotion CLI & Configuration Reference

## 1. Quick CLI Commands

```bash
# Start Studio Preview
npx remotion studio

# Specify custom port
npx remotion studio --port 3001

# Start studio with input props
npx remotion studio --props='{"title":"My Title","theme":"dark"}'
npx remotion studio --props=./props.json

# Render a composition to MP4
npx remotion render <CompositionId> out/video.mp4

# Render with input props
npx remotion render <CompositionId> out/video.mp4 --props=./props.json

# Render still image frame (e.g. frame 60)
npx remotion still <CompositionId> out/poster.png --frame=60

# Fast low-res / draft render (every 2nd frame)
npx remotion render <CompositionId> out/draft.mp4 --every-nth-frame=2

# Render a specific frame range (e.g. 0 to 120)
npx remotion render <CompositionId> out/clip.mp4 --frames=0-120
```

## 2. Production Codecs & Render Flags

```bash
# H.264 (Default, widely compatible)
npx remotion render <Id> out.mp4 --codec=h264 --crf=18

# ProRes (Lossless / High-fidelity for post-production in Premiere/DaVinci)
npx remotion render <Id> out.mov --codec=prores --prores-profile=hq

# WebM with VP8 / VP9 (Transparent alpha channel support)
npx remotion render <Id> out.webm --codec=vp9 --image-format=png

# Concurrency & GPU flags
npx remotion render <Id> out.mp4 --concurrency=100% --gl=angle
```

## 3. Package Ecosystem Overview

- `remotion`: Core runtime, hooks (`useCurrentFrame`, `useVideoConfig`, `interpolate`, `spring`, `random`).
- `@remotion/transitions`: Scene transitions (`<TransitionSeries>`, `slide`, `fade`, `wipe`, `flip`).
- `@remotion/player`: Embedded web player component for React, Next.js, and Vite.
- `@remotion/renderer`: Node.js server-side rendering API (`renderMedia`, `renderStill`, `bundle`).
- `@remotion/media-utils`: Audio visualization (`useAudioData`, `visualizeAudio`, `visualizeAudioWaveform`).
- `@remotion/captions`: SRT / VTT subtitle parsing, word timing synchronization, TikTok-style animated captions.
- `@remotion/google-fonts`: Deterministic loading of Google Web Fonts.
- `@remotion/three`: Three.js 3D canvas integration for Remotion.
- `@remotion/lottie`: Lottie animations rendered frame-accurately.
- `@remotion/gif`: Frame-synchronized GIF playback.
