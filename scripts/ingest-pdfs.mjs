import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createClient } from '@supabase/supabase-js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

function loadEnvLocal(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal(path.resolve(process.cwd(), '.env.local'));

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return fallback;
}

const BASE_DIR = getArg('--dir', 'F:\\AlgowearStudio\\knowledge_ingest');
const INBOX_DIR = path.join(BASE_DIR, 'inbox');
const PROCESSED_DIR = path.join(BASE_DIR, 'processed');
const FAILED_DIR = path.join(BASE_DIR, 'failed');

const TARGET_SCOPE = getArg('--scope', 'core_knowledge');
const ORG_ID = getArg('--org', null);
const DEFAULT_PILLAR = Math.min(12, Math.max(1, Number(getArg('--pillar', '6')) || 6));
const SOURCE_TYPE = getArg('--source', 'Book');
const CHUNK_SIZE = 3200;
const CHUNK_OVERLAP = 250;

const VALID_SOURCE_TYPES = new Set([
  'SOP',
  'Formula',
  'Book',
  'Video_Transcript',
  'Standard',
  'VLM_Rubric',
]);

if (!VALID_SOURCE_TYPES.has(SOURCE_TYPE)) {
  console.error(`Invalid --source "${SOURCE_TYPE}".`);
  process.exit(1);
}

if (TARGET_SCOPE === 'tenant_vault' && !ORG_ID) {
  console.error('Error: --org <ORGANIZATION_UUID> is required when --scope tenant_vault is used.');
  process.exit(1);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Error: Missing NEXT_PUBLIC_SUPABASE_URL or Supabase key in .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
});

function cleanExtractedText(raw) {
  return raw
    .replace(/\u0000/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitIntoChunks(text, size = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const lastPeriod = text.lastIndexOf('.', end);
      if (lastPeriod > start + size * 0.6) {
        end = lastPeriod + 1;
      }
    }
    const slice = text.slice(start, end).trim();
    if (slice.length >= 120) {
      chunks.push(slice);
    }
    if (end >= text.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function structureChunk(chunkText, fileName, chunkIndex, totalChunks) {
  const fallback = {
    title: `${path.parse(fileName).name} — Part ${chunkIndex + 1}/${totalChunks}`,
    pillar_number: DEFAULT_PILLAR,
    sub_domain: 'apparel_technical_reference',
    persona_tags: ['brand_owner', 'garment_factory', 'designer'],
    summary_content: chunkText,
    rules: {
      if_condition: `Reference from ${fileName} (part ${chunkIndex + 1})`,
      then_action: chunkText.slice(0, 400),
      formula_or_metric: 'Apply standard apparel engineering tolerances',
      exception_or_guardrail: 'Verify against buyer tech pack and AQL standard',
    },
  };

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'xxxxxx') {
    return fallback;
  }

  const prompt = [
    'You are Toffee, the fiber-to-consumer fashion supply-chain knowledge extractor.',
    'Convert this document excerpt into a single JSON object with exact keys:',
    'title (string), pillar_number (integer 1-12), sub_domain (string), persona_tags (string array),',
    'summary_content (clean technical summary in plain text, no LaTeX),',
    'rules ({ if_condition, then_action, formula_or_metric, exception_or_guardrail }).',
    `Document: ${fileName} (Part ${chunkIndex + 1} of ${totalChunks})`,
    `Default Pillar Hint: ${DEFAULT_PILLAR}`,
    `Excerpt:\n${chunkText}`,
    'Return ONLY valid JSON.',
  ].join('\n');

  for (const model of ['gemini-3.8-flash', 'gemini-2.5-flash']) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': GEMINI_API_KEY,
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.15, maxOutputTokens: 1200 },
          }),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const raw =
        data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() || '';
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) continue;
      const parsed = JSON.parse(match[0]);

      const pillar =
        typeof parsed.pillar_number === 'number' &&
        parsed.pillar_number >= 1 &&
        parsed.pillar_number <= 12
          ? Math.round(parsed.pillar_number)
          : DEFAULT_PILLAR;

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
        summary_content:
          typeof parsed.summary_content === 'string' && parsed.summary_content.trim()
            ? parsed.summary_content.trim()
            : fallback.summary_content,
        rules: {
          if_condition: parsed.rules?.if_condition || fallback.rules.if_condition,
          then_action: parsed.rules?.then_action || fallback.rules.then_action,
          formula_or_metric: parsed.rules?.formula_or_metric || fallback.rules.formula_or_metric,
          exception_or_guardrail:
            parsed.rules?.exception_or_guardrail || fallback.rules.exception_or_guardrail,
        },
      };
    } catch {
      // try next model
    }
  }

  return fallback;
}

async function embedText(text) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'xxxxxx') return null;
  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          model: 'models/text-embedding-004',
          content: { parts: [{ text: text.slice(0, 3000) }] },
        }),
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

async function processSinglePdf(filePath) {
  const fileName = path.basename(filePath);
  console.log(`\n[Toffee Ingest] Reading: ${fileName}`);

  const buffer = fs.readFileSync(filePath);
  const parsedPdf = await pdfParse(buffer);
  const cleanText = cleanExtractedText(parsedPdf.text || '');

  if (cleanText.length < 120) {
    throw new Error('Extracted PDF text is empty or scanned image-only (needs OCR first).');
  }

  const chunks = splitIntoChunks(cleanText);
  console.log(`[Toffee Ingest] ${fileName}: ${parsedPdf.numpages} pages -> ${chunks.length} chunks`);

  let insertedCount = 0;

  for (let i = 0; i < chunks.length; i++) {
    const structured = await structureChunk(chunks[i], fileName, i, chunks.length);
    const embedding = await embedText(
      `${structured.title}\nPillar ${structured.pillar_number}\n${structured.summary_content}`
    );

    if (TARGET_SCOPE === 'tenant_vault') {
      const { error } = await supabase.from('toffee_tenant_vault').insert({
        organization_id: ORG_ID,
        doc_category: 'pdf_sop',
        title: structured.title,
        content: structured.summary_content,
        metadata: {
          pillar_number: structured.pillar_number,
          sub_domain: structured.sub_domain,
          persona_tags: structured.persona_tags,
          source_type: SOURCE_TYPE,
          source_file: fileName,
          chunk_index: i + 1,
          total_chunks: chunks.length,
          rules: structured.rules,
        },
        embedding,
      });
      if (error) throw new Error(`Supabase insert error (chunk ${i + 1}): ${error.message}`);
    } else {
      const { error } = await supabase.from('toffee_core_knowledge').insert({
        pillar_number: structured.pillar_number,
        sub_domain: structured.sub_domain,
        persona_tags: structured.persona_tags,
        source_type: SOURCE_TYPE,
        title: structured.title,
        content: structured.summary_content,
        structured_rules: {
          ...structured.rules,
          source_file: fileName,
          chunk_index: i + 1,
          total_chunks: chunks.length,
        },
        embedding,
      });
      if (error) throw new Error(`Supabase insert error (chunk ${i + 1}): ${error.message}`);
    }

    insertedCount++;
    process.stdout.write(`  -> Chunk ${i + 1}/${chunks.length} saved\r`);
    await sleep(350);
  }

  console.log(`\n[Toffee Ingest] Completed ${fileName}: ${insertedCount} chunks stored.`);
}

async function main() {
  for (const dir of [INBOX_DIR, PROCESSED_DIR, FAILED_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const pdfFiles = fs
    .readdirSync(INBOX_DIR)
    .filter((f) => f.toLowerCase().endsWith('.pdf'))
    .map((f) => path.join(INBOX_DIR, f));

  if (pdfFiles.length === 0) {
    console.log(`[Toffee Ingest] No PDF files found in ${INBOX_DIR}`);
    return;
  }

  console.log(`[Toffee Ingest] Found ${pdfFiles.length} PDF(s) in ${INBOX_DIR}`);

  for (const filePath of pdfFiles) {
    const fileName = path.basename(filePath);
    try {
      await processSinglePdf(filePath);
      fs.renameSync(filePath, path.join(PROCESSED_DIR, `${Date.now()}_${fileName}`));
    } catch (err) {
      console.error(`[Toffee Ingest] Failed ${fileName}:`, err.message);
      fs.renameSync(filePath, path.join(FAILED_DIR, `${Date.now()}_${fileName}`));
    }
  }
}

main();
