import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, Line, OrbitControls, useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
function GlassLayers() {
  const layers = useRef();
  useFrame(({ clock }) => {
    layers.current.rotation.y =
      0.32 + Math.sin(clock.elapsedTime * 0.45) * 0.22;
    layers.current.position.y = 2.3 + Math.sin(clock.elapsedTime * 0.75) * 0.12;
  });
  return (
    <group
      ref={layers}
      position={[-2.1, 2.3, -0.9]}
      rotation={[0.14, 0.32, -0.18]}
    >
      {["#a9a2fc", "#81dfed", "#bcf8d8"].map((tint, i) => (
        <RoundedBox
          key={tint}
          args={[1.26, 0.84, 0.085]}
          radius={0.085}
          position={[i * 0.08, i * 0.05, i * 0.18]}
        >
          <meshPhysicalMaterial
            color={tint}
            transparent
            opacity={0.42}
            metalness={0.26}
            roughness={0.14}
            clearcoat={1}
            depthWrite={false}
          />
        </RoundedBox>
      ))}
    </group>
  );
}
function Display() {
  const artwork = useTexture("/workspace-display.webp");
  artwork.colorSpace = SRGBColorSpace;
  return <mesh position={[0, 0, 0.078]}>
    <planeGeometry args={[3.1, 1.83]} />
    <meshBasicMaterial map={artwork} toneMapped={false} />
  </mesh>;
}
function Screen({ position = [0, 1, 0], rotation = [0, 0, 0], scale = 1, main = false }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <RoundedBox args={[3.3, 2.05, 0.13]} radius={0.09}>
        <meshStandardMaterial color="#11212e" metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[3.1, 1.83]} />
        <meshBasicMaterial color="#0a1824" />
      </mesh>
      {main ? <Display /> : Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-1.35, 0.65 - i * 0.15, 0.09]}>
          <mesh position={[0.08, 0, 0]}>
            <planeGeometry args={[0.15, 0.025]} />
            <meshBasicMaterial color="#4a6779" />
          </mesh>
          <mesh position={[0.4 + (i % 3) * 0.12, 0, 0]}>
            <planeGeometry args={[0.35 + (i % 3) * 0.24, 0.025]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#af9cff" : "#7df4d3"} />
          </mesh>
          <mesh position={[1.1 + (i % 2) * 0.14, 0, 0]}>
            <planeGeometry args={[0.25 + (i % 2) * 0.25, 0.025]} />
            <meshBasicMaterial color="#57768e" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[0.1, 0.45, 0.1]} />
        <meshStandardMaterial color="#547b8e" />
      </mesh>
      <mesh position={[0, -1.42, 0]}>
        <boxGeometry args={[0.8, 0.04, 0.5]} />
        <meshStandardMaterial color="#3c596b" />
      </mesh>
    </group>
  );
}
function Rig() {
  const group = useRef();
  useFrame(({ clock }) => {
    if (group.current)
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.06;
  });
  return (
    <group ref={group} rotation={[0, -0.38, 0]} position={[0, -0.15, 0]}>
      <RoundedBox args={[6, 0.16, 3.4]} radius={0.1} position={[0, -0.7, 0]}>
        <meshStandardMaterial
          color="#172a38"
          metalness={0.7}
          roughness={0.25}
        />
      </RoundedBox>
      <Line
        points={[
          [-3, -0.61, 1.7],
          [3, -0.61, 1.7],
          [3, -0.61, -1.7],
          [-3, -0.61, -1.7],
          [-3, -0.61, 1.7],
        ]}
        color="#63decf"
        lineWidth={1.4}
      />
      <Screen position={[0.1, 0.85, -0.7]} main />
      <Screen
        position={[-2.05, 0.45, -0.1]}
        rotation={[0, 0.5, 0]}
        scale={0.65}
      />
      <group position={[0.2, -0.56, 0.8]}>
        <RoundedBox args={[2.25, 0.08, 0.8]} radius={0.05}>
          <meshStandardMaterial color="#223d4b" />
        </RoundedBox>
        {Array.from({ length: 40 }, (_, i) => (
          <mesh
            key={i}
            position={[
              -0.95 + (i % 10) * 0.21,
              0.055,
              -0.24 + Math.floor(i / 10) * 0.16,
            ]}
          >
            <boxGeometry args={[0.16, 0.025, 0.11]} />
            <meshStandardMaterial
              color={i % 7 === 0 ? "#9e95cc" : "#5f8493"}
              emissive="#3c7a83"
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}
      </group>
      <RoundedBox
        args={[0.35, 0.12, 0.55]}
        radius={0.1}
        position={[1.85, -0.53, 0.8]}
      >
        <meshStandardMaterial color="#86a5ad" />
      </RoundedBox>
      <group position={[2.15, 0.1, -0.55]}>
        <RoundedBox args={[0.7, 1.4, 0.9]} radius={0.08}>
          <meshStandardMaterial
            color="#152432"
            metalness={0.5}
            roughness={0.3}
          />
        </RoundedBox>
        {[-0.29, 0.29].map((y, index) => (
          <group key={y} position={[0, y, 0.46]}>
            <mesh>
              <torusGeometry args={[0.205, 0.021, 8, 40]} />
              <meshBasicMaterial color={index ? "#82efdb" : "#b299ff"} />
            </mesh>
            {Array.from({length: 7}, (_, i) => (
              <mesh key={i} rotation={[0, 0, i * Math.PI * 2 / 7]}>
                <circleGeometry args={[0.169, 8, 0.18, 0.55]} />
                <meshStandardMaterial color="#507487" metalness={0.6} roughness={0.35} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <Float speed={1.7} rotationIntensity={0.4} floatIntensity={0.35}>
        <mesh position={[2.5, 2.2, -0.7]}>
          <icosahedronGeometry args={[0.4, 0]} />
          <meshStandardMaterial
            color="#99f5e0"
            wireframe
            emissive="#54a899"
            emissiveIntensity={0.6}
          />
        </mesh>
      </Float>
      <Float speed={1.3} floatIntensity={0.2}>
        <group position={[-2.1, 2.05, -0.8]}>
          <mesh>
            <boxGeometry args={[1.25, 0.48, 0.04]} />
            <meshStandardMaterial color="#182736" transparent opacity={0.85} />
          </mesh>
          <Line
            points={[
              [-0.45, 0, 0.04],
              [-0.15, 0, 0.04],
              [0, 0.12, 0.04],
              [0.2, -0.08, 0.04],
              [0.45, 0.08, 0.04],
            ]}
            color="#b9a4ff"
            lineWidth={2}
          />
        </group>
      </Float>
      <mesh position={[0, -0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.5, 3.515, 96]} />
        <meshBasicMaterial color="#376370" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}
export default function Workspace() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [3.9, 3.1, 7.3], fov: 38 }}
      gl={{ antialias: true, powerPreference: "low-power" }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 6, 4]} intensity={2} color="#b9fff2" />
      <pointLight position={[-3, 3, 2]} intensity={20} color="#9181ff" />
      <Rig />
      <GlassLayers />
      <OrbitControls
        target={[0, 0.68, 0]}
        enableDamping
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.8}
        maxPolarAngle={1.3}
        minAzimuthAngle={-0.45}
        maxAzimuthAngle={0.95}
      />
    </Canvas>
  );
}
