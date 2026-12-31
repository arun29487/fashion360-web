import { computeCurvatureAnchors, simplifyPencilPoints } from "./canvasGeometry";
import { extractSpotInksFromRgba, SpotInkChannel } from "./colorQuantizerOps";
import { AnchorNode, GarmentShape, Point2D } from "./sketchTypes";

export interface VectorTraceResult {
  shapes: GarmentShape[];
  spots: SpotInkChannel[];
  groupId: string;
}

function stripOuterBackground(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba);
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  const isBgLike = (idxPx: number): boolean => {
    const o = idxPx * 4;
    const a = out[o + 3];
    if (a < 25) return true;
    const r = out[o];
    const g = out[o + 1];
    const b = out[o + 2];
    const nearWhite = r > 238 && g > 238 && b > 238;
    const nearLightGray =
      Math.abs(r - g) < 8 && Math.abs(g - b) < 8 && r > 224;
    return nearWhite || nearLightGray;
  };

  for (let x = 0; x < width; x++) {
    const top = x;
    const bot = (height - 1) * width + x;
    if (isBgLike(top) && !visited[top]) {
      visited[top] = 1;
      queue.push(top);
    }
    if (isBgLike(bot) && !visited[bot]) {
      visited[bot] = 1;
      queue.push(bot);
    }
  }
  for (let y = 0; y < height; y++) {
    const left = y * width;
    const right = y * width + (width - 1);
    if (isBgLike(left) && !visited[left]) {
      visited[left] = 1;
      queue.push(left);
    }
    if (isBgLike(right) && !visited[right]) {
      visited[right] = 1;
      queue.push(right);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    out[cur * 4 + 3] = 0;
    const x = cur % width;
    const y = Math.floor(cur / width);

    const neighbors = [
      x > 0 ? cur - 1 : -1,
      x < width - 1 ? cur + 1 : -1,
      y > 0 ? cur - width : -1,
      y < height - 1 ? cur + width : -1,
    ];
    for (const n of neighbors) {
      if (n >= 0 && !visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue.push(n);
      }
    }
  }

  return out;
}

function traceMaskContours(
  mask: Uint8Array,
  width: number,
  height: number
): Point2D[][] {
  type EdgeKey = string;
  const adj = new Map<EdgeKey, Point2D[]>();

  const addDirectedEdge = (ax: number, ay: number, bx: number, by: number) => {
    const key = `${ax},${ay}`;
    const list = adj.get(key) ?? [];
    list.push({ x: bx, y: by });
    adj.set(key, list);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      const topEmpty = y === 0 || !mask[(y - 1) * width + x];
      const rightEmpty = x === width - 1 || !mask[y * width + (x + 1)];
      const botEmpty = y === height - 1 || !mask[(y + 1) * width + x];
      const leftEmpty = x === 0 || !mask[y * width + (x - 1)];

      if (topEmpty) addDirectedEdge(x, y, x + 1, y);
      if (rightEmpty) addDirectedEdge(x + 1, y, x + 1, y + 1);
      if (botEmpty) addDirectedEdge(x + 1, y + 1, x, y + 1);
      if (leftEmpty) addDirectedEdge(x, y + 1, x, y);
    }
  }

  const loops: Point2D[][] = [];
  for (const [startKey, startTargets] of adj.entries()) {
    while (startTargets.length > 0) {
      const firstPt = startTargets.pop()!;
      const [sx, sy] = startKey.split(",").map(Number);
      const loop: Point2D[] = [{ x: sx, y: sy }, firstPt];
      let curPt = firstPt;
      let safety = 0;

      while (safety++ < 4000) {
        if (curPt.x === sx && curPt.y === sy) break;
        const nKey = `${curPt.x},${curPt.y}`;
        const candidates = adj.get(nKey);
        if (!candidates || candidates.length === 0) break;
        const nextPt = candidates.pop()!;
        loop.push(nextPt);
        curPt = nextPt;
      }

      if (loop.length >= 4) {
        loops.push(loop);
      }
    }
  }

  return loops;
}

export async function traceImageDataUrlToVectorShapes(params: {
  dataUrl: string;
  artboardId: string;
  targetX: number;
  targetY: number;
  targetWidthPx: number;
  maxColors?: number;
  sourceLabel?: string;
}): Promise<VectorTraceResult> {
  const {
    dataUrl,
    artboardId,
    targetX,
    targetY,
    targetWidthPx,
    maxColors = 5,
    sourceLabel = "Dropped Artwork",
  } = params;

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not load dropped image"));
    img.src = dataUrl;
  });

  const maxDim = 96;
  const aspect = img.naturalHeight > 0 ? img.naturalHeight / img.naturalWidth : 1;
  const w = Math.max(24, Math.min(maxDim, Math.round(img.naturalWidth || maxDim)));
  const h = Math.max(24, Math.min(maxDim, Math.round(w * aspect)));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { shapes: [], spots: [], groupId: `vec-grp-${Date.now()}` };
  }

  ctx.drawImage(img, 0, 0, w, h);
  const rawRgba = ctx.getImageData(0, 0, w, h).data;
  const cleanRgba = stripOuterBackground(rawRgba, w, h);
  const { spots, pixelToSpot } = extractSpotInksFromRgba(cleanRgba, maxColors);

  const scale = targetWidthPx / w;
  const renderedH = Math.round(h * scale);
  const groupId = `vec-trace-${Date.now()}`;
  const outShapes: GarmentShape[] = [];

  spots.forEach((spot, spotIdx) => {
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < pixelToSpot.length; i++) {
      if (pixelToSpot[i] === spotIdx) {
        mask[i] = 1;
      }
    }

    const loops = traceMaskContours(mask, w, h);
    const combinedAnchors: AnchorNode[] = [];

    loops.forEach((loop, lIdx) => {
      const mappedPts = loop.map((pt) => ({
        x: Math.round(targetX + pt.x * scale),
        y: Math.round(targetY + pt.y * scale),
      }));
      const simplified = simplifyPencilPoints(mappedPts);
      if (simplified.length < 3) return;
      const curveAnchors = computeCurvatureAnchors(simplified, true);
      curveAnchors.forEach((anc, aIdx) => {
        combinedAnchors.push({
          ...anc,
          id: `${groupId}-s${spotIdx}-l${lIdx}-a${aIdx}`,
          ...(aIdx === 0 && combinedAnchors.length > 0
            ? ({ subPathBreak: true } as AnchorNode & { subPathBreak?: boolean })
            : {}),
        });
      });
    });

    if (combinedAnchors.length >= 3) {
      outShapes.push({
        id: `${groupId}-path-${spotIdx}`,
        artboardId,
        layerId: "layer-silhouette-trace",
        groupId,
        name: `${sourceLabel} · ${spot.label} (${spot.hex})`,
        kind: "path",
        anchors: combinedAnchors,
        closed: true,
        isCompoundPath: loops.length > 1,
        x: 0,
        y: 0,
        w: Math.round(targetWidthPx),
        h: renderedH,
        fill: spot.hex,
        stroke: spot.hex,
        strokeWidth: 0.6,
        opacity: 1,
        locked: false,
        visible: true,
        swatchId: `spot-${spotIdx + 1}-${spot.hex.replace("#", "")}`,
      });
    }
  });

  return {
    shapes: outShapes,
    spots,
    groupId,
  };
}