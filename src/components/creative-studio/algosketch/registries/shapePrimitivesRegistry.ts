export type Phase2BasicPrimitiveId =
  | "line_polyline"
  | "rectangle"
  | "rounded_rectangle"
  | "square"
  | "circle_ellipse"
  | "polygon_n"
  | "star_burst"
  | "arc_sector_donut"
  | "spiral_wave"
  | "freehand_bezier"
  | "callout_arrow";

export type Phase2FashionMotifId =
  | "collar_crew"
  | "collar_v_neck"
  | "collar_polo"
  | "collar_shirt_stand"
  | "collar_mandarin"
  | "collar_hood"
  | "collar_lapel"
  | "sleeve_set_in"
  | "sleeve_raglan"
  | "sleeve_drop_shoulder"
  | "sleeve_puff"
  | "sleeve_bell"
  | "cuff_ribbed"
  | "pocket_patch"
  | "pocket_welt"
  | "pocket_flap"
  | "pocket_kangaroo"
  | "pocket_cargo"
  | "pocket_5pocket_scoop"
  | "placket_front"
  | "waistband_rib"
  | "hem_curved"
  | "badge_shield_crest"
  | "badge_diamond_argyle"
  | "badge_paisley_teardrop"
  | "badge_scallop"
  | "badge_quatrefoil"
  | "badge_heart";

export interface ShapePrimitivePreset {
  id: string;
  group: "2.1a_BASIC" | "2.1b_FASHION_MOTIF";
  category:
    | "Geometric"
    | "Path & Callout"
    | "Collars & Necklines"
    | "Sleeves & Cuffs"
    | "Pockets"
    | "Plackets, Waistbands & Hems"
    | "Badges & Motifs";
  label: string;
  defaultW: number;
  defaultH: number;
  svgPathD: string;
  closed: boolean;
}

export const PHASE2_BASIC_PRIMITIVES: ShapePrimitivePreset[] = [
  {
    id: "line_polyline",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Line / Polyline",
    defaultW: 120,
    defaultH: 40,
    svgPathD: "M 0 40 L 45 8 L 85 32 L 120 4",
    closed: false,
  },
  {
    id: "rectangle",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Rectangle",
    defaultW: 120,
    defaultH: 80,
    svgPathD: "M 0 0 L 120 0 L 120 80 L 0 80 Z",
    closed: true,
  },
  {
    id: "rounded_rectangle",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Rounded Rectangle",
    defaultW: 120,
    defaultH: 80,
    svgPathD:
      "M 14 0 L 106 0 Q 120 0 120 14 L 120 66 Q 120 80 106 80 L 14 80 Q 0 80 0 66 L 0 14 Q 0 0 14 0 Z",
    closed: true,
  },
  {
    id: "square",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Square",
    defaultW: 100,
    defaultH: 100,
    svgPathD: "M 0 0 L 100 0 L 100 100 L 0 100 Z",
    closed: true,
  },
  {
    id: "circle_ellipse",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Circle / Ellipse",
    defaultW: 120,
    defaultH: 84,
    svgPathD:
      "M 60 0 C 93 0 120 19 120 42 C 120 65 93 84 60 84 C 27 84 0 65 0 42 C 0 19 27 0 60 0 Z",
    closed: true,
  },
  {
    id: "polygon_n",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Polygon (N-Sided)",
    defaultW: 110,
    defaultH: 110,
    svgPathD: "M 55 4 L 102 30 L 102 80 L 55 106 L 8 80 L 8 30 Z",
    closed: true,
  },
  {
    id: "star_burst",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Star & Burst",
    defaultW: 110,
    defaultH: 110,
    svgPathD:
      "M 55 4 L 68 36 L 102 38 L 76 60 L 85 94 L 55 75 L 25 94 L 34 60 L 8 38 L 42 36 Z",
    closed: true,
  },
  {
    id: "arc_sector_donut",
    group: "2.1a_BASIC",
    category: "Geometric",
    label: "Arc / Sector / Donut Ring",
    defaultW: 110,
    defaultH: 110,
    svgPathD:
      "M 55 6 A 49 49 0 1 1 6 55 L 26 55 A 29 29 0 1 0 55 26 Z",
    closed: true,
  },
  {
    id: "spiral_wave",
    group: "2.1a_BASIC",
    category: "Path & Callout",
    label: "Spiral & Wave",
    defaultW: 140,
    defaultH: 48,
    svgPathD:
      "M 0 24 Q 18 2 35 24 T 70 24 T 105 24 T 140 24",
    closed: false,
  },
  {
    id: "freehand_bezier",
    group: "2.1a_BASIC",
    category: "Path & Callout",
    label: "Freehand / Bezier Curve",
    defaultW: 140,
    defaultH: 60,
    svgPathD: "M 0 50 C 30 5, 65 65, 95 20 S 130 5, 140 28",
    closed: false,
  },
  {
    id: "callout_arrow",
    group: "2.1a_BASIC",
    category: "Path & Callout",
    label: "Directional Callout Arrow",
    defaultW: 130,
    defaultH: 44,
    svgPathD:
      "M 0 14 L 92 14 L 92 4 L 130 22 L 92 40 L 92 30 L 0 30 Z",
    closed: true,
  },
];

export const PHASE2_FASHION_MOTIF_PRESETS: ShapePrimitivePreset[] = [
  // Collars & Necklines
  {
    id: "collar_crew",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Crew Neckline",
    defaultW: 110,
    defaultH: 42,
    svgPathD: "M 4 4 Q 55 38 106 4 L 102 14 Q 55 46 8 14 Z",
    closed: true,
  },
  {
    id: "collar_v_neck",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "V-Neck Collar",
    defaultW: 110,
    defaultH: 56,
    svgPathD: "M 4 4 L 55 52 L 106 4 L 98 4 L 55 42 L 12 4 Z",
    closed: true,
  },
  {
    id: "collar_polo",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Polo Collar",
    defaultW: 120,
    defaultH: 48,
    svgPathD: "M 8 12 L 46 4 L 60 22 L 74 4 L 112 12 L 98 38 L 60 28 L 22 38 Z",
    closed: true,
  },
  {
    id: "collar_shirt_stand",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Shirt Stand Collar",
    defaultW: 116,
    defaultH: 34,
    svgPathD: "M 4 28 Q 58 18 112 28 L 112 8 Q 58 -2 4 8 Z",
    closed: true,
  },
  {
    id: "collar_mandarin",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Mandarin Band Collar",
    defaultW: 112,
    defaultH: 26,
    svgPathD: "M 6 22 Q 56 14 106 22 L 104 6 Q 56 -2 8 6 Z",
    closed: true,
  },
  {
    id: "collar_hood",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Hood Block",
    defaultW: 110,
    defaultH: 88,
    svgPathD:
      "M 20 84 C 8 52 24 8 66 8 C 94 8 106 32 102 64 L 84 84 L 68 78 C 72 48 64 26 46 26 C 32 26 26 52 34 84 Z",
    closed: true,
  },
  {
    id: "collar_lapel",
    group: "2.1b_FASHION_MOTIF",
    category: "Collars & Necklines",
    label: "Notched Lapel",
    defaultW: 96,
    defaultH: 96,
    svgPathD: "M 18 4 L 88 26 L 68 42 L 82 54 L 46 92 L 10 56 Z",
    closed: true,
  },

  // Sleeves & Cuffs
  {
    id: "sleeve_set_in",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Set-In Sleeve",
    defaultW: 96,
    defaultH: 130,
    svgPathD: "M 24 6 Q 54 -4 84 6 L 94 126 L 14 126 Z",
    closed: true,
  },
  {
    id: "sleeve_raglan",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Raglan Sleeve",
    defaultW: 108,
    defaultH: 126,
    svgPathD: "M 92 4 L 104 122 L 22 122 L 12 88 Z",
    closed: true,
  },
  {
    id: "sleeve_drop_shoulder",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Drop-Shoulder Sleeve",
    defaultW: 112,
    defaultH: 88,
    svgPathD: "M 4 12 L 108 12 L 102 84 L 14 84 Z",
    closed: true,
  },
  {
    id: "sleeve_puff",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Puff Sleeve",
    defaultW: 100,
    defaultH: 112,
    svgPathD:
      "M 20 8 C 36 -4 68 -4 84 8 C 102 36 98 76 84 108 L 20 108 C 6 76 2 36 20 8 Z",
    closed: true,
  },
  {
    id: "sleeve_bell",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Bell Sleeve",
    defaultW: 104,
    defaultH: 124,
    svgPathD: "M 28 4 L 76 4 L 100 120 L 4 120 Z",
    closed: true,
  },
  {
    id: "cuff_ribbed",
    group: "2.1b_FASHION_MOTIF",
    category: "Sleeves & Cuffs",
    label: "Ribbed Cuff",
    defaultW: 92,
    defaultH: 28,
    svgPathD: "M 0 0 L 92 0 L 92 28 L 0 28 Z",
    closed: true,
  },

  // Pockets
  {
    id: "pocket_patch",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "Patch Pocket",
    defaultW: 84,
    defaultH: 92,
    svgPathD: "M 4 4 L 80 4 L 80 68 L 42 88 L 4 68 Z",
    closed: true,
  },
  {
    id: "pocket_welt",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "Welt Pocket",
    defaultW: 96,
    defaultH: 22,
    svgPathD: "M 0 4 L 96 4 L 96 18 L 0 18 Z",
    closed: true,
  },
  {
    id: "pocket_flap",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "Flap Pocket",
    defaultW: 88,
    defaultH: 92,
    svgPathD:
      "M 4 4 L 84 4 L 84 34 L 44 46 L 4 34 Z M 4 38 L 84 38 L 84 88 L 4 88 Z",
    closed: true,
  },
  {
    id: "pocket_kangaroo",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "Kangaroo Pocket",
    defaultW: 148,
    defaultH: 76,
    svgPathD: "M 18 4 L 130 4 L 144 72 L 4 72 Z",
    closed: true,
  },
  {
    id: "pocket_cargo",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "Cargo Bellows Pocket",
    defaultW: 92,
    defaultH: 96,
    svgPathD:
      "M 6 6 L 86 6 L 90 20 L 86 20 L 86 92 L 6 92 L 6 20 L 2 20 Z",
    closed: true,
  },
  {
    id: "pocket_5pocket_scoop",
    group: "2.1b_FASHION_MOTIF",
    category: "Pockets",
    label: "5-Pocket Scoop",
    defaultW: 84,
    defaultH: 84,
    svgPathD: "M 4 4 L 80 4 Q 44 18 4 78 Z",
    closed: true,
  },

  // Plackets, Waistbands & Hems
  {
    id: "placket_front",
    group: "2.1b_FASHION_MOTIF",
    category: "Plackets, Waistbands & Hems",
    label: "Front Placket",
    defaultW: 32,
    defaultH: 120,
    svgPathD: "M 0 0 L 32 0 L 32 120 L 0 120 Z",
    closed: true,
  },
  {
    id: "waistband_rib",
    group: "2.1b_FASHION_MOTIF",
    category: "Plackets, Waistbands & Hems",
    label: "Ribbed Waistband",
    defaultW: 148,
    defaultH: 30,
    svgPathD: "M 0 0 L 148 0 L 148 30 L 0 30 Z",
    closed: true,
  },
  {
    id: "hem_curved",
    group: "2.1b_FASHION_MOTIF",
    category: "Plackets, Waistbands & Hems",
    label: "Curved Shirt-Tail Hem",
    defaultW: 148,
    defaultH: 26,
    svgPathD: "M 0 2 Q 74 24 148 2 L 148 12 Q 74 34 0 12 Z",
    closed: true,
  },

  // Badges & Motifs
  {
    id: "badge_shield_crest",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Shield Crest Badge",
    defaultW: 84,
    defaultH: 96,
    svgPathD: "M 6 6 L 78 6 L 78 46 Q 78 78 42 92 Q 6 78 6 46 Z",
    closed: true,
  },
  {
    id: "badge_diamond_argyle",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Diamond / Argyle Badge",
    defaultW: 84,
    defaultH: 100,
    svgPathD: "M 42 4 L 80 50 L 42 96 L 4 50 Z",
    closed: true,
  },
  {
    id: "badge_paisley_teardrop",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Paisley Teardrop",
    defaultW: 78,
    defaultH: 96,
    svgPathD:
      "M 46 6 C 72 6 78 36 62 64 C 48 88 18 92 10 70 C 4 54 18 38 34 34 C 44 32 42 16 46 6 Z",
    closed: true,
  },
  {
    id: "badge_scallop",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Scallop Medallion",
    defaultW: 92,
    defaultH: 92,
    svgPathD:
      "M 46 4 C 58 4 64 16 74 16 C 84 16 88 28 88 38 C 88 48 92 56 84 66 C 78 76 74 86 62 86 C 52 86 52 90 46 90 C 40 90 40 86 30 86 C 18 86 14 76 8 66 C 0 56 4 48 4 38 C 4 28 8 16 18 16 C 28 16 34 4 46 4 Z",
    closed: true,
  },
  {
    id: "badge_quatrefoil",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Quatrefoil Crest",
    defaultW: 92,
    defaultH: 92,
    svgPathD:
      "M 46 8 C 60 8 66 20 62 32 C 74 28 86 34 86 46 C 86 58 74 64 62 60 C 66 72 60 84 46 84 C 32 84 26 72 30 60 C 18 64 6 58 6 46 C 6 34 18 28 30 32 C 26 20 32 8 46 8 Z",
    closed: true,
  },
  {
    id: "badge_heart",
    group: "2.1b_FASHION_MOTIF",
    category: "Badges & Motifs",
    label: "Heart Motif",
    defaultW: 88,
    defaultH: 82,
    svgPathD:
      "M 44 76 C 16 56 4 38 4 24 C 4 12 14 4 25 4 C 34 4 40 10 44 16 C 48 10 54 4 63 4 C 74 4 84 12 84 24 C 84 38 72 56 44 76 Z",
    closed: true,
  },
];

export const ALL_PHASE2_SHAPE_PRESETS: ShapePrimitivePreset[] = [
  ...PHASE2_BASIC_PRIMITIVES,
  ...PHASE2_FASHION_MOTIF_PRESETS,
];