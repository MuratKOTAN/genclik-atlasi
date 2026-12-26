$file = "app\page.tsx"
if (!(Test-Path $file)) { Write-Error "app\page.tsx bulunamadi!"; exit 1 }

Copy-Item $file "$file.bak" -Force
Write-Host "Yedek olusturuldu: $file.bak" -ForegroundColor Cyan

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$content = [System.IO.File]::ReadAllText((Resolve-Path $file), $utf8NoBom)
$content = $content -replace "`r`n", "`n"

$replacements = @(
  @{
    Name = "1. useRef import"
    Old  = 'import { useEffect, useState } from "react";'
    New  = 'import { useEffect, useRef, useState } from "react";'
  },
  @{
    Name = "2. pickEn, dynamicEn ve localizedCorp"
    Old  = '  const isEn = lang === "en";
  const trText = (val: any) => {
    const s = String(val || "").trim();
    if (!isEn) return s;
    if (EN_TEXT_MAP[s]) return EN_TEXT_MAP[s];
    const lower = s.toLocaleLowerCase("tr-TR");
    const foundKey = Object.keys(EN_TEXT_MAP).find((k) => k.toLocaleLowerCase("tr-TR") === lower);
    if (foundKey) return EN_TEXT_MAP[foundKey];
    const wordMap: Record<string, string> = {
      "kültür": "Culture", "sanat": "Arts", "doğa": "Nature", "spor": "Sports",
      "teknoloji": "Technology", "teknolji": "Technology", "inovasyon": "Innovation",
      "gençlik": "Youth", "ulusal": "National", "uluslararası": "International",
      "eğitim": "Education", "gelişim": "Development", "sosyal": "Social",
      "sorumluluk": "Responsibility", "kamp": "Camp", "atölye": "Workshop",
      "etkinlik": "Event", "etkinliği": "Event", "yarışma": "Competition",
      "proje": "Project", "projesi": "Project", "gezi": "Trip", "ve": "&"
    };
    const words = lower.split(/\s+/);
    if (words.some((w) => wordMap[w])) {
      return words.map((w) => wordMap[w] || (w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
    }
    return s;
  };
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [dbGallery, setDbGallery] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [corporateItems, setCorporateItems] = useState<any[]>([]);
  const localizedCorp = corporateItems.map((item) => {
    if (!isEn) return item;
    const tr = EN_CORP_BY_ID[item.id];
    return tr ? { ...item, ...tr } : item;
  });'
    New  = '  const isEn = lang === "en";
  const [dynamicEn, setDynamicEn] = useState<Record<string, string>>({});
  const requestedTextsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    try {
      const cached = localStorage.getItem("ga_en_cache_v1");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object") setDynamicEn(parsed);
      }
    } catch {}
  }, []);

  const trText = (val: any) => {
    const s = String(val || "").trim();
    if (!isEn || !s) return s;
    if (dynamicEn[s]) return dynamicEn[s];
    if (EN_TEXT_MAP[s]) return EN_TEXT_MAP[s];
    const lower = s.toLocaleLowerCase("tr-TR");
    const foundKey = Object.keys(EN_TEXT_MAP).find((k) => k.toLocaleLowerCase("tr-TR") === lower);
    if (foundKey) return EN_TEXT_MAP[foundKey];
    if (s === "Muş, Türkiye" || s === "Muş / Türkiye") return "Muş, Turkey";
    if (s === "Muş / Merkez") return "Muş / Center";
    return s;
  };

  const pickEn = (enVal: any, trVal: any) => {
    const tr = String(trVal || "").trim();
    const en = String(enVal || "").trim();
    if (!isEn) return tr;
    if (en && en !== tr) return en;
    return trText(tr);
  };

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [dbGallery, setDbGallery] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [corporateItems, setCorporateItems] = useState<any[]>([]);
  const localizedCorp = corporateItems.map((item) => {
    if (!isEn) return item;
    const staticTr = EN_CORP_BY_ID[item.id];
    const validDbEn = (enVal: any, trVal: any) => {
      const e = String(enVal || "").trim();
      const t = String(trVal || "").trim();
      return e && e !== t ? e : "";
    };
    return {
      ...item,
      title: validDbEn(item.title_en, item.title) || staticTr?.title || trText(item.title),
      subtitle: validDbEn(item.subtitle_en, item.subtitle) || staticTr?.subtitle || trText(item.subtitle),
      content: validDbEn(item.content_en, item.content) || staticTr?.content || trText(item.content),
      link_text: validDbEn(item.link_text_en, item.link_text) || staticTr?.link_text || trText(item.link_text || "Detayları İncele"),
    };
  });'
  },
  @{
    Name = "3. Otomatik Gemini runtime ceviri useEffect"
    Old  = '  useEffect(() => {
    fetchData();
  }, []);'
    New  = '  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isEn) return;

    const candidates = new Set<string>();
    const addIfMissing = (trVal: any, enVal?: any) => {
      const tr = String(trVal || "").trim();
      const en = String(enVal || "").trim();
      if (!tr) return;
      if (en && en !== tr) return;
      if (dynamicEn[tr]) return;
      if (EN_TEXT_MAP[tr]) return;
      if (requestedTextsRef.current.has(tr)) return;
      candidates.add(tr);
    };

    events.forEach((ev) => {
      addIfMissing(ev.title, ev.title_en);
      addIfMissing(ev.description, ev.description_en);
      addIfMissing(ev.location, ev.location_en);
      addIfMissing(ev.route_category, ev.route_category_en);
    });
    announcements.forEach((ann) => {
      addIfMissing(ann.title, ann.title_en);
      addIfMissing(ann.content, ann.content_en);
    });
    heroSlides.forEach((sl) => {
      addIfMissing(sl.title, sl.title_en);
      addIfMissing(sl.subtitle, sl.subtitle_en);
    });
    dbGallery.forEach((g) => {
      addIfMissing(g.title, g.title_en);
      addIfMissing(g.category, g.category_en);
      addIfMissing(g.date_label, g.date_label_en);
    });
    corporateItems.forEach((cp) => {
      if (!EN_CORP_BY_ID[cp.id]) {
        addIfMissing(cp.title, cp.title_en);
        addIfMissing(cp.subtitle, cp.subtitle_en);
        addIfMissing(cp.content, cp.content_en);
      }
    });

    addIfMissing(siteSettings.org_name, siteSettings.org_name_en);
    addIfMissing(siteSettings.org_slogan, siteSettings.org_slogan_en);
    addIfMissing(siteSettings.hero_badge, siteSettings.hero_badge_en);
    addIfMissing(siteSettings.hero_title_1, siteSettings.hero_title_1_en);
    addIfMissing(siteSettings.hero_title_highlight, siteSettings.hero_title_highlight_en);
    addIfMissing(siteSettings.hero_description, siteSettings.hero_description_en);
    addIfMissing(siteSettings.hero_image_badge, siteSettings.hero_image_badge_en);
    addIfMissing(siteSettings.hero_image_caption, siteSettings.hero_image_caption_en);
    addIfMissing(siteSettings.gal_title, siteSettings.gal_title_en);
    addIfMissing(siteSettings.gal_subtitle, siteSettings.gal_subtitle_en);
    addIfMissing(siteSettings.vol_title, siteSettings.vol_title_en);
    addIfMissing(siteSettings.vol_subtitle, siteSettings.vol_subtitle_en);
    addIfMissing(siteSettings.contact_address, siteSettings.contact_address_en);

    String(siteSettings.vol_reasons || "").split("\n").map((s) => s.trim()).filter(Boolean).forEach((r) => addIfMissing(r));
    String(siteSettings.vol_areas || "").split("\n").map((s) => s.trim()).filter(Boolean).forEach((a) => addIfMissing(a));

    const list = Array.from(candidates);
    if (list.length === 0) return;

    list.forEach((t) => requestedTextsRef.current.add(t));
    const payload: Record<string, string> = {};
    list.forEach((t, idx) => { payload[`k_${idx}`] = t; });

    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: payload }),
    })
      .then((res) => res.json())
      .then((data) => {
        const translated = data?.translations || {};
        const updates: Record<string, string> = {};
        list.forEach((orig, idx) => {
          const out = String(translated[`k_${idx}`] || "").trim();
          if (out && out !== orig) updates[orig] = out;
        });
        if (Object.keys(updates).length > 0) {
          setDynamicEn((prev) => {
            const next = { ...prev, ...updates };
            try { localStorage.setItem("ga_en_cache_v1", JSON.stringify(next)); } catch {}
            return next;
          });
        }
      })
      .catch(() => {});
  }, [isEn, events, announcements, heroSlides, dbGallery, corporateItems, siteSettings]);'
  },
  @{
    Name = "4. Gonulluluk maddeleri (vol_reasons & vol_areas)"
    Old  = '  const parsedReasons = isEn ? EN_VOL_REASONS : String(siteSettings.vol_reasons || "").split("\n").map((s) => s.trim()).filter(Boolean);

  const parsedAreas = isEn ? EN_VOL_AREAS : String(siteSettings.vol_areas || "").split("\n").map((s) => s.trim()).filter(Boolean);'
    New  = '  const parsedReasons = String(siteSettings.vol_reasons || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((r, i) => (isEn ? (dynamicEn[r] || EN_VOL_REASONS[i] || trText(r)) : r));

  const parsedAreas = String(siteSettings.vol_areas || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((a, i) => (isEn ? (dynamicEn[a] || EN_VOL_AREAS[i] || trText(a)) : a));'
  },
  @{
    Name = "5a. Alert - kayit hatasi"
    Old  = 'alert("Kayıt sırasında hata oluştu: " + error.message);'
    New  = 'alert((isEn ? "Registration error: " : "Kayıt sırasında hata oluştu: ") + error.message);'
  },
  @{
    Name = "5b. Alert - ilgi alani secimi"
    Old  = 'if (volRoutes.length === 0) return alert("Lütfen ortadaki kutulardan en az bir ilgi alanı seçin.");'
    New  = 'if (volRoutes.length === 0) return alert(isEn ? "Please select at least one area of interest from the middle boxes." : "Lütfen ortadaki kutulardan en az bir ilgi alanı seçin.");'
  },
  @{
    Name = "5c. Alert - basvuru hatasi"
    Old  = 'alert("Başvuru sırasında hata oluştu: " + error.message);'
    New  = 'alert((isEn ? "Application error: " : "Başvuru sırasında hata oluştu: ") + error.message);'
  },
  @{
    Name = "6. Duyuru bandi"
    Old  = '{isEn ? "Announcement: Welcome to Gençlik Atlası Association! Explore our upcoming youth projects and events." : `${isEn ? `${announcements[0].title_en || trText(announcements[0].title)}: ${announcements[0].content_en || trText(announcements[0].content)}` : `${announcements[0].title}: ${announcements[0].content}`}`}'
    New  = '{`${pickEn(announcements[0].title_en, announcements[0].title)}: ${pickEn(announcements[0].content_en, announcements[0].content)}`}'
  },
  @{
    Name = "7. Org name ve slogan"
    Old  = '{trText(siteSettings.org_name)}'
    New  = '{pickEn(siteSettings.org_name_en, siteSettings.org_name)}'
  },
  @{
    Name = "8. Org slogan"
    Old  = '{trText(siteSettings.org_slogan)}'
    New  = '{pickEn(siteSettings.org_slogan_en, siteSettings.org_slogan)}'
  },
  @{
    Name = "9. Breadcrumb gonullu basligi"
    Old  = '{activeView === "gonullu" && (siteSettings.vol_title || "Gönüllü Ol")}'
    New  = '{activeView === "gonullu" && pickEn(siteSettings.vol_title_en, siteSettings.vol_title || "Gönüllü Ol")}'
  },
  @{
    Name = "10. Hero bolumu"
    Old  = '              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold border border-emerald-200">
                <Sparkles size={14} /> {trText(siteSettings.hero_badge || "Gençlik & Kültür Hareketi")}
              </div>
              <h2 className="text-[26px] sm:text-5xl font-extrabold text-[#0D3B66] leading-tight">
                {isEn ? (
                  <>
                    Join the Cultural <br />
                    <span className="text-[#16A34A]">Journey with Youth!</span>
                  </>
                ) : (
                  <>
                    {siteSettings.hero_title_1 || "Gençlerle Kültürel Yolculuğa"}{" "}
                    <span className="text-[#16A34A]">{siteSettings.hero_title_highlight || "Katıl!"}</span>
                  </>
                )}
              </h2>
              <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
                {isEn ? "Gençlik Atlası Association transforms the energy of young people into social benefit through educational workshops, nature camps, culture-arts gatherings, and technology & STEM projects." : siteSettings.hero_description}
              </p>'
    New  = '              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold border border-emerald-200">
                <Sparkles size={14} /> {pickEn(siteSettings.hero_badge_en, siteSettings.hero_badge || "Gençlik & Kültür Hareketi")}
              </div>
              <h2 className="text-[26px] sm:text-5xl font-extrabold text-[#0D3B66] leading-tight">
                {pickEn(siteSettings.hero_title_1_en, siteSettings.hero_title_1 || "Gençlerle Kültürel Yolculuğa")}{" "}
                <span className="text-[#16A34A]">
                  {pickEn(siteSettings.hero_title_highlight_en, siteSettings.hero_title_highlight || "Katıl!")}
                </span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
                {pickEn(siteSettings.hero_description_en, siteSettings.hero_description)}
              </p>'
  },
  @{
    Name = "11. Hero gorsel badge ve caption"
    Old  = '                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {isEn ? (siteSettings.hero_image_badge_en || trText(siteSettings.hero_image_badge || "BİRLİKTE ÜRETİYORUZ")) : (siteSettings.hero_image_badge || "BİRLİKTE ÜRETİYORUZ")}
                  </p>
                  <p className="text-sm font-semibold mt-0.5">
                    {isEn ? (siteSettings.hero_image_caption_en || trText(siteSettings.hero_image_caption || "Ulusal ve yerel projelerde aktif görev alan gençlik topluluğu")) : (siteSettings.hero_image_caption || "Ulusal ve yerel projelerde aktif görev alan gençlik topluluğu")}
                  </p>'
    New  = '                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {pickEn(siteSettings.hero_image_badge_en, siteSettings.hero_image_badge || "BİRLİKTE ÜRETİYORUZ")}
                  </p>
                  <p className="text-sm font-semibold mt-0.5">
                    {pickEn(siteSettings.hero_image_caption_en, siteSettings.hero_image_caption || "Ulusal ve yerel projelerde aktif görev alan gençlik topluluğu")}
                  </p>'
  },
  @{
    Name = "12a. Kurumsal link_text"
    Old  = '{trText(currentItem.link_text || "Detayları İncele")} <ExternalLink size={14} />'
    New  = '{pickEn(currentItem.link_text_en, currentItem.link_text || "Detayları İncele")} <ExternalLink size={14} />'
  },
  @{
    Name = "12b. Faaliyet link_text"
    Old  = '{trText(act.link_text || "Detayları İncele")} <ExternalLink size={13} />'
    New  = '{pickEn(act.link_text_en, act.link_text || "Detayları İncele")} <ExternalLink size={13} />'
  },
  @{
    Name = "13a. Etkinlik kategori"
    Old  = '{trText(ev.route_category)}'
    New  = '{pickEn(ev.route_category_en, ev.route_category)}'
  },
  @{
    Name = "13b. Modal etkinlik kategori"
    Old  = '{trText(selectedEventForModal.route_category)}'
    New  = '{pickEn(selectedEventForModal.route_category_en, selectedEventForModal.route_category)}'
  },
  @{
    Name = "14a. Galeri baslik"
    Old  = '{isEn ? "Photo & Video Gallery" : (siteSettings.gal_title || "Fotoğraf ve Video Galerisi")}'
    New  = '{pickEn(siteSettings.gal_title_en, siteSettings.gal_title || "Fotoğraf ve Video Galerisi")}'
  },
  @{
    Name = "14b. Galeri alt baslik"
    Old  = '{trText(siteSettings.gal_subtitle || "Etkinliklerimizden, projelerimizden ve gençlik çalışmalarımızdan öne çıkan anlar...")}'
    New  = '{pickEn(siteSettings.gal_subtitle_en, siteSettings.gal_subtitle || "Etkinliklerimizden, projelerimizden ve gençlik çalışmalarımızdan öne çıkan anlar...")}'
  },
  @{
    Name = "14c. Galeri kategori"
    Old  = '{trText(item.category)}'
    New  = '{pickEn(item.category_en, item.category)}'
  },
  @{
    Name = "15. Gonullu bolumu baslik"
    Old  = '{isEn ? "Volunteer" : (siteSettings.vol_title || "Gönüllü Ol")}'
    New  = '{pickEn(siteSettings.vol_title_en, siteSettings.vol_title || "Gönüllü Ol")}'
  },
  @{
    Name = "16a. Adres (Muş, Türkiye)"
    Old  = '{siteSettings.contact_address || "Muş, Türkiye"}'
    New  = '{pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Muş, Türkiye")}'
  },
  @{
    Name = "16b. Adres (Muş / Türkiye)"
    Old  = '{siteSettings.contact_address || "Muş / Türkiye"}'
    New  = '{pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Muş / Türkiye")}'
  },
  @{
    Name = "17a. Modal kayit basarili yazisi"
    Old  = '<p>Kaydınız başarıyla oluşturuldu!</p>'
    New  = '<p>{isEn ? "Your registration has been created successfully!" : "Kaydınız başarıyla oluşturuldu!"}</p>'
  },
  @{
    Name = "17b. Modal kaydi tamamla butonu"
    Old  = "                  Kaydı Tamamla`n                </button>"
    New  = '                  {isEn ? "Complete Registration" : "Kaydı Tamamla"}' + "`n                </button>"
  }
)

foreach ($r in $replacements) {
  if ($content.Contains($r.Old)) {
    $content = $content.Replace($r.Old, $r.New)
    Write-Host "[OK] $($r.Name)" -ForegroundColor Green
  } else {
    Write-Host "[BULUNAMADI] $($r.Name)" -ForegroundColor Yellow
  }
}

# Tum (isEn && obj.alan_en ? obj.alan_en : trText(obj.alan)) ifadelerini pickEn'e cevir
$regexPattern = 'isEn && ([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)_en \? \1\.\2_en : trText\(\1\.\2\)'
$matchCount = ([regex]::Matches($content, $regexPattern)).Count
$content = [regex]::Replace($content, $regexPattern, 'pickEn($1.$2_en, $1.$2)')
Write-Host "[OK] $matchCount adet dinamik alan pickEn() yapisina cevrildi." -ForegroundColor Green

$content = $content -replace "`n", "`r`n"
[System.IO.File]::WriteAllText((Resolve-Path $file), $content, $utf8NoBom)
Write-Host "`napp\page.tsx guncellendi. TypeScript kontrolu yapiliyor..." -ForegroundColor Cyan
npx tsc --noEmit