export interface PrefectureColors {
  [prefectureName: string]: string;
}

export interface PrefecturePathData {
  name: string;
  code: string;
  path: string;
  centroid: [number, number];
}

export interface MapConfig {
  width: number;
  height: number;
  backgroundColor: string;
  strokeColor: string;
  strokeWidth: number;
  defaultFillColor: string;
}

export interface GenerationOptions {
  format: 'webp' | 'png' | 'svg';
  quality?: number;
  cache?: boolean;
}

export interface Env {
  CACHE: KVNamespace;
}
