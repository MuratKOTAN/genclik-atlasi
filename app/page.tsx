"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { EN_CORP_BY_ID, EN_TEXT_MAP, EN_VOL_REASONS, EN_VOL_AREAS } from "@/lib/translations";
import {
  Compass,
  Search,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  ArrowRight,
  X,
  Camera,
  HeartHandshake,
  Cpu,
  Palette,
  GraduationCap,
  Tent,
  Mail,
  Phone,
  Globe,
  Send,
  Star,
  Menu,
  Maximize2,
  Building2,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Megaphone,
  PlayCircle,
  BookOpen,
  ExternalLink,
  Video
} from "lucide-react";

const AREA_ICONS = [
  { icon: GraduationCap, color: "text-blue-700 bg-blue-50" },
  { icon: Compass, color: "text-emerald-700 bg-emerald-50" },
  { icon: Tent, color: "text-green-700 bg-green-50" },
  { icon: Palette, color: "text-indigo-700 bg-indigo-50" },
  { icon: Cpu, color: "text-sky-700 bg-sky-50" },
  { icon: Users, color: "text-teal-700 bg-teal-50" }
];

const GALLERY_FILTERS = [
  "Tümü",
  "Teknoloji & İnovasyon",
  "Sosyal Sorumluluk",
  "Kültür & Sanat",
  "Doğa & Spor",
  "Ulusal ve Uluslararası Projeler",
    "Sosyal Aktiviteler"
];

const DEFAULT_GALLERY = [
  {
    title: "Tarihi Miras ve Kültür Gezisi",
    category: "Kültür & Sanat",
    date: "Muş & Bölge Gezileri",
    image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80",
    mediaType: "image"
  },
  {
    title: "Teknoloji ve Robotik Kodlama Atölyesi",
    category: "Teknoloji & İnovasyon",
    date: "Gençlik Atölyesi",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
    mediaType: "image"
  },
  {
    title: "Doğa ve Kamp Buluşmaları",
    category: "Doğa & Spor",
    date: "Gençlik Kampı",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80",
    mediaType: "image"
  },
  {
    title: "Kültür, Müzik ve Sanat Günleri",
    category: "Kültür & Sanat",
    date: "Sahne & Sanat",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80",
    mediaType: "image"
  }
];

function getYoutubeId(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

type SectionView = "all" | "dernegimiz" | "faaliyetler" | "galeri" | "gonullu" | "iletisim" | "etkinlikler";

export default function HomePage() {
  const [activeView, setActiveView] = useState<SectionView>("all");
  const [lang, setLang] = useState<"tr" | "en">("tr");
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("ga_lang") : null;
    if (saved === "en" || saved === "tr") setLang(saved);
  }, []);
  const changeLang = (l: "tr" | "en") => {
    setLang(l);
    if (typeof window !== "undefined") localStorage.setItem("ga_lang", l);
  };
  const isEn = lang === "en";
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
    if (s === "Mu\u015f, T\u00fcrkiye" || s === "Mu\u015f / T\u00fcrkiye") return "Mu\u015f, Turkey";
    if (s === "Mu\u015f / Merkez") return "Mu\u015f / Center";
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
      link_text: validDbEn(item.link_text_en, item.link_text) || staticTr?.link_text || trText(item.link_text || "Detaylar\u0131 \u0130ncele"),
    };
  });
  const [activeAboutIdx, setActiveAboutIdx] = useState<number>(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [siteSettings, setSiteSettings] = useState<any>({
    logo_url: "",
    org_name: "GENÇLİK ATLASI DERNEĞİ",
    org_slogan: "Gençlerle Kültürel Yolculuk",
    contact_address: "Muş, Türkiye",
    contact_phone: "+90 546 401 05 92",
    contact_email: "veysiozzz@gmail.com",
    contact_website: "genclik-atlasi.vercel.app",
    youtube_url: "",
    instagram_url: "",
    twitter_url: "",
    facebook_url: "",
    linkedin_url: "",
    hero_badge: "Muş Merkezli Gençlik & Kültür Hareketi",
    hero_title_1: "Gençlerle Kültürel ve Sosyal",
    hero_title_highlight: "Yolculuğa Katıl!",
    hero_description: "Gençlik Atlası Derneği; eğitim atölyelerinden doğa kamplarına, kültür-sanat buluşmalarından teknoloji ve STEM projelerine kadar gençlerin enerjisini toplumsal faydaya dönüştürür.",
    hero_image_url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80",
    hero_image_badge: "BİRLİKTE ÜRETİYORUZ",
    hero_image_caption: "Ulusal ve yerel projelerde aktif görev alan gençlik topluluğu",
    vol_title: isEn ? "Volunteer" : "Gönüllü Ol",
    vol_subtitle: "Gençlik Atlası’nın bir parçası ol, projelerde, etkinliklerde ve toplumsal çalışmalarda aktif rol alarak gençlerle birlikte fark yarat!",
    vol_image_url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
    vol_reasons: "Ulusal ve uluslararası projelerde yer alma\nYeni beceriler kazanma ve deneyim edinme\nFarklı kültürlerden gençlerle tanışma\nSosyal etki yaratma ve topluma katkı sağlama\nKatılım ve gönüllülük belgesi alma",
    vol_areas: "Eğitim ve Atölye\nSpor Etkinlikleri\nDoğa ve Kamp\nKültür ve Sanat\nTeknoloji ve STEM\nProje ve Etkinlik Desteği"
  });
  const [galleryFilter, setGalleryFilter] = useState("Tümü");
  const [selectedEventForModal, setSelectedEventForModal] = useState<any | null>(null);
  const [selectedImageForLightbox, setSelectedImageForLightbox] = useState<any | null>(null);
  const handleCustomInvalid = (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    if (target.validity.valueMissing) {
      if (target.type === "checkbox") {
        target.setCustomValidity(isEn ? "Please check this box if you want to proceed." : "İlerlemek için lütfen bu kutuyu işaretleyin.");
      } else {
        target.setCustomValidity(isEn ? "Please fill out this field." : "Lütfen bu alanı doldurun.");
      }
    } else if (target.validity.typeMismatch && target.type === "email") {
      target.setCustomValidity(isEn ? "Please enter a valid email address." : "Lütfen geçerli bir e-posta adresi girin.");
    } else {
      target.setCustomValidity("");
    }
  };
  const handleCustomInput = (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.setCustomValidity("");
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSubMenu, setMobileSubMenu] = useState<string | null>(null);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regSchool, setRegSchool] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);

  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volPhone, setVolPhone] = useState("");
  const [volCity, setVolCity] = useState("Muş / Merkez");
  const [volRoutes, setVolRoutes] = useState<string[]>([]);
  const [volSuccess, setVolSuccess] = useState(false);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("Genel Bilgi & Proje Ortaklığı");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSent, setContactSent] = useState(false);
  const [contactSending, setContactSending] = useState(false);

  useEffect(() => {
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
  }, [isEn, events, announcements, heroSlides, dbGallery, corporateItems, siteSettings]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const fetchData = async () => {
    const { data: evData } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });
    if (evData) setEvents(evData);

    const { data: galData } = await supabase
      .from("gallery")
      .select("*")
      .order("created_at", { ascending: false });
    if (galData) setDbGallery(galData);

    const { data: annData } = await supabase
      .from("announcements")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (annData) setAnnouncements(annData);

    const { data: slideData } = await supabase
      .from("hero_slides")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (slideData) setHeroSlides(slideData);
    const { data: corpData } = await supabase
      .from("corporate_sections")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (corpData) setCorporateItems(corpData);

    const { data: setData } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single();
    if (setData) setSiteSettings((prev: any) => ({ ...prev, ...setData }));
  };

  const upcomingEvents = events.filter((e) => !e.is_past);

  const parsedReasons = String(siteSettings.vol_reasons || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((r, i) => (isEn ? (dynamicEn[r] || EN_VOL_REASONS[i] || trText(r)) : r));

  const parsedAreas = String(siteSettings.vol_areas || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((a, i) => (isEn ? (dynamicEn[a] || EN_VOL_AREAS[i] || trText(a)) : a));

  const adminGalleryItems = dbGallery.map((g) => ({
    title: g.title,
    title_en: g.title_en,
    category_en: g.category_en,
    date_en: g.date_label_en,
    category: g.category,
    date: g.date_label || new Date(g.created_at).toLocaleDateString(isEn ? "en-US" : "tr-TR"),
    image: g.image_url,
    mediaType: g.media_type || "image"
  }));

  const rawGallery: any[] = adminGalleryItems.length > 0 ? adminGalleryItems : DEFAULT_GALLERY;
  const filteredGallery =
    (galleryFilter === "Tümü" || galleryFilter === "All")
      ? rawGallery
      : rawGallery.filter((item) => item.category === galleryFilter);

  const toggleRoute = (route: string) => {
    setVolRoutes((prev) =>
      prev.includes(route) ? prev.filter((r) => r !== route) : [...prev, route]
    );
  };

  const switchView = (view: SectionView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEventRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventForModal) return;
    const submittedName = regName.trim();
    const submittedEmail = regEmail.trim();
    const currentEv = selectedEventForModal;
    const { error } = await supabase.from("event_registrations").insert([
      {
        event_id: currentEv.id,
        full_name: submittedName,
        email: submittedEmail,
        phone: regPhone.trim(),
        school_or_department: regSchool.trim(),
        kvkk_approved: true
      }
    ]);
    if (!error) {
      // Otomatik "Basvurunuz alinmistir" e-postasi (hata olsa bile kaydi bozmaz)
      if (submittedEmail) {
        fetch("/api/event-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "received",
            to: submittedEmail,
            fullName: submittedName,
            eventTitle: pickEn(currentEv.title_en, currentEv.title),
            eventDate: currentEv.event_date,
            location: pickEn(currentEv.location_en, currentEv.location),
            lang,
          }),
        }).catch(() => {});
      }
      setRegSuccess(true);
      setRegName("");
      setRegEmail("");
      setRegPhone("");
      setRegSchool("");
      setTimeout(() => {
        setRegSuccess(false);
        setSelectedEventForModal(null);
      }, 2200);
    } else {
      alert((isEn ? "Registration error: " : "Kayıt sırasında hata oluştu: ") + error.message);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (volRoutes.length === 0) return alert(isEn ? "Please select at least one area of interest from the middle boxes." : "L\u00fctfen ortadaki kutulardan en az bir ilgi alan\u0131 se\u00e7in.");
    const { error } = await supabase.from("volunteer_applications").insert([
      {
        full_name: volName,
        email: volEmail,
        phone: volPhone,
        selected_routes: volRoutes,
        motivation: `İl/İlçe: ${volCity}`,
        kvkk_approved: true
      }
    ]);
    if (!error) {
      setVolSuccess(true);
      setVolName("");
      setVolEmail("");
      setVolPhone("");
      setVolRoutes([]);
    } else {
      alert((isEn ? "Application error: " : "Ba\u015fvuru s\u0131ras\u0131nda hata olu\u015ftu: ") + error.message);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSending(true);
    const { error } = await supabase.from("contact_messages").insert([
      {
        full_name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage
      }
    ]);
    setContactSending(false);
    if (!error) {
      setContactSent(true);
      setContactName("");
      setContactEmail("");
      setContactMessage("");
      setTimeout(() => setContactSent(false), 4500);
    } else {
      alert("Mesaj gönderilirken hata oluştu: " + error.message);
    }
  };

  const phoneHref = `tel:${String(siteSettings.contact_phone || "+905464010592").replace(/\s+/g, "")}`;

  return (
    <div id="anasayfa" className="min-h-screen bg-[#F3F6FA] text-slate-800 font-sans">
      {announcements.length > 0 && (
        <div className="bg-[#16A34A] text-white text-xs py-2 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 font-semibold text-center">
            <Megaphone size={14} className="shrink-0" />
            <span>
              {`${pickEn(announcements[0].title_en, announcements[0].title)}: ${pickEn(announcements[0].content_en, announcements[0].content)}`}
            </span>
          </div>
        </div>
      )}

      <header className="relative bg-gradient-to-r from-sky-100 via-white to-sky-100 border-b border-slate-200 ">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80')"
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-4">
          <button onClick={() => switchView("all")} className="flex items-center gap-3 text-left">
            {siteSettings.logo_url ? (
              <img
                src={siteSettings.logo_url}
                alt={pickEn(siteSettings.org_name_en, siteSettings.org_name)}
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-xl bg-white p-1 shadow-sm border border-slate-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#0D3B66] text-white flex items-center justify-center shadow-md border-2 border-emerald-400">
                <Compass size={28} className="text-emerald-300" />
              </div>
            )}
            <div>
              <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-[#0D3B66] leading-tight">
                {pickEn(siteSettings.org_name_en, siteSettings.org_name)}
              </h1>
              <p className="text-xs sm:text-sm font-semibold italic text-emerald-700">
                {pickEn(siteSettings.org_slogan_en, siteSettings.org_slogan)}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1 text-xs font-bold bg-white/90 px-2 py-1 rounded-lg border border-slate-200 shadow-2xs">
              <button type="button" onClick={() => changeLang("tr")} className={`px-1.5 py-0.5 rounded transition ${!isEn ? "bg-[#0D3B66] text-white" : "text-slate-500 hover:text-[#0D3B66]"}`}>TR</button>
              <span className="text-slate-300">|</span>
              <button type="button" onClick={() => changeLang("en")} className={`px-1.5 py-0.5 rounded transition ${isEn ? "bg-[#0D3B66] text-white" : "text-slate-500 hover:text-[#0D3B66]"}`}>EN</button>
            </div>
            <a
              href="/login"
              className="text-xs font-bold text-[#0D3B66] bg-white/95 hover:bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs transition"
            >
              {isEn ? "Admin Panel" : "Yönetim Paneli"}
            </a>
          </div>
        </div>

        <nav className="relative bg-[#0D3B66] text-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
            <div className="hidden md:flex items-center gap-1 text-xs lg:text-sm font-semibold">
              <button
                onClick={() => switchView("all")}
                className={`px-3.5 py-2 rounded-lg transition ${
                  activeView === "all" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"
                }`}
              >
                {isEn ? "Home" : "Anasayfa"}
              </button>
                            <div
                className="relative"
                onMouseEnter={() => setOpenMenu("dernegimiz")}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  onClick={() => {
                    setOpenMenu(openMenu === "dernegimiz" ? null : "dernegimiz");
                    switchView("dernegimiz");
                  }}
                  className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1 ${activeView === "dernegimiz" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"}`}
                >
                  {isEn ? "About Us" : "Derneğimiz"} <ChevronDown size={14} className={`opacity-80 transition-transform ${openMenu === "dernegimiz" ? "rotate-180" : ""}`} />
                </button>
                {openMenu === "dernegimiz" && localizedCorp.filter((item) => item.group_type === "about").length > 0 && (
                  <div className="absolute left-0 top-full pt-1.5 z-50 w-[92vw] max-w-[460px]">
                    <div className="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-3 grid grid-cols-2 gap-1.5">
                      {localizedCorp
                        .filter((item) => item.group_type === "about")
                        .map((item, idx) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setActiveAboutIdx(idx);
                              setOpenMenu(null);
                              switchView("dernegimiz");
                              setTimeout(() => {
                                document.getElementById("dernegimiz")?.scrollIntoView({ behavior: "smooth" });
                              }, 250);
                            }}
                            className="text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0D3B66] transition truncate"
                          >
                            {pickEn(item.title_en, item.title)}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="relative"
                onMouseEnter={() => setOpenMenu("faaliyetler")}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  onClick={() => {
                    setOpenMenu(openMenu === "faaliyetler" ? null : "faaliyetler");
                    switchView("faaliyetler");
                  }}
                  className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1 ${activeView === "faaliyetler" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"}`}
                >
                  {isEn ? "Activity Areas" : "Faaliyet Alanları"} <ChevronDown size={14} className={`opacity-80 transition-transform ${openMenu === "faaliyetler" ? "rotate-180" : ""}`} />
                </button>
                {openMenu === "faaliyetler" && localizedCorp.filter((item) => item.group_type === "activity").length > 0 && (
                  <div className="absolute left-0 top-full pt-1.5 z-50 w-[92vw] max-w-[520px]">
                    <div className="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-3 grid grid-cols-2 gap-1.5">
                      {localizedCorp
                        .filter((item) => item.group_type === "activity")
                        .map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setOpenMenu(null);
                              switchView("faaliyetler");
                              setTimeout(() => {
                                const el = document.getElementById(`activity-${item.id}`) || document.getElementById("faaliyet-alanlari"); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("ring-2", "ring-[#16A34A]", "ring-offset-2"); setTimeout(() => el.classList.remove("ring-2", "ring-[#16A34A]", "ring-offset-2"), 2000); }
                              }, 250);
                            }}
                            className="text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#16A34A] transition truncate"
                          >
                            {pickEn(item.title_en, item.title)}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={() => switchView("etkinlikler")}
                className={`px-3.5 py-2 rounded-lg transition ${
                  activeView === "etkinlikler" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"
                }`}
              >
                {isEn ? "Events" : isEn ? "Events" : "Etkinlikler"}
              </button>
              <button
                onClick={() => switchView("galeri")}
                className={`px-3.5 py-2 rounded-lg transition ${
                  activeView === "galeri" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"
                }`}
              >
                {isEn ? "Gallery" : isEn ? "Gallery" : "Galeri"}
              </button>
              <button
                onClick={() => switchView("iletisim")}
                className={`px-3.5 py-2 rounded-lg transition ${
                  activeView === "iletisim" ? "bg-[#1D63B8] text-white" : "hover:bg-white/10"
                }`}
              >
                {isEn ? "Contact" : isEn ? "Contact" : "İletişim"}
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto relative">
<button onClick={() => { setSearchOpen(!searchOpen); setOpenMenu(null); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border bg-white/10 hover:bg-white/20 text-white border-white/15"><Search size={14} /><span className="hidden sm:inline">{isEn ? "Search" : "Ara"}</span></button>
              <button
                onClick={() => switchView("gonullu")}
                className="inline-flex items-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold px-4 py-1.5 rounded-lg shadow-sm transition"
              >
                <Users size={14} /> {pickEn(siteSettings.vol_title_en, siteSettings.vol_title || "G\u00f6n\u00fcll\u00fc Ol")}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-1.5 rounded-lg bg-white/10 text-white"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {searchOpen && (
  <div className="fixed inset-x-3 top-28 sm:absolute sm:inset-x-auto sm:right-6 sm:top-32 sm:w-96 bg-white text-slate-800 rounded-2xl shadow-2xl border p-3 z-50">
    <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-slate-50">
      <Search size={15} />
      <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={isEn ? "Search site..." : "Site içi arama..."} className="w-full bg-transparent text-xs outline-none" />
      {searchQuery && <button onClick={() => setSearchQuery("")}><X size={14} /></button>}
    </div>
    {searchQuery.trim() && (
      <div className="mt-2 max-h-64 overflow-y-auto divide-y text-xs">
        {localizedCorp.filter(x => x.title.toLowerCase().includes(searchQuery.toLowerCase())).map(x => (
          <button key={x.id} onClick={() => { setSearchOpen(false); switchView(x.group_type === "about" ? "dernegimiz" : "faaliyetler"); setTimeout(() => { const el = document.getElementById("activity-" + x.id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250); }} className="w-full text-left py-2 px-2 hover:bg-slate-50 flex justify-between">
            <span className="font-bold">{x.title}</span>
            <span className="text-[10px] text-slate-400">{x.group_type === "about" ? (isEn ? "About Us" : "Derneğimiz") : (isEn ? "Activity" : "Faaliyet")}</span>
          </button>
        ))}
        {events.filter(x => x.title.toLowerCase().includes(searchQuery.toLowerCase())).map(x => (
          <button key={x.id} onClick={() => { setSearchOpen(false); switchView("etkinlikler"); }} className="w-full text-left py-2 px-2 hover:bg-slate-50 flex justify-between">
            <span className="font-bold">{x.title}</span>
            <span className="text-[10px] text-amber-700">{isEn ? "Event" : "Etkinlik"}</span>
          </button>
        ))}
      </div>
    )}
  </div>
)}
{mobileMenuOpen && (
  <div className="md:hidden bg-[#092B4C] px-4 py-3 space-y-2 text-sm border-t border-white/10">
    <button onClick={() => { switchView("all"); setMobileMenuOpen(false); }} className="block w-full text-left py-1.5">{isEn ? "Home" : "Anasayfa"}</button>
    <button onClick={() => setMobileSubMenu(mobileSubMenu === "d" ? null : "d")} className="w-full flex justify-between py-1.5 font-semibold"><span>{isEn ? "About Us" : "Derneğimiz"}</span><ChevronDown size={15} /></button>
    {mobileSubMenu === "d" && <div className="pl-3 space-y-1">{localizedCorp.filter(x => x.group_type === "about").map((x, i) => (<button key={x.id} onClick={() => { setActiveAboutIdx(i); setMobileMenuOpen(false); switchView("dernegimiz"); }} className="block w-full text-left text-xs text-sky-200 py-1">- {x.title}</button>))}</div>}
    <button onClick={() => setMobileSubMenu(mobileSubMenu === "f" ? null : "f")} className="w-full flex justify-between py-1.5 font-semibold"><span>{isEn ? "Activity Areas" : "Faaliyet Alanları"}</span><ChevronDown size={15} /></button>
    {mobileSubMenu === "f" && <div className="pl-3 space-y-1">{localizedCorp.filter(x => x.group_type === "activity").map(x => (<button key={x.id} onClick={() => { setMobileMenuOpen(false); switchView("faaliyetler"); setTimeout(() => { const el = document.getElementById("activity-" + x.id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250); }} className="block w-full text-left text-xs text-emerald-200 py-1">- {x.title}</button>))}</div>}
    <button onClick={() => { switchView("etkinlikler"); setMobileMenuOpen(false); }} className="block w-full text-left py-1.5">{isEn ? "Events" : "Etkinlikler"}</button>
    <button onClick={() => { switchView("galeri"); setMobileMenuOpen(false); }} className="block w-full text-left py-1.5 text-emerald-300">{isEn ? "Gallery" : "Galeri"}</button>
    <button onClick={() => { switchView("gonullu"); setMobileMenuOpen(false); }} className="block w-full text-left py-1.5">{isEn ? "Volunteer" : "Gönüllü Ol"}</button>
    <button onClick={() => { switchView("iletisim"); setMobileMenuOpen(false); }} className="block w-full text-left py-1.5">{isEn ? "Contact" : "İletişim"}</button>
  </div>
)}
{searchOpen && (
  <div className="bg-white text-slate-800 p-3.5 border-t border-slate-200 shadow-xl">
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 border-2 border-[#1D63B8] rounded-xl px-3 py-2 bg-slate-50">
        <Search size={16} className="text-[#1D63B8]" />
        <input
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isEn ? "Search about us, activity areas, or events..." : "Derneğimiz, faaliyet alanları veya etkinliklerde ara..."}
          className="w-full bg-transparent text-sm outline-none"
        />
        <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(""); }} className="text-slate-500 hover:text-slate-800">
          <X size={16} />
        </button>
      </div>
      {searchQuery.trim().length > 0 && (
        <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs bg-white rounded-xl border border-slate-200">
          {localizedCorp
            .filter((x) => [x.title, x.subtitle, x.description].join(" ").toLocaleLowerCase("tr-TR").includes(searchQuery.trim().toLocaleLowerCase("tr-TR")))
            .map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  if (x.group_type === "about") {
                    const idx = localizedCorp.filter((a) => a.group_type === "about").findIndex((a) => a.id === x.id);
                    if (idx !== -1) setActiveAboutIdx(idx);
                    switchView("dernegimiz");
                  } else {
                    switchView("faaliyetler");
                    setTimeout(() => {
                      const el = document.getElementById("activity-" + x.id);
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 250);
                  }
                }}
                className="w-full text-left py-2.5 px-3 hover:bg-slate-50 flex items-center justify-between gap-2"
              >
                <span className="font-bold text-slate-800">{x.title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-[#0D3B66]">
                  {x.group_type === "about" ? (isEn ? "About Us" : "Derneğimiz") : (isEn ? "Activity Area" : "Faaliyet Alanı")}
                </span>
              </button>
            ))}
          {events
            .filter((ev) => [ev.title, ev.description].join(" ").toLocaleLowerCase("tr-TR").includes(searchQuery.trim().toLocaleLowerCase("tr-TR")))
            .map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => { setSearchOpen(false); switchView("etkinlikler"); }}
                className="w-full text-left py-2.5 px-3 hover:bg-amber-50 flex items-center justify-between gap-2"
              >
                <span className="font-bold text-slate-800">{pickEn(ev.title_en, ev.title)}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{isEn ? "Event" : "Etkinlik"}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  </div>
)}
</nav>
      </header>

      {activeView !== "all" && (
        <div className="bg-white border-b border-slate-200 px-4 py-2.5 text-xs">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
              <button onClick={() => switchView("all")} className="text-[#1D63B8] hover:underline">
                {isEn ? "Home" : "Anasayfa"}
              </button>
              <ChevronRight size={14} />
              <span className="text-slate-800">
                {activeView === "dernegimiz" && (isEn ? "Our Association (About Us, Mission & Vision)" : "Derneğimiz (Hakkımızda, Misyon & Vizyon)")}
                {activeView === "faaliyetler" && (isEn ? "Our Activity Areas" : "Faaliyet Alanlarımız")}
                {activeView === "galeri" && (isEn ? "Gallery" : "Galeri")}
                {activeView === "gonullu" && pickEn(siteSettings.vol_title_en, siteSettings.vol_title || "G\u00f6n\u00fcll\u00fc Ol")}
                {activeView === "iletisim" && (isEn ? "Contact" : "İletişim")}
                {activeView === "etkinlikler" && (isEn ? "Events" : "Etkinlikler")}
              </span>
            </div>
            <button
              onClick={() => switchView("all")}
              className="text-xs font-bold text-[#0D3B66] hover:text-[#16A34A]"
            >
              {isEn ? "Show All Sections" : "Tüm Bölümleri Göster"}
            </button>
          </div>
        </div>
      )}

      {activeView === "all" && heroSlides.length > 0 && (
        <section className="relative w-full bg-slate-900 overflow-hidden border-b border-slate-200 group">
          <div className="relative aspect-video max-h-[620px] w-full bg-slate-900">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id || idx}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <img
                  src={slide.image_url}
                  alt={pickEn(slide.title_en, slide.title)}
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-end pb-12 sm:pb-14 px-6 text-center">
                  {slide.title && (
                    <h2 className="text-white font-extrabold text-xl sm:text-3xl lg:text-4xl tracking-wider uppercase drop-shadow-md max-w-4xl">
                      {pickEn(slide.title_en, slide.title)}
                    </h2>
                  )}
                  {slide.subtitle && (
                    <p className="text-slate-100 text-xs sm:text-base mt-2 max-w-2xl drop-shadow">
                      {pickEn(slide.subtitle_en, slide.subtitle)}
                    </p>
                  )}
                  {slide.link_url && (
                    <a
                      href={slide.link_url}
                      className="mt-3 inline-flex items-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold px-4 py-2 rounded-xl shadow transition"
                    >
                      {isEn ? "Explore Details" : "Detayları İncele"} <ArrowRight size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}

            {heroSlides.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  aria-label="Önceki Slayt"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-[#0D3B66] text-white flex items-center justify-center transition opacity-80 group-hover:opacity-100"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
                  aria-label="Sonraki Slayt"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-[#0D3B66] text-white flex items-center justify-center transition opacity-80 group-hover:opacity-100"
                >
                  <ChevronRight size={22} />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                  {heroSlides.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      onClick={() => setCurrentSlide(dotIdx)}
                      aria-label={`Slayt ${dotIdx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        dotIdx === currentSlide
                          ? "w-7 bg-[#16A34A] ring-2 ring-white"
                          : "w-2.5 bg-white/70 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {activeView === "all" && (
        <section id="hakkimizda" className="relative bg-gradient-to-br from-white via-sky-50/70 to-emerald-50/60 border-b border-slate-200 py-12 px-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold border border-emerald-200">
                <Sparkles size={14} /> {pickEn(siteSettings.hero_badge_en, siteSettings.hero_badge || "Gen\u00e7lik & K\u00fclt\u00fcr Hareketi")}
              </div>
              <h2 className="text-[26px] sm:text-5xl font-extrabold text-[#0D3B66] leading-tight">
                {pickEn(siteSettings.hero_title_1_en, siteSettings.hero_title_1 || "Gen\u00e7lerle K\u00fclt\u00fcrel Yolculu\u011fa")}{" "}
                <span className="text-[#16A34A]">
                  {pickEn(siteSettings.hero_title_highlight_en, siteSettings.hero_title_highlight || "Kat\u0131l!")}
                </span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
                {pickEn(siteSettings.hero_description_en, siteSettings.hero_description)}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => switchView("gonullu")}
                  className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold px-6 py-3 rounded-xl text-sm shadow-md transition"
                >
                  <Users size={17} /> {isEn ? "Apply as Volunteer" : "Gönüllü Başvurusu Yap"}
                </button>
                <button
                  onClick={() => switchView("etkinlikler")}
                  className="inline-flex items-center gap-2 bg-[#0D3B66] hover:bg-[#1D63B8] text-white font-bold px-6 py-3 rounded-xl text-sm shadow-md transition"
                >
                  {isEn ? "Upcoming Events" : "Yaklaşan Etkinlikler"} <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white">
                <img
                  src={siteSettings.hero_image_url || "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80"}
                  alt={siteSettings.hero_image_badge || "Gençlik Atlası"}
                  className="w-full h-auto block"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0D3B66]/95 via-[#0D3B66]/60 to-transparent p-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {pickEn(siteSettings.hero_image_badge_en, siteSettings.hero_image_badge || "B\u0130RL\u0130KTE \u00dcRET\u0130YORUZ")}
                  </p>
                  <p className="text-sm font-semibold mt-0.5">
                    {pickEn(siteSettings.hero_image_caption_en, siteSettings.hero_image_caption || "Ulusal ve yerel projelerde aktif g\u00f6rev alan gen\u00e7lik toplulu\u011fu")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

            {/* DERNEĞİMİZ (Hakkımızda, Misyon, Vizyon, Değerlerimiz) */}
      {(activeView === "all" || activeView === "dernegimiz") && localizedCorp.filter((c) => c.group_type === "about").length > 0 && (() => {
        const aboutList = localizedCorp.filter((c) => c.group_type === "about");
        const currentItem = aboutList[activeAboutIdx] || aboutList[0];
        const ytId = currentItem?.video_url ? getYoutubeId(currentItem.video_url) : null;

        return (
          <section id="dernegimiz" className="max-w-6xl mx-auto pt-10 pb-4 px-4 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-6 sm:p-8 bg-gradient-to-r from-sky-50 via-white to-emerald-50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#0D3B66] text-white flex items-center justify-center shrink-0">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D3B66]">{isEn ? "Corporate & About Us" : "Kurumsal & Derneğimiz"}</h2>
                    <p className="text-xs sm:text-sm text-slate-600">{isEn ? "Vision, mission, goals and core values of Gençlik Atlası Association" : "Gençlik Atlası Derneği vizyonu, misyonu, hedefleri ve temel değerleri"}</p>
                  </div>
                </div>
              </div>

              <div className="px-6 pt-5 flex flex-wrap gap-2 border-b border-slate-100 pb-4 bg-slate-50/60">
                {aboutList.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveAboutIdx(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${idx === activeAboutIdx ? "bg-[#0D3B66] text-white shadow-xs" : "bg-white text-slate-700 border border-slate-200 hover:border-[#1D63B8]"}`}
                  >
                    {pickEn(item.title_en, item.title)}
                  </button>
                ))}
              </div>

              {currentItem && (
                <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start">
                  <div className={`${(currentItem.image_url || currentItem.video_url) ? "lg:col-span-7" : "lg:col-span-12"} space-y-4`}>
                    {currentItem.subtitle && (
                      <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                        {pickEn(currentItem.subtitle_en, currentItem.subtitle)}
                      </span>
                    )}
                    <h3 className="text-2xl font-extrabold text-[#0D3B66]">{currentItem.title}</h3>
                    <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-3">
                      {pickEn(currentItem.content_en, currentItem.content)}
                    </div>
                    {currentItem.external_link && (
                      <div className="pt-2">
                        <a
                          href={currentItem.external_link}
                          target={currentItem.external_link.startsWith("http") ? "_blank" : undefined}
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-xs transition"
                        >
                          {pickEn(currentItem.link_text_en, currentItem.link_text || "Detaylar\u0131 \u0130ncele")} <ExternalLink size={14} />
                        </a>
                      </div>
                    )}
                  </div>

                  {(currentItem.image_url || currentItem.video_url) && (
                    <div className="lg:col-span-5 space-y-4">
                      {currentItem.video_url && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-black">
                          {ytId ? (
                            <div className="aspect-video w-full">
                              <iframe
                                src={`https://www.youtube.com/embed/${ytId}`}
                                title={currentItem.title}
                                className="w-full h-full border-0"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video src={currentItem.video_url} controls className="w-full max-h-72 object-cover" />
                          )}
                        </div>
                      )}
                      {currentItem.image_url && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                          <img src={currentItem.image_url} alt={currentItem.title} className="w-full h-64 object-cover" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* 12 FAALİYET ALANIMIZ */}
      {(activeView === "all" || activeView === "faaliyetler") && localizedCorp.filter((c) => c.group_type === "activity").length > 0 && (
        <section id="faaliyet-alanlari" className="max-w-6xl mx-auto py-8 px-4 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shadow-xs">
              <Compass size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-[#0D3B66]">{isEn ? "Our Activity Areas" : "Faaliyet Alanlarımız"}</h2>
              <p className="text-xs text-slate-500">{isEn ? "Our work carried out under 12 main areas as Gençlik Atlası Association" : "Gençlik Atlası Derneği olarak 12 ana başlıkta yürüttüğümüz çalışmalar"}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localizedCorp.filter((c) => c.group_type === "activity").map((act) => {
              const ytId = act.video_url ? getYoutubeId(act.video_url) : null;
              return (
                <div id={`activity-${act.id}`} key={act.id} className="bg-white rounded-2xl border border-slate-200 scroll-mt-24 hover:border-[#16A34A] shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between">
                  <div>
                    {act.video_url ? (
                      ytId ? (
                        <div className="aspect-video w-full bg-black">
                          <iframe src={`https://www.youtube.com/embed/${ytId}`} title={act.title} className="w-full h-full border-0" allowFullScreen />
                        </div>
                      ) : (
                        <video src={act.video_url} controls className="w-full h-44 object-cover bg-black" />
                      )
                    ) : act.image_url ? (
                      <img src={act.image_url} alt={act.title} className="w-full h-44 object-cover" />
                    ) : (
                      <div className="h-2 bg-gradient-to-r from-[#0D3B66] to-[#16A34A]" />
                    )}

                    <div className="p-5 space-y-2.5">
                      {act.subtitle && (
                        <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A]">
                          {pickEn(act.subtitle_en, act.subtitle)}
                        </span>
                      )}
                      <h3 className="font-extrabold text-base text-[#0D3B66]">{act.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{act.content}</p>
                    </div>
                  </div>

                  {act.external_link && (
                    <div className="px-5 pb-5 pt-1">
                      <a
                        href={act.external_link}
                        target={act.external_link.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D63B8] hover:text-[#16A34A] transition"
                      >
                        {pickEn(act.link_text_en, act.link_text || "Detaylar\u0131 \u0130ncele")} <ExternalLink size={13} />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {(activeView === "all" || activeView === "etkinlikler") && (
        <section id="etkinlikler" className="max-w-6xl mx-auto pt-10 pb-6 px-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0D3B66] text-white flex items-center justify-center shadow-xs">
                <Calendar size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-[#0D3B66]">{isEn ? "Upcoming Events" : "Yaklaşan Etkinlikler"}</h2>
                <p className="text-xs text-slate-500">{isEn ? "Register for our events for free before spots fill up." : "Kontenjan dolmadan etkinliklerimize ücretsiz kayıt olun."}</p>
              </div>
            </div>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm shadow-2xs">
              {isEn ? "There are currently no upcoming events. New programs will be added soon." : "Şu an yayında yaklaşan etkinlik bulunmuyor. Yeni programlar çok yakında eklenecektir."}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-[#1D63B8] shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {ev.cover_image_url ? (
                      <img src={ev.cover_image_url} alt={pickEn(ev.title_en, ev.title)} className="w-full h-44 object-cover" />
                    ) : (
                      <div className="h-2.5 bg-gradient-to-r from-[#0D3B66] via-[#1D63B8] to-[#16A34A]" />
                    )}
                    <div className="p-5 space-y-3">
                      <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0D3B66]">
                        {pickEn(ev.route_category_en, ev.route_category)}
                      </span>
                      <h3 className="font-bold text-lg text-slate-900">{pickEn(ev.title_en, ev.title)}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{pickEn(ev.description_en, ev.description)}</p>
                      <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-[#16A34A]" />
                          <span>{new Date(ev.event_date).toLocaleString(isEn ? "en-US" : "tr-TR")}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-[#1D63B8]" />
                          <span>{pickEn(ev.location_en, ev.location)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={14} className="text-[#0D3B66]" />
                          <span>{isEn ? `Quota: ${ev.quota} Participants` : `Kontenjan: ${ev.quota} Kişi`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 pt-0">
                    <button
                      onClick={() => setSelectedEventForModal(ev)}
                      className="w-full bg-[#0D3B66] hover:bg-[#16A34A] text-white font-bold py-2.5 rounded-xl text-xs transition"
                    >
                      {isEn ? "Register for Event" : "Etkinliğe Kayıt Ol"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {(activeView === "all" || activeView === "galeri") && (
        <section id="galeri" className="max-w-6xl mx-auto py-8 px-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="grid md:grid-cols-12 bg-gradient-to-r from-sky-50 via-white to-emerald-50 border-b border-slate-100">
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-sky-100 text-[#1D63B8] flex items-center justify-center shrink-0">
                    <Camera size={24} />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D3B66]">
                    {pickEn(siteSettings.gal_title_en, siteSettings.gal_title || "Foto\u011fraf ve Video Galerisi")}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                  {pickEn(siteSettings.gal_subtitle_en, siteSettings.gal_subtitle || "Etkinliklerimizden, projelerimizden ve gen\u00e7lik \u00e7al\u0131\u015fmalar\u0131m\u0131zdan \u00f6ne \u00e7\u0131kan anlar...")}
                </p>
              </div>
              <div className="md:col-span-5 h-44 md:h-auto">
                <img
                  src={siteSettings.gal_image_url || "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80"}
                  alt={siteSettings.gal_title || "Gençlik Çalışmaları"}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap gap-2">
                {GALLERY_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                      galleryFilter === cat
                        ? "bg-[#1D63B8] text-white border-[#1D63B8] shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:border-sky-300"
                    }`}
                  >
                    {cat === "Tümü" ? (isEn ? "All" : "Tümü") : trText(cat)}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredGallery.map((item, idx) => {
                  const isVid = item.mediaType === "video";
                  const ytId = isVid ? getYoutubeId(item.image) : null;
                  const thumbSrc = isVid
                    ? ytId
                      ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                      : ""
                    : item.image;

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedImageForLightbox(item)}
                      className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3] cursor-pointer shadow-xs bg-slate-900"
                    >
                      {isVid && !ytId ? (
                        <video
                          src={item.image}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300 opacity-90"
                          muted
                        />
                      ) : (
                        <img
                          src={thumbSrc}
                          alt={pickEn(item.title_en, item.title)}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      )}

                      {isVid && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-12 h-12 rounded-full bg-red-600/95 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                            <PlayCircle size={28} />
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D3B66]/90 via-transparent to-transparent p-3.5 flex flex-col justify-between">
                        <div className="flex justify-between items-center">
                          {isVid ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-600 text-white">
                              {isEn ? "VIDEO" : "VİDEO"}
                            </span>
                          ) : (
                            <span />
                          )}
                          <span className="w-7 h-7 rounded-full bg-white/90 text-[#0D3B66] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 size={13} />
                          </span>
                        </div>
                        <div>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#16A34A] text-white mb-1">
                            {pickEn(item.category_en, item.category)}
                          </span>
                          <h3 className="text-white font-bold text-xs line-clamp-1">{pickEn(item.title_en, item.title)}</h3>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {(activeView === "all" || activeView === "gonullu") && (
        <section id="gonullu" className="max-w-6xl mx-auto py-8 px-4">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="grid md:grid-cols-12 bg-gradient-to-r from-emerald-50 via-white to-sky-50 border-b border-slate-100">
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center shrink-0">
                    <Users size={24} />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#16A34A]">
                    {pickEn(siteSettings.vol_title_en, siteSettings.vol_title || "G\u00f6n\u00fcll\u00fc Ol")}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                  {pickEn(siteSettings.vol_subtitle_en, siteSettings.vol_subtitle)}
                </p>
              </div>
              <div className="md:col-span-5 h-44 md:h-auto">
                <img
                  src={siteSettings.vol_image_url || "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80"}
                  alt={siteSettings.vol_title || "Gönüllü Ekibi"}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-stretch bg-[#F8FAFC]">
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <h3 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Star size={18} className="text-[#16A34A]" /> {isEn ? "Why Volunteer?" : "Neden Gönüllü Olmalısın?"}
                </h3>
                <ul className="space-y-3.5 text-xs sm:text-sm text-slate-700">
                  {parsedReasons.map((reason, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <h3 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2 border-b border-slate-100 pb-3">
                  <HeartHandshake size={18} className="text-[#16A34A]" /> {isEn ? "Volunteering Areas" : "Gönüllülük Alanlarımız"}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isEn ? "Click on the areas you are interested in to add them to the application form:" : "İlgilendiğiniz alanlara tıklayarak başvuru formuna ekleyebilirsiniz:"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {parsedAreas.map((areaName, index) => {
                    const styleObj = AREA_ICONS[index % AREA_ICONS.length];
                    const Icon = styleObj.icon;
                    const active = volRoutes.includes(areaName);
                    return (
                      <button
                        type="button"
                        key={areaName}
                        onClick={() => toggleRoute(areaName)}
                        className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-2 ${
                          active
                            ? "border-[#16A34A] bg-emerald-50 ring-2 ring-[#16A34A]/20"
                            : "border-slate-200 hover:border-sky-300 bg-slate-50/50"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${styleObj.color}`}>
                          <Icon size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-800 leading-tight">
                          {areaName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col">
                <div className="bg-[#1D63B8] text-white px-5 py-3.5 font-bold text-sm">
                  {isEn ? "Volunteer Application Form" : "Gönüllü Başvuru Formu"}
                </div>

                <div className="p-5 flex-1">
                  {volSuccess ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                      <CheckCircle2 size={36} className="text-[#16A34A]" />
                      <h4 className="font-bold text-emerald-900 text-sm">{isEn ? "Application Received!" : "Başvurunuz Alındı!"}</h4>
                      <p className="text-xs text-emerald-700">
                        {isEn ? "Our team will contact you as soon as possible." : "Ekibimiz en kısa sürede sizinle iletişime geçecektir."}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleVolunteerSubmit} className="space-y-3">
                      <input
                        required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                        placeholder={isEn ? "Full Name *" : "Ad Soyad *"}
                        value={volName}
                        onChange={(e) => setVolName(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                      />
                      <input
                        required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                        type="email"
                        placeholder={isEn ? "E-mail *" : "E-posta *"}
                        value={volEmail}
                        onChange={(e) => setVolEmail(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                      />
                      <input
                        required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                        type="tel"
                        placeholder={isEn ? "Phone *" : "Telefon *"}
                        value={volPhone}
                        onChange={(e) => setVolPhone(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                      />
                      <input
                        placeholder="İl / İlçe (Örn: Muş / Merkez)"
                        value={volCity}
                        onChange={(e) => setVolCity(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                      />

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] text-slate-600">
                        <span className="font-bold text-[#0D3B66] block mb-1">
                          {isEn ? `Selected Areas (${volRoutes.length}):` : `İlgi Alanları (${volRoutes.length}):`}
                        </span>
                        {volRoutes.length > 0 ? (
                          <span className="text-emerald-700 font-semibold">{volRoutes.join(", ")}</span>
                        ) : (
                          <span className="text-slate-400">{isEn ? "Select areas from the middle boxes" : "Ortadaki kutulardan alan seçiniz"}</span>
                        )}
                      </div>

                      <label className="flex items-start gap-2 text-[11px] text-slate-600">
                        <input type="checkbox" required onInvalid={handleCustomInvalid} onInput={handleCustomInput} className="mt-0.5 accent-[#16A34A]"/>
                        <span>{isEn ? "I consent to the processing of my personal data." : "Kişisel verilerimin işlenmesini kabul ediyorum."}</span>
                      </label>

                      <button
                        type="submit"
                        className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
                      >
                        <Send size={14} /> {isEn ? "Submit Application" : "Başvurumu Gönder"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {(activeView === "all" || activeView === "iletisim") && (
        <section id="iletisim" className="max-w-6xl mx-auto py-8 pb-16 px-4">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="grid md:grid-cols-12 bg-gradient-to-r from-sky-50 via-white to-sky-100 border-b border-slate-100">
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-sky-100 text-[#1D63B8] flex items-center justify-center shrink-0">
                    <Mail size={24} />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D3B66]">{isEn ? "Contact" : "İletişim"}</h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                  {isEn ? "Contact us to get information about our projects, events, partnership opportunities and volunteering." : "Bizimle iletişime geçin, projelerimiz, etkinliklerimiz, ortaklık fırsatları ve gönüllülük hakkında bilgi alın."}
                </p>
              </div>
              <div className="md:col-span-5 h-44 md:h-auto">
                <img
                  src={siteSettings.contact_banner_url || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80"}
                  alt="İletişim Kapak"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0D3B66] text-xs">{isEn ? "Address" : "Adres"}</p>
                      <p className="text-slate-700 font-medium text-xs mt-0.5">
                        {pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Mu\u015f, T\u00fcrkiye")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#1D63B8] flex items-center justify-center shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0D3B66] text-xs">{isEn ? "Phone" : "Telefon"}</p>
                      <a href={phoneHref} className="text-slate-700 font-medium text-xs mt-0.5 block hover:text-[#1D63B8]">
                        {siteSettings.contact_phone || "+90 546 401 05 92"}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#1D63B8] flex items-center justify-center shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0D3B66] text-xs">{isEn ? "E-mail" : "E-posta"}</p>
                      <a
                        href={`mailto:${siteSettings.contact_email || "veysiozzz@gmail.com"}`}
                        className="text-slate-700 font-medium text-xs mt-0.5 block hover:text-[#1D63B8]"
                      >
                        {siteSettings.contact_email || "veysiozzz@gmail.com"}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                      <Globe size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0D3B66] text-xs">{isEn ? "Website" : "Web Sitesi"}</p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        {siteSettings.contact_website || "genclik-atlasi.vercel.app"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-[#0D3B66] mb-2">{isEn ? "Follow Us" : "Bizi Takip Edin"}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white">
                    <a
                      href={siteSettings.youtube_url || "#iletisim"}
                      target={siteSettings.youtube_url ? "_blank" : undefined}
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:opacity-90 transition"
                    >
                      YouTube
                    </a>
                    <a
                      href={siteSettings.instagram_url || "#iletisim"}
                      target={siteSettings.instagram_url ? "_blank" : undefined}
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 transition"
                    >
                      Instagram
                    </a>
                    <a
                      href={siteSettings.twitter_url || "#iletisim"}
                      target={siteSettings.twitter_url ? "_blank" : undefined}
                      rel="noreferrer"
                      aria-label="X"
                      title="X"
                      className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-black hover:opacity-90 transition"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                    <a
                      href={siteSettings.facebook_url || "#iletisim"}
                      target={siteSettings.facebook_url ? "_blank" : undefined}
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-[#1877F2] hover:opacity-90 transition"
                    >
                      Facebook
                    </a>
                    <a
                      href={siteSettings.linkedin_url || "#iletisim"}
                      target={siteSettings.linkedin_url ? "_blank" : undefined}
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0A66C2] hover:opacity-90 transition"
                    >
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 bg-slate-50/70 rounded-2xl border border-slate-200 p-5">
                <h3 className="font-extrabold text-base text-[#0D3B66] mb-3 flex items-center gap-2">
                  <Send size={16} className="text-[#1D63B8]" /> {isEn ? "Send Us a Message" : "Bize Mesaj Gönder"}
                </h3>

                {contactSent ? (
                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1.5">
                    <CheckCircle2 size={32} className="mx-auto text-[#16A34A]" />
                    <p className="font-bold text-sm text-emerald-900">{isEn ? "Message Sent!" : "Mesajınız Kaydedildi!"}</p>
                    <p className="text-xs text-emerald-700">{isEn ? "Our management team will get back to you shortly." : "Yönetim ekibimiz en kısa sürede dönüş yapacaktır."}</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <input
                      required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                      placeholder={isEn ? "Full Name *" : "Ad Soyad *"}
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                    />
                    <input
                      required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                      type="email"
                      placeholder={isEn ? "E-mail *" : "E-posta *"}
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                    />
                    <select
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                    >
                      <option value="Genel Bilgi & Proje Ortaklığı">{isEn ? "General Information & Project Partnership" : "Genel Bilgi & Proje Ortaklığı"}</option>
                      <option value="Gönüllülük Süreci">{isEn ? "Volunteering Process" : "Gönüllülük Süreci"}</option>
                      <option value="Etkinlik & Eğitim Talebi">{isEn ? "Event & Training Request" : "Etkinlik & Eğitim Talebi"}</option>
                    </select>
                    <textarea
                      required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                      rows={3}
                      placeholder="Mesajınız *"
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:border-[#1D63B8] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={contactSending}
                      className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Send size={14} /> {contactSending ? (isEn ? "Sending..." : "Gönderiliyor...") : (isEn ? "Send" : "Gönder")}
                    </button>
                  </form>
                )}
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 flex-1 min-h-[160px]">
                  <img
                    src={siteSettings.contact_card_url || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80"}
                    alt={pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Mu\u015f / T\u00fcrkiye")}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 bg-[#0D3B66]/90 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                    <MapPin size={14} className="text-emerald-400" /> {pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Mu\u015f / T\u00fcrkiye")}
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 h-36">
                  <iframe
                    title={isEn ? "Muş Location Map" : "Muş Konum Haritası"}
                    src="https://www.openstreetmap.org/export/embed.html?bbox=41.45%2C38.71%2C41.55%2C38.77&layer=mapnik&marker=38.7433%2C41.4910"
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-[#0D3B66] text-slate-200 py-8 px-4 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2 font-bold text-white text-sm">
            <Building2 size={18} className="text-emerald-400" />
            <span>{pickEn(siteSettings.org_name_en, siteSettings.org_name)} — {pickEn(siteSettings.org_slogan_en, siteSettings.org_slogan)}</span>
          </div>
          <p className="text-slate-300">
            © {new Date().getFullYear()} {pickEn(siteSettings.org_name_en, siteSettings.org_name)} • {pickEn(siteSettings.contact_address_en, siteSettings.contact_address || "Mu\u015f, T\u00fcrkiye")}
          </p>
        </div>
      </footer>

      {selectedEventForModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4 relative">
            <button
              onClick={() => setSelectedEventForModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0D3B66]">
                {pickEn(selectedEventForModal.route_category_en, selectedEventForModal.route_category)}
              </span>
              <h3 className="font-bold text-lg text-slate-900 mt-2">
                {pickEn(selectedEventForModal.title_en, selectedEventForModal.title)}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(selectedEventForModal.event_date).toLocaleString(isEn ? "en-US" : "tr-TR")} •{" "}
                {pickEn(selectedEventForModal.location_en, selectedEventForModal.location)}
              </p>
            </div>

            {regSuccess ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium text-center space-y-1">
                <CheckCircle2 className="mx-auto text-[#16A34A] mb-1" size={32} />
                <p>{isEn ? "Your registration has been created successfully!" : "Kayd\u0131n\u0131z ba\u015far\u0131yla olu\u015fturuldu!"}</p>
              </div>
            ) : (
              <form onSubmit={handleEventRegister} className="space-y-3">
                <input
                  required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                  placeholder={isEn ? "Your Full Name" : "Adınız Soyadınız"}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                />
                <input
                  required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                  type="email"
                  placeholder={isEn ? "Your E-mail Address" : "E-posta Adresiniz"}
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                />
                <input
                  required onInvalid={handleCustomInvalid} onInput={handleCustomInput}
                  type="tel"
                  placeholder={isEn ? "Your Phone Number" : "Telefon Numaranız"}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                />
                <input
                  placeholder={isEn ? "School / Department or Profession (Optional)" : "Okul / Bölüm veya Meslek (Opsiyonel)"}
                  value={regSchool}
                  onChange={(e) => setRegSchool(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required onInvalid={handleCustomInvalid} onInput={handleCustomInput} className="mt-0.5 accent-[#16A34A]"/>
                  <span>{isEn ? "I approve my event registration under data protection terms." : "KVKK kapsamında etkinlik kaydımın oluşturulmasını onaylıyorum."}</span>
                </label>
                <button
                  type="submit"
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 rounded-xl text-sm transition"
                >
                  {isEn ? "Complete Registration" : "Kayd\u0131 Tamamla"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Fotoğraf & Video Lightbox Modal */}
      {selectedImageForLightbox && (
        <div
          onClick={() => setSelectedImageForLightbox(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setSelectedImageForLightbox(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#0D3B66] text-white flex items-center justify-center"
            >
              <X size={18} />
            </button>

            {selectedImageForLightbox.mediaType === "video" ? (
              getYoutubeId(selectedImageForLightbox.image) ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${getYoutubeId(selectedImageForLightbox.image)}?autoplay=1`}
                    title={pickEn(selectedImageForLightbox.title_en, selectedImageForLightbox.title)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video
                  src={selectedImageForLightbox.image}
                  controls
                  autoPlay
                  className="w-full max-h-[70vh] bg-black"
                />
              )
            ) : (
              <img
                src={selectedImageForLightbox.image}
                alt={pickEn(selectedImageForLightbox.title_en, selectedImageForLightbox.title)}
                className="w-full max-h-[70vh] object-cover"
              />
            )}

            <div className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#16A34A] text-white">
                  {trText(selectedImageForLightbox.category)}
                </span>
                <h3 className="font-bold text-base text-[#0D3B66] mt-1">
                  {pickEn(selectedImageForLightbox.title_en, selectedImageForLightbox.title)}
                </h3>
              </div>
              <span className="text-xs text-slate-500">{pickEn(selectedImageForLightbox.date_en, selectedImageForLightbox.date)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}









