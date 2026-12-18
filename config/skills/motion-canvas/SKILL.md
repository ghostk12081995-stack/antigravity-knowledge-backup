---
name: motion-canvas
description: Master programmatic 2D animation and video creation with Motion Canvas (TypeScript + Canvas). Use when creating educational videos, code walkthroughs, mathematical/geometric animations, interactive presentations, or working with @motion-canvas/core, @motion-canvas/2d, generator-based flows, signals, reactive layouts, CodeBlock morphing, and LaTeX rendering.
---

# Motion Canvas Master Skill: Programmatic Video in TypeScript

Motion Canvas is an open-source animation framework and browser-based editor designed for producing high-quality educational videos, technical explainers, and interactive presentations with TypeScript and HTML5 Canvas.

---

## 1. Core Architecture & Mental Model

Motion Canvas unifies two powerful paradigms:
1. **Declarative Scene Graphs (JSX)**: Define canvas elements (`<Circle>`, `<Rect>`, `<Txt>`, `<Line>`, `<CodeBlock>`, `<Latex>`) and flexbox-style layouts hierarchically.
2. **Imperative Generator Flows (`yield*`)**: Control the flow of time and animation using JavaScript generator functions (`function* (view)`).

### Generator Flow Control
- **`yield`**: Advances the animation by exactly 1 frame.
- **`yield* tween(...)`**: Delegates execution to a tween or nested generator, waiting for it to finish before proceeding to the next line.
- Unlike traditional declarative animation where everything is timed by keyframes or timestamps, Motion Canvas code reads like a sequential script.

### Reactive Signals (`createSignal`)
Properties in Motion Canvas are **Signals** — reactive functions that can be read, written, or animated over time:
- Read: `radius()`
- Write: `radius(100)`
- Tween over time: `yield* radius(150, 1, easeInOutCubic)`
- Derived / Computed: `const diameter = createSignal(() => radius() * 2)`

### Component References (`createRef`)
Because JSX elements are rendered onto canvas, `createRef<T>()` provides a typed handle to manipulate nodes in the generator flow:
```tsx
const circleRef = createRef<Circle>();
view.add(<Circle ref={circleRef} size={100} fill="red" />);
yield* circleRef().scale(2, 0.5);
```

---

## 2. Project Setup & Scaffolding

### Initialize Project
```bash
npm init @motion-canvas@latest my-animation
cd my-animation
npm install
npm run serve
```
This opens the Motion Canvas visual editor at `http://localhost:9000/`.

### Project Entry Point (`src/project.ts`)
```typescript
import { makeProject } from '@motion-canvas/core';
import sceneA from './scenes/sceneA?scene';
import sceneB from './scenes/sceneB?scene';
import voiceover from './audio/voiceover.mp3';

export default makeProject({
  scenes: [sceneA, sceneB],
  audio: voiceover,
});
```

---

## 3. Creating Scenes (`makeScene2D`)

```tsx
import { makeScene2D, Circle, Rect, Txt } from '@motion-canvas/2d';
import { all, createRef, easeInOutCubic, waitFor } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const box = createRef<Rect>();
  const label = createRef<Txt>();

  view.add(
    <Rect
      ref={box}
      width={200}
      height={200}
      fill="#6366f1"
      radius={24}
    >
      <Txt
        ref={label}
        text="Motion Canvas"
        fill="#ffffff"
        fontSize={28}
        fontFamily="JetBrains Mono, monospace"
      />
    </Rect>
  );

  // Animate scale and rotation concurrently over 1 second
  yield* all(
    box().scale(1.5, 1, easeInOutCubic),
    box().rotation(180, 1, easeInOutCubic),
  );

  yield* waitFor(0.5);

  // Return to original state
  yield* all(
    box().scale(1, 0.8),
    box().rotation(360, 0.8),
  );
});
```

---

## 4. Flow Coordination: `all`, `sequence`, `chain`, `loop`

Import flow helpers from `@motion-canvas/core`:

| Helper | Purpose | Example |
| :--- | :--- | :--- |
| **`all(...tweens)`** | Runs all animations concurrently; resolves when the *longest* finishes. | `yield* all(node.x(100, 1), node.opacity(1, 0.5))` |
| **`any(...tweens)`** | Runs all concurrently; resolves as soon as the *first* finishes. | `yield* any(loopTask, timeoutTask)` |
| **`sequence(delay, ...tweens)`** | Starts each subsequent animation with a set delay offset. | `yield* sequence(0.2, item1.scale(1, 0.4), item2.scale(1, 0.4))` |
| **`chain(...tweens)`** | Runs animations strictly back-to-back in sequence. | `yield* chain(stepOne, stepTwo, stepThree)` |
| **`loop(count, factory)`** | Repeats an animation generator $n$ times. | `yield* loop(3, function* () { ... })` |
| **`waitFor(seconds)`** | Pauses the timeline for a given duration in seconds. | `yield* waitFor(1.5)` |
| **`waitUntil('name')`** | Pauses until a named marker is hit (crucial for Presentation Mode). | `yield* waitUntil('next_slide')` |

---

## 5. Scene Transitions (`slideTransition`, `zoomInTransition`)

Transitions must be yielded at the **very start** of a scene, immediately after adding initial nodes to `view`:

```tsx
import { makeScene2D, Txt } from '@motion-canvas/2d';
import { slideTransition, Direction } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  view.add(<Txt text="Scene Two" fill="white" fontSize={60} />);

  // Smoothly slides this scene in from the left over 0.6 seconds
  yield* slideTransition(Direction.Left, 0.6);

  // Scene content animation continues...
});
```

Available directions: `Direction.Left`, `Direction.Right`, `Direction.Top`, `Direction.Bottom`.

---

## 6. Code Animations with `<CodeBlock>` / `<Code>`

Motion Canvas features native code diffing and morphing animations with syntax highlighting:

```tsx
import { makeScene2D } from '@motion-canvas/2d';
import { CodeBlock, insert, replace, remove } from '@motion-canvas/2d/components';
import { createRef, waitFor } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const code = createRef<CodeBlock>();

  view.add(
    <CodeBlock
      ref={code}
      language="typescript"
      fontSize={28}
      code={`
        function calculate(x: number) {
          return x * 2;
        }
      `}
    />
  );

  yield* waitFor(1);

  // Morph code smoothly with inserted/replaced tokens
  yield* code().edit(1.2)`
    function calculate(x: number) {
      ${insert('console.log("Input:", x);')}
      return ${replace('x * 2', 'Math.pow(x, 2)')};
    }
  `;

  yield* waitFor(1);

  // Remove lines
  yield* code().edit(0.8)`
    function calculate(x: number) {
      ${remove('console.log("Input:", x);')}
      return Math.pow(x, 2);
    }
  `;
});
```

---

## 7. Mathematical Typesetting (`<Latex>`)

Render and transform KaTeX mathematical formulas natively:

```tsx
import { makeScene2D, Latex } from '@motion-canvas/2d';
import { createRef, easeOutBack } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const formula = createRef<Latex>();

  view.add(
    <Latex
      ref={formula}
      tex="e^{i\\pi} + 1 = 0"
      fill="#38bdf8"
      scale={2.5}
    />
  );

  // Pop entrance with easeOutBack
  yield* formula().scale(3, 0.8, easeOutBack);
});
```

---

## 8. Flexbox Canvas Layout System

Motion Canvas nodes can behave like flexbox containers by setting `layout={true}`:

```tsx
import { makeScene2D, Layout, Rect, Txt } from '@motion-canvas/2d';

export default makeScene2D(function* (view) {
  view.add(
    <Layout
      layout
      direction="row"
      gap={40}
      alignItems="center"
      justifyContent="center"
    >
      <Rect width={150} height={150} fill="#f43f5e" radius={16} />
      <Rect width={150} height={150} fill="#0ea5e9" radius={16} />
      <Rect width={150} height={150} fill="#10b981" radius={16} />
    </Layout>
  );
});
```

---

## 9. Presentation Mode & Interactive Slides

Motion Canvas is widely used for live interactive presentations with slide cues:
1. Insert `yield* waitUntil('cue_name')` between animation sections.
2. In the web editor (`npm run serve`), switch playback mode to **Presentation Mode**.
3. Press **Space** or **Right Arrow** to advance to the next cue.
4. Export as interactive web slides or recorded video.

---

## 10. Video Rendering & Export

1. **In Editor Rendering**:
   - Open the web editor, switch to the **Rendering** tab in the sidebar.
   - Select Output: Image Sequence (PNG), Video (WebM), or MP4 (via FFmpeg plugin).
   - Set frame rate (30 / 60 fps) and resolution ($1920 \times 1080$ or $3840 \times 2160$).
2. **FFmpeg Exporter Plugin**:
   Install `@motion-canvas/ffmpeg` for direct MP4 rendering without manual image stitching:
   ```bash
   npm i @motion-canvas/ffmpeg
   ```
   Add to `vite.config.ts`:
   ```typescript
   import { defineConfig } from 'vite';
   import motionCanvas from '@motion-canvas/vite-plugin';
   import ffmpeg from '@motion-canvas/ffmpeg';

   export default defineConfig({
     plugins: [motionCanvas(), ffmpeg()],
   });
   ```
