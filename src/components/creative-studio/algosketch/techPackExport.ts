import { StyleGraph } from "./sketchTypes";

export function buildTechPackSummaryJson(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
) {
  const activeSeams = Object.entries(seamAllowanceCmById)
    .filter(([, cm]) => typeof cm === "number" && cm > 0)
    .map(([shapeId, cm]) => {
      const shape = graph.shapes.find((s) => s.id === shapeId);
      return {
        shapeId,
        shapeName: shape?.name ?? shapeId,
        seamAllowanceCm: cm,
      };
    });

  const bomQuantities = graph.bomItems.map(
    ({ unitRateInr: _ignoredRate, ...item }) => {
      const grossPerGarment =
        item.consumptionPerGarment * (1 + (item.wastagePct ?? 0) / 100);
      const batchQty = Number((grossPerGarment * microBatchUnits).toFixed(2));
      return {
        ...item,
        grossPerGarment: Number(grossPerGarment.toFixed(4)),
        microBatchUnits,
        batchQty,
      };
    }
  );

  return {
    exportedAt: new Date().toISOString(),
    styleCode: graph.styleCode,
    styleName: graph.styleName,
    brand: graph.brand,
    season: graph.season,
    microBatchUnits,
    seamAllowances: activeSeams,
    pomTable: graph.pomTable,
    bomItems: bomQuantities,
  };
}

export function triggerTechPackDownload(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
): string {
  const payload = buildTechPackSummaryJson(
    graph,
    seamAllowanceCmById,
    microBatchUnits
  );
  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${graph.styleCode}-techpack-bom-pom-${microBatchUnits}u.json`;
  link.click();
  URL.revokeObjectURL(url);
  return link.download;
}