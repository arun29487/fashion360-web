import { AnchorNode, GarmentShape } from "./sketchTypes";

export interface SoftCopyConversionOptions {
  artboardId: string;
  artboardWidth: number;
  artboardHeight: number;
  layerId?: string;
  sourceLabel?: string;
  fillHex?: string;
  strokeHex?: string;
  inkThreshold?: number;
}

interface SketchContourPoint {
  x: number;
  y: number;
  smooth?: boolean;
}

interface VisionSketchResponse {
  garmentName?: string;
  outerContour?: SketchContourPoint[];
}

function normalizeSketchPoints(
  pts: SketchContourPoint[],
  artboardWidth: number,
  artboardHeight: number
): { anchors: AnchorNode[]; x: number; y: number; w: number; h: number } | null {
  if (pts.length < 4) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const pt of pts) {
    const px = Number(pt.x);
    const py = Number(pt.y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }

  if (!Number.isFinite(minX) || maxX <= minX || maxY <= minY) return null;

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const aspect = Math.max(0.35, Math.min(2.2, spanX / spanY));

  const targetW = Math.min(390, Math.max(240, Math.round(artboardWidth * 0.35)));
  const targetH = Math.min(430, Math.max(240, Math.round(targetW / aspect)));

  const x = Math.max(24, Math.round((artboardWidth - targetW) / 2));
  const y = Math.max(24, Math.round((artboardHeight - targetH) / 2));
  const stamp = Date.now();

  const anchors: AnchorNode[] = pts.map((pt, idx) => ({
    id: `anc-soft-${stamp}-${idx}`,
    point: {
      x: Number((((Number(pt.x) - minX) / spanX) * targetW).toFixed(1)),
      y: Number((((Number(pt.y) - minY) / spanY) * targetH).toFixed(1)),
    },
    smooth: pt.smooth !== false,
  }));

  return {
    anchors,
    x,
    y,
    w: targetW,
    h: targetH,
  };
}

function extractInkContourFromCanvas(
  canvas: HTMLCanvasElement,
  inkThreshold = 155
): SketchContourPoint[] {
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  const { width, height } = canvas;
  if (width < 8 || height < 8) return [];

  const { data } = ctx.getImageData(0, 0, width, height);
  const inkMask = new Uint8Array(width * height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      const r = data[idx] ?? 255;
      const g = data[idx + 1] ?? 255;
      const b = data[idx + 2] ?? 255;
      const a = data[idx + 3] ?? 255;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;

      if (a > 30 && lum < inkThreshold) {
        inkMask[y * width + x] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return [];

  const topPts: SketchContourPoint[] = [];
  const bottomPts: SketchContourPoint[] = [];
  const cols = 20;
  const stepX = Math.max(1, Math.floor((maxX - minX) / cols));

  for (let x = minX; x <= maxX; x += stepX) {
    let firstY = -1;
    let lastY = -1;
    for (let y = minY; y <= maxY; y += 1) {
      if (inkMask[y * width + x]) {
        if (firstY === -1) firstY = y;
        lastY = y;
      }
    }
    if (firstY !== -1 && lastY !== -1) {
      topPts.push({ x, y: firstY, smooth: true });
      bottomPts.push({ x, y: lastY, smooth: true });
    }
  }

  if (topPts.length < 2 || bottomPts.length < 2) return [];

  return [...topPts, ...bottomPts.reverse()];
}

export async function convertSketchDataUrlToSoftCopyShape(
  dataUrl: string,
  options: SoftCopyConversionOptions
): Promise<GarmentShape | null> {
  const {
    artboardId,
    artboardWidth,
    artboardHeight,
    layerId = "layer-silhouette-trace",
    sourceLabel = "Hand Sketch",
    fillHex = "#e3edf7",
    strokeHex = "#1e3a8a",
    inkThreshold = 155,
  } = options;

  const baseName = sourceLabel.replace(/\.[^/.]+$/, "").trim() || "Garment Sketch";

  try {
    const res = await fetch("/api/algosketch/vision-silhouette", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: dataUrl }),
    });

    if (res.ok) {
      const data = (await res.json()) as VisionSketchResponse;
      if (Array.isArray(data.outerContour) && data.outerContour.length >= 6) {
        const geom = normalizeSketchPoints(
          data.outerContour,
          artboardWidth,
          artboardHeight
        );
        if (geom) {
          return {
            id: `sh-softcopy-${Date.now()}`,
            artboardId,
            layerId,
            name: `${data.garmentName?.trim() || baseName} Soft Copy`,
            kind: "path",
            x: geom.x,
            y: geom.y,
            w: geom.w,
            h: geom.h,
            fill: fillHex,
            stroke: strokeHex,
            strokeWidth: 1.5,
            closed: true,
            anchors: geom.anchors,
            opacity: 0.94,
            locked: false,
            visible: true,
          };
        }
      }
    }
  } catch {
    // Fall back to lightweight browser ink-threshold path extraction
  }

  if (typeof document === "undefined" || typeof Image === "undefined") {
    return null;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const sampleW = 160;
      const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
      const sampleH = Math.max(32, Math.min(220, Math.round(sampleW * ratio)));
      const canvas = document.createElement("canvas");
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sampleW, sampleH);
      ctx.drawImage(img, 0, 0, sampleW, sampleH);

      const contour = extractInkContourFromCanvas(canvas, inkThreshold);
      const geom = normalizeSketchPoints(contour, artboardWidth, artboardHeight);
      if (!geom) {
        resolve(null);
        return;
      }

      resolve({
        id: `sh-softcopy-${Date.now()}`,
        artboardId,
        layerId,
        name: `${baseName} Soft Copy`,
        kind: "path",
        x: geom.x,
        y: geom.y,
        w: geom.w,
        h: geom.h,
        fill: fillHex,
        stroke: strokeHex,
        strokeWidth: 1.5,
        closed: true,
        anchors: geom.anchors,
        opacity: 0.94,
        locked: false,
        visible: true,
      });
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
