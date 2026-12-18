# Post-Processing Effects Catalog

## 1. Cinematic & Camera Effects

| Effect | Primary Use | Performance Cost | Key Properties |
| :--- | :--- | :--- | :--- |
| `<Bloom>` | Emissive glows & neon lights | Low (with `mipmapBlur`) | `intensity`, `luminanceThreshold`, `luminanceSmoothing`, `mipmapBlur` |
| `<SelectiveBloom>` | Isolates glow to specific objects | Low-Medium | `selection`, `lights`, `intensity`, `luminanceThreshold` |
| `<N8AO>` | Ambient occlusion & contact shadows | Medium | `intensity`, `radius`, `distanceFalloff`, `aoRadius` |
| `<DepthOfField>` | Bokeh depth blur | High | `focusDistance`, `focalLength`, `bokehScale` |
| `<ToneMapping>` | ACES Filmic HDR to LDR grading | Very Low | `mode={ToneMappingMode.ACES_FILMIC}` |
| `<Vignette>` | Darkened camera lens edges | Very Low | `offset`, `darkness`, `eskil` |
| `<ChromaticAberration>` | RGB color fringing | Very Low | `offset`, `radialModulation` |

---

## 2. Stylized, Retro & Sci-Fi Effects

| Effect | Primary Use | Key Properties |
| :--- | :--- | :--- |
| `<Glitch>` | Digital cyber glitch artifacting | `mode={GlitchMode.SPORADIC}`, `delay`, `duration`, `strength` |
| `<GodRays>` | Volumetric sun rays from mesh | `sun`, `decay`, `weight`, `exposure`, `samples` |
| `<Outline>` | Highlighted edge outlines | `selection`, `visibleEdgeColor`, `hiddenEdgeColor`, `edgeStrength` |
| `<Noise>` | Analog film grain | `opacity`, `premultiply`, `blendFunction` |
| `<Pixelation>` | Retro 8-bit / 16-bit pixel scaling | `granularity` |
| `<Scanline>` | CRT TV display lines | `density`, `scrollSpeed` |
| `<ShockWave>` | Radial shockwave ripples | `center`, `speed`, `maxRadius`, `waveSize`, `amplitude` |

---

## 3. Recommended Pass Ordering

1. **Ambient Occlusion (`N8AO` / `SSAO`)**: First in chain so geometric depth/normals are clean.
2. **GodRays / Volumetric Effects**.
3. **Bloom / SelectiveBloom**: Applied before color degradation.
4. **Distortion & Imperfections**: `ChromaticAberration`, `Noise`, `Glitch`.
5. **Vignette**.
6. **ToneMapping (`ACES_FILMIC`)**: Always near the very end so dynamic range maps correctly to display.
7. **Antialiasing (`SMAA` / `FXAA`)**: Final pass if `multisampling={0}`.
