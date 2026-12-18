import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Html,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";

// Interactive 3D Interactive Gem
function GemMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  // Transient 60fps frame rotation without re-rendering React state
  useFrame((_, delta) => {
    meshRef.current.rotation.y += delta * 0.5;
    meshRef.current.rotation.x += delta * 0.2;
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh
        ref={meshRef}
        scale={clicked ? 1.4 : 1.2}
        onClick={(e) => {
          e.stopPropagation();
          setClicked(!clicked);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <octahedronGeometry args={[1, 2]} />
        <meshPhysicalMaterial
          color={hovered ? "#ec4899" : "#6366f1"}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9} // Glass-like transmission
          thickness={1.2}
          ior={1.5}
        />

        {/* 3D In-Scene HTML Tag */}
        {hovered && (
          <Html position={[0, 1.4, 0]} center distanceFactor={8}>
            <div
              style={{
                background: "rgba(0, 0, 0, 0.75)",
                color: "#ffffff",
                padding: "6px 12px",
                borderRadius: "8px",
                fontSize: "14px",
                whiteSpace: "nowrap",
                border: "1px solid rgba(255, 255, 255, 0.2)",
              }}
            >
              Click to toggle scale
            </div>
          </Html>
        )}
      </mesh>
    </Float>
  );
}

export default function SceneDemo() {
  return (
    <div style={{ width: "100%", height: "600px", background: "#0a0a0c" }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.5, 4], fov: 50 }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 4]} intensity={1.5} castShadow />

        <GemMesh />

        {/* Soft floor shadow */}
        <ContactShadows
          position={[0, -1.2, 0]}
          opacity={0.7}
          scale={10}
          blur={2}
          far={4}
        />

        {/* HDRI lighting reflection */}
        <Environment preset="city" />

        {/* User Camera Orbiting */}
        <OrbitControls
          makeDefault
          enableDamping
          maxPolarAngle={Math.PI / 2 + 0.1}
        />
      </Canvas>
    </div>
  );
}
