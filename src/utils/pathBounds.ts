// SVGパスの境界ボックス計算ユーティリティ
export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

/**
 * SVGパス文字列から境界ボックスを計算
 * @param pathData SVGパス文字列
 * @returns 境界ボックス情報
 */
export function calculatePathBounds(pathData: string): BoundingBox {
  // パスコマンドを解析して座標を抽出
  const coordinates = extractCoordinates(pathData);
  
  if (coordinates.length === 0) {
    throw new Error('パスデータから座標を抽出できませんでした');
  }

  const xCoords = coordinates.map(coord => coord.x);
  const yCoords = coordinates.map(coord => coord.y);

  const minX = Math.min(...xCoords);
  const minY = Math.min(...yCoords);
  const maxX = Math.max(...xCoords);
  const maxY = Math.max(...yCoords);

  const width = maxX - minX;
  const height = maxY - minY;
  const centerX = minX + width / 2;
  const centerY = minY + height / 2;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    centerX,
    centerY,
  };
}

/**
 * 複数の境界ボックスを統合
 * @param boundingBoxes 境界ボックス配列
 * @returns 統合された境界ボックス
 */
export function mergeBoundingBoxes(boundingBoxes: BoundingBox[]): BoundingBox {
  if (boundingBoxes.length === 0) {
    throw new Error('境界ボックスが指定されていません');
  }

  const minX = Math.min(...boundingBoxes.map(bb => bb.minX));
  const minY = Math.min(...boundingBoxes.map(bb => bb.minY));
  const maxX = Math.max(...boundingBoxes.map(bb => bb.maxX));
  const maxY = Math.max(...boundingBoxes.map(bb => bb.maxY));

  const width = maxX - minX;
  const height = maxY - minY;
  const centerX = minX + width / 2;
  const centerY = minY + height / 2;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    centerX,
    centerY,
  };
}

/**
 * 境界ボックスにマージン（パディング）を追加
 * 日本地図全体の境界を超える場合は境界内に制限し、不足分は背景色で埋める
 * @param boundingBox 元の境界ボックス
 * @param marginPercent マージンの割合（デフォルト10%）
 * @param constrainToBounds 日本地図境界内に制限するか（デフォルトtrue）
 * @returns マージン付きの境界ボックス
 */
export function addMarginToBoundingBox(
  boundingBox: BoundingBox, 
  marginPercent: number = 10,
  constrainToBounds: boolean = true
): BoundingBox {
  const marginX = (boundingBox.width * marginPercent) / 100;
  const marginY = (boundingBox.height * marginPercent) / 100;

  let minX = boundingBox.minX - marginX;
  let minY = boundingBox.minY - marginY;
  let maxX = boundingBox.maxX + marginX;
  let maxY = boundingBox.maxY + marginY;

  // 日本地図全体の境界 (Geoloniaデータの実際の境界)
  const JAPAN_BOUNDS = {
    minX: 24,
    minY: -10,
    maxX: 1029, // 24 + 1005
    maxY: 1002  // -10 + 1012
  };

  if (constrainToBounds) {
    // 日本地図の境界内に制限
    minX = Math.max(minX, JAPAN_BOUNDS.minX);
    minY = Math.max(minY, JAPAN_BOUNDS.minY);
    maxX = Math.min(maxX, JAPAN_BOUNDS.maxX);
    maxY = Math.min(maxY, JAPAN_BOUNDS.maxY);

    // 境界制限により縦横比が変わった場合の補正
    // 元の縦横比を保持するために、より制限の厳しい方向に合わせる
    const originalAspectRatio = boundingBox.width / boundingBox.height;
    const constrainedWidth = maxX - minX;
    const constrainedHeight = maxY - minY;
    const constrainedAspectRatio = constrainedWidth / constrainedHeight;

    if (constrainedAspectRatio > originalAspectRatio) {
      // 幅が余っている場合、高さに合わせて幅を調整
      const targetWidth = constrainedHeight * originalAspectRatio;
      const centerX = (minX + maxX) / 2;
      minX = centerX - targetWidth / 2;
      maxX = centerX + targetWidth / 2;
    } else if (constrainedAspectRatio < originalAspectRatio) {
      // 高さが余っている場合、幅に合わせて高さを調整
      const targetHeight = constrainedWidth / originalAspectRatio;
      const centerY = (minY + maxY) / 2;
      minY = centerY - targetHeight / 2;
      maxY = centerY + targetHeight / 2;
    }
  }

  const width = maxX - minX;
  const height = maxY - minY;
  const centerX = minX + width / 2;
  const centerY = minY + height / 2;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    centerX,
    centerY,
  };
}

/**
 * SVGパスから座標を抽出
 * @param pathData SVGパス文字列
 * @returns 座標配列
 */
function extractCoordinates(pathData: string): Array<{ x: number; y: number }> {
  const coordinates: Array<{ x: number; y: number }> = [];
  
  // パスデータから数値のペアを抽出（M, L, Z等のコマンドを除去）
  const cleanPath = pathData.replace(/[MLHVZCQTAmlhvzcsqta]/g, ' ');
  const numbers = cleanPath.match(/-?\d+\.?\d*/g);
  
  if (!numbers) {
    return coordinates;
  }

  // 数値を2つずつペアにしてx,y座標として処理
  for (let i = 0; i < numbers.length - 1; i += 2) {
    const x = parseFloat(numbers[i]);
    const y = parseFloat(numbers[i + 1]);
    
    if (!isNaN(x) && !isNaN(y)) {
      coordinates.push({ x, y });
    }
  }

  return coordinates;
}

/**
 * オフセット方式でマージンを追加する境界ボックス計算
 * 不足分は背景色領域を含むオフセット調整で対応（上限50%）
 * @param boundingBox 元の境界ボックス
 * @param requestedMarginPercent 要求されるマージンの割合（0-50%）
 * @returns オフセット調整された境界ボックスと詳細情報
 */
export function addMarginWithOffset(
  boundingBox: BoundingBox, 
  requestedMarginPercent: number
): { 
  boundingBox: BoundingBox; 
  actualMargin: number; 
  offsetX: number; 
  offsetY: number;
  isOffset: boolean;
} {
  // マージン上限を50%に制限
  const clampedMarginPercent = Math.min(Math.max(requestedMarginPercent, 0), 50);
  
  // 要求されるマージンサイズを計算
  const requestedMarginX = (boundingBox.width * clampedMarginPercent) / 100;
  const requestedMarginY = (boundingBox.height * clampedMarginPercent) / 100;
  
  // 理想的な境界ボックス（制限なし）
  const idealMinX = boundingBox.minX - requestedMarginX;
  const idealMinY = boundingBox.minY - requestedMarginY;
  const idealMaxX = boundingBox.maxX + requestedMarginX;
  const idealMaxY = boundingBox.maxY + requestedMarginY;
  
  // 日本地図全体の境界
  const JAPAN_BOUNDS = {
    minX: 24,
    minY: -10,
    maxX: 1029, // 24 + 1005
    maxY: 1002  // -10 + 1012
  };
  
  // 実際に適用可能な境界を計算
  let actualMinX = Math.max(idealMinX, JAPAN_BOUNDS.minX);
  let actualMinY = Math.max(idealMinY, JAPAN_BOUNDS.minY);
  let actualMaxX = Math.min(idealMaxX, JAPAN_BOUNDS.maxX);
  let actualMaxY = Math.min(idealMaxY, JAPAN_BOUNDS.maxY);
  
  // オフセット計算
  let offsetX = 0;
  let offsetY = 0;
  
  // X方向のオフセット調整
  const idealWidth = idealMaxX - idealMinX;
  const availableWidth = actualMaxX - actualMinX;
  if (idealWidth > availableWidth) {
    // 不足分を中央寄せオフセットで調整
    const shortage = idealWidth - availableWidth;
    offsetX = shortage / 2;
    
    // 要求されたマージンに近づけるため、viewBoxを拡張
    const centerX = (actualMinX + actualMaxX) / 2;
    actualMinX = centerX - idealWidth / 2;
    actualMaxX = centerX + idealWidth / 2;
  }
  
  // Y方向のオフセット調整
  const idealHeight = idealMaxY - idealMinY;
  const availableHeight = actualMaxY - actualMinY;
  if (idealHeight > availableHeight) {
    // 不足分を中央寄せオフセットで調整
    const shortage = idealHeight - availableHeight;
    offsetY = shortage / 2;
    
    // 要求されたマージンに近づけるため、viewBoxを拡張
    const centerY = (actualMinY + actualMaxY) / 2;
    actualMinY = centerY - idealHeight / 2;
    actualMaxY = centerY + idealHeight / 2;
  }
  
  const finalWidth = actualMaxX - actualMinX;
  const finalHeight = actualMaxY - actualMinY;
  const centerX = actualMinX + finalWidth / 2;
  const centerY = actualMinY + finalHeight / 2;
  
  // 実際のマージンを計算
  const actualMarginX = Math.max(0, (finalWidth - boundingBox.width) / 2);
  const actualMarginY = Math.max(0, (finalHeight - boundingBox.height) / 2);
  const actualMarginPercent = Math.min(
    (actualMarginX * 100) / boundingBox.width,
    (actualMarginY * 100) / boundingBox.height
  );
  
  const isOffset = offsetX > 0 || offsetY > 0;
  
  return {
    boundingBox: {
      minX: actualMinX,
      minY: actualMinY,
      maxX: actualMaxX,
      maxY: actualMaxY,
      width: finalWidth,
      height: finalHeight,
      centerX,
      centerY,
    },
    actualMargin: actualMarginPercent,
    offsetX,
    offsetY,
    isOffset
  };
}

/**
 * 最小マージンを保証する境界ボックス計算（レガシー関数）
 * @deprecated addMarginWithOffsetを使用してください
 */
export function addMarginWithMinimumGuarantee(
  boundingBox: BoundingBox, 
  requestedMarginPercent: number
): { boundingBox: BoundingBox; actualMargin: number; isConstrained: boolean } {
  const result = addMarginWithOffset(boundingBox, requestedMarginPercent);
  return {
    boundingBox: result.boundingBox,
    actualMargin: result.actualMargin,
    isConstrained: result.isOffset
  };
}

/**
 * 境界ボックスからviewBox文字列を生成
 * @param boundingBox 境界ボックス
 * @returns viewBox文字列
 */
export function boundingBoxToViewBox(boundingBox: BoundingBox): string {
  return `${boundingBox.minX} ${boundingBox.minY} ${boundingBox.width} ${boundingBox.height}`;
}
