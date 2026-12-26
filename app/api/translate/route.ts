import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

async function translateBatchWithGemini(
  ai: GoogleGenAI,
  entries: [string, string][]
): Promise<Record<string, string> | null> {
  if (entries.length === 0) return {};
  const payload = Object.fromEntries(entries);

  const prompt = `Translate the values of the following JSON object from Turkish to natural, accurate English. Keep the exact same JSON keys and return ONLY a valid JSON object without markdown formatting or extra text. Preserve proper nouns like "Gençlik Atlası" and "Muş".\n\n${JSON.stringify(payload)}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = response.text
    ?.trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!rawText) return null;
  return JSON.parse(rawText);
}

async function translateWithGemini(texts: Record<string, string>): Promise<Record<string, string> | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY tanımlı değil.");
    return null;
  }

  const nonEmptyEntries = Object.entries(texts)
    .map(([k, v]) => [k, String(v || "").trim()] as [string, string])
    .filter(([, v]) => v.length > 0);

  if (nonEmptyEntries.length === 0) return {};

  try {
    const ai = new GoogleGenAI({ apiKey });
    const merged: Record<string, string> = {};

    // Uzun metinlerde JSON kesilmesini önlemek için 12'şerli parçalara böl
    const chunkSize = 12;
    for (let i = 0; i < nonEmptyEntries.length; i += chunkSize) {
      const chunk = nonEmptyEntries.slice(i, i + chunkSize);
      const parsed = await translateBatchWithGemini(ai, chunk);
      if (parsed) {
        Object.assign(merged, parsed);
      }
    }

    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(texts)) {
      const clean = String(v || "").trim();
      result[k] = clean ? (typeof merged[k] === "string" && merged[k].trim() ? merged[k].trim() : clean) : "";
    }
    return result;
  } catch (err) {
    console.error("Gemini translate hatası:", err);
    return null;
  }
}

async function translateWithMyMemory(clean: string): Promise<string | null> {
  if (clean.length > 450) return null;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=tr|en`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    const out = data?.responseData?.translatedText;
    if (typeof out === "string" && out.trim() && !out.includes("MYMEMORY WARNING")) {
      return out.trim();
    }
    return null;
  } catch {
    return null;
  }
}

async function translateWithGoogleGtx(clean: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0].map((part: any) => part?.[0] || "").join("").trim();
      return joined || null;
    }
    return null;
  } catch {
    return null;
  }
}

async function translateSingleFallback(text: string): Promise<string> {
  const clean = String(text || "").trim();
  if (!clean) return "";

  const gtx = await translateWithGoogleGtx(clean);
  if (gtx && gtx.toLowerCase() !== clean.toLowerCase()) return gtx;

  const mm = await translateWithMyMemory(clean);
  if (mm) return mm;

  return gtx || clean;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const texts: Record<string, string> = body?.texts || {};

    const geminiResult = await translateWithGemini(texts);
    if (geminiResult) {
      return NextResponse.json({ translations: geminiResult, provider: "gemini" });
    }

    const entries = Object.entries(texts);
    const translations: Record<string, string> = {};
    await Promise.all(
      entries.map(async ([key, val]) => {
        translations[key] = await translateSingleFallback(val);
      })
    );

    return NextResponse.json({ translations, provider: "fallback" });
  } catch (err) {
    console.error("Translate API genel hata:", err);
    return NextResponse.json({ translations: {} }, { status: 200 });
  }
}