import { animate, createTimeline, onScroll, spring, stagger, svg, utils } from 'animejs';

// 1. Grid Stagger Entrance
export function initGridAnimation() {
  const items = utils.$('.grid-item');
  utils.set(items, { opacity: 0, scale: 0.5 });

  animate(items, {
    opacity: [0, 1],
    scale: [0.5, 1],
    duration: 600,
    delay: stagger(60, { from: 'center', grid: [4, 4] }),
    ease: spring({ bounce: 0.3, duration: 600 }),
  });
}

// 2. SVG Line Draw + Shape Morph
export function initSvgAnimation() {
  // Line Drawing
  svg.createDrawable('#contour');
  animate('#contour', {
    draw: '0 1',
    duration: 1800,
    ease: 'inOutCubic',
  });

  // Shape Morph
  animate('#star', {
    d: svg.morphTo('#circle'),
    duration: 1200,
    delay: 1500,
    ease: 'outBack',
  });
}

// 3. Scroll Scrubbing
export function initScrollScrub() {
  animate('.progress-bar', {
    scaleX: [0, 1],
    ease: 'linear',
    autoplay: onScroll({
      container: window,
      sync: true,
    }),
  });
}
