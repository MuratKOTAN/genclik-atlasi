import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function escapeHtml(str: string) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(dateVal: string | undefined, isEn: boolean) {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleString(isEn ? "en-US" : "tr-TR", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function isAdminRequest(req: Request): Promise<boolean> {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return false;

  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/^["']|["']$/g, "").trim();
  const supabaseUrl = rawUrl.startsWith("http") ? rawUrl : "https://azgwhnmdxleclkubngvw.supabase.co";
  const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").replace(/^["']|["']$/g, "").trim();
  const supabaseKey = rawKey || "sb_publishable_gppyCSBCceeinFCgaPP-ow_LG0mVrg_";

  const client = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  return !error && Boolean(data?.user);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const type = String(body?.type || "");
    const to = String(body?.to || "").trim();
    const fullName = String(body?.fullName || "").trim();
    const eventTitle = String(body?.eventTitle || "Etkinlik").trim();
    const eventDate = body?.eventDate ? String(body.eventDate) : "";
    const location = String(body?.location || "").trim();
    const isEn = body?.lang === "en";

    if (!["received", "approved", "rejected"].includes(type)) {
      return NextResponse.json({ sent: false, error: "Gecersiz mail tipi." }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json({ sent: false, error: "Gecersiz e-posta adresi." }, { status: 400 });
    }

    // Onay ve ret maillerini sadece giris yapmis yonetici gonderebilsin
    if (type === "approved" || type === "rejected") {
      const ok = await isAdminRequest(req);
      if (!ok) {
        return NextResponse.json({ sent: false, error: "Yetkisiz islem." }, { status: 401 });
      }
    }

    const user = (process.env.GMAIL_USER || "").replace(/^["']|["']$/g, "").trim();
    const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/^["']|["']$/g, "").replace(/\s+/g, "");
    if (!user || !pass) {
      return NextResponse.json({ sent: false, error: "GMAIL_USER veya GMAIL_APP_PASSWORD tanimli degil." }, { status: 200 });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    const safeName = escapeHtml(fullName || (isEn ? "Participant" : "Katılımcı"));
    const safeTitle = escapeHtml(eventTitle);
    const safeDate = escapeHtml(formatDate(eventDate, isEn));
    const safeLoc = escapeHtml(location);

    let subject = "";
    let heading = "";
    let headerColor = "#0D3B66";
    let badgeBg = "#E0F2FE";
    let badgeText = "#0D3B66";
    let badgeLabel = "";
    let messageHtml = "";

    if (type === "received") {
      subject = isEn
        ? `Application Received: ${eventTitle}`
        : `Başvurunuz Alınmıştır: ${eventTitle}`;
      heading = isEn ? "We Received Your Application" : "Başvurunuz Alınmıştır";
      badgeLabel = isEn ? "Under Review" : "Değerlendirmede";
      messageHtml = isEn
        ? `<p>Hello <strong>${safeName}</strong>,</p>
           <p>Your registration for <strong>${safeTitle}</strong> has been received and is currently under review by our team.</p>
           <p>We will notify you by e-mail once your application has been evaluated.</p>`
        : `<p>Merhaba <strong>${safeName}</strong>,</p>
           <p><strong>${safeTitle}</strong> etkinliği için yaptığınız başvuru başarıyla alınmıştır ve ekibimiz tarafından değerlendirilmektedir.</p>
           <p>Değerlendirme sonucu size e-posta ile bildirilecektir.</p>`;
    } else if (type === "approved") {
      headerColor = "#15803D";
      badgeBg = "#DCFCE7";
      badgeText = "#166534";
      subject = `Başvurunuz Onaylandı: ${eventTitle}`;
      heading = "Tebrikler! Başvurunuz Onaylandı";
      badgeLabel = "Onaylandı";
      messageHtml = `<p>Merhaba <strong>${safeName}</strong>,</p>
        <p><strong>${safeTitle}</strong> etkinliği için yaptığınız başvuru <strong>onaylanmıştır</strong>.</p>
        <p>Sizi aramızda görmekten mutluluk duyarız! Gerekli detaylar için bizimle iletişime geçebilirsiniz.</p>`;
    } else {
      headerColor = "#B91C1C";
      badgeBg = "#FEE2E2";
      badgeText = "#991B1B";
      subject = `Başvuru Sonucu: ${eventTitle}`;
      heading = "Başvuru Değerlendirme Sonucu";
      badgeLabel = "Onaylanmadı";
      messageHtml = `<p>Merhaba <strong>${safeName}</strong>,</p>
        <p><strong>${safeTitle}</strong> etkinliğine yaptığınız başvuru, bu dönem kontenjan/değerlendirme süreci nedeniyle maalesef <strong>onaylanamamıştır</strong>.</p>
        <p>İlginiz için çok teşekkür eder, bir sonraki etkinliklerimizde sizi aramızda görmeyi dileriz.</p>`;
    }

    const detailRows = (safeDate || safeLoc)
      ? `<div style="margin:16px 0;padding:12px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;color:#334155;">
          ${safeDate ? `<div style="margin-bottom:4px;"><strong>Tarih:</strong> ${safeDate}</div>` : ""}
          ${safeLoc ? `<div><strong>Yer:</strong> ${safeLoc}</div>` : ""}
        </div>`
      : "";

    const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F1F5F9;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
      <div style="background:${headerColor};padding:20px 24px;color:#FFFFFF;">
        <div style="font-size:12px;opacity:0.9;letter-spacing:0.5px;">GENÇLİK ATLASI DERNEĞİ</div>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:bold;">${heading}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeBg};color:${badgeText};font-size:12px;font-weight:bold;margin-bottom:12px;">${badgeLabel}</span>
        ${messageHtml}
        ${detailRows}
        <hr style="border:none;border-top:1px solid #E2E8F0;margin:20px 0;" />
        <p style="margin:0;font-size:12px;color:#64748B;">Gençlik Atlası Derneği • genclikatlasi.org.tr</p>
      </div>
    </div>
  </body>
</html>`;

    await transporter.sendMail({
      from: `"Gençlik Atlası Derneği" <${user}>`,
      to,
      subject,
      html,
    });

    return NextResponse.json({ sent: true });
  } catch (err: any) {
    console.error("event-email hatasi:", err);
    return NextResponse.json({ sent: false, error: err?.message || "Mail gonderilemedi." }, { status: 500 });
  }
}
