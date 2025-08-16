import { PrefectureColors, GenerationOptions, MapConfig } from './types';
import { SVGGenerator } from './svg-generator';
import { PNGGenerator } from './png-generator';

export class MapGenerator {
  private defaultConfig: MapConfig = {
    width: 800,
    height: 600,
    backgroundColor: '#000000',
    strokeColor: '#666666',
    strokeWidth: 1,
    defaultFillColor: '#888888'
  };

  async generate(
    prefectureColors: PrefectureColors, 
    options: GenerationOptions = { format: 'svg' }
  ): Promise<string | ArrayBuffer> {
    try {
      if (options.format === 'svg') {
        const svgGenerator = new SVGGenerator(this.defaultConfig);
        return svgGenerator.generateSVG(prefectureColors);
      } else if (options.format === 'png') {
        const pngGenerator = new PNGGenerator(this.defaultConfig);
        return await pngGenerator.generatePNG(prefectureColors);
      } else {
        throw new Error(`${options.format}形式はサポートされていません。現在はsvg形式のみ対応しています。`);
      }
    } catch (error) {
      throw new Error(`地図生成中にエラーが発生しました: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
