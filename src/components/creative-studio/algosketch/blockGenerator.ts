import {
  AnchorNode,
  GarmentShape,
  PomGradeRow,
  STITCH_DASH_MAP,
} from "./sketchTypes";
import {
  BodyFitType,
  DEFAULT_MEASUREMENT_SHEETS,
  GarmentBlockCategory,
  GarmentGender,
  MeasurementUnit,
  SILHOUETTE_CATALOG,
  SilhouetteCatalogItem,
  UserMeasurementSheet,
} from "./silhouetteCatalog";

export type {
  BodyFitType,
  GarmentBlockCategory,
  GarmentGender,
  MeasurementUnit,
  SilhouetteCatalogItem,
  UserMeasurementSheet,
};
export { DEFAULT_MEASUREMENT_SHEETS, SILHOUETTE_CATALOG };

export function deriveBackMeasurements(
  sheet: UserMeasurementSheet
): UserMeasurementSheet {
  const backNeckDropCm =
    sheet.category === "TANK_CAMI_BODYSUIT"
      ? +Math.max(2.5, sheet.neckDropCm * 0.45).toFixed(1)
      : +Math.max(1.8, Math.min(3.5, sheet.neckDropCm * 0.3)).toFixed(1);

  const isHiLo = sheet.blockName.toLowerCase().includes("high-low");
  const backHpsLengthCm = +(sheet.hpsLengthCm + (isHiLo ? 4.0 : 0)).toFixed(1);

  const backRiseExtraCm =
    sheet.category === "INNERWEAR_TRUNK"
      ? 3.0
      : sheet.category === "LOUNGE_SHORTS"
      ? 4.5
      : 5.5;

  return {
    ...sheet,
    backNeckDropCm,
    backHpsLengthCm,
    backRiseExtraCm,
  };
}

export function buildPresetSheetForCatalogItem(
  item: SilhouetteCatalogItem
): UserMeasurementSheet {
  const base = { ...DEFAULT_MEASUREMENT_SHEETS[item.category] };
  const nameLower = item.name.toLowerCase();
  const genderScale =
    item.gender === "WOMENS" ? 0.88 : item.gender === "UNISEX" ? 1.03 : 1.0;
  const fitScale =
    item.bodyFit === "FITTED"
      ? 0.9
      : item.bodyFit === "BOXY"
      ? 1.08
      : item.bodyFit === "RELAXED"
      ? 1.04
      : 1.0;
  const lengthMult = nameLower.includes("crop")
    ? 0.82
    : nameLower.includes("longline")
    ? 1.12
    : 1.0;
  const mult = +(genderScale * fitScale).toFixed(3);

  const scaled: UserMeasurementSheet = {
    ...base,
    blockName: item.name,
    gender: item.gender,
    category: item.category,
    bodyFit: item.bodyFit,
    halfChestCm: base.halfChestCm ? +(base.halfChestCm * mult).toFixed(1) : 0,
    hpsLengthCm: base.hpsLengthCm
      ? +(base.hpsLengthCm * genderScale * lengthMult).toFixed(1)
      : 0,
    acrossShoulderCm: base.acrossShoulderCm
      ? +(base.acrossShoulderCm * mult).toFixed(1)
      : 0,
    sleeveLengthCm: base.sleeveLengthCm
      ? +(base.sleeveLengthCm * genderScale).toFixed(1)
      : 0,
    waistCm: base.waistCm ? +(base.waistCm * mult).toFixed(1) : 0,
    outseamCm: base.outseamCm
      ? +(base.outseamCm * (item.gender === "WOMENS" ? 0.95 : 1)).toFixed(1)
      : 0,
    hemOpeningCm: base.hemOpeningCm
      ? +(base.hemOpeningCm * mult).toFixed(1)
      : 0,
  };

  return deriveBackMeasurements(scaled);
}

export function cmToDisplayUnit(cmVal: number, unit: MeasurementUnit): number {
  if (unit === "cm") return +cmVal.toFixed(1);
  return +(cmVal / 2.54).toFixed(2);
}

export function displayUnitToCm(
  inputVal: number,
  unit: MeasurementUnit
): number {
  if (unit === "cm") return inputVal;
  return +(inputVal * 2.54).toFixed(2);
}

export function isBottomCategory(cat: GarmentBlockCategory): boolean {
  return (
    cat === "LOUNGE_JOGGER" ||
    cat === "LOUNGE_SHORTS" ||
    cat === "INNERWEAR_TRUNK" ||
    cat === "DENIM_TROUSER"
  );
}

const PX_PER_CM = 4.6;
const BOARD_CENTER_X = 560;
const TOP_ORIGIN_Y = 95;

function pt(
  id: string,
  x: number,
  y: number,
  smooth = false,
  handleIn?: { x: number; y: number },
  handleOut?: { x: number; y: number }
): AnchorNode {
  return {
    id,
    point: { x: Math.round(x), y: Math.round(y) },
    smooth,
    handleIn: handleIn
      ? { x: Math.round(handleIn.x), y: Math.round(handleIn.y) }
      : undefined,
    handleOut: handleOut
      ? { x: Math.round(handleOut.x), y: Math.round(handleOut.y) }
      : undefined,
  };
}

export function generateBlockFromMeasurements(
  rawSheet: UserMeasurementSheet,
  artboardId: string,
  side: "FRONT" | "BACK" = "FRONT"
): { shapes: GarmentShape[]; pomRows: PomGradeRow[] } {
  const sheet = deriveBackMeasurements(rawSheet);
  const uid = `${side.toLowerCase()}-${Date.now().toString().slice(-4)}-${Math.floor(
    Math.random() * 90 + 10
  )}`;
  const sideLabel = side === "BACK" ? "Back" : "Front";
  const nameLower = sheet.blockName.toLowerCase();

  if (isBottomCategory(sheet.category)) {
    const isTrunk = sheet.category === "INNERWEAR_TRUNK";
    const isShorts = sheet.category === "LOUNGE_SHORTS";
    const waistHalfPx = Math.max(70, (sheet.waistCm * PX_PER_CM) / 2);
    const hipHalfPx = waistHalfPx * (isTrunk ? 1.06 : 1.18);
    const scaleY = isTrunk ? 5.6 : isShorts ? 4.8 : 4.2;
    const effectiveOutseam =
      side === "BACK"
        ? sheet.outseamCm + sheet.backRiseExtraCm * 0.45
        : sheet.outseamCm;
    const legOutseamPx = Math.max(110, effectiveOutseam * scaleY);
    const hemPx = Math.max(38, sheet.hemOpeningCm * (isTrunk ? 3.8 : 3.2));
    const risePx =
      (isTrunk
        ? legOutseamPx * 0.62
        : isShorts
        ? legOutseamPx * 0.54
        : legOutseamPx * 0.28) +
      (side === "BACK" ? sheet.backRiseExtraCm * 2.5 : 0);
    const isFoldover = nameLower.includes("foldover");
    const wbHeight = isFoldover ? 44 : isTrunk ? 26 : 30;

    const topY = TOP_ORIGIN_Y;
    const wbBotY = topY + wbHeight;
    const crotchY = wbBotY + risePx;
    const hemY = wbBotY + legOutseamPx;

    const waistband: GarmentShape = {
      id: `blk-wb-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: `${sheet.blockName} (${sideLabel}) — Waistband`,
      kind: "path",
      closed: true,
      anchors: [
        pt("wb-1", BOARD_CENTER_X - waistHalfPx, topY),
        pt("wb-2", BOARD_CENTER_X + waistHalfPx, topY),
        pt("wb-3", BOARD_CENTER_X + waistHalfPx, wbBotY),
        pt("wb-4", BOARD_CENTER_X - waistHalfPx, wbBotY),
      ],
      fill: "rgba(245, 158, 11, 0.14)",
      stroke: "#d97706",
      strokeWidth: 1.6,
      stitchPreset: "CHAINSTITCH",
      dashArray: STITCH_DASH_MAP.CHAINSTITCH,
      opacity: 1,
      locked: false,
      visible: true,
    };

    const bodyAnchors: AnchorNode[] = [
      pt("leg-1", BOARD_CENTER_X - waistHalfPx, wbBotY),
      pt("leg-2", BOARD_CENTER_X + waistHalfPx, wbBotY),
      pt(
        "leg-3",
        BOARD_CENTER_X + hipHalfPx,
        wbBotY + risePx * 0.72,
        true,
        { x: BOARD_CENTER_X + hipHalfPx, y: wbBotY + risePx * 0.35 },
        { x: BOARD_CENTER_X + hipHalfPx, y: wbBotY + risePx * 1.1 }
      ),
      pt("leg-4", BOARD_CENTER_X + hemPx + 14, hemY),
      pt("leg-5", BOARD_CENTER_X + 14, hemY),
      pt("leg-6", BOARD_CENTER_X, crotchY),
      pt("leg-7", BOARD_CENTER_X - 14, hemY),
      pt("leg-8", BOARD_CENTER_X - hemPx - 14, hemY),
      pt(
        "leg-9",
        BOARD_CENTER_X - hipHalfPx,
        wbBotY + risePx * 0.72,
        true,
        { x: BOARD_CENTER_X - hipHalfPx, y: wbBotY + risePx * 1.1 },
        { x: BOARD_CENTER_X - hipHalfPx, y: wbBotY + risePx * 0.35 }
      ),
    ];

    const bodyShape: GarmentShape = {
      id: `blk-bottom-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: `${sheet.blockName} (${sideLabel}) — Main Panel`,
      kind: "path",
      closed: true,
      anchors: bodyAnchors,
      fill: "rgba(15, 76, 129, 0.08)",
      stroke: "#0284c7",
      strokeWidth: 1.75,
      stitchPreset: "SOLID_SEAM",
      opacity: 1,
      locked: false,
      visible: true,
    };

    const shapes: GarmentShape[] = [waistband, bodyShape];

    if (
      side === "FRONT" &&
      (nameLower.includes("pocket") || nameLower.includes("cargo"))
    ) {
      const pktTopY = Math.round(wbBotY + Math.min(48, (hemY - wbBotY) * 0.28));
      const pktH = 34;
      const pktW = 24;
      const leftInnerX = Math.round(BOARD_CENTER_X - hipHalfPx + 8);
      const rightOuterX = Math.round(BOARD_CENTER_X + hipHalfPx - 8 - pktW);
      const pktLabel = nameLower.includes("zip")
        ? "Zip Pocket"
        : "Side / Cargo Pocket";

      shapes.push(
        {
          id: `blk-side-pkt-l-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: `Left ${pktLabel}`,
          kind: "path",
          closed: true,
          anchors: [
            pt("spl-1", leftInnerX, pktTopY),
            pt("spl-2", leftInnerX + pktW, pktTopY),
            pt("spl-3", leftInnerX + pktW, pktTopY + pktH),
            pt("spl-4", leftInnerX, pktTopY + pktH),
          ],
          fill: "rgba(16, 185, 129, 0.1)",
          stroke: "#059669",
          strokeWidth: 1.25,
          stitchPreset: "SINGLE_NEEDLE",
          dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
          opacity: 0.9,
          locked: false,
          visible: true,
        },
        {
          id: `blk-side-pkt-r-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: `Right ${pktLabel}`,
          kind: "path",
          closed: true,
          anchors: [
            pt("spr-1", rightOuterX, pktTopY),
            pt("spr-2", rightOuterX + pktW, pktTopY),
            pt("spr-3", rightOuterX + pktW, pktTopY + pktH),
            pt("spr-4", rightOuterX, pktTopY + pktH),
          ],
          fill: "rgba(16, 185, 129, 0.1)",
          stroke: "#059669",
          strokeWidth: 1.25,
          stitchPreset: "SINGLE_NEEDLE",
          dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
          opacity: 0.9,
          locked: false,
          visible: true,
        }
      );
    }

    if (
      side === "FRONT" &&
      (nameLower.includes("drawstring") ||
        sheet.category === "LOUNGE_JOGGER" ||
        sheet.category === "LOUNGE_SHORTS")
    ) {
      shapes.push(
        {
          id: `blk-cord-l-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: "Drawstring Cord Left",
          kind: "line",
          x: Math.round(BOARD_CENTER_X - 8),
          y: Math.round(wbBotY),
          w: -5,
          h: 38,
          fill: "none",
          stroke: "#d97706",
          strokeWidth: 1.7,
          opacity: 0.95,
          locked: false,
          visible: true,
        },
        {
          id: `blk-cord-r-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: "Drawstring Cord Right",
          kind: "line",
          x: Math.round(BOARD_CENTER_X + 8),
          y: Math.round(wbBotY),
          w: 5,
          h: 38,
          fill: "none",
          stroke: "#d97706",
          strokeWidth: 1.7,
          opacity: 0.95,
          locked: false,
          visible: true,
        }
      );
    }

    if (nameLower.includes("stirrup")) {
      shapes.push(
        {
          id: `blk-stirrup-l-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: `${sideLabel} Left Stirrup Strap`,
          kind: "line",
          x: Math.round(BOARD_CENTER_X - hemPx - 14),
          y: Math.round(hemY),
          w: 0,
          h: 16,
          fill: "none",
          stroke: "#059669",
          strokeWidth: 2,
          opacity: 0.95,
          locked: false,
          visible: true,
        },
        {
          id: `blk-stirrup-r-${uid}`,
          artboardId,
          layerId: "layer-main",
          name: `${sideLabel} Right Stirrup Strap`,
          kind: "line",
          x: Math.round(BOARD_CENTER_X + hemPx + 14),
          y: Math.round(hemY),
          w: 0,
          h: 16,
          fill: "none",
          stroke: "#059669",
          strokeWidth: 2,
          opacity: 0.95,
          locked: false,
          visible: true,
        }
      );
    }

    if (nameLower.includes("7/8") || nameLower.includes("ankle")) {
      const ankleY = Math.round(hemY - 18);
      shapes.push({
        id: `blk-ankle-cuff-${uid}`,
        artboardId,
        layerId: "layer-main",
        name: `${sideLabel} Ankle Cuff Stitch`,
        kind: "stitch",
        x: Math.round(BOARD_CENTER_X - hemPx - 12),
        y: ankleY,
        w: Math.round((hemPx + 12) * 2),
        h: 0,
        fill: "none",
        stroke: "#059669",
        strokeWidth: 1.4,
        stitchPreset: "TWIN_NEEDLE",
        dashArray: STITCH_DASH_MAP.TWIN_NEEDLE,
        opacity: 0.9,
        locked: false,
        visible: true,
      });
    }

    const pomRows: PomGradeRow[] = [
      {
        pomCode: "WAIST_RELAXED",
        description: `${sheet.blockName} — 1/2 Waist Relaxed`,
        toleranceCm: 1.0,
        baseSizeCm: +sheet.waistCm.toFixed(1),
        gradedSizesCm: {
          S: +(sheet.waistCm - 3).toFixed(1),
          M: +sheet.waistCm.toFixed(1),
          L: +(sheet.waistCm + 3).toFixed(1),
          XL: +(sheet.waistCm + 6).toFixed(1),
        },
      },
      {
        pomCode: isTrunk ? "SIDE_LENGTH" : "OUTSEAM_LENGTH",
        description: `${sheet.blockName} — Front Outseam (Back Rise +${sheet.backRiseExtraCm} cm)`,
        toleranceCm: 1.0,
        baseSizeCm: +sheet.outseamCm.toFixed(1),
        gradedSizesCm: {
          S: +(sheet.outseamCm - 2).toFixed(1),
          M: +sheet.outseamCm.toFixed(1),
          L: +(sheet.outseamCm + 2).toFixed(1),
          XL: +(sheet.outseamCm + 4).toFixed(1),
        },
      },
      {
        pomCode: "HEM_OPENING",
        description: `${sheet.blockName} — Leg / Hem Opening`,
        toleranceCm: 0.75,
        baseSizeCm: +sheet.hemOpeningCm.toFixed(1),
        gradedSizesCm: {
          S: +(sheet.hemOpeningCm - 1).toFixed(1),
          M: +sheet.hemOpeningCm.toFixed(1),
          L: +(sheet.hemOpeningCm + 1).toFixed(1),
          XL: +(sheet.hemOpeningCm + 2).toFixed(1),
        },
      },
    ];

    return { shapes, pomRows };
  }

  const isSleeveless = sheet.category === "TANK_CAMI_BODYSUIT";
  const isLongSleeve =
    sheet.category === "HOODIE_SWEATSHIRT" ||
    sheet.category === "WOVEN_SHIRT_OVERSHIRT" ||
    sheet.category === "BLAZER_OUTERWEAR" ||
    sheet.sleeveLengthCm >= 45;
  const isHoodie =
    nameLower.includes("hood") || nameLower.includes("hoodie");
  const hasZip = nameLower.includes("zip");
  const isFullOrHalfLongZip =
    nameLower.includes("zip-through") ||
    nameLower.includes("zip through") ||
    nameLower.includes("zip-up") ||
    nameLower.includes("full-zip") ||
    nameLower.includes("double-zip");
  const hasChestPocket =
    (nameLower.includes("pocket") ||
      sheet.category === "WOVEN_SHIRT_OVERSHIRT" ||
      sheet.category === "BLAZER_OUTERWEAR") &&
    !isHoodie;
  const isDoublePocket =
    nameLower.includes("double-layer") || nameLower.includes("double-pocket");
  const isDressOrSkirt = sheet.category === "DRESS_SKIRT";

  const activeLengthCm =
    side === "BACK" ? sheet.backHpsLengthCm : sheet.hpsLengthCm;
  const activeNeckDropCm =
    side === "BACK" ? sheet.backNeckDropCm : sheet.neckDropCm;

  const halfChestPx = Math.max(85, (sheet.halfChestCm * PX_PER_CM) / 2);
  const halfShoulderPx = Math.max(60, (sheet.acrossShoulderCm * PX_PER_CM) / 2);
  const halfHemPx = Math.max(
    isDressOrSkirt ? 115 : 82,
    (sheet.hemOpeningCm * PX_PER_CM) / 2
  );
  const lengthPx = Math.max(200, activeLengthCm * PX_PER_CM);
  const halfNeckPx = Math.max(28, (sheet.neckWidthCm * PX_PER_CM) / 2);
  const neckDropPx = Math.max(10, activeNeckDropCm * PX_PER_CM);
  const sleeveLenPx = isSleeveless
    ? 0
    : Math.max(55, Math.min(260, sheet.sleeveLengthCm * 3.5));

  const shoulderSlopeY = TOP_ORIGIN_Y + (isSleeveless ? 14 : 22);
  const armholeDepthY = shoulderSlopeY + Math.max(76, halfChestPx * 0.78);
  const hemY = TOP_ORIGIN_Y + lengthPx;

  const torsoAnchors: AnchorNode[] = [
    pt("hps-l", BOARD_CENTER_X - halfNeckPx, TOP_ORIGIN_Y),
    pt(
      "neck-cf",
      BOARD_CENTER_X,
      TOP_ORIGIN_Y + neckDropPx,
      true,
      { x: BOARD_CENTER_X - halfNeckPx * 0.65, y: TOP_ORIGIN_Y + neckDropPx },
      { x: BOARD_CENTER_X + halfNeckPx * 0.65, y: TOP_ORIGIN_Y + neckDropPx }
    ),
    pt("hps-r", BOARD_CENTER_X + halfNeckPx, TOP_ORIGIN_Y),
    pt("sh-r", BOARD_CENTER_X + halfShoulderPx, shoulderSlopeY),
    pt(
      "arm-r",
      BOARD_CENTER_X + halfChestPx,
      armholeDepthY,
      true,
      { x: BOARD_CENTER_X + halfShoulderPx * 0.94, y: armholeDepthY - 24 },
      { x: BOARD_CENTER_X + halfChestPx, y: armholeDepthY + 18 }
    ),
    pt("hem-r", BOARD_CENTER_X + halfHemPx, hemY),
    pt("hem-l", BOARD_CENTER_X - halfHemPx, hemY),
    pt(
      "arm-l",
      BOARD_CENTER_X - halfChestPx,
      armholeDepthY,
      true,
      { x: BOARD_CENTER_X - halfChestPx, y: armholeDepthY + 18 },
      { x: BOARD_CENTER_X - halfShoulderPx * 0.94, y: armholeDepthY - 24 }
    ),
    pt("sh-l", BOARD_CENTER_X - halfShoulderPx, shoulderSlopeY),
  ];

  const torsoShape: GarmentShape = {
    id: `blk-torso-${uid}`,
    artboardId,
    layerId: "layer-main",
    name: `${sheet.blockName} (${sideLabel}) — Torso`,
    kind: "path",
    closed: true,
    anchors: torsoAnchors,
    fill: "rgba(15, 76, 129, 0.08)",
    stroke: "#0284c7",
    strokeWidth: 1.75,
    stitchPreset: "SOLID_SEAM",
    opacity: 1,
    locked: false,
    visible: true,
  };

  const shapes: GarmentShape[] = [torsoShape];

  if (side === "FRONT" && hasChestPocket) {
    const pktX = Math.round(BOARD_CENTER_X + Math.min(28, halfChestPx * 0.25));
    const pktY = Math.round(armholeDepthY + 14);
    const pktW = 28;
    const pktH = 30;
    shapes.push({
      id: `blk-chest-pkt-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: "Left Chest Pocket",
      kind: "path",
      closed: true,
      anchors: [
        pt("cp-1", pktX, pktY),
        pt("cp-2", pktX + pktW, pktY),
        pt("cp-3", pktX + pktW, pktY + pktH),
        pt("cp-4", pktX, pktY + pktH),
      ],
      fill: "rgba(16, 185, 129, 0.1)",
      stroke: "#059669",
      strokeWidth: 1.25,
      stitchPreset: "SINGLE_NEEDLE",
      dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
      opacity: 0.9,
      locked: false,
      visible: true,
    });

    if (isDoublePocket) {
      shapes.push({
        id: `blk-chest-pkt-2-${uid}`,
        artboardId,
        layerId: "layer-main",
        name: "Left Chest Pocket — Outer Layer",
        kind: "path",
        closed: true,
        anchors: [
          pt("cp2-1", pktX + 3, pktY + 6),
          pt("cp2-2", pktX + pktW + 3, pktY + 6),
          pt("cp2-3", pktX + pktW + 3, pktY + pktH + 4),
          pt("cp2-4", pktX + 3, pktY + pktH + 4),
        ],
        fill: "rgba(16, 185, 129, 0.16)",
        stroke: "#059669",
        strokeWidth: 1.25,
        stitchPreset: "SINGLE_NEEDLE",
        dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
        opacity: 0.95,
        locked: false,
        visible: true,
      });
    }
  }

  if (isHoodie) {
    const hoodTopY = TOP_ORIGIN_Y - 38;
    const hoodHalfW = Math.round(halfNeckPx + 14);
    shapes.push({
      id: `blk-hood-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: `${sheet.blockName} (${sideLabel}) — Hood`,
      kind: "path",
      closed: true,
      anchors: [
        pt("hd-1", BOARD_CENTER_X - halfNeckPx, TOP_ORIGIN_Y),
        pt("hd-2", BOARD_CENTER_X - hoodHalfW, hoodTopY + 8, true),
        pt("hd-3", BOARD_CENTER_X, hoodTopY - 4, true),
        pt("hd-4", BOARD_CENTER_X + hoodHalfW, hoodTopY + 8, true),
        pt("hd-5", BOARD_CENTER_X + halfNeckPx, TOP_ORIGIN_Y),
      ],
      fill: "rgba(16, 185, 129, 0.09)",
      stroke: "#059669",
      strokeWidth: 1.5,
      stitchPreset: "SOLID_SEAM",
      opacity: 0.95,
      locked: false,
      visible: true,
    });
  }

  if (
    side === "FRONT" &&
    (nameLower.includes("waffle") || nameLower.includes("thermal"))
  ) {
    const startY = armholeDepthY + 10;
    const endY = hemY - 20;
    const stepPx = 18;
    const innerHalfW = Math.max(36, Math.min(halfChestPx, halfHemPx) - 14);
    let idx = 0;

    for (let y = startY; y <= endY; y += stepPx) {
      shapes.push({
        id: `blk-waffle-h-${uid}-${idx}`,
        artboardId,
        layerId: "layer-main",
        name: `Waffle Knit Row ${idx + 1}`,
        kind: "line",
        x: Math.round(BOARD_CENTER_X - innerHalfW),
        y: Math.round(y),
        w: Math.round(innerHalfW * 2),
        h: 0,
        fill: "none",
        stroke: "#0ea5e9",
        strokeWidth: 1.0,
        dashArray: "4 3",
        opacity: 0.65,
        locked: false,
        visible: true,
      });
      idx++;
    }

    for (
      let x = BOARD_CENTER_X - innerHalfW;
      x <= BOARD_CENTER_X + innerHalfW;
      x += stepPx
    ) {
      shapes.push({
        id: `blk-waffle-v-${uid}-${idx}`,
        artboardId,
        layerId: "layer-main",
        name: `Waffle Knit Col ${idx + 1}`,
        kind: "line",
        x: Math.round(x),
        y: Math.round(startY),
        w: 0,
        h: Math.max(10, Math.round(endY - startY)),
        fill: "none",
        stroke: "#0ea5e9",
        strokeWidth: 1.0,
        dashArray: "4 3",
        opacity: 0.65,
        locked: false,
        visible: true,
      });
      idx++;
    }
  } else if (
    side === "FRONT" &&
    (nameLower.includes("striped") || nameLower.includes("stripe"))
  ) {
    const startY = armholeDepthY + 14;
    const endY = hemY - 22;
    const stepPx = 22;
    const innerHalfW = Math.max(36, Math.min(halfChestPx, halfHemPx) - 12);
    let sIdx = 0;
    for (let y = startY; y <= endY; y += stepPx) {
      shapes.push({
        id: `blk-stripe-${uid}-${sIdx}`,
        artboardId,
        layerId: "layer-main",
        name: `Stripe Band ${sIdx + 1}`,
        kind: "line",
        x: Math.round(BOARD_CENTER_X - innerHalfW),
        y: Math.round(y),
        w: Math.round(innerHalfW * 2),
        h: 0,
        fill: "none",
        stroke: "#059669",
        strokeWidth: 1.5,
        opacity: 0.7,
        locked: false,
        visible: true,
      });
      sIdx++;
    }
  }

  if (nameLower.includes("raglan")) {
    const ragStartX = halfNeckPx + 6;
    const ragStartY = TOP_ORIGIN_Y + 4;
    const ragEndX = halfChestPx - 4;
    const ragEndY = armholeDepthY - 4;
    shapes.push(
      {
        id: `blk-raglan-l-${uid}`,
        artboardId,
        layerId: "layer-main",
        name: `${sideLabel} Left Raglan Seam`,
        kind: "line",
        x: Math.round(BOARD_CENTER_X - ragStartX),
        y: Math.round(ragStartY),
        w: -Math.max(12, Math.round(ragEndX - ragStartX)),
        h: Math.max(20, Math.round(ragEndY - ragStartY)),
        fill: "none",
        stroke: "#059669",
        strokeWidth: 1.5,
        dashArray: "5 3",
        opacity: 0.9,
        locked: false,
        visible: true,
      },
      {
        id: `blk-raglan-r-${uid}`,
        artboardId,
        layerId: "layer-main",
        name: `${sideLabel} Right Raglan Seam`,
        kind: "line",
        x: Math.round(BOARD_CENTER_X + ragStartX),
        y: Math.round(ragStartY),
        w: Math.max(12, Math.round(ragEndX - ragStartX)),
        h: Math.max(20, Math.round(ragEndY - ragStartY)),
        fill: "none",
        stroke: "#059669",
        strokeWidth: 1.5,
        dashArray: "5 3",
        opacity: 0.9,
        locked: false,
        visible: true,
      }
    );
  }

  if (!isSleeveless) {
    const sleeveDropX = isLongSleeve ? sleeveLenPx * 0.64 : sleeveLenPx * 0.86;
    const sleeveDropY = isLongSleeve ? sleeveLenPx * 0.76 : sleeveLenPx * 0.48;
    const cuffHalfPx = Math.max(
      24,
      (armholeDepthY - shoulderSlopeY) * (isLongSleeve ? 0.34 : 0.44)
    );

    const leftSleeve: GarmentShape = {
      id: `blk-slv-l-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: `${sheet.blockName} (${sideLabel}) — Left Sleeve`,
      kind: "path",
      closed: true,
      anchors: [
        pt("sl-1", BOARD_CENTER_X - halfShoulderPx, shoulderSlopeY),
        pt(
          "sl-2",
          BOARD_CENTER_X - halfShoulderPx - sleeveDropX,
          shoulderSlopeY + sleeveDropY
        ),
        pt(
          "sl-3",
          BOARD_CENTER_X - halfShoulderPx - sleeveDropX + cuffHalfPx * 0.45,
          shoulderSlopeY + sleeveDropY + cuffHalfPx * 1.55
        ),
        pt("sl-4", BOARD_CENTER_X - halfChestPx, armholeDepthY),
      ],
      fill: "rgba(15, 76, 129, 0.05)",
      stroke: "#0284c7",
      strokeWidth: 1.6,
      stitchPreset: "SOLID_SEAM",
      opacity: 1,
      locked: false,
      visible: true,
    };

    const rightSleeve: GarmentShape = {
      id: `blk-slv-r-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: `${sheet.blockName} (${sideLabel}) — Right Sleeve`,
      kind: "path",
      closed: true,
      anchors: [
        pt("sr-1", BOARD_CENTER_X + halfShoulderPx, shoulderSlopeY),
        pt(
          "sr-2",
          BOARD_CENTER_X + halfShoulderPx + sleeveDropX,
          shoulderSlopeY + sleeveDropY
        ),
        pt(
          "sr-3",
          BOARD_CENTER_X + halfShoulderPx + sleeveDropX - cuffHalfPx * 0.45,
          shoulderSlopeY + sleeveDropY + cuffHalfPx * 1.55
        ),
        pt("sr-4", BOARD_CENTER_X + halfChestPx, armholeDepthY),
      ],
      fill: "rgba(15, 76, 129, 0.05)",
      stroke: "#0284c7",
      strokeWidth: 1.6,
      stitchPreset: "SOLID_SEAM",
      opacity: 1,
      locked: false,
      visible: true,
    };

    shapes.push(leftSleeve, rightSleeve);
  }

  if (side === "FRONT" && isHoodie && !isFullOrHalfLongZip) {
    const pktHalfW = Math.round(Math.min(halfChestPx, halfHemPx) * 0.56);
    const pktTopY = Math.round(hemY - 78);
    const pktH = 54;
    shapes.push({
      id: `blk-pocket-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: "Front Kangaroo Pocket",
      kind: "path",
      closed: true,
      anchors: [
        pt("pk-1", BOARD_CENTER_X - pktHalfW, pktTopY),
        pt("pk-2", BOARD_CENTER_X + pktHalfW, pktTopY),
        pt("pk-3", BOARD_CENTER_X + pktHalfW + 6, pktTopY + pktH),
        pt("pk-4", BOARD_CENTER_X - pktHalfW - 6, pktTopY + pktH),
      ],
      fill: "rgba(16, 185, 129, 0.08)",
      stroke: "#059669",
      strokeWidth: 1.35,
      stitchPreset: "SINGLE_NEEDLE",
      dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
      opacity: 0.9,
      locked: false,
      visible: true,
    });
  }

  shapes.push({
    id: `blk-hemstitch-${uid}`,
    artboardId,
    layerId: "layer-main",
    name: `${sideLabel} Twin-Needle Hem Stitch`,
    kind: "stitch",
    x: Math.round(BOARD_CENTER_X - halfHemPx + 4),
    y: Math.round(hemY - 12),
    w: Math.round(halfHemPx * 2 - 8),
    h: 0,
    fill: "none",
    stroke: "#0ea5e9",
    strokeWidth: 1.2,
    stitchPreset: "TWIN_NEEDLE",
    dashArray: STITCH_DASH_MAP.TWIN_NEEDLE,
    opacity: 0.9,
    locked: false,
    visible: true,
  });

  if (side === "FRONT" && sheet.category === "PIQUE_POLO" && !hasZip) {
    shapes.push({
      id: `blk-placket-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: "Center Front Placket",
      kind: "path",
      closed: true,
      anchors: [
        pt("pl-1", BOARD_CENTER_X - 11, TOP_ORIGIN_Y + neckDropPx - 2),
        pt("pl-2", BOARD_CENTER_X + 11, TOP_ORIGIN_Y + neckDropPx - 2),
        pt("pl-3", BOARD_CENTER_X + 11, TOP_ORIGIN_Y + neckDropPx + 74),
        pt("pl-4", BOARD_CENTER_X - 11, TOP_ORIGIN_Y + neckDropPx + 74),
      ],
      fill: "rgba(16, 185, 129, 0.14)",
      stroke: "#059669",
      strokeWidth: 1.3,
      stitchPreset: "SINGLE_NEEDLE",
      dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
      opacity: 1,
      locked: false,
      visible: true,
    });
  }

  if (side === "FRONT" && hasZip) {
    const zipStartY = Math.round(TOP_ORIGIN_Y + neckDropPx + 2);
    const zipLen = isFullOrHalfLongZip
      ? Math.max(40, Math.round(hemY - zipStartY - 6))
      : 72;
    shapes.push({
      id: `blk-zip-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: isFullOrHalfLongZip ? "Front Zipper Line" : "Quarter/Half-Zip Line",
      kind: "line",
      x: BOARD_CENTER_X,
      y: zipStartY,
      w: 0,
      h: zipLen,
      fill: "none",
      stroke: "#059669",
      strokeWidth: 1.6,
      dashArray: isFullOrHalfLongZip ? "6 3" : undefined,
      opacity: 0.95,
      locked: false,
      visible: true,
    });
  }

  if (side === "BACK") {
    shapes.push({
      id: `blk-backtape-${uid}`,
      artboardId,
      layerId: "layer-main",
      name: "Back Neck Binding Stitch",
      kind: "stitch",
      x: Math.round(BOARD_CENTER_X - halfNeckPx + 6),
      y: Math.round(TOP_ORIGIN_Y + neckDropPx + 6),
      w: Math.round(halfNeckPx * 2 - 12),
      h: 0,
      fill: "none",
      stroke: "#059669",
      strokeWidth: 1.1,
      stitchPreset: "SINGLE_NEEDLE",
      dashArray: STITCH_DASH_MAP.SINGLE_NEEDLE,
      opacity: 0.85,
      locked: false,
      visible: true,
    });
  }

  const pomRows: PomGradeRow[] = [
    {
      pomCode: "HALF_CHEST",
      description: `${sheet.blockName} — 1/2 Chest (2.5 cm below armhole)`,
      toleranceCm: 1.0,
      baseSizeCm: +sheet.halfChestCm.toFixed(1),
      gradedSizesCm: {
        S: +(sheet.halfChestCm - 2.5).toFixed(1),
        M: +sheet.halfChestCm.toFixed(1),
        L: +(sheet.halfChestCm + 2.5).toFixed(1),
        XL: +(sheet.halfChestCm + 5.0).toFixed(1),
      },
    },
    {
      pomCode: "HPS_LENGTH",
      description: `${sheet.blockName} — Front HPS ${sheet.hpsLengthCm} cm / Back HPS ${sheet.backHpsLengthCm} cm`,
      toleranceCm: 1.0,
      baseSizeCm: +sheet.hpsLengthCm.toFixed(1),
      gradedSizesCm: {
        S: +(sheet.hpsLengthCm - 2).toFixed(1),
        M: +sheet.hpsLengthCm.toFixed(1),
        L: +(sheet.hpsLengthCm + 2).toFixed(1),
        XL: +(sheet.hpsLengthCm + 4).toFixed(1),
      },
    },
    {
      pomCode: "ACROSS_SHOULDER",
      description: `${sheet.blockName} — Across Shoulder Seam-to-Seam`,
      toleranceCm: 0.75,
      baseSizeCm: +sheet.acrossShoulderCm.toFixed(1),
      gradedSizesCm: {
        S: +(sheet.acrossShoulderCm - 1.5).toFixed(1),
        M: +sheet.acrossShoulderCm.toFixed(1),
        L: +(sheet.acrossShoulderCm + 1.5).toFixed(1),
        XL: +(sheet.acrossShoulderCm + 3.0).toFixed(1),
      },
    },
    {
      pomCode: "NECK_DROP",
      description: `${sheet.blockName} — Front Drop ${sheet.neckDropCm} cm / Auto Back Drop ${sheet.backNeckDropCm} cm`,
      toleranceCm: 0.5,
      baseSizeCm: +sheet.neckDropCm.toFixed(1),
      gradedSizesCm: {
        S: +(sheet.neckDropCm - 0.5).toFixed(1),
        M: +sheet.neckDropCm.toFixed(1),
        L: +(sheet.neckDropCm + 0.5).toFixed(1),
        XL: +(sheet.neckDropCm + 1.0).toFixed(1),
      },
    },
  ];

  return { shapes, pomRows };
}

export function generateFrontAndBackBlocks(
  rawSheet: UserMeasurementSheet,
  frontArtboardId = "ab-front",
  backArtboardId = "ab-back"
): { shapes: GarmentShape[]; pomRows: PomGradeRow[] } {
  const front = generateBlockFromMeasurements(rawSheet, frontArtboardId, "FRONT");
  const back = generateBlockFromMeasurements(rawSheet, backArtboardId, "BACK");
  return {
    shapes: [...front.shapes, ...back.shapes],
    pomRows: front.pomRows,
  };
}

export function parseMeasurementSheetCsv(
  rawText: string,
  fallbackCategory: GarmentBlockCategory = "DROP_SHOULDER_TEE"
): UserMeasurementSheet {
  const base: UserMeasurementSheet = {
    ...DEFAULT_MEASUREMENT_SHEETS[fallbackCategory],
  };
  const isInchSheet = /\b(in|inch|inches)\b/i.test(rawText);
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const parts = line.split(/[,:\t=|]+/).map((p) => p.trim());
    if (parts.length < 2) continue;
    const key = parts[0].toLowerCase();
    const numMatch = parts[1].match(/-?\d+(\.\d+)?/);
    if (!numMatch) {
      if (
        key.includes("style") ||
        key.includes("block") ||
        key.includes("name")
      ) {
        base.blockName = parts[1];
      }
      continue;
    }
    const rawVal = parseFloat(numMatch[0]);
    if (Number.isNaN(rawVal) || rawVal <= 0) continue;
    const val = isInchSheet ? +(rawVal * 2.54).toFixed(2) : rawVal;

    if (key.includes("chest")) base.halfChestCm = val;
    else if (
      key.includes("hps") ||
      key.includes("body length") ||
      key.includes("length")
    )
      base.hpsLengthCm = val;
    else if (key.includes("shoulder")) base.acrossShoulderCm = val;
    else if (key.includes("sleeve")) base.sleeveLengthCm = val;
    else if (key.includes("neck width")) base.neckWidthCm = val;
    else if (key.includes("neck drop")) base.neckDropCm = val;
    else if (key.includes("waist")) base.waistCm = val;
    else if (key.includes("outseam") || key.includes("inseam"))
      base.outseamCm = val;
    else if (key.includes("hem") || key.includes("sweep") || key.includes("leg"))
      base.hemOpeningCm = val;
  }

  return deriveBackMeasurements(base);
}