---
name: react-three-fiber
description: Master 3D web graphics with React Three Fiber (@react-three/fiber) and the PMNDRS ecosystem (@react-three/drei, @react-three/postprocessing, @react-three/rapier, gltfjsx). Use when building 3D scenes, WebGL shaders, interactive 3D product configurators, physics, camera rigs, model loading (GLTF/GLB), and optimizing 3D web performance.
---

# React Three Fiber (R3F) Master Skill

React Three Fiber (`@react-three/fiber`) is a declarative, component-based React reconciler for Three.js. It does not wrap Three.js or degrade performance; any Three.js object, geometry, material, or light can be written natively as JSX with zero overhead.

---

## 1. Core Architecture & Mental Model

### Declarative Three.js in JSX
Every lowercase tag in R3F maps 1:1 to a `THREE.*` class:
- `<mesh />` $\rightarrow$ `new THREE.Mesh()`
- `<boxGeometry args={[1, 1, 1]} />` $\rightarrow$ `new THREE.BoxGeometry(1, 1, 1)`
- `<meshStandardMaterial color="hotpink" />` $\rightarrow$ `new THREE.MeshStandardMaterial({ color: "hotpink" })`
- `<ambientLight intensity={0.5} />` $\rightarrow$ `new THREE.AmbientLight(0xffffff, 0.5)`

### Property Mapping Rules
1. **Constructor arguments (`args`)**: Passed as an array to instantiate the class:
   ```tsx
   <boxGeometry args={[width, height, depth]} />
   ```
2. **Properties**: Simple setters or objects:
   ```tsx
   <mesh position={[0, 1, 0]} rotation={[0, Math.PI / 4, 0]} scale={1.5} />
   ```
3. **`attach`**: Tells R3F where to attach a child node onto its parent:
   ```tsx
   <mesh>
     <boxGeometry attach="geometry" />
     <meshStandardMaterial attach="material" />
   </mesh>
   ```

---

## 2. Canvas & Scene Setup

The `<Canvas>` component creates the WebGL rendering context, camera, lighting environment, and resize observer:

```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";

export const SceneApp = () => {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas
        shadows
        camera={{ position: [0, 2, 5], fov: 60 }}
        dpr={[1, 2]} // Crisp rendering up to 2x pixel ratio
      >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={1024}
        />

        {/* 3D Content */}
        <MyMesh />

        {/* Interactive Controls & HDRI Lighting */}
        <OrbitControls makeDefault />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};
```

---

## 3. Essential Hooks

### 1. `useFrame` (Animation Loop)
Runs inside the internal render loop on every tick.  
> [!CAUTION]
> **NEVER trigger React `setState` inside `useFrame`**. Always mutate refs directly to achieve smooth 60–120fps.

```tsx
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const RotatingBox = () => {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    // delta ensures animation speed is frame-rate independent
    meshRef.current.rotation.y += delta * 0.8;
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#6366f1" roughness={0.2} metalness={0.5} />
    </mesh>
  );
};
```

### 2. `useThree` (Renderer State)
Provides access to camera, viewport, WebGL renderer, pointer coordinates, and size:
```tsx
import { useThree } from "@react-three/fiber";

const { gl, camera, scene, viewport, pointer } = useThree();
// pointer.x, pointer.y gives normalized mouse coords (-1 to +1)
```

### 3. `useLoader` & Suspense
Loads textures or models asynchronously with automatic React Suspense integration:
```tsx
import { Suspense } from "react";
import { useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";

const TexturedPlane = () => {
  const texture = useLoader(TextureLoader, "/textures/wood.jpg");
  return (
    <mesh>
      <planeGeometry args={[4, 4]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
};
```

---

## 4. The Drei Toolkit (`@react-three/drei`)

Install: `npm i @react-three/drei`

| Helper | Category | Example Usage |
| :--- | :--- | :--- |
| `<OrbitControls>` | Controls | `<OrbitControls makeDefault enableDamping />` |
| `<Environment>` | Lighting | `<Environment preset="sunset" background={false} />` |
| `<Float>` | Animation | `<Float speed={2} rotationIntensity={0.5}><Model /></Float>` |
| `<ContactShadows>` | Shadows | `<ContactShadows position={[0, -0.5, 0]} opacity={0.6} blur={2} />` |
| `<Text>` | Typography | `<Text fontSize={0.5} color="white">3D Typography</Text>` |
| `<Html>` | Hybrid UI | `<Html position={[0, 1, 0]} center><span>Interactive Label</span></Html>` |
| `useGLTF` | 3D Assets | `const { scene } = useGLTF("/model.glb")` |

---

## 5. Model Workflow with `gltfjsx`

Turn static `.glb` / `.gltf` models into declarative, customizable React components:

```bash
# Generate TypeScript component from GLB file
npx gltfjsx public/models/robot.glb -t -r public
```

Generated code exposes individual meshes, nodes, and materials for direct manipulation:
```tsx
import { useGLTF } from "@react-three/drei";

export function RobotModel(props) {
  const { nodes, materials } = useGLTF("/models/robot.glb");

  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        geometry={nodes.Body.geometry}
        material={materials.MetalMat}
      />
      <mesh
        geometry={nodes.Eyes.geometry}
        material={materials.GlowMat}
      />
    </group>
  );
}

useGLTF.preload("/models/robot.glb");
```

---

## 6. Physics with `@react-three/rapier`

Install: `npm i @react-three/rapier`

Fast WebAssembly physics simulation:
```tsx
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";

export const PhysicsScene = () => (
  <Physics gravity={[0, -9.81, 0]}>
    {/* Dynamic falling ball */}
    <RigidBody colliders="ball" restitution={0.7}>
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[0.5]} />
        <meshStandardMaterial color="royalblue" />
      </mesh>
    </RigidBody>

    {/* Static Floor */}
    <RigidBody type="fixed">
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[10, 0.2, 10]} />
        <meshStandardMaterial color="#444" />
      </mesh>
    </RigidBody>
  </Physics>
);
```

---

## 7. Cinematic Postprocessing (`@react-three/postprocessing`)

Install: `npm i @react-three/postprocessing`

```tsx
import { EffectComposer, Bloom, Vignette, ToneMapping } from "@react-three/postprocessing";

export const PostFX = () => (
  <EffectComposer disableNormalPass>
    <Bloom luminanceThreshold={0.8} intensity={1.5} mipmapBlur />
    <Vignette eskil={false} offset={0.1} darkness={0.8} />
    <ToneMapping />
  </EffectComposer>
);
```

---

## 8. High-Performance Optimization Rules

### Rule 1: Eliminate Object Allocations in `useFrame`
```tsx
// ❌ WRONG: Allocates new Vector3 60 times per second
useFrame(() => {
  const target = new THREE.Vector3(x, y, z);
  camera.lookAt(target);
});

//  CORRECT: Reuse a pre-allocated vector
const tempVec = new THREE.Vector3();
useFrame(() => {
  tempVec.set(x, y, z);
  camera.lookAt(tempVec);
});
```

### Rule 2: On-Demand Rendering (`frameloop="demand"`)
For portfolio cards, dashboards, or static viewers, stop the continuous 60fps loop:
```tsx
<Canvas frameloop="demand">
  <AdaptiveDpr />
  {/* Re-renders ONLY when props change or OrbitControls moves */}
</Canvas>
```

### Rule 3: Batch Repeating Meshes with `<Instances>`
Instead of rendering 1000 separate `<mesh>` elements (1000 draw calls):
```tsx
import { Instances, Instance } from "@react-three/drei";

export const ParticleField = ({ count = 500 }) => (
  <Instances limit={count} range={count}>
    <sphereGeometry args={[0.1, 16, 16]} />
    <meshStandardMaterial color="#38bdf8" />
    {Array.from({ length: count }).map((_, i) => (
      <Instance
        key={i}
        position={[
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
        ]}
      />
    ))}
  </Instances>
);
```

### Rule 4: Dynamic Resolution with `<AdaptiveDpr>`
Automatically scales down canvas pixel density during rapid camera motion and restores crispness when still:
```tsx
import { AdaptiveDpr, AdaptiveEvents } from "@react-three/drei";

<Canvas dpr={[1, 2]}>
  <AdaptiveDpr pixelated />
  <AdaptiveEvents />
</Canvas>
```

---

## 9. Common Troubleshooting

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **Canvas is completely black / blank** | No lights in scene or camera is positioned inside the mesh | Add `<ambientLight />`, `<directionalLight />`, and set `camera={{ position: [0, 0, 5] }}`. |
| **Low FPS / extreme lag** | Too many individual draw calls or allocating memory inside `useFrame` | Use `<Instances>`, pre-allocate vectors, or enable `frameloop="demand"`. |
| **`useThree` / `useFrame` throws error** | Hook called outside of `<Canvas>` context | Move hook calls into a child component placed *inside* `<Canvas>`. |
| **React Context (e.g. Redux / Theme) undefined in Canvas** | R3F creates an isolated React reconciler tree | Use `@react-three/fiber` `useContextBridge` or global state like **Zustand**. |
| **Textures look washed out or wrong colors** | sRGB encoding mismatch | Use `texture.colorSpace = THREE.SRGBColorSpace` (Three.js r152+). |
