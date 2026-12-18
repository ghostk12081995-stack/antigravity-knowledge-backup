import React from "react";
import { Canvas } from "@react-three/fiber";
import {
  AccumulativeShadows,
  Environment,
  Float,
  Lightformer,
  MeshReflectorMaterial,
  MeshTransmissionMaterial,
  OrbitControls,
  RandomizedLight,
  Sparkles,
} from "@react-three/drei";

function GlassBottle() {
  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 2.2, 32]} />
        <MeshTransmissionMaterial
          backside
          samples={16}
          resolution={256}
          transmission={1}
          roughness={0.1}
          thickness={0.8}
          ior={1.52}
          chromaticAberration={0.04}
          anisotropy={0.1}
          distortion={0.15}
          color="#38bdf8"
        />
      </mesh>
    </Float>
  );
}

export default function ProductShowcase() {
  return (
    <div style={{ width: "100%", height: "600px", background: "#050508" }}>
      <Canvas shadows camera={{ position: [0, 1.5, 4.5], fov: 45 }}>
        {/* Environment with custom lightformers */}
        <Environment preset="city">
          <Lightformer
            form="rect"
            intensity={2}
            position={[2, 3, 2]}
            scale={[5, 2, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            color="#ec4899"
            intensity={3}
            position={[-3, 1, -2]}
            scale={2}
          />
        </Environment>

        {/* 3D Bottle */}
        <GlassBottle />

        {/* Floating sparkles */}
        <Sparkles count={50} scale={6} size={2} speed={0.4} color="#38bdf8" />

        {/* High-fidelity soft shadows */}
        <AccumulativeShadows
          temporal
          frames={60}
          alphaTest={0.85}
          scale={10}
          position={[0, -0.6, 0]}
        >
          <RandomizedLight
            amount={8}
            radius={4}
            ambient={0.5}
            position={[5, 5, -10]}
            bias={0.001}
          />
        </AccumulativeShadows>

        {/* Glossy reflective floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.61, 0]}>
          <planeGeometry args={[20, 20]} />
          <MeshReflectorMaterial
            blur={[300, 100]}
            resolution={512}
            mixBlur={1}
            mixStrength={20}
            roughness={0.8}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#0b0d14"
            metalness={0.6}
            mirror={0.3}
          />
        </mesh>

        <OrbitControls makeDefault enableDamping minPolarAngle={0} maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
    </div>
  );
}
