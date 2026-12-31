import { NextRequest, NextResponse } from 'next/server';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';

type IngestChannel = 'brain_dump' | 'youtube' | 'social_mvp' | 'n8n_multi_platform' | 'master_kb';
type TargetScope = 'tenant_vault' | 'core_knowledge';

export type SourcePlatform =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'pinterest'
  | 'arena'
  | 'cosmos'
  | 'milanote'
  | 'lemon8'
  | 'vogue_runway'
  | 'tag_walk'
  | '1granary'
  | 'showstudio'
  | 'substack'
  | 'tiktok'
  | 'xiaohongshu'
  | 'depop'
  | 'grailed'
  | 'tumblr'
  | 'behance'
  | 'dribbble'
  | 'premiere_vision'
  | 'textile_exchange'
  | 'indiamart'
  | 'alibaba'
  | 'shopify_lookbooks'
  | 'ltk'
  | 'shopmy'
  | 'brain_dump'
  | 'pdf_book'
  | 'other';

export type ChannelTier =
  | 'RUNWAY_INTEL'
  | 'TECHNICAL_CRAFT'
  | 'COMMERCIAL_D2C'
  | 'VISUAL_MOODBOARD'
  | 'SUPPLY_CHAIN_SOURCING';

export type TargetModule =
  | 'TOFFEE_KNOWLEDGE_BASE'
  | 'TWINKLE_MOODBOARDS'
  | 'TWINKLE_TREND_RADAR'
  | 'ALGO_CREATIVE_STUDIO';

export type SourceTier =
  | 'TENANT_PRIVATE_SOP'
  | 'VERIFIED_PILLAR_RULE'
  | 'TECHNICAL_MASTER_KB'
  | 'CURATED_CHANNEL_SIGNAL';

interface IngestRequestBody {
  channel?: IngestChannel | string;
  target_scope?: TargetScope;
  organization_id?: string;
  user_id?: string;
  title?: string;
  raw_text?: string;
  content_text?: string;
  url?: string;
  source_url?: string;
  source_platform?: SourcePlatform | string;
  channel_handle?: string;
  channel_tier?: ChannelTier | string;
  target_module?: TargetModule | string;
  source_tier?: SourceTier | string;
  media_urls?: string[];
  tags?: string[];
  ingested_at?: string;
  pillar_number?: number;
  sub_domain?: string;
  persona_tags?: string[];
  source_type?: 'SOP' | 'Formula' | 'Book' | 'Video_Transcript' | 'Standard' | 'VLM_Rubric';
  image_base64?: string;
  image_mime_type?: string;
  skip_llm_structuring?: boolean;
}

interface StructuredRuleOutput {
  title: string;
  pillar_number: number;
  sub_domain: string;
  persona_tags: string[];
  source_type: 'SOP' | 'Formula' | 'Book' | 'Video_Transcript' | 'Standard' | 'VLM_Rubric';
  summary_content: string;
  rules: {
    if_condition: string;
    then_action: string;
    formula_or_metric: string;
    exception_or_guardrail: string;
  };
}

const VALID_SOURCE_TYPES = new Set([
  'SOP',
  'Formula',
  'Book',
  'Video_Transcript',
  'Standard',
  'VLM_Rubric',
]);

const VALID_PLATFORMS = new Set<string>([
  'youtube',
  'instagram',
  'facebook',
  'pinterest',
  'arena',
  'cosmos',
  'milanote',
  'lemon8',
  'vogue_runway',
  'tag_walk',
  '1granary',
  'showstudio',
  'substack',
  'tiktok',
  'xiaohongshu',
  'depop',
  'grailed',
  'tumblr',
  'behance',
  'dribbble',
  'premiere_vision',
  'textile_exchange',
  'indiamart',
  'alibaba',
  'shopify_lookbooks',
  'ltk',
  'shopmy',
  'brain_dump',
  'pdf_book',
  'other',
]);

const VALID_CHANNEL_TIERS = new Set<string>([
  'RUNWAY_INTEL',
  'TECHNICAL_CRAFT',
  'COMMERCIAL_D2C',
  'VISUAL_MOODBOARD',
  'SUPPLY_CHAIN_SOURCING',
]);

const VALID_TARGET_MODULES = new Set<string>([
  'TOFFEE_KNOWLEDGE_BASE',
  'TWINKLE_MOODBOARDS',
  'TWINKLE_TREND_RADAR',
  'ALGO_CREATIVE_STUDIO',
]);

const VALID_SOURCE_TIERS = new Set<string>([
  'TENANT_PRIVATE_SOP',
  'VERIFIED_PILLAR_RULE',
  'TECHNICAL_MASTER_KB',
  'CURATED_CHANNEL_SIGNAL',
]);

const PROVENANCE_PRIORITY: Record<SourceTier, number> = {
  TENANT_PRIVATE_SOP: 100,
  VERIFIED_PILLAR_RULE: 90,
  TECHNICAL_MASTER_KB: 80,
  CURATED_CHANNEL_SIGNAL: 60,
};

const MAX_FILE_BYTES = 100 * 1024 * 1024;
const DRIVE_DOWNLOAD_TIMEOUT_MS = 120000;

function normalizePlatform(raw?: string, url?: string): SourcePlatform {
  const candidate = (raw || '').trim().toLowerCase();
  if (VALID_PLATFORMS.has(candidate)) return candidate as SourcePlatform;

  const lowerUrl = (url || '').toLowerCase();
  if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) return 'youtube';
  if (lowerUrl.includes('instagram.com')) return 'instagram';
  if (lowerUrl.includes('facebook.com') || lowerUrl.includes('fb.watch')) return 'facebook';
  if (lowerUrl.includes('pinterest.')) return 'pinterest';
  if (lowerUrl.includes('are.na')) return 'arena';
  if (lowerUrl.includes('cosmos.so')) return 'cosmos';
  if (lowerUrl.includes('milanote.com')) return 'milanote';
  if (lowerUrl.includes('lemon8')) return 'lemon8';
  if (lowerUrl.includes('vogue.com')) return 'vogue_runway';
  if (lowerUrl.includes('tag-walk.com')) return 'tag_walk';
  if (lowerUrl.includes('substack.com')) return 'substack';
  if (lowerUrl.includes('tiktok.com')) return 'tiktok';
  if (lowerUrl.includes('xiaohongshu.com')) return 'xiaohongshu';
  if (lowerUrl.includes('behance.net')) return 'behance';
  if (lowerUrl.includes('dribbble.com')) return 'dribbble';
  if (lowerUrl.includes('indiamart.com')) return 'indiamart';
  if (lowerUrl.includes('alibaba.com')) return 'alibaba';

  return 'other';
}

function normalizeChannelTier(raw?: string): ChannelTier {
  const upper = (raw || '').trim().toUpperCase();
  return VALID_CHANNEL_TIERS.has(upper) ? (upper as ChannelTier) : 'COMMERCIAL_D2C';
}

function normalizeTargetModule(raw?: string, platform?: SourcePlatform): TargetModule {
  const upper = (raw || '').trim().toUpperCase();
  if (VALID_TARGET_MODULES.has(upper)) return upper as TargetModule;

  if (platform === 'arena' || platform === 'pinterest' || platform === 'tumblr') {
    return 'TWINKLE_MOODBOARDS';
  }
  if (
    platform === 'cosmos' ||
    platform === 'vogue_runway' ||
    platform === 'tag_walk' ||
    platform === 'lemon8' ||
    platform === 'instagram' ||
    platform === 'tiktok' ||
    platform === 'xiaohongshu'
  ) {
    return 'TWINKLE_TREND_RADAR';
  }
  if (platform === 'milanote' || platform === 'behance' || platform === 'dribbble') {
    return 'ALGO_CREATIVE_STUDIO';
  }
  return 'TOFFEE_KNOWLEDGE_BASE';
}

function resolveSourceTier(
  rawTier: string | undefined,
  targetScope: TargetScope,
  channel: string
): SourceTier {
  const upper = (rawTier || '').trim().toUpperCase();
  if (VALID_SOURCE_TIERS.has(upper)) return upper as SourceTier;
  if (targetScope === 'tenant_vault') return 'TENANT_PRIVATE_SOP';
  if (channel === 'master_kb') return 'TECHNICAL_MASTER_KB';
  return 'CURATED_CHANNEL_SIGNAL';
}

function computeDedupHash(params: {
  sourceUrl?: string;
  title?: string;
  contentText: string;
  partIndex?: number;
}): string {
  const baseKey = params.sourceUrl?.trim()
    ? `url:${params.sourceUrl.trim().toLowerCase()}|part:${params.partIndex ?? 0}`
    : `text:${(params.title || '').trim().toLowerCase()}|${params.contentText
        .trim()
        .slice(0, 2000)
        .toLowerCase()}|part:${params.partIndex ?? 0}`;

  return createHash('sha256').update(baseKey).digest('hex');
}

function getAdminOrAnonSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function isValidUuid(value?: string): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
}

function assertWithinMaxFileSize(byteLength: number): void {
  if (byteLength > MAX_FILE_BYTES) {
    const sizeMb = (byteLength / (1024 * 1024)).toFixed(2);
    throw new Error(`File size (${sizeMb} MB) exceeds the 100 MB limit.`);
  }
}

function extractGoogleDriveFileId(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!/drive\.google\.com|docs\.google\.com/i.test(trimmed)) return null;

  const filePathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (filePathMatch?.[1]) return filePathMatch[1];

  const docPathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (docPathMatch?.[1]) return docPathMatch[1];

  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (queryIdMatch?.[1]) return queryIdMatch[1];

  return null;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&#x3d;/gi, '=')
    .replace(/&#61;/gi, '=')
    .replace(/&quot;/g, '"');
}

function parseFileNameFromDisposition(disposition: string, fallbackId: string): string {
  const utf8NameMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  const plainNameMatch = disposition.match(/filename="?([^";]+)"?/i);
  if (utf8NameMatch?.[1]) {
    try {
      return decodeURIComponent(utf8NameMatch[1]).trim();
    } catch {
      return utf8NameMatch[1].trim();
    }
  }
  if (plainNameMatch?.[1]) {
    return plainNameMatch[1].trim();
  }
  return `drive-${fallbackId}.pdf`;
}

async function downloadSharedGoogleDriveFile(fileId: string): Promise<{
  buffer: Buffer;
  fileName: string;
  contentType: string;
}> {
  const userAgent =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const candidateUrls = [
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}&confirm=t`,
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
  ];

  let lastError = 'Unable to download file from Google Drive.';

  for (const url of candidateUrls) {
    try {
      let res = await fetch(url, {
        headers: { 'User-Agent': userAgent },
        redirect: 'follow',
        signal: AbortSignal.timeout(DRIVE_DOWNLOAD_TIMEOUT_MS),
      });

      if (!res.ok) {
        lastError = `Google Drive returned HTTP ${res.status} for ${url}.`;
        continue;
      }

      let contentType = (res.headers.get('content-type') || '').toLowerCase();
      let disposition = res.headers.get('content-disposition') || '';

      if (contentType.includes('text/html')) {
        const html = await res.text();
        if (/ServiceLogin|accounts\.google\.com/i.test(html) && !/download-form/i.test(html)) {
          throw new Error(
            'Google Drive file requires sign-in. Share the file as "Anyone with the link -> Viewer".'
          );
        }

        const actionMatch = html.match(/<form[^>]+id="download-form"[^>]+action="([^"]+)"/i);
        const hrefMatch = html.match(/href="(\/(?:uc|download)\?export=download[^"]+)"/i);

        let nextUrl = '';
        if (actionMatch?.[1]) {
          const baseAction = decodeHtmlEntities(actionMatch[1]);
          const params = new URLSearchParams();
          const inputRegex = /<input[^>]+type="hidden"[^>]*>/gi;
          let inputTag: RegExpExecArray | null;
          while ((inputTag = inputRegex.exec(html)) !== null) {
            const nameMatch = inputTag[0].match(/name="([^"]+)"/i);
            const valMatch = inputTag[0].match(/value="([^"]*)"/i);
            if (nameMatch?.[1]) {
              params.set(nameMatch[1], decodeHtmlEntities(valMatch?.[1] || ''));
            }
          }
          if (!params.has('id')) params.set('id', fileId);
          if (!params.has('export')) params.set('export', 'download');
          if (!params.has('confirm')) params.set('confirm', 't');
          nextUrl = `${baseAction}?${params.toString()}`;
        } else if (hrefMatch?.[1]) {
          const pathPart = decodeHtmlEntities(hrefMatch[1]);
          nextUrl = pathPart.startsWith('http')
            ? pathPart
            : `https://drive.google.com${pathPart}`;
        }

        if (nextUrl) {
          res = await fetch(nextUrl, {
            headers: { 'User-Agent': userAgent },
            redirect: 'follow',
            signal: AbortSignal.timeout(DRIVE_DOWNLOAD_TIMEOUT_MS),
          });
          if (!res.ok) {
            lastError = `Confirmed Drive download returned HTTP ${res.status}.`;
            continue;
          }
          contentType = (res.headers.get('content-type') || '').toLowerCase();
          disposition = res.headers.get('content-disposition') || '';
        }

        if (contentType.includes('text/html')) {
          lastError =
            'Google Drive returned an HTML confirmation page instead of binary PDF bytes.';
          continue;
        }
      }

      const arrayBuffer = await res.arrayBuffer();
      assertWithinMaxFileSize(arrayBuffer.byteLength);

      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length === 0) {
        lastError = 'Downloaded file from Google Drive was empty (0 bytes).';
        continue;
      }

      const fileName = parseFileNameFromDisposition(disposition, fileId);
      return { buffer, fileName, contentType };
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('exceeds the 100 MB limit')) {
        throw err;
      }
      lastError = err instanceof Error ? err.message : lastError;
    }
  }

  throw new Error(lastError);
}

async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const pdfModule = (await import('pdf-parse')) as unknown as {
    PDFParse?: new (opts: { data: Buffer | Uint8Array }) => {
      getText: () => Promise<{ text?: string }>;
      destroy?: () => Promise<void>;
    };
    default?: ((buf: Buffer) => Promise<{ text?: string }>) & {
      PDFParse?: new (opts: { data: Buffer | Uint8Array }) => {
        getText: () => Promise<{ text?: string }>;
        destroy?: () => Promise<void>;
      };
    };
  };

  const ParserClass = pdfModule.PDFParse || pdfModule.default?.PDFParse;
  if (typeof ParserClass === 'function') {
    const parser = new ParserClass({ data: buffer });
    try {
      const result = await parser.getText();
      return (result?.text || '').trim();
    } finally {
      if (typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {});
      }
    }
  }

  if (typeof pdfModule.default === 'function') {
    const result = await pdfModule.default(buffer);
    return (result?.text || '').trim();
  }

  throw new Error('Unable to initialize PDF parser.');
}

function splitTextIntoChunks(text: string, chunkSize = 6000): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!cleaned) return [];
  if (cleaned.length <= chunkSize) return [cleaned];

  const chunks: string[] = [];
  let cursor = 0;

  while (cursor < cleaned.length) {
    let end = Math.min(cursor + chunkSize, cleaned.length);
    if (end < cleaned.length) {
      const paraBreak = cleaned.lastIndexOf('\n\n', end);
      const sentenceBreak = cleaned.lastIndexOf('. ', end);
      if (paraBreak > cursor + chunkSize * 0.6) {
        end = paraBreak;
      } else if (sentenceBreak > cursor + chunkSize * 0.6) {
        end = sentenceBreak + 1;
      }
    }
    const slice = cleaned.slice(cursor, end).trim();
    if (slice) chunks.push(slice);
    cursor = Math.max(end, cursor + 1);
  }

  return chunks;
}

async function generateEmbedding(text: string): Promise<number[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'xxxxxx') return null;

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'models/text-embedding-004',
          content: { parts: [{ text: text.slice(0, 8000) }] },
        }),
        signal: AbortSignal.timeout(20000),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const values = data?.embedding?.values;
    return Array.isArray(values) && values.length === 768 ? values : null;
  } catch {
    return null;
  }
}

async function structureWithGemini(params: {
  channel: string;
  platform: SourcePlatform;
  rawText: string;
  url?: string;
  title?: string;
  pillarNumber?: number;
  subDomain?: string;
  personaTags?: string[];
  sourceType?: string;
  imageBase64?: string;
  imageMimeType?: string;
  skipLlmStructuring?: boolean;
}): Promise<StructuredRuleOutput> {
  const defaultPillar =
    params.pillarNumber && params.pillarNumber >= 1 && params.pillarNumber <= 12
      ? params.pillarNumber
      : 7;

  const defaultSourceType: StructuredRuleOutput['source_type'] =
    params.sourceType && VALID_SOURCE_TYPES.has(params.sourceType)
      ? (params.sourceType as StructuredRuleOutput['source_type'])
      : params.platform === 'youtube' || params.channel === 'youtube'
        ? 'Video_Transcript'
        : params.imageBase64
          ? 'VLM_Rubric'
          : 'SOP';

  const trimmedText = params.rawText.trim();

  const fallback: StructuredRuleOutput = {
    title:
      params.title?.trim() ||
      `${params.platform.toUpperCase()} Rule — ${trimmedText.slice(0, 56) || 'Apparel Note'}`,
    pillar_number: defaultPillar,
    sub_domain: params.subDomain?.trim() || 'fashion_supply_chain',
    persona_tags:
      params.personaTags && params.personaTags.length > 0
        ? params.personaTags
        : ['brand_owner', 'garment_factory', 'designer'],
    source_type: defaultSourceType,
    summary_content: trimmedText.slice(0, 12000),
    rules: {
      if_condition: `Ingested via ${params.platform}${params.url ? ` (${params.url})` : ''}`,
      then_action: trimmedText.slice(0, 1000),
      formula_or_metric: 'Verify against deterministic calculator / AQL / GSM / SAM rules',
      exception_or_guardrail: 'Respect tenant org_id isolation and explicit visual request rules',
    },
  };

  if (params.skipLlmStructuring) return fallback;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'xxxxxx') return fallback;

  const prompt = [
    'You are Toffee, the fiber-to-consumer fashion supply-chain knowledge structurer for Algowear Tex.',
    'Convert the incoming document/social/technical content into a single clean JSON object with keys:',
    'title (string), pillar_number (integer 1-12), sub_domain (string), persona_tags (string array),',
    'source_type ("SOP"|"Formula"|"Book"|"Video_Transcript"|"Standard"|"VLM_Rubric"),',
    'summary_content (comprehensive technical summary preserving concrete numbers, stats, tolerances, and rules in plain text, no LaTeX),',
    'rules ({ if_condition, then_action, formula_or_metric, exception_or_guardrail }).',
    `Platform: ${params.platform} (Channel: ${params.channel})`,
    params.title ? `Document Title: ${params.title}` : '',
    params.url ? `Source URL: ${params.url}` : '',
    `Input Text:\n${trimmedText.slice(0, 28000)}`,
    'Return ONLY valid JSON without markdown fences.',
  ]
    .filter(Boolean)
    .join('\n');

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];

  if (params.imageBase64) {
    const cleanBase64 = params.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    parts.push({
      inlineData: {
        mimeType: params.imageMimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!res.ok) return fallback;
    const data = await res.json();
    const rawOutput =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || '')
        .join('')
        .trim() || '';

    const jsonMatch = rawOutput.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;

    const parsed = JSON.parse(jsonMatch[0]) as Partial<StructuredRuleOutput>;
    const pillar =
      typeof parsed.pillar_number === 'number' &&
      parsed.pillar_number >= 1 &&
      parsed.pillar_number <= 12
        ? Math.round(parsed.pillar_number)
        : fallback.pillar_number;

    const sourceType =
      parsed.source_type && VALID_SOURCE_TYPES.has(parsed.source_type)
        ? (parsed.source_type as StructuredRuleOutput['source_type'])
        : fallback.source_type;

    return {
      title:
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim()
          : fallback.title,
      pillar_number: pillar,
      sub_domain:
        typeof parsed.sub_domain === 'string' && parsed.sub_domain.trim()
          ? parsed.sub_domain.trim()
          : fallback.sub_domain,
      persona_tags:
        Array.isArray(parsed.persona_tags) && parsed.persona_tags.length > 0
          ? parsed.persona_tags.map(String)
          : fallback.persona_tags,
      source_type: sourceType,
      summary_content:
        typeof parsed.summary_content === 'string' && parsed.summary_content.trim()
          ? parsed.summary_content.trim()
          : fallback.summary_content,
      rules: {
        if_condition:
          typeof parsed.rules?.if_condition === 'string'
            ? parsed.rules.if_condition
            : fallback.rules.if_condition,
        then_action:
          typeof parsed.rules?.then_action === 'string'
            ? parsed.rules.then_action
            : fallback.rules.then_action,
        formula_or_metric:
          typeof parsed.rules?.formula_or_metric === 'string'
            ? parsed.rules.formula_or_metric
            : fallback.rules.formula_or_metric,
        exception_or_guardrail:
          typeof parsed.rules?.exception_or_guardrail === 'string'
            ? parsed.rules.exception_or_guardrail
            : fallback.rules.exception_or_guardrail,
      },
    };
  } catch {
    return fallback;
  }
}

async function parseIncomingRequest(
  req: NextRequest
): Promise<IngestRequestBody & { extracted_preview?: string; resolved_file_name?: string }> {
  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    const file = formData.get('file');
    const channelRaw = String(formData.get('channel') || 'brain_dump').trim();

    const targetScopeRaw = String(formData.get('target_scope') || 'core_knowledge');
    const target_scope: TargetScope =
      targetScopeRaw === 'tenant_vault' ? 'tenant_vault' : 'core_knowledge';

    const pillarRaw = Number(formData.get('pillar_number') || 7);
    const titleInput = String(formData.get('title') || '').trim();
    const notesInput = String(
      formData.get('raw_text') || formData.get('content_text') || ''
    ).trim();
    const urlInput = String(formData.get('source_url') || formData.get('url') || '').trim();
    const orgId = String(formData.get('organization_id') || '').trim();
    const userId = String(formData.get('user_id') || '').trim();
    const sourcePlatformInput = String(formData.get('source_platform') || '').trim();
    const channelHandleInput = String(formData.get('channel_handle') || '').trim();
    const channelTierInput = String(formData.get('channel_tier') || '').trim();
    const targetModuleInput = String(formData.get('target_module') || '').trim();
    const sourceTierInput = String(formData.get('source_tier') || '').trim();
    const sourceTypeInput = String(
      formData.get('source_type') || ''
    ).trim() as IngestRequestBody['source_type'];

    let extractedText = notesInput;
    let imageBase64: string | undefined;
    let imageMimeType: string | undefined;
    let resolvedTitle = titleInput;
    let resolvedFileName: string | undefined;

    if (file instanceof File && file.size > 0) {
      assertWithinMaxFileSize(file.size);

      const fileName = file.name || 'uploaded-document';
      resolvedFileName = fileName;
      if (!resolvedTitle) {
        resolvedTitle = fileName.replace(/\.[^/.]+$/, '');
      }

      const arrayBuffer = await file.arrayBuffer();
      assertWithinMaxFileSize(arrayBuffer.byteLength);
      const buffer = Buffer.from(arrayBuffer);

      const lowerName = fileName.toLowerCase();
      const mime = (file.type || '').toLowerCase();

      if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/.test(lowerName)) {
        imageBase64 = buffer.toString('base64');
        imageMimeType = mime || 'image/jpeg';
        extractedText =
          notesInput ||
          `Analyze uploaded garment/swatch image "${fileName}" for fabric structure, silhouette construction, seam details, trims, and merchandising category.`;
      } else if (mime === 'application/pdf' || lowerName.endsWith('.pdf')) {
        const pdfText = await extractTextFromPdfBuffer(buffer);
        if (!pdfText) {
          throw new Error(
            'No selectable text found in this PDF (it may be a scanned image PDF). Try uploading a page screenshot or text-based PDF.'
          );
        }
        extractedText = notesInput ? `${notesInput}\n\n${pdfText}` : pdfText;
      } else {
        const plainText = buffer.toString('utf-8').trim();
        extractedText = notesInput ? `${notesInput}\n\n${plainText}` : plainText;
      }
    }

    return {
      channel: channelRaw || 'brain_dump',
      target_scope,
      organization_id: orgId || undefined,
      user_id: userId || undefined,
      title: resolvedTitle || undefined,
      raw_text: extractedText,
      url: urlInput || undefined,
      source_url: urlInput || undefined,
      source_platform: sourcePlatformInput || undefined,
      channel_handle: channelHandleInput || undefined,
      channel_tier: channelTierInput || undefined,
      target_module: targetModuleInput || undefined,
      source_tier: sourceTierInput || undefined,
      pillar_number: Number.isFinite(pillarRaw) ? pillarRaw : 7,
      source_type: sourceTypeInput || 'Book',
      image_base64: imageBase64,
      image_mime_type: imageMimeType,
      extracted_preview: extractedText.slice(0, 4000),
      resolved_file_name: resolvedFileName,
    };
  }

  const jsonBody = (await req.json()) as IngestRequestBody;
  const resolvedUrl = (jsonBody.source_url || jsonBody.url || '').trim();
  const resolvedText = (jsonBody.content_text || jsonBody.raw_text || '').trim();

  if (resolvedUrl) {
    if (/drive\.google\.com\/drive\/folders\//i.test(resolvedUrl)) {
      throw new Error(
        'You pasted a Google Drive folder link. Paste an individual shared Google Drive file link (/file/d/...) up to 100 MB.'
      );
    }

    const driveFileId = extractGoogleDriveFileId(resolvedUrl);
    if (driveFileId) {
      const downloaded = await downloadSharedGoogleDriveFile(driveFileId);
      const lowerName = downloaded.fileName.toLowerCase();
      const cleanTitle = downloaded.fileName.replace(/\.[^/.]+$/, '');

      if (
        downloaded.contentType.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif)$/.test(lowerName)
      ) {
        return {
          ...jsonBody,
          url: resolvedUrl,
          source_url: resolvedUrl,
          title: jsonBody.title || cleanTitle,
          raw_text:
            resolvedText ||
            `Analyze shared Google Drive garment/swatch image "${downloaded.fileName}".`,
          source_type: 'VLM_Rubric',
          image_base64: downloaded.buffer.toString('base64'),
          image_mime_type: downloaded.contentType || 'image/jpeg',
          resolved_file_name: downloaded.fileName,
        };
      }

      let extractedText = '';
      if (downloaded.contentType.includes('pdf') || lowerName.endsWith('.pdf')) {
        extractedText = await extractTextFromPdfBuffer(downloaded.buffer);
      } else {
        extractedText = downloaded.buffer.toString('utf-8').trim();
      }

      if (!extractedText) {
        throw new Error(
          `Downloaded "${downloaded.fileName}" from Google Drive, but no selectable text was found inside it.`
        );
      }

      const combinedText = resolvedText ? `${resolvedText}\n\n${extractedText}` : extractedText;
      return {
        ...jsonBody,
        url: resolvedUrl,
        source_url: resolvedUrl,
        title: jsonBody.title || cleanTitle,
        raw_text: combinedText,
        source_type: jsonBody.source_type || 'Book',
        extracted_preview: extractedText.slice(0, 4000),
        resolved_file_name: downloaded.fileName,
      };
    }
  }

  if (resolvedText) {
    const byteLength = Buffer.byteLength(resolvedText, 'utf-8');
    assertWithinMaxFileSize(byteLength);
  }

  return {
    ...jsonBody,
    url: resolvedUrl || undefined,
    source_url: resolvedUrl || undefined,
    raw_text: resolvedText,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await parseIncomingRequest(req);
    const url = (body.source_url || body.url || '').trim();
    const rawText = (body.content_text || body.raw_text || '').trim();
    const sourcePlatform = normalizePlatform(body.source_platform || body.channel, url);
    const channel = (body.channel || sourcePlatform || 'n8n_multi_platform').trim();
    const channelTier = normalizeChannelTier(body.channel_tier);
    const targetModule = normalizeTargetModule(body.target_module, sourcePlatform);
    const mediaUrls = Array.isArray(body.media_urls)
      ? body.media_urls.map(String).filter(Boolean)
      : [];
    const tags = Array.isArray(body.tags) ? body.tags.map(String).filter(Boolean) : [];
    const ingestedAt = body.ingested_at || new Date().toISOString();

    if (!rawText && !url && !body.image_base64) {
      return NextResponse.json(
        { error: 'Provide a PDF/document, image, content_text/raw_text, or source_url to ingest.' },
        { status: 400 }
      );
    }

    const effectiveText =
      rawText ||
      `Source URL (${sourcePlatform}): ${url}. Extract actionable apparel supply-chain rules, design signals, and merchandising takeaways.`;

    const targetScope: TargetScope =
      body.target_scope === 'tenant_vault' ? 'tenant_vault' : 'core_knowledge';

    const sourceTier = resolveSourceTier(body.source_tier, targetScope, channel);
    const provenancePriority = PROVENANCE_PRIORITY[sourceTier];

    const orgId = body.organization_id?.trim() || '';
    if (targetScope === 'tenant_vault' && !isValidUuid(orgId)) {
      return NextResponse.json(
        {
          error:
            'A valid UUID organization_id is required when saving to tenant_vault.',
        },
        { status: 400 }
      );
    }

    const supabase = getAdminOrAnonSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase environment variables are missing on server.' },
        { status: 500 }
      );
    }

    // SHA-256 Deduplication Check before LLM structuring & vector embedding
    const rootDedupHash = computeDedupHash({
      sourceUrl: url || undefined,
      title: body.title,
      contentText: effectiveText,
      partIndex: 0,
    });

    if (targetScope === 'core_knowledge') {
      const { data: existingCore } = await supabase
        .from('toffee_core_knowledge')
        .select('id, title, pillar_number')
        .contains('structured_rules', { dedup_hash: rootDedupHash })
        .limit(1);

      if (Array.isArray(existingCore) && existingCore.length > 0) {
        return NextResponse.json({
          ok: true,
          deduplicated: true,
          dedup_hash: rootDedupHash,
          scope: 'core_knowledge',
          source_platform: sourcePlatform,
          target_module: targetModule,
          chunks_saved: 0,
          record: existingCore[0],
        });
      }
    } else {
      const { data: existingVault } = await supabase
        .from('toffee_tenant_vault')
        .select('id, organization_id, doc_category, title')
        .eq('organization_id', orgId)
        .contains('metadata', { dedup_hash: rootDedupHash })
        .limit(1);

      if (Array.isArray(existingVault) && existingVault.length > 0) {
        return NextResponse.json({
          ok: true,
          deduplicated: true,
          dedup_hash: rootDedupHash,
          scope: 'tenant_vault',
          source_platform: sourcePlatform,
          target_module: targetModule,
          chunks_saved: 0,
          record: existingVault[0],
        });
      }
    }

    const structured = await structureWithGemini({
      channel,
      platform: sourcePlatform,
      rawText: effectiveText,
      url: url || undefined,
      title: body.title,
      pillarNumber: body.pillar_number,
      subDomain: body.sub_domain,
      personaTags: body.persona_tags,
      sourceType: body.source_type,
      imageBase64: body.image_base64,
      imageMimeType: body.image_mime_type,
      skipLlmStructuring: body.skip_llm_structuring,
    });

    const chunks = splitTextIntoChunks(effectiveText, 6000);
    const activeChunks = chunks.length > 0 ? chunks : [structured.summary_content];

    if (targetScope === 'core_knowledge') {
      const savedRecords: Array<{ id: string; pillar_number: number; title: string }> = [];
      const batchSize = 6;

      for (let start = 0; start < activeChunks.length; start += batchSize) {
        const batchSlice = activeChunks.slice(start, start + batchSize);

        const rowsToInsert = await Promise.all(
          batchSlice.map(async (chunkText, offset) => {
            const i = start + offset;
            const chunkDedupHash =
              i === 0
                ? rootDedupHash
                : computeDedupHash({
                    sourceUrl: url || undefined,
                    title: structured.title,
                    contentText: chunkText,
                    partIndex: i,
                  });

            const chunkBody =
              i === 0 ? `${structured.summary_content}\n\n${chunkText}` : chunkText;
            const chunkTitle =
              activeChunks.length > 1
                ? `${structured.title} [Part ${i + 1}/${activeChunks.length}]`
                : structured.title;
            const embeddingText = `[${targetModule} | ${sourcePlatform} | ${channelTier}] ${chunkTitle}\nPillar ${structured.pillar_number} (${structured.sub_domain})\n${chunkBody}`;
            const embedding = await generateEmbedding(embeddingText);

            return {
              pillar_number: structured.pillar_number,
              sub_domain: structured.sub_domain,
              persona_tags: structured.persona_tags,
              source_type: structured.source_type,
              title: chunkTitle,
              content: chunkBody,
              structured_rules: {
                ...structured.rules,
                channel,
                source_platform: sourcePlatform,
                source_url: url || null,
                channel_handle: body.channel_handle || null,
                channel_tier: channelTier,
                target_module: targetModule,
                source_tier: sourceTier,
                provenance_priority: provenancePriority,
                media_urls: mediaUrls,
                tags,
                ingested_at: ingestedAt,
                dedup_hash: chunkDedupHash,
                part_index: i + 1,
                total_parts: activeChunks.length,
              },
              embedding,
            };
          })
        );

        const { data, error } = await supabase
          .from('toffee_core_knowledge')
          .insert(rowsToInsert)
          .select('id, pillar_number, title');

        if (error) {
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
        if (Array.isArray(data)) {
          savedRecords.push(...data);
        }
      }

      return NextResponse.json({
        ok: true,
        deduplicated: false,
        dedup_hash: rootDedupHash,
        scope: 'core_knowledge',
        channel,
        source_platform: sourcePlatform,
        channel_tier: channelTier,
        target_module: targetModule,
        source_tier: sourceTier,
        provenance_priority: provenancePriority,
        chunks_saved: savedRecords.length,
        file_name: body.resolved_file_name || structured.title,
        record: savedRecords[0] || null,
        structured,
        extracted_preview: body.extracted_preview || structured.summary_content.slice(0, 4000),
      });
    }

    const embeddingText = `[${targetModule} | ${sourcePlatform} | ${channelTier}] ${structured.title}\nPillar ${structured.pillar_number} (${structured.sub_domain})\n${structured.summary_content}\nIF: ${structured.rules.if_condition}\nTHEN: ${structured.rules.then_action}`;
    const embedding = await generateEmbedding(embeddingText);

    const { data, error } = await supabase
      .from('toffee_tenant_vault')
      .insert({
        organization_id: orgId,
        doc_category: sourcePlatform || channel,
        title: structured.title,
        content: structured.summary_content,
        metadata: {
          pillar_number: structured.pillar_number,
          sub_domain: structured.sub_domain,
          persona_tags: structured.persona_tags,
          source_type: structured.source_type,
          source_platform: sourcePlatform,
          source_url: url || null,
          channel_handle: body.channel_handle || null,
          channel_tier: channelTier,
          target_module: targetModule,
          source_tier: sourceTier,
          provenance_priority: provenancePriority,
          media_urls: mediaUrls,
          tags,
          ingested_at: ingestedAt,
          dedup_hash: rootDedupHash,
          created_by: body.user_id || null,
          rules: structured.rules,
        },
        embedding,
      })
      .select('id, organization_id, doc_category, title')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      deduplicated: false,
      dedup_hash: rootDedupHash,
      scope: 'tenant_vault',
      channel,
      source_platform: sourcePlatform,
      channel_tier: channelTier,
      target_module: targetModule,
      source_tier: sourceTier,
      provenance_priority: provenancePriority,
      chunks_saved: 1,
      file_name: body.resolved_file_name || structured.title,
      record: data,
      structured,
      extracted_preview: body.extracted_preview || structured.summary_content.slice(0, 4000),
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected error in /api/toffee/ingest';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}