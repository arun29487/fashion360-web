"use client";

import React, { useEffect, useRef, useState } from "react";
import AlgoLineStudio from "./AlgoLineStudio";
import AlgoReelStudio from "./AlgoReelStudio";
import AlgoDrapeStudio from "./AlgoDrapeStudio";
import AlgoSwatchStudio from "./AlgoSwatchStudio";
import AlgoVellumStudio from "./AlgoVellumStudio";
import AlgoSketchHelpModal, {
  HelpModalTab,
} from "./algosketch/AlgoSketchHelpModal";
import SilhouetteStudioShell, {
  ShellMenuCommand,
} from "./algosketch/SilhouetteStudioShell";
import { SketchToolId } from "./algosketch/sketchTypes";
import {
  STUDIO_MODULES,
  STUDIO_STORAGE_KEY,
  StudioId,
  VectorShape,
  saveToFDrive,
} from "./studioTypes";

const READY_STUDIOS = new Set<StudioId>([
  "AlgoKora",
  "AlgoTinta",
  "AlgoFolio",
  "AlgoSutra",
  "AlgoKino",
  "AlgoVellum",
]);

const MODULE_LABELS: Record<string, string> = {
  AlgoKora: "AlgoSketch",
  AlgoTinta: "AlgoSwatch",
  AlgoFolio: "AlgoLine",
  AlgoSutra: "AlgoDrape",
  AlgoKino: "AlgoReel",
  AlgoVellum: "AlgoSpec",
  ToffeeAI: "Toffee AI",
  AlgoNexus: "AlgoNexus",
};

type TopMenuKey =
  | "file"
  | "edit"
  | "object"
  | "type"
  | "select"
  | "view"
  | "help";

export default function AlgoCreativeStudio({
  isLightTheme = false,
}: {
  isLightTheme?: boolean;
}) {
  const [activeApp, setActiveApp] = useState<StudioId | null>("AlgoKora");
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string>("");
  const [styleCode, setStyleCode] = useState<string>("AW-SS27-PL01");
  const [styleName, setStyleName] = useState<string>(
    "240 GSM Supima Drop-Shoulder Tee"
  );
  const [buyerBrand, setBuyerBrand] = useState<string>(
    "Roadster / House Capsule"
  );
  const [targetFobInr, setTargetFobInr] = useState<number>(245);
  const [fabricSpec, setFabricSpec] = useState<string>(
    "100% Combed Ring-Spun Cotton Jersey"
  );
  const [fabricGsm, setFabricGsm] = useState<number>(240);
  const [shrinkage, setShrinkage] = useState<string>("3% Length / 3% Width");
  const [shapes, setShapes] = useState<VectorShape[]>([]);
  const [openMenu, setOpenMenu] = useState<TopMenuKey | null>(null);
  const [menuCommand, setMenuCommand] = useState<ShellMenuCommand | null>(null);
  const [helpModalTab, setHelpModalTab] = useState<HelpModalTab | null>(null);

  const menuBarRef = useRef<HTMLDivElement | null>(null);
  const cmdCounterRef = useRef<number>(0);

  const dispatchShellCommand = (
    action: ShellMenuCommand["action"],
    tool?: SketchToolId
  ) => {
    cmdCounterRef.current += 1;
    setActiveApp("AlgoKora");
    setMenuCommand({
      id: cmdCounterRef.current,
      action,
      tool,
    });
  };

  useEffect(() => {
    const h = () => {
      setActiveApp(null);
      setIsMaximized(false);
    };
    window.addEventListener("algowear:back-to-hub", h);
    return () => window.removeEventListener("algowear:back-to-hub", h);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.shapes)) setShapes(parsed.shapes);
        if (parsed.styleCode) setStyleCode(parsed.styleCode);
        if (parsed.styleName) setStyleName(parsed.styleName);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleSaveAndExport = async () => {
    try {
      localStorage.setItem(
        STUDIO_STORAGE_KEY,
        JSON.stringify({ styleCode, styleName, shapes })
      );
    } catch {
      // Ignore storage write errors
    }
    await saveToFDrive(
      `${styleCode}_AutoSave.json`,
      JSON.stringify(
        {
          styleCode,
          styleName,
          buyerBrand,
          targetFobInr,
          fabricSpec,
          fabricGsm,
          shrinkage,
          shapes,
          activeStudio: activeApp,
          savedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      styleCode,
      setStatusBanner
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "F1") {
        e.preventDefault();
        setOpenMenu(null);
        setHelpModalTab("GUIDE");
        return;
      }

      if (e.key === "Escape") {
        setOpenMenu(null);
        if (helpModalTab) {
          setHelpModalTab(null);
          return;
        }
        if (isMaximized) {
          setIsMaximized(false);
        }
        return;
      }

      if (typeof e.key !== "string" || !e.key) return;

      const keyLower = e.key.toLowerCase();

      if (!isTyping && e.altKey && !e.ctrlKey && !e.metaKey) {
        if (keyLower === "n") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("OPEN_NEW_DOC");
          return;
        }
        if (keyLower === "s") {
          e.preventDefault();
          setOpenMenu(null);
          void handleSaveAndExport();
          return;
        }
        if (keyLower === "b") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("EXPORT_BOM");
          return;
        }
        if (keyLower === "z") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("UNDO");
          return;
        }
        if (keyLower === "y") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("REDO");
          return;
        }
        if (keyLower === "m") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("TOGGLE_MIRROR");
          return;
        }
        if (e.key === "0") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand("ZOOM_100");
          return;
        }
        if (e.key === "Backspace" || e.key === "Delete") {
          e.preventDefault();
          setOpenMenu(null);
          dispatchShellCommand(
            e.shiftKey ? "CLEAR_BOARD" : "DELETE_SELECTED"
          );
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (!openMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuBarRef.current &&
        !menuBarRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openMenu]);

  const runAction = (fn?: () => void) => {
    setOpenMenu(null);
    fn?.();
  };

  const runShellTool = (tool: SketchToolId) => {
    setOpenMenu(null);
    dispatchShellCommand("SET_TOOL", tool);
  };

  const runShellAction = (action: ShellMenuCommand["action"]) => {
    setOpenMenu(null);
    dispatchShellCommand(action);
  };

  const currentModule = STUDIO_MODULES.find((m) => m.id === activeApp);

  const switcherBarClass = isLightTheme
    ? "h-9 bg-[#f3efe6] border-b border-[#dcd5c7] text-[#1d211e]"
    : "h-9 bg-[#181a1f] border-b border-[#2c3038] text-[#e6e8ec]";

  const menuBtnIdle = isLightTheme
    ? "text-[#2c2823] hover:bg-[#e5decb]"
    : "text-slate-200 hover:bg-slate-800";

  const menuBtnActive = isLightTheme
    ? "bg-[#2f4538] text-white font-semibold"
    : "bg-slate-800 text-amber-300 font-semibold";

  const menuSurface = isLightTheme
    ? "border-[#cfc6b6] bg-white text-[#1d211e]"
    : "border-slate-700 bg-slate-900 text-slate-100";

  const menuItemClass = isLightTheme
    ? "hover:bg-[#eae3d5] text-[#1d211e]"
    : "hover:bg-slate-800 text-slate-200";

  const dividerClass = isLightTheme
    ? "my-1 border-t border-[#e5decb]"
    : "my-1 border-t border-slate-800";

  const secondaryBtnClass = isLightTheme
    ? "px-2.5 py-0.5 rounded bg-white hover:bg-[#e9e2d4] border border-[#cfc6b6] text-[11px] text-[#1d211e]"
    : "px-2.5 py-0.5 rounded bg-[#262a33] hover:bg-[#313642] text-[11px] text-[#e6e8ec]";

  const saveBtnClass = isLightTheme
    ? "px-2.5 py-0.5 rounded bg-white hover:bg-[#e9e2d4] border border-[#cfc6b6] text-[11px] text-[#1f3b2c] font-semibold"
    : "px-2.5 py-0.5 rounded bg-[#262a33] hover:bg-[#313642] text-[11px] text-emerald-400 font-semibold";

  const bodySurfaceClass = isLightTheme
    ? "bg-[#faf8f5] text-[#1d211e]"
    : "bg-[#242830] text-[#e6e8ec]";

  const cardClass = isLightTheme
    ? "text-left p-4 rounded-lg border border-[#d6cfc0] bg-white hover:border-[#2f4538] transition flex flex-col justify-between gap-2 shadow-2xs"
    : "text-left p-4 rounded-lg border border-[#323742] bg-[#1b1e24] hover:border-amber-500/70 transition flex flex-col justify-between gap-2";

  const cardTitleClass = isLightTheme
    ? "text-xs font-bold text-[#2f4538]"
    : "text-xs font-bold text-amber-400";

  const cardSubtitleClass = isLightTheme
    ? "font-semibold text-xs text-[#1d211e]"
    : "font-semibold text-xs text-white";

  const cardBadgeClass = isLightTheme
    ? "self-start text-[10px] px-2 py-0.5 rounded bg-[#f3efe6] text-[#4a4339] border border-[#dcd5c7] font-medium"
    : "self-start text-[10px] px-2 py-0.5 rounded bg-[#262b34] text-[#c8cdd6] font-medium";

  const renderMenuTrigger = (key: TopMenuKey, label: string) => {
    const isOpen = openMenu === key;
    return (
      <button
        type="button"
        onClick={() => setOpenMenu((prev) => (prev === key ? null : key))}
        onMouseEnter={() => {
          if (openMenu && openMenu !== key) {
            setOpenMenu(key);
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`rounded px-2 py-0.5 text-[11px] whitespace-nowrap transition ${
          isOpen ? menuBtnActive : menuBtnIdle
        }`}
      >
        {label}
      </button>
    );
  };

  const studioSwitcherBar = (
    <div
      className={`${switcherBarClass} px-2.5 flex items-center justify-between gap-2 text-xs shrink-0`}
    >
      <div ref={menuBarRef} className="relative flex items-center gap-0.5">
        <span
          className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded border border-amber-500/40 bg-amber-500/20 text-[10px] font-bold text-amber-500"
          title="AlgoSketch Vector CAD"
        >
          Ai
        </span>

        <div className="relative">
          {renderMenuTrigger("file", "File")}
          {openMenu === "file" && (
            <div
              role="menu"
              aria-label="File Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[195px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("OPEN_NEW_DOC")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>New Doc</span>
                <span className="font-mono text-[9px] opacity-60">Alt+N</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  runAction(() => {
                    setActiveApp("AlgoVellum");
                    setStatusBanner(`Opened BOM & Spec for ${styleCode}`);
                  })
                }
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Open BOM / Spec</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(() => void handleSaveAndExport())}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Save &amp; Export</span>
                <span className="font-mono text-[9px] opacity-60">Alt+S</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("EXPORT_BOM")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Export BOM</span>
                <span className="font-mono text-[9px] opacity-60">Alt+B</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("edit", "Edit")}
          {openMenu === "edit" && (
            <div
              role="menu"
              aria-label="Edit Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[195px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("UNDO")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Undo</span>
                <span className="font-mono text-[9px] opacity-60">Alt+Z</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("REDO")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Redo</span>
                <span className="font-mono text-[9px] opacity-60">Alt+Y</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("DELETE_SELECTED")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Delete Selected</span>
                <span className="font-mono text-[9px] opacity-60">Alt+Del</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("CLEAR_BOARD")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Clear Board</span>
                <span className="font-mono text-[9px] opacity-60">
                  Alt+Shift+Del
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("object", "Object")}
          {openMenu === "object" && (
            <div
              role="menu"
              aria-label="Object Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[190px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("rotate")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Rotate</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("scale")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Scale</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("reflect_copy")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Reflect Copy</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("seam_allowance")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Seam Allowance</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("grainline")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Grainline</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("notch")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Notch</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("type", "Type")}
          {openMenu === "type" && (
            <div
              role="menu"
              aria-label="Type Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[185px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("type")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Callout Text</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("dimension_pom")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>POM Dimension</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("grade_rule_point")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Grade Rule Point</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("select", "Select")}
          {openMenu === "select" && (
            <div
              role="menu"
              aria-label="Select Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[180px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("select")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Select</span>
                <span className="font-mono text-[9px] opacity-60">V</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("direct_select")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Direct Select</span>
                <span className="font-mono text-[9px] opacity-60">A</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("group_select")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Group Select</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("lasso_select")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Lasso</span>
                <span className="font-mono text-[9px] opacity-60">Q</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellTool("magic_wand_select")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Magic Wand</span>
                <span className="font-mono text-[9px] opacity-60">Y</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("view", "View")}
          {openMenu === "view" && (
            <div
              role="menu"
              aria-label="View Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[185px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("TOGGLE_SNAP")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Snap</span>
                <span className="font-mono text-[9px] opacity-75">Toggle</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("TOGGLE_MIRROR")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Mirror</span>
                <span className="font-mono text-[9px] opacity-60">Alt+M</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("TOGGLE_GRID")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Grid</span>
                <span className="font-mono text-[9px] opacity-75">Toggle</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("TOGGLE_RULERS")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Rulers</span>
                <span className="font-mono text-[9px] opacity-75">Toggle</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("TOGGLE_TILES")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Tiles</span>
                <span className="font-mono text-[9px] opacity-75">Toggle</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runShellAction("ZOOM_100")}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Zoom 100%</span>
                <span className="font-mono text-[9px] opacity-60">Alt+0</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {renderMenuTrigger("help", "Help")}
          {openMenu === "help" && (
            <div
              role="menu"
              aria-label="Help Menu"
              className={`absolute left-0 top-full z-40 mt-1 min-w-[235px] rounded border py-1 shadow-xl ${menuSurface}`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(() => setHelpModalTab("GUIDE"))}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>AlgoSketch Workspace Guide</span>
                <span className="font-mono text-[9px] opacity-60">F1</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(() => setHelpModalTab("WORKFLOWS"))}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Step-by-Step Workflows</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(() => setHelpModalTab("SHORTCUTS"))}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>Shortcuts &amp; Hover Zones</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(() => setHelpModalTab("TOFFEE_AI"))}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left font-semibold text-amber-500 transition ${menuItemClass}`}
              >
                <span>Ask Toffee AI Co-Pilot</span>
              </button>
              <div className={dividerClass} />
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  runAction(() =>
                    setStatusBanner(
                      "AlgoSketch Vector CAD • Algowear Tex Fashion 360 (296 Parametric Silhouettes)"
                    )
                  )
                }
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition ${menuItemClass}`}
              >
                <span>About AlgoSketch</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {activeApp && (
          <button
            type="button"
            onClick={() => setActiveApp(null)}
            className={secondaryBtnClass}
          >
            Studio Hub
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleSaveAndExport()}
          className={saveBtnClass}
        >
          Save F:\
        </button>
        <button
          type="button"
          onClick={() => setIsMaximized((v) => !v)}
          className="px-2.5 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold"
        >
          {isMaximized ? "Exit Full Screen" : "Full Screen"}
        </button>
      </div>
    </div>
  );

  const activeStudioContent = (
    <>
      {statusBanner && (
        <div
          className={`px-3 py-0.5 border-b text-[11px] font-semibold shrink-0 flex items-center justify-between ${
            isLightTheme
              ? "bg-amber-100 border-amber-300 text-amber-950"
              : "bg-amber-950/70 border-amber-700/60 text-amber-200"
          }`}
        >
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner("")}
            aria-label="Dismiss status message"
            className="ml-2 text-[10px] opacity-75 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {!activeApp && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {STUDIO_MODULES.map((m) => {
              const isReady = READY_STUDIOS.has(m.id);
              const label = MODULE_LABELS[m.id] ?? m.title;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveApp(m.id)}
                  className={cardClass}
                >
                  <div className={cardTitleClass}>{label}</div>
                  <span className={cardSubtitleClass}>{m.title}</span>
                  <span className={cardBadgeClass}>
                    {isReady ? m.badge : `${m.badge} • Open Module`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeApp === "AlgoKora" && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <SilhouetteStudioShell
            isLightTheme={isLightTheme}
            menuCommand={menuCommand}
            onMenuCommandHandled={setStatusBanner}
          />
        </div>
      )}

      {activeApp === "AlgoTinta" && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <AlgoSwatchStudio
            styleCode={styleCode}
            styleName={styleName}
            onStatus={setStatusBanner}
          />
        </div>
      )}

      {activeApp === "AlgoFolio" && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <AlgoLineStudio
            styleCode={styleCode}
            setStyleCode={setStyleCode}
            styleName={styleName}
            setStyleName={setStyleName}
            buyerBrand={buyerBrand}
            setBuyerBrand={setBuyerBrand}
            targetFobInr={targetFobInr}
            setTargetFobInr={setTargetFobInr}
            fabricSpec={fabricSpec}
            fabricGsm={fabricGsm}
            shapes={shapes}
            onStatus={setStatusBanner}
          />
        </div>
      )}

      {activeApp === "AlgoSutra" && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <AlgoDrapeStudio
            styleCode={styleCode}
            styleName={styleName}
            fabricSpec={fabricSpec}
            setFabricSpec={setFabricSpec}
            fabricGsm={fabricGsm}
            setFabricGsm={setFabricGsm}
            shrinkage={shrinkage}
            setShrinkage={setShrinkage}
            targetFobInr={targetFobInr}
            shapes={shapes}
            onStatus={setStatusBanner}
          />
        </div>
      )}

      {activeApp === "AlgoKino" && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <AlgoReelStudio
            styleCode={styleCode}
            styleName={styleName}
            buyerBrand={buyerBrand}
            fabricGsm={fabricGsm}
            targetFobInr={targetFobInr}
            onStatus={setStatusBanner}
          />
        </div>
      )}

      {activeApp === "AlgoVellum" && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-3 ${bodySurfaceClass}`}>
          <AlgoVellumStudio
            styleCode={styleCode}
            styleName={styleName}
            buyerBrand={buyerBrand}
            fabricSpec={fabricSpec}
            fabricGsm={fabricGsm}
            shrinkage={shrinkage}
            targetFobInr={targetFobInr}
            shapes={shapes}
            onStatus={setStatusBanner}
          />
        </div>
      )}

      {activeApp && !READY_STUDIOS.has(activeApp) && (
        <div className={`flex-1 min-h-0 overflow-y-auto p-4 ${bodySurfaceClass}`}>
          <div
            className={`max-w-xl p-4 rounded-lg border text-xs space-y-2 ${
              isLightTheme
                ? "bg-white border-[#d6cfc0] text-[#1d211e]"
                : "bg-[#1b1e24] border-[#2f3440] text-white"
            }`}
          >
            <div className="text-sm font-semibold">
              {currentModule?.title ?? MODULE_LABELS[activeApp] ?? activeApp}
            </div>
            <p className={isLightTheme ? "text-[#5d554b]" : "text-[#a5aebd]"}>
              {activeApp} module workspace is active for {styleCode}.
            </p>
          </div>
        </div>
      )}
    </>
  );

  const helpModalNode = helpModalTab ? (
    <AlgoSketchHelpModal
      initialTab={helpModalTab}
      styleCode={styleCode}
      styleName={styleName}
      fabricSpec={fabricSpec}
      fabricGsm={fabricGsm}
      buyerBrand={buyerBrand}
      isLightTheme={isLightTheme}
      onClose={() => setHelpModalTab(null)}
    />
  ) : null;

  if (isMaximized) {
    return (
      <div
        className={`fixed inset-0 z-50 h-dvh w-screen overflow-hidden flex flex-col select-none ${
          isLightTheme
            ? "bg-[#faf8f5] text-[#1d211e]"
            : "bg-[#1e2126] text-[#e6e8ec]"
        }`}
      >
        {studioSwitcherBar}
        {activeStudioContent}
        {helpModalNode}
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border overflow-hidden flex flex-col h-[calc(100dvh-130px)] min-h-[580px] ${
        isLightTheme
          ? "bg-[#faf8f5] text-[#1d211e] border-[#dcd5c7]"
          : "bg-[#1e2126] text-[#e6e8ec] border-[#2c3038]"
      }`}
    >
      {studioSwitcherBar}
      {activeStudioContent}
      {helpModalNode}
    </div>
  );
}