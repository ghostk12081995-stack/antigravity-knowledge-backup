# Motion Canvas Components & Flow Reference

## 1. 2D Shapes & Elements (`@motion-canvas/2d`)

| Component | Key Props & Signals | Description |
| :--- | :--- | :--- |
| `<Node>` | `position`, `scale`, `rotation`, `opacity`, `zIndex` | Base transform container |
| `<Rect>` | `width`, `height`, `radius`, `fill`, `stroke`, `lineWidth` | Rounded rectangles and cards |
| `<Circle>` | `size`, `radius`, `startAngle`, `endAngle`, `closed` | Circles, arcs, pie segments |
| `<Line>` | `points`, `startArrow`, `endArrow`, `radius`, `lineDash` | Straight or rounded connecting lines & vectors |
| `<Spline>` | `points`, `smoothness` | Smooth Bezier curve through points |
| `<Txt>` | `text`, `fontFamily`, `fontSize`, `fontWeight`, `fill` | Text rendering |
| `<Img>` | `src`, `width`, `height`, `radius` | Bitmap / SVG images |
| `<Layout>` | `layout`, `direction`, `gap`, `padding`, `alignItems` | Flexbox layout engine on Canvas |
| `<CodeBlock>` | `language`, `code`, `.edit()` | Animated code syntax block |
| `<Latex>` | `tex`, `scale`, `fill` | Mathematical formulas (KaTeX) |

---

## 2. Flow Generators (`@motion-canvas/core`)

```typescript
import {
  all,        // Run multiple generators concurrently, resolve when all complete
  any,        // Run multiple generators concurrently, resolve when the first completes
  sequence,   // Run generators staggered by a time interval
  chain,      // Run generators sequentially one after another
  loop,       // Repeat a generator N times
  loopFor,    // Repeat a generator for N seconds
  waitFor,    // Wait for N seconds
  waitUntil,  // Wait until named presentation cue is reached
} from '@motion-canvas/core';
```

---

## 3. Standard Easing Functions

```typescript
import {
  linear,
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,
  easeInOutCubic,
  easeOutBack,
  easeInOutBack,
  easeOutBounce,
  easeInOutExpo,
} from '@motion-canvas/core';
```
