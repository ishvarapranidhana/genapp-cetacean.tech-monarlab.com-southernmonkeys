export interface Extension {
  id: string;
  backgroundObject?: InkexObject;
  backgroundLevel?: Level;
  levels: Level[];
  generalParameters: GeneralParameters;
}

export interface Level {
  uuid: string;
  name: string;
  levelType: LevelType;
  clusters: Cluster[];
  levelParameters: LevelParameters;
}

export interface LevelType {
  uuid: string;
  name: string;
  type: 'shape' | 'localImage' | 'svg' | 'apiBasedImage' | 'llmBasedImage';
}

export interface Cluster {
  uuid: string;
  name: string;
  clusters: Cluster[];
  objects: InkexObject[];
  clusterParameters: ClusterParameters;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface ClusterParameters {
  minProximityBetweenInkexObjects: number;
  maxProximityBetweenInkexObjects: number;
  minProximityBetweenClusters: number;
  maxProximityBetweenClusters: number;
  isRotationHomogeneous: boolean;
  minObjectsPerCluster: number;
  maxObjectsPerCluster: number;
  minObjectsPerSubCluster: number;
  maxObjectsPerSubCluster: number;
}

export interface GeneralParameters {
  pagePaddingPercent: number;
}

export interface LevelParameters {
  enabled: boolean;
  sourceFolder: string;
  llmPrompt: string;
  apiRequestKeywords: string;
}

export interface InkexObject {
  uuid: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  type: 'shape' | 'localImage' | 'svg' | 'apiBasedImage' | 'llmBasedImage';
}

export interface Shape extends InkexObject {
  hasOutline: boolean;
  outlineMM: number;
  colorRGBA: [number, number, number, number];
  isFilled: boolean;
  shapeType: 'circle' | 'square' | 'triangle';
}

export interface LocalImage extends InkexObject {
  filename: string;
  url_or_path: string;
  provider_or_source: string;
  license: string;
}

export interface SVG extends InkexObject {
  filename: string;
  url_or_path: string;
  provider_or_source: string;
  license: string;
}

export interface APIBasedImage extends InkexObject {
  endpoint: string;
  api_key: string;
  url: string;
  timestamp: number;
}

export interface LLMBasedImage extends InkexObject {
  model: string;
  endpoint: string;
  prompt: string;
  filename: string;
  url_or_path: string;
  generatedImageUrl?: string;
}

export interface WorldConfiguration {
  extension: Extension;
  timestamp: number;
  frozen: boolean;
}
