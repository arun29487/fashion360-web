export type PageTheme = 'warm' | 'dark' | 'ivory' | 'amber';

export interface ClusterImage {
  title: string;
  url: string;
  source: string;
  cluster: string;
}

export interface ThemeStyleTokens {
  page: string;
  card: string;
  subCard: string;
  border: string;
  heading: string;
  body: string;
  muted: string;
  input: string;
  pillInactive: string;
  secondaryBtn: string;
}

export const THEME_STYLES: Record<PageTheme, ThemeStyleTokens> = {
  warm: {
    page: 'bg-[#f6f1e7] text-stone-900',
    card: 'bg-[#fffdf9] text-stone-900 border-stone-300',
    subCard: 'bg-[#f5efe4] text-stone-900 border-stone-300',
    border: 'border-stone-300',
    heading: 'text-stone-900',
    body: 'text-stone-800',
    muted: 'text-stone-600',
    input: 'bg-white text-stone-900 border-stone-300 placeholder-stone-400',
    pillInactive: 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70',
    secondaryBtn: 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800',
  },
  dark: {
    page: 'bg-[#070B19] text-slate-100',
    card: 'bg-[#0D1326] text-slate-100 border-slate-800',
    subCard: 'bg-[#070B19] text-slate-100 border-slate-800',
    border: 'border-slate-800',
    heading: 'text-white',
    body: 'text-slate-200',
    muted: 'text-slate-400',
    input: 'bg-[#070B19] text-white border-slate-700 placeholder-slate-500',
    pillInactive: 'text-slate-300 hover:text-white hover:bg-slate-800/70',
    secondaryBtn: 'border-indigo-500/50 bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/70',
  },
  ivory: {
    page: 'bg-[#faf7f0] text-zinc-900',
    card: 'bg-white text-zinc-900 border-stone-200',
    subCard: 'bg-[#f7f4ec] text-zinc-900 border-stone-200',
    border: 'border-stone-200',
    heading: 'text-zinc-950',
    body: 'text-zinc-800',
    muted: 'text-zinc-600',
    input: 'bg-white text-zinc-900 border-stone-300 placeholder-zinc-400',
    pillInactive: 'text-zinc-700 hover:text-zinc-950 hover:bg-stone-100',
    secondaryBtn: 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800',
  },
  amber: {
    page: 'bg-[#140e07] text-amber-50',
    card: 'bg-[#1f160b] text-amber-50 border-amber-800/60',
    subCard: 'bg-[#160f07] text-amber-50 border-amber-800/60',
    border: 'border-amber-800/60',
    heading: 'text-amber-50',
    body: 'text-amber-100',
    muted: 'text-amber-300/80',
    input: 'bg-[#140e07] text-amber-50 border-amber-700/70 placeholder-amber-400/50',
    pillInactive: 'text-amber-200/80 hover:text-amber-50 hover:bg-amber-900/40',
    secondaryBtn: 'border-amber-500/50 bg-amber-900/50 text-amber-100 hover:bg-amber-800/60',
  },
};

export const TREND_PANEL_THEME_OVERRIDES = `
  [data-f360-theme="warm"] section { background-color: #fffdf9 !important; color: #1c1917 !important; border-color: #d6cfc2 !important; }
  [data-f360-theme="warm"] section article,
  [data-f360-theme="warm"] section [class*="bg-[#070B19]"],
  [data-f360-theme="warm"] section [class*="bg-[#0D1326]"] { background-color: #f5efe4 !important; color: #1c1917 !important; border-color: #d6cfc2 !important; }
  [data-f360-theme="warm"] section h2,
  [data-f360-theme="warm"] section h3,
  [data-f360-theme="warm"] section .text-white { color: #1c1917 !important; }

  [data-f360-theme="ivory"] section { background-color: #ffffff !important; color: #18181b !important; border-color: #e4e0d5 !important; }
  [data-f360-theme="ivory"] section article,
  [data-f360-theme="ivory"] section [class*="bg-[#070B19]"],
  [data-f360-theme="ivory"] section [class*="bg-[#0D1326]"] { background-color: #f7f4ec !important; color: #18181b !important; border-color: #e4e0d5 !important; }
  [data-f360-theme="ivory"] section h2,
  [data-f360-theme="ivory"] section h3,
  [data-f360-theme="ivory"] section .text-white { color: #18181b !important; }

  [data-f360-theme="amber"] section { background-color: #1f160b !important; color: #fef3c7 !important; border-color: rgba(146, 64, 14, 0.6) !important; }
  [data-f360-theme="amber"] section article,
  [data-f360-theme="amber"] section [class*="bg-[#070B19]"],
  [data-f360-theme="amber"] section [class*="bg-[#0D1326]"] { background-color: #160f07 !important; color: #fef3c7 !important; border-color: rgba(146, 64, 14, 0.6) !important; }
`;