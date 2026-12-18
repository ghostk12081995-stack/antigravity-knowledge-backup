# Motion Core Engine & Architecture Reference

Repository: [motiondivision/motion](https://github.com/motiondivision/motion)  
Creator: Matt Perry (Motion Division)

---

## 1. Monorepo Structure & Package Ecosystem

Motion is architected as a high-performance monorepo:

| Package / Export | Purpose | Installation | Primary Imports |
| :--- | :--- | :--- | :--- |
| **`motion/react`** | React 18/19 animation library | `npm i motion` | `import { motion, AnimatePresence } from "motion/react"` |
| **`motion/react-client`** | Server Component boundary (RSC / Next.js) | `npm i motion` | `import * as motion from "motion/react-client"` |
| **`motion`** | Vanilla JS / DOM animation engine | `npm i motion` | `import { animate, timeline, scroll, inView } from "motion"` |
| **`motion-v`** | Official Vue 3 package | `npm i motion-v` | `import { motion, AnimatePresence } from "motion-v"` |
| **`motion/three`** | Three.js 3D motion bindings | `npm i motion` | `import { motion } from "motion/three"` |
| **`motion/mini`** | Ultra-lightweight minimal build | `npm i motion` | `import { animate } from "motion/mini"` |

> [!IMPORTANT]
> **Framer Motion is deprecated**. The package is now `motion`.
> - Replace `from "framer-motion"` with `from "motion/react"`.
> - Never keep both `framer-motion` and `motion` installed simultaneously.

---

## 2. Motion for React: Declarative Engine

### A. The `<motion>` Component
Every HTML and SVG element has a `<motion>` equivalent (`<motion.div>`, `<motion.h1>`, `<motion.svg>`, `<motion.path>`).
Custom React components can be wrapped via `motion.create(Component)`.

```tsx
import { motion } from "motion/react";

export const Card = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        damping: 20,
        stiffness: 100,
      }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
    />
  );
};
```

### B. Variants (Orchestrating Complex Hierarchies)
Variants allow parents to orchestrate child animations without manual timing delays:

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Staggers children by 100ms
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
};

export const Menu = ({ items }) => (
  <motion.ul variants={containerVariants} initial="hidden" animate="visible">
    {items.map((item) => (
      <motion.li key={item.id} variants={itemVariants}>
        {item.name}
      </motion.li>
    ))}
  </motion.ul>
);
```

### C. `AnimatePresence` & Exit Transitions
Animates components when they are removed from the React DOM tree:
- **`mode="sync"`** (default): Enter and exit happen simultaneously.
- **`mode="wait"`**: Waits for the exiting component to finish before mounting the new one.
- **`mode="popLayout"`**: Removes the exiting element from DOM layout flow immediately so sibling `layout` items smoothly flow into the freed space.
- **`initial={false}`**: Prevents animation on initial page load; only animates subsequent state changes.

```tsx
import { AnimatePresence, motion } from "motion/react";

<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div
      key="modal"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
    />
  )}
</AnimatePresence>
```

### D. Layout Animations (`layout` & `layoutId`)
Transforms layout changes (width, height, flexbox reordering) into smooth 60fps GPU transforms:

- **`layout`**: Animates any layout change of the element itself or its siblings.
- **`layoutId`**: Shared element transition across two different components (e.g. Tab indicator, Grid item to Modal).

```tsx
// Active tab underline indicator
<nav>
  {tabs.map((tab) => (
    <button key={tab.id} onClick={() => setSelected(tab.id)}>
      {tab.label}
      {selected === tab.id && (
        <motion.div
          layoutId="activeIndicator"
          className="underline"
          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
        />
      )}
    </button>
  ))}
</nav>
```

---

## 3. Gestures, Drag & Reorder

### A. Drag Constraints & Inertia
```tsx
import { motion } from "motion/react";

<motion.div
  drag="x" // "x", "y", or true
  dragConstraints={{ left: -100, right: 100 }}
  dragElastic={0.2}
  dragMomentum={true}
  whileDrag={{ scale: 1.1, cursor: "grabbing" }}
/>
```

### B. List Reordering (`Reorder.Group` & `Reorder.Item`)
```tsx
import { Reorder } from "motion/react";
import { useState } from "react";

export const TaskList = () => {
  const [items, setItems] = useState(["Task A", "Task B", "Task C"]);

  return (
    <Reorder.Group axis="y" values={items} onReorder={setItems}>
      {items.map((item) => (
        <Reorder.Item key={item} value={item}>
          {item}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
};
```

---

## 4. Scroll Animations

### A. React Scroll Tracking (`useScroll`)
```tsx
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export const ScrollParallax = () => {
  const targetRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"], // Trigger points
  });

  // Map 0 -> 1 progress to -50px -> 50px translation
  const y = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0]);

  return (
    <div ref={targetRef}>
      <motion.div style={{ y, opacity }}>Parallax Content</motion.div>
    </div>
  );
};
```

### B. In-View Trigger (`whileInView` & `useInView`)
```tsx
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.4 }}
/>
```

---

## 5. MotionValues & High-Performance Hooks

`MotionValue` tracks animation state outside of React's render loop, eliminating unnecessary re-renders:

- **`useMotionValue(initial)`**: Creates a raw reactive motion value.
- **`useTransform(value, inputRange, outputRange)`**: Maps numbers linearly or with easing.
- **`useSpring(motionValue, config)`**: Smooths out any raw motion value with spring physics.
- **`useVelocity(motionValue)`**: Tracks current speed of motion (ideal for skew/tilt on drag or scroll).

---

## 6. Vanilla JavaScript Engine (`motion`)

Fast, standalone animation without React:

```javascript
import { animate, timeline, scroll, inView, stagger } from "motion";

// 1. Basic animate
animate(".box", { x: 100, rotate: 180 }, { duration: 0.6, ease: "easeOut" });

// 2. Staggered Entrance
animate(".item", { opacity: [0, 1], y: [20, 0] }, {
  delay: stagger(0.1),
  duration: 0.5
});

// 3. Timeline
timeline([
  [".hero", { opacity: 1, y: 0 }, { duration: 0.8 }],
  [".cta", { scale: [0.8, 1] }, { at: "-0.3" }],
]);

// 4. Scroll Sync
scroll(animate(".progress", { scaleX: [0, 1] }));

// 5. InView Trigger
inView(".card", ({ target }) => {
  animate(target, { opacity: 1, transform: "none" }, { duration: 0.5 });
  return () => animate(target, { opacity: 0 }); // On exit
});
```
