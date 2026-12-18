---
name: postprocessing
description: Master post-processing effects in Three.js and React Three Fiber with postprocessing and @react-three/postprocessing. Use when implementing Bloom, SelectiveBloom, Depth of Field (bokeh), N8AO/SSAO (ambient occlusion), Screen Space Reflections (SSR), GodRays, Vignette, Chromatic Aberration, Glitch, Tone Mapping, and custom GLSL shader effects.
---

# Postprocessing Master Skill: Cinematic 3D Visuals

`postprocessing` by Poimandres (`pmndrs/postprocessing`) and `@react-three/postprocessing` provide a high-performance, single-pass post-processing pipeline for Three.js. 

---

## 1. Core Architecture & Mental Model

### The Single-Pass Über-Shader Architecture
Traditional Three.js `EffectComposer` executes one full-screen render pass per effect. If you have 6 effects, the GPU draws 6 full-screen quads, causing severe frame drops.

`postprocessing` merges compatible effects into a **single unified fragment shader** executed in an `EffectPass`. 
- 1 RenderPass (draws 3D scene) + 1 EffectPass (combines Bloom, Vignette, Noise, Color Grading) = **Massive performance boost**.

### Antialiasing with Post-Processing
> [!CRITICAL]
> Standard Three.js `new WebGLRenderer({ antialias: true })` does NOT apply to post-processing buffers.  
> Set renderer `antialias: false`, and configure **`multisampling`** on `<EffectComposer>` (or add an `<SMAA />` effect pass).

### The `disableNormalPass` Performance Win
If your scene only uses color/lighting filters (`Bloom`, `ToneMapping`, `Vignette`, `Noise`), set **`disableNormalPass`** on `<EffectComposer>`. This prevents generating an unused normal texture buffer, saving substantial GPU VRAM and bandwidth.

---

## 2. React Three Fiber Integration (`@react-three/postprocessing`)

### Installation
```bash
npm install postprocessing @react-three/postprocessing
```

### Production Setup
```tsx
import { Canvas } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  N8AO,
  Vignette,
  ToneMapping,
  ChromaticAberration,
} from "@react-three/postprocessing";
import { ToneMappingMode, BlendFunction } from "postprocessing";

export const CinematicCanvas = () => {
  return (
    <Canvas
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ position: [0, 2, 6], fov: 45 }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} />

      {/* 3D Scene Content */}
      <SceneContent />

      {/* Optimized Post-Processing Pipeline */}
      <EffectComposer multisampling={4} disableNormalPass={false}>
        {/* 1. Contact Shadows & Crevice Occlusion */}
        <N8AO intensity={2} radius={0.8} />

        {/* 2. Soft, Physical Bloom */}
        <Bloom
          luminanceThreshold={0.85}
          luminanceSmoothing={0.2}
          intensity={1.2}
          mipmapBlur // Creamy, artifact-free glow
        />

        {/* 3. Lens Imperfections */}
        <ChromaticAberration
          offset={[0.0015, 0.0015]}
          radialModulation={false}
          modulationOffset={0.15}
        />

        {/* 4. Cinematic Vignette */}
        <Vignette eskil={false} offset={0.1} darkness={0.7} />

        {/* 5. ACES Filmic Tone Mapping (Always near the end of chain) */}
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
};
```

---

## 3. Essential Effects Guide

### 1. Bloom & SelectiveBloom
- **`Bloom`**: Glows any pixels brighter than `luminanceThreshold`.
  - Always enable **`mipmapBlur={true}`** for modern physical blur instead of grainy kernel blur.
- **`SelectiveBloom`**: Isolates the glow to specific objects, regardless of brightness:
  ```tsx
  import { SelectiveBloom } from "@react-three/postprocessing";

  <SelectiveBloom
    selection={[glowingGemRef, neonSwordRef]}
    lights={[lightRef]}
    luminanceThreshold={0}
    intensity={2}
    mipmapBlur
  />
  ```

### 2. Ambient Occlusion (`N8AO`)
`N8AO` is an ultra-fast, temporally stable screen-space ambient occlusion algorithm:
```tsx
import { N8AO } from "@react-three/postprocessing";

<N8AO
  intensity={2.5}
  radius={0.5}
  color="black"
  distanceFalloff={1.0}
  aoRadius={1.0}
/>
```

### 3. Depth of Field (Bokeh Camera Blur)
Simulates real camera aperture and focal depth:
```tsx
import { DepthOfField } from "@react-three/postprocessing";

<DepthOfField
  focusDistance={0.02} // Focus distance (normalized 0 to 1)
  focalLength={0.15}   // Focal length
  bokehScale={4}       // Bokeh blur scale
/>
```

### 4. God Rays (Crepuscular Volumetric Rays)
Projects rays of light radiating from an emissive source mesh:
```tsx
import { GodRays } from "@react-three/postprocessing";
import { useRef } from "react";

function SunScene() {
  const sunMesh = useRef(null!);

  return (
    <>
      <mesh ref={sunMesh} position={[0, 5, -10]}>
        <sphereGeometry args={[2]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>

      <EffectComposer>
        <GodRays
          sun={sunMesh}
          decay={0.94}
          weight={0.6}
          exposure={0.6}
          samples={60}
        />
      </EffectComposer>
    </>
  );
}
```

### 5. Outlines & Selection Highlights
Draws highlighted silhouette borders around selected objects:
```tsx
import { Outline } from "@react-three/postprocessing";

<Outline
  selection={[heroCharacterRef]}
  visibleEdgeColor="#38bdf8"
  hiddenEdgeColor="#0284c7"
  edgeStrength={5}
  width={1024}
/>
```

---

## 4. Custom Post-Processing Shaders

You can write custom GLSL effects by extending the `Effect` class:

```tsx
import { Effect, BlendFunction } from "postprocessing";
import { Uniform } from "three";
import { wrapEffect } from "@react-three/postprocessing";

const fragmentShader = /* glsl */ `
  uniform float uDistortion;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 distortedUv = uv + sin(uv.y * 20.0) * uDistortion;
    outputColor = texture2D(inputBuffer, distortedUv);
  }
`;

class CustomWaveEffectImpl extends Effect {
  constructor({ distortion = 0.02 } = {}) {
    super("CustomWaveEffect", fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([["uDistortion", new Uniform(distortion)]]),
    });
  }
}

// Wrap for React Three Fiber JSX
export const CustomWaveEffect = wrapEffect(CustomWaveEffectImpl);
```

---

## 5. Vanilla Three.js Setup (`postprocessing`)

```javascript
import { WebGLRenderer, PerspectiveCamera, Scene } from "three";
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  VignetteEffect,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";

// 1. Renderer without hardware MSAA
const renderer = new WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. Composer with multi-sampling
const composer = new EffectComposer(renderer, {
  multisampling: 4,
});

// 3. Render Pass
composer.addPass(new RenderPass(scene, camera));

// 4. Combined EffectPass (Multiple effects merged into 1 shader!)
const bloom = new BloomEffect({ luminanceThreshold: 0.8, mipmapBlur: true });
const vignette = new VignetteEffect({ darkness: 0.5 });
const toneMapping = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });

const effectPass = new EffectPass(camera, bloom, vignette, toneMapping);
composer.addPass(effectPass);

// 5. Render loop
function animate() {
  requestAnimationFrame(animate);
  composer.render();
}
```

---

## 6. Performance & Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Edges appear pixelated / jagged** | Three.js antialias doesn't work with postprocessing | Set `Canvas gl={{ antialias: false }}` and `<EffectComposer multisampling={4}>` or use `<SMAA />`. |
| **Colors look dark, washed out, or clipped** | Tone mapping applied in wrong order or double-applied | Ensure `<ToneMapping />` is at the end of the composer, and disable Three.js renderer tone mapping. |
| **Frame rate drops drastically** | Unnecessary passes enabled | Add `disableNormalPass` to `<EffectComposer>` when not using normal-dependent effects. |
| **Mobile devices crash or show black screen** | High MSAA or 32-bit float buffers unsupported | Set `multisampling={0}` on mobile and use HalfFloatType. |
| **Bloom looks noisy, square, or pixelated** | Using legacy kernel blur | Always enable `mipmapBlur` on `<Bloom>` and `<SelectiveBloom>`. |
