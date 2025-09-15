import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useWorldState } from '../stores/useWorldState';
import { ClusterVisualization } from './ClusterVisualization';

const Scene: React.FC = () => {
  const { configuration } = useWorldState();

  if (!configuration) return null;

  return (
    <>
      {/* Lighting setup for brilliant liquid plastic materials */}
      <ambientLight intensity={0.3} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4f46e5" />
      <pointLight position={[10, -10, 10]} intensity={0.5} color="#06b6d4" />
      
      {/* Environment for reflections */}
      <Environment preset="studio" />
      
      {/* Render all levels and their clusters */}
      {configuration.extension.levels.map((level, levelIndex) => 
        level.levelParameters.enabled && (
          <group key={level.uuid} position={[0, levelIndex * 3, 0]}>
            {level.clusters.map((cluster) => (
              <ClusterVisualization 
                key={cluster.uuid} 
                cluster={cluster} 
                level={levelIndex}
              />
            ))}
          </group>
        )
      )}
      
      {/* Background level if specified */}
      {configuration.extension.backgroundLevel && (
        <group position={[0, -10, 0]} scale={[2, 2, 2]}>
          {/* Render background level elements */}
        </group>
      )}
      
      {/* Ground plane */}
      <mesh position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshPhysicalMaterial 
          color="#1e293b"
          roughness={0.8}
          metalness={0.1}
          transparent
          opacity={0.3}
        />
      </mesh>
    </>
  );
};

export const Scene3D: React.FC = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [15, 10, 15], fov: 75 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1
        }}
      >
        <PerspectiveCamera makeDefault position={[15, 10, 15]} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={50}
        />
        
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
};
