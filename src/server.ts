import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { ServerConfig } from './types/';

// 環境変数を読み込み
dotenv.config();

// サーバー設定
const config: ServerConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development',
  cacheEnabled: process.env.CACHE_ENABLED === 'true',
  cacheTtl: parseInt(process.env.CACHE_TTL || '3600', 10),
  defaultQuality: parseInt(process.env.DEFAULT_QUALITY || '85', 10),
  maxWidth: parseInt(process.env.MAX_WIDTH || '3840', 10),
  maxHeight: parseInt(process.env.MAX_HEIGHT || '2160', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
};

const app = express();

// セキュリティミドルウェア
app.use(helmet());

// CORS設定
app.use(cors({
  origin: config.nodeEnv === 'development' ? '*' : ['http://localhost:3000'],
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
}));

// 圧縮ミドルウェア
app.use(compression());

// ログミドルウェア
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));

// JSON解析（不要だが保険）
app.use(express.json({ limit: '1mb' }));

// 静的ファイル（キャッシュディレクトリ）
if (config.cacheEnabled) {
  app.use('/cache', express.static('cache', {
    maxAge: config.cacheTtl * 1000,
    etag: true,
  }));
}

// ルート設定
import prefectureRoutes from './routes/prefecture/prefectureRoutes';

app.use('/', prefectureRoutes);

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: config.nodeEnv,
  });
});

// 404ハンドラー
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'エンドポイントが見つかりません',
    availableEndpoints: [
      'GET /prefecture.svg',
      'GET /prefecture.png',
      'GET /prefecture?format=svg&...',
      'GET /health',
    ],
    timestamp: new Date().toISOString(),
  });
});

// エラーハンドラー
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('サーバーエラー:', err);
  
  res.status(500).json({
    success: false,
    error: config.nodeEnv === 'development' ? err.message : '内部サーバーエラー',
    timestamp: new Date().toISOString(),
  });
});

// サーバー起動
app.listen(config.port, config.host, () => {
  console.log(`
🚀 Prefecture Map API Server Started!
📍 Address: http://${config.host}:${config.port}
🌍 Environment: ${config.nodeEnv}
📊 Cache: ${config.cacheEnabled ? 'Enabled' : 'Disabled'}
🎨 Default Quality: ${config.defaultQuality}%
📐 Max Size: ${config.maxWidth}x${config.maxHeight}

🔗 Test URLs:
  SVG:  http://${config.host}:${config.port}/prefecture.svg?hokkaido=ff0000&tokyo=00ff00
  PNG:  http://${config.host}:${config.port}/prefecture.png?hokkaido=ff0000&quality=90
  WebP: http://${config.host}:${config.port}/prefecture.webp?osaka=0000ff&quality=80
  `);
});

export default app;
