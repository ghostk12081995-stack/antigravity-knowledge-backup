# Rapier Joints, Raycasting & Collision Filters Reference

## 1. Collision Groups & Bitmasks

Rapier uses a 32-bit integer bitmask split into two 16-bit halves:
- High 16 bits: **Membership** (what group this collider belongs to).
- Low 16 bits: **Filter** (what groups this collider can interact with).

### Hex Bitmask Helper:
```typescript
/**
 * Create collision group bitmask
 * @param memberships Array of group indices (0-15)
 * @param filters Array of group indices to interact with (0-15)
 */
export function createCollisionGroup(memberships: number[], filters: number[]): number {
  let membershipBits = 0;
  for (const m of memberships) membershipBits |= 1 << m;

  let filterBits = 0;
  for (const f of filters) filterBits |= 1 << f;

  return (membershipBits << 16) | filterBits;
}

// Example:
// Layer 0: Player
// Layer 1: Enemies
// Layer 2: Bullets
const PLAYER_MASK = createCollisionGroup([0], [1, 2]); // Interacts with Enemies & Bullets
```

In `@react-three/rapier`:
```tsx
<RigidBody collisionGroups={PLAYER_MASK}>
  <CapsuleCollider args={[0.5, 0.3]} />
</RigidBody>
```

---

## 2. Raycasting (`world.castRay`)

```typescript
import { useRapier } from "@react-three/rapier";
import * as THREE from "three";

export function useRaycaster() {
  const { world, rapier } = useRapier();

  const checkLineOfSight = (from: THREE.Vector3, to: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const maxToi = dir.length();
    dir.normalize();

    const ray = new rapier.Ray(from, dir);
    const hit = world.castRay(ray, maxToi, true);

    if (hit) {
      console.log("Ray hit collider at distance:", hit.toi);
      return false; // Obstructed
    }
    return true; // Clear line of sight
  };

  return { checkLineOfSight };
}
```

---

## 3. Joint Hooks Quick Reference

```tsx
import {
  useRevoluteJoint, // 1 rotational axis (hinge, door, wheel)
  usePrismaticJoint, // 1 translational axis (elevator, piston)
  useFixedJoint,     // completely locked (rigid weld)
  useSphericalJoint, // 3 rotational axes (ball and socket, shoulder)
  useRopeJoint,      // max distance limit
  useSpringJoint,    // distance spring with stiffness & damping
} from "@react-three/rapier";
```
