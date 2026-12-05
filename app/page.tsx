"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Compass, Calendar, MapPin, Users, CheckCircle2, ArrowRight, X } from "lucide-react";

const ROUTES = ["Teknoloji & İnovasyon", "Sosyal Sorumluluk", "Kültür & Sanat", "Doğa & Spor"];

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");
  const [selectedEventForModal, setSelectedEventForModal] = useState<any | null>(null);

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
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data } = await supabase.from("events").select("*").order("event_date", { ascending: true });
    if (data) setEvents(data);
  };

  const upcomingEvents = events.filter((e) => !e.is_past && (selectedCategory === "Tümü" || e.route_category === selectedCategory));
  const pastEvents = events.filter((e) => e.is_past);

  const toggleRoute = (route: string) => {
    setVolRoutes((prev) => (prev.includes(route) ? prev.filter((r) => r !== route) : [...prev, route]));
  };

  const handleEventRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventForModal) return;
    const { error } = await supabase.from("event_registrations").insert([{
      event_id: selectedEventForModal.id,
      full_name: regName,
      email: regEmail,
      phone: regPhone,
      school_or_department: regSchool,
      kvkk_approved: true,
    }]);
    if (!error) {
      setRegSuccess(true);
      setRegName(""); setRegEmail(""); setRegPhone(""); setRegSchool("");
      setTimeout(() => { setRegSuccess(false); setSelectedEventForModal(null); }, 2000);
    } else {
      alert("Kayıt sırasında hata oluştu: " + error.message);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (volRoutes.length === 0) return alert("Lütfen en az bir ilgi rotası seçin.");
    const { error } = await supabase.from("volunteer_applications").insert([{
      full_name: volName,
      email: volEmail,
      phone: volPhone,
      selected_routes: volRoutes,
      motivation: volMotivation,
      kvkk_approved: true,
    }]);
    if (!error) {
      setVolSuccess(true);
      setVolName(""); setVolEmail(""); setVolPhone(""); setVolRoutes([]); setVolMotivation("");
    } else {
      alert("Başvuru sırasında hata oluştu: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Üst Menü */}
      <nav className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Compass className="text-orange-500" size={26} />
            <span>Gençlik Atlası Derneği</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#etkinlikler" className="hover:text-orange-400 transition">Etkinlikler</a>
            <a href="#arsiv" className="hover:text-orange-400 transition">Etkinlik Arşivi</a>
            <a href="#katil" className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg font-semibold transition">Aramıza Katıl</a>
          </div>
        </div>
      </nav>

      {/* Hero Bölümü */}
      <section className="bg-slate-900 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="inline-block bg-orange-500/20 text-orange-400 text-xs font-semibold px-3 py-1 rounded-full border border-orange-500/30">
            Gençliğin Yeni Keşif Rotası
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            Rotanı Çiz, <span className="text-orange-500">İz Bırak.</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Teknolojiden sosyal sorumluluğa, kültür-sanattan doğa etkinliklerine kadar gençlerin enerjisini üretime ve dayanışmaya dönüştüren buluşma noktası.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <a href="#etkinlikler" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition">
              Etkinlikleri Keşfet <ArrowRight size={18} />
            </a>
            <a href="#katil" className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-6 py-3 rounded-xl transition">
              Gönüllü Ol
            </a>
          </div>
        </div>
      </section>

      {/* Gelecek Etkinlikler */}
      <section id="etkinlikler" className="max-w-6xl mx-auto py-16 px-4 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Yaklaşan Etkinlikler</h2>
            <p className="text-slate-500 text-sm mt-1">Kontenjan dolmadan yerini ayırt, rotamıza katıl.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Tümü", ...ROUTES].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${selectedCategory === cat ? "bg-slate-900 text-white" : "bg-white border text-slate-600 hover:bg-slate-100"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border text-center text-slate-500">
            Şu an bu kategoride planlanmış yaklaşan etkinlik bulunmuyor.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {upcomingEvents.map((ev) => (
              <div key={ev.id} className="bg-white rounded-2xl border overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  {ev.cover_image_url && (
                    <img src={ev.cover_image_url} alt={ev.title} className="w-full h-44 object-cover" />
                  )}
                  <div className="p-5 space-y-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">
                      {ev.route_category}
                    </span>
                    <h3 className="font-bold text-lg text-slate-900">{ev.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-3">{ev.description}</p>
                    <div className="space-y-1 text-xs text-slate-500 pt-2">
                      <div className="flex items-center gap-1.5"><Calendar size={14} className="text-orange-500" /> {new Date(ev.event_date).toLocaleString("tr-TR")}</div>
                      <div className="flex items-center gap-1.5"><MapPin size={14} className="text-orange-500" /> {ev.location}</div>
                      <div className="flex items-center gap-1.5"><Users size={14} className="text-orange-500" /> Kontenjan: {ev.quota} Kişi</div>
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <button
                    onClick={() => setSelectedEventForModal(ev)}
                    className="w-full bg-slate-900 hover:bg-orange-500 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                  >
                    Etkinliğe Kayıt Ol
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Geçmiş Etkinlikler (Arşiv) */}
      {pastEvents.length > 0 && (
        <section id="arsiv" className="bg-slate-100 py-16 px-4">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Neler Yaptık? (Etkinlik Arşivi)</h2>
              <p className="text-slate-500 text-sm mt-1">Bugüne kadar birlikte gerçekleştirdiğimiz projelerimiz.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {pastEvents.map((ev) => (
                <div key={ev.id} className="bg-white rounded-2xl border overflow-hidden shadow-sm">
                  {ev.cover_image_url && (
                    <img src={ev.cover_image_url} alt={ev.title} className="w-full h-44 object-cover" />
                  )}
                  <div className="p-5 space-y-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">{ev.route_category}</span>
                    <h3 className="font-bold text-lg">{ev.title}</h3>
                    <p className="text-sm text-slate-600">{ev.description}</p>
                    <p className="text-xs text-slate-400 pt-2">{new Date(ev.event_date).toLocaleDateString("tr-TR")} • {ev.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gönüllü Başvuru Formu */}
      <section id="katil" className="max-w-3xl mx-auto py-16 px-4">
        <div className="bg-white p-8 rounded-2xl border shadow-sm space-y-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">Gençlik Atlası’na Katıl</h2>
            <p className="text-slate-500 text-sm mt-1">Gönüllü ekibimizde yer almak için ilgilendiğin rotaları seç ve formu doldur.</p>
          </div>

          {volSuccess ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 className="mx-auto text-emerald-600" size={40} />
              <h3 className="font-bold text-emerald-900">Başvurun Alındı!</h3>
              <p className="text-sm text-emerald-700">Ekibimiz en kısa sürede seninle iletişime geçecek.</p>
            </div>
          ) : (
            <form onSubmit={handleVolunteerSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input required placeholder="Adın Soyadın" value={volName} onChange={(e) => setVolName(e.target.value)} className="border rounded-xl p-3 text-sm" />
                <input required type="tel" placeholder="Telefon Numaran (05XX...)" value={volPhone} onChange={(e) => setVolPhone(e.target.value)} className="border rounded-xl p-3 text-sm" />
              </div>
              <input required type="email" placeholder="E-posta Adresin" value={volEmail} onChange={(e) => setVolEmail(e.target.value)} className="w-full border rounded-xl p-3 text-sm" />

              <div>
                <label className="block text-sm font-semibold mb-2">Hangi Rotalarda Yer Almak İstersin?</label>
                <div className="flex flex-wrap gap-2">
                  {ROUTES.map((route) => (
                    <button
                      type="button"
                      key={route}
                      onClick={() => toggleRoute(route)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${volRoutes.includes(route) ? "bg-orange-500 text-white border-orange-500" : "bg-slate-50 text-slate-700"}`}
                    >
                      {route}
                    </button>
                  ))}
                </div>
              </div>

              <textarea rows={3} placeholder="Kısaca kendinden ve dernekte neler yapmak istediğinden bahseder misin?" value={volMotivation} onChange={(e) => setVolMotivation(e.target.value)} className="w-full border rounded-xl p-3 text-sm" />

              <label className="flex items-start gap-2 text-xs text-slate-600">
                <input type="checkbox" required className="mt-0.5" />
                <span>6698 sayılı KVKK kapsamında kişisel verilerimin dernek gönüllülük süreçleri için işlenmesini onaylıyorum.</span>
              </label>

              <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition">
                Gönüllü Başvurusunu Gönder
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-4 text-center text-sm">
        <p>© {new Date().getFullYear()} Gençlik Atlası Derneği. Tüm hakları saklıdır.</p>
        <a href="/login" className="inline-block mt-2 text-xs text-slate-600 hover:text-slate-400">Yönetim Girişi</a>
      </footer>

      {/* Etkinlik Kayıt Modalı */}
      {selectedEventForModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 relative">
            <button onClick={() => setSelectedEventForModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700">
              <X size={20} />
            </button>
            <h3 className="font-bold text-lg text-slate-900">{selectedEventForModal.title}</h3>
            <p className="text-xs text-slate-500">{new Date(selectedEventForModal.event_date).toLocaleString("tr-TR")} • {selectedEventForModal.location}</p>

            {regSuccess ? (
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-medium text-center">
                Kaydınız başarıyla oluşturuldu! Etkinlikte görüşmek üzere.
              </div>
            ) : (
              <form onSubmit={handleEventRegister} className="space-y-3">
                <input required placeholder="Adınız Soyadınız" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full border rounded-lg p-2.5 text-sm" />
                <input required type="email" placeholder="E-posta Adresiniz" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full border rounded-lg p-2.5 text-sm" />
                <input required type="tel" placeholder="Telefon Numaranız" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} className="w-full border rounded-lg p-2.5 text-sm" />
                <input placeholder="Okul / Bölüm veya Meslek (Opsiyonel)" value={regSchool} onChange={(e) => setRegSchool(e.target.value)} className="w-full border rounded-lg p-2.5 text-sm" />
                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input type="checkbox" required className="mt-0.5" />
                  <span>KVKK Aydınlatma Metni kapsamında etkinlik kaydımın oluşturulmasını onaylıyorum.</span>
                </label>
                <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm">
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
