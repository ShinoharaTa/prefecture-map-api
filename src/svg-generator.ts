import { PrefectureColors, MapConfig } from './types';
import { PREFECTURE_PATHS } from './prefecture-paths';

export class SVGGenerator {
  private config: MapConfig;

  constructor(config: MapConfig) {
    this.config = config;
  }

  generateSVG(prefectureColors: PrefectureColors): string {
    // 全都道府県のパス要素を生成
    const svgPaths = PREFECTURE_PATHS.map(prefecture => {
      const fillColor = prefectureColors[prefecture.name] || this.config.defaultFillColor;
      return `<path d="${prefecture.path}" fill="${fillColor}" stroke="${this.config.strokeColor}" stroke-width="${this.config.strokeWidth}" data-prefecture="${prefecture.name}" data-code="${prefecture.code}"/>`;
    }).join('\n    ');

    // 完全なSVG文字列を生成
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 -10 1005 1012" width="${this.config.width}" height="${this.config.height}">
  <rect width="100%" height="100%" fill="${this.config.backgroundColor}"/>
  <g id="prefectures">
    ${svgPaths}
  </g>
</svg>`;
  }
}
