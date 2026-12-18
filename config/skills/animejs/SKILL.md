---
name: animejs
description: Master Anime.js (v4 & v3) animation engine. Use when creating web animations with Anime.js, choreographing timelines with createTimeline, physics springs, stagger effects, SVG morphing/line-drawing/motion paths with svg helpers, onScroll scroll-linked animations, createTimer, and migrating from Anime.js v3 to v4.
---

# Anime.js Master Skill: Modern Web Animation

Anime.js is a lightweight, flexible JavaScript animation engine created by Julian Garnier. It animates CSS properties, CSS transforms, SVG attributes, DOM attributes, and plain JavaScript objects.

---

## 1. Architectural Evolution: v4 vs v3

Anime.js v4 represents a complete modern rewrite in TypeScript with a modular, tree-shakeable API:

| Concept | Anime.js v3 (Legacy) | Anime.js v4 (Modern Standard) |
| :--- | :--- | :--- |
| **Import** | `import anime from 'animejs'` | `import { animate, createTimeline, ... } from 'animejs'` |
| **Invocation** | `anime({ targets: '.box', ... })` | `animate('.box', { ... })` (Targets is 1st argument) |
| **Easing prop** | `easing: 'easeInOutQuad'` | `ease: 'inOutQuad'` or `ease: spring(...)` |
| **Transforms** | `translateX: 100`, `rotate: '1turn'` | `x: 100`, `rotate: '1turn'` |
| **Timelines** | `anime.timeline()` | `createTimeline()` |
| **SVG Helpers** | `anime.setDashoffset`, `anime.path` | `svg.createDrawable`, `svg.morphTo`, `svg.createMotionPath` |
| **Scroll Sync** | External scroll listeners | Native `onScroll({ sync: true, ... })` |
| **Timers** | `setTimeout` / `setInterval` | `createTimer({ duration, loop, onUpdate })` |

---

## 2. Core Animation (`animate`)

```javascript
import { animate } from 'animejs';

// 1. Basic Tween
const animation = animate('.box', {
  x: 250,              // Transform alias for translateX
  y: 50,               // Transform alias for translateY
  scale: 1.2,
  rotate: '1turn',     // Degrees, radians, or turns
  opacity: [0, 1],     // Specific [from, to] values
  duration: 800,       // Milliseconds
  delay: 200,
  ease: 'inOutQuad',   // Modern v4 ease name
  loop: false,
  alternate: false,    // Replaces yoyo
});

// 2. Playback Control
animation.play();
animation.pause();
animation.restart();
animation.reverse();
animation.seek(400);   // Seek to 400ms
```

### Animate JS Objects (Virtual Tweens & Numbers)
```javascript
const counter = { val: 0 };

animate(counter, {
  val: 1000,
  duration: 1500,
  ease: 'outExpo',
  onUpdate: () => {
    document.querySelector('#counter').textContent = Math.round(counter.val).toLocaleString();
  },
});
```

---

## 3. Stagger Animations (`stagger`)

The `stagger()` helper coordinates staggered delays, offsets, or progressive property values:

```javascript
import { animate, stagger } from 'animejs';

// Stagger delay across multiple elements
animate('.grid-item', {
  y: [50, 0],
  opacity: [0, 1],
  duration: 600,
  // 50ms interval starting from the center of a 5x5 grid
  delay: stagger(50, {
    from: 'center',
    grid: [5, 5],
    axis: 'y',
  }),
});

// Stagger property values (range distribution)
animate('.bar', {
  scaleY: stagger([0.2, 1]), // Progressively scales from 0.2 to 1.0 across items
  duration: 400,
  ease: 'outBack',
});
```

---

## 4. Timelines (`createTimeline`)

Timelines coordinate complex choreography across multiple elements without chaining brittle delays:

```javascript
import { createTimeline } from 'animejs';

const tl = createTimeline({
  defaults: {
    duration: 600,
    ease: 'outQuad',
  },
  loop: false,
});

tl.label('intro')
  // 1. Add tween at timeline position 0
  .add('.hero-title', { y: [30, 0], opacity: [0, 1] }, 0)
  
  // 2. Overlap: start 200ms before previous animation finishes
  .add('.hero-subtitle', { y: [20, 0], opacity: [0, 1] }, '-=200')
  
  // 3. Start simultaneously with label 'intro'
  .add('.hero-badge', { scale: [0, 1] }, 'intro')
  
  // 4. Fire function callback at exact time
  .call(() => console.log('Hero intro visible!'), '-=100');
```

---

## 5. Physics Springs (`spring`)

Organic physics springs based on Apple's SwiftUI spring dynamics:

```javascript
import { animate, spring } from 'animejs';

animate('.modal-card', {
  scale: [0.8, 1],
  opacity: [0, 1],
  ease: spring({
    bounce: 0.35,  // Springiness / overshoot (0 = no bounce, 1 = maximum)
    duration: 700, // Perceptual duration in ms
  }),
});

// Or using physical mass / stiffness / damping:
animate('.popup', {
  y: [100, 0],
  ease: spring({
    mass: 1,
    stiffness: 100,
    damping: 10,
  }),
});
```

---

## 6. SVG Mastery (`svg`)

Anime.js v4 provides a dedicated `svg` module for drawing strokes, shape morphing, and path following:

### 1. Progressive Line Drawing (`createDrawable`)
```javascript
import { animate, svg } from 'animejs';

// Prepares SVG stroke-dasharray and stroke-dashoffset automatically
svg.createDrawable('.signature-path');

animate('.signature-path', {
  draw: '0 1', // Draws path from 0% to 100%
  duration: 2000,
  ease: 'inOutSine',
});
```

### 2. Path Morphing (`morphTo`)
```javascript
import { animate, svg } from 'animejs';

animate('#star-path', {
  d: svg.morphTo('#circle-path', { precision: 2 }),
  duration: 1200,
  ease: 'inOutCubic',
});
```

### 3. Motion Path (`createMotionPath`)
```javascript
import { animate, svg } from 'animejs';

const motionPath = svg.createMotionPath('#rail-trajectory');

animate('.train-icon', {
  x: motionPath.x,
  y: motionPath.y,
  rotate: motionPath.angle, // Automatically rotates element along curve
  duration: 3000,
  ease: 'linear',
  loop: true,
});
```

---

## 7. Scroll-Linked Animations (`onScroll`)

Bind animations directly to scroll progress or viewport triggers:

```javascript
import { animate, onScroll, utils } from 'animejs';

// 1. Scrub animation synchronously with scroll position
animate('.progress-bar', {
  scaleX: [0, 1],
  ease: 'linear',
  autoplay: onScroll({
    container: window,
    sync: true, // Ties playback frame directly to scroll percentage
  }),
});

// 2. Trigger entrance animation when element scrolls into view
animate('.card', {
  y: [60, 0],
  opacity: [0, 1],
  duration: 800,
  ease: 'outCubic',
  autoplay: onScroll({
    target: '.card',
    enter: 'top 80%', // Starts when top of card hits 80% of viewport
    leave: 'bottom top',
  }),
});
```

---

## 8. Precision Timers & Utilities (`createTimer`, `utils`)

### Synchronized Timers (`createTimer`)
Replaces uncoordinated `setInterval` with a clock synced to the animation engine:
```javascript
import { createTimer } from 'animejs';

const timer = createTimer({
  duration: 1000,
  loop: true,
  frameRate: 60,
  onUpdate: (self) => {
    // Current time in ms, progress (0 to 1), iteration count
    console.log(self.currentTime, self.iteration);
  },
});
```

### Utility Library (`utils`)
```javascript
import { utils } from 'animejs';

// Query DOM elements
const elements = utils.$('.box');

// Immediately set initial styles without animating
utils.set(elements, { opacity: 0, x: -50 });

// Math helpers
const rand = utils.random(10, 100);
const clamped = utils.clamp(value, 0, 1);
const mapped = utils.mapRange(val, 0, 100, 0, 1);
const snapVal = utils.snap(val, 25); // Snaps to multiples of 25

// Clean up animations on target elements
utils.remove(elements);
```

---

## 9. Framework Integration & Cleanup (React / Vue)

### React Integration (Hooks & Cleanup)
Always clean up animations on unmount using `animation.pause()` or `utils.remove()`:
```tsx
import { useEffect, useRef } from 'react';
import { animate, createTimeline, utils } from 'animejs';

export const AnimatedCard = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = containerRef.current.querySelectorAll('.item');

    const tl = createTimeline({ defaults: { duration: 500, ease: 'outQuad' } })
      .add(elements, { opacity: [0, 1], y: [20, 0], delay: (el, i) => i * 80 });

    return () => {
      // Clean up to prevent memory leaks and ghost updates
      tl.pause();
      utils.remove(elements);
    };
  }, []);

  return (
    <div ref={containerRef}>
      <div className="item">Item 1</div>
      <div className="item">Item 2</div>
    </div>
  );
};
```

---

## 10. Troubleshooting & Common Pitfalls

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **`anime is not a function`** | Trying to use v3 syntax `anime({...})` in v4 | Change to `import { animate } from 'animejs'` and call `animate(targets, params)`. |
| **Transforms conflict with CSS styles** | Setting both `x` and `transform: translateX` in CSS | Remove inline/CSS transforms; let Anime.js manage transform coordinates. |
| **Animation continues after component unmounts** | Missing cleanup in React/Vue lifecycle | Call `.pause()` and `utils.remove(targets)` in unmount hook. |
| **SVG stroke drawing doesn't animate** | SVG element lacks stroke or path length is uncalculated | Call `svg.createDrawable(path)` before running `animate(path, { draw: '0 1' })`. |
| **Relative timeline offset doesn't overlap** | Incorrect position syntax (e.g. `'=-200'`) | Use `'-=200'` (relative backwards) or `'+=200'` (relative forwards). |
