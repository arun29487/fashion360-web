export type StudioId =
  | "AlgoKora"
  | "AlgoTinta"
  | "AlgoFolio"
  | "AlgoSutra"
  | "AlgoKino"
  | "AlgoVellum"
  | "ToffeeAI"
  | "AlgoNexus";

export interface StudioModuleMeta {
  id: StudioId;
  title: string;
  badge: string;
}

export const STUDIO_MODULES: StudioModuleMeta[] = [
  { id: "AlgoKora", title: "AlgoSketch — Vector & Flat CAD", badge: "Up to 6000% Zoom + Mirror" },
  { id: "AlgoTinta", title: "AlgoSwatch — Colorways & Lab-Dip Tone", badge: "Multi-SKU Matrix + Tone" },
  { id: "AlgoFolio", title: "AlgoLine — Linesheets & Capsule Decks", badge: "2/4/6-Up + QR Cards" },
  { id: "AlgoSutra", title: "AlgoDrape — 3D Cloth & Material Sim", badge: "GSM + 50u SAM/FOB" },
  { id: "AlgoKino", title: "AlgoReel — Catalog Reels & Motion", badge: "9:16 Drop + Audio Bus" },
  { id: "AlgoVellum", title: "AlgoSpec — Tech-Pack QA & E-Stamp", badge: "Preflight + Gate Stamp" },
  { id: "ToffeeAI", title: "Toffee AI — Generative Design Co-Pilot", badge: "Brand DNA + Croquis" },
  { id: "AlgoNexus", title: "AlgoNexus — STR Telemetry & Vendor Sync", badge: "30-Day STR + 50u Loop" },
];

export type VectorTool =
  | "select"
  | "pen"
  | "bezier"
  | "pencil"
  | "line"
  | "topstitch"
  | "stitch"
  | "rect"
  | "ellipse"
  | "poly"
  | "polygon"
  | "text"
  | "eyedropper"
  | "eraser"
  | "pan"
  | "dimension"
  | "scale"
  | "rotate"
  | "offset"
  | "duplicate";

export type ToolMode = VectorTool;

export interface Point2D {
  x: number;
  y: number;
}

export type Point = Point2D;

export interface VectorShape {
  id: string;
  type: Exclude<VectorTool, "select" | "eyedropper" | "eraser" | "pan"> | "polygon" | "stitch";
  name: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  fontSize?: number;
  pantoneCode?: string;
  points?: Point2D[];
  stroke: string;
  fill: string;
  strokeWidth: number;
  opacity: number;
  dashed?: boolean;
  text?: string;
  visible: boolean;
}

export interface PantoneSwatch {
  code: string;
  name: string;
  hex: string;
}

export type SwatchItem = PantoneSwatch;

export const PANTONE_LIBRARY: PantoneSwatch[] = [
  { code: "19-4052 TCX", name: "Classic Blue", hex: "#0F4C81" },
  { code: "18-1664 TCX", name: "Fiesta Red", hex: "#DD4124" },
  { code: "15-0343 TCX", name: "Greenery", hex: "#88B04B" },
  { code: "11-0601 TCX", name: "Bright White", hex: "#F4F5F0" },
  { code: "19-4008 TCX", name: "Caviar Black", hex: "#1E2022" },
  { code: "14-0848 TCX", name: "Mimosa Gold", hex: "#E6AF2E" },
  { code: "16-1546 TCX", name: "Living Coral", hex: "#FF6F61" },
  { code: "17-5104 TCX", name: "Ultimate Gray", hex: "#939597" },
];

export const ARTBOARD_W = 1120;
export const ARTBOARD_H = 620;
export const STUDIO_STORAGE_KEY = "algowear_creative_studio_state_v1";
export const MIN_ZOOM = 25;
export const MAX_ZOOM = 6000;

export async function saveToFDrive(
  fileName: string,
  content: string,
  subfolder: string,
  onStatus?: (msg: string) => void
): Promise<boolean> {
  try {
    const res = await fetch("/api/studio-export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName, content, subfolder }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      onStatus?.(`Export error: ${data?.error || "Failed to save to F:\\AlgowearStudio\\exports"}`);
      return false;
    }
    onStatus?.(`Saved to ${data.savedPath}`);
    return true;
  } catch {
    onStatus?.("Could not reach /api/studio-export. Check that Next.js dev server is running.");
    return false;
  }
}
