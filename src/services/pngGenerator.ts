import { RegionColors, GenerationOptions } from '../types/common';
import { Resvg } from '@resvg/resvg-js';

class PNGService {
  async generate(regionColors: RegionColors, options: GenerationOptions, svgGenerator: any): Promise<Buffer> {
    try {
      // 1. SVGを生成
      const svgString = await svgGenerator.generateSVG(regionColors, options);
      
      // 背景色を取得（カスタムまたはデフォルト）
      const backgroundColor = options.colors?.backgroundColor || '#000000';
      
      // 2. Resvg-jsでSVG→PNG変換
      const resvg = new Resvg(svgString, {
        // アスペクト比調整で生じるパディング領域の背景色を指定
        background: backgroundColor,
        fitTo: {
          mode: 'width',
          value: options.width || 800,
        },
        font: {
          loadSystemFonts: false, // システムフォント読み込み無効（高速化）
        },
        logLevel: 'off', // ログ無効
      });

      const pngData = resvg.render();
      const pngBuffer = pngData.asPng();

      console.log(`PNG生成成功: ${pngBuffer.length} bytes (${options.width || 800}x${options.height || 600}, quality: ${options.quality || 85}%)`);
      return Buffer.from(pngBuffer);
      
    } catch (error) {
      throw new Error(`PNG生成中にエラーが発生しました: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

export const pngService = new PNGService();
