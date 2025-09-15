import * as THREE from 'three';
import { Cluster, ClusterParameters, InkexObject, Shape, LLMBasedImage } from '../types/WorldTypes';

export class ClusterGenerator {
  private generateRandomPosition(params: ClusterParameters, centerPos: THREE.Vector3, level: number): [number, number, number] {
    const radius = params.minProximityBetweenClusters + 
      Math.random() * (params.maxProximityBetweenClusters - params.minProximityBetweenClusters);
    
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 2 * level;
    
    return [
      centerPos.x + Math.cos(angle) * radius,
      centerPos.y + height,
      centerPos.z + Math.sin(angle) * radius
    ];
  }

  private generateRandomRotation(params: ClusterParameters): [number, number, number] {
    if (params.isRotationHomogeneous) {
      const baseRotation = Math.random() * Math.PI * 2;
      return [0, baseRotation, 0];
    }
    
    return [
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    ];
  }

  private createInkexObject(type: 'circle' | 'square' | 'triangle' | 'llm', position: [number, number, number]): InkexObject {
    const baseObject = {
      uuid: crypto.randomUUID(),
      position,
      rotation: [0, 0, 0] as [number, number, number],
      scale: [1, 1, 1] as [number, number, number]
    };

    if (type === 'llm') {
      const llmImage: LLMBasedImage = {
        ...baseObject,
        type: 'llmBasedImage',
        model: 'dall-e-3',
        endpoint: '/api/generate-image',
        prompt: 'A brilliant liquid plastic object with vibrant colors',
        filename: `llm_${baseObject.uuid}.png`,
        url_or_path: ''
      };
      return llmImage;
    }

    const shape: Shape = {
      ...baseObject,
      type: 'shape',
      hasOutline: true,
      outlineMM: 0.1,
      colorRGBA: [
        Math.random(),
        Math.random(),
        Math.random(),
        0.9
      ],
      isFilled: true,
      shapeType: type
    };

    return shape;
  }

  generateCluster(
    params: ClusterParameters, 
    centerPosition: THREE.Vector3, 
    level: number,
    maxLevels: number = 5
  ): Cluster {
    const cluster: Cluster = {
      uuid: crypto.randomUUID(),
      name: `Cluster L${level}`,
      clusters: [],
      objects: [],
      clusterParameters: params,
      position: [centerPosition.x, centerPosition.y, centerPosition.z],
      rotation: this.generateRandomRotation(params),
      scale: [1, 1, 1]
    };

    // Generate objects for this cluster
    const objectCount = params.minObjectsPerCluster + 
      Math.floor(Math.random() * (params.maxObjectsPerCluster - params.minObjectsPerCluster + 1));

    for (let i = 0; i < objectCount; i++) {
      const objectPosition = this.generateRandomPosition(params, centerPosition, level);
      const objectTypes: ('circle' | 'square' | 'triangle' | 'llm')[] = ['circle', 'square', 'triangle', 'llm'];
      const objectType = objectTypes[Math.floor(Math.random() * objectTypes.length)];
      
      cluster.objects.push(this.createInkexObject(objectType, objectPosition));
    }

    // Generate sub-clusters if we haven't reached max depth
    if (level < maxLevels) {
      const subClusterCount = params.minObjectsPerSubCluster + 
        Math.floor(Math.random() * (params.maxObjectsPerSubCluster - params.minObjectsPerSubCluster + 1));

      for (let i = 0; i < subClusterCount; i++) {
        const subClusterPos = new THREE.Vector3(
          ...this.generateRandomPosition(params, centerPosition, level + 1)
        );
        
        cluster.clusters.push(
          this.generateCluster(params, subClusterPos, level + 1, maxLevels)
        );
      }
    }

    return cluster;
  }

  generateClustersForLevel(params: ClusterParameters, count: number, level: number, clusterSeparation: number = 15): Cluster[] {
    const clusters: Cluster[] = [];
    
    if (count === 0) return clusters;
    
    // Arrange clusters in a circle around the origin (0, 0, 0)
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = clusterSeparation; // Use clusterSeparation instead of fixed radius
      
      const centerPos = new THREE.Vector3(
        Math.cos(angle) * radius,
        level * 3, // Better vertical separation
        Math.sin(angle) * radius
      );
      
      clusters.push(this.generateCluster(params, centerPos, level, 5));
    }
    
    return clusters;
  }

  // Generate clusters with dynamic repositioning for enabled levels
  generateClustersForEnabledLevels(
    levels: any[], 
    clusterSeparation: number = 15
  ): any[] {
    const enabledLevels = levels.filter(level => level.levelParameters.enabled);
    const updatedLevels = [...levels];
    
    enabledLevels.forEach((level, enabledIndex) => {
      const levelIndex = levels.findIndex(l => l.uuid === level.uuid);
      
      // Distribute enabled levels evenly in a circle
      const defaultParams = {
        minProximityBetweenInkexObjects: 2,
        maxProximityBetweenInkexObjects: 5,
        minProximityBetweenClusters: 8,
        maxProximityBetweenClusters: 15,
        isRotationHomogeneous: false,
        minObjectsPerCluster: 3,
        maxObjectsPerCluster: 8,
        minObjectsPerSubCluster: 1,
        maxObjectsPerSubCluster: 3
      };
      
      // Generate 3 clusters per enabled level, arranged in circle
      const clusters = this.generateClustersForLevel(
        defaultParams,
        3,
        enabledIndex,
        clusterSeparation
      );
      
      updatedLevels[levelIndex] = {
        ...updatedLevels[levelIndex],
        clusters
      };
    });
    
    return updatedLevels;
  }
}

export const clusterGenerator = new ClusterGenerator();

// Helper function to calculate optimal cluster separation
export const calculateOptimalSeparation = (enabledLevels: number, baseRadius: number = 15): number => {
  if (enabledLevels <= 1) return baseRadius;
  
  // Calculate separation to prevent cluster overlap
  const circumference = 2 * Math.PI * baseRadius;
  const minSeparation = circumference / (enabledLevels * 3); // 3 clusters per level
  
  return Math.max(baseRadius, minSeparation * 1.5); // Add 50% buffer
};
