'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import VerifiedTrendsPanel, { TrendRow } from '@/components/VerifiedTrendsPanel';
import BrandHeaderLogo from '@/components/BrandHeaderLogo';

type PageTheme = 'warm' | 'dark' | 'ivory' | 'amber';
type ActiveTab = 'copilot' | 'radar';
type GenderFilter = 'All' | 'Women' | 'Men' | 'Unisex';
type LockedMode = 'Generic Co-Pilot' | 'Trend & Drop Radar' | 'Tech Pack & Costing' | 'FloorOps';
type ReplyDepth = 'quick' | 'detailed';
type MarketScope = 'Domestic' | 'Global';

interface ClusterImage {
  title: string;
  url: string;
  source: string;
  cluster: string;
}

interface AttachedAsset {
  name: string;
  kind: 'document' | 'image';
  title: string;
  pillar: number;
  preview: string;
}

interface CreditTelemetry {
  allowed?: boolean;
  organization_id?: string;
  plan_tier?: string;
  monthly_credits?: number;
  credits_used?: number;
  remaining_credits?: number;
  reason?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  images?: ClusterImage[];
  attachmentLabel?: string;
  persona?: string;
  mode?: string;
  visualRetrievalEnabled?: boolean;
  credits?: CreditTelemetry | null;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  conversationId: string;
  messages: ChatMessage[];
}

interface OrgOption {
  id: string;
  label: string;
  shortLabel: string;
}

interface LanguageOption {
  label: string;
  speechLang: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript?: string;
}

interface SpeechRecognitionResultLike {
  0?: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results?: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructorLike {
  new (): SpeechRecognitionInstanceLike;
}

const ORG_OPTIONS: OrgOption[] = [
  {
    id: 'f4d08fb8-094d-4baa-9726-fdb20548ef5f',
    label: 'Fashion 360',
    shortLabel: 'Fashion 360',
  },
  {
    id: '0e8be883-12ee-4698-9f06-ce585f51b401',
    label: 'Algowear Brand Studio',
    shortLabel: 'Brand Studio',
  },
  {
    id: 'c4da08c8-e123-4019-b958-d74aa1722c8e',
    label: 'Algowear Tex Factory',
    shortLabel: 'Tex Factory',
  },
];

const LOCKED_MODES: { id: LockedMode; tag: string; desc: string }[] = [
  { id: 'Generic Co-Pilot', tag: 'Default', desc: 'Open Knowledge Vault & calculator Q&A' },
  { id: 'Trend & Drop Radar', tag: 'Trend', desc: 'Silhouettes, colorways, price bands & drops' },
  { id: 'Tech Pack & Costing', tag: 'Spec/FOB', desc: 'POM/BOM specs & deterministic INR costing' },
  { id: 'FloorOps', tag: 'Factory', desc: 'ISO AQL, SAM line telemetry & 50-pc reorder' },
];

const BUSINESS_SEGMENTS: string[] = [
  'D2C',
  'Marketplace',
  'E-Commerce Home Brands',
  'OEM Retail',
  'OEM Export',
];

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { label: 'English', speechLang: 'en-IN' },
  { label: 'Tamil', speechLang: 'ta-IN' },
  { label: 'Hindi', speechLang: 'hi-IN' },
  { label: 'Kannada', speechLang: 'kn-IN' },
  { label: 'Dzongkha', speechLang: 'dz-BT' },
  { label: 'Assamese', speechLang: 'as-IN' },
  { label: 'Bengali', speechLang: 'bn-IN' },
  { label: 'Bodo', speechLang: 'brx-IN' },
  { label: 'Meitei (Manipuri)', speechLang: 'mni-IN' },
  { label: 'Mizo', speechLang: 'lus-IN' },
  { label: 'Khasi', speechLang: 'kha-IN' },
  { label: 'Garo', speechLang: 'grt-IN' },
  { label: 'Kokborok', speechLang: 'trp-IN' },
  { label: 'Nepali', speechLang: 'ne-NP' },
];

const CLOUD_PREFERRED_TTS_LANGUAGES = new Set(['Dzongkha', 'Bodo', 'Khasi', 'Garo', 'Kokborok', 'Meitei (Manipuri)']);

const ACTIVE_TAB_STORAGE_KEY = 'fashion360_active_tab';
const ACTIVE_ORG_STORAGE_KEY = 'fashion360_active_org_id_v1';
const ACTIVE_LANG_STORAGE_KEY = 'fashion360_toffee_language_v1';
const ACTIVE_MODE_STORAGE_KEY = 'fashion360_toffee_mode_v1';
const ACTIVE_DEPTH_STORAGE_KEY = 'fashion360_toffee_depth_v1';
const ACTIVE_SCOPE_STORAGE_KEY = 'fashion360_toffee_scope_v1';
const ACTIVE_SEGMENT_STORAGE_KEY = 'fashion360_toffee_segment_v1';
const SESSIONS_STORAGE_KEY = 'fashion360_toffee_sessions_v1';
const ACTIVE_SESSION_ID_STORAGE_KEY = 'fashion360_toffee_active_session_id_v1';
const SIDEBAR_WIDTH_STORAGE_KEY = 'fashion360_toffee_sidebar_px_v1';

const THEME_STYLES: Record<
  PageTheme,
  {
    page: string;
    card: string;
    subCard: string;
    rail: string;
    border: string;
    heading: string;
    body: string;
    muted: string;
    input: string;
    pillInactive: string;
    secondaryBtn: string;
  }
> = {
  warm: {
    page: 'bg-[#f6f1e7] text-stone-900',
    card: 'bg-[#fffdf9] text-stone-900 border-stone-300',
    subCard: 'bg-[#f5efe4] text-stone-900 border-stone-300',
    rail: 'bg-[#efe8da] text-stone-900 border-stone-300',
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
    subCard: 'bg-[#0B1021] text-slate-100 border-slate-800',
    rail: 'bg-[#0A0F1F] text-slate-100 border-slate-800',
    border: 'border-slate-800',
    heading: 'text-white',
    body: 'text-slate-200',
    muted: 'text-slate-400',
    input: 'bg-[#0D1326] text-white border-slate-700 placeholder-slate-500',
    pillInactive: 'text-slate-300 hover:text-white hover:bg-slate-800/70',
    secondaryBtn: 'border-indigo-500/50 bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/70',
  },
  ivory: {
    page: 'bg-[#faf7f0] text-zinc-900',
    card: 'bg-white text-zinc-900 border-stone-200',
    subCard: 'bg-[#f7f4ec] text-zinc-900 border-stone-200',
    rail: 'bg-[#f2eee4] text-zinc-900 border-stone-200',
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
    rail: 'bg-[#181108] text-amber-50 border-amber-800/60',
    border: 'border-amber-800/60',
    heading: 'text-amber-50',
    body: 'text-amber-100',
    muted: 'text-amber-300/80',
    input: 'bg-[#1f160b] text-amber-50 border-amber-700/70 placeholder-amber-400/50',
    pillInactive: 'text-amber-200/80 hover:text-amber-50 hover:bg-amber-900/40',
    secondaryBtn: 'border-amber-500/50 bg-amber-900/50 text-amber-100 hover:bg-amber-800/60',
  },
};

function getTrendKey(item: TrendRow, index?: number): string {
  return String(item.id ?? item.trend_title ?? item.title ?? `trend-${index ?? 0}`);
}

function createStaticInitialSession(): ChatSession {
  return {
    id: 'session-initial',
    title: 'New Toffee Session',
    updatedAt: 'Ready',
    conversationId: '',
    messages: [],
  };
}

function createClientSession(): ChatSession {
  return {
    id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'New Toffee Session',
    updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    conversationId: '',
    messages: [],
  };
}

function deriveSessionTitle(existingTitle: string, promptText: string): string {
  if (existingTitle && existingTitle !== 'New Toffee Session') return existingTitle;
  const cleaned = promptText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Toffee Session';
  return cleaned.length > 46 ? `${cleaned.slice(0, 46)}…` : cleaned;
}

function normalizeTextileTranscript(raw: string): string {
  return raw
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[௧-௯]/g, (d) => String(d.charCodeAt(0) - 0x0be6))
    .replace(/[༠-༩]/g, (d) => String(d.charCodeAt(0) - 0x0f20))
    .replace(/\b(\d+)\s*(?:gsmk|gsm\s*k|g\s*s\s*m)\b/gi, '$1 GSM')
    .replace(/\bgsmk\b/gi, 'GSM')
    .replace(/\b(?:un|one)\s+account\b/gi, 'yarn count')
    .replace(/\byarn\s+account\b/gi, 'yarn count')
    .replace(/\bhundred\s+percent\b/gi, '100%')
    .replace(/\b(\d+)\s+percent\b/gi, '$1%')
    .replace(/\b(?:a\s*q\s*l|equal)\s*(\d+(?:\.\d+)?)\b/gi, 'AQL $1')
    .replace(/\b(?:f\s*o\s*b)\b/gi, 'FOB')
    .replace(/\b(?:p\s*o\s*m)\b/gi, 'POM')
    .replace(/\b(?:b\s*o\s*m)\b/gi, 'BOM')
    .replace(/\b(?:s\s*a\s*m)\b/gi, 'SAM')
    .replace(/\b(?:s\s*t\s*r)\b/gi, 'STR')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripMarkdownForSpeech(input: string): string {
  const withoutTrailingFragment = input.replace(/(?:\n\s*[-*•]\s*[^\n]{1,4}\s*)+$/g, '');
  return withoutTrailingFragment
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\|/g, ' ')
    .replace(/(\d+)\s*GSM\b/gi, '$1 GSM,')
    .replace(/(\d+)s\b/gi, '$1 count')
    .replace(/(\d+)%/g, '$1 percent')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export default function ToffeeTrendCommandCenter() {
  const [pageTheme, setPageTheme] = useState<PageTheme>('warm');
  const [activeTab, setActiveTab] = useState<ActiveTab>('copilot');
  const [storageHydrated, setStorageHydrated] = useState(false);

  const [selectedOrgId, setSelectedOrgId] = useState<string>(ORG_OPTIONS[0].id);
  const [selectedMode, setSelectedMode] = useState<LockedMode>('Generic Co-Pilot');
  const [replyDepth, setReplyDepth] = useState<ReplyDepth>('quick');
  const [marketScope, setMarketScope] = useState<MarketScope>('Domestic');
  const [segment, setSegment] = useState<string>('D2C');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [designation, setDesignation] = useState<string>('CEO & Founder (AK)');

  const [latestCredits, setLatestCredits] = useState<CreditTelemetry | null>(null);
  const [latestPersona, setLatestPersona] = useState<string>('');

  const [showMoodboard, setShowMoodboard] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarPx, setSidebarPx] = useState<number>(260);
  const [activeBoardTitle] = useState('Activewear Capsule - Nov 2026');

  const [sessions, setSessions] = useState<ChatSession[]>(() => [createStaticInitialSession()]);
  const [activeSessionId, setActiveSessionId] = useState<string>('session-initial');

  const [prompt, setPrompt] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [openMsgMenuId, setOpenMsgMenuId] = useState<string | null>(null);
  const [isTopMenuOpen, setIsTopMenuOpen] = useState(false);

  const [voiceSupported, setVoiceSupported] = useState(false);
  const [listening, setListening] = useState(false);

  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [tuneMenuOpen, setTuneMenuOpen] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [attachedAsset, setAttachedAsset] = useState<AttachedAsset | null>(null);
  const [linkDrawerOpen, setLinkDrawerOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('');

  const docInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const plusMenuRef = useRef<HTMLDivElement | null>(null);
  const tuneMenuRef = useRef<HTMLDivElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ttsTokenRef = useRef<number>(0);
  const manualVoiceStopRef = useRef(false);

  const [liveTrends, setLiveTrends] = useState<TrendRow[]>([]);
  const [trendsStatus, setTrendsStatus] = useState('Loading live Supabase trends...');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('All');
  const [pinnedItems, setPinnedItems] = useState<TrendRow[]>([]);

  const [savingTrend, setSavingTrend] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const t = THEME_STYLES[pageTheme];
  const isLight = pageTheme === 'warm' || pageTheme === 'ivory';

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0] || createStaticInitialSession();
  const messages = activeSession.messages;

  const latestAssistantMessage = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  useEffect(() => {
    const hasRec = Boolean(getSpeechRecognitionCtor());
    const hasRecorder =
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia);
    setVoiceSupported(hasRec || hasRecorder);
    return () => {
      abortControllerRef.current?.abort();
      manualVoiceStopRef.current = true;
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((tr) => tr.stop());
      if (ttsAbortRef.current) {
        ttsAbortRef.current.abort();
        ttsAbortRef.current = null;
      }
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
        ttsAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    try {
      const savedTab = window.localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
      if (savedTab === 'radar' || savedTab === 'copilot') setActiveTab(savedTab);

      const savedOrgId = window.localStorage.getItem(ACTIVE_ORG_STORAGE_KEY);
      if (savedOrgId && ORG_OPTIONS.some((o) => o.id === savedOrgId)) {
        setSelectedOrgId(savedOrgId);
      }

      const savedMode = window.localStorage.getItem(ACTIVE_MODE_STORAGE_KEY) as LockedMode | null;
      if (savedMode && LOCKED_MODES.some((m) => m.id === savedMode)) {
        setSelectedMode(savedMode);
      }

      const savedDepth = window.localStorage.getItem(ACTIVE_DEPTH_STORAGE_KEY);
      if (savedDepth === 'quick' || savedDepth === 'detailed') {
        setReplyDepth(savedDepth);
      }

      const savedScope = window.localStorage.getItem(ACTIVE_SCOPE_STORAGE_KEY);
      if (savedScope === 'Domestic' || savedScope === 'Global') {
        setMarketScope(savedScope);
      }

      const savedSegment = window.localStorage.getItem(ACTIVE_SEGMENT_STORAGE_KEY);
      if (savedSegment && BUSINESS_SEGMENTS.includes(savedSegment)) {
        setSegment(savedSegment);
      }

      const savedLang = window.localStorage.getItem(ACTIVE_LANG_STORAGE_KEY);
      if (savedLang && LANGUAGE_OPTIONS.some((l) => l.label === savedLang)) {
        setSelectedLanguage(savedLang);
      }

      const savedSessionsRaw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
      const savedActiveId = window.localStorage.getItem(ACTIVE_SESSION_ID_STORAGE_KEY);

      if (savedSessionsRaw) {
        const parsed = JSON.parse(savedSessionsRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed);
          if (savedActiveId && parsed.some((s: ChatSession) => s.id === savedActiveId)) {
            setActiveSessionId(savedActiveId);
          } else {
            setActiveSessionId(parsed[0].id);
          }
        } else {
          const clientInit = createClientSession();
          setSessions([clientInit]);
          setActiveSessionId(clientInit.id);
        }
      } else {
        const clientInit = createClientSession();
        setSessions([clientInit]);
        setActiveSessionId(clientInit.id);
      }

      const savedSidebar = window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
      if (savedSidebar) {
        const num = Number(savedSidebar);
        if (Number.isFinite(num)) {
          setSidebarPx(Math.min(Math.max(num, 210), 420));
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setStorageHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!storageHydrated) return;
    try {
      window.localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTab);
      window.localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, selectedOrgId);
      window.localStorage.setItem(ACTIVE_MODE_STORAGE_KEY, selectedMode);
      window.localStorage.setItem(ACTIVE_DEPTH_STORAGE_KEY, replyDepth);
      window.localStorage.setItem(ACTIVE_SCOPE_STORAGE_KEY, marketScope);
      window.localStorage.setItem(ACTIVE_SEGMENT_STORAGE_KEY, segment);
      window.localStorage.setItem(ACTIVE_LANG_STORAGE_KEY, selectedLanguage);
      window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
      window.localStorage.setItem(ACTIVE_SESSION_ID_STORAGE_KEY, activeSessionId);
      window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(sidebarPx));
    } catch {
      // Ignore storage write errors
    }
  }, [
    activeTab,
    selectedOrgId,
    selectedMode,
    replyDepth,
    marketScope,
    segment,
    selectedLanguage,
    sessions,
    activeSessionId,
    sidebarPx,
    storageHydrated,
  ]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, activeSessionId]);

  useEffect(() => {
    if (!plusMenuOpen && !tuneMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (plusMenuOpen && plusMenuRef.current && !plusMenuRef.current.contains(target)) {
        setPlusMenuOpen(false);
      }
      if (tuneMenuOpen && tuneMenuRef.current && !tuneMenuRef.current.contains(target)) {
        setTuneMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [plusMenuOpen, tuneMenuOpen]);

  const stopSpeaking = useCallback(() => {
    ttsTokenRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    const currentAudio = ttsAudioRef.current;
    ttsAudioRef.current = null;
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.removeAttribute('src');
      currentAudio.load();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
    }
    setIsAudioPaused(false);
    setSpeakingMsgId(null);
  }, []);

  const togglePauseSpeaking = useCallback(() => {
    if (!speakingMsgId) return;
    const currentAudio = ttsAudioRef.current;
    if (currentAudio) {
      if (currentAudio.paused) {
        setIsAudioPaused(false);
        void currentAudio.play().catch(() => {
          setIsAudioPaused(true);
        });
      } else {
        currentAudio.pause();
        setIsAudioPaused(true);
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsAudioPaused(false);
      } else if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        setIsAudioPaused(true);
      }
    }
  }, [speakingMsgId]);

  const playCloudTts = useCallback(
    async (msgId: string, textToSpeak: string, token: number) => {
      const controller = new AbortController();
      ttsAbortRef.current = controller;

      try {
        const res = await fetch('/api/toffee/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            text: textToSpeak.slice(0, 1400),
            language: selectedLanguage,
          }),
        });

        if (token !== ttsTokenRef.current || controller.signal.aborted) return;

        if (!res.ok) {
          const errJson = (await res.json().catch(() => ({}))) as { error?: string };
          if (token === ttsTokenRef.current) {
            ttsAbortRef.current = null;
            setIsAudioPaused(false);
            setSpeakingMsgId(null);
            setError(
              errJson.error || `Could not synthesize ${selectedLanguage} speech (${res.status}).`
            );
          }
          return;
        }

        const blob = await res.blob();
        if (token !== ttsTokenRef.current || controller.signal.aborted) return;

        if (!blob || blob.size === 0) {
          ttsAbortRef.current = null;
          setIsAudioPaused(false);
          setSpeakingMsgId(null);
          setError(`Empty audio received for ${selectedLanguage}.`);
          return;
        }

        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);

        if (token !== ttsTokenRef.current || controller.signal.aborted) {
          URL.revokeObjectURL(url);
          return;
        }

        ttsAudioRef.current = audio;
        setIsAudioPaused(false);

        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (ttsAudioRef.current === audio) ttsAudioRef.current = null;
          if (token === ttsTokenRef.current) {
            ttsAbortRef.current = null;
            setIsAudioPaused(false);
            setSpeakingMsgId(null);
          }
        };

        audio.onerror = () => {
          URL.revokeObjectURL(url);
          if (ttsAudioRef.current === audio) ttsAudioRef.current = null;
          if (token === ttsTokenRef.current) {
            ttsAbortRef.current = null;
            setIsAudioPaused(false);
            setSpeakingMsgId(null);
            setError(`Audio playback failed for ${selectedLanguage}.`);
          }
        };

        await audio.play();
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (token === ttsTokenRef.current) {
          ttsAbortRef.current = null;
          setIsAudioPaused(false);
          setSpeakingMsgId(null);
          setError(`Network error playing ${selectedLanguage} speech.`);
        }
      }
    },
    [selectedLanguage]
  );

  const handleToggleSpeak = useCallback(
    (msgId: string, rawContent: string) => {
      if (speakingMsgId === msgId) {
        stopSpeaking();
        return;
      }
      const cleanText = stripMarkdownForSpeech(rawContent);
      if (!cleanText) return;

      stopSpeaking();
      const nextToken = ttsTokenRef.current;
      setError('');
      setIsAudioPaused(false);
      setSpeakingMsgId(msgId);

      void playCloudTts(msgId, cleanText, nextToken);
    },
    [playCloudTts, speakingMsgId, stopSpeaking]
  );
  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
  }, []);

  const stopVoiceInput = useCallback(() => {
    manualVoiceStopRef.current = true;
    recognitionRef.current?.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    mediaStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    mediaStreamRef.current = null;
    setListening(false);
  }, []);

  const startMediaRecorderStt = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setListening(false);
      setError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        mediaStreamRef.current = null;
        setListening(false);

        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        if (chunks.length === 0) return;

        const audioBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const formData = new FormData();
        formData.append('audio', audioBlob, 'voice-query.webm');
        formData.append('language', selectedLanguage);

        try {
          const res = await fetch('/api/toffee/stt', { method: 'POST', body: formData });
          const data = (await res.json()) as { ok?: boolean; transcript?: string; error?: string };
          if (!res.ok || !data.ok || !data.transcript) {
            setError(data.error || `Could not transcribe ${selectedLanguage} audio.`);
            return;
          }
          const cleaned = normalizeTextileTranscript(data.transcript);
          if (cleaned) {
            setPrompt((prev) => (prev.trim() ? `${prev.trim()} ${cleaned}` : cleaned));
          }
        } catch {
          setError('Network error transcribing audio via /api/toffee/stt.');
        }
      };

      setListening(true);
      recorder.start();
    } catch {
      setListening(false);
      setError('Microphone permission was denied.');
    }
  }, [selectedLanguage]);

  const toggleVoiceInput = useCallback(() => {
    if (listening) {
      stopVoiceInput();
      return;
    }

    setError('');
    manualVoiceStopRef.current = false;

    const useCloudStt = CLOUD_PREFERRED_TTS_LANGUAGES.has(selectedLanguage);
    const Ctor = getSpeechRecognitionCtor();

    if (useCloudStt || !Ctor) {
      void startMediaRecorderStt();
      return;
    }

    const rec = new Ctor();
    const activeLangMeta = LANGUAGE_OPTIONS.find((l) => l.label === selectedLanguage) || LANGUAGE_OPTIONS[0];
    rec.lang = selectedLanguage === 'Tamil' ? 'ta-IN' : activeLangMeta.speechLang;
    rec.continuous = true;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      const len = event.results?.length ?? 0;
      const rawTranscript = len > 0 ? event.results?.[len - 1]?.[0]?.transcript?.trim() : '';
      if (rawTranscript) {
        const cleaned = normalizeTextileTranscript(rawTranscript);
        if (cleaned) {
          setPrompt((prev) => (prev.trim() ? `${prev.trim()} ${cleaned}` : cleaned));
        }
      }
    };

    rec.onerror = () => {
      manualVoiceStopRef.current = true;
      recognitionRef.current = null;
      void startMediaRecorderStt();
    };

    rec.onend = () => {
      if (!manualVoiceStopRef.current && recognitionRef.current === rec) {
        try {
          rec.start();
          return;
        } catch {
          // Fall through
        }
      }
      setListening(false);
    };

    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      recognitionRef.current = null;
      void startMediaRecorderStt();
    }
  }, [listening, selectedLanguage, startMediaRecorderStt, stopVoiceInput]);

  const startSidebarResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const initialPx = sidebarPx;

    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvt: MouseEvent) => {
      const dx = moveEvt.clientX - startX;
      setSidebarPx(Math.min(Math.max(initialPx + dx, 210), 420));
    };

    const onMouseUp = () => {
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const fetchTrends = useCallback(async () => {
    try {
      const res = await fetch('/api/trends', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setTrendsStatus(`Supabase: ${json.error || 'Error loading trends'}`);
        return;
      }
      const rows: TrendRow[] = Array.isArray(json.trends) ? json.trends : [];
      setLiveTrends(rows);
      setTrendsStatus(
        rows.length > 0 ? `${rows.length} verified signals synced` : 'No trend rows yet'
      );
    } catch {
      setTrendsStatus('Supabase: Unable to reach /api/trends');
    }
  }, []);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const handlePinItem = useCallback((item: TrendRow) => {
    const key = getTrendKey(item);
    setPinnedItems((prev) => {
      const exists = prev.some((p) => getTrendKey(p) === key);
      if (exists) {
        return prev.filter((p) => getTrendKey(p) !== key);
      }
      return [...prev, item];
    });
  }, []);

  const runToffeeQuery = useCallback(
    async (
      queryText: string,
      options?: { appendUserBubble?: boolean; replaceUserMsgId?: string; clearComposer?: boolean }
    ) => {
      const trimmed = queryText.trim();
      const appendUserBubble = options?.appendUserBubble !== false;
      const replaceUserMsgId = options?.replaceUserMsgId;
      const clearComposer = options?.clearComposer !== false;

      if ((!trimmed && !attachedAsset) || loading) return false;

      stopVoiceInput();

      const targetSessionId = activeSession.id;
      const currentConvId = activeSession.conversationId;

      const displayPrompt =
        trimmed || `Summarize and extract actionable specs from ${attachedAsset?.name || 'file'}.`;

      const finalQuery = attachedAsset
        ? `${displayPrompt}\n\n[Attached Knowledge Item: "${attachedAsset.title}" | File: ${attachedAsset.name} | Pillar ${attachedAsset.pillar}]\nExcerpt: ${attachedAsset.preview.slice(0, 900)}`
        : displayPrompt;

      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (replaceUserMsgId) {
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetSessionId) return s;
            const idx = s.messages.findIndex((m) => m.id === replaceUserMsgId);
            if (idx === -1) return s;
            const updatedMsg: ChatMessage = {
              ...s.messages[idx],
              content: displayPrompt,
              timestamp: nowLabel,
            };
            const nextMessages = [...s.messages.slice(0, idx), updatedMsg];
            return {
              ...s,
              title: deriveSessionTitle(s.title, displayPrompt),
              updatedAt: nowLabel,
              messages: nextMessages,
            };
          })
        );
      } else if (appendUserBubble) {
        const userTurn: ChatMessage = {
          id: `user-${Date.now()}`,
          role: 'user',
          content: displayPrompt,
          attachmentLabel: attachedAsset
            ? `${attachedAsset.kind === 'image' ? 'IMAGE' : 'DOC / PDF'} · P${attachedAsset.pillar}: ${attachedAsset.name}`
            : undefined,
          timestamp: nowLabel,
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  title: deriveSessionTitle(s.title, displayPrompt),
                  updatedAt: nowLabel,
                  messages: [...s.messages, userTurn],
                }
              : s
          )
        );
      }

      if (clearComposer) {
        setPrompt('');
      }
      setEditingMsgId(null);
      setEditingDraft('');
      setLoading(true);
      setError('');
      setSaveMessage('');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch('/api/toffee', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            query: finalQuery,
            org_id: selectedOrgId,
            user_designation: designation,
            mode: selectedMode,
            focus_area: selectedMode,
            reply_depth: replyDepth,
            market_scope: marketScope,
            segment,
            source: `${marketScope} · ${segment}`,
            language: selectedLanguage,
            conversation_id: currentConvId,
          }),
        });

        const data = await res.json();
        if (data && typeof data.credits === 'object' && data.credits !== null) {
          setLatestCredits(data.credits as CreditTelemetry);
        }
        if (typeof data?.persona === 'string' && data.persona) {
          setLatestPersona(data.persona);
        }

        if (!res.ok || data?.ok === false) {
          setError(data?.error || 'Failed to connect to Toffee AI');
          return false;
        }

        const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const assistantTurn: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: normalizeTextileTranscript(String(data.answer || data.reply || '')),
          images: Array.isArray(data.images) ? data.images : [],
          persona: typeof data.persona === 'string' ? data.persona : undefined,
          mode: typeof data.mode === 'string' ? data.mode : selectedMode,
          visualRetrievalEnabled: Boolean(data.visual_retrieval_enabled),
          credits:
            data && typeof data.credits === 'object' && data.credits !== null
              ? (data.credits as CreditTelemetry)
              : null,
          timestamp: replyTime,
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  updatedAt: replyTime,
                  conversationId: data.conversation_id || s.conversationId,
                  messages: [...s.messages, assistantTurn],
                }
              : s
          )
        );
        return true;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return false;
        }
        setError('Network error reaching /api/toffee');
        return false;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setLoading(false);
      }
    },
    [
      activeSession.id,
      activeSession.conversationId,
      attachedAsset,
      designation,
      loading,
      marketScope,
      replyDepth,
      segment,
      selectedLanguage,
      selectedMode,
      selectedOrgId,
      stopVoiceInput,
    ]
  );

  const askToffee = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await runToffeeQuery(prompt);
  };

  const handleSaveEditedMessage = async (msgId: string) => {
    const nextText = editingDraft.trim();
    if (!nextText || loading) return;
    await runToffeeQuery(nextText, {
      appendUserBubble: false,
      replaceUserMsgId: msgId,
      clearComposer: false,
    });
  };

  const handleCopyMessage = async (msgId: string, content: string) => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId((curr) => (curr === msgId ? null : curr)), 2000);
    } catch {
      setError('Clipboard permission blocked in browser.');
    }
  };

  const handleDirectFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'document' | 'image'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingAsset(true);
    setPlusMenuOpen(false);
    setError('');
    setSaveMessage('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('org_id', selectedOrgId);
      formData.append('target_scope', 'core_knowledge');
      formData.append('channel', 'brain_dump');
      formData.append('pillar_number', kind === 'image' ? '4' : '6');
      formData.append('source_type', kind === 'image' ? 'VLM_Rubric' : 'SOP');
      if (prompt.trim()) {
        formData.append('raw_text', prompt.trim());
      }

      const res = await fetch('/api/toffee/ingest', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || `Failed to ingest ${file.name}`);
        return;
      }

      const structuredTitle = data.structured?.title || file.name;
      const structuredPillar = Number(data.structured?.pillar_number || (kind === 'image' ? 4 : 6));
      const previewText =
        data.extracted_preview ||
        data.structured?.summary_content ||
        `Ingested ${file.name} into Pillar ${structuredPillar}.`;

      setAttachedAsset({
        name: file.name,
        kind,
        title: structuredTitle,
        pillar: structuredPillar,
        preview: previewText,
      });

      setSaveMessage(
        `Saved "${structuredTitle}" (Pillar ${structuredPillar}) to Toffee Knowledge Vault.`
      );
      if (!prompt.trim()) {
        setPrompt(`Summarize key specs, rules, and action items from ${file.name}`);
      }
    } catch {
      setError(`Network error uploading ${file.name} to /api/toffee/ingest`);
    } finally {
      setUploadingAsset(false);
    }
  };

  const handleIngestLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = linkUrlInput.trim();
    if (!cleanUrl || uploadingAsset) return;

    setUploadingAsset(true);
    setError('');
    setSaveMessage('');

    const isYouTube = /youtube\.com|youtu\.be/i.test(cleanUrl);
    const isSocial = /instagram\.com|facebook\.com|linkedin\.com/i.test(cleanUrl);
    const ingestChannel = isYouTube ? 'youtube' : isSocial ? 'social_mvp' : 'brain_dump';

    try {
      const res = await fetch('/api/toffee/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          org_id: selectedOrgId,
          channel: ingestChannel,
          target_scope: 'core_knowledge',
          url: cleanUrl,
          title: `Reference Link — ${cleanUrl.slice(0, 64)}`,
          raw_text:
            prompt.trim() ||
            `Ingest and extract apparel supply-chain intelligence from ${cleanUrl}`,
          pillar_number: isYouTube || isSocial ? 1 : 6,
          source_type: isYouTube ? 'Video_Transcript' : 'SOP',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Failed to ingest link');
        return;
      }

      const resolvedName = data.file_name || data.structured?.title || cleanUrl;
      setAttachedAsset({
        name: resolvedName,
        kind: 'document',
        title: data.structured?.title || resolvedName,
        pillar: Number(data.structured?.pillar_number || 6),
        preview: data.extracted_preview || data.structured?.summary_content || cleanUrl,
      });
      setLinkDrawerOpen(false);
      setLinkUrlInput('');
      setSaveMessage(
        `Saved "${resolvedName}" (${data.chunks_saved || 1} indexed sections) to Toffee Knowledge Vault.`
      );
    } catch {
      setError('Network error saving link to /api/toffee/ingest');
    } finally {
      setUploadingAsset(false);
    }
  };

  const handleSendMoodboardToToffee = async () => {
    if (pinnedItems.length === 0 || loading) return;
    const summaryList = pinnedItems
      .map(
        (p, i) =>
          `${i + 1}. ${p.trend_title || p.title || 'Garment'} (${p.category || 'Apparel'} - ${p.source_platform || p.brand_name || 'Runway'})`
      )
      .join('; ');
    const moodboardPrompt = `Analyze my pinned moodboard (${pinnedItems.length} garments) for ${activeBoardTitle}: ${summaryList}. Generate fabric GSM specs, POM/BOM tech pack direction, and target FOB costing in INR for Tiruppur production.`;

    setShowMoodboard(false);
    setActiveTab('copilot');
    setSelectedMode('Tech Pack & Costing');
    await runToffeeQuery(moodboardPrompt);
  };

  const saveInsightToSupabase = async () => {
    if (!latestAssistantMessage || savingTrend) return;
    setSavingTrend(true);
    setSaveMessage('');

    const precedingUserMsg = [...messages]
      .reverse()
      .find((m) => m.role === 'user');

    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trend_title:
            precedingUserMsg?.content.slice(0, 100) || 'Toffee AI Strategic Insight',
          category: selectedMode,
          source_platform: `${marketScope} · ${segment}`,
          summary: latestAssistantMessage.content.slice(0, 500),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSaveMessage(`Save error: ${json.error || 'Unable to save insight'}`);
      } else {
        setSaveMessage('Saved to Supabase Live Trends');
        await fetchTrends();
      }
    } catch {
      setSaveMessage('Save error: Unable to reach /api/trends');
    } finally {
      setSavingTrend(false);
    }
  };

  const openNewSession = useCallback(() => {
    stopVoiceInput();
    stopSpeaking();
    stopGeneration();
    setEditingMsgId(null);
    setEditingDraft('');
    setError('');
    setSaveMessage('');
    setCopiedId(null);
    setBrokenImages({});
    setAttachedAsset(null);

    if (activeSession.messages.length === 0) {
      setActiveSessionId(activeSession.id);
      return;
    }

    const freshSession = createClientSession();
    setSessions((prev) => [freshSession, ...prev]);
    setActiveSessionId(freshSession.id);
  }, [activeSession.id, activeSession.messages.length, stopGeneration, stopSpeaking, stopVoiceInput]);

  const selectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setEditingMsgId(null);
    setEditingDraft('');
    setError('');
    setSaveMessage('');
    setCopiedId(null);
  };

  const deleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const replacement = createClientSession();
        setActiveSessionId(replacement.id);
        return [replacement];
      }
      if (activeSessionId === sessionId) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const hasCreditSnapshot =
    latestCredits &&
    typeof latestCredits.remaining_credits === 'number' &&
    typeof latestCredits.monthly_credits === 'number';

  return (
    <div data-f360-theme={pageTheme} className={`h-screen overflow-hidden flex flex-col transition-colors duration-200 ${t.page}`}>
      <header className={`border-b px-4 py-2 ${t.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <BrandHeaderLogo
              headingClass={t.heading}
              mutedClass={t.muted}
              borderClass={t.border}
              isDarkSurface={!isLight}
            />

            <nav aria-label="Workspace View" className={`inline-flex items-center rounded-lg border p-0.5 ${t.subCard}`}>
              <button
                type="button"
                onClick={() => setActiveTab('copilot')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'copilot' ? 'bg-indigo-600 text-white' : t.pillInactive
                }`}
              >
                Co-Pilot
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'radar' ? 'bg-indigo-600 text-white' : t.pillInactive
                }`}
              >
                Radar ({liveTrends.length})
              </button>
            </nav>

            <select
              aria-label="Active Organization"
              value={selectedOrgId}
              onChange={(e) => {
                setSelectedOrgId(e.target.value);
                setLatestCredits(null);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:border-indigo-500 focus:outline-none ${t.input}`}
            >
              {ORG_OPTIONS.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.shortLabel}
                </option>
              ))}
            </select>

            <div
              data-testid="toffee-credit-badge"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                hasCreditSnapshot && (latestCredits.remaining_credits ?? 0) <= 10
                  ? isLight
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-red-500/40 bg-red-950/50 text-red-200'
                  : isLight
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-950'
                  : 'border-indigo-500/30 bg-indigo-950/50 text-indigo-200'
              }`}
            >
              <span>
                {hasCreditSnapshot
                  ? `${latestCredits.remaining_credits}/${latestCredits.monthly_credits} Cr`
                  : '500/mo Cr'}
              </span>
              {latestPersona && (
                <span className={`text-[10px] font-normal ${t.muted}`}>· {latestPersona}</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMoodboard(true)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
                isLight
                  ? 'border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200'
                  : 'border-amber-500/40 bg-amber-950/50 text-amber-300 hover:bg-amber-900/60'
              }`}
            >
              Board ({pinnedItems.length})
            </button>

            <Link
              href="/ops"
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
                isLight
                  ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/60'
              }`}
            >
              OS-SaaS
            </Link>

            <select
              aria-label="Select page theme color"
              value={pageTheme}
              onChange={(e) => setPageTheme(e.target.value as PageTheme)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium focus:outline-none ${t.input}`}
            >
              <option value="warm">Warm</option>
              <option value="dark">Dark</option>
              <option value="ivory">Ivory</option>
              <option value="amber">Amber</option>
            </select>
          </div>
        </div>
      </header>

      {activeTab === 'copilot' ? (
        <div className="flex flex-1 min-h-0 w-full overflow-hidden">
          {sidebarOpen ? (
            <>
              <aside
                style={{ width: `${sidebarPx}px` }}
                className={`shrink-0 border-r p-3.5 flex flex-col transition-colors ${t.rail}`}
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close sidebar"
                    title="Close sidebar"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-bold transition ${t.card} hover:border-indigo-500`}
                  >
                    ☰
                  </button>

                  <button
                    type="button"
                    onClick={openNewSession}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition"
                  >
                    <span>+</span>
                    <span>New Session</span>
                  </button>
                </div>

                <div className={`text-[11px] font-bold uppercase tracking-wider px-1 pb-2 ${t.muted}`}>
                  Sessions ({sessions.length})
                </div>

                <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                  {sessions.map((sess) => {
                    const isCurrent = sess.id === activeSession.id;
                    return (
                      <div
                        key={sess.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => selectSession(sess.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') selectSession(sess.id);
                        }}
                        className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                          isCurrent
                            ? isLight
                              ? 'bg-indigo-600/12 text-stone-950 font-semibold ring-1 ring-indigo-500/40'
                              : 'bg-indigo-500/20 text-white font-semibold ring-1 ring-indigo-400/40'
                            : t.pillInactive
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate">{sess.title}</p>
                          <p className={`text-[10px] mt-0.5 ${t.muted}`}>
                            {sess.messages.length} msgs · {sess.updatedAt}
                          </p>
                        </div>
                        {sessions.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Delete ${sess.title}`}
                            onClick={(e) => deleteSession(e, sess.id)}
                            className={`text-xs font-bold opacity-0 group-hover:opacity-100 hover:text-red-500 px-1 transition ${t.muted}`}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </aside>

              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Drag to resize sidebar width"
                title="Drag left or right to resize sidebar"
                onMouseDown={startSidebarResize}
                className="hidden md:flex w-1.5 shrink-0 cursor-ew-resize items-center justify-center hover:bg-indigo-500/30 transition group"
              >
                <span className="h-10 w-0.5 rounded-full bg-stone-400/50 group-hover:bg-indigo-500" />
              </div>
            </>
          ) : (
            <aside
              aria-label="Collapsed sidebar"
              className={`w-14 shrink-0 border-r py-3 flex flex-col items-center justify-between ${t.rail}`}
            >
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-bold transition ${t.card} hover:border-indigo-500`}
                >
                  ☰
                </button>

                <button
                  type="button"
                  onClick={openNewSession}
                  aria-label="New Session"
                  title="New Session"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-base font-bold text-white shadow-sm transition"
                >
                  +
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('radar')}
                  aria-label="Trend Radar"
                  title={`Trend Radar (${liveTrends.length})`}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-bold transition ${t.card} hover:border-indigo-500`}
                >
                  ✦
                </button>
              </div>

              <span className={`text-[10px] font-bold ${t.muted}`}>{sessions.length}</span>
            </aside>
          )}

          <main className="flex-1 min-w-0 h-full overflow-hidden flex flex-col w-full px-4 sm:px-8">
            <div className="flex items-center justify-between gap-2 py-2.5 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className={`text-sm font-semibold truncate ${t.heading}`}>
                  {activeSession.title || 'Toffee AI'}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {pinnedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSendMoodboardToToffee}
                    disabled={loading}
                    className="rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-3 py-1 text-xs font-semibold text-white transition"
                  >
                    Analyze Board ({pinnedItems.length})
                  </button>
                )}

                {latestAssistantMessage && (
                  <button
                    type="button"
                    onClick={saveInsightToSupabase}
                    disabled={savingTrend}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isLight
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                        : 'border-emerald-500/40 bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                    }`}
                  >
                    {savingTrend ? 'Saving...' : '+ Save Trend'}
                  </button>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsTopMenuOpen((prev) => !prev)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    aria-label="Session menu"
                    title="Session actions"
                  >
                    ⋮
                  </button>

                  {isTopMenuOpen && (
                    <div className="absolute right-0 top-9 z-40 w-48 rounded-xl border border-slate-200 bg-white py-1.5 text-xs text-slate-700 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setIsTopMenuOpen(false);
                          const summary = messages
                            .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
                            .join('\n\n');
                          void navigator.clipboard?.writeText(summary);
                          setSaveMessage('Session copied to clipboard.');
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50"
                      >
                        <span>📤</span>
                        <span>Share / Copy Chat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsTopMenuOpen(false);
                          const nextTitle = window.prompt(
                            'Rename session:',
                            activeSession.title || 'Toffee AI Session'
                          );
                          if (nextTitle && nextTitle.trim()) {
                            setSessions((prev) =>
                              prev.map((s) =>
                                s.id === activeSession.id ? { ...s, title: nextTitle.trim() } : s
                              )
                            );
                          }
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50"
                      >
                        <span>✏️</span>
                        <span>Rename</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsTopMenuOpen(false);
                          const md = messages
                            .map(
                              (m) =>
                                `### ${m.role === 'user' ? 'You' : 'Toffee AI'}\n\n${m.content}`
                            )
                            .join('\n\n---\n\n');
                          const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'toffee-ai-session.md';
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50"
                      >
                        <span>⬇️</span>
                        <span>Download Markdown</span>
                      </button>

                      <div className="my-1 border-t border-slate-100" />

                      <button
                        type="button"
                        onClick={() => {
                          setIsTopMenuOpen(false);
                          openNewSession();
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-rose-700 hover:bg-rose-50"
                      >
                        <span>🗑️</span>
                        <span>New / Reset Session</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {saveMessage && (
              <div
                role="status"
                className={`mb-2 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                  isLight
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
                }`}
              >
                {saveMessage}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className={`mb-2 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                  isLight
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-red-500/40 bg-red-950/50 text-red-200'
                }`}
              >
                Error: {error}
              </div>
            )}

            <div className="flex-1 overflow-y-auto pr-1 py-2 space-y-6">
              {messages.length === 0 && !loading && (
                <div className="py-20 flex flex-col items-center justify-center text-center px-4 space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/15 text-lg font-bold text-indigo-600">
                    T
                  </div>
                  <h3 className={`text-2xl font-bold tracking-tight ${t.heading}`}>
                    Ask Toffee AI
                  </h3>
                  <p className={`text-xs max-w-md leading-relaxed ${t.muted}`}>
                    Minimalist apparel intelligence for trends, POM/BOM tech packs, Tiruppur INR costing, and FloorOps AQL/SAM checks.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {LOCKED_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMode(m.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          selectedMode === m.id
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : `${t.card} hover:border-indigo-500`
                        }`}
                      >
                        {m.id}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="group flex justify-end">
                    <div
                      className={`max-w-[78%] rounded-2xl rounded-br-sm border px-4 py-3 text-sm shadow-sm ${
                        isLight
                          ? 'border-indigo-200 bg-indigo-50/95 text-stone-900'
                          : 'border-indigo-500/30 bg-indigo-950/60 text-slate-100'
                      }`}
                    >
                      {editingMsgId === msg.id ? (
                        <div className="space-y-2 min-w-[260px] sm:min-w-[360px]">
                          <textarea
                            rows={2}
                            value={editingDraft}
                            onChange={(e) => setEditingDraft(e.target.value)}
                            aria-label="Edit message"
                            className={`w-full rounded-lg border px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none ${t.input}`}
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(null);
                                setEditingDraft('');
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${t.subCard}`}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={loading || !editingDraft.trim()}
                              onClick={() => handleSaveEditedMessage(msg.id)}
                              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-3 py-1 text-xs font-semibold text-white"
                            >
                              Send Edit
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {msg.attachmentLabel && (
                            <div className="mb-1.5 inline-block rounded bg-indigo-600/15 px-2 py-0.5 text-[10px] font-bold text-indigo-600">
                              {msg.attachmentLabel}
                            </div>
                          )}
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          <div className="mt-1.5 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              aria-label="Edit message"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditingDraft(msg.content);
                              }}
                              disabled={loading}
                              className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition ${t.muted} hover:text-indigo-600 disabled:opacity-40`}
                            >
                              Edit
                            </button>
                            <span className={`text-[10px] ${t.muted}`}>{msg.timestamp}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className={`w-full rounded-2xl border p-5 space-y-3 shadow-sm ${t.card}`}
                  >
                    <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2 ${t.border}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 text-[10px] font-bold text-white">
                          T
                        </span>
                        <span className={`text-xs font-bold ${t.heading}`}>Toffee AI</span>
                        {msg.mode && msg.mode !== 'Generic Co-Pilot' && (
                          <span className="rounded bg-indigo-600/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600">
                            {msg.mode}
                          </span>
                        )}
                        {msg.credits && typeof msg.credits.remaining_credits === 'number' && (
                          <span className={`text-[10px] ${t.muted}`}>
                            · {msg.credits.remaining_credits} Cr left
                          </span>
                        )}
                        <span className={`text-[10px] ${t.muted}`}>{msg.timestamp}</span>
                      </div>

                      <div className="relative flex items-center gap-1.5">
                        {speakingMsgId === msg.id ? (
                          <>
                            <button
                              type="button"
                              onClick={togglePauseSpeaking}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
                              title={isAudioPaused ? 'Resume reading' : 'Pause reading'}
                            >
                              <span>{isAudioPaused ? '▶ Resume' : '⏸ Pause'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={stopSpeaking}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                              title="Stop reading"
                            >
                              <span>⏹ Stop</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleSpeak(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            title="Listen aloud"
                          >
                            <span>🔊 Listen</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleCopyMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>{copiedId === msg.id ? '✓ Copied' : '📋 Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenMsgMenuId((curr) => (curr === msg.id ? null : msg.id))}
                          className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          aria-label="More message actions"
                          title="More actions"
                        >
                          ⋮
                        </button>
                        {openMsgMenuId === msg.id && (
                          <div className="absolute right-0 top-8 z-30 w-44 rounded-lg border border-slate-200 bg-white py-1 text-xs text-slate-700 shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMsgMenuId(null);
                                if (speakingMsgId === msg.id) {
                                  togglePauseSpeaking();
                                } else {
                                  handleToggleSpeak(msg.id, msg.content);
                                }
                              }}
                              className="flex w-full items-center justify-between px-3 py-1.5 text-left hover:bg-slate-50"
                            >
                              <span>
                                {speakingMsgId === msg.id
                                  ? isAudioPaused
                                    ? 'Resume audio'
                                    : 'Pause audio'
                                  : 'Listen aloud'}
                              </span>
                            </button>
                            {speakingMsgId === msg.id && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMsgMenuId(null);
                                  stopSpeaking();
                                }}
                                className="flex w-full items-center justify-between px-3 py-1.5 text-left text-rose-700 hover:bg-rose-50"
                              >
                                <span>Stop audio</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMsgMenuId(null);
                                void handleCopyMessage(msg.id, msg.content);
                              }}
                              className="flex w-full items-center justify-between px-3 py-1.5 text-left hover:bg-slate-50"
                            >
                              <span>Copy response</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMsgMenuId(null);
                                setPrompt(msg.content.slice(0, 240));
                              }}
                              className="flex w-full items-center justify-between px-3 py-1.5 text-left hover:bg-slate-50"
                            >
                              <span>Use as prompt</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={`max-w-none text-[14.5px] leading-relaxed ${t.body}`}>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => <h1 className={`text-base font-bold mt-4 mb-2 ${t.heading}`}>{children}</h1>,
                          h2: ({ children }) => <h2 className="text-sm font-bold text-indigo-500 mt-4 mb-2">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-sm font-semibold text-indigo-500 mt-3 mb-1.5">{children}</h3>,
                          strong: ({ children }) => <strong className={`font-semibold ${t.heading}`}>{children}</strong>,
                          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 my-2">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 my-2">{children}</ol>,
                          table: ({ children }) => (
                            <div className={`my-3 overflow-x-auto rounded-lg border ${t.border}`}>
                              <table className="w-full text-left text-xs border-collapse">{children}</table>
                            </div>
                          ),
                          thead: ({ children }) => (
                            <thead className={isLight ? 'bg-stone-100 text-stone-900' : 'bg-slate-800/90 text-indigo-200'}>
                              {children}
                            </thead>
                          ),
                          th: ({ children }) => <th className={`border-b px-3 py-2 font-semibold ${t.border}`}>{children}</th>,
                          td: ({ children }) => <td className={`border-b px-3 py-2 align-top ${t.border}`}>{children}</td>,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>

                    {msg.images && msg.images.length > 0 && (
                      <div className={`pt-3 border-t ${t.border}`}>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500 mb-2">
                          Cluster Visual References ({msg.images.length})
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {msg.images.map((img, idx) => {
                            const imgKey = `${msg.id}-${img.url}-${idx}`;
                            const hasFailed = Boolean(brokenImages[imgKey]);
                            return (
                              <a
                                key={imgKey}
                                href={img.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`group rounded-lg border overflow-hidden hover:border-indigo-500 transition ${t.subCard}`}
                              >
                                {hasFailed ? (
                                  <div className={`h-32 w-full flex items-center justify-center text-[11px] ${t.muted}`}>
                                    Preview unavailable
                                  </div>
                                ) : (
                                  <img
                                    src={img.url}
                                    alt={img.title}
                                    loading="lazy"
                                    onError={() =>
                                      setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                                    }
                                    className="h-32 w-full object-cover"
                                  />
                                )}
                                <div className="p-2">
                                  <p className={`text-[11px] font-semibold truncate ${t.heading}`}>{img.title}</p>
                                  <p className={`text-[10px] truncate ${t.muted}`}>{img.source}</p>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              {(loading || uploadingAsset) && (
                <div className="py-6 text-center text-xs font-semibold text-indigo-500 animate-pulse">
                  {uploadingAsset
                    ? 'Indexing file into Toffee Knowledge Vault...'
                    : `Running ${selectedMode} (${replyDepth === 'quick' ? 'Quick' : 'Detailed'})...`}
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {attachedAsset && (
              <div className={`mb-2 shrink-0 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${t.card}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="rounded bg-indigo-600/15 px-2 py-0.5 text-[11px] font-bold text-indigo-500 shrink-0">
                    {attachedAsset.kind === 'image' ? 'IMAGE' : 'DOC / PDF'} · P{attachedAsset.pillar}
                  </span>
                  <span className={`font-semibold truncate ${t.heading}`}>{attachedAsset.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedAsset(null)}
                  className="text-xs font-semibold text-red-500 hover:underline shrink-0"
                >
                  Remove
                </button>
              </div>
            )}

            {linkDrawerOpen && (
              <form onSubmit={handleIngestLinkSubmit} className={`mb-2 shrink-0 flex flex-wrap gap-2 rounded-xl border p-2.5 ${t.card}`}>
                <input
                  type="url"
                  required
                  value={linkUrlInput}
                  onChange={(e) => setLinkUrlInput(e.target.value)}
                  placeholder="Paste Google Drive spec link, YouTube runway URL, or brand link..."
                  className={`flex-1 min-w-[220px] rounded-lg border px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none ${t.input}`}
                />
                <button
                  type="submit"
                  disabled={uploadingAsset}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  {uploadingAsset ? 'Saving...' : 'Ingest Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setLinkDrawerOpen(false)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${t.subCard}`}
                >
                  Cancel
                </button>
              </form>
            )}

            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.txt,.csv,.md,.json,application/pdf,text/plain,text/csv"
              onChange={(e) => handleDirectFileUpload(e, 'document')}
              className="hidden"
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleDirectFileUpload(e, 'image')}
              className="hidden"
            />

            <form
              onSubmit={askToffee}
              className={`mb-4 w-full shrink-0 rounded-2xl border p-2 shadow-md space-y-1.5 ${t.card}`}
            >
              {(selectedMode !== 'Generic Co-Pilot' ||
                replyDepth !== 'quick' ||
                marketScope !== 'Domestic' ||
                segment !== 'D2C' ||
                selectedLanguage !== 'English') && (
                <div className="flex flex-wrap items-center gap-1.5 px-1 pt-0.5">
                  {selectedMode !== 'Generic Co-Pilot' && (
                    <button
                      type="button"
                      onClick={() => setSelectedMode('Generic Co-Pilot')}
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-600/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-600/25"
                    >
                      <span>{selectedMode}</span>
                      <span>×</span>
                    </button>
                  )}
                  {replyDepth !== 'quick' && (
                    <button
                      type="button"
                      onClick={() => setReplyDepth('quick')}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${t.subCard}`}
                    >
                      <span>Detailed</span>
                      <span>×</span>
                    </button>
                  )}
                  {(marketScope !== 'Domestic' || segment !== 'D2C') && (
                    <button
                      type="button"
                      onClick={() => {
                        setMarketScope('Domestic');
                        setSegment('D2C');
                      }}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${t.subCard}`}
                    >
                      <span>
                        {marketScope} · {segment}
                      </span>
                      <span>×</span>
                    </button>
                  )}
                  {selectedLanguage !== 'English' && (
                    <button
                      type="button"
                      onClick={() => setSelectedLanguage('English')}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${t.subCard}`}
                    >
                      <span>{selectedLanguage}</span>
                      <span>×</span>
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <div ref={plusMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label="Modes, files, and links"
                    title="Modes & Attachments"
                    aria-expanded={plusMenuOpen}
                    onClick={() => {
                      setPlusMenuOpen((prev) => !prev);
                      setTuneMenuOpen(false);
                    }}
                    disabled={loading || uploadingAsset}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base font-bold transition ${t.subCard} hover:border-indigo-500 disabled:opacity-50`}
                  >
                    +
                  </button>

                  {plusMenuOpen && (
                    <div
                      role="menu"
                      className={`absolute bottom-12 left-0 z-40 w-72 rounded-2xl border p-2 shadow-2xl space-y-1 ${t.card}`}
                    >
                      <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${t.muted}`}>
                        Locked Mode
                      </div>
                      {LOCKED_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setSelectedMode(m.id);
                            setPlusMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left transition ${
                            selectedMode === m.id
                              ? 'bg-indigo-600 text-white'
                              : t.pillInactive
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-xs font-semibold">{m.id}</div>
                            <div
                              className={`text-[10px] truncate ${
                                selectedMode === m.id ? 'text-indigo-100' : t.muted
                              }`}
                            >
                              {m.desc}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              selectedMode === m.id ? 'text-indigo-100' : t.muted
                            }`}
                          >
                            {m.tag}
                          </span>
                        </button>
                      ))}

                      <div className={`my-1 border-t ${t.border}`} />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPlusMenuOpen(false);
                          docInputRef.current?.click();
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${t.pillInactive}`}
                      >
                        <span>Upload Tech Pack / PDF / CSV</span>
                        <span className={`text-[10px] ${t.muted}`}>File</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPlusMenuOpen(false);
                          imageInputRef.current?.click();
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${t.pillInactive}`}
                      >
                        <span>Upload Garment / Swatch Photo</span>
                        <span className={`text-[10px] ${t.muted}`}>Image</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPlusMenuOpen(false);
                          setLinkDrawerOpen(true);
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${t.pillInactive}`}
                      >
                        <span>Add Drive / YouTube Link</span>
                        <span className={`text-[10px] ${t.muted}`}>URL</span>
                      </button>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={`Ask Toffee (${selectedMode} · ${replyDepth === 'quick' ? 'Quick' : 'Detailed'})...`}
                  className="flex-1 min-w-[140px] bg-transparent px-2 py-2 text-sm focus:outline-none"
                />

                <div ref={tuneMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label="Configure reply depth, market, segment, and language"
                    title="Reply Depth, Market & Language"
                    aria-expanded={tuneMenuOpen}
                    onClick={() => {
                      setTuneMenuOpen((prev) => !prev);
                      setPlusMenuOpen(false);
                    }}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${t.subCard} hover:border-indigo-500`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="4" x2="20" y1="21" y2="21" />
                      <line x1="4" x2="20" y1="14" y2="14" />
                      <line x1="4" x2="20" y1="7" y2="7" />
                      <circle cx="9" cy="7" r="2" />
                      <circle cx="15" cy="14" r="2" />
                      <circle cx="10" cy="21" r="2" />
                    </svg>
                  </button>

                  {tuneMenuOpen && (
                    <div
                      role="dialog"
                      aria-label="Toffee Query Settings"
                      className={`absolute bottom-12 right-0 z-40 w-72 rounded-2xl border p-3.5 shadow-2xl space-y-3 ${t.card}`}
                    >
                      <div>
                        <div className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${t.muted}`}>
                          Reply Depth
                        </div>
                        <div className={`grid grid-cols-2 rounded-xl border p-0.5 ${t.subCard}`}>
                          <button
                            type="button"
                            onClick={() => setReplyDepth('quick')}
                            className={`rounded-lg py-1 text-xs font-semibold transition ${
                              replyDepth === 'quick' ? 'bg-indigo-600 text-white' : t.pillInactive
                            }`}
                          >
                            Quick
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyDepth('detailed')}
                            className={`rounded-lg py-1 text-xs font-semibold transition ${
                              replyDepth === 'detailed' ? 'bg-indigo-600 text-white' : t.pillInactive
                            }`}
                          >
                            Detailed
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${t.muted}`}>
                          Market Scope
                        </div>
                        <div className={`grid grid-cols-2 rounded-xl border p-0.5 ${t.subCard}`}>
                          <button
                            type="button"
                            onClick={() => setMarketScope('Domestic')}
                            className={`rounded-lg py-1 text-xs font-semibold transition ${
                              marketScope === 'Domestic' ? 'bg-indigo-600 text-white' : t.pillInactive
                            }`}
                          >
                            Domestic
                          </button>
                          <button
                            type="button"
                            onClick={() => setMarketScope('Global')}
                            className={`rounded-lg py-1 text-xs font-semibold transition ${
                              marketScope === 'Global' ? 'bg-indigo-600 text-white' : t.pillInactive
                            }`}
                          >
                            Global
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="tune-segment-select"
                          className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${t.muted}`}
                        >
                          Business Segment ({marketScope})
                        </label>
                        <select
                          id="tune-segment-select"
                          value={segment}
                          onChange={(e) => setSegment(e.target.value)}
                          className={`w-full rounded-xl border px-2.5 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
                        >
                          {BUSINESS_SEGMENTS.map((seg) => (
                            <option key={seg} value={seg}>
                              {seg}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="tune-lang-select"
                          className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${t.muted}`}
                        >
                          Reply &amp; Listen Language
                        </label>
                        <select
                          id="tune-lang-select"
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className={`w-full rounded-xl border px-2.5 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
                        >
                          {LANGUAGE_OPTIONS.map((lang) => (
                            <option key={lang.label} value={lang.label}>
                              {lang.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="tune-role-select"
                          className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${t.muted}`}
                        >
                          Active Role
                        </label>
                        <select
                          id="tune-role-select"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          className={`w-full rounded-xl border px-2.5 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
                        >
                          <option>CEO &amp; Founder (AK)</option>
                          <option>COO - Ops &amp; Tiruppur (Akshay)</option>
                          <option>CTO - AI &amp; Data (Niranch)</option>
                          <option>Head of Design &amp; Tech Packs</option>
                          <option>Merchandiser &amp; Sourcing Lead</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {voiceSupported && (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    disabled={loading || uploadingAsset}
                    aria-label={listening ? 'Stop voice input' : 'Speak question'}
                    title={listening ? 'Recording... click to stop' : 'Speak (en-IN textile recognition)'}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition disabled:opacity-50 ${
                      listening
                        ? 'border-red-500 bg-red-600 text-white animate-pulse'
                        : `${t.subCard} hover:border-indigo-500`
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" x2="12" y1="19" y2="22" />
                    </svg>
                  </button>
                )}

                {listening && (
                  <button
                    type="button"
                    onClick={stopVoiceInput}
                    className="rounded-xl bg-red-600 hover:bg-red-500 px-3 py-2 text-xs font-semibold text-white transition whitespace-nowrap"
                  >
                    Stop Recording
                  </button>
                )}

                {loading ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    className="rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white transition whitespace-nowrap"
                  >
                    Stop
                  </button>
                ) : (
                  <button
                    type="submit"
                    aria-label="Send message to Toffee AI"
                    disabled={uploadingAsset || (!prompt.trim() && !attachedAsset)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition shrink-0"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="22" x2="11" y1="2" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                )}
              </div>
            </form>
          </main>
        </div>
      ) : (
        <div className="p-4">
          <VerifiedTrendsPanel
            trends={liveTrends}
            statusText={trendsStatus}
            genderFilter={genderFilter}
            onGenderChange={setGenderFilter}
            onRefresh={fetchTrends}
            onPinItem={handlePinItem}
            onOpenMoodboard={() => setShowMoodboard(true)}
            pinnedCount={pinnedItems.length}
            activeBoardTitle={activeBoardTitle}
          />
        </div>
      )}

      {showMoodboard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="moodboard-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className={`w-full max-w-2xl rounded-2xl border p-5 space-y-4 shadow-2xl ${t.card}`}>
            <div className={`flex items-center justify-between border-b pb-3 ${t.border}`}>
              <div>
                <h3 id="moodboard-modal-title" className={`text-sm font-bold ${t.heading}`}>
                  Capsule Moodboard ({pinnedItems.length} Pinned)
                </h3>
                <p className={`text-xs ${t.muted}`}>{activeBoardTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoodboard(false)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${t.subCard}`}
              >
                Close
              </button>
            </div>

            {pinnedItems.length === 0 ? (
              <p className={`py-10 text-center text-xs ${t.muted}`}>
                No garments pinned yet. Open Trend Radar and click &ldquo;+ Pin&rdquo; on any garment to add it here.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
                {pinnedItems.map((item, idx) => (
                  <div key={getTrendKey(item, idx)} className={`rounded-lg border p-2 space-y-1.5 ${t.subCard}`}>
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.trend_title || item.title || 'Pinned garment'}
                        className="h-28 w-full object-cover rounded"
                      />
                    )}
                    <p className={`text-xs font-semibold truncate ${t.heading}`}>
                      {item.trend_title || item.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => handlePinItem(item)}
                      className="text-[11px] font-semibold text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setPinnedItems([])}
                disabled={pinnedItems.length === 0}
                className={`text-xs font-semibold disabled:opacity-40 ${t.muted}`}
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={handleSendMoodboardToToffee}
                disabled={pinnedItems.length === 0 || loading}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white"
              >
                Send Moodboard to Toffee AI
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        [data-f360-theme="warm"] [data-verified-trends-panel] {
          background-color: #fffdf9 !important;
          color: #1c1917 !important;
          border-color: #d6cfc2 !important;
        }
        [data-f360-theme="ivory"] [data-verified-trends-panel] {
          background-color: #ffffff !important;
          color: #18181b !important;
          border-color: #e4e0d5 !important;
        }
        [data-f360-theme="amber"] [data-verified-trends-panel] {
          background-color: #1f160b !important;
          color: #fef3c7 !important;
          border-color: rgba(146, 64, 14, 0.6) !important;
        }
      `}</style>
    </div>
  );
}