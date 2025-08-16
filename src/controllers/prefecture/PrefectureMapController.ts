import { BaseMapController } from '../base/BaseMapController';
import { normalizePrefectureKey } from '../../models/prefecture-paths';
import { prefectureSvgService } from '../../services/prefecture/PrefectureSvgGenerator';
import { pngService } from '../../services/pngGenerator';

// 都道府県地図コントローラー
class PrefectureMapController extends BaseMapController {
  
  protected normalizeRegionKey(key: string): string {
    return normalizePrefectureKey(key);
  }

  protected getGeneratorServices() {
    return {
      svg: prefectureSvgService,
      png: pngService
    };
  }

  protected getFilename(format: string): string {
    return `prefecture.${format}`;
  }
}

export const prefectureMapController = new PrefectureMapController();

