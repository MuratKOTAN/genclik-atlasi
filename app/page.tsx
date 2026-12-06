"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Compass,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  ArrowRight,
  X,
  Search,
  ShieldCheck,
  BarChart3,
  Layers,
  Sparkles,
  ChevronDown,
  HeartHandshake,
  Cpu,
  Palette,
  Trees,
  Image as ImageIcon,
  Maximize2,
  Menu,
  Award,
  Rocket,
  Target
} from "lucide-react";

const ROUTES = [
  {
    name: "Teknoloji & İnovasyon",
    desc: "Yazılım, yapay zekâ, dijital dönüşüm ve üretken teknoloji atölyeleri.",
    icon: Cpu,
    badge: "bg-orange-50 text-orange-600 border-orange-200"
  },
  {
    name: "Sosyal Sorumluluk",
    desc: "Toplumsal dayanışma, dezavantajlı gruplara destek ve saha gönüllülüğü.",
    icon: HeartHandshake,
    badge: "bg-amber-50 text-amber-700 border-amber-200"
  },
  {
    name: "Kültür & Sanat",
    desc: "Edebiyat, müzik, sinema, yerel kültür mirası ve yaratıcı sanat buluşmaları.",
    icon: Palette,
    badge: "bg-slate-100 text-slate-800 border-slate-300"
  },
  {
    name: "Doğa & Spor",
    desc: "Çevre bilinci, doğa yürüyüşleri, kampçılık ve sağlıklı yaşam etkinlikleri.",
    icon: Trees,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
  }
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Keşif Rotanı Belirle",
    desc: "Teknoloji, sosyal sorumluluk, kültür-sanat veya doğa-spor alanlarından sana en uygun rotayı seç.",
    icon: Target
  },
  {
    step: "02",
    title: "Etkinliklere Kayıt Ol",
    desc: "Açık takvimdeki atölye, seminer ve saha buluşmalarına saniyeler içinde ücretsiz yerini ayırt.",
    icon: Rocket
  },
  {
    step: "03",
    title: "Gönüllü Ağına Katıl",
    desc: "Proje ekiplerinde aktif görev al, sertifikalı saha deneyimi kazan ve toplumsal fayda üret.",
    icon: Award
  }
];

const DEFAULT_GALLERY = [
  {
    title: "Teknoloji ve Yazılım Atölyesi",
    category: "Teknoloji & İnovasyon",
    date: "Gençlik Atlası Etkinlikleri",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "Toplum ve Dayanışma Buluşması",
    category: "Sosyal Sorumluluk",
    date: "Gönüllü Saha Çalışması",
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "Kültür, Sanat ve Üretim Günleri",
    category: "Kültür & Sanat",
    date: "Gençlik Kültür Rotası",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "Doğa Yürüyüşü ve Çevre Bilinci",
    category: "Doğa & Spor",
    date: "Doğa Keşif Ekibi",
    image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=900&q=80"
  }
];

const FAQS = [
  {
    q: "Gençlik Atlası Derneği nedir ve kimler katılabilir?",
    a: "Gençlik Atlası Derneği; gençlerin teknoloji, sosyal sorumluluk, kültür-sanat ve doğa-spor alanlarında aktif üretim yapmasını sağlayan sivil toplum ve gönüllülük ekosistemidir. 15-35 yaş arası tüm gençler faaliyetlerimize katılabilir."
  },
  {
    q: "Etkinliklere katılım ve gönüllülük ücretli midir?",
    a: "Hayır. Derneğimiz bünyesinde düzenlenen tüm eğitim, atölye, seminer ve saha etkinlikleri gençler için tamamen ücretsizdir."
  },
  {
    q: "Gönüllü başvurusu yaptıktan sonra süreç nasıl işler?",
    a: "Formu doldurup seçtiğiniz ilgi rotalarını ilettikten sonra koordinasyon ekibimiz başvurunuzu inceler ve seçtiğiniz alandaki ilk toplantı veya etkinlik için sizinle iletişime geçer."
  },
  {
    q: "Etkinliklere kayıt olduğumda katılım belgesi alabilir miyim?",
    a: "Evet, derneğimizin düzenlediği sertifikalı eğitim ve atölye programlarını tamamlayan katılımcılara dijital katılım belgesi verilmektedir."
  }
];

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [dbGallery, setDbGallery] = useState<any[]>([]);
  const [stats, setStats] = useState({ volunteers: 0, registrations: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedEventForModal, setSelectedEventForModal] = useState<any | null>(null);
  const [selectedImageForLightbox, setSelectedImageForLightbox] = useState<any | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Etkinlik Kayıt Formu
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regSchool, setRegSchool] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);

  // Gönüllü Başvuru Formu
  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volPhone, setVolPhone] = useState("");
  const [volRoutes, setVolRoutes] = useState<string[]>([]);
  const [volMotivation, setVolMotivation] = useState("");
  const [volSuccess, setVolSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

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

    const { count: volCount } = await supabase
      .from("volunteer_applications")
      .select("*", { count: "exact", head: true });

    const { count: regCount } = await supabase
      .from("event_registrations")
      .select("*", { count: "exact", head: true });

    setStats({
      volunteers: volCount || 0,
      registrations: regCount || 0
    });
  };

  const allUpcoming = events.filter((e) => !e.is_past);
  const featuredEvent = allUpcoming[0] || null;

  const upcomingEvents = allUpcoming.filter((e) => {
    const matchesCat = selectedCategory === "Tümü" || e.route_category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const pastEvents = events.filter((e) => e.is_past);

  const adminGalleryItems = dbGallery.map((g) => ({
    title: g.title,
    category: g.category,
    date: g.date_label || new Date(g.created_at).toLocaleDateString("tr-TR"),
    image: g.image_url
  }));

  const galleryItems = adminGalleryItems.length > 0 ? adminGalleryItems : DEFAULT_GALLERY;

  const toggleRoute = (route: string) => {
    setVolRoutes((prev) =>
      prev.includes(route) ? prev.filter((r) => r !== route) : [...prev, route]
    );
  };

  const handleEventRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventForModal) return;
    const { error } = await supabase.from("event_registrations").insert([
      {
        event_id: selectedEventForModal.id,
        full_name: regName,
        email: regEmail,
        phone: regPhone,
        school_or_department: regSchool,
        kvkk_approved: true
      }
    ]);
    if (!error) {
      setRegSuccess(true);
      setRegName("");
      setRegEmail("");
      setRegPhone("");
      setRegSchool("");
      fetchData();
      setTimeout(() => {
        setRegSuccess(false);
        setSelectedEventForModal(null);
      }, 2000);
    } else {
      alert("Kayıt sırasında hata oluştu: " + error.message);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (volRoutes.length === 0) return alert("Lütfen en az bir ilgi rotası seçin.");
    const { error } = await supabase.from("volunteer_applications").insert([
      {
        full_name: volName,
        email: volEmail,
        phone: volPhone,
        selected_routes: volRoutes,
        motivation: volMotivation,
        kvkk_approved: true
      }
    ]);
    if (!error) {
      setVolSuccess(true);
      setVolName("");
      setVolEmail("");
      setVolPhone("");
      setVolRoutes([]);
      setVolMotivation("");
      fetchData();
    } else {
      alert("Başvuru sırasında hata oluştu: " + error.message);
    }
  };

  return (
    <div id="anasayfa" className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Üst Duyuru Şeridi */}
      <div className="bg-slate-950 text-slate-300 text-xs py-2 px-4 border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span>Kamuya Açık Gençlik & Sivil Toplum Ekosistemi</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <a href="#istatistikler" className="hover:text-orange-400 transition">Açık Veri</a>
            <span>|</span>
            <a href="#nasil-calisir" className="hover:text-orange-400 transition">Katılım Rehberi</a>
            <span>|</span>
            <a href="#sss" className="hover:text-orange-400 transition">SSS</a>
          </div>
        </div>
      </div>

      {/* Koyu Lacivert Kurumsal Üst Menü */}
      <nav className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex justify-between items-center">
          <a href="#anasayfa" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-500 group-hover:bg-orange-500 group-hover:text-white flex items-center justify-center transition">
              <Compass size={22} />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white block leading-none">
                Gençlik Atlası
              </span>
              <span className="text-[11px] font-medium text-slate-400">Derneği</span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#anasayfa" className="text-white font-semibold hover:text-orange-400 transition">Anasayfa</a>
            <a href="#etkinlikler" className="hover:text-orange-400 transition">Etkinlikler</a>
            <a href="#alanlar" className="hover:text-orange-400 transition">Faaliyet Alanları</a>
            <a href="#galeri" className="hover:text-orange-400 transition">Galeri</a>
            {pastEvents.length > 0 && (
              <a href="#arsiv" className="hover:text-orange-400 transition">Arşiv</a>
            )}
            <a href="#sss" className="hover:text-orange-400 transition">SSS</a>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
            >
              Yönetim Paneli
            </a>
            <a
              href="#katil"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold shadow-sm transition"
            >
              Gönüllü Ol
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menüyü Aç/Kapat"
              className="md:hidden p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobil Açılır Menü */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800 px-4 py-4 space-y-2 text-sm">
            <a onClick={() => setMobileMenuOpen(false)} href="#anasayfa" className="block py-2 text-orange-400 font-semibold">Anasayfa</a>
            <a onClick={() => setMobileMenuOpen(false)} href="#etkinlikler" className="block py-2 text-slate-300 hover:text-white">Etkinlikler</a>
            <a onClick={() => setMobileMenuOpen(false)} href="#alanlar" className="block py-2 text-slate-300 hover:text-white">Faaliyet Alanları</a>
            <a onClick={() => setMobileMenuOpen(false)} href="#galeri" className="block py-2 text-slate-300 hover:text-white">Galeri</a>
            <a onClick={() => setMobileMenuOpen(false)} href="#sss" className="block py-2 text-slate-300 hover:text-white">SSS</a>
            <div className="pt-2 border-t border-slate-800">
              <a href="/login" className="block py-2 text-xs font-semibold text-slate-400 hover:text-white">
                Yönetim Paneli Girişi →
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Modern Hero Bölümü */}
      <section className="relative overflow-hidden bg-slate-900 text-white pt-14 pb-24 px-4 border-b border-slate-800">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "36px 36px"
          }}
        />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[260px] bg-orange-500/20 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          {/* Sol Ana İçerik */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs font-semibold">
              <ShieldCheck size={15} />
              <span>Gençliğin Yeni Keşif Rotası • 2026</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.12]">
              Rotanı Çiz,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-amber-400">
                İz Bırak.
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Teknolojiden sosyal sorumluluğa, kültür-sanattan doğa etkinliklerine kadar gençlerin enerjisini üretime ve dayanışmaya dönüştüren buluşma noktası.
            </p>

            {/* Arama Çubuğu */}
            <div className="max-w-xl mx-auto lg:mx-0 pt-1">
              <div className="flex items-center bg-slate-800/95 border border-slate-700 focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/15 rounded-2xl p-1.5 shadow-xl transition">
                <div className="pl-3.5 text-slate-400">
                  <Search size={19} />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Etkinlik adı, şehir veya faaliyet alanı ara..."
                  className="w-full px-3 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                <a
                  href="#etkinlikler"
                  className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition shrink-0"
                >
                  Ara
                </a>
              </div>

              {/* Popüler Etiketler */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mt-4 text-xs">
                <span className="text-slate-400 font-medium">Rotalar:</span>
                {ROUTES.map((r) => (
                  <button
                    key={r.name}
                    onClick={() => {
                      setSelectedCategory(r.name);
                      document.getElementById("etkinlikler")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-3 py-1 rounded-full bg-slate-800/90 hover:bg-orange-500 hover:text-white text-slate-300 border border-slate-700 font-medium transition"
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sağ Öne Çıkan Duyuru / Vizyon Kartı */}
          <div className="lg:col-span-5">
            <div className="bg-slate-800/80 backdrop-blur border border-slate-700/90 rounded-3xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400">
                  <Sparkles size={14} />
                  {featuredEvent ? "Sıradaki Öne Çıkan Etkinlik" : "Gençlik Atlası Vizyonu"}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {featuredEvent ? "Kayıtlar Açık" : "Aktif Ekosistem"}
                </span>
              </div>

              {featuredEvent ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {featuredEvent.route_category}
                    </span>
                    <h2 className="text-xl font-bold text-white mt-0.5">
                      {featuredEvent.title}
                    </h2>
                    <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {featuredEvent.description}
                    </p>
                  </div>

                  <div className="bg-slate-900/80 rounded-2xl p-3.5 border border-slate-700/70 space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-orange-400 shrink-0" />
                      <span>{new Date(featuredEvent.event_date).toLocaleString("tr-TR")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-orange-400 shrink-0" />
                      <span>{featuredEvent.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-orange-400 shrink-0" />
                      <span>Kontenjan: {featuredEvent.quota} Katılımcı</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      onClick={() => setSelectedEventForModal(featuredEvent)}
                      className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      Hemen Katıl <ArrowRight size={14} />
                    </button>
                    <a
                      href="#etkinlikler"
                      className="px-4 py-2.5 rounded-xl bg-slate-700/70 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition"
                    >
                      Tüm Takvim
                    </a>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-white">
                    4 Ana Rotada Üreten Gençlik Hareketi
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Gençlerin fikirlerini projeye dönüştürdüğü, ücretsiz eğitim ve saha çalışmalarıyla geliştiği açık sivil toplum ağı.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href="#etkinlikler"
                      className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition"
                    >
                      Etkinlikleri Gör
                    </a>
                    <a
                      href="#katil"
                      className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition"
                    >
                      Gönüllü Başvurusu
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid İstatistik Kartları */}
      <section id="istatistikler" className="max-w-6xl mx-auto px-4 -mt-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md hover:border-orange-300 transition">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Aktif Etkinlik</span>
              <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[11px]">Güncel</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {allUpcoming.length}
              </span>
              <span className="text-xs text-slate-500">Planlanan Program</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md hover:border-orange-300 transition">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Gönüllü & Katılımcı</span>
              <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <Users size={15} />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {stats.volunteers + stats.registrations}
              </span>
              <span className="text-xs text-slate-500">Kayıtlı Genç</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md hover:border-orange-300 transition">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Faaliyet Alanı</span>
              <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <Layers size={15} />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">4</span>
              <span className="text-xs text-slate-500">Ana Keşif Rotası</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md hover:border-orange-300 transition">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Tamamlanan Proje</span>
              <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <BarChart3 size={15} />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {pastEvents.length}
              </span>
              <span className="text-xs text-slate-500">Arşivlenen Etkinlik</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Adımda Katılım Rehberi */}
      <section id="nasil-calisir" className="max-w-6xl mx-auto pt-14 pb-4 px-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-6 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Nasıl Katılırım?
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                3 Adımda Gençlik Atlası Ekosistemi
              </h2>
            </div>
            <a
              href="#katil"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              Gönüllü Formuna Git <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 text-orange-400 font-extrabold text-sm flex items-center justify-center shrink-0">
                    {item.step}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Icon size={15} className="text-orange-500" />
                      <h3 className="font-bold text-sm text-slate-900">{item.title}</h3>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Yaklaşan Etkinlikler (Sol) + Kategoriler / Faaliyet Alanlarına Göre Keşfedin (Sağ) */}
      <section id="etkinlikler" className="max-w-6xl mx-auto pt-14 pb-16 px-4">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Sol Sütun: Yaklaşan Etkinlikler */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                  Etkinlik Takvimi
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  Yaklaşan Etkinlikler
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Kontenjan dolmadan yerini ayırt, rotamıza katıl.
                </p>
              </div>

              {(selectedCategory !== "Tümü" || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCategory("Tümü");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-xl text-xs font-semibold transition self-start sm:self-end"
                >
                  <X size={13} /> {selectedCategory !== "Tümü" ? selectedCategory : "Aramayı Temizle"}
                </button>
              )}
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center space-y-2.5">
                <p className="font-semibold text-slate-800">
                  Bu faaliyet alanında henüz planlanmış etkinlik bulunmuyor.
                </p>
                <p className="text-sm text-slate-500">
                  Sağ taraftaki kategorilerden farklı bir faaliyet alanı seçebilir veya tüm etkinlikleri listeleyebilirsiniz.
                </p>
                {(selectedCategory !== "Tümü" || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedCategory("Tümü");
                      setSearchQuery("");
                    }}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
                  >
                    Tüm Etkinlikleri Göster
                  </button>
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-orange-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {ev.cover_image_url ? (
                        <img
                          src={ev.cover_image_url}
                          alt={ev.title}
                          className="w-full h-40 object-cover border-b border-slate-100"
                        />
                      ) : (
                        <div className="w-full h-2 bg-gradient-to-r from-slate-900 via-orange-500 to-amber-500" />
                      )}
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                            {ev.route_category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <ShieldCheck size={11} /> Açık
                          </span>
                        </div>

                        <h3 className="font-bold text-base text-slate-900 leading-snug">
                          {ev.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {ev.description}
                        </p>

                        <div className="space-y-1.5 text-xs text-slate-600 pt-2.5 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <Calendar size={13} className="text-orange-500 shrink-0" />
                            <span>{new Date(ev.event_date).toLocaleString("tr-TR")}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-orange-500 shrink-0" />
                            <span>{ev.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users size={13} className="text-orange-500 shrink-0" />
                            <span>Kontenjan: {ev.quota} Kişi</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        onClick={() => setSelectedEventForModal(ev)}
                        className="w-full bg-slate-900 hover:bg-orange-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        Etkinliğe Kayıt Ol <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sağ Sütun: Kategoriler — Faaliyet Alanlarına Göre Keşfedin */}
          <div id="alanlar" className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                    Kategoriler
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Faaliyet Alanlarına Göre Keşfedin
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Derneğimizin 4 temel çalışma ekseninden birini seçerek sol takvimi filtreleyin.
                  </p>
                </div>
                {selectedCategory !== "Tümü" && (
                  <button
                    onClick={() => setSelectedCategory("Tümü")}
                    className="text-[11px] font-bold text-orange-600 hover:underline shrink-0"
                  >
                    Tümü
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {ROUTES.map((route) => {
                  const Icon = route.icon;
                  const count = events.filter((e) => e.route_category === route.name).length;
                  const isSelected = selectedCategory === route.name;
                  return (
                    <button
                      key={route.name}
                      onClick={() => setSelectedCategory(isSelected ? "Tümü" : route.name)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                        isSelected
                          ? "bg-orange-50/50 border-orange-500 ring-2 ring-orange-500/15 shadow-xs"
                          : "bg-slate-50/60 border-slate-200/80 hover:bg-white hover:border-orange-400"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${route.badge}`}>
                        <Icon size={19} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-sm text-slate-900 truncate">
                            {route.name}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              isSelected
                                ? "bg-orange-500 text-white"
                                : "bg-white border border-slate-200 text-slate-600"
                            }`}
                          >
                            {isSelected ? "Seçili" : `${count} Program`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {route.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Galeri Bölümü */}
      <section id="galeri" className="bg-white border-y border-slate-200 py-14 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
                <ImageIcon size={14} /> Görsel Hafıza
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Etkinlik & Saha Galerisi
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Atölyelerimizden, eğitimlerimizden ve saha buluşmalarımızdan kareler.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {galleryItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedImageForLightbox(item)}
                className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 aspect-[4/3] cursor-pointer shadow-sm"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 group-hover:opacity-80 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent p-4 flex flex-col justify-between">
                  <div className="flex justify-end">
                    <span className="w-8 h-8 rounded-full bg-slate-900/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-500 text-white mb-1.5">
                      {item.category}
                    </span>
                    <h3 className="text-white font-bold text-sm leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-slate-300 text-[11px]">{item.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Geçmiş Etkinlikler (Arşiv) */}
      {pastEvents.length > 0 && (
        <section id="arsiv" className="bg-slate-100 border-b border-slate-200 py-14 px-4">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kurumsal Hafıza
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Neler Yaptık? (Etkinlik Arşivi)
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Bugüne kadar birlikte gerçekleştirdiğimiz projelerimiz.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  {ev.cover_image_url && (
                    <img
                      src={ev.cover_image_url}
                      alt={ev.title}
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-5 space-y-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {ev.route_category}
                    </span>
                    <h3 className="font-bold text-base text-slate-900">{ev.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{ev.description}</p>
                    <p className="text-[11px] text-slate-400 pt-2">
                      {new Date(ev.event_date).toLocaleDateString("tr-TR")} • {ev.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Platforma Katıl / Gönüllü Başvuru Formu */}
      <section id="katil" className="max-w-5xl mx-auto py-16 px-4">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid lg:grid-cols-5">
          {/* Sol Bilgi Kartı */}
          <div className="lg:col-span-2 bg-slate-900 text-white p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                <Sparkles size={14} /> Platforma Katılın
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Gençlik Atlası Gönüllü Ağına Dahil Olun
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                İlgi duyduğunuz faaliyet alanlarını seçerek proje ekiplerimizde görev alabilir, etkinlik organizasyonlarına katkı sunabilirsiniz.
              </p>
            </div>

            <div className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-orange-400 shrink-0" />
                <span>Ücretsiz eğitim ve mentorluk desteği</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-orange-400 shrink-0" />
                <span>Sertifikalı proje ve saha deneyimi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-orange-400 shrink-0" />
                <span>Türkiye geneli gençlik ağına erişim</span>
              </div>
            </div>
          </div>

          {/* Sağ Başvuru Formu */}
          <div className="lg:col-span-3 p-8">
            {volSuccess ? (
              <div className="h-full flex flex-col items-center justify-center p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                <CheckCircle2 className="text-emerald-600" size={44} />
                <h3 className="font-bold text-lg text-emerald-900">Gönüllü Başvurunuz Alındı!</h3>
                <p className="text-sm text-emerald-700 max-w-md">
                  Kaydınız yönetim panelimize ulaştı. Koordinasyon ekibimiz en kısa sürede sizinle iletişime geçecektir.
                </p>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit} className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">Gençlik Atlası’na Katıl</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gönüllü ekibimizde yer almak için ilgilendiğin rotaları seç ve formu doldur.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    required
                    placeholder="Adın Soyadın"
                    value={volName}
                    onChange={(e) => setVolName(e.target.value)}
                    className="border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Telefon Numaran (05XX...)"
                    value={volPhone}
                    onChange={(e) => setVolPhone(e.target.value)}
                    className="border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-3 text-sm"
                  />
                </div>

                <input
                  required
                  type="email"
                  placeholder="E-posta Adresin"
                  value={volEmail}
                  onChange={(e) => setVolEmail(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-3 text-sm"
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Hangi Rotalarda Yer Almak İstersin?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ROUTES.map((route) => (
                      <button
                        type="button"
                        key={route.name}
                        onClick={() => toggleRoute(route.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          volRoutes.includes(route.name)
                            ? "bg-orange-500 text-white border-orange-500"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {route.name}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  placeholder="Kısaca kendinden ve dernekte neler yapmak istediğinden bahseder misin?"
                  value={volMotivation}
                  onChange={(e) => setVolMotivation(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-3 text-sm"
                />

                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required className="mt-0.5 accent-orange-500" />
                  <span>
                    6698 sayılı KVKK kapsamında kişisel verilerimin dernek gönüllülük süreçleri için işlenmesini onaylıyorum.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl text-sm shadow-sm transition"
                >
                  Gönüllü Başvurusunu Gönder
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Sıkça Sorulan Sorular (SSS) */}
      <section id="sss" className="max-w-3xl mx-auto pb-20 px-4 space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Merak Edilenler
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Sıkça Sorulan Sorular
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex justify-between items-center gap-4 font-semibold text-sm text-slate-900 hover:bg-slate-50 transition"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`text-slate-400 shrink-0 transition-transform ${
                    openFaq === idx ? "rotate-180 text-orange-500" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Koyu Lacivert Kurumsal Footer */}
      <footer className="bg-slate-900 text-slate-400 pt-12 pb-8 px-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800 text-sm">
          <div className="sm:col-span-2 space-y-3">
            <div className="flex items-center gap-2 font-bold text-white text-base">
              <Compass size={22} className="text-orange-500" />
              <span>Gençlik Atlası Derneği</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Gençlerin teknoloji, sosyal sorumluluk, kültür-sanat ve doğa-spor alanlarında bir araya gelerek toplumsal fayda ürettiği açık sivil toplum platformu.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><a href="#anasayfa" className="hover:text-orange-400">Anasayfa</a></li>
              <li><a href="#etkinlikler" className="hover:text-orange-400">Yaklaşan Etkinlikler</a></li>
              <li><a href="#galeri" className="hover:text-orange-400">Galeri</a></li>
              <li><a href="#katil" className="hover:text-orange-400">Gönüllü Başvurusu</a></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">Kurumsal</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><a href="#istatistikler" className="hover:text-orange-400">Açık Veri İstatistikleri</a></li>
              <li><a href="#sss" className="hover:text-orange-400">Sıkça Sorulan Sorular</a></li>
              <li><a href="/login" className="hover:text-orange-400">Yönetim Girişi</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Gençlik Atlası Derneği. Tüm hakları saklıdır.</p>
          <p>KVKK Aydınlatma • Gizlilik Politikası • Kullanım Koşulları</p>
        </div>
      </footer>

      {/* Etkinlik Kayıt Modalı */}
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
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                {selectedEventForModal.route_category}
              </span>
              <h3 className="font-bold text-lg text-slate-900 mt-2">
                {selectedEventForModal.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(selectedEventForModal.event_date).toLocaleString("tr-TR")} •{" "}
                {selectedEventForModal.location}
              </p>
            </div>

            {regSuccess ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium text-center space-y-1">
                <CheckCircle2 className="mx-auto text-emerald-600 mb-1" size={32} />
                <p>Kaydınız başarıyla oluşturuldu!</p>
                <p className="text-xs text-emerald-600">Etkinlikte görüşmek üzere.</p>
              </div>
            ) : (
              <form onSubmit={handleEventRegister} className="space-y-3">
                <input
                  required
                  placeholder="Adınız Soyadınız"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="E-posta Adresiniz"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="Telefon Numaranız"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  placeholder="Okul / Bölüm veya Meslek (Opsiyonel)"
                  value={regSchool}
                  onChange={(e) => setRegSchool(e.target.value)}
                  className="w-full border border-slate-300 focus:border-orange-500 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required className="mt-0.5 accent-orange-500" />
                  <span>
                    KVKK Aydınlatma Metni kapsamında etkinlik kaydımın oluşturulmasını onaylıyorum.
                  </span>
                </label>
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                >
                  Kaydı Tamamla
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Galeri Büyük Görsel (Lightbox) Modalı */}
      {selectedImageForLightbox && (
        <div
          onClick={() => setSelectedImageForLightbox(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setSelectedImageForLightbox(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-slate-950/70 text-white hover:bg-orange-500 flex items-center justify-center transition"
            >
              <X size={18} />
            </button>
            <img
              src={selectedImageForLightbox.image}
              alt={selectedImageForLightbox.title}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-4 flex items-center justify-between text-white">
              <div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-500 text-white">
                  {selectedImageForLightbox.category}
                </span>
                <h3 className="font-bold text-base mt-1.5">{selectedImageForLightbox.title}</h3>
              </div>
              <span className="text-xs text-slate-400">{selectedImageForLightbox.date}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
