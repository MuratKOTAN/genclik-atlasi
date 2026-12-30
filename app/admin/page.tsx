"use client";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Download,
  LogOut,
  Calendar,
  Users,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  LayoutDashboard,
  Compass,
  FolderKanban,
  BarChart3,
  ExternalLink,
  Mail,
  Megaphone,
  Settings,
  KeyRound,
  ShieldCheck,
  MapPin,
  Phone,
  Globe,
  Video,
  PlayCircle,
  HeartHandshake,
  Sparkles,
  BookOpen,
  Link2,
  XCircle,
  Clock,
  MessageCircle
} from "lucide-react";

function getYoutubeThumbnail(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : "";
}

export default function AdminPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const volImgInputRef = useRef<HTMLInputElement | null>(null);
  const heroImgInputRef = useRef<HTMLInputElement | null>(null);
  const galBannerInputRef = useRef<HTMLInputElement | null>(null);
  const contactBannerInputRef = useRef<HTMLInputElement | null>(null);
  const contactCardInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "hero_settings" | "corporate" | "events" | "gallery" | "volunteers" | "vol_settings" | "registrations" | "messages" | "announcements" | "settings" | "account">("dashboard");

  const [events, setEvents] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const slideInputRef = useRef<HTMLInputElement | null>(null);
  const [slideTitle, setSlideTitle] = useState("");
  const [slideSubtitle, setSlideSubtitle] = useState("");
  const [slideLink, setSlideLink] = useState("");
  const [slideFile, setSlideFile] = useState<File | null>(null);
  const [slidePreview, setSlidePreview] = useState<string | null>(null);
  const [uploadingSlide, setUploadingSlide] = useState(false);

  // Hesap & Giriş Bilgileri State'leri
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingEmail, setUpdatingEmail] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Ana Sayfa Vitrin (Hero) State'leri
  const [heroBadge, setHeroBadge] = useState("Muş Merkezli Gençlik & Kültür Hareketi");
  const [heroTitle1, setHeroTitle1] = useState("Gençlerle Kültürel ve Sosyal");
  const [heroTitleHighlight, setHeroTitleHighlight] = useState("Yolculuğa Katıl!");
  const [heroDescription, setHeroDescription] = useState("Gençlik Atlası Derneği; eğitim atölyelerinden doğa kamplarına, kültür-sanat buluşmalarından teknoloji ve STEM projelerine kadar gençlerin enerjisini toplumsal faydaya dönüştürür.");
  const [heroImageUrl, setHeroImageUrl] = useState("https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80");
  const [heroImageBadge, setHeroImageBadge] = useState("BİRLİKTE ÜRETİYORUZ");
  const [heroImageCaption, setHeroImageCaption] = useState("Ulusal ve yerel projelerde aktif görev alan gençlik topluluğu");
  const [heroImgFile, setHeroImgFile] = useState<File | null>(null);
  const [heroImgPreview, setHeroImgPreview] = useState<string | null>(null);
  const [savingHeroSettings, setSavingHeroSettings] = useState(false);

  // Site Ayarları, Logo & İletişim State'leri
  const [siteLogo, setSiteLogo] = useState<string>("");
  const [orgName, setOrgName] = useState("GENÇLİK ATLASI DERNEĞİ");
  const [orgSlogan, setOrgSlogan] = useState("Gençlerle Kültürel Yolculuk");
  const [contactAddress, setContactAddress] = useState("Muş, Türkiye");
  const [contactPhone, setContactPhone] = useState("+90 546 401 05 92");
  const [contactEmail, setContactEmail] = useState("veysiozzz@gmail.com");
  const [contactWebsite, setContactWebsite] = useState("genclik-atlasi.vercel.app");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [contactBannerUrl, setContactBannerUrl] = useState("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80");
  const [contactCardUrl, setContactCardUrl] = useState("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80");
  const [contactBannerFile, setContactBannerFile] = useState<File | null>(null);
  const [contactBannerPreview, setContactBannerPreview] = useState<string | null>(null);
  const [contactCardFile, setContactCardFile] = useState<File | null>(null);
  const [contactCardPreview, setContactCardPreview] = useState<string | null>(null);

  // Gönüllü Bölümü İçerik Ayarları
  const [volTitle, setVolTitle] = useState("Gönüllü Ol");
  const [volSubtitle, setVolSubtitle] = useState("Gençlik Atlası’nın bir parçası ol, projelerde, etkinliklerde ve toplumsal çalışmalarda aktif rol alarak gençlerle birlikte fark yarat!");
  const [volImageUrl, setVolImageUrl] = useState("https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80");
  const [volReasons, setVolReasons] = useState("Ulusal ve uluslararası projelerde yer alma\nYeni beceriler kazanma ve deneyim edinme\nFarklı kültürlerden gençlerle tanışma\nSosyal etki yaratma ve topluma katkı sağlama\nKatılım ve gönüllülük belgesi alma");
  const [volAreas, setVolAreas] = useState("Eğitim ve Atölye\nSpor Etkinlikleri\nDoğa ve Kamp\nKültür ve Sanat\nTeknoloji ve STEM\nProje ve Etkinlik Desteği");
  const [volImgFile, setVolImgFile] = useState<File | null>(null);
  const [volImgPreview, setVolImgPreview] = useState<string | null>(null);
  const [savingVolSettings, setSavingVolSettings] = useState(false);

  // Galeri Üst Vitrin (Banner) Ayarları
  const [galBannerTitle, setGalBannerTitle] = useState("Fotoğraf ve Video Galerisi");
  const [galBannerSubtitle, setGalBannerSubtitle] = useState("Etkinliklerimizden, projelerimizden ve gençlik çalışmalarımızdan öne çıkan anlar...");
  const [galBannerImageUrl, setGalBannerImageUrl] = useState("https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80");
  const [galBannerFile, setGalBannerFile] = useState<File | null>(null);
  const [galBannerPreview, setGalBannerPreview] = useState<string | null>(null);
  const [savingGalBanner, setSavingGalBanner] = useState(false);

  // Etkinlik State'leri
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [routeCategory, setRouteCategory] = useState("Teknoloji & İnovasyon");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("Muş Gençlik Merkezi");
  const [quota, setQuota] = useState(30);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [isPast, setIsPast] = useState(false);

  // Galeri State'leri
  const [galMediaType, setGalMediaType] = useState<"image" | "video">("image");
  const [galTitle, setGalTitle] = useState("");
  const [galCategory, setGalCategory] = useState("Teknoloji & İnovasyon");
  const [galDateLabel, setGalDateLabel] = useState("");
  const [galImageUrl, setGalImageUrl] = useState("");
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galPreview, setGalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

    // Kurumsal & Faaliyet Alanları State'leri
  const [corporateItems, setCorporateItems] = useState<any[]>([]);
  const [editingCorpId, setEditingCorpId] = useState<string | null>(null);
  const [corpGroupType, setCorpGroupType] = useState<"about" | "activity">("activity");
  const [corpTitle, setCorpTitle] = useState("");
  const [corpSubtitle, setCorpSubtitle] = useState("");
  const [corpContent, setCorpContent] = useState("");
  const [corpImageUrl, setCorpImageUrl] = useState("");
  const [corpVideoUrl, setCorpVideoUrl] = useState("");
  const [corpExternalLink, setCorpExternalLink] = useState("");
  const [corpLinkText, setCorpLinkText] = useState("Detayları İncele");
  const [corpSortOrder, setCorpSortOrder] = useState<number>(1);
  const [corpImgFile, setCorpImgFile] = useState<File | null>(null);
  const [corpVidFile, setCorpVidFile] = useState<File | null>(null);
  const [savingCorp, setSavingCorp] = useState(false);
  const corpImgInputRef = useRef<HTMLInputElement | null>(null);
  const corpVidInputRef = useRef<HTMLInputElement | null>(null);

  // Duyuru State'leri
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/login");
      return;
    }
    setCurrentUserEmail(session.user.email || "");
    setNewEmail(session.user.email || "");
    await fetchAllData();
    setLoading(false);
  };

  const [updatingRegId, setUpdatingRegId] = useState<string | null>(null);

  const getWhatsappRegistrationUrl = (reg: any) => {
    const rawDigits = String(reg.phone || "").replace(/\D/g, "");
    let waDigits = rawDigits;
    if (waDigits.length === 11 && waDigits.startsWith("0")) {
      waDigits = "90" + waDigits.slice(1);
    } else if (waDigits.length === 10 && waDigits.startsWith("5")) {
      waDigits = "90" + waDigits;
    }
    const name = String(reg.full_name || "").trim();
    const evTitle = String(reg.events?.title || "etkinlik").trim();
    const st = String(reg.status || "pending");
    let text = "";
    if (st === "approved") {
      text = `Merhaba ${name}, "${evTitle}" başvurunuz ONAYLANMIŞTIR. Sizi aramızda görmekten mutluluk duyarız! - Gençlik Atlası Derneği`;
    } else if (st === "rejected") {
      text = `Merhaba ${name}, "${evTitle}" başvurunuz bu dönem kontenjan/değerlendirme nedeniyle maalesef onaylanamamıştır. İlginiz için teşekkür eder, sonraki etkinliklerimizde görüşmeyi dileriz. - Gençlik Atlası Derneği`;
    } else {
      text = `Merhaba ${name}, "${evTitle}" başvurunuz alınmıştır ve değerlendirme aşamasındadır. - Gençlik Atlası Derneği`;
    }
    return waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}` : "";
  };

  const handleUpdateRegistrationStatus = async (reg: any, newStatus: "approved" | "rejected") => {
    setUpdatingRegId(reg.id);
    try {
      const reviewedAt = new Date().toISOString();
      const { error } = await supabase
        .from("event_registrations")
        .update({ status: newStatus, reviewed_at: reviewedAt })
        .eq("id", reg.id);

      if (error) {
        alert("Durum güncellenemedi: " + error.message + "\n(Supabase'de status sütununu eklediğinizden emin olun.)");
        return;
      }

      setRegistrations((prev: any[]) =>
        prev.map((item) => (item.id === reg.id ? { ...item, status: newStatus, reviewed_at: reviewedAt } : item))
      );

      if (!reg.email) {
        alert("Durum güncellendi (kayıtta e-posta adresi olmadığı için mail gönderilmedi).");
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/event-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token || ""}`,
        },
        body: JSON.stringify({
          type: newStatus,
          to: reg.email,
          fullName: reg.full_name,
          eventTitle: reg.events?.title || "Etkinlik",
        }),
      });
      const json = await res.json();
      if (json?.sent) {
        alert(newStatus === "approved"
          ? "Başvuru onaylandı ve onay e-postası gönderildi!"
          : "Başvuru reddedildi ve bilgilendirme e-postası gönderildi!");
      } else {
        alert("Durum güncellendi ancak e-posta gönderilemedi: " + (json?.error || "Bilinmeyen hata"));
      }
    } finally {
      setUpdatingRegId(null);
    }
  };

  const [syncingTranslations, setSyncingTranslations] = useState(false);

  const handleSyncMissingTranslations = async () => {
    setSyncingTranslations(true);
    let updatedCount = 0;
    try {
      // Gallery
      for (const item of gallery) {
        if ((item.title && (!item.title_en || item.title_en === item.title)) || (item.date_label && (!item.date_label_en || item.date_label_en === item.date_label))) {
          const tr = await autoTranslateTrToEn({ title: item.title || "", date_label: item.date_label || "" });
          await supabase.from("gallery").update({
            title_en: tr.title || item.title || "",
            date_label_en: tr.date_label || item.date_label || "",
          }).eq("id", item.id);
          updatedCount++;
        }
      }
      // Events
      for (const ev of events) {
        if ((ev.title && (!ev.title_en || ev.title_en === ev.title)) || (ev.description && (!ev.description_en || ev.description_en === ev.description)) || (ev.location && (!ev.location_en || ev.location_en === ev.location))) {
          const tr = await autoTranslateTrToEn({ title: ev.title || "", description: ev.description || "", location: ev.location || "" });
          await supabase.from("events").update({
            title_en: tr.title || ev.title || "",
            description_en: tr.description || ev.description || "",
            location_en: tr.location || ev.location || "",
          }).eq("id", ev.id);
          updatedCount++;
        }
      }
      // Announcements
      for (const ann of announcements) {
        if ((ann.title && (!ann.title_en || ann.title_en === ann.title)) || (ann.content && (!ann.content_en || ann.content_en === ann.content))) {
          const tr = await autoTranslateTrToEn({ title: ann.title || "", content: ann.content || "" });
          await supabase.from("announcements").update({
            title_en: tr.title || ann.title || "",
            content_en: tr.content || ann.content || "",
          }).eq("id", ann.id);
          updatedCount++;
        }
      }
      // Hero Slides
      for (const sl of heroSlides) {
        if ((sl.title && (!sl.title_en || sl.title_en === sl.title)) || (sl.subtitle && (!sl.subtitle_en || sl.subtitle_en === sl.subtitle))) {
          const tr = await autoTranslateTrToEn({ title: sl.title || "", subtitle: sl.subtitle || "" });
          await supabase.from("hero_slides").update({
            title_en: tr.title || sl.title || "",
            subtitle_en: tr.subtitle || sl.subtitle || "",
          }).eq("id", sl.id);
          updatedCount++;
        }
      }
      // Corporate Sections
      for (const cp of corporateItems) {
        if ((cp.title && (!cp.title_en || cp.title_en === cp.title)) || (cp.subtitle && (!cp.subtitle_en || cp.subtitle_en === cp.subtitle)) || (cp.content && (!cp.content_en || cp.content_en === cp.content))) {
          const tr = await autoTranslateTrToEn({ title: cp.title || "", subtitle: cp.subtitle || "", content: cp.content || "" });
          await supabase.from("corporate_sections").update({
            title_en: tr.title || cp.title || "",
            subtitle_en: cp.subtitle ? (tr.subtitle || cp.subtitle) : null,
            content_en: tr.content || cp.content || "",
          }).eq("id", cp.id);
          updatedCount++;
        }
      }
      await fetchAllData();
      alert(updatedCount > 0 ? `${updatedCount} kaydın İngilizce çevirisi otomatik tamamlandı!` : "Tüm kayıtların İngilizce çevirileri zaten güncel.");
    } finally {
      setSyncingTranslations(false);
    }
  };

  const autoTranslateTrToEn = async (texts: Record<string, string>) => {
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts }),
      });
      const json = await res.json();
      return json?.translations || {};
    } catch {
      return {};
    }
  };

  const fetchAllData = async () => {
    const { data: evData } = await supabase.from("events").select("*").order("event_date", { ascending: false });
    const { data: volData } = await supabase.from("volunteer_applications").select("*").order("created_at", { ascending: false });
    const { data: regData } = await supabase.from("event_registrations").select("*, events(title)").order("created_at", { ascending: false });
    const { data: galData } = await supabase.from("gallery").select("*").order("created_at", { ascending: false });
    const { data: msgData } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    const { data: annData } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
    const { data: slideData } = await supabase.from("hero_slides").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false });
    if (slideData) setHeroSlides(slideData);
    const { data: corpData } = await supabase.from("corporate_sections").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (corpData) setCorporateItems(corpData);
    const { data: setData } = await supabase.from("site_settings").select("*").eq("id", 1).single();

    if (evData) setEvents(evData);
    if (volData) setVolunteers(volData);
    if (regData) setRegistrations(regData);
    if (galData) setGallery(galData);
    if (msgData) setMessages(msgData);
    if (annData) setAnnouncements(annData);
    if (setData) {
      setSiteLogo(setData.logo_url || "");
      setOrgName(setData.org_name || "GENÇLİK ATLASI DERNEĞİ");
      setOrgSlogan(setData.org_slogan || "Gençlerle Kültürel Yolculuk");
      setContactAddress(setData.contact_address || "Muş, Türkiye");
      setContactPhone(setData.contact_phone || "+90 546 401 05 92");
      setContactEmail(setData.contact_email || "veysiozzz@gmail.com");
      setContactWebsite(setData.contact_website || "genclik-atlasi.vercel.app");
      setYoutubeUrl(setData.youtube_url || "");
      setInstagramUrl(setData.instagram_url || "");
      setTwitterUrl(setData.twitter_url || "");
      setFacebookUrl(setData.facebook_url || "");
      setLinkedinUrl(setData.linkedin_url || "");
      if (setData.contact_banner_url) setContactBannerUrl(setData.contact_banner_url);
      if (setData.contact_card_url) setContactCardUrl(setData.contact_card_url);
      if (setData.vol_title) setVolTitle(setData.vol_title);
      if (setData.vol_subtitle) setVolSubtitle(setData.vol_subtitle);
      if (setData.vol_image_url) setVolImageUrl(setData.vol_image_url);
      if (setData.vol_reasons) setVolReasons(setData.vol_reasons);
      if (setData.vol_areas) setVolAreas(setData.vol_areas);
      if (setData.hero_badge) setHeroBadge(setData.hero_badge);
      if (setData.hero_title_1) setHeroTitle1(setData.hero_title_1);
      if (setData.hero_title_highlight) setHeroTitleHighlight(setData.hero_title_highlight);
      if (setData.hero_description) setHeroDescription(setData.hero_description);
      if (setData.hero_image_url) setHeroImageUrl(setData.hero_image_url);
      if (setData.hero_image_badge) setHeroImageBadge(setData.hero_image_badge);
      if (setData.hero_image_caption) setHeroImageCaption(setData.hero_image_caption);
      if (setData.gal_title) setGalBannerTitle(setData.gal_title);
      if (setData.gal_subtitle) setGalBannerSubtitle(setData.gal_subtitle);
      if (setData.gal_image_url) setGalBannerImageUrl(setData.gal_image_url);
    }
  };

  const handleSlideFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSlideFile(file);
    if (file) setSlidePreview(URL.createObjectURL(file));
  };

  const handleAddSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideFile && !editingSlideId) return alert("Lütfen bilgisayarınızdan bir slayt görseli seçin.");
    setUploadingSlide(true);

    let finalImageUrl = editingSlideImageUrl;

    if (slideFile) {
      const ext = slideFile.name.split(".").pop() || "jpg";
      const fileName = `slide-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, slideFile, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setUploadingSlide(false);
        return alert("Slayt görseli yüklenemedi: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalImageUrl = publicData.publicUrl;
    }

    const trSlide = await autoTranslateTrToEn({ title: slideTitle, subtitle: slideSubtitle });
    const slidePayload = {
      title: slideTitle,
      title_en: trSlide.title || slideTitle,
      subtitle: slideSubtitle,
      subtitle_en: trSlide.subtitle || slideSubtitle,
      image_url: finalImageUrl,
      link_url: slideLink,
      ...(editingSlideId ? {} : { sort_order: heroSlides.length + 1 })
    };
    const { error } = editingSlideId
      ? await supabase.from("hero_slides").update(slidePayload).eq("id", editingSlideId)
      : await supabase.from("hero_slides").insert([slidePayload]);
    if (!error && editingSlideId) {
      setEditingSlideId(null);
      setEditingSlideImageUrl("");
    }

    setUploadingSlide(false);

    if (!error) {
      setSlideTitle("");
      setSlideSubtitle("");
      setSlideLink("");
      setSlideFile(null);
      setSlidePreview(null);
      if (slideInputRef.current) slideInputRef.current.value = "";
      fetchAllData();
      alert("Yeni manşet slaytı eklendi!");
    } else {
      alert("Hata: " + error.message);
    }
  };

  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [editingSlideImageUrl, setEditingSlideImageUrl] = useState<string>("");

  const resetSlideForm = () => {
    setEditingSlideId(null);
    setEditingSlideImageUrl("");
    setSlideTitle("");
    setSlideSubtitle("");
    setSlideLink("");
    setSlideFile(null);
    setSlidePreview(null);
  };

  const handleEditSlide = (sl: any) => {
    setEditingSlideId(sl.id);
    setEditingSlideImageUrl(sl.image_url || "");
    setSlideTitle(sl.title || "");
    setSlideSubtitle(sl.subtitle || "");
    setSlideLink(sl.link_url || "");
    setSlideFile(null);
    setSlidePreview(sl.image_url || null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteSlide = async (id: string) => {
    if (!confirm("Bu slaytı kaldırmak istediğinize emin misiniz?")) return;
    await supabase.from("hero_slides").delete().eq("id", id);
    fetchAllData();
  };

  const handleHeroImgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setHeroImgFile(file);
    if (file) {
      setHeroImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveHeroSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingHeroSettings(true);
    let finalHeroImage = heroImageUrl;

    if (heroImgFile) {
      const ext = heroImgFile.name.split(".").pop() || "jpg";
      const fileName = `hero-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, heroImgFile, { cacheControl: "3600", upsert: true });

      if (uploadError) {
        setSavingHeroSettings(false);
        return alert("Görsel yükleme hatası: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalHeroImage = publicData.publicUrl;
    }

    const trHero = await autoTranslateTrToEn({
      hero_badge: heroBadge,
      hero_title_1: heroTitle1,
      hero_title_highlight: heroTitleHighlight,
      hero_description: heroDescription,
      hero_image_badge: heroImageBadge,
      hero_image_caption: heroImageCaption,
    });
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      hero_badge: heroBadge,
      hero_badge_en: trHero.hero_badge || heroBadge,
      hero_title_1: heroTitle1,
      hero_title_1_en: trHero.hero_title_1 || heroTitle1,
      hero_title_highlight: heroTitleHighlight,
      hero_title_highlight_en: trHero.hero_title_highlight || heroTitleHighlight,
      hero_description: heroDescription,
      hero_description_en: trHero.hero_description || heroDescription,
      hero_image_url: finalHeroImage,
      hero_image_badge: heroImageBadge,
      hero_image_badge_en: trHero.hero_image_badge || heroImageBadge,
      hero_image_caption: heroImageCaption,
      hero_image_caption_en: trHero.hero_image_caption || heroImageCaption,
      updated_at: new Date().toISOString()
    });

    setSavingHeroSettings(false);

    if (!error) {
      setHeroImageUrl(finalHeroImage);
      setHeroImgFile(null);
      setHeroImgPreview(null);
      alert("Ana sayfa vitrin alanı başarıyla güncellendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || newEmail === currentUserEmail) {
      return alert("Lütfen mevcut e-posta adresinizden farklı bir adres girin.");
    }
    setUpdatingEmail(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setUpdatingEmail(false);

    if (!error) {
      alert("E-posta güncelleme isteği gönderildi! Değişikliğin tamamlanması için yeni e-posta adresinize gelen onay bağlantısına tıklayın.");
    } else {
      alert("E-posta güncellenemedi: " + error.message);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return alert("Yeni şifreniz en az 6 karakter olmalıdır.");
    }
    if (newPassword !== confirmPassword) {
      return alert("Girdiğiniz şifreler birbiriyle eşleşmiyor.");
    }
    setUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setUpdatingPassword(false);

    if (!error) {
      setNewPassword("");
      setConfirmPassword("");
      alert("Yönetici şifreniz başarıyla güncellendi!");
    } else {
      alert("Şifre güncellenemedi: " + error.message);
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleGalBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setGalBannerFile(file);
    if (file) {
      setGalBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveGalBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGalBanner(true);
    let finalBannerImage = galBannerImageUrl;

    if (galBannerFile) {
      const ext = galBannerFile.name.split(".").pop() || "jpg";
      const fileName = `gallery-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, galBannerFile, { cacheControl: "3600", upsert: true });

      if (uploadError) {
        setSavingGalBanner(false);
        return alert("Görsel yükleme hatası: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalBannerImage = publicData.publicUrl;
    }

    const trGalBanner = await autoTranslateTrToEn({ gal_title: galBannerTitle, gal_subtitle: galBannerSubtitle });
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      gal_title: galBannerTitle,
      gal_title_en: trGalBanner.gal_title || galBannerTitle,
      gal_subtitle: galBannerSubtitle,
      gal_subtitle_en: trGalBanner.gal_subtitle || galBannerSubtitle,
      gal_image_url: finalBannerImage,
      updated_at: new Date().toISOString()
    });

    setSavingGalBanner(false);

    if (!error) {
      setGalBannerImageUrl(finalBannerImage);
      setGalBannerFile(null);
      setGalBannerPreview(null);
      alert("Galeri üst vitrin alanı başarıyla güncellendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const handleVolImgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setVolImgFile(file);
    if (file) {
      setVolImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveVolSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVolSettings(true);
    let finalVolImage = volImageUrl;

    if (volImgFile) {
      const ext = volImgFile.name.split(".").pop() || "jpg";
      const fileName = `volunteer-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, volImgFile, { cacheControl: "3600", upsert: true });

      if (uploadError) {
        setSavingVolSettings(false);
        return alert("Görsel yükleme hatası: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalVolImage = publicData.publicUrl;
    }

    const trVol = await autoTranslateTrToEn({ vol_title: volTitle, vol_subtitle: volSubtitle });
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      vol_title: volTitle,
      vol_title_en: trVol.vol_title || volTitle,
      vol_subtitle: volSubtitle,
      vol_subtitle_en: trVol.vol_subtitle || volSubtitle,
      vol_image_url: finalVolImage,
      vol_reasons: volReasons,
      vol_areas: volAreas,
      updated_at: new Date().toISOString()
    });

    setSavingVolSettings(false);

    if (!error) {
      setVolImageUrl(finalVolImage);
      setVolImgFile(null);
      setVolImgPreview(null);
      alert("Gönüllü Ol bölümü başarıyla güncellendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    let finalLogoUrl = siteLogo;
    let finalBannerUrl = contactBannerUrl;
    let finalCardUrl = contactCardUrl;

    if (logoFile) {
      const ext = logoFile.name.split(".").pop() || "png";
      const fileName = `logo-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, logoFile, { cacheControl: "3600", upsert: true });
      if (uploadError) {
        setSavingSettings(false);
        return alert("Logo yükleme hatası: " + uploadError.message);
      }
      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalLogoUrl = publicData.publicUrl;
    }

    if (contactBannerFile) {
      const ext = contactBannerFile.name.split(".").pop() || "jpg";
      const fileName = `contact-banner-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, contactBannerFile, { cacheControl: "3600", upsert: true });
      if (uploadError) {
        setSavingSettings(false);
        return alert("Üst kapak görseli yükleme hatası: " + uploadError.message);
      }
      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalBannerUrl = publicData.publicUrl;
    }

    if (contactCardFile) {
      const ext = contactCardFile.name.split(".").pop() || "jpg";
      const fileName = `contact-card-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, contactCardFile, { cacheControl: "3600", upsert: true });
      if (uploadError) {
        setSavingSettings(false);
        return alert("Konum kartı görseli yükleme hatası: " + uploadError.message);
      }
      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalCardUrl = publicData.publicUrl;
    }

    const trOrg = await autoTranslateTrToEn({ org_name: orgName, org_slogan: orgSlogan });
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      logo_url: finalLogoUrl,
      org_name: orgName,
      org_name_en: trOrg.org_name || orgName,
      org_slogan: orgSlogan,
      org_slogan_en: trOrg.org_slogan || orgSlogan,
      contact_address: contactAddress,
      contact_phone: contactPhone,
      contact_email: contactEmail,
      contact_website: contactWebsite,
      youtube_url: youtubeUrl,
      instagram_url: instagramUrl,
      twitter_url: twitterUrl,
      facebook_url: facebookUrl,
      linkedin_url: linkedinUrl,
      contact_banner_url: finalBannerUrl,
      contact_card_url: finalCardUrl,
      updated_at: new Date().toISOString()
    });

    setSavingSettings(false);

    if (!error) {
      setSiteLogo(finalLogoUrl);
      setContactBannerUrl(finalBannerUrl);
      setContactCardUrl(finalCardUrl);
      setLogoFile(null);
      setLogoPreview(null);
      setContactBannerFile(null);
      setContactBannerPreview(null);
      setContactCardFile(null);
      setContactCardPreview(null);
      alert("Logo, kurumsal bilgiler, iletişim ve sağ görseller başarıyla güncellendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

    const resetCorpForm = () => {
    setEditingCorpId(null);
    setCorpGroupType("activity");
    setCorpTitle("");
    setCorpSubtitle("");
    setCorpContent("");
    setCorpImageUrl("");
    setCorpVideoUrl("");
    setCorpExternalLink("");
    setCorpLinkText("Detayları İncele");
    setCorpSortOrder(corporateItems.length + 1);
    setCorpImgFile(null);
    setCorpVidFile(null);
  };

  const handleEditCorp = (item: any) => {
    setEditingCorpId(item.id);
    setCorpGroupType(item.group_type || "activity");
    setCorpTitle(item.title || "");
    setCorpSubtitle(item.subtitle || "");
    setCorpContent(item.content || "");
    setCorpImageUrl(item.image_url || "");
    setCorpVideoUrl(item.video_url || "");
    setCorpExternalLink(item.external_link || "");
    setCorpLinkText(item.link_text || "Detayları İncele");
    setCorpSortOrder(item.sort_order || 1);
    setCorpImgFile(null);
    setCorpVidFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveCorp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCorp(true);
    let finalImg = corpImageUrl.trim();
    let finalVid = corpVideoUrl.trim();

    if (corpImgFile) {
      const ext = corpImgFile.name.split(".").pop() || "jpg";
      const fileName = `corp-img-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("gallery").upload(fileName, corpImgFile, { cacheControl: "3600", upsert: true });
      if (upErr) {
        setSavingCorp(false);
        return alert("Resim yükleme hatası: " + upErr.message);
      }
      finalImg = supabase.storage.from("gallery").getPublicUrl(fileName).data.publicUrl;
    }

    if (corpVidFile) {
      const ext = corpVidFile.name.split(".").pop() || "mp4";
      const fileName = `corp-vid-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("gallery").upload(fileName, corpVidFile, { cacheControl: "3600", upsert: true });
      if (upErr) {
        setSavingCorp(false);
        return alert("Video yükleme hatası: " + upErr.message);
      }
      finalVid = supabase.storage.from("gallery").getPublicUrl(fileName).data.publicUrl;
    }

    const trCorp = await autoTranslateTrToEn({
      title: corpTitle,
      subtitle: corpSubtitle || "",
      content: corpContent,
    });
    const payload = {
      group_type: corpGroupType,
      title: corpTitle,
      title_en: trCorp.title || corpTitle,
      subtitle: corpSubtitle || null,
      subtitle_en: corpSubtitle ? (trCorp.subtitle || corpSubtitle) : null,
      content: corpContent,
      content_en: trCorp.content || corpContent,
      image_url: finalImg || null,
      video_url: finalVid || null,
      external_link: corpExternalLink || null,
      link_text: corpLinkText || "Detayları İncele",
      sort_order: Number(corpSortOrder) || 0
    };

    const { error } = editingCorpId
      ? await supabase.from("corporate_sections").update(payload).eq("id", editingCorpId)
      : await supabase.from("corporate_sections").insert([payload]);

    setSavingCorp(false);
    if (!error) {
      resetCorpForm();
      fetchAllData();
      alert(editingCorpId ? "Bölüm başarıyla güncellendi!" : "Yeni bölüm başarıyla eklendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const handleDeleteCorp = async (id: string) => {
    if (!confirm("Bu içeriği silmek istediğinize emin misiniz?")) return;
    await supabase.from("corporate_sections").delete().eq("id", id);
    if (editingCorpId === id) resetCorpForm();
    fetchAllData();
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const trEv = await autoTranslateTrToEn({ title, description, location });
    const { error } = await supabase.from("events").insert([{
      title,
      title_en: trEv.title || title,
      description,
      description_en: trEv.description || description,
      route_category: routeCategory,
      event_date: new Date(eventDate).toISOString(),
      location,
      location_en: trEv.location || location,
      quota,
      cover_image_url: coverImageUrl || null,
      is_past: isPast,
    }]);

    if (!error) {
      setTitle(""); setDescription(""); setEventDate(""); setCoverImageUrl(""); setIsPast(false);
      fetchAllData();
      alert("Etkinlik başarıyla eklendi!");
    } else {
      alert("Hata: " + error.message);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Bu etkinliği silmek istediğinize emin misiniz?")) return;
    await supabase.from("events").delete().eq("id", id);
    fetchAllData();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setGalFile(file);
    if (file) {
      setGalPreview(URL.createObjectURL(file));
    } else {
      setGalPreview(null);
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    let finalMediaUrl = galImageUrl.trim();

    if (galFile) {
      const ext = galFile.name.split(".").pop() || (galMediaType === "video" ? "mp4" : "jpg");
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, galFile, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setUploading(false);
        return alert("Dosya yükleme hatası: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalMediaUrl = publicData.publicUrl;
    }

    if (!finalMediaUrl) {
      setUploading(false);
      return alert(
        galMediaType === "video"
          ? "Lütfen bilgisayarınızdan bir video (.mp4) seçin veya YouTube video bağlantısı girin."
          : "Lütfen bilgisayarınızdan bir fotoğraf seçin veya doğrudan görsel URL'si girin."
      );
    }

    const trGal = await autoTranslateTrToEn({ title: galTitle, date_label: galDateLabel || "" });
    const galPayload = {
      title: galTitle,
      title_en: trGal.title || galTitle,
      category: galCategory,
      date_label: galDateLabel || new Date().toLocaleDateString("tr-TR"),
      date_label_en: galDateLabel ? (trGal.date_label || galDateLabel) : new Date().toLocaleDateString("en-US"),
      image_url: finalMediaUrl,
      media_type: galMediaType
    };
    const { error } = editingGalId
      ? await supabase.from("gallery").update(galPayload).eq("id", editingGalId)
      : await supabase.from("gallery").insert([galPayload]);
    if (!error && editingGalId) {
      setEditingGalId(null);
    }

    setUploading(false);

    if (!error) {
      setGalTitle("");
      setGalDateLabel("");
      setGalImageUrl("");
      setGalFile(null);
      setGalPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchAllData();
      alert(galMediaType === "video" ? "Video galeriye başarıyla eklendi!" : "Fotoğraf galeriye başarıyla eklendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const [editingGalId, setEditingGalId] = useState<string | null>(null);

  const resetGalForm = () => {
    setEditingGalId(null);
    setGalTitle("");
    setGalCategory("Teknoloji & İnovasyon");
    setGalDateLabel("");
    setGalImageUrl("");
    setGalMediaType("image");
    setGalFile(null);
    setGalPreview(null);
  };

  const handleEditGallery = (item: any) => {
    setEditingGalId(item.id);
    setGalMediaType(item.media_type === "video" ? "video" : "image");
    setGalTitle(item.title || "");
    setGalCategory(item.category || "Teknoloji & İnovasyon");
    setGalDateLabel(item.date_label || "");
    setGalImageUrl(item.image_url || "");
    setGalFile(null);
    setGalPreview(item.media_type === "video" ? null : (item.image_url || null));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm("Bu içeriği galeriden kaldırmak istediğinize emin misiniz?")) return;
    await supabase.from("gallery").delete().eq("id", id);
    fetchAllData();
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const trAnn = await autoTranslateTrToEn({ title: annTitle, content: annContent });
    const { error } = await supabase.from("announcements").insert([{
      title: annTitle,
      title_en: trAnn.title || annTitle,
      content: annContent,
      content_en: trAnn.content || annContent,
      is_active: true
    }]);
    if (!error) {
      setAnnTitle("");
      setAnnContent("");
      fetchAllData();
      alert("Duyuru yayınlandı!");
    } else {
      alert("Hata: " + error.message);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await supabase.from("announcements").delete().eq("id", id);
    fetchAllData();
  };

  const handleDeleteRegistration = async (id: string) => {
    if (!confirm("Bu etkinlik kaydını silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("event_registrations").delete().eq("id", id);
    if (error) {
      alert("Kayıt silinemedi: " + error.message);
    } else {
      fetchAllData();
    }
  };

  const handleDeleteVolunteer = async (id: string) => {
    if (!confirm("Bu gönüllü başvurusunu silmek istediğinize emin misiniz?")) return;
    await supabase.from("volunteer_applications").delete().eq("id", id);
    fetchAllData();
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm("Bu mesajı silmek istediğinize emin misiniz?")) return;
    await supabase.from("contact_messages").delete().eq("id", id);
    fetchAllData();
  };

  const exportCSV = (rows: any[], filename: string) => {
    if (!rows.length) return alert("İndirilecek veri bulunamadı.");
    const headers = Object.keys(rows[0]).join(",");
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [
      headers,
      ...rows.map((r) => Object.values(r).map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) return <div className="p-10 text-center text-slate-600">Yönetim Paneli Yükleniyor...</div>;

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-800 flex flex-col md:flex-row">
      {/* Sol Koyu Mavi Kurumsal Sidebar */}
      <aside className="w-full md:w-64 bg-[#0D3B66] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            {siteLogo ? (
              <img src={siteLogo} alt="Logo" className="w-11 h-11 object-contain rounded-xl bg-white p-0.5 shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-emerald-400/50 shrink-0">
                <Compass size={22} className="text-emerald-300" />
              </div>
            )}
            <div>
              <h1 className="font-extrabold text-sm leading-tight">Gençlik Atlası Derneği</h1>
              <p className="text-[11px] text-sky-200">Yönetim Paneli</p>
            </div>
          </div>

          <nav className="p-3 space-y-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "dashboard" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <LayoutDashboard size={16} /> Ana Panel
            </button>
            <button
              onClick={() => setActiveTab("hero_settings")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "hero_settings" ? "bg-[#16A34A] text-white shadow-xs" : "text-emerald-200 hover:bg-white/10"
              }`}
            >
              <Sparkles size={16} /> Ana Sayfa Vitrin
            </button>
                        <button
              onClick={() => setActiveTab("corporate")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${activeTab === "corporate" ? "bg-[#16A34A] text-white shadow-xs" : "text-emerald-200 hover:bg-white/10"}`}
            >
              <BookOpen size={16} /> Kurumsal & Faaliyetler ({corporateItems.length})
            </button>
            <button
              onClick={() => setActiveTab("events")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "events" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <Calendar size={16} /> Etkinlik Yönetimi ({events.length})
            </button>
            <button
              onClick={() => setActiveTab("volunteers")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "volunteers" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <Users size={16} /> Gönüllü Başvuruları ({volunteers.length})
            </button>
            <button
              onClick={() => setActiveTab("vol_settings")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "vol_settings" ? "bg-[#16A34A] text-white shadow-xs" : "text-emerald-200 hover:bg-white/10"
              }`}
            >
              <HeartHandshake size={16} /> Gönüllü Ol Sayfası
            </button>
            <button
              onClick={() => setActiveTab("registrations")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "registrations" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <FolderKanban size={16} /> Etkinlik Kayıtları ({registrations.length})
            </button>
            <button
              onClick={() => setActiveTab("gallery")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "gallery" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <ImageIcon size={16} /> Galeri Yönetimi ({gallery.length})
            </button>
            <button
              onClick={() => setActiveTab("announcements")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "announcements" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <Megaphone size={16} /> Duyurular ({announcements.length})
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "messages" ? "bg-[#1D63B8] text-white shadow-xs" : "text-sky-100 hover:bg-white/10"
              }`}
            >
              <Mail size={16} /> Gelen Mesajlar ({messages.length})
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "settings" ? "bg-[#16A34A] text-white shadow-xs" : "text-emerald-200 hover:bg-white/10"
              }`}
            >
              <Settings size={16} /> Logo, İletişim & Ayarlar
            </button>
            <button
              onClick={() => setActiveTab("account")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition ${
                activeTab === "account" ? "bg-amber-500 text-white shadow-xs" : "text-amber-200 hover:bg-white/10"
              }`}
            >
              <KeyRound size={16} /> Hesap & Giriş Ayarları
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <a
            href="/"
            className="w-full flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 py-2 rounded-xl text-xs font-semibold transition"
          >
            <ExternalLink size={14} /> Siteyi Görüntüle
          </a>
          <button
              type="button"
              onClick={handleSyncMissingTranslations}
              disabled={syncingTranslations}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm"
            >
              {syncingTranslations ? "Çevriliyor..." : "Eksik İngilizce Çevirileri Tamamla"}
            </button>
            <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 bg-red-600/90 hover:bg-red-600 py-2 rounded-xl text-xs font-semibold transition"
          >
            <LogOut size={14} /> Güvenli Çıkış
          </button>
        </div>
      </aside>

      {/* Sağ Ana İçerik */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-2 text-[#0D3B66] font-extrabold text-lg">
            <BarChart3 size={20} className="text-[#1D63B8]" />
            <span>
              {activeTab === "dashboard" && "Ana Panel"}
              {activeTab === "hero_settings" && "Ana Sayfa Vitrin & Karşılama Alanı"}`n              {activeTab === "corporate" && "Kurumsal İçerikler & Faaliyet Alanları (Resim, Video, Link)"}
              {activeTab === "events" && "Etkinlik Yönetimi"}
              {activeTab === "gallery" && "Fotoğraf & Video Galerisi Yönetimi"}
              {activeTab === "volunteers" && "Gönüllü Başvuruları"}
              {activeTab === "vol_settings" && "Gönüllü Ol Bölümü Yönetimi"}
              {activeTab === "registrations" && "Etkinlik Kayıtları"}
              {activeTab === "announcements" && "Duyurular"}
              {activeTab === "messages" && "Gelen İletişim Mesajları"}
              {activeTab === "settings" && "Logo, İletişim & Kurumsal Ayarlar"}
              {activeTab === "account" && "Hesap & Giriş Bilgileri"}
            </span>
          </div>
          <button
            onClick={() => setActiveTab("account")}
            title="Giriş bilgilerini düzenle"
            className="flex items-center gap-2.5 bg-slate-100 hover:bg-slate-200/80 px-3.5 py-1.5 rounded-full border border-slate-200 transition"
          >
            <div className="w-7 h-7 rounded-full bg-[#0D3B66] text-white flex items-center justify-center text-xs font-bold">
              VÖ
            </div>
            <div className="text-left leading-none">
              <p className="text-xs font-bold text-slate-800">Veysi Öz</p>
              <p className="text-[10px] text-slate-500">{currentUserEmail || "Yönetici"}</p>
            </div>
          </button>
        </header>

        <main className="p-6 max-w-6xl w-full mx-auto space-y-6">
                    {/* Kurumsal & Faaliyet Alanları Sekmesi */}
          {activeTab === "corporate" && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveCorp} className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-sm text-[#0D3B66] flex items-center gap-2">
                    <BookOpen size={16} className="text-[#16A34A]" />
                    {editingCorpId ? "İçeriği Düzenle" : "Yeni Kurumsal / Faaliyet Ekle"}
                  </h2>
                  {editingCorpId && (
                    <button type="button" onClick={resetCorpForm} className="text-xs text-red-600 font-bold hover:underline">
                      İptal Et
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Bölüm Grubu</label>
                    <select
                      value={corpGroupType}
                      onChange={(e) => setCorpGroupType(e.target.value as "about" | "activity")}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-semibold"
                    >
                      <option value="about">Derneğimiz (Hakkımızda/Misyon/Vizyon)</option>
                      <option value="activity">Faaliyet Alanları (12 Kart)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Sıra No</label>
                    <input
                      type="number"
                      value={corpSortOrder}
                      onChange={(e) => setCorpSortOrder(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                    />
                  </div>
                </div>

                <input
                  required
                  placeholder="Başlık (Örn: Hakkımızda veya 3. Bilim, Teknoloji ve STEM)"
                  value={corpTitle}
                  onChange={(e) => setCorpTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold"
                />

                <input
                  placeholder="Alt Başlık / Slogan (Opsiyonel)"
                  value={corpSubtitle}
                  onChange={(e) => setCorpSubtitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
                />

                <textarea
                  required
                  rows={5}
                  placeholder="Açıklama Metni..."
                  value={corpContent}
                  onChange={(e) => setCorpContent(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-xs leading-relaxed"
                />

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[11px] font-bold text-[#0D3B66] flex items-center gap-1.5">
                    <ImageIcon size={13} className="text-[#1D63B8]" /> Görsel / Fotoğraf (Opsiyonel)
                  </p>
                  <div className="flex gap-2">
                    <input
                      placeholder="Resim URL'si yapıştırın veya sağdan seçin"
                      value={corpImageUrl}
                      onChange={(e) => setCorpImageUrl(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <input ref={corpImgInputRef} type="file" accept="image/*" onChange={(e) => setCorpImgFile(e.target.files?.[0] || null)} className="hidden" />
                    <button
                      type="button"
                      onClick={() => corpImgInputRef.current?.click()}
                      className="bg-[#1D63B8] text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0"
                    >
                      {corpImgFile ? "Seçildi ✓" : "Dosya Seç"}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[11px] font-bold text-[#0D3B66] flex items-center gap-1.5">
                    <Video size={13} className="text-red-600" /> Video Linki veya Dosyası (Opsiyonel)
                  </p>
                  <div className="flex gap-2">
                    <input
                      placeholder="YouTube linki (https://youtube.com/...) veya MP4 URL"
                      value={corpVideoUrl}
                      onChange={(e) => setCorpVideoUrl(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <input ref={corpVidInputRef} type="file" accept="video/mp4,video/*" onChange={(e) => setCorpVidFile(e.target.files?.[0] || null)} className="hidden" />
                    <button
                      type="button"
                      onClick={() => corpVidInputRef.current?.click()}
                      className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0"
                    >
                      {corpVidFile ? "Seçildi ✓" : "Video Seç"}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[11px] font-bold text-[#0D3B66] flex items-center gap-1.5">
                    <Link2 size={13} className="text-[#16A34A]" /> Harici Bağlantı / Buton Linki (Opsiyonel)
                  </p>
                  <input
                    placeholder="Bağlantı URL'si (Örn: https://... veya #gonullu)"
                    value={corpExternalLink}
                    onChange={(e) => setCorpExternalLink(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Buton Yazısı (Örn: Projeyi İncele, Başvuru Yap)"
                    value={corpLinkText}
                    onChange={(e) => setCorpLinkText(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingCorp}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs transition"
                >
                  {savingCorp ? "Kaydediliyor..." : editingCorpId ? "Değişiklikleri Kaydet" : "Bölümü Yayınla"}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-[#0D3B66]">
                    Kayıtlı Kurumsal Bölümler & Faaliyet Alanları ({corporateItems.length})
                  </h3>
                  <span className="text-[11px] text-slate-500">Düzenle butonuna basarak resim/video/link ekleyebilirsiniz</span>
                </div>

                {corporateItems.map((item) => (
                  <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex justify-between items-start gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.group_type === "about" ? "bg-sky-100 text-[#0D3B66]" : "bg-emerald-100 text-[#16A34A]"}`}>
                          {item.group_type === "about" ? "Derneğimiz" : "Faaliyet Alanı"}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">Sıra: {item.sort_order}</span>
                        {item.image_url && <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-semibold">📷 Resim Var</span>}
                        {item.video_url && <span className="text-[10px] bg-red-50 text-red-700 px-2 py-0.5 rounded font-semibold">🎬 Video Var</span>}
                        {item.external_link && <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-semibold">🔗 Link Var</span>}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2">{item.content}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleEditCorp(item)}
                        className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0D3B66] font-bold text-xs transition"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDeleteCorp(item.id)}
                        className="p-1.5 rounded-xl text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ana Sayfa Vitrin (Hero) Düzenleme Sekmesi */}
          {activeTab === "hero_settings" && (
            <div className="space-y-8">
              {/* Üst Manşet Slider Yönetimi */}
              <div className="grid md:grid-cols-3 gap-6">
                <form onSubmit={handleAddSlide} className="bg-white p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-3.5">
                  <h2 className="font-extrabold text-sm text-[#0D3B66] flex items-center gap-2">
                    <Plus size={16} className="text-[#16A34A]" /> {editingSlideId ? "Manşet Slaytını Düzenle" : "Üst Manşet Slider Ekle"}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Üst menünün hemen altında kayan proje afişleri ve görseller ekleyin (Önerilen boyut: 16:9 (örneğin 1920x1080 px)).
                  </p>
                  <input
                    required
                    placeholder="Slayt Üzeri Başlık (Örn: GENÇLİK ATLASI DERNEĞİ)"
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
                  />
                  <input
                    placeholder="Alt Açıklama (Opsiyonel)"
                    value={slideSubtitle}
                    onChange={(e) => setSlideSubtitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
                  />
                  <input
                    placeholder="Tıklanınca Gidilecek Link (Opsiyonel)"
                    value={slideLink}
                    onChange={(e) => setSlideLink(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
                  />
                  <div
                    onClick={() => slideInputRef.current?.click()}
                    className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] rounded-2xl p-4 text-center cursor-pointer transition bg-slate-50 space-y-2"
                  >
                    <input
                      ref={slideInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSlideFileChange}
                      className="hidden"
                    />
                    {slidePreview ? (
                      <img src={slidePreview} alt="Slayt Önizleme" className="w-full h-28 object-cover rounded-xl mx-auto" />
                    ) : (
                      <>
                        <Upload size={20} className="mx-auto text-[#1D63B8]" />
                        <p className="text-xs font-bold text-slate-700">Bilgisayardan Afiş / Fotoğraf Seç</p>
                      </>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={uploadingSlide}
                    className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs transition"
                  >
                    {uploadingSlide ? "Kaydediliyor..." : editingSlideId ? "Değişiklikleri Kaydet" : "Manşete Ekle"}
                  </button>
                  {editingSlideId && (
                    <button
                      type="button"
                      onClick={resetSlideForm}
                      className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl text-xs transition"
                    >
                      Düzenlemeyi İptal Et
                    </button>
                  )}
                </form>

                <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-3">
                  <h3 className="font-extrabold text-sm text-[#0D3B66]">
                    Aktif Manşet Slaytları ({heroSlides.length})
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {heroSlides.map((sl, idx) => (
                      <div key={sl.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between">
                        <div>
                          <div className="relative h-32 bg-slate-900">
                            <img src={sl.image_url} alt={sl.title} className="w-full h-full object-cover" />
                            <span className="absolute top-2 left-2 bg-[#0D3B66]/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                              Slayt #{idx + 1}
                            </span>
                          </div>
                          <div className="p-3">
                            <p className="font-bold text-xs text-slate-900 line-clamp-1">{sl.title}</p>
                            {sl.subtitle && <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{sl.subtitle}</p>}
                          </div>
                        </div>
                        <div className="px-3 pb-2.5 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditSlide(sl)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0D3B66] hover:bg-blue-50 px-2.5 py-1 rounded-lg"
                          >
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(sl.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg"
                          >
                            <Trash2 size={13} /> Sil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            <form onSubmit={handleSaveHeroSettings} className="grid lg:grid-cols-2 gap-6 items-start">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <Sparkles size={18} className="text-[#16A34A]" /> Sol Metin & Başlık Alanı
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ana sayfa açılışındaki büyük başlığı ve dernek tanıtım yazısını düzenleyin.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Üst Rozet Yazısı</label>
                  <input
                    required
                    value={heroBadge}
                    onChange={(e) => setHeroBadge(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Başlık (Koyu Mavi Kısım)</label>
                    <input
                      required
                      value={heroTitle1}
                      onChange={(e) => setHeroTitle1(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Başlık (Yeşil Vurgulu Kısım)</label>
                    <input
                      required
                      value={heroTitleHighlight}
                      onChange={(e) => setHeroTitleHighlight(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanıtım Paragrafı</label>
                  <textarea
                    required
                    rows={4}
                    value={heroDescription}
                    onChange={(e) => setHeroDescription(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <ImageIcon size={18} className="text-[#1D63B8]" /> Sağ Vitrin Fotoğrafı & Alt Yazısı
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ana sayfa sağındaki vitrin fotoğrafını ve üzerindeki metni güncelleyin.
                  </p>
                </div>

                <div
                  onClick={() => heroImgInputRef.current?.click()}
                  className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] hover:bg-emerald-50/40 rounded-2xl p-4 text-center cursor-pointer transition bg-slate-50 space-y-2"
                >
                  <input
                    ref={heroImgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleHeroImgFileChange}
                    className="hidden"
                  />
                  <img
                    src={heroImgPreview || heroImageUrl}
                    alt="Ana Sayfa Vitrin"
                    className="w-full h-44 object-cover rounded-xl mx-auto"
                  />
                  <p className="text-xs font-bold text-[#1D63B8]">
                    Vitrin fotoğrafını değiştirmek için bilgisayardan seçin
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fotoğraf Üzeri Üst Başlık</label>
                  <input
                    required
                    value={heroImageBadge}
                    onChange={(e) => setHeroImageBadge(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fotoğraf Üzeri Alt Açıklama</label>
                  <input
                    required
                    value={heroImageCaption}
                    onChange={(e) => setHeroImageCaption(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingHeroSettings}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm shadow-xs transition"
                >
                  {savingHeroSettings ? "Kaydediliyor..." : "Ana Sayfa Vitrinini Kaydet"}
                </button>
              </div>
            </form>
            </div>
          )}

          {/* Gönüllü Ol Sayfası İçerik Yönetimi */}
          {activeTab === "vol_settings" && (
            <form onSubmit={handleSaveVolSettings} className="grid lg:grid-cols-2 gap-6 items-start">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <HeartHandshake size={18} className="text-[#16A34A]" /> Gönüllü Ol Başlık & Görseli
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ana sayfadaki Gönüllü Ol bölümünün başlığını, açıklamasını ve sağdaki fotoğrafını düzenleyin.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Bölüm Başlığı</label>
                  <input
                    required
                    value={volTitle}
                    onChange={(e) => setVolTitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Açıklama Metni</label>
                  <textarea
                    required
                    rows={3}
                    value={volSubtitle}
                    onChange={(e) => setVolSubtitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sağ Kapak Fotoğrafı</label>
                  <div
                    onClick={() => volImgInputRef.current?.click()}
                    className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] hover:bg-emerald-50/40 rounded-2xl p-4 text-center cursor-pointer transition bg-slate-50 space-y-2"
                  >
                    <input
                      ref={volImgInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleVolImgFileChange}
                      className="hidden"
                    />
                    <img
                      src={volImgPreview || volImageUrl}
                      alt="Gönüllü Kapak"
                      className="w-full h-36 object-cover rounded-xl mx-auto"
                    />
                    <p className="text-xs font-bold text-[#1D63B8]">
                      Fotoğrafı değiştirmek için bilgisayardan seçin
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66]">
                    Neden Gönüllü Olmalısın & Gönüllülük Alanları
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Her satıra bir madde yazın; sitede otomatik olarak kart ve liste maddesi şeklinde görünür.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Neden Gönüllü Olmalısın? (Her satıra 1 madde)
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={volReasons}
                    onChange={(e) => setVolReasons(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gönüllülük Alanlarımız Kutuları (Her satıra 1 alan)
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={volAreas}
                    onChange={(e) => setVolAreas(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingVolSettings}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm shadow-xs transition"
                >
                  {savingVolSettings ? "Kaydediliyor..." : "Gönüllü Ol Bölümünü Kaydet"}
                </button>
              </div>
            </form>
          )}

          {/* Hesap & Giriş Ayarları Sekmesi */}
          {activeTab === "account" && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <Mail size={18} className="text-[#1D63B8]" /> Yönetici E-posta Adresini Değiştir
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Mevcut giriş adresiniz: <strong className="text-slate-700">{currentUserEmail}</strong>
                  </p>
                </div>

                <form onSubmit={handleUpdateEmail} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Yeni E-posta Adresi</label>
                    <input
                      required
                      type="email"
                      placeholder="ornek@genclikatlasi.org"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:border-[#1D63B8] focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 bg-sky-50 border border-sky-100 rounded-xl p-2.5">
                    Güvenlik gereği yeni e-posta adresinize gönderilecek doğrulama bağlantısına tıkladığınızda adresiniz güncellenir.
                  </p>
                  <button
                    type="submit"
                    disabled={updatingEmail}
                    className="w-full bg-[#1D63B8] hover:bg-[#0D3B66] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm transition"
                  >
                    {updatingEmail ? "Güncelleniyor..." : "E-posta Adresini Güncelle"}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <ShieldCheck size={18} className="text-[#16A34A]" /> Yönetici Şifresini Değiştir
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Yönetim paneli giriş şifrenizi buradan anında yenileyebilirsiniz.
                  </p>
                </div>

                <form onSubmit={handleUpdatePassword} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Yeni Şifre (En az 6 karakter)</label>
                    <input
                      required
                      type="password"
                      minLength={6}
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:border-[#16A34A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Yeni Şifre (Tekrar)</label>
                    <input
                      required
                      type="password"
                      minLength={6}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:border-[#16A34A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm transition"
                  >
                    {updatingPassword ? "Kaydediliyor..." : "Yeni Şifreyi Kaydet"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Logo, İletişim & Site Ayarları */}
          {activeTab === "settings" && (
            <form onSubmit={handleSaveSettings} className="grid lg:grid-cols-2 gap-6 items-start">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <Settings size={18} className="text-[#16A34A]" /> Dernek Logosu & Kurumsal Başlık
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Logo, dernek adı ve sloganı güncelleyin.
                  </p>
                </div>

                <div
                  onClick={() => logoInputRef.current?.click()}
                  className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] hover:bg-emerald-50/40 rounded-2xl p-5 text-center cursor-pointer transition bg-slate-50 space-y-2"
                >
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                  {logoPreview || siteLogo ? (
                    <div className="space-y-2">
                      <img
                        src={logoPreview || siteLogo}
                        alt="Dernek Logosu"
                        className="w-28 h-28 object-contain mx-auto rounded-2xl bg-white p-2 border shadow-xs"
                      />
                      <p className="text-xs font-bold text-[#1D63B8]">
                        Logoyu değiştirmek için buraya tıklayın
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="w-11 h-11 rounded-full bg-sky-100 text-[#1D63B8] flex items-center justify-center mx-auto">
                        <Upload size={20} />
                      </div>
                      <p className="text-xs font-bold text-slate-700">Bilgisayardan Dernek Logosunu Seç</p>
                    </>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dernek Adı</label>
                  <input
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Slogan</label>
                  <input
                    required
                    value={orgSlogan}
                    onChange={(e) => setOrgSlogan(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-[#0D3B66] flex items-center gap-2">
                    <Phone size={18} className="text-[#1D63B8]" /> İletişim & Sosyal Medya Bilgileri
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Ana sayfadaki İletişim bölümünde görünen bilgileri düzenleyin.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <MapPin size={13} className="text-[#16A34A]" /> Adres
                    </label>
                    <input
                      required
                      value={contactAddress}
                      onChange={(e) => setContactAddress(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <Phone size={13} className="text-[#1D63B8]" /> Telefon
                    </label>
                    <input
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <Mail size={13} className="text-[#1D63B8]" /> İletişim E-postası
                    </label>
                    <input
                      required
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <Globe size={13} className="text-[#16A34A]" /> Web Sitesi
                    </label>
                    <input
                      value={contactWebsite}
                      onChange={(e) => setContactWebsite(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <p className="text-xs font-bold text-[#0D3B66]">Sosyal Medya Bağlantıları (Opsiyonel)</p>
                  <input
                    placeholder="YouTube Kanal URL (https://youtube.com/...)"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                  <input
                    placeholder="Instagram Profil URL (https://instagram.com/...)"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                  <input
                    placeholder="Twitter / X Profil URL (https://x.com/...)"
                    value={twitterUrl}
                    onChange={(e) => setTwitterUrl(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                  <input
                    placeholder="Facebook Sayfa URL (https://facebook.com/...)"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                  <input
                    placeholder="LinkedIn Sayfa URL (https://linkedin.com/...)"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <p className="text-xs font-bold text-[#0D3B66]">İletişim Bölümü Sağ Görselleri</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => contactBannerInputRef.current?.click()}
                      className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] rounded-xl p-2.5 text-center cursor-pointer bg-slate-50 space-y-1.5"
                    >
                      <input
                        ref={contactBannerInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setContactBannerFile(f);
                          if (f) setContactBannerPreview(URL.createObjectURL(f));
                        }}
                        className="hidden"
                      />
                      <img
                        src={contactBannerPreview || contactBannerUrl}
                        alt="İletişim Üst Kapak"
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <p className="text-[11px] font-bold text-[#1D63B8]">Sağ Üst Kapak Fotoğrafı</p>
                    </div>

                    <div
                      onClick={() => contactCardInputRef.current?.click()}
                      className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] rounded-xl p-2.5 text-center cursor-pointer bg-slate-50 space-y-1.5"
                    >
                      <input
                        ref={contactCardInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setContactCardFile(f);
                          if (f) setContactCardPreview(URL.createObjectURL(f));
                        }}
                        className="hidden"
                      />
                      <img
                        src={contactCardPreview || contactCardUrl}
                        alt="Konum Kartı Görseli"
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <p className="text-[11px] font-bold text-[#16A34A]">Harita Üstü Konum Fotoğrafı</p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm shadow-xs transition"
                >
                  {savingSettings ? "Kaydediliyor..." : "Tüm Ayarları Kaydet"}
                </button>
              </div>
            </form>
          )}

          {/* Ana Panel Özeti */}
          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#1D63B8] flex items-center justify-center">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Etkinlik</p>
                    <p className="text-2xl font-extrabold text-slate-900">{events.length}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Gönüllü Başvurusu</p>
                    <p className="text-2xl font-extrabold text-slate-900">{volunteers.length}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <FolderKanban size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Etkinlik Kaydı</p>
                    <p className="text-2xl font-extrabold text-slate-900">{registrations.length}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Gelen Mesaj</p>
                    <p className="text-2xl font-extrabold text-slate-900">{messages.length}</p>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-[#0D3B66] flex items-center gap-2">
                      <Calendar size={16} className="text-[#16A34A]" /> Yaklaşan Etkinlikler
                    </h3>
                                                    <button onClick={() => setActiveTab("events")} className="text-xs font-bold text-[#1D63B8] hover:underline">
                      Tümü
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {events.slice(0, 4).map((ev) => (
                      <div key={ev.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="bg-[#16A34A] text-white rounded-xl px-2.5 py-1.5 text-center leading-tight shrink-0">
                            <span className="block text-xs font-extrabold">
                              {new Date(ev.event_date).getDate()}
                            </span>
                            <span className="text-[10px] uppercase">
                              {new Date(ev.event_date).toLocaleString("tr-TR", { month: "short" })}
                            </span>
                          </div>
                          <div>
                            <p className="font-bold text-xs text-slate-900">{ev.title}</p>
                            <p className="text-[11px] text-slate-500">{ev.location}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-600">{ev.quota} Kişi</span>
                      </div>
                    ))}
                    {events.length === 0 && <p className="text-xs text-slate-400">Henüz etkinlik yok.</p>}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-[#0D3B66] flex items-center gap-2">
                      <Users size={16} className="text-[#1D63B8]" /> Son Başvurular
                    </h3>
                    <button onClick={() => setActiveTab("volunteers")} className="text-xs font-bold text-[#1D63B8] hover:underline">
                      Tümü
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {volunteers.slice(0, 4).map((v) => (
                      <div key={v.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div>
                          <p className="font-bold text-xs text-slate-900">{v.full_name} — Gönüllü</p>
                          <p className="text-[11px] text-slate-500">
                            {Array.isArray(v.selected_routes) ? v.selected_routes.join(", ") : v.selected_routes}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(v.created_at).toLocaleDateString("tr-TR")}
                        </span>
                      </div>
                    ))}
                    {volunteers.length === 0 && <p className="text-xs text-slate-400">Henüz başvuru yok.</p>}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                <h3 className="font-bold text-sm text-[#0D3B66]">Hızlı İşlemler</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <button
                    onClick={() => setActiveTab("hero_settings")}
                    className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/40 hover:border-[#16A34A] flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#16A34A] flex items-center justify-center">
                      <Sparkles size={20} />
                    </div>
                    Ana Sayfa Vitrinini Düzenle
                  </button>

                  <button
                    onClick={() => setActiveTab("settings")}
                    className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/40 hover:border-[#16A34A] flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#16A34A] flex items-center justify-center">
                      <Settings size={20} />
                    </div>
                    Logo & İletişim Ayarları
                  </button>

                  <button
                    onClick={() => setActiveTab("vol_settings")}
                    className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/40 hover:border-[#16A34A] flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#16A34A] flex items-center justify-center">
                      <HeartHandshake size={20} />
                    </div>
                    Gönüllü Ol Sayfasını Düzenle
                  </button>

                              
                  <button
                    onClick={() => setActiveTab("events")}
                    className="p-3.5 rounded-2xl border border-slate-200 hover:border-[#16A34A] hover:bg-emerald-50/40 flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#16A34A] flex items-center justify-center">
                      <Plus size={20} />
                    </div>
                    Yeni Etkinlik Ekle
                  </button>

                  <button
                    onClick={() => setActiveTab("gallery")}
                    className="p-3.5 rounded-2xl border border-slate-200 hover:border-[#1D63B8] hover:bg-sky-50/40 flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#1D63B8] flex items-center justify-center">
                      <Video size={20} />
                    </div>
                    Fotoğraf / Video Ekle
                  </button>

                  <button
                    onClick={() => setActiveTab("account")}
                    className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/40 hover:border-amber-500 flex flex-col items-center text-center gap-2 text-xs font-bold text-slate-800 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <KeyRound size={20} />
                    </div>
                    Giriş / Şifre Değiştir
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Etkinlik Yönetimi */}
          {activeTab === "events" && (
            <div className="grid md:grid-cols-3 gap-6">
              <form onSubmit={handleAddEvent} className="bg-white p-6 rounded-2xl shadow-2xs border space-y-4">
                <h2 className="font-bold text-base text-[#0D3B66] flex items-center gap-2">
                  <Plus size={18} className="text-[#16A34A]" /> Yeni Etkinlik Ekle
                </h2>
                <input required placeholder="Etkinlik Başlığı" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" />
                <select value={routeCategory} onChange={(e) => setRouteCategory(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm">
                  <option>Teknoloji & İnovasyon</option>
                  <option>Sosyal Sorumluluk</option>
                  <option>Kültür & Sanat</option>
                  <option>Doğa & Spor</option>
                  <option>Ulusal ve Uluslararası Projeler</option>
                  <option>Sosyal Aktiviteler</option>
                </select>
                <input required type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" />
                <input required placeholder="Konum / Adres" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" />
                <input type="number" placeholder="Kontenjan" value={quota} onChange={(e) => setQuota(Number(e.target.value))} className="w-full border rounded-xl p-2.5 text-sm" />
                <input placeholder="Kapak Görseli URL (Opsiyonel)" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" />
                <textarea required rows={3} placeholder="Etkinlik Açıklaması" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={isPast} onChange={(e) => setIsPast(e.target.checked)} />
                  Tamamlanmış (Arşiv) etkinliği olarak ekle
                </label>
                <button type="submit" className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 rounded-xl text-sm">
                  Etkinliği Yayınla
                </button>
              </form>

              <div className="md:col-span-2 space-y-3">
                {events.map((ev) => (
                  <div key={ev.id} className="bg-white p-4 rounded-2xl border flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0D3B66]">{ev.route_category}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${ev.is_past ? "bg-slate-200 text-slate-700" : "bg-emerald-100 text-emerald-700"}`}>
                          {ev.is_past ? "Arşiv" : "Yaklaşan"}
                        </span>
                      </div>
                      <h3 className="font-bold text-base mt-1">{ev.title}</h3>
                      <p className="text-xs text-slate-500">{new Date(ev.event_date).toLocaleString("tr-TR")} • {ev.location} • Kontenjan: {ev.quota}</p>
                    </div>
                    <button onClick={() => handleDeleteEvent(ev.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-xl">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Galeri Yönetimi */}
          {activeTab === "gallery" && (
            <div className="space-y-6">
              {/* Galeri Üst Vitrin & Kapak Fotoğrafı Düzenleme */}
              <form onSubmit={handleSaveGalBanner} className="bg-white p-6 rounded-2xl shadow-2xs border border-slate-200 grid md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-5 space-y-3">
                  <h2 className="font-extrabold text-sm text-[#0D3B66] flex items-center gap-2">
                    <ImageIcon size={16} className="text-[#16A34A]" /> Galeri Üst Başlık & Kapak Fotoğrafı
                  </h2>
                  <input
                    required
                    placeholder="Galeri Başlığı"
                    value={galBannerTitle}
                    onChange={(e) => setGalBannerTitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs font-semibold"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Galeri Açıklama Yazısı"
                    value={galBannerSubtitle}
                    onChange={(e) => setGalBannerSubtitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2 text-xs"
                  />
                </div>

                <div className="md:col-span-4">
                  <div
                    onClick={() => galBannerInputRef.current?.click()}
                    className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] rounded-2xl p-2.5 text-center cursor-pointer transition bg-slate-50 flex items-center gap-3"
                  >
                    <input
                      ref={galBannerInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleGalBannerFileChange}
                      className="hidden"
                    />
                    <img
                      src={galBannerPreview || galBannerImageUrl}
                      alt="Galeri Kapak"
                      className="w-24 h-16 object-cover rounded-xl shrink-0"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#1D63B8]">Sağ Kapak Görselini Değiştir</p>
                      <p className="text-[11px] text-slate-500">Bilgisayardan seçmek için tıklayın</p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <button
                    type="submit"
                    disabled={savingGalBanner}
                    className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-xs shadow-xs transition"
                  >
                    {savingGalBanner ? "Kaydediliyor..." : "Galeri Vitrinini Kaydet"}
                  </button>
                </div>
              </form>

              <div className="grid md:grid-cols-3 gap-6">
              <form onSubmit={handleAddGallery} className="bg-white p-6 rounded-2xl shadow-2xs border space-y-4">
                <h2 className="font-bold text-base text-[#0D3B66] flex items-center gap-2">
                  <Plus size={18} className="text-[#16A34A]" /> {editingGalId ? "Galeri İçeriğini Düzenle" : "Galeriye İçerik Ekle"}
                </h2>

                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => { setGalMediaType("image"); setGalFile(null); setGalPreview(null); setGalImageUrl(""); }}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                      galMediaType === "image" ? "bg-white text-[#0D3B66] shadow-2xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <ImageIcon size={14} /> Fotoğraf
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGalMediaType("video"); setGalFile(null); setGalPreview(null); setGalImageUrl(""); }}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                      galMediaType === "video" ? "bg-white text-[#16A34A] shadow-2xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Video size={14} /> Video
                  </button>
                </div>

                <input
                  required
                  placeholder={galMediaType === "video" ? "Video Başlığı" : "Fotoğraf Başlığı"}
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                />
                <select
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                >
                  <option>Teknoloji & İnovasyon</option>
                  <option>Sosyal Sorumluluk</option>
                  <option>Kültür & Sanat</option>
                  <option>Doğa & Spor</option>
                  <option>Ulusal ve Uluslararası Projeler</option>
                  <option>Sosyal Aktiviteler</option>
                </select>
                <input
                  placeholder="Tarih veya Kısa Alt Bilgi (Opsiyonel)"
                  value={galDateLabel}
                  onChange={(e) => setGalDateLabel(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-sky-300 hover:border-[#16A34A] hover:bg-emerald-50/40 rounded-2xl p-4 text-center cursor-pointer transition space-y-2 bg-slate-50"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={galMediaType === "video" ? "video/mp4,video/webm,video/*" : "image/*"}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {galPreview ? (
                    <div className="space-y-2">
                      {galMediaType === "video" ? (
                        <video src={galPreview} className="w-full h-32 object-cover rounded-xl mx-auto" muted />
                      ) : (
                        <img src={galPreview} alt="Önizleme" className="w-full h-32 object-cover rounded-xl mx-auto" />
                      )}
                      <p className="text-xs font-bold text-[#16A34A] flex items-center justify-center gap-1">
                        <CheckCircle2 size={14} /> {galFile?.name}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-sky-100 text-[#1D63B8] flex items-center justify-center mx-auto">
                        <Upload size={18} />
                      </div>
                      <p className="text-xs font-bold text-slate-700">
                        {galMediaType === "video"
                          ? "Bilgisayardan Video Seçmek İçin Tıkla"
                          : "Bilgisayardan Fotoğraf Seçmek İçin Tıkla"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {galMediaType === "video" ? "MP4 veya WEBM (Maks. 50MB)" : "JPG, PNG veya WEBP"}
                      </p>
                    </>
                  )}
                </div>

                <input
                  placeholder={
                    galMediaType === "video"
                      ? "veya YouTube Video Linki (https://youtube.com/watch?v=...)"
                      : "veya Doğrudan Resim URL (.jpg / .png)"
                  }
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                />

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm transition"
                >
                  {uploading ? "Kaydediliyor..." : editingGalId ? "Değişiklikleri Kaydet" : galMediaType === "video" ? "Videoyu Galeriye Ekle" : "Fotoğrafı Galeriye Ekle"}
                </button>
                {editingGalId && (
                  <button
                    type="button"
                    onClick={resetGalForm}
                    className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl text-xs transition"
                  >
                    Düzenlemeyi İptal Et
                  </button>
                )}
              </form>

              <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
                {gallery.map((item) => {
                  const isVid = item.media_type === "video";
                  const ytThumb = isVid ? getYoutubeThumbnail(item.image_url) : "";
                  return (
                    <div key={item.id} className="bg-white rounded-2xl border overflow-hidden shadow-2xs flex flex-col justify-between">
                      <div>
                        <div className="relative h-40 bg-slate-900">
                          {isVid ? (
                            ytThumb ? (
                              <img src={ytThumb} alt={item.title} className="w-full h-full object-cover opacity-90" />
                            ) : (
                              <video src={item.image_url} className="w-full h-full object-cover opacity-90" muted />
                            )
                          ) : (
                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                          )}
                          {isVid && (
                            <span className="absolute top-2.5 right-2.5 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
                              <PlayCircle size={12} /> VİDEO
                            </span>
                          )}
                        </div>
                        <div className="p-3.5 space-y-1">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-100 text-[#0D3B66]">
                            {item.category}
                          </span>
                          <h3 className="font-bold text-sm text-slate-900 mt-1">{item.title}</h3>
                          <p className="text-xs text-slate-500">{item.date_label}</p>
                        </div>
                      </div>
                      <div className="px-3.5 pb-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditGallery(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0D3B66] hover:bg-blue-50 px-2.5 py-1.5 rounded-xl"
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-xl"
                        >
                          <Trash2 size={14} /> Kaldır
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
            </div>
          )}

          {/* Duyurular Yönetimi */}
          {activeTab === "announcements" && (
            <div className="grid md:grid-cols-3 gap-6">
              <form onSubmit={handleAddAnnouncement} className="bg-white p-6 rounded-2xl border space-y-4">
                <h2 className="font-bold text-base text-[#0D3B66] flex items-center gap-2">
                  <Megaphone size={18} className="text-[#16A34A]" /> Yeni Duyuru Yayınla
                </h2>
                <input
                  required
                  placeholder="Duyuru Başlığı"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Duyuru Metni"
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full border rounded-xl p-2.5 text-sm"
                />
                <button type="submit" className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 rounded-xl text-sm">
                  Duyuruyu Yayınla
                </button>
              </form>

              <div className="md:col-span-2 space-y-3">
                {announcements.map((a) => (
                  <div key={a.id} className="bg-white p-4 rounded-2xl border flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-bold text-sm text-[#0D3B66]">{a.title}</h3>
                      <p className="text-xs text-slate-600 mt-1">{a.content}</p>
                    </div>
                    <button onClick={() => handleDeleteAnnouncement(a.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-xl">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {announcements.length === 0 && <p className="text-xs text-slate-500">Aktif duyuru bulunmuyor.</p>}
              </div>
            </div>
          )}

          {/* Gelen İletişim Mesajları */}
          {activeTab === "messages" && (
            <div className="bg-white p-6 rounded-2xl border space-y-4">
              <h2 className="font-bold text-lg text-[#0D3B66]">İletişim Formundan Gelen Mesajlar</h2>
              <div className="space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className="p-4 rounded-2xl border bg-slate-50 flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{m.full_name}</span>
                        <span className="text-xs text-slate-500">({m.email})</span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-100 text-[#0D3B66]">{m.subject}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{m.message}</p>
                      <p className="text-[10px] text-slate-400">{new Date(m.created_at).toLocaleString("tr-TR")}</p>
                    </div>
                    <button onClick={() => handleDeleteMessage(m.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-xl">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {messages.length === 0 && <p className="text-xs text-slate-500">Henüz gelen mesaj bulunmuyor.</p>}
              </div>
            </div>
          )}

          {/* Gönüllü Başvuruları */}
          {activeTab === "volunteers" && (
            <div className="bg-white p-6 rounded-2xl border space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg text-[#0D3B66]">Gönüllü & Üye Başvuruları</h2>
                <button onClick={() => exportCSV(volunteers, "gonullu-basvurulari.csv")} className="flex items-center gap-2 bg-[#16A34A] text-white px-3.5 py-2 rounded-xl text-xs font-bold">
                  <Download size={15} /> Excel (CSV) İndir
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="p-3">Ad Soyad</th>
                      <th className="p-3">Telefon</th>
                      <th className="p-3">E-posta</th>
                      <th className="p-3">İlgi Alanları</th>
                      <th className="p-3">Not / Şehir</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {volunteers.map((v) => (
                      <tr key={v.id} className="border-t">
                        <td className="p-3 font-medium">{v.full_name}</td>
                        <td className="p-3">{v.phone}</td>
                        <td className="p-3">{v.email}</td>
                        <td className="p-3">{Array.isArray(v.selected_routes) ? v.selected_routes.join(", ") : v.selected_routes}</td>
                        <td className="p-3 text-xs text-slate-500">{v.motivation || "-"}</td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteVolunteer(v.id)}
                            className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition"
                          >
                            <Trash2 size={14} /> Sil
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Etkinlik Kayıtları */}
          {activeTab === "registrations" && (
            <div className="bg-white p-6 rounded-2xl border space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-bold text-lg text-[#0D3B66]">Etkinlik Katılımcı Listesi</h2>
                <button onClick={() => exportCSV(registrations, "etkinlik-kayitlari.csv")} className="flex items-center gap-2 bg-[#16A34A] text-white px-3.5 py-2 rounded-xl text-xs font-bold">
                  <Download size={15} /> Excel (CSV) İndir
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="p-3">Etkinlik</th>
                      <th className="p-3">Katılımcı</th>
                      <th className="p-3">Telefon</th>
                      <th className="p-3">Okul/Bölüm</th>
                      <th className="p-3">Durum</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((r) => {
                      const status = r.status || "pending";
                      const waUrl = getWhatsappRegistrationUrl(r);
                      const isBusy = updatingRegId === r.id;
                      return (
                        <tr key={r.id} className="border-t align-middle">
                          <td className="p-3 font-medium">{r.events?.title || "-"}</td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-900">{r.full_name}</div>
                            {r.email && <div className="text-xs text-slate-500">{r.email}</div>}
                          </td>
                          <td className="p-3 whitespace-nowrap">{r.phone}</td>
                          <td className="p-3">{r.school_or_department || "-"}</td>
                          <td className="p-3 whitespace-nowrap">
                            {status === "approved" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                                <CheckCircle2 size={12} /> Onaylandı
                              </span>
                            )}
                            {status === "rejected" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                                <XCircle size={12} /> Onaylanmadı
                              </span>
                            )}
                            {status !== "approved" && status !== "rejected" && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                                <Clock size={12} /> Bekliyor
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy || status === "approved"}
                                onClick={() => handleUpdateRegistrationStatus(r, "approved")}
                                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"
                              >
                                <CheckCircle2 size={13} /> Onayla
                              </button>
                              <button
                                type="button"
                                disabled={isBusy || status === "rejected"}
                                onClick={() => handleUpdateRegistrationStatus(r, "rejected")}
                                className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"
                              >
                                <XCircle size={13} /> Reddet
                              </button>
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"
                                >
                                  <MessageCircle size={13} /> WhatsApp
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteRegistration(r.id)}
                                className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"
                              >
                                <Trash2 size={13} /> Sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}







