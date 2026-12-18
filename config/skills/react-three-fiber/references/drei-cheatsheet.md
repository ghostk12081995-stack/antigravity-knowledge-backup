# Drei Components Cheatsheet (`@react-three/drei`)

## 1. Cameras & Controls

| Component | Description |
| :--- | :--- |
| `<OrbitControls>` | Trackball/orbit camera with inertia, limits, and smooth damping |
| `<CameraControls>` | Advanced camera rigging with smooth transitions and preset views |
| `<PerspectiveCamera>` | Declarative perspective camera with `makeDefault` prop |
| `<OrthographicCamera>` | Isometric / 2D perspective camera |
| `<ScrollControls>` | Creates virtual HTML scroll container synced to 3D canvas |

---

## 2. Lighting & Environment

| Component | Description |
| :--- | :--- |
| `<Environment>` | High-dynamic range (HDRI) realistic lighting with built-in presets (`"city"`, `"sunset"`, `"studio"`, `"forest"`) |
| `<ContactShadows>` | Realistic soft ambient occlusion floor shadows without heavy shadow maps |
| `<AccumulativeShadows>` | High-fidelity baked temporal soft shadows for product display |
| `<BakeShadows>` | Freezes shadow maps so lights don't recalculate shadows every frame |
| `<Sky>` | Procedural atmospheric skybox (turbidity, rayleigh, sunPosition) |
| `<Stars>` | Procedural night sky with twinkling stars |

---

## 3. Modifiers & Abstractions

| Component | Description |
| :--- | :--- |
| `<Float>` | Adds organic hovering/floating movement to any 3D child |
| `<Center>` | Automatically centers geometries/models at `[0, 0, 0]` |
| `<Html>` | Renders standard HTML inside the 3D scene (with 3D perspective occlusion) |
| `<Text>` | Fast signed-distance-field (SDF) 3D text |
| `<Text3D>` | Extruded mesh 3D geometry text (requires typeface font JSON) |
| `<MeshWobbleMaterial>` | Vertex shader that creates wobbling jelly-like effects |
| `<MeshReflectorMaterial>` | Real-time ground plane reflections |

---

## 4. Optimization & Scaling

| Component | Description |
| :--- | :--- |
| `<AdaptiveDpr>` | Lowers canvas resolution dynamically during camera movement |
| `<AdaptiveEvents>` | Disables raycast pointer events during movement |
| `<Instances>` / `<Instance>` | Batches hundreds or thousands of instances into 1 draw call |
| `<Preload>` | Pre-compiles all materials and shaders to prevent stutter on first view |
