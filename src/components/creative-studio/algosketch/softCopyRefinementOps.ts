import { AnchorNode, GarmentShape } from "./sketchTypes";

export interface SoftCopyRefineOptions {
  smoothPasses?: number;
  maxAnchors?: number;
  symmetrizeHorizontal?: boolean;
}

export function refineSoftCopyAnchors(
  anchors: AnchorNode[],
  options: SoftCopyRefineOptions = {}
): AnchorNode[] {
  const smoothPasses = Math.max(0, Math.min(4, options.smoothPasses ?? 2));
  const maxAnchors = Math.max(6, Math.min(64, options.maxAnchors ?? 32));
  const symmetrizeHorizontal = options.symmetrizeHorizontal ?? false;

  if (anchors.length < 4) return anchors;

  let pts = anchors.map((a) => ({
    x: Number(a.point.x) || 0,
    y: Number(a.point.y) || 0,
    smooth: a.smooth ?? true,
  }));

  for (let pass = 0; pass < smoothPasses; pass += 1) {
    if (pts.length < 4) break;
    pts = pts.map((curr, idx) => {
      const prev = pts[(idx - 1 + pts.length) % pts.length];
      const next = pts[(idx + 1) % pts.length];
      return {
        x: Number((prev.x * 0.2 + curr.x * 0.6 + next.x * 0.2).toFixed(1)),
        y: Number((prev.y * 0.2 + curr.y * 0.6 + next.y * 0.2).toFixed(1)),
        smooth: curr.smooth,
      };
    });
  }

  if (pts.length > maxAnchors) {
    const stride = pts.length / maxAnchors;
    const sampled = [];
    for (let i = 0; i < maxAnchors; i += 1) {
      sampled.push(pts[Math.min(pts.length - 1, Math.floor(i * stride))]);
    }
    pts = sampled;
  }

  if (symmetrizeHorizontal && pts.length >= 4) {
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
    }
    const midX = (minX + maxX) / 2;
    pts = pts.map((p) => {
      const dx = p.x - midX;
      const mirrorX = midX - dx;
      return {
        ...p,
        x: Number((midX + dx * 0.75 + (mirrorX - midX) * 0.25).toFixed(1)),
      };
    });
  }

  const stamp = Date.now();
  return pts.map((p, idx) => ({
    id: `anc-ref-${stamp}-${idx}`,
    point: { x: p.x, y: p.y },
    smooth: p.smooth,
  }));
}

export function refineSoftCopyShape(
  shape: GarmentShape,
  options: SoftCopyRefineOptions = {}
): GarmentShape {
  if (!shape.anchors || shape.anchors.length < 4) return shape;
  return {
    ...shape,
    anchors: refineSoftCopyAnchors(shape.anchors, options),
  };
}
