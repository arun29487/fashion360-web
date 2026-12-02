import {
  BomLineItem,
  GarmentShape,
  PomGradeRow,
  SketchToolId,
  StyleGraph,
} from "./sketchTypes";

export interface DynamicGradeOptions {
  baseSizeCm: number;
  baseSizeKey?: string;
  sizeKeys?: string[];
  stepCm?: number;
  explicitSizesCm?: Record<string, number>;
}

function inferStyleStepCm(graph: StyleGraph, fallbackStep = 1.5): number {
  const existingGraded = graph.pomTable.find(
    (r) => r.gradedSizesCm && Object.keys(r.gradedSizesCm).length >= 2
  );
  if (existingGraded) {
    const vals = Object.values(existingGraded.gradedSizesCm);
    const diffs: number[] = [];
    for (let i = 1; i < vals.length; i++) {
      const d = Math.abs(Number((vals[i] - vals[i - 1]).toFixed(2)));
      if (d > 0) diffs.push(d);
    }
    if (diffs.length > 0) {
      return Number(
        (diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(2)
      );
    }
  }

  const text =
    `${graph.category} ${graph.styleName} ${graph.styleCode}`.toLowerCase();
  if (
    text.includes("woven") ||
    text.includes("jacket") ||
    text.includes("hoodie") ||
    text.includes("outer") ||
    text.includes("oversized") ||
    text.includes("drop-shoulder")
  ) {
    return 2.0;
  }
  if (
    text.includes("inner") ||
    text.includes("sleep") ||
    text.includes("rib")
  ) {
    return 1.25;
  }
  return fallbackStep;
}

function resolveStyleSizeKeys(graph: StyleGraph): string[] {
  const existingGraded = graph.pomTable.find(
    (r) => r.gradedSizesCm && Object.keys(r.gradedSizesCm).length > 0
  );
  if (existingGraded) {
    return Object.keys(existingGraded.gradedSizesCm);
  }
  return ["XS", "S", "M", "L", "XL"];
}

export function buildDynamicGradedSizes(
  graph: StyleGraph,
  options: DynamicGradeOptions
): Record<string, number> {
  if (
    options.explicitSizesCm &&
    Object.keys(options.explicitSizesCm).length > 0
  ) {
    return Object.fromEntries(
      Object.entries(options.explicitSizesCm).map(([k, v]) => [
        k,
        Number(v.toFixed(1)),
      ])
    );
  }

  const keys =
    options.sizeKeys && options.sizeKeys.length > 0
      ? options.sizeKeys
      : resolveStyleSizeKeys(graph);

  const step =
    typeof options.stepCm === "number" && options.stepCm > 0
      ? options.stepCm
      : inferStyleStepCm(graph);

  const anchorKey =
    options.baseSizeKey && keys.includes(options.baseSizeKey)
      ? options.baseSizeKey
      : keys.includes("M")
      ? "M"
      : keys[Math.floor(keys.length / 2)] ?? "M";

  const anchorIndex = Math.max(0, keys.indexOf(anchorKey));

  return Object.fromEntries(
    keys.map((sizeKey, idx) => {
      const offsetSteps = idx - anchorIndex;
      const gradedVal = options.baseSizeCm + offsetSteps * step;
      return [sizeKey, Number(gradedVal.toFixed(1))];
    })
  );
}

export function syncToolActionToStyleGraph(params: {
  prevGraph: StyleGraph;
  tool: SketchToolId;
  createdShapes: GarmentShape[];
  gradeOptions?: Partial<DynamicGradeOptions>;
}): StyleGraph {
  const { prevGraph, tool, createdShapes, gradeOptions } = params;
  if (createdShapes.length === 0) return prevGraph;

  let nextBom = [...prevGraph.bomItems];
  let nextPom = [...prevGraph.pomTable];
  let changed = false;

  for (const sh of createdShapes) {
    if (!sh.id.startsWith("sh-stamp-")) continue;

    if (
      tool === "pom_callout_arrow" ||
      tool === "grade_rule_point" ||
      tool === "size_table_pin" ||
      tool === "tolerance_badge"
    ) {
      const existingChestRow = prevGraph.pomTable.find((r) =>
        r.pomCode.toUpperCase().includes("CHEST")
      );
      const code =
        tool === "pom_callout_arrow"
          ? `POM-${prevGraph.styleCode}-01`
          : tool === "grade_rule_point"
          ? `GRD-${prevGraph.styleCode}-01`
          : tool === "size_table_pin"
          ? `SZ-${prevGraph.styleCode}-REF`
          : `TOL-${prevGraph.styleCode}-QC`;

      const fallbackBase =
        typeof sh.measurementCm === "number" && sh.measurementCm > 0
          ? sh.measurementCm
          : tool === "pom_callout_arrow" && existingChestRow
          ? existingChestRow.baseSizeCm
          : 0;

      const baseCm = gradeOptions?.baseSizeCm ?? fallbackBase;
      const gradedSizesCm = buildDynamicGradedSizes(prevGraph, {
        baseSizeCm: baseCm,
        baseSizeKey: gradeOptions?.baseSizeKey,
        sizeKeys: gradeOptions?.sizeKeys,
        stepCm: gradeOptions?.stepCm,
        explicitSizesCm: gradeOptions?.explicitSizesCm,
      });

      const row: PomGradeRow = {
        pomCode: code,
        description: `${prevGraph.brand} (${prevGraph.season}): ${
          sh.text || sh.name
        }`,
        toleranceCm: tool === "tolerance_badge" ? 0.5 : 0.4,
        baseSizeCm: Number(baseCm.toFixed(1)),
        gradedSizesCm,
      };
      nextPom = [row, ...nextPom.filter((r) => r.pomCode !== code)];
      changed = true;
      continue;
    }

    const bomMap: Partial<Record<SketchToolId, Omit<BomLineItem, "id">>> = {
      button_trim: {
        category: "RIB_TRIM",
        materialName: "4-Hole Poly Button (18L)",
        consumptionPerGarment: 4,
        unit: "pcs",
        wastagePct: 3,
        unitRateInr: 1.5,
      },
      zipper_trim: {
        category: "RIB_TRIM",
        materialName: "Nylon Coil Zipper (16cm)",
        consumptionPerGarment: 1,
        unit: "pcs",
        wastagePct: 2,
        unitRateInr: 18,
      },
      drawcord_trim: {
        category: "RIB_TRIM",
        materialName: "Braided Cotton Drawcord",
        consumptionPerGarment: 1.15,
        unit: "m",
        wastagePct: 4,
        unitRateInr: 6,
      },
      rib_trim_line: {
        category: "RIB_TRIM",
        materialName: "1x1 Lycra Rib Neck/Cuff Band",
        consumptionPerGarment: 0.06,
        unit: "kg",
        wastagePct: 5,
        unitRateInr: 420,
      },
      woven_label_tag: {
        category: "LABEL",
        materialName: `${prevGraph.brand} Main Neck Damask Woven Label`,
        consumptionPerGarment: 1,
        unit: "pcs",
        wastagePct: 2,
        unitRateInr: 3.2,
      },
      care_label_tag: {
        category: "LABEL",
        materialName: "Satin Wash & Care Instruction Label",
        consumptionPerGarment: 1,
        unit: "pcs",
        wastagePct: 2,
        unitRateInr: 1.4,
      },
      embroidery_badge: {
        category: "THREAD",
        materialName: "Chest Satin-Stitch Embroidery (3500 stitches)",
        consumptionPerGarment: 0.05,
        unit: "cones",
        wastagePct: 3,
        unitRateInr: 14,
      },
      seam_allowance: {
        category: "THREAD",
        materialName: "Overlock + Lockstitch Seam Thread (1.0cm SA)",
        consumptionPerGarment: 0.04,
        unit: "cones",
        wastagePct: 5,
        unitRateInr: 110,
      },
    };

    const spec = bomMap[tool];
    if (spec && !nextBom.some((b) => b.materialName === spec.materialName)) {
      nextBom.unshift({
        id: `bom-${tool}-${Date.now()}`,
        ...spec,
      });
      changed = true;
    }
  }

  if (!changed) return prevGraph;

  return {
    ...prevGraph,
    shapes: createdShapes,
    pomTable: nextPom,
    bomItems: nextBom,
    updatedAt: new Date().toISOString(),
  };
}

export function syncSeamAllowanceToStyleGraph(
  prevGraph: StyleGraph,
  shapeName: string,
  enabled: boolean,
  cm: number
): StyleGraph {
  const matName = `Seam Allowance Thread Spec (${cm}cm — ${shapeName})`;
  if (!enabled || cm <= 0) {
    const filtered = prevGraph.bomItems.filter(
      (b) => !b.materialName.includes(`— ${shapeName})`)
    );
    return filtered.length === prevGraph.bomItems.length
      ? prevGraph
      : { ...prevGraph, bomItems: filtered, updatedAt: new Date().toISOString() };
  }

  const nextItem: BomLineItem = {
    id: `bom-sa-${Date.now()}`,
    category: "THREAD",
    materialName: matName,
    consumptionPerGarment: Number((0.03 * cm).toFixed(3)),
    unit: "cones",
    wastagePct: 5,
    unitRateInr: 110,
  };

  return {
    ...prevGraph,
    bomItems: [
      nextItem,
      ...prevGraph.bomItems.filter(
        (b) => !b.materialName.includes(`— ${shapeName})`)
      ),
    ],
    updatedAt: new Date().toISOString(),
  };
}