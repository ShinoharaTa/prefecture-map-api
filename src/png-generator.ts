import { PrefectureColors, MapConfig } from './types';
import { SVGGenerator } from './svg-generator';

export class PNGGenerator {
  private config: MapConfig;
  private svgGenerator: SVGGenerator;

  constructor(config: MapConfig) {
    this.config = config;
    this.svgGenerator = new SVGGenerator(config);
  }

  async generatePNG(prefectureColors: PrefectureColors): Promise<ArrayBuffer> {
    try {
      // 1. SVGを生成
      const svgString = this.svgGenerator.generateSVG(prefectureColors);
      
      // 2. Cloudflare Workers環境での変換処理
      return await this.convertSVGToPNG(svgString);
      
    } catch (error) {
      throw new Error(`PNG生成中にエラーが発生しました: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async convertSVGToPNG(svgString: string): Promise<ArrayBuffer> {
    try {
      // オプション1: WebAssemblyライブラリを使用（resvg-js）
      return await this.useWebAssemblyConverter(svgString);
      
    } catch (wasmError) {
      console.warn('WebAssembly変換が利用できません:', wasmError);
      
      try {
        // オプション2: 外部変換サービスを使用
        return await this.useExternalConversionService(svgString);
        
      } catch (externalError) {
        console.warn('外部変換サービスが利用できません:', externalError);
        
        // オプション3: フォールバック - SVGバイナリをそのまま返す
        return await this.fallbackSVGBinary(svgString);
      }
    }
  }

  private async useExternalConversionService(svgString: string): Promise<ArrayBuffer> {
    // 例: HTMLCSStoImage API、Puppeteer Service、など
    // const apiUrl = 'https://hcti.io/v1/image';
    // const response = await fetch(apiUrl, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': 'Bearer YOUR_API_KEY'
    //   },
    //   body: JSON.stringify({
    //     html: `<div style="width:800px;height:600px;">${svgString}</div>`,
    //     css: 'body { margin: 0; }',
    //     png: true
    //   })
    // });
    
    throw new Error('外部変換サービスが設定されていません。API_KEYまたはサービスURLが必要です。');
  }

  private async useWebAssemblyConverter(svgString: string): Promise<ArrayBuffer> {
    try {
      // 動的インポートでresvg-jsをロード
      const { Resvg } = await import('@resvg/resvg-js');
      
      // resvg-jsを使用したWebAssemblyベースのSVG→PNG変換
      const resvg = new Resvg(svgString, {
        background: 'rgba(0, 0, 0, 1)', // 黒背景
        fitTo: {
          mode: 'width',
          value: this.config.width,
        },
        logLevel: 'off', // ログを無効化
      });

      const pngData = resvg.render();
      const pngBuffer = pngData.asPng();

      console.info(`PNG変換成功: ${pngBuffer.length} bytes`);
      return pngBuffer.buffer;
      
    } catch (error) {
      throw new Error(`resvg-jsでの変換に失敗しました: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async fallbackSVGBinary(svgString: string): Promise<ArrayBuffer> {
    // フォールバック: SVGデータをArrayBufferとして返す
    // ブラウザはSVGを画像として表示可能
    
    console.info('PNG変換をスキップし、SVGバイナリを返します');
    const encoder = new TextEncoder();
    return encoder.encode(svgString).buffer;
  }
}
