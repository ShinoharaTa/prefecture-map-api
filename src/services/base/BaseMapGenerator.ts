import { RegionColors, GenerationOptions, MapConfig, BaseRegionData, ColorConfig } from '../../types/common';
import { 
  calculatePathBounds, 
  mergeBoundingBoxes, 
  addMarginWithOffset,
  boundingBoxToViewBox,
  BoundingBox 
} from '../../utils/pathBounds';

// 地図生成の基底抽象クラス
export abstract class BaseMapGenerator<T extends BaseRegionData> {
  protected defaultConfig: MapConfig = {
    width: 800,
    height: 600,
    backgroundColor: '#000000',
    strokeColor: '#666666',
    strokeWidth: 1,
    defaultFillColor: '#888888'
  };

  // 具象クラスで実装する必要があるメソッド
  protected abstract getRegionData(): T[];
  protected abstract getRegionByName(name: string): T | undefined;

  // SVG生成の共通ロジック
  async generateSVG(regionColors: RegionColors, options: GenerationOptions): Promise<string> {
    try {
      // カスタムサイズ対応
      let config = {
        ...this.defaultConfig,
        width: options.width || this.defaultConfig.width,
        height: options.height || this.defaultConfig.height,
      };

      // 動的色設定を適用
      config = this.applyColorConfig(config, options.colors);

      // viewBox計算
      let viewBox = this.getDefaultViewBox();

      // 自動ズーム機能：色付きエリアのみの表示
      if (options.autoZoom && Object.keys(regionColors).length > 0) {
        viewBox = this.calculateZoomedViewBox(regionColors, options.zoomMargin || 10);
      }

      // viewBoxの座標と寸法を取得（背景rectはviewBox全体をカバー）
      const [x, y, width, height] = viewBox.split(' ').map(Number);

      // 全地域のパス要素を生成
      const svgPaths = this.getRegionData().map(region => {
        const fillColor = regionColors[region.name] || config.defaultFillColor;
        return this.createPathElement(region, fillColor, config);
      }).join('\n    ');
      
      // 完全なSVG文字列を生成
      return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${config.width}" height="${config.height}">
  <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${config.backgroundColor}"/>
  <g id="regions">
    ${svgPaths}
  </g>
</svg>`;
    } catch (error) {
      throw new Error(`SVG生成中にエラーが発生しました: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // パス要素生成（子クラスでオーバーライド可能）
  protected createPathElement(region: T, fillColor: string, config: MapConfig): string {
    return `<path d="${region.path}" fill="${fillColor}" stroke="${config.strokeColor}" stroke-width="${config.strokeWidth}" data-region="${region.name}" data-code="${region.code}"/>`;
  }

  // デフォルトviewBox（子クラスで実装）
  protected abstract getDefaultViewBox(): string;

  // 色付き地域の境界ボックス計算
  protected calculateZoomedViewBox(regionColors: RegionColors, marginPercent: number): string {
    const coloredRegions = Object.keys(regionColors);
    const boundingBoxes: BoundingBox[] = [];

    // 色付き地域のパスデータから境界ボックスを計算
    for (const regionName of coloredRegions) {
      const region = this.getRegionByName(regionName);
      if (region) {
        try {
          const boundingBox = calculatePathBounds(region.path);
          boundingBoxes.push(boundingBox);
        } catch (error) {
          console.warn(`${regionName}の境界ボックス計算に失敗:`, error);
        }
      }
    }

    if (boundingBoxes.length === 0) {
      console.warn('境界ボックスが計算できませんでした。デフォルトviewBoxを使用します。');
      return this.getDefaultViewBox();
    }

    // 複数の境界ボックスを統合
    const mergedBoundingBox = mergeBoundingBoxes(boundingBoxes);
    
    // オフセット方式でマージン追加
    const marginResult = addMarginWithOffset(mergedBoundingBox, marginPercent);
    
    // マージン適用結果のログ出力
    if (marginResult.isOffset) {
      console.info(`オフセット調整適用: 要求${marginPercent}% → 実際${marginResult.actualMargin.toFixed(1)}% (offset: ${marginResult.offsetX.toFixed(1)}, ${marginResult.offsetY.toFixed(1)}) - ${coloredRegions.join(', ')}`);
    } else {
      console.info(`マージン正常適用: ${marginPercent}% - ${coloredRegions.join(', ')}`);
    }
    
    // viewBox文字列に変換
    return boundingBoxToViewBox(marginResult.boundingBox);
  }

  // 動的色設定を適用
  protected applyColorConfig(config: MapConfig, colorConfig?: ColorConfig): MapConfig {
    if (!colorConfig) return config;

    const updatedConfig = { ...config };

    // 背景色
    if (colorConfig.backgroundColor) {
      updatedConfig.backgroundColor = colorConfig.backgroundColor;
    }

    // 境界線色
    if (colorConfig.borderColor) {
      updatedConfig.strokeColor = colorConfig.borderColor;
    }

    // デフォルト塗りつぶし色
    if (colorConfig.defaultColor) {
      updatedConfig.defaultFillColor = colorConfig.defaultColor;
    }

    return updatedConfig;
  }
}

