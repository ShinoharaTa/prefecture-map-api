import { MapGenerator } from './map-generator';
import { PrefectureColors, GenerationOptions, Env } from './types';
import { normalizePrefectureKey } from './prefecture-paths';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    
    // CORS設定
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === '/prefecture' && request.method === 'GET') {
      return await handleMapGeneration(url, env, corsHeaders);
    }

    // ファイル拡張子対応 (/prefecture.png, /prefecture.svg)
    if (url.pathname.match(/^\/prefecture\.(png|svg)$/) && request.method === 'GET') {
      return await handleMapGenerationWithExtension(url, env, corsHeaders);
    }

    // ルートパスでのヘルスチェック
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response('Prefecture Map API - PNG/SVG Generation', {
        headers: { 'Content-Type': 'text/plain', ...corsHeaders }
      });
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  },
};

async function handleMapGenerationWithExtension(
  url: URL, 
  env: Env, 
  corsHeaders: Record<string, string>
): Promise<Response> {
  try {
    // パスから拡張子を抽出
    const match = url.pathname.match(/^\/prefecture\.(png|svg)$/);
    const format = match ? match[1] as 'png' | 'svg' : 'svg';
    
    // クエリパラメータ解析
    const prefectureColors: PrefectureColors = {};
    
    // 都道府県色情報を抽出
    url.searchParams.forEach((value, key) => {
      // formatパラメータは無視（拡張子で決定）
      if (key !== 'format' && key !== 'quality') {
        // 色の値を正規化（#を先頭に付加）
        const color = value.startsWith('#') ? value : `#${value}`;
        
        // 有効な16進色かチェック
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
          // 英語キーを日本語名に正規化
          const normalizedKey = normalizePrefectureKey(key);
          prefectureColors[normalizedKey] = color;
        }
      }
    });

    const options: GenerationOptions = { format };

    // 地図生成
    const mapGenerator = new MapGenerator();
    const result = await mapGenerator.generate(prefectureColors, options);

    // レスポンス返却（形式によってContent-Typeを変更）
    if (format === 'svg') {
      return new Response(result as string, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Content-Disposition': 'inline; filename="prefecture.svg"',
          ...corsHeaders,
        },
      });
    } else {
      // PNG形式（将来対応）
      return new Response(result as ArrayBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=3600',
          'Content-Disposition': 'inline; filename="prefecture.png"',
          ...corsHeaders,
        },
      });
    }

  } catch (error) {
    console.error('地図生成エラー:', error);
    return new Response(`エラー: ${error instanceof Error ? error.message : String(error)}`, { 
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...corsHeaders }
    });
  }
}

async function handleMapGeneration(
  url: URL, 
  env: Env, 
  corsHeaders: Record<string, string>
): Promise<Response> {
  try {
    // クエリパラメータ解析
    const prefectureColors: PrefectureColors = {};
    const format = (url.searchParams.get('format') || 'svg') as 'png' | 'svg'; // 暫定的にSVGに戻す
    
    // 都道府県色情報を抽出
    url.searchParams.forEach((value, key) => {
      if (key !== 'format' && key !== 'quality') {
        // 色の値を正規化（#を先頭に付加）
        const color = value.startsWith('#') ? value : `#${value}`;
        
        // 有効な16進色かチェック
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
          // 英語キーを日本語名に正規化
          const normalizedKey = normalizePrefectureKey(key);
          prefectureColors[normalizedKey] = color;
        }
      }
    });

    const options: GenerationOptions = { format };

    // 地図生成
    const mapGenerator = new MapGenerator();
    const result = await mapGenerator.generate(prefectureColors, options);

    // レスポンス返却（形式によってContent-Typeを変更）
    if (format === 'svg') {
      return new Response(result as string, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          ...corsHeaders,
        },
      });
    } else {
      // PNG形式
      return new Response(result as ArrayBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=3600',
          ...corsHeaders,
        },
      });
    }

  } catch (error) {
    console.error('地図生成エラー:', error);
    return new Response(`エラー: ${error instanceof Error ? error.message : String(error)}`, { 
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...corsHeaders }
    });
  }
}
