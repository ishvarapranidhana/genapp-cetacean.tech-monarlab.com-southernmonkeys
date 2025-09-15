import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Grid, Stats } from '@react-three/drei';
import * as THREE from 'three';
import { useWorldState } from '../stores/useWorldState';
import { ClusterVisualization } from './ClusterVisualization';

// Enhanced lighting component for brilliant liquid plastic materials
const LiquidPlasticLighting: React.FC = () => {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const { animationSpeed } = useWorldState();
  
  useFrame((state) => {
    if (lightRef.current && animationSpeed > 0) {
      // Dynamic light movement for realistic reflections
      const time = state.clock.elapsedTime * animationSpeed;
      lightRef.current.position.x = 12 + Math.sin(time * 0.5) * 3;
      lightRef.current.position.z = 8 + Math.cos(time * 0.3) * 3;
    }
  });
  
  return (
    <>
      {/* Enhanced ambient lighting */}
      <ambientLight intensity={0.4} color="#f8fafc" />
      
      {/* Primary directional light with subtle animation */}
      <directionalLight 
        ref={lightRef}
        position={[12, 20, 8]} 
        intensity={1.5} 
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-far={60}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0001}
      />
      
      {/* Accent lights for brilliant plastic reflections */}
      <pointLight position={[-20, 15, -15]} intensity={0.8} color="#4f46e5" />
      <pointLight position={[20, -8, 15]} intensity={0.8} color="#06b6d4" />
      <pointLight position={[0, 25, 0]} intensity={0.6} color="#f59e0b" />
      
      {/* Rim lighting for depth */}
      <spotLight
        position={[0, 30, 20]}
        angle={0.8}
        penumbra={0.6}
        intensity={0.7}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
    </>
  );
};

const Scene: React.FC = () => {
  const { configuration, clusterSeparation } = useWorldState();

  if (!configuration) return null;

  return (
    <>
      {/* Enhanced lighting system */}
      <LiquidPlasticLighting />
      
      {/* Premium environment for brilliant reflections */}
      <Environment 
        preset="city"
        background={false}
        environmentIntensity={0.6}
      />
      
      {/* Spatial reference grid */}
      <Grid
        infiniteGrid
        cellSize={clusterSeparation / 3}
        cellThickness={0.6}
        cellColor="#ffffff"
        sectionSize={clusterSeparation}
        sectionThickness={1.2}
        sectionColor="#4f46e5"
        fadeDistance={clusterSeparation * 6}
        fadeStrength={1.5}
        followCamera={false}
      />
      
      {/* World origin indicator */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.4}
          roughness={0.1}
          metalness={0.9}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
        />
      </mesh>
      
      {/* Render levels with circular cluster arrangement */}
      {configuration.extension.levels.map((level, levelIndex) => 
        level.levelParameters.enabled && (
          <group key={level.uuid} position={[0, levelIndex * 4, 0]}>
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
      
      {/* Premium ground plane */}
      <mesh position={[0, -12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshPhysicalMaterial 
          color="#0f1419"
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.6}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          reflectivity={0.9}
          ior={1.8}
        />
      </mesh>
    </>
  );
};

export const Scene3D: React.FC = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows="soft"
        camera={{ position: [25, 18, 25], fov: 50 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.4,
          shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap } as any,
          pixelRatio: Math.min(window.devicePixelRatio, 2),
          alpha: false
        }}
      >
        <PerspectiveCamera makeDefault position={[25, 18, 25]} fov={50} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={100}
          maxPolarAngle={Math.PI * 0.8}
          minPolarAngle={Math.PI * 0.05}
          enableDamping={true}
          dampingFactor={0.06}
          autoRotate={false}
          autoRotateSpeed={0.3}
          target={[0, 0, 0]}
        />
        
        {/* Performance stats */}
        <Stats showPanel={0} className="stats" />
        
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
};
