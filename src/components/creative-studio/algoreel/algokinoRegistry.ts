export type KinoBuildStatus = "Active" | "Next Up" | "Planned";

export interface KinoToolSpec {
  num: number;
  suite:
    | "Premiere Pro (#1-#36)"
    | "After Effects (#37-#68)"
    | "Audition (#69-#92)"
    | "Algowear Gap (#93-#97)";
  category: string;
  name: string;
  shortcut?: string;
  description: string;
  apparelUse: string;
  status: KinoBuildStatus;
}

const ACTIVE_NUMS = new Set([1, 14, 15, 17, 74, 93, 97]);
const NEXT_UP_NUMS = new Set([2, 6, 16, 17, 18, 19, 43, 47, 51, 88, 94, 95, 96]);

function makeKinoTool(
  num: number,
  suite: KinoToolSpec["suite"],
  category: string,
  name: string,
  description: string,
  apparelUse: string,
  shortcut?: string
): KinoToolSpec {
  const status: KinoBuildStatus = ACTIVE_NUMS.has(num)
    ? "Active"
    : NEXT_UP_NUMS.has(num)
    ? "Next Up"
    : "Planned";
  return { num, suite, category, name, shortcut, description, apparelUse, status };
}

export const KINO_TOOL_CATALOG_97: KinoToolSpec[] = [
  // Part 1: Adobe Premiere Pro (#1-#36)
  // A. Timeline, Trim & Clip Manipulation (#1-#11)
  makeKinoTool(1, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Selection Tool", "Selects, moves, and trims video/audio clips on the timeline.", "Arrange shot sequence & trim reel clips", "V"),
  makeKinoTool(2, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Track Select Forward / Backward Tool", "Selects all clips ahead of or behind the playhead across selected or all tracks.", "Shift entire drop sequence when inserting shots", "A"),
  makeKinoTool(3, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Ripple Edit Tool", "Trims an edit point and shifts subsequent clips automatically to close or open gaps.", "Tighten pacing on 9:16 social garment reels", "B"),
  makeKinoTool(4, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Rolling Edit Tool", "Adjusts the cut point between two adjacent clips while keeping total sequence duration unchanged.", "Fine-tune transition timing between colorway shots", "N"),
  makeKinoTool(5, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Rate Stretch Tool", "Stretches or compresses clip duration on the timeline while adjusting playback speed.", "Fit turntable or drape clips to beat/duration", "R"),
  makeKinoTool(6, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Razor Tool", "Slices clips cleanly at any playhead or click position on the timeline.", "Cut highlight moments from studio sample footage", "C"),
  makeKinoTool(7, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Slip Tool", "Shifts a clip's In and Out points inward/outward without moving timeline position or duration.", "Adjust framing window inside a locked slot", "Y"),
  makeKinoTool(8, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Slide Tool", "Moves a clip along the timeline while automatically trimming adjacent clips to maintain sync.", "Reposition a detail clip inside a lookbook reel", "U"),
  makeKinoTool(9, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "J-Cut / L-Cut & Trim Mode", "Staggers audio and video edits or opens precision dual-monitor trim views.", "Lead voiceover or audio bed into next garment cut"),
  makeKinoTool(10, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Multi-Camera Source & Target Sequence Tools", "Syncs multiple camera angles and switches live cuts during playback.", "Switch wide garment view + stitch/collar close-up"),
  makeKinoTool(11, "Premiere Pro (#1-#36)", "A. Timeline & Clip Editing", "Scene Edit Detection", "Automatically detects cut points on rendered or flattened video clips.", "Split exported promo clips into individual shots"),

  // B. Pen, Shape, Type, Reframe & Color/AI (#12-#20 — mapped across #12-#36)
  makeKinoTool(12, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Pen Tool", "Draws straight/curved paths and bezier masks for motion, opacity, or effect isolation.", "Mask background or isolate garment areas in video", "P"),
  makeKinoTool(13, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Rectangle / Ellipse / Polygon Shape Tools", "Creates vector shapes and graphic overlays directly on the Program Monitor.", "Lower-third bars, badge frames & price pills"),
  makeKinoTool(14, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Type & Vertical Type Tools", "Adds titles, price/SKU tags, and callout text directly in the frame.", "Stamp style code, GSM & drop callouts on shots", "T"),
  makeKinoTool(15, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Hand Tool & Zoom Tool", "Pans and zooms across the timeline or Program Monitor.", "Inspect framing & stitch detail on video frames", "H / Z"),
  makeKinoTool(16, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Text-Based Editing & Transcription", "Transcribes dialogue/voiceovers, cuts video by deleting transcript text, and strips pauses.", "Fast voiceover cleanup for capsule product stories"),
  makeKinoTool(17, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Auto Captions & Graphics Templates (MOGRTs)", "Generates timed subtitles and customizable motion lower-thirds/titles.", "Reusable SKU & colorway lower-third templates"),
  makeKinoTool(18, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Auto Reframe", "Adapts widescreen (16:9) edits into vertical (9:16) or square (1:1) formats.", "Convert campaign cuts to 9:16 Reels & 1:1 feeds"),
  makeKinoTool(19, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Lumetri Color", "Handles white balance, exposure, LUT grading, curves, and targeted color isolation.", "Match consistent fabric color across video clips"),
  makeKinoTool(20, "Premiere Pro (#1-#36)", "B. Pen, Type, Reframe & Color", "Essential Sound Panel", "Auto-ducks music under voiceovers, levels loudness, and applies quick voice cleanup.", "Balance background beat under product voiceover"),

  // Part 2: Adobe After Effects (#37-#68)
  // A. Selection, Camera, Shape, Mask & Type (#37-#46)
  makeKinoTool(37, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Selection Tool", "Selects, moves, scales, and rotates layers and keyframes on the Composition panel.", "Animate badges, callouts & garment layers", "V"),
  makeKinoTool(38, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Rotation Tool", "Rotates layers around their anchor point.", "Spin swatch wheels, badges & turntable tags", "W"),
  makeKinoTool(39, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Unified Camera / Orbit / Pan Dolly Tools", "Orbits, tracks, and dollies 3D cameras inside compositions.", "3D camera orbit around garment/product cards", "C"),
  makeKinoTool(40, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Pan Behind / Anchor Point Tool", "Repositions a layer's anchor point without moving the visual layer itself.", "Set hinge/pivot point for tag flips & swings", "Y"),
  makeKinoTool(41, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Rectangle / Rounded / Ellipse / Polygon / Star Tools", "Draws parametric vector shapes and shape masks.", "Animated wipe masks, borders & callout frames", "Q"),
  makeKinoTool(42, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Pen / Add / Delete / Convert Vertex Tools", "Draws bezier paths, masks, and motion paths.", "Custom motion paths for callouts & accents", "G"),
  makeKinoTool(43, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Horizontal & Vertical Type Tools", "Creates kinetic typography, lower-thirds, and animated callouts.", "Animated drop titles, GSM tags & price callouts", "Ctrl+T"),
  makeKinoTool(44, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Brush / Clone Stamp / Eraser Tools", "Paints frame-by-frame strokes, clones out defects, or erases paint/cleanup frames.", "Frame-by-frame dust/crease cleanup on shots", "Ctrl+B"),
  makeKinoTool(45, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Roto Brush & Refine Edge Tool", "Isolates moving subjects or garments from complex backgrounds frame-by-frame.", "Cut out moving model/garment for layered reels", "Alt+W"),
  makeKinoTool(46, "After Effects (#37-#68)", "A. Selection, Camera & Motion", "Puppet Position / Starch / Bend / Overlap Pins", "Deforms/animates mesh pins for flexible movement, drape motion, or warping.", "Subtle fabric wave & sleeve sway motion", "Ctrl+P"),

  // B. Tracking, Keying, 3D & Expression Engines (#47-#52 — mapped across #47-#68)
  makeKinoTool(47, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "Motion Tracker & Camera Tracker", "Tracks 2D motion points for pin/callout attachments or solves 3D camera movement.", "Pin live SKU/POM callouts to moving garment"),
  makeKinoTool(48, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "Keylight & Keying Controls", "Removes green/blue screen backgrounds cleanly.", "Composite studio chroma-key garment shoots"),
  makeKinoTool(49, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "3D Layers, Renderer & Material Options", "Enables 3D space, lighting, shadows, and reflections on layers.", "Depth parallax on lookbook & campaign cards"),
  makeKinoTool(50, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "Graph Editor (Speed & Value Graphs)", "Fine-tunes acceleration, deceleration, and keyframe curves.", "Snappy fashion ease-in/ease-out transitions"),
  makeKinoTool(51, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "Expressions & Essential Graphics (.mogrt)", "Drives automated behaviors via code/expressions and exposes template parameters.", "Data-driven motion templates for SKU drops"),
  makeKinoTool(52, "After Effects (#37-#68)", "B. Tracking, 3D & Expressions", "Dynamic Link", "Links After Effects compositions directly into Premiere Pro timelines.", "Seamless motion graphic updates inside cuts"),

  // Part 3: Adobe Audition (#69-#92)
  // A. Waveform, Spectral & Selection (#69-#72)
  makeKinoTool(69, "Audition (#69-#92)", "A. Waveform & Spectral Selection", "Time Selection Tool", "Selects time ranges in the Waveform or Multitrack editor.", "Select voiceover segments for trim or gain"),
  makeKinoTool(70, "Audition (#69-#92)", "A. Waveform & Spectral Selection", "Spectral Selection Tools (Marquee / Lasso / Brush)", "Selects specific frequency-time regions in Spectral Display to isolate or mute hums/clicks.", "Remove sharp squeaks or hum bursts in audio"),
  makeKinoTool(71, "Audition (#69-#92)", "A. Waveform & Spectral Selection", "Spot Healing Brush Tool", "Paints over unwanted audio transients, clicks, or mouth noises in spectral view.", "Heal clicks/pops in voiceover narration", "B"),
  makeKinoTool(72, "Audition (#69-#92)", "A. Waveform & Spectral Selection", "Move / Razor / Slip / Zoom / Hand Tools", "Edits, splits, shifts, and navigates audio clips across tracks.", "Align sound effects & beats to reel cuts"),

  // B. Noise Reduction, EQ, Dynamics & Mastering (#73-#78 — mapped across #73-#92)
  makeKinoTool(73, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "Noise Reduction, DeNoise & Adaptive Noise Reduction", "Removes background hiss, HVAC hum, or room noise via profiles or adaptive sliders.", "Clean studio/room noise on voiceovers"),
  makeKinoTool(74, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "DeHummer, DeReverb & Click/Pop Eliminator", "Targets electrical hum (50 Hz / 60 Hz), room echo, and clicks/pops.", "Strip 50 Hz mains hum & echo from audio"),
  makeKinoTool(75, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "Sound Remover", "Learns and removes recurring background sounds from a recording.", "Remove recurring fan or background noise"),
  makeKinoTool(76, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "Parametric Equalizer, FFT Filter & Notch Filter", "Shapes tonal balance or cuts narrow offending frequency bands.", "Shape crisp voiceover & music bed EQ"),
  makeKinoTool(77, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "Multiband Compressor, Dynamics & Limiter / Loudness Radar", "Controls dynamic range, tames peaks, and masters tracks to loudness standards.", "Consistent loudness across social & buyer reels"),
  makeKinoTool(78, "Audition (#69-#92)", "B. Cleanup, EQ & Mastering", "Multitrack Editor & Match Volume", "Mixes voiceover, foley, and music beds while matching perceived loudness.", "Mix narration, fabric/zipper foley & music"),

  // Part 4: Algowear Agile 50-Unit Drop Gap (#93-#97)
  makeKinoTool(93, "Algowear Gap (#93-#97)", "1. Live Data Binding", "Live SKU / BOM / Cost / GSM Data Binding", "Auto-pulls garment specs, fabric GSM, price tiers & 50-unit batch status into reels.", "Stamp live GSM, FOB/MRP & batch tag on clips"),
  makeKinoTool(94, "Algowear Gap (#93-#97)", "2. Multi-SKU Reel Factory", "Automated Multi-SKU / Multi-Colorway Reel Factory", "Generates vertical/buyer reel plans across styles & colorways without heavy local renders.", "Batch 9:16 colorway & SKU shot lists fast"),
  makeKinoTool(95, "Algowear Gap (#93-#97)", "3. Trend & Channel Guardrails", "Direct Marketplace & Trend-to-Reel Pipeline", "Aligns hooks, aspect ratios (9:16, 1:1, 16:9) & house-brand styling for 30-day drops.", "Format reels for Myntra, D2C & social feeds"),
  makeKinoTool(96, "Algowear Gap (#93-#97)", "4. STR & Liquidation Loop", "Sell-Through & Liquidation Feedback Loop", "Ties video engagement & post-drop STR back to 50-unit reorders or clearance actions.", "Flag winners for 50u reorder or markdown"),
  makeKinoTool(97, "Algowear Gap (#93-#97)", "5. 8GB RAM Cloud/Web Offload", "Lightweight Web/Cloud Execution for 8GB RAM", "Avoids running heavy Premiere + AE + Dynamic Link locally on 8GB RAM hardware.", "Smooth storyboard & shot-plan workflow on i5/8GB"),
];