import { BaseMapGenerator } from '../base/BaseMapGenerator';
import { PrefecturePathData } from '../../types/prefecture';
import { PREFECTURE_PATHS, PREFECTURE_MAP } from '../../models/prefecture-paths';

// 都道府県SVG生成サービス
export class PrefectureSvgGenerator extends BaseMapGenerator<PrefecturePathData> {
  
  protected getRegionData(): PrefecturePathData[] {
    return PREFECTURE_PATHS;
  }

  protected getRegionByName(name: string): PrefecturePathData | undefined {
    return PREFECTURE_MAP.get(name);
  }

  protected getDefaultViewBox(): string {
    return "24 -10 1005 1012"; // 日本全体のviewBox
  }

  protected createPathElement(prefecture: PrefecturePathData, fillColor: string, config: any): string {
    return `<path d="${prefecture.path}" fill="${fillColor}" stroke="${config.strokeColor}" stroke-width="${config.strokeWidth}" data-prefecture="${prefecture.name}" data-code="${prefecture.code}"/>`;
  }
}

export const prefectureSvgService = new PrefectureSvgGenerator();

