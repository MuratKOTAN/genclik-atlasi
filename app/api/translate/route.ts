import { NextResponse } from "next/server";

async function translateSingle(text: string): Promise<string> {
  const clean = String(text || "").trim();
  if (!clean) return "";
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return clean;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((part: any) => part?.[0] || "").join("").trim() || clean;
    }
    return clean;
  } catch {
    return clean;
  }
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
