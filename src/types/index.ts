// 共通型定義の再エクスポート
export * from './common';
export * from './prefecture';

// 後方互換性のためのエイリアス
export type { RegionColors as PrefectureColors } from './common';
export type { MapRequest } from './common';
