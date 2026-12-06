"use client";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Download, LogOut, Calendar, Users, Image as ImageIcon, Upload, CheckCircle2 } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"events" | "volunteers" | "registrations" | "gallery">("events");

  const [events, setEvents] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);

  // Etkinlik State'leri
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [routeCategory, setRouteCategory] = useState("Teknoloji & İnovasyon");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [quota, setQuota] = useState(50);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [isPast, setIsPast] = useState(false);

  // Galeri State'leri
  const [galTitle, setGalTitle] = useState("");
  const [galCategory, setGalCategory] = useState("Teknoloji & İnovasyon");
  const [galDateLabel, setGalDateLabel] = useState("");
  const [galImageUrl, setGalImageUrl] = useState("");
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galPreview, setGalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/login");
      return;
    }
    await fetchAllData();
    setLoading(false);
  };

  const fetchAllData = async () => {
    const { data: evData } = await supabase.from("events").select("*").order("event_date", { ascending: false });
    const { data: volData } = await supabase.from("volunteer_applications").select("*").order("created_at", { ascending: false });
    const { data: regData } = await supabase.from("event_registrations").select("*, events(title)").order("created_at", { ascending: false });
    const { data: galData } = await supabase.from("gallery").select("*").order("created_at", { ascending: false });

    if (evData) setEvents(evData);
    if (volData) setVolunteers(volData);
    if (regData) setRegistrations(regData);
    if (galData) setGallery(galData);
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("events").insert([{
      title,
      description,
      route_category: routeCategory,
      event_date: new Date(eventDate).toISOString(),
      location,
      quota,
      cover_image_url: coverImageUrl || null,
      is_past: isPast,
    }]);

    if (!error) {
      setTitle(""); setDescription(""); setEventDate(""); setLocation(""); setCoverImageUrl(""); setIsPast(false);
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
    let finalImageUrl = galImageUrl.trim();

    if (galFile) {
      const ext = galFile.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, galFile, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setUploading(false);
        return alert("Dosya yükleme hatası: " + uploadError.message);
      }

      const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(fileName);
      finalImageUrl = publicData.publicUrl;
    }

    if (!finalImageUrl) {
      setUploading(false);
      return alert("Lütfen bilgisayarınızdan bir fotoğraf seçin veya doğrudan görsel URL'si girin.");
    }

    const { error } = await supabase.from("gallery").insert([{
      title: galTitle,
      category: galCategory,
      date_label: galDateLabel || new Date().toLocaleDateString("tr-TR"),
      image_url: finalImageUrl,
    }]);

    setUploading(false);

    if (!error) {
      setGalTitle("");
      setGalDateLabel("");
      setGalImageUrl("");
      setGalFile(null);
      setGalPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchAllData();
      alert("Fotoğraf galeriye başarıyla eklendi!");
    } else {
      alert("Kayıt hatası: " + error.message);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm("Bu fotoğrafı galeriden kaldırmak istediğinize emin misiniz?")) return;
    await supabase.from("gallery").delete().eq("id", id);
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
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Gençlik Atlası — Yönetim Paneli</h1>
          <p className="text-xs text-slate-400">Etkinlik, Galeri ve Gönüllü Yönetim Sistemi</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" className="bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg text-xs font-medium transition">
            Siteyi Görüntüle
          </a>
          <button onClick={handleLogout} className="flex items-center gap-2 bg-slate-800 hover:bg-red-600 px-4 py-2 rounded-lg text-sm transition">
            <LogOut size={16} /> Çıkış
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab("events")}
            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 ${activeTab === "events" ? "bg-orange-500 text-white" : "bg-white text-slate-600 border"}`}
          >
            <Calendar size={16} /> Etkinlikler ({events.length})
          </button>
          <button
            onClick={() => setActiveTab("gallery")}
            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 ${activeTab === "gallery" ? "bg-orange-500 text-white" : "bg-white text-slate-600 border"}`}
          >
            <ImageIcon size={16} /> Galeri ({gallery.length})
          </button>
          <button
            onClick={() => setActiveTab("volunteers")}
            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 ${activeTab === "volunteers" ? "bg-orange-500 text-white" : "bg-white text-slate-600 border"}`}
          >
            <Users size={16} /> Gönüllü Başvuruları ({volunteers.length})
          </button>
          <button
            onClick={() => setActiveTab("registrations")}
            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 ${activeTab === "registrations" ? "bg-orange-500 text-white" : "bg-white text-slate-600 border"}`}
          >
            <Users size={16} /> Etkinlik Kayıtları ({registrations.length})
          </button>
        </div>

        {activeTab === "events" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleAddEvent} className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
              <h2 className="font-bold text-lg flex items-center gap-2"><Plus size={18} className="text-orange-500" /> Yeni Etkinlik Ekle</h2>
              <input required placeholder="Etkinlik Başlığı" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
              <select value={routeCategory} onChange={(e) => setRouteCategory(e.target.value)} className="w-full border rounded-lg p-2 text-sm">
                <option>Teknoloji & İnovasyon</option>
                <option>Sosyal Sorumluluk</option>
                <option>Kültür & Sanat</option>
                <option>Doğa & Spor</option>
              </select>
              <input required type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
              <input required placeholder="Konum / Adres" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
              <input type="number" placeholder="Kontenjan" value={quota} onChange={(e) => setQuota(Number(e.target.value))} className="w-full border rounded-lg p-2 text-sm" />
              <input placeholder="Kapak Görseli URL (Opsiyonel)" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
              <textarea required rows={3} placeholder="Etkinlik Açıklaması" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isPast} onChange={(e) => setIsPast(e.target.checked)} />
                Tamamlanmış (Arşiv) etkinliği olarak ekle
              </label>
              <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg text-sm">
                Etkinliği Yayınla
              </button>
            </form>

            <div className="md:col-span-2 space-y-3">
              {events.map((ev) => (
                <div key={ev.id} className="bg-white p-4 rounded-xl border flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-orange-100 text-orange-700">{ev.route_category}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${ev.is_past ? "bg-slate-200 text-slate-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {ev.is_past ? "Arşiv" : "Yaklaşan"}
                      </span>
                    </div>
                    <h3 className="font-bold text-base mt-1">{ev.title}</h3>
                    <p className="text-xs text-slate-500">{new Date(ev.event_date).toLocaleString("tr-TR")} • {ev.location} • Kontenjan: {ev.quota}</p>
                  </div>
                  <button onClick={() => handleDeleteEvent(ev.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {events.length === 0 && <p className="text-slate-500 text-sm">Henüz etkinlik eklenmemiş.</p>}
            </div>
          </div>
        )}

        {activeTab === "gallery" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleAddGallery} className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Plus size={18} className="text-orange-500" /> Galeriye Fotoğraf Ekle
              </h2>
              <input
                required
                placeholder="Fotoğraf Başlığı (Örn: Kodlama Atölyesi)"
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
              />
              <select
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
              >
                <option>Teknoloji & İnovasyon</option>
                <option>Sosyal Sorumluluk</option>
                <option>Kültür & Sanat</option>
                <option>Doğa & Spor</option>
              </select>
              <input
                placeholder="Tarih veya Kısa Alt Bilgi (Opsiyonel)"
                value={galDateLabel}
                onChange={(e) => setGalDateLabel(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
              />

              {/* Tamamı tıklanabilir dosya seçme kutusu */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-orange-300 hover:border-orange-500 hover:bg-orange-50/40 rounded-xl p-4 text-center cursor-pointer transition space-y-2 bg-slate-50"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {galPreview ? (
                  <div className="space-y-2">
                    <img src={galPreview} alt="Önizleme" className="w-full h-32 object-cover rounded-lg mx-auto" />
                    <p className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1">
                      <CheckCircle2 size={14} /> {galFile?.name}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
                      <Upload size={18} />
                    </div>
                    <p className="text-xs font-bold text-slate-700">Bilgisayardan Fotoğraf Seçmek İçin Tıkla</p>
                    <p className="text-[11px] text-slate-400">JPG, PNG veya WEBP formatında</p>
                  </>
                )}
              </div>

              <div className="text-center text-xs text-slate-400">veya doğrudan resim linki</div>

              <input
                placeholder="Doğrudan Resim URL (.jpg / .png)"
                value={galImageUrl}
                onChange={(e) => setGalImageUrl(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
              />

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition"
              >
                {uploading ? "Yükleniyor..." : "Galeriye Ekle"}
              </button>
            </form>

            <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
              {gallery.map((item) => (
                <div key={item.id} className="bg-white rounded-xl border overflow-hidden shadow-xs flex flex-col justify-between">
                  <div>
                    <img src={item.image_url} alt={item.title} className="w-full h-40 object-cover" />
                    <div className="p-3.5 space-y-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                        {item.category}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-1">{item.title}</h3>
                      <p className="text-xs text-slate-500">{item.date_label}</p>
                    </div>
                  </div>
                  <div className="px-3.5 pb-3 flex justify-end">
                    <button
                      onClick={() => handleDeleteGallery(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg"
                    >
                      <Trash2 size={14} /> Kaldır
                    </button>
                  </div>
                </div>
              ))}
              {gallery.length === 0 && (
                <div className="sm:col-span-2 bg-white p-8 rounded-xl border text-center text-slate-500 text-sm">
                  Henüz galeriye fotoğraf eklenmemiş. Sol taraftaki kutuya tıklayıp bilgisayarınızdan ilk fotoğrafı ekleyebilirsiniz.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "volunteers" && (
          <div className="bg-white p-6 rounded-xl border space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">Gönüllü & Üye Başvuruları</h2>
              <button onClick={() => exportCSV(volunteers, "gonullu-basvurulari.csv")} className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm">
                <Download size={16} /> Excel (CSV) İndir
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="p-3">Ad Soyad</th>
                    <th className="p-3">Telefon</th>
                    <th className="p-3">E-posta</th>
                    <th className="p-3">Rotalar</th>
                    <th className="p-3">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {volunteers.map((v) => (
                    <tr key={v.id} className="border-t">
                      <td className="p-3 font-medium">{v.full_name}</td>
                      <td className="p-3">{v.phone}</td>
                      <td className="p-3">{v.email}</td>
                      <td className="p-3">{Array.isArray(v.selected_routes) ? v.selected_routes.join(", ") : v.selected_routes}</td>
                      <td className="p-3 text-xs text-slate-500">{new Date(v.created_at).toLocaleDateString("tr-TR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "registrations" && (
          <div className="bg-white p-6 rounded-xl border space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">Etkinlik Katılımcı Listesi</h2>
              <button onClick={() => exportCSV(registrations, "etkinlik-kayitlari.csv")} className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm">
                <Download size={16} /> Excel (CSV) İndir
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
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="p-3 font-medium">{r.events?.title || "-"}</td>
                      <td className="p-3">{r.full_name}</td>
                      <td className="p-3">{r.phone}</td>
                      <td className="p-3">{r.school_or_department || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
