export type FolioBuildStatus = "Active" | "Next Up" | "Planned";

export interface FolioToolSpec {
  num: number;
  suite: "InDesign (#1-#62)" | "Express (#63-#88)" | "Algowear Gap (#89-#93)";
  category: string;
  name: string;
  shortcut?: string;
  description: string;
  apparelUse: string;
  status: FolioBuildStatus;
}

const ACTIVE_NUMS = new Set([1, 7, 9, 19, 25, 29, 43, 44, 65, 69, 71, 72, 73, 89, 90]);
const NEXT_UP_NUMS = new Set([2, 3, 4, 15, 20, 21, 22, 37, 39, 40, 41, 42, 63, 66, 67, 68, 70, 74, 88, 91, 92, 93]);

function makeFolioTool(
  num: number,
  suite: FolioToolSpec["suite"],
  category: string,
  name: string,
  description: string,
  apparelUse: string,
  shortcut?: string
): FolioToolSpec {
  const status: FolioBuildStatus = ACTIVE_NUMS.has(num)
    ? "Active"
    : NEXT_UP_NUMS.has(num)
    ? "Next Up"
    : "Planned";
  return { num, suite, category, name, shortcut, description, apparelUse, status };
}

export const FOLIO_TOOL_CATALOG_93: FolioToolSpec[] = [
  // Part 1: Adobe InDesign (#1-#62)
  // A. Selection, Content Placement & Layout (#1-#6)
  makeFolioTool(1, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Selection Tool", "Selects, moves, scales, and rotates frames and objects on the spread.", "Position garment cards, headers & spec blocks", "V"),
  makeFolioTool(2, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Direct Selection Tool", "Selects individual anchor points, path segments, or the image inside a frame without moving the outer frame.", "Pan or crop garment photo inside linesheet frame", "A"),
  makeFolioTool(3, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Page Tool", "Resizes, repositions, and overrides margins/layout rules on individual pages within a multi-page lookbook.", "Custom cover or fold-out spec sheet page size", "Shift + P"),
  makeFolioTool(4, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Gap Tool", "Adjusts the spacing between adjacent frames/columns simultaneously without changing outer bounds.", "Tune gutter spacing across 2/4/6-up SKU grids", "U"),
  makeFolioTool(5, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Content Collector Tool", "Gathers text, images, and styled blocks from spreads or other documents into a staging tray.", "Collect hero SKU cards across seasonal capsules", "B"),
  makeFolioTool(6, "InDesign (#1-#62)", "A. Selection, Placement & Layout", "Content Placer Tool", "Places collected items onto target pages while preserving formatting or links.", "Drop collected SKU cards onto buyer spreads", "B"),

  // B. Drawing, Frame & Pathfinder (#7-#20)
  makeFolioTool(7, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Type Tool", "Creates standard point text or threaded text frames for copy, pricing, and garment specs.", "Style codes, GSM specs, FOB & MRP callouts", "T"),
  makeFolioTool(8, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Type on a Path Tool", "Flows text along open or closed paths for badges, callouts, or headers.", "Curved drop badges & lookbook accent labels", "Shift + T"),
  makeFolioTool(9, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Line Tool", "Draws straight divider rules, leader lines, and measurement ticks.", "Section dividers & price/spec table rules", "\\"),
  makeFolioTool(10, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Pen Tool", "Draws custom vector curves and straight segments for callout shapes or clipping masks.", "Custom layout callout shapes & masks", "P"),
  makeFolioTool(11, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Add / Delete / Convert Direction Point Tools", "Edits nodes and curve handles on paths/frames.", "Adjust curved frame contours on lookbook spreads"),
  makeFolioTool(12, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Pencil Tool", "Draws freehand vector paths converted into editable strokes or frames.", "Quick editorial annotation strokes", "N"),
  makeFolioTool(13, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Smooth Tool", "Smooths rough hand-drawn path segments and trims excess points.", "Clean up hand-drawn spread annotations"),
  makeFolioTool(14, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Erase Tool", "Erases segments of drawn vector paths.", "Trim unwanted path segments in layouts"),
  makeFolioTool(15, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Rectangle Frame Tool", "Creates rectangular image/graphic placeholder boxes.", "Garment flat & lookbook photo slots", "F"),
  makeFolioTool(16, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Ellipse Frame Tool", "Creates circular/oval image placeholder frames.", "Detail zoom & swatch medallion frames", "F"),
  makeFolioTool(17, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Polygon Frame Tool", "Creates multi-sided polygon image placeholder frames.", "Editorial lookbook geometric photo frames", "F"),
  makeFolioTool(18, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Rectangle Tool", "Draws rectangular shapes with live corner radius and stroke/fill controls.", "SKU badge pills, spec cards & price boxes", "M"),
  makeFolioTool(19, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Ellipse Tool", "Draws circles or ovals.", "Colorway dots & callout markers", "L"),
  makeFolioTool(20, "InDesign (#1-#62)", "B. Drawing, Frame & Pathfinder", "Polygon Tool", "Draws multi-sided geometric shapes with side-count and star-inset controls.", "Highlight tags & seasonal burst badges"),

  // C. Transform, Gradient, Sampling & Navigation (#21-#31)
  makeFolioTool(21, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Rotate Tool", "Rotates objects or frames around a custom pivot point.", "Angle garment shots & callout tags on spreads", "R"),
  makeFolioTool(22, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Scale Tool", "Scales objects or frames proportionally or non-proportionally from a chosen reference point.", "Scale SKU cards across 2-up / 4-up / 6-up grids", "S"),
  makeFolioTool(23, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Shear Tool", "Slants/skews frames or text blocks along a set angle.", "Italicized streetwear lookbook callout blocks", "O"),
  makeFolioTool(24, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Free Transform Tool", "Interactive transform box for scaling, rotating, and skewing.", "Fast layout adjustments on lookbook pages", "E"),
  makeFolioTool(25, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Eyedropper Tool", "Copies fill, stroke, or text formatting attributes from one object to another.", "Match typography & swatch styling across cards", "I"),
  makeFolioTool(26, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Color Theme Tool", "Extracts curated color swatches/themes from placed garment or fabric photos.", "Build lookbook page palette from hero garment photo", "Shift + I"),
  makeFolioTool(27, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Measure Tool", "Measures exact X/Y coordinates, distances, and angles on the layout.", "Verify margin & grid alignment on spreads", "K"),
  makeFolioTool(28, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Gradient Feather Tool", "Fades an object or image smoothly into transparency along a linear or radial gradient.", "Soft-blend lookbook hero images into page background", "Shift + G"),
  makeFolioTool(29, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Note Tool", "Inserts inline editorial/review comments inside layout text.", "Buyer & merchandising review notes on linesheets"),
  makeFolioTool(30, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Hand Tool", "Pans across pages and pasteboards.", "Navigate multi-page catalog spreads", "H"),
  makeFolioTool(31, "InDesign (#1-#62)", "C. Transform, Gradient & Sampling", "Zoom Tool", "Zooms in and out of spreads.", "Inspect fine POM & pricing text on linesheets", "Z"),

  // D. Core Layout, Data Merge & Publishing Engines (#32-#62 — mapped across key layout/publishing capabilities #32-#62)
  makeFolioTool(32, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Parent Pages & Page Numbering", "Locks repeating headers, footers, folio numbers, and section markers across lookbooks.", "Consistent capsule header, style code & page numbers"),
  makeFolioTool(33, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Paragraph, Character, Object & Table Styles", "Enforces consistent typography, spec tables, and card styling across dozens of pages.", "Uniform POM tables, FOB/MRP lines & SKU typography"),
  makeFolioTool(34, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Threaded Text Frames & Story Editor", "Flows editorial/product copy across linked frames and edits text cleanly.", "Long-form capsule story & fit notes across pages"),
  makeFolioTool(35, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Text Wrap Engine", "Wraps body copy around garment photos, callouts, or irregular cutouts.", "Flow fabric/care copy around flat silhouettes"),
  makeFolioTool(36, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Anchored Objects", "Locks inline icons, badges, or callout boxes to specific text lines.", "Keep GSM/MOQ badges attached to SKU headers"),
  makeFolioTool(37, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Data Merge Engine", "Populates multi-up lookbook grids, line sheets, or quick cards from structured SKU data.", "Auto-fill SKUs, colorways, FOB & MRP into grids"),
  makeFolioTool(38, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Links Panel & Package Engine", "Tracks external image links, flags missing/outdated assets, and bundles assets.", "Verify synced AlgoSketch flats & colorway assets"),
  makeFolioTool(39, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Preflight & Print/Interactive PDF Export", "Checks bleed, margins, and resolution before exporting print or digital catalogs.", "Export buyer-ready linesheets & factory spec sheets"),
  makeFolioTool(40, "InDesign (#1-#62)", "D. Layout & Publishing Engines", "Publish Online & Share for Review", "Publishes browser-viewable digital lookbooks and collects stakeholder feedback.", "Share seasonal capsule decks with buyers & team"),

  // Part 2: Adobe Express (#63-#88)
  makeFolioTool(63, "Express (#63-#88)", "A. Quick Actions & AI Generation", "Remove Background (One-Click Cutout)", "Strips backgrounds from product/garment photos for quick cards and social tiles.", "Clean cutouts for quick promo & buyer cards"),
  makeFolioTool(64, "Express (#63-#88)", "A. Quick Actions & AI Generation", "Generative Fill & Insert/Remove", "Adds, replaces, or removes visual elements on a canvas using prompts.", "Swap backdrop scenes on quick launch cards"),
  makeFolioTool(65, "Express (#63-#88)", "A. Quick Actions & AI Generation", "Text to Image & Text to Template", "Generates custom graphics or starter layout templates from prompts.", "Rapid capsule launch cards & teaser banners"),
  makeFolioTool(66, "Express (#63-#88)", "A. Quick Actions & AI Generation", "Resize & Auto-Reframe", "Adapts a single quick card or promo layout across square, story, banner & poster sizes.", "Adapt one card to Myntra/IG/WhatsApp buyer sizes"),
  makeFolioTool(67, "Express (#63-#88)", "A. Quick Actions & AI Generation", "Crop & Fit-to-Content", "Crops canvases or fits frames cleanly around core elements.", "Tight framing for mobile quick cards"),
  makeFolioTool(68, "Express (#63-#88)", "A. Quick Actions & AI Generation", "QR Code Generator", "Creates scannable QR codes linked to catalogs, landing pages, or lookbooks.", "Instant QR quick cards for buyer & sample handoffs"),
  makeFolioTool(69, "Express (#63-#88)", "B. Canvas, Typography & Colorway", "Templates & Grid Layouts", "Provides pre-built quick cards, flyers, social posts, and multi-photo collages.", "2-up, 4-up & 6-up linesheet & lookbook grids"),
  makeFolioTool(70, "Express (#63-#88)", "B. Canvas, Typography & Colorway", "Text & Animated Text Effects", "Adds layered headings, badges, curved text, and kinetic text animations.", "Drop tags, price callouts & animated promo titles"),
  makeFolioTool(71, "Express (#63-#88)", "B. Canvas, Typography & Colorway", "Copy & Paste Style (Style Paintbrush)", "Copies visual styling (font, color, effects) from one element to another.", "Uniform card styling across capsule variants"),
  makeFolioTool(72, "Express (#63-#88)", "B. Canvas, Typography & Colorway", "Brand Kits & Shared Libraries", "Locks brand logos, color palettes, and fonts for consistent quick cards.", "Enforce Algowear / buyer brand kit across cards"),
  makeFolioTool(73, "Express (#63-#88)", "B. Canvas, Typography & Colorway", "Photo Adjustments & Filters", "Adjusts brightness, contrast, saturation, sharpness, and color filters.", "Quick tone polish on linesheet & card visuals"),
  makeFolioTool(74, "Express (#63-#88)", "C. Motion, Video & Audio for Cards", "Scene & Timeline Editor", "Arranges multi-scene short videos, slideshows, and animated promo cards.", "Sequence lookbook slides & drop highlights"),
  makeFolioTool(88, "Express (#63-#88)", "C. Motion, Video & Audio for Cards", "Content Scheduler & Multi-Format Export", "Schedules social posts and exports MP4, PNG, JPG, or PDF files.", "Export linesheet/lookbook/card bundles to F:\\"),

  // Part 3: Algowear Apparel-Specific Futuristic Gap (#89-#93)
  makeFolioTool(89, "Algowear Gap (#89-#93)", "1. Live SKU & BOM Binding", "Live SKU / BOM / Cost Binding", "Automatically reflects live fabric GSM, composition, unit cost, and 50-unit batch availability.", "Real-time FOB, MRP & GSM sync inside every card"),
  makeFolioTool(90, "Algowear Gap (#89-#93)", "2. Multi-Colorway Card Factory", "Automated Multi-Colorway & Multi-Angle Card Factory", "Generates multi-colorway SKU cards and 2/4/6-up grids without manual template setup.", "One-click colorway cards for 50-unit capsules"),
  makeFolioTool(91, "Algowear Gap (#89-#93)", "3. Channel & Buyer Views", "Buyer-Specific & Channel-Specific Views", "Switches one catalog between buyer pitch decks, factory briefs, and QR quick cards.", "Tailor view for buyer, factory or quick card"),
  makeFolioTool(92, "Algowear Gap (#89-#93)", "4. QR & Shareable Distribution", "Role-Based Sharing & QR Quick Cards", "Pairs quick cards with QR/share metadata and version/watermark controls.", "Fast buyer/sampling handoff with version tag"),
  makeFolioTool(93, "Algowear Gap (#89-#93)", "5. Sell-Through Reorder Loop", "Post-Drop Sell-Through (STR) Reorder & Markdown Loop", "Connects lookbook/linesheet SKUs to post-launch STR to flag winners or slow movers.", "Highlight top-STR shades for 50-unit reorder"),
];
