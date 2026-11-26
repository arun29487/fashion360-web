"use client";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useState } from "react";
import { VectorShape, saveToFDrive } from "./studioTypes";
import { UI_LABELS, TENANT_PRESETS } from "@/lib/fashion360Registry";

interface Props {
styleCode: string;
styleName: string;
buyerBrand: string;
fabricSpec: string;
fabricGsm: number;
shrinkage: string;
targetFobInr: number;
shapes: VectorShape[];
onStatus: (msg: string) => void;
}

interface ToolSpecItem {
id: string;
part: "1A" | "1B" | "1C" | "1D" | "2" | "3" | "4";
name: string;
detail: string;
enabled: boolean;
}

export default function AlgoVellumStudio({
styleCode,
styleName,
buyerBrand,
fabricSpec,
fabricGsm,
shrinkage,
targetFobInr,
shapes,
onStatus,
}: Props) {
const [presetKey, setPresetKey] = useState<string>("algowear_agile");
const activePreset =
TENANT_PRESETS[presetKey] ?? TENANT_PRESETS.algowear_agile;

const [selectedToolId, setSelectedToolId] = useState<string>("1");
const [batesPrefix, setBatesPrefix] = useState<string>(`${styleCode}-SPEC-`);
const [measureRefMm, setMeasureRefMm] = useState<number>(250);
const [formFieldCount, setFormFieldCount] = useState<number>(12);

const [bleedMm, setBleedMm] = useState<number>(3);
const [minDpi, setMinDpi] = useState<number>(300);
const [targetColorSpace, setTargetColorSpace] = useState<string>("CMYK / PDF/X-4");

const [redactPattern, setRedactPattern] = useState<string>("FOB / Margin / Vendor Cost");
const [signerRole, setSignerRole] = useState<string>("Tech-Pack Lead & QA Approver");
const [compareBaseline, setCompareBaseline] = useState<string>("Rev-01 vs Rev-02");

const [scanCaptureMode, setScanCaptureMode] = useState<string>("Auto-Crop Batch Scan");
const [ocrLanguage, setOcrLanguage] = useState<string>("English + Kannada / Multi");
const [ocrConfidenceMin, setOcrConfidenceMin] = useState<number>(92);

const [signRoutingOrder, setSignRoutingOrder] = useState<string>("Sequential (Design -> QA -> Buyer)");
const [signReminderDays, setSignReminderDays] = useState<number>(2);
const [signAuthMethod, setSignAuthMethod] = useState<string>("Email + OTP / Audit Trail");

const [handoffTarget, setHandoffTarget] = useState<string>("n8n + Supabase + Workspace Export");
const [releaseGatePolicy, setReleaseGatePolicy] = useState<string>("Require QA + Sign-Off Lock");

const [tools, setTools] = useState<ToolSpecItem[]>([
{ id: "1", part: "1A", name: "Create PDF", detail: "Office, images, web or clipboard into standardized spec PDF", enabled: true },
{ id: "2", part: "1A", name: "Combine Files", detail: "Merge PDFs, spreadsheets, emails and images into one packet", enabled: true },
{ id: "3", part: "1A", name: "Organize Pages", detail: "Insert, delete, rotate, split, extract, crop and reorder pages", enabled: true },
{ id: "4", part: "1A", name: "Edit PDF", detail: "Edit text blocks, fonts, images, links, headers/footers and watermarks", enabled: true },
{ id: "5", part: "1A", name: "Export PDF", detail: "Convert PDF to Word, Excel, PowerPoint, RTF, HTML or image", enabled: true },
{ id: "6", part: "1A", name: "Prepare Form", detail: "Auto-detect static fields into fillable form with rules", enabled: true },
{ id: "7", part: "1A", name: "Measure Tool", detail: "Measure linear distances, perimeters and areas on CAD/pattern PDFs", enabled: true },
{ id: "8", part: "1A", name: "Bates Numbering", detail: "Apply sequential tracking numbers across multi-document packets", enabled: true },
{ id: "9", part: "1A", name: "Rich Media & JavaScript", detail: "Support interactive media, 3D views and PDF validation scripts", enabled: false },

{ id: "10", part: "1B", name: "Preflight Check", detail: "Run automated PDF syntax, font embedding and print-readiness audit", enabled: true },
{ id: "11", part: "1B", name: "Color Conversion", detail: "Convert RGB, Pantone and ICC profiles for press or digital print", enabled: true },
{ id: "12", part: "1B", name: "Ink Preview", detail: "Inspect total area coverage and ink density before press output", enabled: true },
{ id: "13", part: "1B", name: "Separation Preview", detail: "Preview individual CMYK and spot color plates for print", enabled: true },
{ id: "14", part: "1B", name: "Overprint Preview", detail: "Simulate knockouts versus overprints on trims, labels and artwork", enabled: true },
{ id: "15", part: "1B", name: "Page Boxes (Crop/Bleed/Trim)", detail: "Verify MediaBox, BleedBox, TrimBox and ArtBox boundaries", enabled: true },
{ id: "16", part: "1B", name: "Flattener Preview", detail: "Preview transparency flattening to prevent hairline artifacts", enabled: true },
{ id: "17", part: "1B", name: "PDF/X-4a Compliance", detail: "Validate commercial print standard with live transparency", enabled: false },
{ id: "18", part: "1B", name: "PDF/A Archival Check", detail: "Verify long-term compliance and audit archiving readiness", enabled: false },
{ id: "19", part: "1B", name: "Spot Color Mapping", detail: "Map garment Pantone swatches to print separations", enabled: true },
{ id: "20", part: "1B", name: "Bleed Margin Guard", detail: "Enforce minimum bleed allowance around cut and trim edges", enabled: true },
{ id: "21", part: "1B", name: "Resolution DPI Check", detail: "Flag low-resolution raster art or swatches below target DPI", enabled: true },
{ id: "22", part: "1B", name: "TrimBox Alignment", detail: "Confirm finished spec or label trim dimensions match CAD dieline", enabled: true },

{ id: "23", part: "1C", name: "Redact Spec Data", detail: "Permanently remove sensitive costing, BOM margin or vendor rates", enabled: true },
{ id: "24", part: "1C", name: "Password & Permission Lock", detail: "Restrict editing, copying or printing on draft tech packs", enabled: true },
{ id: "25", part: "1C", name: "Certificate Encryption", detail: "Protect packets for approved buyer or factory certificate recipients", enabled: false },
{ id: "26", part: "1C", name: "Digital Signature & Timestamp", detail: "Apply verifiable cryptographic sign-off on approved specs", enabled: true },
{ id: "27", part: "1C", name: "Sanitize Document Metadata", detail: "Remove hidden revision notes, author tags and internal comments", enabled: true },

{ id: "28", part: "1D", name: "Comment & Markup Pins", detail: "Pin measurement, stitch, trim and fit notes directly to spec pages", enabled: true },
{ id: "29", part: "1D", name: "Shared Review Thread", detail: "Consolidate design, merchandising and QA feedback in one log", enabled: true },
{ id: "30", part: "1D", name: "Compare PDF Revisions", detail: "Highlight text, dimension and layout changes across versions", enabled: true },
{ id: "31", part: "1D", name: "Approval Stamp & Status", detail: "Stamp APPROVED, REVISE, HOLD or REJECTED with reviewer ID", enabled: true },
{ id: "32", part: "1D", name: "Audit Trail & Change Log", detail: "Track who edited, commented or signed off each revision", enabled: true },

{ id: "33", part: "2", name: "Auto Capture & Edge Detect", detail: "Capture lab-dips, swatch cards and measurement sheets with auto-crop", enabled: true },
{ id: "34", part: "2", name: "Perspective & Dewarp Fix", detail: "Flatten angled photos of folded garments or spec sheets", enabled: true },
{ id: "35", part: "2", name: "Batch Page Scanning", detail: "Scan multi-page vendor mill sheets and inspection logs in sequence", enabled: true },
{ id: "36", part: "2", name: "Scan Cleanup & Contrast", detail: "Improve legibility on faint tickets, challans and pencil notes", enabled: true },
{ id: "37", part: "2", name: "Shadow & Glare Removal", detail: "Clean uneven lighting over glossy hangtags, trims and polybags", enabled: true },
{ id: "38", part: "2", name: "OCR Text Recognition", detail: "Convert scanned fabric cards, challans and tables into searchable text", enabled: true },
{ id: "39", part: "2", name: "Searchable Spec PDF", detail: "Embed searchable OCR text layer inside scanned garment spec PDFs", enabled: true },
{ id: "40", part: "2", name: "Table & Measurement OCR", detail: "Extract measurement rows, GSM figures and counts from scanned sheets", enabled: true },
{ id: "41", part: "2", name: "Handwriting Note Capture", detail: "Capture fit-session notes and floor corrections alongside print text", enabled: true },
{ id: "42", part: "2", name: "Barcode & QR Tag Read", detail: "Read carton labels, lot tags and roll barcodes during intake", enabled: true },
{ id: "43", part: "2", name: "Swatch Card Color Capture", detail: "Pair scanned fabric or trim photos with lab-dip and shade notes", enabled: true },
{ id: "44", part: "2", name: "Auto-File Naming on Scan", detail: "Name scanned files consistently by style code, lot and scan date", enabled: true },
{ id: "45", part: "2", name: "Workspace Scan Sync", detail: "Route scanned captures into style export folders", enabled: true },
{ id: "64", part: "2", name: "OCR Confidence & QA Queue", detail: "Flag low-confidence OCR fields for human verification before lock", enabled: true },

{ id: "46", part: "3", name: "Send for Signature", detail: "Route tech packs, purchase orders and approvals to signers/vendors", enabled: true },
{ id: "47", part: "3", name: "Signer Role Routing", detail: "Assign sequential or parallel roles for merchandising, QC and vendor", enabled: true },
{ id: "48", part: "3", name: "Signature & Initial Tags", detail: "Place signature, initial, date and title fields on approval pages", enabled: true },
{ id: "49", part: "3", name: "Approver vs. Signer Mode", detail: "Support pure approval sign-off without signature blocks when needed", enabled: true },
{ id: "50", part: "3", name: "Signer Authentication", detail: "Verify signers via email, OTP, password or SSO identity", enabled: true },
{ id: "51", part: "3", name: "Automated Reminders & Expiry", detail: "Send scheduled reminders and set sign-off deadlines on urgent lots", enabled: true },
{ id: "52", part: "3", name: "Decline / Delegate Controls", detail: "Allow signers to delegate or decline with mandatory reason notes", enabled: true },
{ id: "53", part: "3", name: "Real-Time Agreement Status", detail: "Track viewed, signed, waiting or declined status per recipient", enabled: true },
{ id: "54", part: "3", name: "Signed Certificate & Audit Report", detail: "Generate signing certificate with IP address and timestamps", enabled: true },
{ id: "55", part: "3", name: "Reusable Spec Templates", detail: "Save standard tech-pack, lab-dip and trim sign-off templates", enabled: true },
{ id: "56", part: "3", name: "Bulk / Mega Sign Dispatch", detail: "Send standardized sign-off packets across multiple styles or vendors", enabled: false },
{ id: "57", part: "3", name: "Web Forms & Intake Links", detail: "Publish shareable intake links for vendor declarations and requests", enabled: false },
{ id: "58", part: "3", name: "Field Validation & Prefill", detail: "Pre-populate style values and validate required inputs before signing", enabled: true },
{ id: "59", part: "3", name: "Embedded Sign Experience", detail: "Embed sign-off inside Fashion 360 workflows without extra friction", enabled: true },
{ id: "60", part: "3", name: "Webhook & Event Triggers", detail: "Notify workflow automations when a spec is viewed or signed", enabled: true },
{ id: "61", part: "3", name: "Executed PDF Archival", detail: "Save completed signed PDFs and audit logs into style export folders", enabled: true },
{ id: "62", part: "3", name: "Compliance & Legal Seal", detail: "Preserve e-signature compliance evidence across audits", enabled: true },
{ id: "66", part: "3", name: "Multi-Party Sign-Off Lock", detail: "Lock revision automatically once all required signers complete", enabled: true },

{ id: "65", part: "4", name: "Downstream Pipeline Handoff", detail: "Push verified spec packets to sampling, costing or workflow tools", enabled: true },
{ id: "67", part: "4", name: "Production Release Gate", detail: "Final verification check before style advances to bulk execution", enabled: true },
]);

const toggleTool = (id: string) => {
setTools((prev) =>
  prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
);
};

const part1ATools = tools.filter((t) => t.part === "1A");
const part1BTools = tools.filter((t) => t.part === "1B");
const part1CTools = tools.filter((t) => t.part === "1C");
const part1DTools = tools.filter((t) => t.part === "1D");
const part2Tools = tools.filter((t) => t.part === "2");
const part3Tools = tools.filter((t) => t.part === "3");
const part4Tools = tools.filter((t) => t.part === "4");

const handleSaveSpec = async () => {
const activeCount = tools.filter((t) => t.enabled).length;
const payload = {
  studio: "AlgoSpec",
  section: "Complete Spec, Preflight, Scan/OCR & Sign-Off Suite",
  preset: activePreset,
  styleCode,
  styleName,
  buyerBrand,
  fabricSpec,
  fabricGsm,
  shrinkage,
  targetFobInr,
  vectorShapeCount: shapes.length,
  activeToolCount: `${activeCount}/${tools.length}`,
  config: {
    selectedToolId,
    batesPrefix,
    measureRefMm,
    formFieldCount,
    bleedMm,
    minDpi,
    targetColorSpace,
    redactPattern,
    signerRole,
    compareBaseline,
    scanCaptureMode,
    ocrLanguage,
    ocrConfidenceMin,
    signRoutingOrder,
    signReminderDays,
    signAuthMethod,
    handoffTarget,
    releaseGatePolicy,
  },
  tools,
  savedAt: new Date().toISOString(),
};

await saveToFDrive(
  `${styleCode}_AlgoSpec_Suite.json`,
  JSON.stringify(payload, null, 2),
  styleCode,
  onStatus
);
};

const activeToolObj = tools.find((t) => t.id === selectedToolId) || tools[0];

const renderToolGrid = (items: ToolSpecItem[]) => (
<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
  {items.map((t) => {
    const isSelected = t.id === selectedToolId;
    return (
      <div
        key={t.id}
        onClick={() => setSelectedToolId(t.id)}
        style={{
          backgroundColor: isSelected ? "#1e293b" : "#0f172a",
          borderColor: isSelected ? "#fbbf24" : "#334155",
        }}
        className="p-3 rounded-lg border cursor-pointer transition text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <span style={{ color: "#ffffff" }} className="font-bold text-xs">
            {t.name}
          </span>
          <input
            type="checkbox"
            checked={t.enabled}
            onChange={(e) => {
              e.stopPropagation();
              toggleTool(t.id);
            }}
            aria-label={`Toggle ${t.name}`}
            className="accent-emerald-500"
          />
        </div>
        <p style={{ color: "#e2e8f0" }} className="text-xs leading-relaxed mt-1">
          {t.detail}
        </p>
      </div>
    );
  })}
</div>
);

return (
<div
  style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
  className="rounded-xl border border-slate-300 p-4 space-y-4 text-xs"
>
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
    <div>
      <h3 style={{ color: "#0f172a" }} className="text-sm font-bold">
        AlgoSpec — Spec, Preflight, Scan/OCR &amp; Sign-Off Suite
      </h3>
      <p style={{ color: "#334155" }} className="text-xs">
        {styleCode} &bull; {styleName} &bull; {buyerBrand} &bull; {tools.filter((t) => t.enabled).length}/{tools.length} Active &bull; Export Dir: {activePreset.exportBasePath}
      </p>
    </div>

    <div className="flex items-center gap-2">
      <select
        aria-label="Workflow Preset"
        value={presetKey}
        onChange={(e) => setPresetKey(e.target.value)}
        style={{ backgroundColor: "#0f172a", color: "#ffffff" }}
        className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs"
      >
        {Object.values(TENANT_PRESETS).map((preset) => (
          <option key={preset.id} value={preset.id}>
            {preset.organizationName}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={handleSaveSpec}
        style={{ backgroundColor: "#059669", color: "#ffffff" }}
        className="px-3.5 py-1.5 rounded-lg font-bold text-xs"
      >
        {UI_LABELS.save}
      </button>
    </div>
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Document Creation, Editing, Forms &amp; Conversion
    </div>
    {renderToolGrid(part1ATools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Preflight, Print Production &amp; Standards Compliance
    </div>
    {renderToolGrid(part1BTools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Security, Redaction, Encryption &amp; Signatures
    </div>
    {renderToolGrid(part1CTools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Review, Comments, Comparison &amp; Audit Trail
    </div>
    {renderToolGrid(part1DTools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Scan Capture, OCR &amp; Verification Queue
    </div>
    {renderToolGrid(part2Tools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      E-Signature, Approvals &amp; Sign-Off Lock
    </div>
    {renderToolGrid(part3Tools)}
  </div>

  <div className="space-y-2">
    <div style={{ color: "#0f172a" }} className="text-xs font-bold uppercase tracking-wide">
      Handoff &amp; Final Release Gate
    </div>
    {renderToolGrid(part4Tools)}
  </div>
    </div>
  );
}





