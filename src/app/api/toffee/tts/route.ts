import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

interface LanguageConfig {
  edgeVoice?: string;
  mmsIso?: string;
  gttsLang?: string;
}

const ALL_14_LANGUAGES: Record<string, LanguageConfig> = {
  English: { edgeVoice: "en-IN-NeerjaNeural", gttsLang: "en" },
  Tamil: { edgeVoice: "ta-IN-PallaviNeural", gttsLang: "ta" },
  Hindi: { edgeVoice: "hi-IN-SwaraNeural", gttsLang: "hi" },
  Kannada: { edgeVoice: "kn-IN-SapnaNeural", gttsLang: "kn" },
  Dzongkha: { mmsIso: "dzo" },
  Assamese: { edgeVoice: "as-IN-YashicaNeural", gttsLang: "as" },
  Bengali: { edgeVoice: "bn-IN-TanishaaNeural", gttsLang: "bn" },
  Bodo: { mmsIso: "brx" },
  "Meitei (Manipuri)": { mmsIso: "mni" },
  Mizo: { mmsIso: "lus", gttsLang: "lus" },
  Khasi: { mmsIso: "kha" },
  Garo: { mmsIso: "grt" },
  Kokborok: { mmsIso: "trp" },
  Nepali: { edgeVoice: "ne-NP-HemkalaNeural", gttsLang: "ne" },
};

function cleanErrorMessage(raw: string): string {
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
}

function pcm16ToWav(
  pcmBuffer: Buffer,
  sampleRate = 24000,
  channels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function splitSpeechChunks(text: string, maxChunkLen = 180): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const parts = normalized.split(/(?<=[।.!?\n,;:])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of parts) {
    if (!part.trim()) continue;
    if (part.length > maxChunkLen) {
      if (current) {
        chunks.push(current.trim());
        current = "";
      }
      for (let i = 0; i < part.length; i += maxChunkLen) {
        chunks.push(part.slice(i, i + maxChunkLen).trim());
      }
      continue;
    }
    const candidate = current ? `${current} ${part}` : part;
    if (candidate.length <= maxChunkLen) {
      current = candidate;
    } else {
      if (current) chunks.push(current.trim());
      current = part;
    }
  }
  if (current) chunks.push(current.trim());
  return chunks.slice(0, 6);
}

async function synthesizeWithEdgeTts(text: string, voiceName: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);

  const chunks: Buffer[] = [];
  const streamPromise = (async () => {
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  })();

  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error("Edge TTS timed out."));
    }, 5000);
  });

  try {
    return await Promise.race([streamPromise, timeoutPromise]);
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

async function synthesizeWithGoogleTranslateTts(text: string, langCode: string): Promise<Buffer> {
  const chunks = splitSpeechChunks(text, 180);
  const audioParts: Buffer[] = [];

  for (const chunk of chunks) {
    const params = new URLSearchParams({
      ie: "UTF-8",
      q: chunk,
      tl: langCode,
      client: "tw-ob",
    });
    const url = `https://translate.google.com/translate_tts?${params.toString()}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) {
      throw new Error(`Translate TTS HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 0) {
      audioParts.push(buf);
    }
  }

  return Buffer.concat(audioParts);
}

async function synthesizeWithMetaMms(text: string, isoCode: string): Promise<Buffer> {
  const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY || "";
  if (!hfToken) {
    throw new Error(`Add HF_TOKEN to .env.local for Meta MMS (${isoCode}).`);
  }
  const modelId = `facebook/mms-tts-${isoCode}`;
  const url = `https://router.huggingface.co/hf-inference/models/${modelId}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "audio/flac",
      Authorization: `Bearer ${hfToken}`,
    },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({ inputs: text }),
  });
  if (!res.ok) {
    throw new Error(`Meta MMS (${isoCode}) HTTP ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function synthesizeWithGeminiFallback(
  text: string,
  language: string
): Promise<{ buf: Buffer; mime: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return null;
  const prompt = `Read aloud in ${language}:\n\n${text}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(9000),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
        },
      },
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> };
    }>;
  };
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part?.inlineData?.data) return null;
  const raw = Buffer.from(part.inlineData.data, "base64");
  const mime = part.inlineData.mimeType || "audio/L16;rate=24000";
  if (mime.includes("wav") || mime.includes("mp3") || mime.includes("ogg")) {
    return { buf: raw, mime };
  }
  return { buf: pcm16ToWav(raw, 24000), mime: "audio/wav" };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; language?: string };
    const cleanText = String(body.text || "").trim().slice(0, 900);
    const language = String(body.language || "English").trim();

    if (!cleanText) {
      return NextResponse.json(
        { ok: false, error: "No text provided for speech playback." },
        { status: 400 }
      );
    }

    const cfg = ALL_14_LANGUAGES[language] || ALL_14_LANGUAGES.English;
    const errors: string[] = [];

    if (cfg.edgeVoice) {
      try {
        const edgeBuf = await synthesizeWithEdgeTts(cleanText, cfg.edgeVoice);
        if (edgeBuf.length > 0) {
          return new NextResponse(new Uint8Array(edgeBuf), {
            status: 200,
            headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
          });
        }
      } catch (err: unknown) {
        errors.push(err instanceof Error ? err.message : "Edge TTS failed");
      }
    }

    if (cfg.gttsLang) {
      try {
        const gttsBuf = await synthesizeWithGoogleTranslateTts(cleanText, cfg.gttsLang);
        if (gttsBuf.length > 0) {
          return new NextResponse(new Uint8Array(gttsBuf), {
            status: 200,
            headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
          });
        }
      } catch (err: unknown) {
        errors.push(err instanceof Error ? err.message : "Translate TTS failed");
      }
    }

    if (cfg.mmsIso) {
      try {
        const mmsBuf = await synthesizeWithMetaMms(cleanText, cfg.mmsIso);
        if (mmsBuf.length > 0) {
          return new NextResponse(new Uint8Array(mmsBuf), {
            status: 200,
            headers: { "Content-Type": "audio/flac", "Cache-Control": "no-store" },
          });
        }
      } catch (err: unknown) {
        errors.push(err instanceof Error ? err.message : "Meta MMS failed");
      }
    }

    const gemAudio = await synthesizeWithGeminiFallback(cleanText, language);
    if (gemAudio && gemAudio.buf.length > 0) {
      return new NextResponse(new Uint8Array(gemAudio.buf), {
        status: 200,
        headers: { "Content-Type": gemAudio.mime, "Cache-Control": "no-store" },
      });
    }

    const detail = errors.length > 0 ? ` (${cleanErrorMessage(errors[0])})` : "";
    return NextResponse.json(
      { ok: false, error: `Could not synthesize ${language} speech right now${detail}.` },
      { status: 502 }
    );
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "Unexpected error synthesizing speech.";
    return NextResponse.json({ ok: false, error: cleanErrorMessage(rawMsg) }, { status: 502 });
  }
}