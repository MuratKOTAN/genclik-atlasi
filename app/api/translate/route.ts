import { NextResponse } from "next/server";

async function translateWithMyMemory(clean: string): Promise<string | null> {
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

async function translateSingle(text: string): Promise<string> {
  const clean = String(text || "").trim();
  if (!clean) return "";

  // 1. Öncelik: Google GTX (User-Agent ile)
  const gtx = await translateWithGoogleGtx(clean);
  if (gtx && gtx.toLowerCase() !== clean.toLowerCase()) return gtx;

  // 2. Yedek: MyMemory API (Vercel sunucularında genellikle engellenmez)
  const mm = await translateWithMyMemory(clean);
  if (mm) return mm;

  return gtx || clean;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const texts: Record<string, string> = body?.texts || {};
    const entries = Object.entries(texts);
    const translations: Record<string, string> = {};

    await Promise.all(
      entries.map(async ([key, val]) => {
        translations[key] = await translateSingle(val);
      })
    );

    return NextResponse.json({ translations });
  } catch {
    return NextResponse.json({ translations: {} }, { status: 200 });
  }
}
