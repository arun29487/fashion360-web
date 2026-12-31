export type GarmentGender = "MENS" | "WOMENS" | "UNISEX";
export type MeasurementUnit = "cm" | "in";
export type BodyFitType = "FITTED" | "CLASSIC" | "RELAXED" | "BOXY";

export type GarmentBlockCategory =
  | "DROP_SHOULDER_TEE"
  | "PIQUE_POLO"
  | "HOODIE_SWEATSHIRT"
  | "TANK_CAMI_BODYSUIT"
  | "LOUNGE_JOGGER"
  | "LOUNGE_SHORTS"
  | "SLEEPWEAR_TOP"
  | "INNERWEAR_TRUNK"
  | "WOVEN_SHIRT_OVERSHIRT"
  | "DENIM_TROUSER"
  | "DRESS_SKIRT"
  | "BLAZER_OUTERWEAR";

export interface SilhouetteCatalogItem {
  id: string;
  gender: GarmentGender;
  name: string;
  category: GarmentBlockCategory;
  bodyFit: BodyFitType;
}

export interface UserMeasurementSheet {
  blockName: string;
  gender: GarmentGender;
  category: GarmentBlockCategory;
  bodyFit: BodyFitType;
  halfChestCm: number;
  hpsLengthCm: number;
  acrossShoulderCm: number;
  sleeveLengthCm: number;
  neckWidthCm: number;
  neckDropCm: number;
  waistCm: number;
  outseamCm: number;
  hemOpeningCm: number;
  backNeckDropCm: number;
  backHpsLengthCm: number;
  backRiseExtraCm: number;
}

const MENS_NAMES: string[] = [
  "Drop-Shoulder Crew Tee",
  "Classic Crewneck Tee",
  "Deep V-Neck Tee",
  "Shallow Scoop-Neck Tee",
  "Boxy Cropped Tee",
  "Longline Curved-Hem Tee",
  "Scallop-Hem Street Tee",
  "Raglan Short-Sleeve Tee",
  "Raglan 3/4-Sleeve Tee",
  "Raglan Full-Sleeve Tee",
  "Ribbed Tank Top",
  "Muscle Cut-Off Tee",
  "Sleeveless Drop-Armhole Tee",
  "Pocket Crew Tee",
  "Double-Layer Chest Pocket Tee",
  "Contrast-Ringer Crew Tee",
  "Color-Block Yoke Tee",
  "Waffle Thermal Crew Tee",
  "Waffle Thermal Henley Tee",
  "Short-Sleeve 3-Button Henley",
  "Long-Sleeve 3-Button Henley",
  "Y-Neck / No-Button Henley Tee",
  "Split-Hem Boxy Tee",
  "Raw-Edge Hem Knit Tee",
  "Heavyweight Jersey Boxy Tee",
  "Classic 2-Button Pique Polo",
  "3-Button Pique Polo",
  "Slim-Fit Pique Polo",
  "Relaxed Boxy Pique Polo",
  "Long-Sleeve Pique Polo",
  "Tipped Collar & Cuff Polo",
  "Contrast Placket Polo",
  "Concealed Placket Polo",
  "Johnny Collar / Open-Placket Knit Polo",
  "Mandarin / Band Collar Knit Polo",
  "Striped Flatknit Collar Polo",
  "Waffle Knit Polo",
  "Mercerized Jersey Polo",
  "Short-Sleeve Knit Camp Shirt",
  "Cuban Collar Resort Knit Shirt",
  "Button-Down Knit Oxford Top",
  "Short-Sleeve Knit Mock-Polo",
  "Quarter-Zip Knit Pullover",
  "Half-Zip Collar Knit Top",
  "Contrast Raglan Polo",
  "Classic Crewneck Sweatshirt",
  "Drop-Shoulder Crew Sweatshirt",
  "Boxy Cropped Sweatshirt",
  "French Terry Pullover Sweatshirt",
  "Fleece Pullover Sweatshirt",
  "Pullover Hooded Sweatshirt (Hoodie)",
  "Oversized Drop-Shoulder Hoodie",
  "Zip-Through Hoodie",
  "Mock-Neck Quarter-Zip Sweatshirt",
  "Funnel-Neck Pullover Sweatshirt",
  "Shawl-Collar Knit Sweatshirt",
  "Raglan Sleeve Sweatshirt",
  "Color-Block Hoodie",
  "Contrast-Hood Sweatshirt",
  "Rib-Side Gusset Sweatshirt",
  "Full-Zip Fleece Track Jacket",
  "Stand-Collar Knit Track Top",
  "Sleeveless Fleece Hoodie Vest",
  "Thermal-Lined Heavy Hoodie",
  "Raw-Hem French Terry Pullover",
  "Tapered Lounge Jogger",
  "Cuffed Ankle Lounge Jogger",
  "Open-Hem Straight Lounge Pant",
  "Relaxed Drawstring Lounge Pant",
  "Cargo Pocket Lounge Jogger",
  "Zip-Pocket Knit Track Pant",
  "Wide-Leg Knit Lounge Pant",
  "Cropped 7/8 Lounge Pant",
  "Waffle Knit Lounge Pant",
  "Fleece Lounge Pant",
  "Pintuck Lounge Trouser",
  "Contrast Side-Stripe Track Pant",
  "5-Inch Knit Lounge Shorts",
  "7-Inch Knit Lounge Shorts",
  "9-Inch Knit Lounge Shorts",
  "French Terry Drawstring Shorts",
  "Waffle Knit Lounge Shorts",
  "Mesh/Jersey Athletic Shorts",
  "Cargo Pocket Knit Shorts",
  "Relaxed Sleep Shorts",
  "Relaxed Knit Sleep Top",
  "Short-Sleeve Button-Up Sleep Shirt",
  "Long-Sleeve Button-Up Sleep Shirt",
  "Knit Sleep Pyjama Pant",
  "Woven/Poplin Lounge Sleep Pant",
  "Contour Knit Trunk",
  "Long-Leg Knit Trunk (7-Inch)",
  "Classic Knit Boxer Brief",
  "Pouch-Support Knit Brief",
  "Y-Front Knit Brief",
  "Bikini / Sport Knit Brief",
  "Woven Cotton Boxer Shorts",
  "Contrast-Waistband Knit Trunk",
  "Micro-Modal Fit Trunk",
  "Western Denim Utility Overshirt",
  "Slim Straight Western Denim Jean",
  "Relaxed Carpenter Denim Pant",
  "Structured Twill Chore Jacket",
];

const WOMENS_NAMES: string[] = [
  "Fitted Crewneck Tee",
  "Relaxed Crewneck Tee",
  "Drop-Shoulder Boyfriend Tee",
  "Cropped Boxy Tee",
  "Baby Tee / Fitted Crop Tee",
  "Deep Scoop-Neck Tee",
  "Wide Boat-Neck Tee",
  "Slash-Neck Knit Top",
  "Sweetheart Knit Top",
  "V-Neck Fitted Tee",
  "Surplice / Wrap-Front Knit Top",
  "Twist-Front Knit Tee",
  "Ruched Side-Seam Top",
  "Shirred Bust Knit Top",
  "Peplum Hem Knit Top",
  "Asymmetric Hem Knit Top",
  "High-Low Hem Knit Tee",
  "Tie-Hem Cropped Tee",
  "Raglan 3/4-Sleeve Top",
  "Puff-Sleeve Knit Top",
  "Flutter-Sleeve Knit Top",
  "Cap-Sleeve Knit Tee",
  "Dolman / Batwing Sleeve Top",
  "Ribbed Mock-Neck Top",
  "Ribbed Turtleneck Top",
  "Ribbed Racerback Tank",
  "Classic Scoop Tank Top",
  "High-Neck Halter Tank",
  "Square-Neck Ribbed Tank",
  "Spaghetti-Strap Cami Top",
  "Shelf-Bra Cami Tank",
  "Cross-Back / Strappy Tank",
  "Keyhole-Back Knit Tank",
  "Cropped Tank Top",
  "Muscle Tank Top",
  "Crewneck Knit Bodysuit",
  "Scoop-Neck Knit Bodysuit",
  "Square-Neck Knit Bodysuit",
  "Thong-Back Knit Bodysuit",
  "Cheeky-Back Knit Bodysuit",
  "Long-Sleeve Knit Bodysuit",
  "Sleeveless Mock-Neck Bodysuit",
  "One-Shoulder Knit Top",
  "Cold-Shoulder Knit Top",
  "Off-Shoulder Knit Top",
  "Cropped Crewneck Sweatshirt",
  "Oversized Drop-Shoulder Sweatshirt",
  "Boxy Fleece Sweatshirt",
  "Cropped Pullover Hoodie",
  "Oversized Zip Hoodie",
  "Fitted Zip-Up Hoodie",
  "Half-Zip Cropped Sweatshirt",
  "Funnel-Neck Lounge Pullover",
  "Off-Shoulder Sweatshirt",
  "Bell-Sleeve Knit Sweatshirt",
  "Open-Front Knit Cardigan",
  "Cropped Button Cardigan",
  "Ribbed Lounge Cardigan",
  "Belted Knit Duster Cardigan",
  "Waffle Knit Pullover",
  "French Terry Lounge Tunic",
  "Side-Slit Hooded Tunic",
  "Wrap-Style Knit Pullover",
  "Hoodie-Vest / Sleeveless Hoodie",
  "Contrast-Trim Sweatshirt",
  "Open-Hem Straight Lounge Pant",
  "Relaxed Drawstring Lounge Pant",
  "Wide-Leg Palazzo Lounge Pant",
  "Straight-Leg Knit Lounge Pant",
  "Flared / Bootcut Knit Pant",
  "Culotte / Cropped Wide Pant",
  "High-Rise Foldover Waist Pant",
  "Drawstring Lounge Pant",
  "Full-Length Knit Legging",
  "7/8 Ankle Knit Legging",
  "Stirrup Knit Legging",
  "High-Rise Ribbed Legging",
  "Bike Shorts (5-Inch)",
  "Bike Shorts (7-Inch)",
  "Bike Shorts (9-Inch)",
  "Dolphin-Hem Knit Shorts",
  "Drawstring Lounge Shorts",
  "Foldover-Waist Lounge Shorts",
  "French Terry Shorts",
  "Waffle Lounge Shorts",
  "Knit Sleep Tank Top",
  "Short-Sleeve Sleep Tee",
  "Long-Sleeve Sleep Top",
  "Button-Up Sleep Shirt",
  "Sleep Cami & Short Set Top",
  "Relaxed Sleep Jogger",
  "Wide-Leg Sleep Pant",
  "Sleep Shorts / Dolphin Short",
  "Knit Nightshirt / Sleep Dress",
  "Boyshort Knit Bottom",
  "Hipster Knit Brief",
  "High-Cut / French-Cut Brief",
  "Cheeky Knit Brief",
  "Seamless Knit Lounge Bralette",
  "Racerback Knit Lounge Bra",
  "Western A-Line Midi Dress",
  "Pleated Western Mini Skirt",
  "Relaxed Western Blazer",
  "High-Rise Western Flare Jean",
];

const UNISEX_NAMES: string[] = [
  "Unisex Boxy Oversized Tee",
  "Unisex Heavyweight Jersey Tee",
  "Unisex Longline Tee",
  "Unisex Curved-Hem Tee",
  "Unisex Split-Hem Tee",
  "Unisex Raglan Sleeve Tee",
  "Unisex Contrast-Raglan Tee",
  "Unisex Ringer Crew Tee",
  "Unisex Pocket Tee",
  "Unisex Double-Pocket Tee",
  "Unisex Waffle Knit Tee",
  "Unisex Slub Knit Tee",
  "Unisex Mercerized Jersey Tee",
  "Unisex V-Neck Tee",
  "Unisex Scoop-Neck Tee",
  "Unisex Mock-Neck Tee",
  "Unisex Short-Sleeve Henley",
  "Unisex Long-Sleeve Henley",
  "Unisex Raw-Edge Hem Tee",
  "Unisex Color-Block Tee",
  "Unisex Garment-Dyed Tee",
  "Unisex Sleeveless Tank",
  "Unisex Boxy Pique Polo",
  "Unisex Classic Pique Polo",
  "Unisex Long-Sleeve Polo",
  "Unisex Zip-Placket Polo",
  "Unisex Johnny-Collar Polo",
  "Unisex Knit Camp Shirt",
  "Unisex Cuban Collar Knit Shirt",
  "Unisex Waffle Knit Polo",
  "Unisex Tipped-Collar Polo",
  "Unisex Striped Knit Polo",
  "Unisex Quarter-Zip Knit Top",
  "Unisex Half-Zip Knit Top",
  "Unisex Mandarin-Collar Knit Top",
  "Unisex Contrast-Stitch Knit Shirt",
  "Unisex Oversized Knit Polo",
  "Unisex Boxy Crewneck Sweatshirt",
  "Unisex Drop-Shoulder Sweatshirt",
  "Unisex French Terry Pullover",
  "Unisex Fleece Pullover",
  "Unisex Pullover Hoodie",
  "Unisex Oversized Hoodie",
  "Unisex Heavyweight Hoodie",
  "Unisex Double-Zip Hoodie",
  "Unisex Cropped Boxy Hoodie",
  "Unisex Quarter-Zip Sweatshirt",
  "Unisex Half-Zip Sweatshirt",
  "Unisex Mock-Neck Sweatshirt",
  "Unisex Raglan Sweatshirt",
  "Unisex Contrast-Stitch Sweatshirt",
  "Unisex Waffle Sweatshirt",
  "Unisex Sleeveless Hoodie Vest",
  "Unisex Fleece Track Jacket",
  "Unisex Stand-Collar Knit Jacket",
  "Unisex Knit Bomber / Varsity Block",
  "Unisex Raw-Hem Sweatshirt",
  "Unisex Thermal Pullover",
  "Unisex Garment-Dyed Fleece Hoodie",
  "Unisex Cuffed Lounge Jogger",
  "Unisex Open-Hem Lounge Pant",
  "Unisex Wide-Leg Lounge Pant",
  "Unisex Relaxed Straight Lounge Pant",
  "Unisex Drawstring Track Pant",
  "Unisex Cargo Lounge Pant",
  "Unisex Zip-Pocket Lounge Pant",
  "Unisex French Terry Lounge Pant",
  "Unisex Fleece Lounge Pant",
  "Unisex Contrast Side-Stripe Pant",
  "Unisex Pintuck Lounge Pant",
  "Unisex Cropped Lounge Pant",
  "Unisex Lounge Shorts (5-Inch)",
  "Unisex Lounge Shorts (7-Inch)",
  "Unisex Lounge Shorts (9-Inch)",
  "Unisex Cargo Knit Shorts",
  "Unisex Short-Sleeve Button-Up Sleep Shirt",
  "Unisex Long-Sleeve Button-Up Sleep Shirt",
  "Unisex Knit Sleep Pant",
  "Unisex Woven/Knit Sleep Shorts",
  "Unisex Sleep Set Top & Bottom",
  "Unisex Thermal Base Top",
  "Unisex Thermal Base Bottom",
  "Unisex Ribbed Lounge Tank",
  "Unisex Ribbed Lounge Pant",
  "Unisex Sun/UV Knit Hoodie",
  "Unisex Studio Warm-Up Top",
  "Unisex Studio Warm-Up Pant",
  "Unisex Travel Lounge Set",
  "Unisex Custom Block (From POM Sheet)",
];

function inferBlockCategory(name: string): GarmentBlockCategory {
  const n = name.toLowerCase();

  if (
    n.includes("sleep shirt") ||
    n.includes("sleep top") ||
    n.includes("sleep tee") ||
    n.includes("sleep tank") ||
    n.includes("nightshirt")
  ) {
    return "SLEEPWEAR_TOP";
  }

  if (n.includes("bralette") || n.includes("lounge bra")) {
    return "TANK_CAMI_BODYSUIT";
  }

  if (
    n.includes("trunk") ||
    n.includes("brief") ||
    n.includes("boyshort") ||
    n.includes("boxer")
  ) {
    return "INNERWEAR_TRUNK";
  }

  if (n.includes("dress") || n.includes("skirt")) {
    return "DRESS_SKIRT";
  }

  if (n.includes("blazer") || n.includes("chore jacket") || n.includes("overshirt")) {
    return n.includes("overshirt") ? "WOVEN_SHIRT_OVERSHIRT" : "BLAZER_OUTERWEAR";
  }

  if (n.includes("denim") || n.includes("jean")) {
    return "DENIM_TROUSER";
  }

  if (
    (n.includes("shorts") || /\bshort\b/.test(n)) &&
    !n.includes("short-sleeve") &&
    !n.includes("short sleeve")
  ) {
    return "LOUNGE_SHORTS";
  }

  if (
    n.includes("jogger") ||
    n.includes("pant") ||
    n.includes("trouser") ||
    n.includes("legging") ||
    n.includes("culotte")
  ) {
    return "LOUNGE_JOGGER";
  }

  if (
    n.includes("tank") ||
    n.includes("cami") ||
    n.includes("bodysuit") ||
    n.includes("sleeveless") ||
    n.includes("muscle")
  ) {
    return "TANK_CAMI_BODYSUIT";
  }

  if (
    n.includes("polo") ||
    n.includes("placket") ||
    n.includes("collar") ||
    n.includes("henley") ||
    n.includes("camp shirt")
  ) {
    return "PIQUE_POLO";
  }

  if (
    n.includes("hoodie") ||
    n.includes("sweatshirt") ||
    n.includes("fleece") ||
    n.includes("pullover") ||
    n.includes("cardigan") ||
    n.includes("jacket") ||
    n.includes("bomber")
  ) {
    return "HOODIE_SWEATSHIRT";
  }

  return "DROP_SHOULDER_TEE";
}

function inferBodyFit(name: string): BodyFitType {
  const n = name.toLowerCase();
  if (
    n.includes("fitted") ||
    n.includes("slim") ||
    n.includes("baby") ||
    n.includes("legging") ||
    n.includes("trunk") ||
    n.includes("brief")
  ) {
    return "FITTED";
  }
  if (
    n.includes("boxy") ||
    n.includes("oversized") ||
    n.includes("drop-shoulder") ||
    n.includes("boyfriend") ||
    n.includes("crop")
  ) {
    return "BOXY";
  }
  if (
    n.includes("relaxed") ||
    n.includes("wide") ||
    n.includes("sleep") ||
    n.includes("lounge") ||
    n.includes("palazzo")
  ) {
    return "RELAXED";
  }
  return "CLASSIC";
}

export const SILHOUETTE_CATALOG: SilhouetteCatalogItem[] = [
  ...MENS_NAMES.map((name, i) => ({
    id: `mens-${i + 1}`,
    gender: "MENS" as GarmentGender,
    name,
    category: inferBlockCategory(name),
    bodyFit: inferBodyFit(name),
  })),
  ...WOMENS_NAMES.map((name, i) => ({
    id: `womens-${i + 1}`,
    gender: "WOMENS" as GarmentGender,
    name,
    category: inferBlockCategory(name),
    bodyFit: inferBodyFit(name),
  })),
  ...UNISEX_NAMES.map((name, i) => ({
    id: `unisex-${i + 1}`,
    gender: "UNISEX" as GarmentGender,
    name,
    category: inferBlockCategory(name),
    bodyFit: inferBodyFit(name),
  })),
];

export const DEFAULT_MEASUREMENT_SHEETS: Record<
  GarmentBlockCategory,
  UserMeasurementSheet
> = {
  DROP_SHOULDER_TEE: {
    blockName: "Drop-Shoulder Crew Tee",
    gender: "MENS",
    category: "DROP_SHOULDER_TEE",
    bodyFit: "BOXY",
    halfChestCm: 58,
    hpsLengthCm: 72,
    acrossShoulderCm: 56,
    sleeveLengthCm: 24,
    neckWidthCm: 19,
    neckDropCm: 8.5,
    waistCm: 57,
    outseamCm: 0,
    hemOpeningCm: 58,
    backNeckDropCm: 2.5,
    backHpsLengthCm: 72,
    backRiseExtraCm: 0,
  },
  PIQUE_POLO: {
    blockName: "Classic 2-Button Pique Polo",
    gender: "MENS",
    category: "PIQUE_POLO",
    bodyFit: "CLASSIC",
    halfChestCm: 53,
    hpsLengthCm: 70,
    acrossShoulderCm: 45,
    sleeveLengthCm: 22,
    neckWidthCm: 17,
    neckDropCm: 7.5,
    waistCm: 52,
    outseamCm: 0,
    hemOpeningCm: 53,
    backNeckDropCm: 2.2,
    backHpsLengthCm: 70,
    backRiseExtraCm: 0,
  },
  HOODIE_SWEATSHIRT: {
    blockName: "Pullover Hooded Sweatshirt (Hoodie)",
    gender: "UNISEX",
    category: "HOODIE_SWEATSHIRT",
    bodyFit: "BOXY",
    halfChestCm: 61,
    hpsLengthCm: 71,
    acrossShoulderCm: 58,
    sleeveLengthCm: 62,
    neckWidthCm: 22,
    neckDropCm: 9,
    waistCm: 54,
    outseamCm: 0,
    hemOpeningCm: 52,
    backNeckDropCm: 2.7,
    backHpsLengthCm: 71,
    backRiseExtraCm: 0,
  },
  TANK_CAMI_BODYSUIT: {
    blockName: "Ribbed Racerback Tank",
    gender: "WOMENS",
    category: "TANK_CAMI_BODYSUIT",
    bodyFit: "FITTED",
    halfChestCm: 42,
    hpsLengthCm: 58,
    acrossShoulderCm: 30,
    sleeveLengthCm: 0,
    neckWidthCm: 18,
    neckDropCm: 12,
    waistCm: 39,
    outseamCm: 0,
    hemOpeningCm: 42,
    backNeckDropCm: 5.4,
    backHpsLengthCm: 58,
    backRiseExtraCm: 0,
  },
  LOUNGE_JOGGER: {
    blockName: "Tapered Lounge Jogger",
    gender: "MENS",
    category: "LOUNGE_JOGGER",
    bodyFit: "RELAXED",
    halfChestCm: 0,
    hpsLengthCm: 0,
    acrossShoulderCm: 0,
    sleeveLengthCm: 0,
    neckWidthCm: 0,
    neckDropCm: 0,
    waistCm: 40,
    outseamCm: 100,
    hemOpeningCm: 14,
    backNeckDropCm: 0,
    backHpsLengthCm: 0,
    backRiseExtraCm: 5.5,
  },
  LOUNGE_SHORTS: {
    blockName: "7-Inch Knit Lounge Shorts",
    gender: "MENS",
    category: "LOUNGE_SHORTS",
    bodyFit: "RELAXED",
    halfChestCm: 0,
    hpsLengthCm: 0,
    acrossShoulderCm: 0,
    sleeveLengthCm: 0,
    neckWidthCm: 0,
    neckDropCm: 0,
    waistCm: 40,
    outseamCm: 46,
    hemOpeningCm: 28,
    backNeckDropCm: 0,
    backHpsLengthCm: 0,
    backRiseExtraCm: 4.5,
  },
  SLEEPWEAR_TOP: {
    blockName: "Relaxed Knit Sleep Top",
    gender: "WOMENS",
    category: "SLEEPWEAR_TOP",
    bodyFit: "RELAXED",
    halfChestCm: 56,
    hpsLengthCm: 68,
    acrossShoulderCm: 46,
    sleeveLengthCm: 22,
    neckWidthCm: 18,
    neckDropCm: 10.5,
    waistCm: 56,
    outseamCm: 0,
    hemOpeningCm: 58,
    backNeckDropCm: 3.1,
    backHpsLengthCm: 68,
    backRiseExtraCm: 0,
  },
  INNERWEAR_TRUNK: {
    blockName: "Contour Knit Trunk",
    gender: "MENS",
    category: "INNERWEAR_TRUNK",
    bodyFit: "FITTED",
    halfChestCm: 0,
    hpsLengthCm: 0,
    acrossShoulderCm: 0,
    sleeveLengthCm: 0,
    neckWidthCm: 0,
    neckDropCm: 0,
    waistCm: 37,
    outseamCm: 29,
    hemOpeningCm: 23,
    backNeckDropCm: 0,
    backHpsLengthCm: 0,
    backRiseExtraCm: 3.0,
  },
  WOVEN_SHIRT_OVERSHIRT: {
    blockName: "Western Denim Utility Overshirt",
    gender: "MENS",
    category: "WOVEN_SHIRT_OVERSHIRT",
    bodyFit: "CLASSIC",
    halfChestCm: 57,
    hpsLengthCm: 74,
    acrossShoulderCm: 48,
    sleeveLengthCm: 62,
    neckWidthCm: 18.5,
    neckDropCm: 8.0,
    waistCm: 56,
    outseamCm: 0,
    hemOpeningCm: 57,
    backNeckDropCm: 2.4,
    backHpsLengthCm: 74,
    backRiseExtraCm: 0,
  },
  DENIM_TROUSER: {
    blockName: "Slim Straight Western Denim Jean",
    gender: "MENS",
    category: "DENIM_TROUSER",
    bodyFit: "FITTED",
    halfChestCm: 0,
    hpsLengthCm: 0,
    acrossShoulderCm: 0,
    sleeveLengthCm: 0,
    neckWidthCm: 0,
    neckDropCm: 0,
    waistCm: 41,
    outseamCm: 104,
    hemOpeningCm: 19,
    backNeckDropCm: 0,
    backHpsLengthCm: 0,
    backRiseExtraCm: 5.5,
  },
  DRESS_SKIRT: {
    blockName: "Western A-Line Midi Dress",
    gender: "WOMENS",
    category: "DRESS_SKIRT",
    bodyFit: "CLASSIC",
    halfChestCm: 45,
    hpsLengthCm: 112,
    acrossShoulderCm: 38,
    sleeveLengthCm: 20,
    neckWidthCm: 18,
    neckDropCm: 10,
    waistCm: 36,
    outseamCm: 0,
    hemOpeningCm: 72,
    backNeckDropCm: 3.0,
    backHpsLengthCm: 112,
    backRiseExtraCm: 0,
  },
  BLAZER_OUTERWEAR: {
    blockName: "Relaxed Western Blazer",
    gender: "WOMENS",
    category: "BLAZER_OUTERWEAR",
    bodyFit: "RELAXED",
    halfChestCm: 50,
    hpsLengthCm: 73,
    acrossShoulderCm: 41,
    sleeveLengthCm: 59,
    neckWidthCm: 18,
    neckDropCm: 9.5,
    waistCm: 47,
    outseamCm: 0,
    hemOpeningCm: 52,
    backNeckDropCm: 2.8,
    backHpsLengthCm: 73,
    backRiseExtraCm: 0,
  },
};