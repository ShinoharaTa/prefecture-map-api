import { Request, Response } from 'express';
import { RegionColors, GenerationOptions, ColorConfig } from '../../types/common';

// 地図コントローラーの基底抽象クラス
export abstract class BaseMapController {
  
  // 具象クラスで実装する必要があるメソッド
  protected abstract normalizeRegionKey(key: string): string;
  protected abstract getGeneratorServices(): {
    svg: any;
    png: any;
  };

  // クエリパラメータ解析（共通ロジック）
  protected parseQueryParams(req: Request): { colors: RegionColors; options: GenerationOptions } {
    const colors: RegionColors = {};
    const options: GenerationOptions = {
      format: 'svg',
      quality: parseInt(process.env.DEFAULT_QUALITY || '85', 10),
      width: 800,
      height: 600,
    };

    // クエリパラメータを処理
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value !== 'string') continue;

      switch (key) {
        case 'format':
          if (['svg', 'png'].includes(value)) {
            options.format = value as 'svg' | 'png';
          }
          break;
        case 'quality':
          const quality = parseInt(value, 10);
          if (quality >= 1 && quality <= 100) {
            options.quality = quality;
          }
          break;
        case 'size':
          const sizeMatch = value.match(/^(\d+)x(\d+)$/);
          if (sizeMatch) {
            const width = parseInt(sizeMatch[1], 10);
            const height = parseInt(sizeMatch[2], 10);
            const maxWidth = parseInt(process.env.MAX_WIDTH || '3840', 10);
            const maxHeight = parseInt(process.env.MAX_HEIGHT || '2160', 10);
            
            if (width <= maxWidth && height <= maxHeight) {
              options.width = width;
              options.height = height;
            }
          }
          break;
        case 'zoom':
        case 'autoZoom':
          options.autoZoom = value === 'true' || value === '1';
          break;
        case 'margin':
        case 'zoomMargin':
          const margin = parseInt(value, 10);
          if (margin >= 0 && margin <= 50) {
            options.zoomMargin = margin;
          } else if (margin > 50) {
            // 50%を超える場合は自動的に50%に制限
            options.zoomMargin = 50;
            console.warn(`マージン${margin}%は上限50%に制限されました`);
          }
          break;
        case 'background':
        case 'bg':
          // 背景色設定
          if (!options.colors) options.colors = {};
          const bgColor = value.startsWith('#') ? value : `#${value}`;
          if (/^#[0-9A-Fa-f]{6}$/.test(bgColor)) {
            options.colors.backgroundColor = bgColor;
          }
          break;
        case 'border':
          // 境界線色設定
          if (!options.colors) options.colors = {};
          const borderColor = value.startsWith('#') ? value : `#${value}`;
          if (/^#[0-9A-Fa-f]{6}$/.test(borderColor)) {
            options.colors.borderColor = borderColor;
          }
          break;
        case 'default':
          // デフォルト塗りつぶし色設定
          if (!options.colors) options.colors = {};
          const defaultColor = value.startsWith('#') ? value : `#${value}`;
          if (/^#[0-9A-Fa-f]{6}$/.test(defaultColor)) {
            options.colors.defaultColor = defaultColor;
          }
          break;

        default:
          // 地域色指定
          const color = value.startsWith('#') ? value : `#${value}`;
          if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
            const normalizedKey = this.normalizeRegionKey(key);
            colors[normalizedKey] = color;
          }
          break;
      }
    }

    return { colors, options };
  }

  // レスポンス送信ヘルパー（共通ロジック）
  protected async sendImageResponse(
    res: Response,
    generator: () => Promise<string | Buffer>,
    contentType: string,
    filename: string
  ): Promise<void> {
    try {
      const result = await generator();
      
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      
      if (typeof result === 'string') {
        res.send(result);
      } else {
        res.send(result);
      }
    } catch (error) {
      console.error('画像生成エラー:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : '画像生成に失敗しました',
        timestamp: new Date().toISOString(),
      });
    }
  }

  // SVG生成（テンプレートメソッド）
  public generateSVG = async (req: Request, res: Response): Promise<void> => {
    const { colors, options } = this.parseQueryParams(req);
    options.format = 'svg';
    const services = this.getGeneratorServices();

    await this.sendImageResponse(
      res,
      () => services.svg.generateSVG(colors, options),
      'image/svg+xml; charset=utf-8',
      this.getFilename('svg')
    );
  };

  // PNG生成（テンプレートメソッド）
  public generatePNG = async (req: Request, res: Response): Promise<void> => {
    const { colors, options } = this.parseQueryParams(req);
    options.format = 'png';
    const services = this.getGeneratorServices();

    await this.sendImageResponse(
      res,
      () => services.png.generate(colors, options, services.svg),
      'image/png',
      this.getFilename('png')
    );
  };



  // フォーマット指定生成（テンプレートメソッド）
  public generateByFormat = async (req: Request, res: Response): Promise<void> => {
    const { colors, options } = this.parseQueryParams(req);

    switch (options.format) {
      case 'svg':
        return this.generateSVG(req, res);
      case 'png':
        return this.generatePNG(req, res);
      default:
        res.status(400).json({
          success: false,
          error: `未対応の形式: ${options.format}`,
          supportedFormats: ['svg', 'png'],
          timestamp: new Date().toISOString(),
        });
    }
  };

  // ファイル名生成（子クラスでオーバーライド可能）
  protected abstract getFilename(format: string): string;
}
