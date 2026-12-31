export interface SpotInkChannel {
  id: string;
  hex: string;
  label: string;
  coveragePct: number;
}

export function normalizeHex(hex: string): string {
  const clean = (hex || "").trim().replace(/^#/, "");
  if (clean.length === 3) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  if (clean.length === 6) {
    return `#${clean}`.toUpperCase();
  }
  return "#1F3B2C";
}

function rgbToHex(r: number, g: number, b: number): string {
  const to2 = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

function colorDistSq(
  a: [number, number, number],
  b: [number, number, number]
): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

export function extractSpotInksFromRgba(
  rgba: Uint8ClampedArray,
  maxColors = 6
): { spots: SpotInkChannel[]; pixelToSpot: Int32Array } {
  const count = Math.floor(rgba.length / 4);
  const pixelToSpot = new Int32Array(count);
  pixelToSpot.fill(-1);

  const samples: Array<[number, number, number]> = [];
  const sampleIndices: number[] = [];
  const step = Math.max(1, Math.floor(count / 4000));

  for (let i = 0; i < count; i += step) {
    const idx = i * 4;
    const alpha = rgba[idx + 3];
    if (alpha < 40) continue;
    samples.push([rgba[idx], rgba[idx + 1], rgba[idx + 2]]);
    sampleIndices.push(i);
  }

  if (samples.length === 0) {
    return { spots: [], pixelToSpot };
  }

  const k = Math.max(2, Math.min(maxColors, samples.length));
  const centroids: Array<[number, number, number]> = [samples[0]];

  while (centroids.length < k) {
    let bestSample = samples[0];
    let bestDist = -1;
    for (const s of samples) {
      let minD = Infinity;
      for (const c of centroids) {
        const d = colorDistSq(s, c);
        if (d < minD) minD = d;
      }
      if (minD > bestDist) {
        bestDist = minD;
        bestSample = s;
      }
    }
    if (bestDist <= 16) break;
    centroids.push([...bestSample] as [number, number, number]);
  }

  const clusterCount = centroids.length;
  for (let iter = 0; iter < 6; iter++) {
    const sums: Array<[number, number, number, number]> = Array.from(
      { length: clusterCount },
      () => [0, 0, 0, 0]
    );
    for (const s of samples) {
      let bestIdx = 0;
      let bestD = Infinity;
      for (let cIdx = 0; cIdx < clusterCount; cIdx++) {
        const d = colorDistSq(s, centroids[cIdx]);
        if (d < bestD) {
          bestD = d;
          bestIdx = cIdx;
        }
      }
      sums[bestIdx][0] += s[0];
      sums[bestIdx][1] += s[1];
      sums[bestIdx][2] += s[2];
      sums[bestIdx][3] += 1;
    }
    for (let cIdx = 0; cIdx < clusterCount; cIdx++) {
      if (sums[cIdx][3] > 0) {
        centroids[cIdx] = [
          sums[cIdx][0] / sums[cIdx][3],
          sums[cIdx][1] / sums[cIdx][3],
          sums[cIdx][2] / sums[cIdx][3],
        ];
      }
    }
  }

  const hits = new Array<number>(clusterCount).fill(0);
  for (let i = 0; i < count; i++) {
    const idx = i * 4;
    if (rgba[idx + 3] < 40) continue;
    const px: [number, number, number] = [rgba[idx], rgba[idx + 1], rgba[idx + 2]];
    let bestIdx = 0;
    let bestD = Infinity;
    for (let cIdx = 0; cIdx < clusterCount; cIdx++) {
      const d = colorDistSq(px, centroids[cIdx]);
      if (d < bestD) {
        bestD = d;
        bestIdx = cIdx;
      }
    }
    pixelToSpot[i] = bestIdx;
    hits[bestIdx] += 1;
  }

  const totalOpaque = Math.max(1, hits.reduce((a, b) => a + b, 0));
  const spots: SpotInkChannel[] = centroids
    .map((c, idx) => ({
      id: `spot-${idx + 1}`,
      hex: rgbToHex(c[0], c[1], c[2]),
      label: `Spot ${idx + 1}`,
      coveragePct: Math.round((hits[idx] / totalOpaque) * 100),
    }))
    .filter((s) => s.coveragePct >= 1)
    .sort((a, b) => b.coveragePct - a.coveragePct);

  return { spots, pixelToSpot };
}