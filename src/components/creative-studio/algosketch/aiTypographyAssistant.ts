import { TextCurvePreset } from "./typographyPathOps";

export interface AiTypographyConcept {
  id: string;
  placement: "CHEST_GRAPHIC" | "BACK_GRAPHIC" | "NECKBAND_LABEL" | "SLEEVE_HIT";
  headline: string;
  subline: string;
  curvePreset: TextCurvePreset;
  recommendedFontSize: number;
  letterSpacingPx: number;
  printTechnique: string;
}

const FALLBACK_CONCEPTS: AiTypographyConcept[] = [
  {
    id: "ai-typo-varsity",
    placement: "CHEST_GRAPHIC",
    headline: "ALGOWEAR STUDIO",
    subline: "EST. TIRUPPUR • KNIT LAB",
    curvePreset: "ARCH_UP",
    recommendedFontSize: 18,
    letterSpacingPx: 2.5,
    printTechnique: "High-Density Puff Screen Print",
  },
  {
    id: "ai-typo-neck",
    placement: "NECKBAND_LABEL",
    headline: "240 GSM SUPIMA COTTON • SIZE M",
    subline: "WASH COLD • DO NOT TUMBLE DRY",
    curvePreset: "NECKBAND_CURVE",
    recommendedFontSize: 9,
    letterSpacingPx: 1.2,
    printTechnique: "Soft-Hand Neck Transfer Print",
  },
  {
    id: "ai-typo-back",
    placement: "BACK_GRAPHIC",
    headline: "SLOW CRAFT • MICRO BATCH 050",
    subline: "ENGINEERED FOR DAILY LOUNGE",
    curvePreset: "WAVE",
    recommendedFontSize: 20,
    letterSpacingPx: 3.0,
    printTechnique: "Water-Based Discharge Print",
  },
];

export async function generateApparelTypographyConcepts(
  styleName: string,
  category: string,
  brief: string
): Promise<AiTypographyConcept[]> {
  try {
    const res = await fetch("/api/algosketch/typography-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ styleName, category, brief }),
    });
    if (!res.ok) return FALLBACK_CONCEPTS;
    const data = (await res.json()) as { concepts?: AiTypographyConcept[] };
    if (Array.isArray(data.concepts) && data.concepts.length > 0) {
      return data.concepts;
    }
    return FALLBACK_CONCEPTS;
  } catch {
    return FALLBACK_CONCEPTS;
  }
}
