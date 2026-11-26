export type VectorBuildStatus = "Active" | "Next Up" | "Planned";

export interface VectorToolSpec {
  num: number;
  category: string;
  name: string;
  shortcut?: string;
  description: string;
  apparelUse: string;
  status: VectorBuildStatus;
}

const ACTIVE_NUMS = new Set([1, 6, 11, 16, 21, 23, 38, 55, 65, 75, 81, 86]);
const NEXT_UP_NUMS = new Set([2, 7, 9, 10, 14, 24, 25, 36, 37, 44, 52, 56, 60, 63, 90, 91, 94, 96, 105, 106, 107]);

function makeTool(
  num: number,
  category: string,
  name: string,
  description: string,
  apparelUse: string,
  shortcut?: string
): VectorToolSpec {
  const status: VectorBuildStatus = ACTIVE_NUMS.has(num)
    ? "Active"
    : NEXT_UP_NUMS.has(num)
    ? "Next Up"
    : "Planned";
  return { num, category, name, shortcut, description, apparelUse, status };
}

export const VECTOR_TOOL_CATALOG_107: VectorToolSpec[] = [
  // A. Selection & Isolation Tools (#1-#5)
  makeTool(1, "A. Selection & Isolation", "Selection Tool", "Selects entire objects, groups, and bounding boxes for move/scale/rotate.", "Move & position garment panels and trims", "V"),
  makeTool(2, "A. Selection & Isolation", "Direct Selection Tool", "Selects individual anchor points, path segments, and Bezier handles.", "Fine-tune collar, armhole & placket curves", "A"),
  makeTool(3, "A. Selection & Isolation", "Group Selection Tool", "Selects individual objects inside nested groups without ungrouping.", "Edit sleeve trim inside a full garment group"),
  makeTool(4, "A. Selection & Isolation", "Magic Wand Tool", "Selects all objects sharing matching fill color, stroke color, stroke weight, opacity, or blend mode.", "Batch-select all pieces in a Pantone colorway", "Y"),
  makeTool(5, "A. Selection & Isolation", "Lasso Tool", "Freehand marquee selection of specific anchor points across multiple paths.", "Lasso grading nodes across front & back flats", "Q"),

  // B. Pen, Curve & Freehand Drawing Tools (#6-#15)
  makeTool(6, "B. Pen, Curve & Freehand", "Pen Tool", "Plots straight segments and cubic Bezier curves with manual control handles.", "Draw crisp flat garment silhouettes & seams", "P"),
  makeTool(7, "B. Pen, Curve & Freehand", "Add Anchor Point Tool", "Inserts new editable anchor points onto existing paths.", "Add shaping points on necklines & hems", "+"),
  makeTool(8, "B. Pen, Curve & Freehand", "Delete Anchor Point Tool", "Removes anchor points while maintaining path continuity.", "Clean up excess nodes on traced flats", "-"),
  makeTool(9, "B. Pen, Curve & Freehand", "Anchor Point Tool", "Converts corner points to smooth Bezier curves and breaks/adjusts handles independently.", "Sharp-to-curve corner transitions on collars", "Shift + C"),
  makeTool(10, "B. Pen, Curve & Freehand", "Curvature Tool", "Creates intuitive smooth curves and corners by clicking points without manual handle dragging.", "Fast ergonomic drape & pocket curves", "Shift + ~"),
  makeTool(11, "B. Pen, Curve & Freehand", "Pencil Tool", "Freehand vector path drawing with adjustable fidelity/smoothing.", "Quick freehand sketch lines on artboard", "N"),
  makeTool(12, "B. Pen, Curve & Freehand", "Smooth Tool", "Simplifies and smooths jagged vector paths by reducing redundant anchor points.", "Smooth hand-drawn sleeve & hem lines"),
  makeTool(13, "B. Pen, Curve & Freehand", "Path Eraser Tool", "Erases segments along an existing vector path by dragging across it.", "Trim unwanted sections of a seam contour"),
  makeTool(14, "B. Pen, Curve & Freehand", "Join Tool", "Connects two open overlapping or nearby path endpoints and trims excess tails automatically.", "Close open garment blocks for fill & offset"),
  makeTool(15, "B. Pen, Curve & Freehand", "Shaper Tool", "Recognizes rough hand-drawn gestures and converts them into crisp geometric shapes or boolean edits.", "Fast rough-sketch to clean CAD block", "Shift + N"),

  // C. Line, Arc, Grid & Primitive Shape Tools (#16-#26)
  makeTool(16, "C. Lines, Grids & Primitives", "Line Segment Tool", "Draws single straight vector lines at exact lengths and angles.", "Centerlines, grainlines & straight seams", "\\"),
  makeTool(17, "C. Lines, Grids & Primitives", "Arc Tool", "Draws open or closed concave/convex curved segments.", "Curved yokes, hems & pocket openings"),
  makeTool(18, "C. Lines, Grids & Primitives", "Spiral Tool", "Generates logarithmic or linear vector spirals.", "Decorative embroidery & swirl motifs"),
  makeTool(19, "C. Lines, Grids & Primitives", "Rectangular Grid Tool", "Creates customizable rows-and-columns vector grids.", "Woven plaid, check & waffle knit layouts"),
  makeTool(20, "C. Lines, Grids & Primitives", "Polar Grid Tool", "Creates concentric circles divided by radial spokes.", "Radial prints, medallions & buttons"),
  makeTool(21, "C. Lines, Grids & Primitives", "Rectangle Tool", "Draws rectangles/squares with live corner radius widgets.", "Bodice blocks, cuffs, plackets & labels", "M"),
  makeTool(22, "C. Lines, Grids & Primitives", "Rounded Rectangle Tool", "Draws rectangles with pre-set corner radii.", "Rounded patch pockets & hangtag corners"),
  makeTool(23, "C. Lines, Grids & Primitives", "Ellipse Tool", "Draws circles and ovals.", "Neck openings, buttons, eyelets & snaps", "L"),
  makeTool(24, "C. Lines, Grids & Primitives", "Polygon Tool", "Draws multi-sided geometric shapes with live side-count controls.", "Custom garment panels, gussets & collars"),
  makeTool(25, "C. Lines, Grids & Primitives", "Star Tool", "Draws stars with customizable inner/outer radii and point counts.", "Graphic chest badges, varsity crests & trims"),
  makeTool(26, "C. Lines, Grids & Primitives", "Flare Tool", "Generates vector optical lens-flare rings and rays.", "Highlight accents on lookbook visuals"),

  // D. Brush & Vector Paint Tools (#27-#29)
  makeTool(27, "D. Brush & Vector Paint", "Paintbrush Tool", "Applies calligraphic, scatter, art, bristle, or pattern strokes along a vector path.", "Calligraphic trim lines & patterned borders", "B"),
  makeTool(28, "D. Brush & Vector Paint", "Blob Brush Tool", "Paints filled compound vector shapes that merge with overlapping same-color shapes.", "Solid paint fill regions & graphic motifs", "Shift + B"),
  makeTool(29, "D. Brush & Vector Paint", "Eraser Tool", "Erases through filled vector shapes and paths, automatically closing resulting sub-paths.", "Carve cutouts inside filled garment blocks", "Shift + E"),

  // E. Type & Typography Tools (#30-#36)
  makeTool(30, "E. Type & Typography", "Type Tool", "Creates point text or threaded area-text frames.", "Style codes, POM callouts & tech pack notes", "T"),
  makeTool(31, "E. Type & Typography", "Area Type Tool", "Converts any closed vector shape into a text container.", "Editorial spec blocks & callout boxes"),
  makeTool(32, "E. Type & Typography", "Type on a Path Tool", "Flows text along open or closed vector curves.", "Curved neck tape labels & circular badges"),
  makeTool(33, "E. Type & Typography", "Vertical Type Tool", "Sets vertical top-to-bottom typography.", "Spine labels & vertical graphic placements"),
  makeTool(34, "E. Type & Typography", "Vertical Area Type Tool", "Fills closed shapes with vertical typography.", "Vertical layout callout containers"),
  makeTool(35, "E. Type & Typography", "Vertical Type on a Path Tool", "Flows vertical text along a curve.", "Specialized curved vertical lettering"),
  makeTool(36, "E. Type & Typography", "Touch Type Tool", "Individually scales, rotates, and shifts single characters within live editable text.", "Custom graphic wordmarks & streetwear logos", "Shift + T"),

  // F. Transform, Warp & Liquify Tools (#37-#51)
  makeTool(37, "F. Transform, Warp & Liquify", "Rotate Tool", "Rotates objects around a custom movable pivot point.", "Pivot sleeves, darts & angled plackets", "R"),
  makeTool(38, "F. Transform, Warp & Liquify", "Reflect Tool", "Mirrors/flips objects across any custom axis.", "Symmetrical left/right garment halves", "O"),
  makeTool(39, "F. Transform, Warp & Liquify", "Scale Tool", "Resizes objects proportionally or non-proportionally from a custom reference point.", "Size grading & motif scaling", "S"),
  makeTool(40, "F. Transform, Warp & Liquify", "Shear Tool", "Slants/skews objects along a specified angle.", "Italicized graphics & angled stripe planes"),
  makeTool(41, "F. Transform, Warp & Liquify", "Reshape Tool", "Adjusts multiple anchor points simultaneously while preserving overall path detail.", "Adjust curved garment seams smoothly"),
  makeTool(42, "F. Transform, Warp & Liquify", "Free Transform Tool", "Interactive bounding box supporting free distort, perspective distort, and constrained scaling.", "Perspective mockups & custom transforms", "E"),
  makeTool(43, "F. Transform, Warp & Liquify", "Puppet Warp Tool", "Places mesh pins on vector artwork to bend, pose, or drape limbs/garment sleeves naturally.", "Natural sleeve bend & drape posing"),
  makeTool(44, "F. Transform, Warp & Liquify", "Width Tool", "Varies stroke thickness dynamically at any point along a path.", "Tapered seams, fold shading & expressive linework", "Shift + W"),
  makeTool(45, "F. Transform, Warp & Liquify", "Warp Tool", "Pushes and molds vector paths like clay.", "Organic fabric bunching & contour shaping", "Shift + R"),
  makeTool(46, "F. Transform, Warp & Liquify", "Twirl Tool", "Swirls vector paths around a brush center.", "Swirl graphic patterns & ornamental details"),
  makeTool(47, "F. Transform, Warp & Liquify", "Pucker Tool", "Pulls anchor points inward toward the brush center.", "Pinched gathers & inward cinch effects"),
  makeTool(48, "F. Transform, Warp & Liquify", "Bloat Tool", "Pushes anchor points outward from the brush center.", "Puffed sleeve or cushion volume effects"),
  makeTool(49, "F. Transform, Warp & Liquify", "Scallop Tool", "Adds curved outward scallops along path edges.", "Scalloped lace, trims & hem edges"),
  makeTool(50, "F. Transform, Warp & Liquify", "Crystallize Tool", "Adds sharp inward/outward spikes along path edges.", "Sharp graphic burst & distress edges"),
  makeTool(51, "F. Transform, Warp & Liquify", "Wrinkle Tool", "Adds organic wave/wrinkle distortions along path edges.", "Fabric gather & crease edge detail"),

  // G. Shape Building, Boolean & Cutting Tools (#52-#56)
  makeTool(52, "G. Shape Builder & Cutting", "Shape Builder Tool", "Interactively merges (+) or subtracts (Alt) overlapping vector regions by dragging across them.", "Build clean multi-panel blocks & cut-outs", "Shift + M"),
  makeTool(53, "G. Shape Builder & Cutting", "Live Paint Bucket", "Fills enclosed regions formed by intersecting strokes without needing closed paths.", "Fast color blocking on flat sketches", "K"),
  makeTool(54, "G. Shape Builder & Cutting", "Live Paint Selection Tool", "Selects individual faces and edges inside a Live Paint group.", "Select specific filled zones or edges", "Shift + L"),
  makeTool(55, "G. Shape Builder & Cutting", "Scissors Tool", "Splits an open or closed vector path at a specific anchor point or segment.", "Split seam lines & pattern contours", "C"),
  makeTool(56, "G. Shape Builder & Cutting", "Knife Tool", "Slices freehand through filled vector shapes into separate closed pieces.", "Slice yokes, panels & pattern pieces"),

  // H. Color, Gradient, Mesh & Blend Tools (#57-#60)
  makeTool(57, "H. Color, Gradient, Mesh & Blend", "Eyedropper Tool", "Samples fill, stroke, character style, and appearance attributes from any object.", "Pick Pantone/fill/stroke from existing vector", "I"),
  makeTool(58, "H. Color, Gradient, Mesh & Blend", "Gradient Tool", "Controls linear, radial, and freeform multi-point gradients directly on canvas.", "Cylindrical shading on sleeves & torsos", "G"),
  makeTool(59, "H. Color, Gradient, Mesh & Blend", "Mesh Tool", "Creates editable 2D grid meshes inside shapes for photorealistic vector shading and fabric folds.", "Detailed garment fold & drape shading", "U"),
  makeTool(60, "H. Color, Gradient, Mesh & Blend", "Blend Tool", "Generates smooth intermediate steps (shape, color, and position morphs) between objects.", "Ribbing lines, pleats & stitch step arrays", "W"),

  // I. Perspective & Dimensioning Tools (#61-#63)
  makeTool(61, "I. Perspective & Dimension", "Perspective Grid Tool", "Displays 1-point, 2-point, or 3-point vanishing-point grids.", "Perspective garment & retail display views", "Shift + P"),
  makeTool(62, "I. Perspective & Dimension", "Perspective Selection Tool", "Moves, scales, and snaps vector objects onto active perspective planes.", "Place artwork onto angled surfaces", "Shift + V"),
  makeTool(63, "I. Perspective & Dimension", "Dimension Tool", "Plots live linear, angular, and radial technical measurement callouts directly on canvas.", "POM measurements (Chest, HPS, Sleeve, Sweep)"),

  // J. Symbolism Tools (#64-#71)
  makeTool(64, "J. Symbolism Tools", "Symbol Sprayer Tool", "Sprays instances of a master vector symbol.", "Buttons, rivets, eyelets & sequin clusters", "Shift + S"),
  makeTool(65, "J. Symbolism Tools", "Symbol Shifter Tool", "Moves symbol instances within a set.", "Adjust trim spacing along a seam"),
  makeTool(66, "J. Symbolism Tools", "Symbol Scruncher Tool", "Pulls symbol instances closer together or pushes them apart.", "Gather or space trim/rivet clusters"),
  makeTool(67, "J. Symbolism Tools", "Symbol Sizer Tool", "Scales individual symbol instances up or down.", "Vary button or motif sizes"),
  makeTool(68, "J. Symbolism Tools", "Symbol Spinner Tool", "Rotates symbol instances.", "Orient directional trims or motifs"),
  makeTool(69, "J. Symbolism Tools", "Symbol Stainer Tool", "Tints symbol instances toward the active fill color.", "Recolor sprayed trims with Pantone spot"),
  makeTool(70, "J. Symbolism Tools", "Symbol Screener Tool", "Adjusts transparency of symbol instances.", "Subtle watermark or mesh trim transparency"),
  makeTool(71, "J. Symbolism Tools", "Symbol Styler Tool", "Applies Graphic Styles to symbol instances.", "Apply saved stitch/fill style to trims"),

  // K. Data Graph Tools (#72-#80)
  makeTool(72, "K. Data Graph Tools", "Column Graph Tool", "Generates editable vector vertical bar charts.", "Size breakdown & SKU volume charts", "J"),
  makeTool(73, "K. Data Graph Tools", "Stacked Column Graph Tool", "Generates stacked vertical bar charts.", "Colorway & channel mix comparisons"),
  makeTool(74, "K. Data Graph Tools", "Bar Graph Tool", "Generates horizontal bar charts.", "Horizontal fit/POM spec comparisons"),
  makeTool(75, "K. Data Graph Tools", "Stacked Bar Graph Tool", "Generates stacked horizontal bar charts.", "Material composition & cost splits"),
  makeTool(76, "K. Data Graph Tools", "Line Graph Tool", "Generates vector line charts.", "Grading progression & trend curves"),
  makeTool(77, "K. Data Graph Tools", "Area Graph Tool", "Generates filled area charts.", "Cumulative volume & margin charts"),
  makeTool(78, "K. Data Graph Tools", "Scatter Graph Tool", "Generates XY coordinate plots.", "Tolerance vs. measurement scatter plots"),
  makeTool(79, "K. Data Graph Tools", "Pie Graph Tool", "Generates proportional pie/donut charts.", "BOM cost & trim share diagrams"),
  makeTool(80, "K. Data Graph Tools", "Radar Graph Tool", "Generates spider/web comparison charts.", "Fit/handfeel/drape multi-axis ratings"),

  // L. Canvas, Measurement, Slice & Navigation Tools (#81-#87)
  makeTool(81, "L. Canvas & Navigation", "Artboard Tool", "Creates, resizes, duplicates, and arranges multiple artboards in one file.", "Front flat, back flat & detail sheets", "Shift + O"),
  makeTool(82, "L. Canvas & Navigation", "Slice Tool", "Divides artwork into rectangular export zones for web/UI assets.", "Export swatch & detail crops", "Shift + K"),
  makeTool(83, "L. Canvas & Navigation", "Slice Selection Tool", "Selects and modifies existing export slices.", "Adjust slice bounds & export targets"),
  makeTool(84, "L. Canvas & Navigation", "Measure Tool", "Calculates exact distance and angle between any two points on canvas.", "Check seam length & angle on flats"),
  makeTool(85, "L. Canvas & Navigation", "Hand Tool", "Pans around the canvas.", "Navigate zoomed-in vector artboards", "H"),
  makeTool(86, "L. Canvas & Navigation", "Rotate View Tool", "Rotates the entire canvas view angle smoothly without altering coordinates.", "Ergonomic angled curve drawing", "Shift + H"),
  makeTool(87, "L. Canvas & Navigation", "Zoom Tool", "Magnifies or reduces canvas view (up to 6000%+).", "Inspect fine stitches & corner joins", "Z"),

  // M. Essential Vector Panel Engines (#88-#94)
  makeTool(88, "M. Vector Panel Engines", "Pathfinder Engine", "Unite, Minus Front, Intersect, Exclude, Divide, Trim, Merge, Crop, Outline, Minus Back.", "Combine or cut pattern/flat shapes"),
  makeTool(89, "M. Vector Panel Engines", "Image Trace Engine", "Converts raster sketches/scans into editable vector paths.", "Vectorize hand-drawn croquis & trims"),
  makeTool(90, "M. Vector Panel Engines", "Pattern Maker Engine", "Live seamless repeat tiling (Grid, Brick, Hex).", "All-over prints (AOP) & jacquard repeats"),
  makeTool(91, "M. Vector Panel Engines", "Recolor Artwork / Generative Recolor", "Batch colorway swapping across entire artworks via harmonies or prompts.", "Instant seasonal Pantone colorway sets"),
  makeTool(92, "M. Vector Panel Engines", "Intertwine Engine", "Loops vector paths over and under each other without slicing paths.", "Overlapping straps, braids & chain links"),
  makeTool(93, "M. Vector Panel Engines", "Mockup Engine", "Non-destructive 3D surface warping of flat vectors onto product photos.", "Preview chest/back prints on garments"),
  makeTool(94, "M. Vector Panel Engines", "Appearance & Graphic Styles Stack", "Multiple stacked fills, strokes, dash patterns, and live effects on one path.", "Topstitch + shadow + Pantone stack"),

  // Part 2: Modern Vector Studio & CAD Enhancements (#95-#107)
  makeTool(95, "Part 2: Modern CAD & Vector", "Node Tool (Sharp / Smooth / Smart / G2)", "Unified node editor to add, delete, convert, align, and snap nodes with G2 curvature.", "Precision G2 garment curves & joins"),
  makeTool(96, "Part 2: Modern CAD & Vector", "Contour / Live Offset Tool", "Dynamically offsets a path inward or outward with miter/round/bevel joins.", "Seam allowance & binding offset lines"),
  makeTool(97, "Part 2: Modern CAD & Vector", "Corner Tool (Non-Destructive Fillet/Chamfer)", "Rounds, chamfers, or scallops any sharp node non-destructively.", "Adjustable collar/pocket corner radii"),
  makeTool(98, "Part 2: Modern CAD & Vector", "Vector Flood Fill Tool", "Fills overlapping vector regions without creating separate Live Paint groups.", "Fast colorway fill on overlapping lines"),
  makeTool(99, "Part 2: Modern CAD & Vector", "Non-Destructive Compound Boolean Shapes", "Keeps Add, Subtract, Intersect, and XOR operations live in the layer tree.", "Editable boolean garment cut-outs"),
  makeTool(100, "Part 2: Modern CAD & Vector", "Vector Warp / Mesh Cage Tool", "Applies perspective, arc, fish-eye, and quad mesh warps to live vector groups.", "Warp graphics & labels along curves"),
  makeTool(101, "Part 2: Modern CAD & Vector", "Power Duplicate / Transform-Again Array", "Repeats the last move + scale + rotate transformation step-by-step.", "Repeated pleats, tucks & trim arrays"),
  makeTool(102, "Part 2: Modern CAD & Vector", "Calligraphic / Spiro / B-Spline Engines", "Mathematically fair spline & Spiro curves without manual handle tweaking.", "Smooth technical curves & arcs"),
  makeTool(103, "Part 2: Modern CAD & Vector", "Connector / Diagram Routing Tool", "Orthogonal or curved lines magnetically attached to objects when moved.", "Tech-pack callout leader lines"),
  makeTool(104, "Part 2: Modern CAD & Vector", "Tweak / Path Sculpting Tool", "Pushes, shrinks, grows, attracts, repels, or jitters nodes and colors.", "Organic fabric/trim sculpting"),
  makeTool(105, "Part 2: Modern CAD & Vector", "Live Mirror / Symmetry Plane Engine", "Real-time multi-axis symmetry drawing across left/right garment halves.", "Instant symmetrical apparel flats"),
  makeTool(106, "Part 2: Modern CAD & Vector", "Smart Fill & Boundary Creation", "Extracts a closed perimeter vector from the outer silhouette of overlapping lines.", "Compute pattern area & fabric yield"),
  makeTool(107, "Part 2: Modern CAD & Vector", "Live Dimension & Scale Calibration Engine", "Draws at real-world scales (1:1, 1:10) with linked POM measurement arrows.", "Auto-updating garment spec dimensions"),
];