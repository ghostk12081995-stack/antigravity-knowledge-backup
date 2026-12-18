# Anime.js v3 to v4 Migration Cheatsheet

## 1. Imports

```javascript
// v3
import anime from 'animejs';

// v4 (Full bundle)
import { animate, createTimeline, createTimer, onScroll, spring, stagger, svg, utils } from 'animejs';

// v4 (Tree-shakeable subpaths for minimal bundle size)
import { animate } from 'animejs/animation';
import { createTimeline } from 'animejs/timeline';
import { svg } from 'animejs/svg';
```

## 2. Invocation Syntax

```javascript
// v3
anime({
  targets: '.box',
  translateX: 250,
  rotate: '1turn',
  duration: 800,
  easing: 'easeInOutQuad'
});

// v4
animate('.box', {
  x: 250,
  rotate: '1turn',
  duration: 800,
  ease: 'inOutQuad'
});
```

## 3. Property & Easing Mapping

| Feature | Anime.js v3 | Anime.js v4 |
| :--- | :--- | :--- |
| **X translation** | `translateX: 100` | `x: 100` |
| **Y translation** | `translateY: 100` | `y: 100` |
| **Z translation** | `translateZ: 50` | `z: 50` |
| **Easing attribute** | `easing: 'easeOutElastic(1, .8)'` | `ease: 'outElastic(1, .8)'` |
| **Spring easing** | `easing: 'spring(1, 80, 10, 0)'` | `ease: spring({ bounce: 0.3, duration: 600 })` |
| **Alternating loops** | `direction: 'alternate'` | `alternate: true` |
| **SVG Path follow** | `anime.path(path)('x')` | `svg.createMotionPath(path).x` |
| **SVG Stroke dash** | `strokeDashoffset: [anime.setDashoffset, 0]` | `svg.createDrawable(path)` + `draw: '0 1'` |
| **Morphing** | `d: [{ value: path2 }]` | `d: svg.morphTo(path2)` |
