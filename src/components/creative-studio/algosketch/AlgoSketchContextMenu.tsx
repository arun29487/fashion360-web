"use client";

import React, { useEffect, useState } from "react";
import { ContextMenuActionId, ContextMenuItem } from "./contextMenuResolver";

interface AlgoSketchContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onSelectAction: (action: ContextMenuActionId) => void;
  onClose: () => void;
  isLightTheme?: boolean;
}

export default function AlgoSketchContextMenu({
  x,
  y,
  items,
  onSelectAction,
  onClose,
  isLightTheme = false,
}: AlgoSketchContextMenuProps) {
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const [openNestedId, setOpenNestedId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-algosketch-context-menu='true']")) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [onClose]);

  const menuSurface = isLightTheme
    ? "border-[#c7bfb0] bg-[#fcfaf5] text-[#1d211e] shadow-xl"
    : "border-slate-700 bg-slate-900 text-slate-100 shadow-2xl";
  const itemHover = isLightTheme
    ? "hover:bg-[#ece5d8] text-[#1d211e]"
    : "hover:bg-slate-800 text-slate-100";
  const dangerHover = isLightTheme
    ? "hover:bg-rose-100 text-rose-700"
    : "hover:bg-rose-950/70 text-rose-300";
  const dividerClass = isLightTheme
    ? "my-1 border-t border-[#ddd5c6]"
    : "my-1 border-t border-slate-800";

  const clampedLeft = Math.max(8, Math.min(x, window.innerWidth - 240));
  const clampedTop = Math.max(8, Math.min(y, window.innerHeight - 360));

  return (
    <div
      data-algosketch-context-menu="true"
      style={{ left: `${clampedLeft}px`, top: `${clampedTop}px` }}
      onContextMenu={(e) => e.preventDefault()}
      className={`fixed z-50 min-w-[216px] rounded-lg border py-1 text-xs ${menuSurface}`}
    >
      {items.map((item, idx) => {
        if (item.divider) {
          return <div key={`div-${idx}`} className={dividerClass} />;
        }

        const key = item.id ?? `${item.label ?? "item"}-${idx}`;
        const hasSubmenu = Boolean(item.submenu && item.submenu.length > 0);
        const isOpen = openSubmenuId === key;

        return (
          <div
            key={key}
            className="relative"
            onMouseEnter={() => {
              setOpenSubmenuId(hasSubmenu ? key : null);
              setOpenNestedId(null);
            }}
          >
            {item.dividerBefore && <div className={dividerClass} />}
            <button
              type="button"
              disabled={item.disabled}
              onClick={() => {
                if (hasSubmenu) {
                  setOpenSubmenuId((cur) => (cur === key ? null : key));
                  return;
                }
                if (item.action && !item.disabled) {
                  onSelectAction(item.action);
                  onClose();
                }
              }}
              className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                item.danger ? dangerHover : itemHover
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span className="w-3 text-[11px] font-bold">
                  {item.checked ? "✓" : ""}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-[10px] opacity-65">
                {item.shortcut && <span>{item.shortcut}</span>}
                {hasSubmenu && <span>▸</span>}
              </span>
            </button>

            {hasSubmenu && isOpen && (
              <div
                style={{ left: "100%", top: 0 }}
                className={`absolute z-50 ml-0.5 min-w-[212px] rounded-lg border py-1 text-xs ${menuSurface}`}
              >
                {item.submenu!.map((sub, subIdx) => {
                  if (sub.divider) {
                    return (
                      <div
                        key={`sub-div-${key}-${subIdx}`}
                        className={dividerClass}
                      />
                    );
                  }
                  const subKey = sub.id ?? `${sub.label ?? "sub"}-${subIdx}`;
                  const hasChildren = Boolean(
                    sub.submenu && sub.submenu.length > 0
                  );
                  const isNestedOpen = openNestedId === subKey;

                  return (
                    <div
                      key={subKey}
                      className="relative"
                      onMouseEnter={() =>
                        setOpenNestedId(hasChildren ? subKey : null)
                      }
                    >
                      {sub.dividerBefore && <div className={dividerClass} />}
                      <button
                        type="button"
                        disabled={sub.disabled}
                        onClick={() => {
                          if (hasChildren) {
                            setOpenNestedId((cur) =>
                              cur === subKey ? null : subKey
                            );
                            return;
                          }
                          if (sub.action && !sub.disabled) {
                            onSelectAction(sub.action);
                            onClose();
                          }
                        }}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          sub.danger ? dangerHover : itemHover
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span className="w-3 text-[11px] font-bold">
                            {sub.checked ? "✓" : ""}
                          </span>
                          <span className="truncate">{sub.label}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-[10px] opacity-65">
                          {sub.shortcut && <span>{sub.shortcut}</span>}
                          {hasChildren && <span>▸</span>}
                        </span>
                      </button>

                      {hasChildren && isNestedOpen && (
                        <div
                          style={{ left: "100%", top: 0 }}
                          className={`absolute z-50 ml-0.5 min-w-[208px] rounded-lg border py-1 text-xs ${menuSurface}`}
                        >
                          {sub.submenu!.map((leaf, leafIdx) => {
                            if (leaf.divider) {
                              return (
                                <div
                                  key={`leaf-div-${subKey}-${leafIdx}`}
                                  className={dividerClass}
                                />
                              );
                            }
                            const leafKey =
                              leaf.id ?? `${leaf.label ?? "leaf"}-${leafIdx}`;
                            return (
                              <div key={leafKey}>
                                {leaf.dividerBefore && (
                                  <div className={dividerClass} />
                                )}
                                <button
                                  type="button"
                                  disabled={leaf.disabled}
                                  onClick={() => {
                                    if (leaf.action && !leaf.disabled) {
                                      onSelectAction(leaf.action);
                                      onClose();
                                    }
                                  }}
                                  className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                    leaf.danger ? dangerHover : itemHover
                                  }`}
                                >
                                  <span className="flex items-center gap-2 truncate">
                                    <span className="w-3 text-[11px] font-bold">
                                      {leaf.checked ? "✓" : ""}
                                    </span>
                                    <span className="truncate">
                                      {leaf.label}
                                    </span>
                                  </span>
                                  {leaf.shortcut && (
                                    <span className="shrink-0 text-[10px] opacity-65">
                                      {leaf.shortcut}
                                    </span>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
