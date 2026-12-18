import { makeScene2D, Circle, Latex, Layout, Rect, Txt } from '@motion-canvas/2d';
import {
  all,
  createRef,
  createSignal,
  easeInOutCubic,
  easeOutBack,
  sequence,
  waitFor,
} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const container = createRef<Layout>();
  const circle = createRef<Circle>();
  const formula = createRef<Latex>();
  const title = createRef<Txt>();

  // Reactive signal driving radius
  const radius = createSignal(60);

  view.add(
    <Layout
      ref={container}
      layout
      direction="column"
      alignItems="center"
      gap={30}
      opacity={0}
    >
      <Txt
        ref={title}
        text="Geometric Animation"
        fill="#ffffff"
        fontSize={42}
        fontFamily="sans-serif"
      />

      <Circle
        ref={circle}
        width={() => radius() * 2}
        height={() => radius() * 2}
        fill="#38bdf8"
      />

      <Latex
        ref={formula}
        tex="A = \\pi r^2"
        fill="#e2e8f0"
        scale={2}
      />
    </Layout>
  );

  // Fade and slide container in
  yield* all(
    container().opacity(1, 0.8),
    container().position.y([-50, 0], 0.8, easeOutBack),
  );

  yield* waitFor(0.5);

  // Animate reactive signal and scale formula
  yield* sequence(
    0.2,
    radius(120, 1, easeInOutCubic),
    formula().scale(2.5, 0.6, easeOutBack),
    circle().fill('#a855f7', 0.8),
  );

  yield* waitFor(1);
});
