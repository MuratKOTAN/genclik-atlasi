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
  Building2,
  HeartHandshake,
  Cpu,
  Palette,
  Trees
} from "lucide-react";

const ROUTES = [
  {
    name: "Teknoloji & İnovasyon",
    desc: "Yazılım, yapay zekâ, dijital dönüşüm ve üretken teknoloji atölyeleri.",
    icon: Cpu,
    badge: "bg-blue-50 text-blue-700 border-blue-200"
  },
  {
    name: "Sosyal Sorumluluk",
    desc: "Toplumsal dayanışma, dezavantajlı gruplara destek ve saha gönüllülüğü.",
    icon: HeartHandshake,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
  },
  {
    name: "Kültür & Sanat",
    desc: "Edebiyat, müzik, sinema, yerel kültür mirası ve yaratıcı sanat buluşmaları.",
    icon: Palette,
    badge: "bg-violet-50 text-violet-700 border-violet-200"
  },
  {
    name: "Doğa & Spor",
    desc: "Çevre bilinci, doğa yürüyüşleri, kampçılık ve sağlıklı yaşam etkinlikleri.",
    icon: Trees,
    badge: "bg-amber-50 text-amber-700 border-amber-200"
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
  const [stats, setStats] = useState({ volunteers: 0, registrations: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedEventForModal, setSelectedEventForModal] = useState<any | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

  const upcomingEvents = events.filter((e) => {
    const matchesCat = selectedCategory === "Tümü" || e.route_category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location?.toLowerCase().includes(searchQuery.toLowerCase());
    return !e.is_past && matchesCat && matchesSearch;
  });

  const pastEvents = events.filter((e) => e.is_past);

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
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Üst Duyuru Şeridi */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Kamuya Açık Gençlik & Sivil Toplum Ekosistemi</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <a href="#istatistikler" className="hover:text-white transition">Açık Veri</a>
            <span>|</span>
            <a href="#sss" className="hover:text-white transition">Sıkça Sorulan Sorular</a>
          </div>
        </div>
      </div>

      {/* Beyaz
@"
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
  Building2,
  HeartHandshake,
  Cpu,
  Palette,
  Trees
} from "lucide-react";

const ROUTES = [
  {
    name: "Teknoloji & İnovasyon",
    desc: "Yazılım, yapay zekâ, dijital dönüşüm ve üretken teknoloji atölyeleri.",
    icon: Cpu,
    badge: "bg-blue-50 text-blue-700 border-blue-200"
  },
  {
    name: "Sosyal Sorumluluk",
    desc: "Toplumsal dayanışma, dezavantajlı gruplara destek ve saha gönüllülüğü.",
    icon: HeartHandshake,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
  },
  {
    name: "Kültür & Sanat",
    desc: "Edebiyat, müzik, sinema, yerel kültür mirası ve yaratıcı sanat buluşmaları.",
    icon: Palette,
    badge: "bg-violet-50 text-violet-700 border-violet-200"
  },
  {
    name: "Doğa & Spor",
    desc: "Çevre bilinci, doğa yürüyüşleri, kampçılık ve sağlıklı yaşam etkinlikleri.",
    icon: Trees,
    badge: "bg-amber-50 text-amber-700 border-amber-200"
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
  const [stats, setStats] = useState({ volunteers: 0, registrations: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedEventForModal, setSelectedEventForModal] = useState<any | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

  const upcomingEvents = events.filter((e) => {
    const matchesCat = selectedCategory === "Tümü" || e.route_category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location?.toLowerCase().includes(searchQuery.toLowerCase());
    return !e.is_past && matchesCat && matchesSearch;
  });

  const pastEvents = events.filter((e) => e.is_past);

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
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Üst Duyuru Şeridi */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Kamuya Açık Gençlik & Sivil Toplum Ekosistemi</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <a href="#istatistikler" className="hover:text-white transition">Açık Veri</a>
            <span>|</span>
            <a href="#sss" className="hover:text-white transition">Sıkça Sorulan Sorular</a>
          </div>
        </div>
      </div>

      {/* Beyaz Kurumsal Üst Menü */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex justify-between items-center">
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Compass size={20} />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 block leading-none">
                Gençlik Atlası
              </span>
              <span className="text-[11px] font-medium text-slate-500">Derneği</span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#etkinlikler" className="hover:text-blue-600 transition">Etkinlikler</a>
            <a href="#alanlar" className="hover:text-blue-600 transition">Faaliyet Alanları</a>
            <a href="#istatistikler" className="hover:text-blue-600 transition">İstatistikler</a>
            {pastEvents.length > 0 && (
              <a href="#arsiv" className="hover:text-blue-600 transition">Arşiv</a>
            )}
            <a href="#sss" className="hover:text-blue-600 transition">SSS</a>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              Yönetim Paneli
            </a>
            <a
              href="#katil"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
            >
              Gönüllü Ol
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Bölümü (Aydınlık & Arama Odaklı) */}
      <section className="bg-white border-b border-slate-200/80 pt-14 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold">
            <ShieldCheck size={15} />
            <span>Doğrulanmış Gençlik & Gönüllülük Ağı</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-[52px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            Gençliğin Sivil Toplum Ekosistemini{" "}
            <span className="text-blue-600">Tek Ekrandan Keşfedin</span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Teknolojiden sosyal sorumluluğa, kültür-sanattan doğa etkinliklerine kadar güncel projeleri inceleyin, kontenjan dolmadan yerinizi ayırtın ve gönüllü ağımıza katılın.
          </p>

          {/* Arama Çubuğu */}
          <div className="max-w-2xl mx-auto pt-2">
            <div className="flex items-center bg-white border border-slate-300 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10 rounded-2xl p-1.5 shadow-sm transition">
              <div className="pl-3.5 text-slate-400">
                <Search size={20} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Etkinlik adı, şehir veya faaliyet alanı ara..."
                className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              <a
                href="#etkinlikler"
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition shrink-0"
              >
                Ara
              </a>
            </div>

            {/* Popüler Etiketler */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
              <span className="text-slate-400 font-medium">Popüler Rotalar:</span>
              {ROUTES.map((r) => (
                <button
                  key={r.name}
                  onClick={() => {
                    setSelectedCategory(r.name);
                    document.getElementById("etkinlikler")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 font-medium transition"
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid İstatistik Kartları */}
      <section id="istatistikler" className="max-w-6xl mx-auto px-4 -mt-7 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Aktif Etkinlik</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px]">Güncel</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {events.filter((e) => !e.is_past).length}
              </span>
              <span className="text-xs text-slate-500">Planlanan Program</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Gönüllü & Katılımcı</span>
              <Users size={16} className="text-blue-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {stats.volunteers + stats.registrations}
              </span>
              <span className="text-xs text-slate-500">Kayıtlı Genç</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Faaliyet Alanı</span>
              <Layers size={16} className="text-violet-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">4</span>
              <span className="text-xs text-slate-500">Ana Keşif Rotası</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Tamamlanan Proje</span>
              <BarChart3 size={16} className="text-amber-600" />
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

      {/* Yaklaşan Etkinlikler */}
      <section id="etkinlikler" className="max-w-6xl mx-auto pt-14 pb-12 px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Etkinlik Takvimi
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Yaklaşan Etkinlikler
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Kontenjan dolmadan yerini ayırt, doğrudan katılım kaydı oluştur.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["Tümü", ...ROUTES.map((r) => r.name)].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={px-3.5 py-2 rounded-xl text-xs font-semibold border transition }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
            <p className="font-semibold text-slate-800">Bu filtreye uygun etkinlik bulunamadı.</p>
            <p className="text-sm text-slate-500">
              Farklı bir faaliyet alanı seçebilir veya arama kelimesini temizleyebilirsiniz.
            </p>
            {(selectedCategory !== "Tümü" || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory("Tümü");
                  setSearchQuery("");
                }}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {ev.cover_image_url ? (
                    <img
                      src={ev.cover_image_url}
                      alt={ev.title}
                      className="w-full h-44 object-cover border-b border-slate-100"
                    />
                  ) : (
                    <div className="w-full h-2 bg-gradient-to-r from-blue-600 to-emerald-500" />
                  )}
                  <div className="p-6 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                        {ev.route_category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <ShieldCheck size={12} /> Kayda Açık
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-slate-900 leading-snug">
                      {ev.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-blue-600 shrink-0" />
                        <span>{new Date(ev.event_date).toLocaleString("tr-TR")}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-blue-600 shrink-0" />
                        <span>{ev.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-blue-600 shrink-0" />
                        <span>Kontenjan: {ev.quota} Kişi</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => setSelectedEventForModal(ev)}
                    className="w-full bg-slate-900 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                  >
                    Etkinliğe Kayıt Ol <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Faaliyet Alanları (Kategoriler) */}
      <section id="alanlar" className="max-w-6xl mx-auto py-12 px-4 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Kategoriler
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Faaliyet Alanlarına Göre Keşfedin
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Derneğimizin 4 temel çalışma eksenindeki projeleri inceleyin.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROUTES.map((route) => {
            const Icon = route.icon;
            const count = events.filter((e) => e.route_category === route.name).length;
            return (
              <button
                key={route.name}
                onClick={() => {
                  setSelectedCategory(route.name);
                  document.getElementById("etkinlikler")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className={w-10 h-10 rounded-xl border flex items-center justify-center }>
                    <Icon size={20} />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{route.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{route.desc}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                  <span>{count} Kayıtlı Program</span>
                  <ArrowRight size={14} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Geçmiş Etkinlikler (Arşiv) */}
      {pastEvents.length > 0 && (
        <section id="arsiv" className="bg-white border-y border-slate-200/80 py-14 px-4">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kurumsal Hafıza
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Tamamlanan Etkinlikler (Arşiv)
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Bugüne kadar birlikte gerçekleştirdiğimiz projelerimiz.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-[#F8FAFC] rounded-2xl border border-slate-200 overflow-hidden"
                >
                  {ev.cover_image_url && (
                    <img
                      src={ev.cover_image_url}
                      alt={ev.title}
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-5 space-y-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-200/80 text-slate-700">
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
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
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
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>Ücretsiz eğitim ve mentorluk desteği</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>Sertifikalı proje ve saha deneyimi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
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
                  <h3 className="font-bold text-lg text-slate-900">Gönüllü Başvuru Formu</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bilgilerinizi doldurun ve yer almak istediğiniz rotaları işaretleyin.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    required
                    placeholder="Adınız Soyadınız"
                    value={volName}
                    onChange={(e) => setVolName(e.target.value)}
                    className="border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Telefon Numaranız (05XX...)"
                    value={volPhone}
                    onChange={(e) => setVolPhone(e.target.value)}
                    className="border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-3 text-sm"
                  />
                </div>

                <input
                  required
                  type="email"
                  placeholder="E-posta Adresiniz"
                  value={volEmail}
                  onChange={(e) => setVolEmail(e.target.value)}
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-3 text-sm"
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Hangi Faaliyet Alanlarında Yer Almak İstersiniz?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ROUTES.map((route) => (
                      <button
                        type="button"
                        key={route.name}
                        onClick={() => toggleRoute(route.name)}
                        className={px-3 py-1.5 rounded-xl text-xs font-semibold border transition }
                      >
                        {route.name}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  placeholder="Kısaca kendinizden ve dernekte neler yapmak istediğinizden bahseder misiniz?"
                  value={volMotivation}
                  onChange={(e) => setVolMotivation(e.target.value)}
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-3 text-sm"
                />

                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required className="mt-0.5 accent-blue-600" />
                  <span>
                    6698 sayılı KVKK kapsamında kişisel verilerimin dernek gönüllülük süreçleri için işlenmesini onaylıyorum.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm shadow-sm transition"
                >
                  Başvuruyu Tamamla
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Sıkça Sorulan Sorular (SSS) */}
      <section id="sss" className="max-w-3xl mx-auto pb-20 px-4 space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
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
                  className={	ext-slate-400 shrink-0 transition-transform }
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

      {/* Kurumsal Footer */}
      <footer className="bg-white border-t border-slate-200 text-slate-600 pt-12 pb-8 px-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100 text-sm">
          <div className="sm:col-span-2 space-y-3">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-base">
              <Building2 size={20} className="text-blue-600" />
              <span>Gençlik Atlası Derneği</span>
            </div>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              Gençlerin teknoloji, sosyal sorumluluk, kültür-sanat ve doğa-spor alanlarında bir araya gelerek toplumsal fayda ürettiği açık sivil toplum platformu.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">Platform</h4>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li><a href="#etkinlikler" className="hover:text-blue-600">Yaklaşan Etkinlikler</a></li>
              <li><a href="#alanlar" className="hover:text-blue-600">Faaliyet Alanları</a></li>
              <li><a href="#katil" className="hover:text-blue-600">Gönüllü Başvurusu</a></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">Kurumsal</h4>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li><a href="#istatistikler" className="hover:text-blue-600">Açık Veri İstatistikleri</a></li>
              <li><a href="#sss" className="hover:text-blue-600">Sıkça Sorulan Sorular</a></li>
              <li><a href="/login" className="hover:text-blue-600">Yönetim Kurulu Girişi</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Gençlik Atlası Derneği. Tüm hakları saklıdır.</p>
          <p>KVKK Aydınlatma • Gizlilik Politikası • Kullanım Koşulları</p>
        </div>
      </footer>

      {/* Etkinlik Kayıt Modalı */}
      {selectedEventForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4 relative">
            <button
              onClick={() => setSelectedEventForModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700">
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
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="E-posta Adresiniz"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="Telefon Numaranız"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <input
                  placeholder="Okul / Bölüm veya Meslek (Opsiyonel)"
                  value={regSchool}
                  onChange={(e) => setRegSchool(e.target.value)}
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none rounded-xl p-2.5 text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required className="mt-0.5 accent-blue-600" />
                  <span>
                    KVKK Aydınlatma Metni kapsamında etkinlik kaydımın oluşturulmasını onaylıyorum.
                  </span>
                </label>
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                >
                  Kaydı Tamamla
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
