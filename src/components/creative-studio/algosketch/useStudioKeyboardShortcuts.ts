import { useEffect, useRef } from "react";
import { ArrangeDirection } from "./groupLayerOps";
import { FlipAxis } from "./apparelCadMarks";
import { SketchToolId } from "./sketchTypes";
import { PathOperationKind } from "./vectorPathOps";

export interface StudioKeyboardShortcutDeps {
  activeTool: SketchToolId;
  setActiveTool: (tool: SketchToolId) => void;
  selectedIds: string[];
  updateSelection: (nextIds: string[]) => void;
  isolatedId: string | null;
  setIsolatedId: (id: string | null) => void;
  homeModalMode: "HOME" | "NEW_DOC" | null;
  setHomeModalMode: (mode: "HOME" | "NEW_DOC" | null) => void;
  setContextMenu: (val: null) => void;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  setLeftCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setRightCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  showRulers: boolean;
  setShowRulers: React.Dispatch<React.SetStateAction<boolean>>;
  showGrid: boolean;
  setShowGrid: React.Dispatch<React.SetStateAction<boolean>>;
  setMirrorEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setZoomPct: React.Dispatch<React.SetStateAction<number>>;
  setLastStampedBlock: (msg: string) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleGroupSelected: () => void;
  handleUngroupSelected: () => void;
  handleDuplicateSelected: () => void;
  handleConvertSelectedTextToOutlines: () => void;
  handlePathOp: (op: PathOperationKind) => void;
  handleFlipSelected: (axis: FlipAxis) => void;
  handleClearArtboard: () => void;
  handleDeleteSelected: () => void;
  handleNudgeSelected: (dx: number, dy: number) => void;
  handleArrangeSelected: (direction: ArrangeDirection) => void;
}

export function useStudioKeyboardShortcuts(
  deps: StudioKeyboardShortcutDeps
): void {
  const spacePanPrevToolRef = useRef<SketchToolId | null>(null);

  useEffect(() => {
    const {
      activeTool,
      setActiveTool,
      selectedIds,
      updateSelection,
      isolatedId,
      setIsolatedId,
      homeModalMode,
      setHomeModalMode,
      setContextMenu,
      leftCollapsed,
      rightCollapsed,
      setLeftCollapsed,
      setRightCollapsed,
      showRulers,
      setShowRulers,
      showGrid,
      setShowGrid,
      setMirrorEnabled,
      setZoomPct,
      setLastStampedBlock,
      handleUndo,
      handleRedo,
      handleGroupSelected,
      handleUngroupSelected,
      handleDuplicateSelected,
      handleConvertSelectedTextToOutlines,
      handlePathOp,
      handleFlipSelected,
      handleClearArtboard,
      handleDeleteSelected,
      handleNudgeSelected,
      handleArrangeSelected,
    } = deps;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        setContextMenu(null);
        if (homeModalMode) {
          setHomeModalMode(null);
          return;
        }
        if (isolatedId) {
          setIsolatedId(null);
        } else if (selectedIds.length > 0) {
          updateSelection([]);
        }
        return;
      }

      if (typeof e.key !== "string" || !e.key) return;

      const keyLower = e.key.toLowerCase();

      if (
        !isTyping &&
        e.key === "Tab" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        const shouldHide = !(leftCollapsed && rightCollapsed);
        setLeftCollapsed(shouldHide);
        setRightCollapsed(shouldHide);
        setLastStampedBlock(
          shouldHide ? "Panels hidden (Tab)" : "Panels restored (Tab)"
        );
        return;
      }

      if (
        !isTyping &&
        e.code === "Space" &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        if (activeTool !== "pan") {
          spacePanPrevToolRef.current = activeTool;
          setActiveTool("pan");
        }
        return;
      }

      if (
        !isTyping &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key === "ArrowUp" ||
          e.key === "ArrowDown" ||
          e.key === "ArrowLeft" ||
          e.key === "ArrowRight")
      ) {
        if (selectedIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const dx =
            e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
          const dy =
            e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
          handleNudgeSelected(dx, dy);
        }
        return;
      }

      if (
        !isTyping &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key === "[" ||
          e.key === "]" ||
          e.code === "BracketLeft" ||
          e.code === "BracketRight")
      ) {
        if (selectedIds.length > 0) {
          e.preventDefault();
          const isRight = e.key === "]" || e.code === "BracketRight";
          if (isRight) {
            handleArrangeSelected(
              e.shiftKey ? "BRING_TO_FRONT" : "BRING_FORWARD"
            );
          } else {
            handleArrangeSelected(
              e.shiftKey ? "SEND_TO_BACK" : "SEND_BACKWARD"
            );
          }
        }
        return;
      }

      if (!isTyping && e.altKey && !e.ctrlKey && !e.metaKey) {
        if (keyLower === "n") {
          e.preventDefault();
          setHomeModalMode("NEW_DOC");
          return;
        }
        if (keyLower === "z") {
          e.preventDefault();
          if (e.shiftKey) handleRedo();
          else handleUndo();
          return;
        }
        if (keyLower === "y") {
          e.preventDefault();
          handleRedo();
          return;
        }
        if (keyLower === "g") {
          e.preventDefault();
          if (e.shiftKey) handleUngroupSelected();
          else handleGroupSelected();
          return;
        }
        if (keyLower === "d") {
          e.preventDefault();
          handleDuplicateSelected();
          return;
        }
        if (keyLower === "m") {
          e.preventDefault();
          setMirrorEnabled((v) => !v);
          return;
        }
        if (keyLower === "r") {
          e.preventDefault();
          setShowRulers((v) => !v);
          setLastStampedBlock(`Rulers ${!showRulers ? "ON" : "OFF"}`);
          return;
        }
        if (e.key === "'" || e.code === "Quote") {
          e.preventDefault();
          setShowGrid((v) => !v);
          setLastStampedBlock(`Grid ${!showGrid ? "ON" : "OFF"}`);
          return;
        }
        if (e.key === "=" || e.key === "+") {
          e.preventDefault();
          setZoomPct((z) => Math.min(6000, z + 10));
          return;
        }
        if (e.key === "-") {
          e.preventDefault();
          setZoomPct((z) => Math.max(10, z - 10));
          return;
        }
        if (e.key === "0") {
          e.preventDefault();
          setZoomPct(100);
          return;
        }
        if (e.shiftKey && keyLower === "o") {
          e.preventDefault();
          handleConvertSelectedTextToOutlines();
          return;
        }
        if (e.shiftKey && keyLower === "j") {
          e.preventDefault();
          handlePathOp("JOIN");
          return;
        }
        if (e.shiftKey && keyLower === "f") {
          e.preventDefault();
          handleFlipSelected("HORIZONTAL");
          return;
        }
        if (e.key === "Backspace" || e.key === "Delete") {
          e.preventDefault();
          if (e.shiftKey) handleClearArtboard();
          else handleDeleteSelected();
          return;
        }
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
        return;
      }

      if (keyLower === "v") setActiveTool("select");
      else if (keyLower === "a") setActiveTool("direct_select");
      else if (keyLower === "y") setActiveTool("magic_wand_select");
      else if (keyLower === "q") setActiveTool("lasso_select");
      else if (keyLower === "p") setActiveTool("pen");
      else if (keyLower === "n") setActiveTool("pencil");
      else if (keyLower === "m") setActiveTool("rect");
      else if (keyLower === "l") setActiveTool("ellipse");
      else if (keyLower === "t") setActiveTool("type");
      else if (keyLower === "c") setActiveTool("scissors");
      else if (keyLower === "h") setActiveTool("pan");
      else if (keyLower === "z") setActiveTool("zoom");
      else if (keyLower === "i") setActiveTool("eyedropper");
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && spacePanPrevToolRef.current) {
        setActiveTool(spacePanPrevToolRef.current);
        spacePanPrevToolRef.current = null;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });
}
