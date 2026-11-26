export type RasterBuildStatus = "Active" | "Next Up" | "Planned";

export interface RasterToolSpec {
  num: number;
  suite: "Photoshop (#1-#72)" | "Lightroom (#73-#94)" | "Algowear Gap (#95-#99)";
  category: string;
  name: string;
  shortcut?: string;
  description: string;
  apparelUse: string;
  status: RasterBuildStatus;
}

const ACTIVE_NUMS = new Set([1, 18, 63, 73, 75, 80, 81, 82, 95, 97]);
const NEXT_UP_NUMS = new Set([2, 10, 14, 17, 20, 24, 30, 36, 42, 61, 62, 64, 65, 72, 84, 85, 86, 91, 92, 93, 96, 98, 99]);

function makeRasterTool(
  num: number,
  suite: RasterToolSpec["suite"],
  category: string,
  name: string,
  description: string,
  apparelUse: string,
  shortcut?: string
): RasterToolSpec {
  const status: RasterBuildStatus = ACTIVE_NUMS.has(num)
    ? "Active"
    : NEXT_UP_NUMS.has(num)
    ? "Next Up"
    : "Planned";
  return { num, suite, category, name, shortcut, description, apparelUse, status };
}

export const RASTER_TOOL_CATALOG_99: RasterToolSpec[] = [
  // Part 1: Photoshop (#1-#72)
  // A. Move, Artboard & Selection (#1-#12)
  makeRasterTool(1, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Move Tool", "Moves layers, selections, guides, and smart objects across the canvas.", "Position garment mockups, prints & swatch cards", "V"),
  makeRasterTool(2, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Artboard Tool", "Creates, resizes, and arranges multiple artboards in a single document.", "Multi-colorway garment boards in one view", "V"),
  makeRasterTool(3, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Rectangular Marquee Tool", "Draws rectangular pixel selection borders.", "Crop or isolate fabric weave patches", "M"),
  makeRasterTool(4, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Elliptical Marquee Tool", "Draws circular or oval pixel selection borders.", "Select circular trims, buttons & badges", "M"),
  makeRasterTool(5, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Single Row Marquee Tool", "Selects a 1-pixel-tall horizontal strip across the canvas.", "Sample weft yarn rows & stripe repeats"),
  makeRasterTool(6, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Single Column Marquee Tool", "Selects a 1-pixel-wide vertical strip from top to bottom.", "Sample warp yarn columns & rib lines"),
  makeRasterTool(7, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Lasso Tool", "Freehand pixel selection border.", "Quick freehand masking on garment folds", "L"),
  makeRasterTool(8, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Polygonal Lasso Tool", "Straight-edged segment selection border.", "Select angular collars, plackets & pockets", "L"),
  makeRasterTool(9, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Magnetic Lasso Tool", "Snaps selection edges automatically to high-contrast boundaries.", "Trace garment silhouettes against studio backdrop", "L"),
  makeRasterTool(10, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Object Selection Tool", "AI-assisted selection of distinct subjects or garment pieces inside a photo.", "One-click isolate tee, polo or joggers for recoloring", "W"),
  makeRasterTool(11, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Quick Selection Tool", "Expands selections smoothly by painting over similar tones and edges.", "Mask bodice vs. contrast sleeves rapidly", "W"),
  makeRasterTool(12, "Photoshop (#1-#72)", "A. Move, Artboard & Selection", "Magic Wand Tool", "Selects adjacent or non-adjacent pixels matching a sampled color/tolerance.", "Isolate flat fabric areas or solid print colors", "W"),

  // B. Crop, Slice & Frame (#13-#17)
  makeRasterTool(13, "Photoshop (#1-#72)", "B. Crop, Slice & Frame", "Crop Tool", "Trims or expands canvas dimensions with rule-of-thirds overlays.", "Standardize 4:5 or 1:1 e-commerce catalog crops", "C"),
  makeRasterTool(14, "Photoshop (#1-#72)", "B. Crop, Slice & Frame", "Perspective Crop Tool", "Straightens and crops angled photos into a flat rectangle.", "Flatten angled phone photos of mill fabric swatches", "C"),
  makeRasterTool(15, "Photoshop (#1-#72)", "B. Crop, Slice & Frame", "Slice Tool", "Splits canvas regions into exportable sub-images.", "Slice multi-view lookbook grids for web", "C"),
  makeRasterTool(16, "Photoshop (#1-#72)", "B. Crop, Slice & Frame", "Slice Select Tool", "Selects and resizes existing slice boundaries.", "Adjust catalog thumbnail slice boxes", "C"),
  makeRasterTool(17, "Photoshop (#1-#72)", "B. Crop, Slice & Frame", "Frame Tool", "Creates rectangular or elliptical image placeholder frames.", "Drop-in swatch & colorway grid templates", "K"),

  // C. Measurement, Color Sampling & Annotation (#18-#23)
  makeRasterTool(18, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "Eyedropper Tool", "Samples foreground color using point or multi-pixel averaging.", "Sample lab-dip dye shades from swatch photos", "I"),
  makeRasterTool(19, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "3D Material Eyedropper Tool", "Samples material/texture attributes from 3D layers.", "Pick fabric roughness/weave properties", "I"),
  makeRasterTool(20, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "Color Sampler Tool", "Pins up to 4 persistent reference probes on canvas to monitor RGB/CMYK/Lab readouts.", "Track Delta-E & Lab drift across colorway shifts", "I"),
  makeRasterTool(21, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "Ruler Tool", "Measures pixel/inch/cm distances and angles, and straightens crooked horizons.", "Level flat-lay garment photography", "I"),
  makeRasterTool(22, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "Note Tool", "Attaches text review notes inside files for team or vendor feedback.", "Pin shade-approval remarks for Tiruppur dye house", "I"),
  makeRasterTool(23, "Photoshop (#1-#72)", "C. Measurement & Color Sampling", "Count Tool", "Marks and tallies repeated visual elements.", "Count buttons, eyelets, rivets or print repeats", "I"),

  // D. Retouching, Healing & Clone (#24-#33)
  makeRasterTool(24, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Spot Healing Brush Tool", "Removes small blemishes, dust, or lint by sampling surrounding pixels automatically.", "Clean stray lint & threads on macro fabric shots", "J"),
  makeRasterTool(25, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Healing Brush Tool", "Blends sampled texture while matching lighting, shading, and color.", "Smooth harsh creases while keeping knit grain", "J"),
  makeRasterTool(26, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Patch Tool", "Drags a selected patch area onto a clean source region to rebuild texture.", "Replace damaged swatch regions cleanly", "J"),
  makeRasterTool(27, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Content-Aware Move Tool", "Moves or extends a selected object/motif and fills the vacated area seamlessly.", "Reposition chest logo or pocket placement on photo", "J"),
  makeRasterTool(28, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Red Eye Tool", "Removes red-eye reflections in portrait/lookbook photography.", "Quick lookbook model eye cleanup", "J"),
  makeRasterTool(29, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Remove Tool", "Brushes over unwanted objects, creases, or background clutter.", "Erase hangers, pins & studio floor marks", "J"),
  makeRasterTool(30, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Clone Stamp Tool", "Copies exact pixels from a defined source point.", "Extend seamless fabric grain & repair seams", "S"),
  makeRasterTool(31, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Pattern Stamp Tool", "Paints using a defined seamless pattern swatch across layers.", "Brush all-over print (AOP) swatches onto mockups", "S"),
  makeRasterTool(32, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "History Brush Tool", "Restores parts of the image to an earlier snapshot or history state.", "Selectively revert over-smoothed fabric areas", "Y"),
  makeRasterTool(33, "Photoshop (#1-#72)", "D. Retouching, Healing & Clone", "Art History Brush Tool", "Paints stylized strokes using earlier history states.", "Artistic campaign backdrop textures", "Y"),

  // E. Painting, Tone & Smudge (#34-#45)
  makeRasterTool(34, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Brush Tool", "Paints raster strokes with custom tips, opacity, flow, and blend modes.", "Paint soft shadows, highlights & mask edges", "B"),
  makeRasterTool(35, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Pencil Tool", "Draws hard-edged pixel strokes without anti-aliasing.", "Pixel-accurate knit/jacquard grid drafting", "B"),
  makeRasterTool(36, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Color Replacement Tool", "Shifts hue/saturation/lightness of a target color while preserving texture.", "Recolor trims/collars while keeping rib detail", "B"),
  makeRasterTool(37, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Mixer Brush Tool", "Simulates wet paint mixing and canvas pigment blending.", "Tie-dye & garment-wash gradient simulations", "B"),
  makeRasterTool(38, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Eraser Tool", "Erases pixels to transparency or background color.", "Clean up raster print edges", "E"),
  makeRasterTool(39, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Background Eraser Tool", "Samples edge pixels continuously to erase backgrounds around complex edges.", "Cut out fuzzy fleece/sherpa garment edges", "E"),
  makeRasterTool(40, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Magic Eraser Tool", "Clicks similar-colored pixels to erase them in one step.", "Remove solid studio white background rapidly", "E"),
  makeRasterTool(41, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Gradient Tool", "Creates linear, radial, angle, reflected, or diamond color transitions.", "Ombre dip-dye washes & studio backdrop gradients", "G"),
  makeRasterTool(42, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Paint Bucket Tool", "Fills contiguous or global matching color areas with solid color or pattern.", "Quick colorway flood fill on flat garment photos", "G"),
  makeRasterTool(43, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Blur Tool", "Softens sharp pixel contrast along brushed areas.", "Soften harsh backdrop transitions"),
  makeRasterTool(44, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Sharpen Tool", "Increases local edge contrast along brushed areas.", "Crisp up stitch lines & embroidered logos"),
  makeRasterTool(45, "Photoshop (#1-#72)", "E. Painting, Tone & Smudge", "Smudge Tool", "Pushes and smears pixels like wet pigment.", "Blend dye wash edges organically"),

  // F. Lightness / Darkness (#46-#48)
  makeRasterTool(46, "Photoshop (#1-#72)", "F. Lightness & Darkness", "Dodge Tool", "Lightens shadows, midtones, or highlights along brushed strokes.", "Enhance specular highlights on satin/mercerized cotton", "O"),
  makeRasterTool(47, "Photoshop (#1-#72)", "F. Lightness & Darkness", "Burn Tool", "Darkens shadows, midtones, or highlights along brushed strokes.", "Deepen natural drape folds & under-collar shadows", "O"),
  makeRasterTool(48, "Photoshop (#1-#72)", "F. Lightness & Darkness", "Sponge Tool", "Saturates or desaturates color intensity in brushed areas.", "Tame neon dye hotspots or boost muted tones", "O"),

  // G. Pen, Shape & Type in Photoshop (#49-#57)
  makeRasterTool(49, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Pen Tool", "Draws vector paths and clipping paths inside Photoshop.", "Precision clipping paths around apparel silhouettes", "P"),
  makeRasterTool(50, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Freeform Pen Tool", "Draws organic vector paths freehand.", "Quick organic mask outlines", "P"),
  makeRasterTool(51, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Curvature Pen Tool", "Plots smooth curves with quick point clicks.", "Smooth neckline & sleeve clipping curves", "P"),
  makeRasterTool(52, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Add / Delete / Convert Anchor Point Tools", "Edits path nodes on vector/clipping paths.", "Refine garment silhouette clipping paths"),
  makeRasterTool(53, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Horizontal / Vertical Type Tool", "Adds standard point or paragraph text layers.", "Stamp SKU codes, GSM specs & Pantone tags", "T"),
  makeRasterTool(54, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Horizontal / Vertical Type Mask Tool", "Creates selections shaped like text characters.", "Knockout fabric texture through typography", "T"),
  makeRasterTool(55, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Path Selection Tool", "Selects whole vector paths or shape layers.", "Move clipping paths & badge shapes", "A"),
  makeRasterTool(56, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Direct Selection Tool", "Selects individual anchor points on vector shapes and paths.", "Adjust clipping path nodes", "A"),
  makeRasterTool(57, "Photoshop (#1-#72)", "G. Pen, Shape & Type", "Parametric Shape Tools (Rect/Ellipse/Poly/Line)", "Draws parametric vector shape layers with live corner radii.", "Swatch chips, callout badges & divider bars", "U"),

  // H. Navigation & Core Raster/Colorway Engines (#58-#72)
  makeRasterTool(58, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Hand Tool", "Pans around the canvas.", "Navigate high-res macro fabric scans", "H"),
  makeRasterTool(59, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Rotate View Tool", "Rotates the canvas angle smoothly for angled retouching.", "Ergonomic retouching along diagonal seams", "R"),
  makeRasterTool(60, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Zoom Tool", "Zooms in and out smoothly.", "Inspect yarn loops & print registration at 100%+", "Z"),
  makeRasterTool(61, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Select and Mask Workspace", "Refines hair, fur, and frayed textile edges with radius & decontamination.", "Clean raw-edge denim, knitwear & model hair"),
  makeRasterTool(62, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Color Range & Focus Area Selection", "Selects specific hue/luminance bands or in-focus subjects.", "Target specific dye shades for instant colorway swap"),
  makeRasterTool(63, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Adjustment Layers Engine", "Non-destructive Levels, Curves, Hue/Sat, Color Balance, Selective Color & Gradient Map.", "Non-destructive colorway grading stack"),
  makeRasterTool(64, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Blend If (Underlying Layer Sliders)", "Fades/reveals layers smoothly across dark or light tonal thresholds.", "Composite chest prints into knit weave & shadows"),
  makeRasterTool(65, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Smart Objects & Linked Smart Objects", "Non-destructive scaling, warping, and auto-updating external artwork.", "Swap graphic prints across 10 garment mockups at once"),
  makeRasterTool(66, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Puppet Warp & Liquify Filter", "Bends, pinches, bloats, or pushes fabric folds and garment silhouettes.", "Shape garment drape & sleeve fit on flat-lays"),
  makeRasterTool(67, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Filter Gallery, Blur Gallery & Camera Raw Filter", "Applies field/tilt-shift blur, grain, lens corrections, and raw grading.", "Editorial lookbook depth & grain finish"),
  makeRasterTool(68, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Neural Filters", "AI-assisted portrait smoothing, style transfer, depth blur, and harmonization.", "Harmonize graphic placement lighting on garment"),
  makeRasterTool(69, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Generative Fill & Generative Expand", "Cloud-based AI fill, object insertion, and canvas extension.", "Extend studio backgrounds to 16:9 or 9:16 banners"),
  makeRasterTool(70, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Actions, Batch & Droplets", "Automates repetitive multi-step tasks across folders.", "Batch-export 12 colorways & marketplace sizes"),
  makeRasterTool(71, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Variables & Data Sets", "Populates text and image variables from CSV/spreadsheet data.", "Auto-generate SKU colorway cards from CSV"),
  makeRasterTool(72, "Photoshop (#1-#72)", "H. Navigation & Core Engines", "Channels, Color Profiles & Soft Proofing", "Manages RGB/CMYK/Lab/Spot channels, ICC profiles, and gamut previews.", "Soft-proof CMYK & Pantone dye-house tolerances"),

  // Part 2: Adobe Lightroom (#73-#94)
  // A. Library & Catalog (#73-#77)
  makeRasterTool(73, "Lightroom (#73-#94)", "A. Library & Catalog", "Grid View & Loupe View", "Browses contact sheets and inspects individual photos/swatches at 1:1.", "Review full photoshoot contact sheets & 1:1 fabric weave", "G / E"),
  makeRasterTool(74, "Lightroom (#73-#94)", "A. Library & Catalog", "Compare View & Survey View", "Compares 2 photos side-by-side or multiple variants together.", "Verify lab-dip vs. bulk fabric lot shade consistency", "C / N"),
  makeRasterTool(75, "Lightroom (#73-#94)", "A. Library & Catalog", "Flags, Star Ratings & Color Labels", "Triages shoot selects, approved colorways, and rejected frames.", "Pick approved PDP shots & mark color-approved lots", "P / X / 1-9"),
  makeRasterTool(76, "Lightroom (#73-#94)", "A. Library & Catalog", "Keywords, Collections & Smart Collections", "Tags fabric types, SKU codes, seasons, and auto-groups matching photos.", "Organize capsule shoots by SKU, GSM & season"),
  makeRasterTool(77, "Lightroom (#73-#94)", "A. Library & Catalog", "Quick Develop Panel", "Applies fast white balance, tone, clarity, and vibrance tweaks in Library mode.", "Rapid white-balance batch fix across shoot"),

  // B. Develop Module – Global Tone & Color (#78-#90)
  makeRasterTool(78, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Crop Overlay & Straighten Tool", "Crops aspect ratios, locks ratios, and levels horizon/vertical lines.", "Align e-commerce model & flat-lay framing", "R"),
  makeRasterTool(79, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Remove / Generative Remove Tool", "Cleans spots, dust, and distracting objects using AI removal.", "Clean backdrop scuffs & stray threads across shoot", "Q"),
  makeRasterTool(80, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "White Balance Selector & Temp / Tint Sliders", "Neutralizes lighting casts across studio or daylight garment photos.", "Lock true neutral white/grey card color accuracy", "W"),
  makeRasterTool(81, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Basic Tone Sliders", "Adjusts Exposure, Contrast, Highlights, Shadows, Whites, Blacks & HDR.", "Recover highlight detail on white tees & black denim"),
  makeRasterTool(82, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Presence Sliders (Texture, Clarity, Dehaze)", "Controls fine fabric grain, midtone punch, vibrance, and saturation.", "Pop pique/jersey knit texture without harshness"),
  makeRasterTool(83, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Tone Curve (Parametric, Point & RGB)", "Shapes tonal contrast and per-channel RGB curves.", "Editorial filmic contrast curve for lookbooks"),
  makeRasterTool(84, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Color Mixer (HSL & Point Color)", "Adjusts Hue, Saturation, Luminance per band or targets an exact sampled color.", "Shift garment hue cleanly without affecting skin tones"),
  makeRasterTool(85, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Color Grading (3-Way Wheels)", "Applies distinct color tints to Shadows, Midtones, and Highlights.", "Warm/cool editorial mood grading for seasonal drops"),
  makeRasterTool(86, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Detail Panel (Sharpening & Noise Reduction)", "Controls edge sharpening and luminance/color/AI noise reduction.", "Crisp textile weave sharpness in low-light studio shots"),
  makeRasterTool(87, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Lens Blur & Depth Range", "Simulates shallow depth-of-field background blur using depth maps.", "Create clean studio bokeh on campaign shots"),
  makeRasterTool(88, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Lens Corrections & Transform", "Fixes chromatic aberration, lens vignetting, and perspective tilt.", "Remove wide-angle distortion on full-length model shots"),
  makeRasterTool(89, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Effects Panel (Post-Crop Vignette & Grain)", "Adds subtle edge vignettes and film-like grain.", "Cohesive campaign lookbook finish"),
  makeRasterTool(90, "Lightroom (#73-#94)", "B. Develop – Global Tone & Color", "Camera Calibration Panel", "Calibrates primary RGB sliders and camera color profiles.", "Match color rendering across studio cameras"),

  // C. Develop Module – Masking, Sync & Soft Proofing (#91-#94)
  makeRasterTool(91, "Lightroom (#73-#94)", "C. Develop – Masking & Sync", "AI & Manual Masking Tools", "Masks Subject, Background, Clothing, Brush, Gradients, Color & Luminance Range.", "Auto-mask clothing only to generate instant colorways", "Shift + W"),
  makeRasterTool(92, "Lightroom (#73-#94)", "C. Develop – Masking & Sync", "Sync / Copy-Paste Settings & Presets", "Copies exact color/tone adjustments across dozens of photos in one click.", "Sync uniform lighting & color grade across entire capsule"),
  makeRasterTool(93, "Lightroom (#73-#94)", "C. Develop – Masking & Sync", "Soft Proofing", "Previews CMYK/printer color profiles and out-of-gamut warnings.", "Check print catalog & hangtag gamut accuracy", "S"),
  makeRasterTool(94, "Lightroom (#73-#94)", "C. Develop – Masking & Sync", "Before / After View", "Splits or compares original vs. graded image states.", "Side-by-side verification of color grading", "Y"),

  // Part 3: Algowear Apparel-Specific Futuristic Gap (#95-#99)
  makeRasterTool(95, "Algowear Gap (#95-#99)", "1. Colorway Governance", "Pantone / Hex / Lab Colorway Matrix & Delta-E Check", "Locks brand-approved colorway palettes, warns on contrast trim clashes, and computes Delta-E color distance.", "Enforce Brand DNA palette & flag dye-lot Delta-E > 1.5"),
  makeRasterTool(96, "Algowear Gap (#95-#99)", "2. Fabric Drape Realism", "Fabric-Aware Lighting & Drape Lock", "Preserves natural specular highlights, shadows, and 3D knit/woven relief across drastic light-to-dark colorway swaps.", "Prevent muddy whites or crushed black weave on recolors"),
  makeRasterTool(97, "Algowear Gap (#95-#99)", "3. Multi-SKU Automation", "Batch Garment-to-Multi-SKU Colorway Sheet Generator", "Auto-generates 6–12 Pantone colorways per style with stamped SKU codes, GSM tags & comparison grids.", "One-click buyer colorway board export to F:\\"),
  makeRasterTool(98, "Algowear Gap (#95-#99)", "4. Cost & BOM Link", "Direct Colorway-to-BOM, Dye Cost & Marketplace Sync", "Links colorway selections directly to reactive/vat dye cost adders, matching sewing thread/rib trims & PDP attributes.", "Auto-update FOB & Myntra/D2C color tags on colorway lock"),
  makeRasterTool(99, "Algowear Gap (#95-#99)", "5. STR Closed-Loop", "Post-Drop Sell-Through (STR) Colorway Reorder Loop", "Connects 30-day STR velocity per colorway back to AlgoSwatch so top-selling shades trigger 50-unit replenishment.", "Auto-flag winning colorways for micro-batch reorder"),
];
