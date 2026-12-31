export type PortalMode = "BRAND_ORG" | "FACTORY_ORG";
export type ThemeKey =
  | "ivory_linen"
  | "sandstone"
  | "obsidian_emerald"
  | "midnight_slate";

export interface DualTheme {
  key: ThemeKey;
  label: string;
  bg: string;
  panel: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  css: string;
}

export const DUAL_THEMES: Record<ThemeKey, DualTheme> = {
  ivory_linen: {
    key: "ivory_linen",
    label: "Ivory Linen (Light)",
    bg: "bg-[#f7f5f0]",
    panel: "bg-[#ffffff]",
    border: "border-[#ded8cc]",
    text: "text-[#1d211e]",
    muted: "text-[#5b635d]",
    accent: "bg-[#2f4538] text-[#f7f5f0]",
    css: '.f360-shell main [class*="bg-slate-9"], .f360-shell main [class*="bg-gray-9"], .f360-shell main [class*="bg-zinc-9"] { background-color: #ffffff !important; border-color: #ded8cc !important; color: #1d211e !important; } .f360-shell main [class*="text-slate-3"], .f360-shell main [class*="text-slate-4"], .f360-shell main [class*="text-gray-4"] { color: #3d443f !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #f7f5f0 !important; color: #1d211e !important; border-color: #cfc8ba !important; }',
  },
  sandstone: {
    key: "sandstone",
    label: "Sandstone (Light)",
    bg: "bg-[#f4efe6]",
    panel: "bg-[#fcfaf5]",
    border: "border-[#dcd2c2]",
    text: "text-[#241e18]",
    muted: "text-[#6b5e51]",
    accent: "bg-[#6e4f32] text-[#fcfaf5]",
    css: '.f360-shell main [class*="bg-slate-9"], .f360-shell main [class*="bg-gray-9"], .f360-shell main [class*="bg-zinc-9"] { background-color: #fcfaf5 !important; border-color: #dcd2c2 !important; color: #241e18 !important; } .f360-shell main [class*="text-slate-3"], .f360-shell main [class*="text-slate-4"], .f360-shell main [class*="text-gray-4"] { color: #4a4036 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #f4efe6 !important; color: #241e18 !important; border-color: #cbbba6 !important; }',
  },
  obsidian_emerald: {
    key: "obsidian_emerald",
    label: "Obsidian Emerald (Dark)",
    bg: "bg-[#0e1412]",
    panel: "bg-[#151e1a]",
    border: "border-[#25362f]",
    text: "text-[#ebe9e2]",
    muted: "text-[#97a59e]",
    accent: "bg-[#2f5e4b] text-[#ebe9e2]",
    css: '.f360-shell main [class*="bg-slate-9"], .f360-shell main [class*="bg-gray-9"], .f360-shell main [class*="bg-zinc-9"] { background-color: #151e1a !important; border-color: #25362f !important; color: #ebe9e2 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #0e1412 !important; color: #ebe9e2 !important; border-color: #2d4239 !important; }',
  },
  midnight_slate: {
    key: "midnight_slate",
    label: "Midnight Slate (Dark)",
    bg: "bg-[#0e131b]",
    panel: "bg-[#151d29]",
    border: "border-[#263449]",
    text: "text-[#e8ecf2]",
    muted: "text-[#96a4b8]",
    accent: "bg-[#385275] text-[#e8ecf2]",
    css: '.f360-shell main [class*="bg-slate-9"], .f360-shell main [class*="bg-gray-9"], .f360-shell main [class*="bg-zinc-9"] { background-color: #151d29 !important; border-color: #263449 !important; color: #e8ecf2 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #0e131b !important; color: #e8ecf2 !important; border-color: #2f4059 !important; }',
  },
};