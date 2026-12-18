---
name: drei
description: Master the official React Three Fiber helper ecosystem with @react-three/drei. Use when configuring 3D camera controls (OrbitControls, CameraControls, ScrollControls), studio staging (Stage, Environment, Lightformer, ContactShadows, AccumulativeShadows), advanced materials (MeshTransmissionMaterial, MeshReflectorMaterial, MeshPortalMaterial), HTML in 3D (Html, View), shaders (shaderMaterial), and performance acceleration (Bvh, Instances, AdaptiveDpr).
---

# Drei Master Skill: The Essential Toolkit for React Three Fiber

`@react-three/drei` is the official library of helpers, abstractions, shaders, controls, and performance utilities for React Three Fiber (`@react-three/fiber`).

---

## 1. Quick Installation & Setup

```bash
npm install three @react-three/fiber @react-three/drei
```

---

## 2. Staging & Environment Lighting

### A. Instant Product Showcase (`<Stage>`)
Sets up studio lighting, soft shadows, bounding-box centering, and responsive camera framing in a single tag:
```tsx
import { Canvas } from "@react-three/fiber";
import { Stage, OrbitControls } from "@react-three/drei";

export const Showcase = () => (
  <Canvas shadows camera={{ position: [0, 0, 4], fov: 50 }}>
    <Stage environment="city" intensity={0.6} contactShadow={{ opacity: 0.7, blur: 2 }}>
      <MyModel />
    </Stage>
    <OrbitControls makeDefault />
  </Canvas>
);
```

### B. Custom Studio Lighting (`<Environment>` + `<Lightformer>`)
Simulates complex photography soft-boxes and ring lights without the heavy GPU cost of multiple dynamic point/spot lights:
```tsx
import { Environment, Lightformer } from "@react-three/drei";

<Environment preset="city">
  {/* Paint custom glowing soft-boxes directly into the environment map */}
  <Lightformer
    form="rect"
    intensity={2}
    position={[2, 3, 2]}
    scale={[5, 2, 1]}
    target={[0, 0, 0]}
  />
  <Lightformer
    form="ring"
    color="#38bdf8"
    intensity={3}
    position={[-2, 1, -2]}
    scale={2}
  />
</Environment>
```

### C. Realistic Shadows: `<ContactShadows>` vs `<AccumulativeShadows>`
- **`<ContactShadows>`**: Super lightweight screen-space floor ambient occlusion. Perfect for web apps and dynamic floating items:
  ```tsx
  <ContactShadows position={[0, -0.8, 0]} opacity={0.6} scale={10} blur={2.5} far={4} />
  ```
- **`<AccumulativeShadows>`**: High-fidelity soft raycast shadows accumulated over multiple frames. Zero runtime performance cost once baked:
  ```tsx
  import { AccumulativeShadows, RandomizedLight } from "@react-three/drei";

  <AccumulativeShadows temporal frames={60} alphaTest={0.85} scale={10}>
    <RandomizedLight amount={8} radius={4} ambient={0.5} position={[5, 5, -10]} bias={0.001} />
  </AccumulativeShadows>
  ```

---

## 3. Advanced Physical Materials

### A. Glass & Acrylics (`<MeshTransmissionMaterial>`)
Provides true refraction, chromatic aberration, and roughness blur while seeing other transparent objects through it:
```tsx
import { MeshTransmissionMaterial } from "@react-three/drei";

<mesh>
  <sphereGeometry args={[1, 32, 32]} />
  <MeshTransmissionMaterial
    backside
    samples={16}
    resolution={256} // Lower resolution = massive performance gain
    transmission={1}
    roughness={0.15}
    thickness={1.2}
    ior={1.5}
    chromaticAberration={0.06}
    anisotropy={0.1}
    distortion={0.2}
  />
</mesh>
```

### B. Blurred Floor Reflections (`<MeshReflectorMaterial>`)
```tsx
import { MeshReflectorMaterial } from "@react-three/drei";

<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
  <planeGeometry args={[20, 20]} />
  <MeshReflectorMaterial
    blur={[300, 100]}
    resolution={512}
    mixBlur={1}
    mixStrength={40}
    roughness={1}
    depthScale={1.2}
    minDepthThreshold={0.4}
    maxDepthThreshold={1.4}
    color="#151515"
    metalness={0.5}
    mirror={0.5}
  />
</mesh>
```

### C. Inter-Dimensional Portals (`<MeshPortalMaterial>`)
Projects an entire sub-scene through a window mesh with perspective tracking:
```tsx
import { MeshPortalMaterial, RoundedBox } from "@react-three/drei";

<RoundedBox args={[2, 3, 0.1]}>
  <MeshPortalMaterial blend={0} blur={0.1}>
    {/* Anything inside here exists only within the portal world */}
    <ambientLight intensity={1} />
    <Environment preset="sunset" />
    <mesh>
      <torusKnotGeometry args={[0.5, 0.2, 128, 32]} />
      <meshStandardMaterial color="gold" metalness={0.8} />
    </mesh>
  </MeshPortalMaterial>
</RoundedBox>
```

---

## 4. Camera & View Controls

### A. Full-Page Scroll Experiences (`<ScrollControls>`)
Binds HTML web scrolling to 3D animations:
```tsx
import { ScrollControls, Scroll, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function AnimatedCar() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const scroll = useScroll(); // Returns offset (0 to 1), delta, visible()

  useFrame(() => {
    // Rotate car based on how far user has scrolled down page
    meshRef.current.rotation.y = scroll.offset * Math.PI * 2;
  });

  return <mesh ref={meshRef}><boxGeometry /></mesh>;
}

export const Page = () => (
  <Canvas>
    <ScrollControls pages={3} damping={0.2}>
      {/* 3D Scene content */}
      <AnimatedCar />

      {/* HTML overlay elements scrolling naturally with 3D scene */}
      <Scroll html>
        <h1 style={{ position: "absolute", top: "20vh", left: "10vw" }}>Page 1</h1>
        <h1 style={{ position: "absolute", top: "120vh", left: "10vw" }}>Page 2</h1>
        <h1 style={{ position: "absolute", top: "220vh", left: "10vw" }}>Page 3</h1>
      </Scroll>
    </ScrollControls>
  </Canvas>
);
```

### B. Interactive Object Manipulation (`<PivotControls>`)
Attaches interactive gizmos to position, rotate, or scale any object:
```tsx
import { PivotControls } from "@react-three/drei";

<PivotControls
  scale={0.75}
  activeAxes={[true, true, true]}
  depthTest={false}
  anchor={[0, 0, 0]}
>
  <MyMesh />
</PivotControls>
```

---

## 5. Multi-View Layouts with `<View>`

Allows rendering multiple independent 3D viewports across different parts of a regular web page using a single WebGL `<Canvas>`:

```tsx
import { Canvas } from "@react-three/fiber";
import { View, OrbitControls } from "@react-three/drei";
import { useRef } from "react";

export const MultiProductGrid = () => {
  const containerRef = useRef<HTMLDivElement>(null!);

  return (
    <div ref={containerRef} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {/* View 1: Tracked to DOM div */}
      <View style={{ height: 300, background: "#111" }}>
        <MyShoeModel />
        <OrbitControls makeDefault />
      </View>

      {/* View 2: Tracked to DOM div */}
      <View style={{ height: 300, background: "#222" }}>
        <MyWatchModel />
        <OrbitControls makeDefault />
      </View>

      {/* Single shared canvas fixed in background */}
      <Canvas eventSource={containerRef} style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none" }}>
        <View.Port />
      </Canvas>
    </div>
  );
};
```

---

## 6. Performance Acceleration (`Bvh` & `Instances`)

### A. Accelerated Raycasting with `<Bvh>`
Reduces `onPointerOver` and `onClick` raycasting complexity on complex 3D meshes from $O(n)$ to $O(\log n)$:
```tsx
import { Bvh } from "@react-three/drei";

<Bvh firstHitOnly>
  {/* Raycasting on this 100k polygon model is now instantaneous */}
  <HeavySculptureModel onClick={handleClick} />
</Bvh>
```

### B. High-Volume Instancing (`<Instances>`)
Draws thousands of identical objects in a single draw call:
```tsx
import { Instances, Instance } from "@react-three/drei";

export const Forest = ({ trees }) => (
  <Instances limit={1000} range={trees.length}>
    <coneGeometry args={[1, 3, 5]} />
    <meshStandardMaterial color="#15803d" />
    {trees.map((t, i) => (
      <Instance key={i} position={t.pos} scale={t.scale} />
    ))}
  </Instances>
);
```

---

## 7. Custom Shaders with `shaderMaterial`

Create boilerplate-free Three.js custom shader materials with reactive props:

```tsx
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import * as THREE from "three";

const WaveMaterial = shaderMaterial(
  { uTime: 0, uColor: new THREE.Color("#0ea5e9") },
  // Vertex Shader
  /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      pos.z += sin(pos.x * 4.0 + uTime) * 0.2;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader
  /* glsl */ `
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      gl_FragColor = vec4(uColor * vUv.y, 1.0);
    }
  `
);

// Register with R3F
extend({ WaveMaterial });
```
