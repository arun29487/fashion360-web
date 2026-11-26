export type SutraBuildStatus = "Active" | "Next Up" | "Planned";

export interface SutraToolSpec {
  num: number;
  suite:
    | "Sampler (#1-#36)"
    | "Designer (#37-#62)"
    | "Painter & Stager (#63-#86)"
    | "Algowear Gap (#87-#91)";
  category: string;
  name: string;
  description: string;
  apparelUse: string;
  status: SutraBuildStatus;
}

const ACTIVE_NUMS = new Set([12, 22, 43, 68, 70, 71, 87, 88, 91]);
const NEXT_UP_NUMS = new Set([1, 3, 5, 10, 11, 13, 37, 38, 42, 65, 69, 70, 89, 90]);

function makeSutraTool(
  num: number,
  suite: SutraToolSpec["suite"],
  category: string,
  name: string,
  description: string,
  apparelUse: string
): SutraToolSpec {
  const status: SutraBuildStatus = ACTIVE_NUMS.has(num)
    ? "Active"
    : NEXT_UP_NUMS.has(num)
    ? "Next Up"
    : "Planned";
  return { num, suite, category, name, description, apparelUse, status };
}

export const SUTRA_TOOL_CATALOG_91: SutraToolSpec[] = [
  // Part 1: Substance 3D Sampler (#1-#36)
  // A. Capture, Delighting & Map Generation (#1-#9)
  makeSutraTool(1, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Image to Material (AI Scan Processing)", "Converts a single flat fabric or surface photo into PBR channels while removing shadows.", "Turn phone fabric swatch photos into PBR maps"),
  makeSutraTool(2, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Multi-Angle to Material", "Reconstructs surface relief and material channels from multiple angled swatch photos.", "Capture 3D knit relief from multiple angles"),
  makeSutraTool(3, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Delight (AI-Powered)", "Strips directional lighting, hotspots, and cast shadows from captured fabric photos.", "Neutralize studio glare on cotton & satin swatches"),
  makeSutraTool(4, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Fold Remover", "Flattens creases and wrinkles in physical fabric scans to produce a clean tileable swatch.", "Flatten wrinkled mill samples into clean swatches"),
  makeSutraTool(5, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Auto Tiling / Make It Tile", "Creates seamless, non-repeating edges from irregular scanned swatches.", "Tile fabric swatches for seamless garment drape"),
  makeSutraTool(6, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Perspective Correction & Crop Tool", "Squares up angled swatch photos and trims borders cleanly.", "Square up angled mill card & fabric captures"),
  makeSutraTool(7, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Channels Generation & Channel Switch", "Builds or swaps individual PBR maps (Normal to Height, Height to Normal, Height to AO).", "Convert height/bump maps into normal & AO passes"),
  makeSutraTool(8, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "PBR Validate", "Checks whether Albedo/Roughness/Metalness values sit inside physically plausible ranges.", "Keep fabric reflectance realistic for buyers"),
  makeSutraTool(9, "Sampler (#1-#36)", "A. Capture, Delight & Maps", "Upscale", "Increases resolution of scanned textures and material maps.", "Sharpen fabric weave detail for close-up staging"),

  // B. Material Templates, Mixing, Adjustments & Wear (#10-#16)
  makeSutraTool(10, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Material Templates (Base, Fuzz, Anisotropy, Coating, Subsurface, Transparent)", "Sets channel behavior for fleece fuzz, sheen anisotropy, coatings, or sheer knits.", "Model fleece pile, silk sheen & sheer mesh"),
  makeSutraTool(11, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Blend & Layer Stack", "Stacks multiple material layers and masks to combine fabrics, trims, or treatments.", "Layer base jersey with rib trim & print finish"),
  makeSutraTool(12, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Textile & Surface Generators (Cloth Weave, Quilt Stitch, Embroidery, Perforate)", "Synthesizes weaves, stitches, embroidery, perforations, and motifs onto materials.", "Simulate jersey, pique, twill & rib weave textures"),
  makeSutraTool(13, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Color Adjustments (Colorize, Color Replace, Color Variation, HSL, Vibrance)", "Shifts swatch colors and tonal balance across material variants.", "Generate lab-dip shade variants on fabric maps"),
  makeSutraTool(14, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Clone Stamp, Transform & Warp", "Patches defects, repositions patterns, or warps elements directly on the material.", "Fix yarn slubs & align repeat motifs on fabric"),
  makeSutraTool(15, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Wear & Finish Filters (Dust, Dirt, Scratch, Erode, Cracks, Varnish, Water)", "Adds aging, pilling/dusting, or surface finishes.", "Preview garment-wash, enzyme fade & vintage wear"),
  makeSutraTool(16, "Sampler (#1-#36)", "B. Templates, Mixing & Wear", "Photoshop Round-Trip Bridge", "Sends material inputs to Photoshop for custom edits and syncs updates back.", "Fine-tune print/swatch maps in AlgoSwatch"),

  // C. Environment Lighting (IBL / HDRI) (#17-#36)
  makeSutraTool(17, "Sampler (#1-#36)", "C. Environment Lighting (IBL / HDRI)", "IBL / HDRI Creation & HDR Merge", "Builds 360° environment lighting maps from photos or bracketed exposures.", "Create showroom & daylight studio light maps"),
  makeSutraTool(18, "Sampler (#1-#36)", "C. Environment Lighting (IBL / HDRI)", "Light Nodes (Sphere, Plane, Line, Shape Light)", "Places virtual studio or showroom lights inside the lighting environment.", "Position key & rim lights on garment forms"),
  makeSutraTool(19, "Sampler (#1-#36)", "C. Environment Lighting (IBL / HDRI)", "Horizon & Nadir Tools", "Fixes horizon tilt and patches tripod/floor areas in 360° light maps.", "Clean studio floor & horizon in light domes"),
  makeSutraTool(20, "Sampler (#1-#36)", "C. Environment Lighting (IBL / HDRI)", "HDR Color Temperature & Exposure Tools", "Tunes warm/cool studio light balance and exposure stops.", "Match showroom warm vs. daylight color temp"),

  // Part 2: Substance 3D Designer (#37-#62)
  // A. Node Graph & Procedural Authoring (#37-#44)
  makeSutraTool(37, "Designer (#37-#62)", "A. Procedural Node Graphs", "Substance Graph (Main Node Editor)", "Connects procedural and texture nodes to build tileable PBR materials.", "Build reusable parametric textile material graphs"),
  makeSutraTool(38, "Designer (#37-#62)", "A. Procedural Node Graphs", "Pattern, Noise & Shape Generators", "Generates weaves, stripes, checks, geometric repeats, and organic noise.", "Create yarn-dyed stripes, checks & knit textures"),
  makeSutraTool(39, "Designer (#37-#62)", "A. Procedural Node Graphs", "FX-Map & Pixel Processor Nodes", "Iterates sub-patterns, grids, and custom math/pixel rules for complex repeats.", "Procedural jacquard, dobby & all-over repeats"),
  makeSutraTool(40, "Designer (#37-#62)", "A. Procedural Node Graphs", "Function Graphs", "Uses mathematical and logical expressions to drive dynamic parameters.", "Drive stitch density & rib gauge via math rules"),
  makeSutraTool(41, "Designer (#37-#62)", "A. Procedural Node Graphs", "Ray-Traced Ambient Occlusion & Surface Relief Nodes", "Computes accurate contact shading and micro-depth across 2D texture graphs.", "Deepen seam & rib crevice shading"),
  makeSutraTool(42, "Designer (#37-#62)", "A. Procedural Node Graphs", "Sub-Graphs & Exposed Parameters (.sbsar Publishing)", "Packages reusable material recipes with custom sliders (GSM, twist, colorway).", "Expose GSM, rib & shade sliders per garment SKU"),
  makeSutraTool(43, "Designer (#37-#62)", "A. Procedural Node Graphs", "Color Management (Pantone & OpenColorIO)", "Supports color-managed workflows and Pantone color specifications in graphs.", "Bind Pantone TCX/TPX/TPG shades to fabric graphs"),
  makeSutraTool(44, "Designer (#37-#62)", "A. Procedural Node Graphs", "Substance Model Graph (Procedural Geometry)", "Creates or modifies parametric 3D geometry/components alongside materials.", "Parametric trims, buttons, drawstrings & blocks"),

  // Part 3: Substance 3D Painter & Stager (#63-#86)
  // A. 3D Surface Texturing & Seam/Trim Painting (Painter) (#63-#67)
  makeSutraTool(63, "Painter & Stager (#63-#86)", "A. 3D Texturing (Painter)", "3D Brush, Eraser & Smudge Tools", "Paints artwork, prints, distressing, or seam shading directly onto 3D meshes.", "Paint chest prints & seam shading on 3D garment"),
  makeSutraTool(64, "Painter & Stager (#63-#86)", "A. 3D Texturing (Painter)", "UV & 3D Projection Modes", "Paints across 3D surfaces or flat 2D UV pattern pieces simultaneously.", "Sync flat pattern graphics with 3D garment view"),
  makeSutraTool(65, "Painter & Stager (#63-#86)", "A. 3D Texturing (Painter)", "Fill Layers, Smart Materials & Smart Masks", "Applies reusable fabric/trim presets and edge/crevice/fold masks across 3D garments.", "Apply cotton jersey smart material to 3D tee"),
  makeSutraTool(66, "Painter & Stager (#63-#86)", "A. 3D Texturing (Painter)", "Mesh Map Baking (Normal, AO, Curvature, Position, Thickness)", "Bakes high-detail surface cues so wear/shading settles into folds and seams.", "Bake seam & fold wear maps for realistic staging"),
  makeSutraTool(67, "Painter & Stager (#63-#86)", "A. 3D Texturing (Painter)", "Clone & Projection Stamping", "Projects logos, crests, or repeat graphics onto curved 3D garment panels.", "Project graphics across curved chest & sleeves"),

  // B. Virtual Staging, Lighting & Rendering (Stager) (#68-#86)
  makeSutraTool(68, "Painter & Stager (#63-#86)", "B. Virtual Staging (Stager)", "3D Scene & Camera Placement", "Positions 3D garments, mannequins/forms, props, and virtual cameras.", "Frame front, 3/4 & detail shots for loungewear/sleepwear"),
  makeSutraTool(69, "Painter & Stager (#63-#86)", "B. Virtual Staging (Stager)", "Physical Material & Lighting Assignment", "Applies PBR fabrics and environment/area lights to preview drape & shadows.", "Preview drape & studio lighting before sample sewing"),
  makeSutraTool(70, "Painter & Stager (#63-#86)", "B. Virtual Staging (Stager)", "Ray-Traced Render Engine", "Renders photorealistic stills from 3D scenes without physical samples.", "Generate virtual sample stills for buyer review"),

  // Part 4: Algowear 3D, Drape & 50-Unit Batch Gap (#87-#91)
  makeSutraTool(87, "Algowear Gap (#87-#91)", "1. Pattern & Fit Physics", "True 2D Pattern-to-3D Cloth Physics & Fit Tension", "Links garment measurements/fit blocks to drape & stretch behavior without heavy local cloth sims.", "Check drape ease & stretch fit across loungewear/innerwear"),
  makeSutraTool(88, "Algowear Gap (#87-#91)", "2. GSM & Drape Link", "Real-World Fabric Drape & GSM Behavior Link", "Connects fabric GSM, composition & shrinkage directly to drape stiffness & sewing notes.", "Auto-map GSM & shrinkage to drape & seam allowance"),
  makeSutraTool(89, "Algowear Gap (#87-#91)", "3. BOM, FOB, SAM & 50u Batch", "Live BOM, Costing, SAM & 50-Unit Batch Logic", "Calculates fabric yield/consumption, unit cost, stitch SAM & 50-unit batch margin.", "Verify 50-unit micro-batch FOB & SAM feasibility"),
  makeSutraTool(90, "Algowear Gap (#87-#91)", "4. Tech-Pack & STR Loop", "Direct Tech-Pack, Marketplace & Sell-Through Loop", "Feeds approved 3D/material specs into tech packs and learns from post-drop STR.", "Trigger 50-unit reorders on high-STR styles/fabrics"),
  makeSutraTool(91, "Algowear Gap (#87-#91)", "5. 8GB RAM Web/Cloud Mode", "Lightweight Web/Cloud Offload for 8GB RAM", "Runs fast browser/cloud presets & spec calculations without local GPU/RAM bottlenecks.", "Smooth operation on HP 348 (i5-10210U, 8GB RAM)"),
];
