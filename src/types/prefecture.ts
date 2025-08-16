import { BaseRegionData, RegionColors } from './common';

// 都道府県の色情報を格納するインターフェース
export interface PrefectureColors extends RegionColors {}

// 都道府県のパスデータを格納するインターフェース
export interface PrefecturePathData extends BaseRegionData {
  name: string;
  code: string;
  path: string;
  centroid: [number, number];
}

