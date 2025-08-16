// 共通の地図生成関連型定義

// 色情報を格納するインターフェース（汎用）
export interface RegionColors {
  [regionName: string]: string;
}

// 地図生成の設定を格納するインターフェース
export interface MapConfig {
  width: number;
  height: number;
  backgroundColor: string;
  strokeColor: string;
  strokeWidth: number;
  defaultFillColor: string;
}

// 色設定オプション
export interface ColorConfig {
  backgroundColor?: string;  // 背景色（background/bg）
  borderColor?: string;      // 境界線色（border）
  defaultColor?: string;     // デフォルト塗りつぶし色（default）
}

// 生成オプションを格納するインターフェース
export interface GenerationOptions {
  format: 'svg' | 'png';
  quality?: number;
  width?: number;
  height?: number;
  autoZoom?: boolean; // 色付きエリアの自動ズーム
  zoomMargin?: number; // ズーム時のマージン（%）
  colors?: ColorConfig; // 色設定
}

// サーバー設定インターフェース
export interface ServerConfig {
  port: number;
  host: string;
  nodeEnv: 'development' | 'production' | 'test';
  cacheEnabled: boolean;
  cacheTtl: number;
  defaultQuality: number;
  maxWidth: number;
  maxHeight: number;
  logLevel: string;
}

// レスポンス形式
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// 画像サイズ
export interface ImageSize {
  width: number;
  height: number;
}

// キャッシュキー生成用
export interface CacheKey {
  regionColors: RegionColors;
  format: string;
  quality: number;
  size: string;
}

// 地域データの基底インターフェース
export interface BaseRegionData {
  name: string;
  code: string;
  path: string;
  centroid: [number, number];
}

// Express.js Request拡張
import { Request } from 'express';

export interface MapRequest extends Request {
  regionColors?: RegionColors;
  options?: GenerationOptions;
}

