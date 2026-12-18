# Drei Materials & Shaders Quick Reference

## 1. Physical & Effect Materials

| Material | What It Does | Key Parameters |
| :--- | :--- | :--- |
| `<MeshTransmissionMaterial>` | True physical glass / acrylic with chromatic aberration and roughness blur | `transmission`, `thickness`, `roughness`, `ior`, `chromaticAberration`, `anisotropy`, `distortion`, `temporalDistortion`, `samples`, `resolution` |
| `<MeshReflectorMaterial>` | Blurred or sharp real-time ground/floor reflections | `blur`, `resolution`, `mixBlur`, `mixStrength`, `roughness`, `depthScale`, `minDepthThreshold`, `mirror` |
| `<MeshRefractionMaterial>` | Fast raymarching refraction for diamonds and gemstones | `bounces`, `ior`, `fresnel`, `aberration`, `fastChroma` |
| `<MeshPortalMaterial>` | Inter-dimensional portal texture looking into an isolated sub-scene | `blend`, `blur`, `resolution` |
| `<MeshDistortMaterial>` | Perlin noise vertex distortion | `distort`, `speed` |
| `<MeshWobbleMaterial>` | Jelly-like wobble vertex animation | `factor`, `speed` |
| `<MeshDiscardMaterial>` | Discards rendering while maintaining raycasting or shadow casting | N/A |
| `<PointMaterial>` | Antialiased round points for particle systems | `size`, `sizeAttenuation`, `color`, `alphaTest` |

---

## 2. Abstractions & Helpers

| Component | Description |
| :--- | :--- |
| `<Outlines>` | Cartoon/anime edge outlines on any mesh (`thickness`, `color`, `angle`) |
| `<GradientTexture>` | Generates a 1D gradient canvas texture (`stops`, `colors`, `size`) |
| `<VideoTexture>` | Plays HTML5 video as a texture |
| `<AsciiRenderer>` | Retro terminal ASCII text effect over the entire canvas |
| `<Billboard>` | Makes child meshes always face the camera |
| `<Sparkles>` | Floating magical dust/particles in a box |
| `<Cloud>` & `<Sky>` | Volumetric clouds and realistic atmospheric sky |
