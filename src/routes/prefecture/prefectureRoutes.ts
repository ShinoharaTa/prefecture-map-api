import express from 'express';
import { prefectureMapController } from '../../controllers/prefecture/PrefectureMapController';

const router = express.Router();

// 拡張子ベースルーティング
router.get('/prefecture.svg', prefectureMapController.generateSVG);
router.get('/prefecture.png', prefectureMapController.generatePNG);

// パラメータベースルーティング
router.get('/prefecture', prefectureMapController.generateByFormat);

export default router;

