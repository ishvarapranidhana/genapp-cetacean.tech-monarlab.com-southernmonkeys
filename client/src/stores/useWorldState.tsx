import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { WorldConfiguration, Extension, Level, Cluster, ClusterParameters, GeneralParameters, LevelParameters } from '../types/WorldTypes';
import { clusterGenerator, calculateOptimalSeparation } from '../utils/clusterGenerator';

interface WorldState {
  configuration: WorldConfiguration | null;
  isConfigPanelOpen: boolean;
  selectedLevel: number;
  selectedCluster: string | null;
  isGenerating: boolean;
  clusterSeparation: number;
  animationSpeed: number;
  
  // Actions
  setConfiguration: (config: WorldConfiguration) => void;
  updateGeneralParameters: (params: Partial<GeneralParameters>) => void;
  updateLevelParameters: (levelIndex: number, params: Partial<LevelParameters>) => void;
  updateClusterParameters: (clusterId: string, params: Partial<ClusterParameters>) => void;
  toggleConfigPanel: () => void;
  setSelectedLevel: (level: number) => void;
  setSelectedCluster: (clusterId: string | null) => void;
  freezeWorld: () => void;
  generateNewWorld: () => void;
  setIsGenerating: (generating: boolean) => void;
  setClusterSeparation: (separation: number) => void;
  setAnimationSpeed: (speed: number) => void;
  regenerateWithCircularClusters: () => void;
}

const createDefaultConfiguration = (): WorldConfiguration => ({
  extension: {
    id: crypto.randomUUID(),
    levels: Array.from({ length: 5 }, (_, i) => ({
      uuid: crypto.randomUUID(),
      name: `Level ${i + 1}`,
      levelType: {
        uuid: crypto.randomUUID(),
        name: 'Mixed',
        type: 'shape' as const
      },
      clusters: [],
      levelParameters: {
        enabled: true,
        sourceFolder: '',
        llmPrompt: 'Generate a beautiful abstract image with vibrant colors',
        apiRequestKeywords: 'abstract, colorful, artistic'
      }
    })),
    generalParameters: {
      pagePaddingPercent: 10
    }
  },
  timestamp: Date.now(),
  frozen: false
});

export const useWorldState = create<WorldState>()(
  subscribeWithSelector((set, get) => ({
    configuration: createDefaultConfiguration(),
    isConfigPanelOpen: true,
    selectedLevel: 0,
    selectedCluster: null,
    isGenerating: false,
    clusterSeparation: 15,
    animationSpeed: 1,

    setConfiguration: (config) => set({ configuration: config }),

    updateGeneralParameters: (params) => set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          extension: {
            ...state.configuration.extension,
            generalParameters: {
              ...state.configuration.extension.generalParameters,
              ...params
            }
          }
        }
      };
    }),

    updateLevelParameters: (levelIndex, params) => set((state) => {
      if (!state.configuration) return {};
      const levels = [...state.configuration.extension.levels];
      levels[levelIndex] = {
        ...levels[levelIndex],
        levelParameters: {
          ...levels[levelIndex].levelParameters,
          ...params
        }
      };
      return {
        configuration: {
          ...state.configuration,
          extension: {
            ...state.configuration.extension,
            levels
          }
        }
      };
    }),

    updateClusterParameters: (clusterId, params) => set((state) => {
      if (!state.configuration) return {};
      // Deep clone and update cluster parameters
      const updateClusterInLevel = (clusters: Cluster[]): Cluster[] => {
        return clusters.map(cluster => {
          if (cluster.uuid === clusterId) {
            return {
              ...cluster,
              clusterParameters: {
                ...cluster.clusterParameters,
                ...params
              }
            };
          }
          return {
            ...cluster,
            clusters: updateClusterInLevel(cluster.clusters)
          };
        });
      };

      const levels = state.configuration.extension.levels.map(level => ({
        ...level,
        clusters: updateClusterInLevel(level.clusters)
      }));

      return {
        configuration: {
          ...state.configuration,
          extension: {
            ...state.configuration.extension,
            levels
          }
        }
      };
    }),

    toggleConfigPanel: () => set((state) => ({ isConfigPanelOpen: !state.isConfigPanelOpen })),

    setSelectedLevel: (level) => set({ selectedLevel: level }),

    setSelectedCluster: (clusterId) => set({ selectedCluster: clusterId }),

    freezeWorld: () => set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          frozen: true,
          timestamp: Date.now()
        }
      };
    }),

    generateNewWorld: () => set((state) => {
      const newConfig = createDefaultConfiguration();
      
      // Auto-populate with initial clusters for enabled levels
      const updatedLevels = newConfig.extension.levels.map((level, index) => {
        if (level.levelParameters.enabled) {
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
          
          const clusters = clusterGenerator.generateClustersForLevel(
            defaultParams,
            3, // 3 clusters per level
            index,
            Math.max(5, Math.min(50, state.clusterSeparation)) // Clamp to 5-50 range
          );
          return { ...level, clusters };
        }
        return level;
      });
      
      return {
        configuration: {
          ...newConfig,
          extension: {
            ...newConfig.extension,
            levels: updatedLevels
          },
          timestamp: Date.now()
        }
      };
    }),

    setIsGenerating: (generating) => set({ isGenerating: generating }),

    setClusterSeparation: (separation: number) => set({ clusterSeparation: separation }),

    setAnimationSpeed: (speed: number) => set({ animationSpeed: speed }),

    regenerateWithCircularClusters: () => set((state) => {
      if (!state.configuration) return {};
      
      const enabledLevels = state.configuration.extension.levels.filter(l => l.levelParameters.enabled);
      const optimalSeparation = calculateOptimalSeparation(enabledLevels.length, state.clusterSeparation);
      
      const updatedLevels = clusterGenerator.generateClustersForEnabledLevels(
        state.configuration.extension.levels,
        optimalSeparation
      );

      return {
        configuration: {
          ...state.configuration,
          extension: {
            ...state.configuration.extension,
            levels: updatedLevels
          },
          timestamp: Date.now()
        }
      };
    })
  }))
);
