import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  N8AO,
  Vignette,
  ToneMapping,
  ChromaticAberration,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";

function NeonStructure() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    meshRef.current.rotation.y += delta * 0.4;
    meshRef.current.rotation.z += delta * 0.2;
  });

  return (
    <Float speed={2} rotationIntensity={0.5}>
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1, 0.35, 128, 32]} />
        <meshStandardMaterial
          color="#1e1b4b"
          roughness={0.2}
          metalness={0.8}
          emissive="#38bdf8"
          emissiveIntensity={2.5} // High emissive triggers bloom threshold
        />
      </mesh>
    </Float>
  );
}

export default function CinematicComposer() {
  return (
    <div style={{ width: "100%", height: "600px", background: "#05070f" }}>
      <Canvas
        gl={{ antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5], fov: 50 }}
      >
        <ambientLight intensity={0.2} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />

        <NeonStructure />

        {/* Floor for Ambient Occlusion contact */}
        <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Post-Processing Pipeline */}
        <EffectComposer multisampling={4} disableNormalPass={false}>
          {/* Ambient Occlusion */}
          <N8AO intensity={2} radius={0.8} />

          {/* Glowing Bloom */}
          <Bloom
            luminanceThreshold={1.2}
            luminanceSmoothing={0.3}
            intensity={1.5}
            mipmapBlur
          />

          {/* Subtle Chromatic Aberration */}
          <ChromaticAberration offset={[0.0012, 0.0012]} />

          {/* Vignette */}
          <Vignette eskil={false} offset={0.15} darkness={0.7} />

          {/* Film Tone Mapping */}
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
