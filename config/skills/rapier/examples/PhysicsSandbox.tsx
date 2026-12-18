import React, { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Physics,
  RigidBody,
  CuboidCollider,
  BallCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import { OrbitControls } from "@react-three/drei";

function Dominoes() {
  const count = 8;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <RigidBody
          key={i}
          position={[0, 1, i * 0.9]}
          colliders="cuboid"
          restitution={0.1}
          friction={0.6}
        >
          <mesh castShadow>
            <boxGeometry args={[1, 2, 0.2]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}

function BouncingSphere() {
  const sphereRef = useRef<RapierRigidBody>(null!);

  const kick = () => {
    sphereRef.current.applyImpulse({ x: 0, y: 8, z: -4 }, true);
  };

  return (
    <RigidBody
      ref={sphereRef}
      colliders="ball"
      position={[0, 4, 8]}
      restitution={0.8}
      friction={0.2}
      onClick={kick}
    >
      <mesh castShadow>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshStandardMaterial color="#ef4444" roughness={0.1} />
      </mesh>
    </RigidBody>
  );
}

export default function PhysicsSandbox() {
  return (
    <div style={{ width: "100%", height: "600px", background: "#0f172a" }}>
      <Canvas shadows camera={{ position: [6, 6, 12], fov: 50 }}>
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize={1024}
        />

        <Physics gravity={[0, -9.81, 0]}>
          <Dominoes />
          <BouncingSphere />

          {/* Static Ground Plane */}
          <RigidBody type="fixed" position={[0, -0.25, 4]}>
            <mesh receiveShadow>
              <boxGeometry args={[12, 0.5, 20]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </RigidBody>
        </Physics>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
