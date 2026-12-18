---
name: rapier
description: Master the Rapier physics engine (Rust, WebAssembly, TypeScript, and React Three Fiber). Use when implementing 2D/3D physics simulations, rigid bodies, colliders, joints, raycasting, character controllers, collision filtering, and using @dimforge/rapier3d, @dimforge/rapier3d-compat, or @react-three/rapier.
---

# Rapier Physics Master Skill (2D & 3D)

Rapier is a high-performance, deterministic 2D and 3D physics engine written in Rust by Dimforge, compiled to WebAssembly for JavaScript/TypeScript, and officially integrated with React Three Fiber via `@react-three/rapier`.

---

## 1. Core Architecture & Mental Model

### RigidBody vs. Collider Separation
Rapier strictly decouples dynamic behavior from geometric shapes:
- **`RigidBody`**: Controls mass, inertia, position, linear/angular velocity, damping, and responds to gravity and forces. A rigid body has **no shape or volume** by itself.
- **`Collider`**: Attached to a `RigidBody` to define its physical shape, friction, restitution (bounciness), and collision boundary.
- **Optimization Tip**: A single `RigidBody` can hold **multiple colliders** (compound shape). This is far faster than connecting multiple bodies with fixed joints.

### Rigid Body Types
1. **Dynamic** (default): Fully simulated by physics. Responds to gravity, collisions, and applied impulses.
2. **Fixed**: Static and unmovable (floors, walls, terrain). Zero computational cost during resting state.
3. **KinematicPositionBased**: Controlled directly by script code (`setNextKinematicTranslation`). Unaffected by gravity or physical forces, but pushes dynamic bodies out of its way (elevators, moving platforms).
4. **KinematicVelocityBased**: Driven by setting linear and angular velocities directly.

---

## 2. React Three Fiber Integration (`@react-three/rapier`)

### Installation
```bash
npm install @react-three/fiber @react-three/rapier three
```

### Basic Physics Scene Setup
```tsx
import { Canvas } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";
import { OrbitControls } from "@react-three/drei";

export const PhysicsScene = () => {
  return (
    <Canvas camera={{ position: [0, 5, 10], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} castShadow />

      {/* Physics World Container */}
      <Physics gravity={[0, -9.81, 0]} timeStep="vary">
        {/* Dynamic Bouncing Cube */}
        <RigidBody
          colliders="cuboid"
          restitution={0.7} // Bounciness (0 = no bounce, 1 = elastic)
          friction={0.3}
          position={[0, 4, 0]}
        >
          <mesh castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#6366f1" />
          </mesh>
        </RigidBody>

        {/* Static Ground Floor */}
        <RigidBody type="fixed" position={[0, -0.5, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[20, 1, 20]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </RigidBody>
      </Physics>

      <OrbitControls />
    </Canvas>
  );
};
```

---

## 3. Collider Shapes & Dimensions

> [!CRITICAL]
> **The Half-Extents Gotcha**: In Rapier, cuboids take **half-extents** (`args={[hx, hy, hz]}`), while Three.js `BoxGeometry` takes **full extents** (`args={[width, height, depth]}`).  
> For a $2 \times 4 \times 6$ box $\rightarrow$ `<CuboidCollider args={[1, 2, 3]} />`.

### Standalone Collider Types
```tsx
// Cuboid: [halfX, halfY, halfZ]
<CuboidCollider args={[0.5, 0.5, 0.5]} />

// Ball: [radius]
<BallCollider args={[0.5]} />

// Capsule: [halfHeight, radius]
<CapsuleCollider args={[0.75, 0.5]} />

// Cylinder: [halfHeight, radius]
<CylinderCollider args={[1, 0.5]} />
```

### Automatic Colliders (`colliders` prop on `<RigidBody>`)
- `colliders="cuboid"`: Bounding box cuboid around mesh.
- `colliders="ball"`: Bounding sphere.
- `colliders="hull"`: Convex hull wrapping mesh geometry.
- `colliders="trimesh"`: Exact triangle mesh.  
  > [!WARNING]
  > **Trimesh colliders should ONLY be used on `type="fixed"` static bodies** (e.g. complex terrain/architecture). Using dynamic trimeshes is extremely expensive and causes physical interpenetration glitches.
- `colliders={false}`: Disables auto-collider; allows custom nested `<CuboidCollider>`, etc.

---

## 4. Applying Forces, Impulses & Torques

Access the underlying Rapier `RigidBody` instance via `ref`:

```tsx
import { useRef } from "react";
import { RapierRigidBody, RigidBody } from "@react-three/rapier";

export const InteractiveBall = () => {
  const bodyRef = useRef<RapierRigidBody>(null!);

  const jump = () => {
    // Apply an instantaneous upward impulse
    bodyRef.current.applyImpulse({ x: 0, y: 5, z: 0 }, true);

    // Apply spin
    bodyRef.current.applyTorqueImpulse({ x: 0, y: 0.5, z: 0 }, true);
  };

  return (
    <RigidBody ref={bodyRef} colliders="ball" onClick={jump}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#ec4899" />
      </mesh>
    </RigidBody>
  );
};
```

---

## 5. Collision Events & Trigger Sensors

### Collision Callbacks
```tsx
<RigidBody
  onCollisionEnter={({ other, manifold }) => {
    console.log("Hit body:", other.rigidBodyObject?.name);
  }}
  onCollisionExit={() => console.log("Left contact")}
/>
```

### Sensor / Trigger Volumes
Sensors detect overlap events without generating physical collision response forces:
```tsx
<RigidBody type="fixed">
  {/* Checkpoint / Collectible coin trigger volume */}
  <CuboidCollider
    sensor
    args={[1, 1, 1]}
    onIntersectionEnter={({ other }) => {
      console.log("Player entered checkpoint zone!");
    }}
  />
</RigidBody>
```

---

## 6. Joints & Articulated Physics

Rapier connects rigid bodies with realistic physics joints:

| Joint Hook (`@react-three/rapier`) | Physical Real-World Model |
| :--- | :--- |
| **`useRevoluteJoint(body1, body2, [[x,y,z], [x,y,z], [ax,ay,az]])`** | Door hinge, wheel axle, pendulum |
| **`usePrismaticJoint(body1, body2, [[x,y,z], [x,y,z], [ax,ay,az]])`** | Sliding drawer, piston, shock absorber |
| **`useSphericalJoint(body1, body2, [[x,y,z], [x,y,z]])`** | Ball-and-socket (ragdoll shoulder/hip) |
| **`useFixedJoint(body1, body2, ...)`** | Rigid weld between two bodies |

```tsx
import { useRef } from "react";
import { RapierRigidBody, RigidBody, useRevoluteJoint } from "@react-three/rapier";

export const SwingingHinge = () => {
  const anchor = useRef<RapierRigidBody>(null!);
  const door = useRef<RapierRigidBody>(null!);

  // Hinge rotating around the Y-axis [0, 1, 0]
  useRevoluteJoint(anchor, door, [
    [0, 0, 0],       // Anchor joint origin
    [-1, 0, 0],      // Door joint offset
    [0, 1, 0],       // Rotation axis
  ]);

  return (
    <>
      <RigidBody ref={anchor} type="fixed" position={[0, 3, 0]} />
      <RigidBody ref={door} position={[1, 3, 0]}>
        <mesh><boxGeometry args={[2, 1, 0.1]} /></mesh>
      </RigidBody>
    </>
  );
};
```

---

## 7. Kinematic Character Controller

For games and first-person walkthroughs, standard dynamic physics causes characters to tilt or slide downhill. Rapier’s `KinematicCharacterController` handles stair-climbing and ground-snapping cleanly:

```tsx
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RapierRigidBody, RigidBody, useRapier } from "@react-three/rapier";
import * as THREE from "three";

export const Character = () => {
  const rbRef = useRef<RapierRigidBody>(null!);
  const { world } = useRapier();
  const controllerRef = useRef<any>(null);

  useEffect(() => {
    // Offset skin thickness
    const controller = world.createCharacterController(0.01);
    controller.enableAutostep(0.5, 0.2, true); // Automatically step over stairs up to 0.5m
    controller.enableSnapToGround(0.3);        // Snaps to slopes, stops floating
    controllerRef.current = controller;

    return () => world.removeCharacterController(controller);
  }, [world]);

  useFrame((_, delta) => {
    if (!rbRef.current || !controllerRef.current) return;

    const controller = controllerRef.current;
    const collider = rbRef.current.collider(0);

    // Apply movement + gravity vector
    const desiredMove = new THREE.Vector3(0, -9.81 * delta, 0);
    controller.computeColliderMovement(collider, desiredMove);

    const corrected = controller.computedMovement();
    const curPos = rbRef.current.translation();

    rbRef.current.setNextKinematicTranslation({
      x: curPos.x + corrected.x,
      y: curPos.y + corrected.y,
      z: curPos.z + corrected.z,
    });
  });

  return (
    <RigidBody ref={rbRef} type="kinematicPositionBased" colliders={false} position={[0, 2, 0]}>
      <CapsuleCollider args={[0.5, 0.3]} />
    </RigidBody>
  );
};
```

---

## 8. Vanilla JavaScript & WASM API (`@dimforge/rapier3d-compat`)

```javascript
import RAPIER from "@dimforge/rapier3d-compat";

// 1. Initialize WASM binary
await RAPIER.init();

// 2. Create World with gravity
const gravity = { x: 0.0, y: -9.81, z: 0.0 };
const world = new RAPIER.World(gravity);

// 3. Create Ground Body & Collider
const groundDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(0, -1, 0);
const groundBody = world.createRigidBody(groundDesc);
const groundColliderDesc = RAPIER.ColliderDesc.cuboid(10.0, 1.0, 10.0);
world.createCollider(groundColliderDesc, groundBody);

// 4. Create Dynamic Sphere
const ballDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 5, 0);
const ballBody = world.createRigidBody(ballDesc);
const ballColliderDesc = RAPIER.ColliderDesc.ball(0.5).setRestitution(0.7);
world.createCollider(ballColliderDesc, ballBody);

// 5. Game Loop Step
function step() {
  world.step();
  const position = ballBody.translation();
  requestAnimationFrame(step);
}
```

---

## 9. Performance & Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Objects pass through floors at high speed** | Fast movement tunnels past thin collider | Enable Continuous Collision Detection: `<RigidBody ccd />`. |
| **Massive FPS drop with complex meshes** | Dynamic trimesh collider used | Never use trimesh on dynamic bodies. Use `colliders="hull"` or compound primitives. |
| **Object falls through world at startup** | Static ground loaded after dynamic objects | Ensure ground colliders mount before or alongside falling items. |
| **Character floats after walking down a ramp** | Gravity hasn't pulled character down | Enable ground snapping on character controller: `enableSnapToGround(0.3)`. |
| **Collider is twice as large as expected** | Forgot Rapier uses half-extents | Divide box dimensions by 2: `args={[w/2, h/2, d/2]}`. |
