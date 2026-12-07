"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import { Upload, AlertCircle, Check, Plus, Trash2 } from "lucide-react";
import { SITE_INFO } from "@/lib/data";
import type { PhilosophyItem, ProfileAetheriaRecord } from "@/lib/profile-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { compressImageForUpload } from "@/lib/compress-image";

interface ModuleProfileAetheriaProps {
  initialProfile: ProfileAetheriaRecord;
  onSaved: (next: ProfileAetheriaRecord) => void;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function ModuleProfileAetheria({
  initialProfile,
  onSaved,
}: ModuleProfileAetheriaProps) {
  const [judul, setJudul] = useState(initialProfile.judul);
  const [subjudul, setSubjudul] = useState(initialProfile.subjudul);
  const [maknaNama, setMaknaNama] = useState(initialProfile.maknaNama);
  const [nilaiBudaya, setNilaiBudaya] = useState<string[]>(
    initialProfile.nilaiBudaya.length > 0 ? initialProfile.nilaiBudaya : [""]
  );
  const [filosofi, setFilosofi] = useState<PhilosophyItem[]>(initialProfile.filosofi);
  const [bannerUrl, setBannerUrl] = useState(initialProfile.bannerUrl);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setJudul(initialProfile.judul);
    setSubjudul(initialProfile.subjudul);
    setMaknaNama(initialProfile.maknaNama);
    setNilaiBudaya(
      initialProfile.nilaiBudaya.length > 0 ? initialProfile.nilaiBudaya : [""]
    );
    setFilosofi(initialProfile.filosofi);
    setBannerUrl(initialProfile.bannerUrl);
  }, [initialProfile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFilePicked(file: File | null) {
    setError(null);
    if (!file) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      setError("Format banner harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_MB} MB.`);
      return;
    }
    setSelectedFile(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFilePicked(file);
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    handleFilePicked(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedBanner(false);

    if (!judul.trim() || !maknaNama.trim()) {
      setError("Judul kabinet dan deskripsi makna nama wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      let nextBannerUrl = bannerUrl;
      if (selectedFile) {
        const compressed = await compressImageForUpload(selectedFile, 1600, 0.85);
        const formData = new FormData();
        formData.append("file", compressed);
        formData.append("folder", "profile");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json().catch(() => ({}));
        if (!uploadRes.ok || !uploadData.url) {
          setError(uploadData.error ?? "Gagal mengunggah banner Profile Aetheria.");
          setSaving(false);
          return;
        }
        nextBannerUrl = uploadData.url;
      }

      const res = await fetch("/api/profile-aetheria", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: judul.trim(),
          subjudul: subjudul.trim(),
          maknaNama: maknaNama.trim(),
          nilaiBudaya: nilaiBudaya.map((v) => v.trim()).filter(Boolean),
          filosofi,
          bannerUrl: nextBannerUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.setting) {
        setError(data.error ?? "Gagal menyimpan perubahan Profile Aetheria.");
        setSaving(false);
        return;
      }

      setBannerUrl(data.setting.bannerUrl);
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      onSaved(data.setting);
      setSavedBanner(true);
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan Profile Aetheria.");
    } finally {
      setSaving(false);
    }
  }

  const activeBanner = previewUrl || bannerUrl;
  const previewParagraphs = maknaNama
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      <div className="rounded-2xl border-2 border-[#141413] bg-white p-5 shadow-[4px_4px_0px_#141413] sm:p-6">
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          Khusus Admin OSIS &middot; /profile-aetheria
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413] sm:text-3xl">
          Editor Profile Aetheria
        </h1>
        <p className="mt-1.5 text-sm text-[#141413]/75">
          Perbarui identitas Kabinet Aetheria 2026/2027, filosofi elemen logo, nilai budaya
          kerja, dan banner utama halaman publik /profile-aetheria.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 rounded-2xl border-2 border-[#141413] bg-white p-5 shadow-[4px_4px_0px_#141413] sm:p-6 xl:col-span-7">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#991B1B] bg-[#FFE8EB] p-3.5 text-xs font-semibold text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {savedBanner && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#166534] bg-[#DCFCE7] p-3.5 text-xs font-semibold text-[#166534]">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Profile Aetheria berhasil diperbarui dan langsung tayang di publik.</span>
            </div>
          )}

          <div>
            <label
              htmlFor="profile-subjudul"
              className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
            >
              Subjudul Identitas
            </label>
            <input
              id="profile-subjudul"
              type="text"
              value={subjudul}
              onChange={(e) => setSubjudul(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white px-3.5 text-sm font-medium text-[#141413]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="profile-judul"
              className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
            >
              Judul Kabinet
            </label>
            <input
              id="profile-judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white px-3.5 text-sm font-medium text-[#141413]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="profile-makna"
              className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
            >
              Deskripsi Makna Nama &lsquo;Aetheria&rsquo;
            </label>
            <textarea
              id="profile-makna"
              rows={5}
              value={maknaNama}
              onChange={(e) => setMaknaNama(e.target.value)}
              placeholder="Pisahkan paragraf dengan baris kosong..."
              className="mt-1.5 w-full rounded-xl border-2 border-[#141413] bg-white p-3.5 text-sm leading-relaxed text-[#141413]"
              required
            />
          </div>

          <div>
            <span className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]">
              Upload Banner Profile Aetheria (Direct Upload)
            </span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`mt-1.5 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                dragActive
                  ? "border-[#D92638] bg-[#FFE8EB]/60"
                  : "border-[#141413]/40 bg-[#FAF9F6]"
              }`}
            >
              <Upload className="mx-auto h-6 w-6 text-[#141413]/70" />
              <p className="mt-2 text-xs font-bold text-[#141413]">
                {selectedFile
                  ? `File dipilih: ${selectedFile.name}`
                  : "Seret foto banner ke sini atau klik untuk memilih file"}
              </p>
              <p className="mt-1 text-[11px] text-[#141413]/65">
                JPG / PNG / WEBP &middot; Maksimal {MAX_MB} MB
              </p>
              <label className="brutal-btn mt-3 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-white px-4 text-xs font-bold text-[#141413]">
                <span>Pilih File Banner</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileInput}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3 border-t-2 border-[#141413]/15 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]">
                Nilai &amp; Budaya Kerja ({nilaiBudaya.length})
              </span>
              <button
                type="button"
                onClick={() => setNilaiBudaya((prev) => [...prev, ""])}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border-2 border-[#141413] bg-[#FAF9F6] px-3 text-xs font-bold text-[#141413] hover:bg-[#EFECE6]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Nilai</span>
              </button>
            </div>

            {nilaiBudaya.map((nilai, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={nilai}
                  onChange={(e) =>
                    setNilaiBudaya((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder={`Nilai budaya kerja ${idx + 1}...`}
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border-2 border-[#141413] bg-white px-3 text-sm font-medium text-[#141413]"
                />
                {nilaiBudaya.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setNilaiBudaya((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label={`Hapus nilai ${idx + 1}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FFE8EB] text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t-2 border-[#141413]/15 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]">
                Filosofi Elemen Logo ({filosofi.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setFilosofi((prev) => [
                    ...prev,
                    {
                      code: String(prev.length + 1).padStart(2, "0"),
                      element: "",
                      meaning: "",
                    },
                  ])
                }
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border-2 border-[#141413] bg-[#FAF9F6] px-3 text-xs font-bold text-[#141413] hover:bg-[#EFECE6]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Elemen</span>
              </button>
            </div>
            {filosofi.map((item, idx) => (
              <div
                key={`${item.code}-${idx}`}
                className="space-y-2 rounded-xl border-2 border-[#141413]/20 bg-[#FAF9F6] p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="shrink-0 rounded border border-[#141413] bg-white px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#141413]">
                    ELEMEN {item.code}
                  </span>
                  <input
                    type="text"
                    value={item.element}
                    onChange={(e) =>
                      setFilosofi((prev) =>
                        prev.map((f, i) =>
                          i === idx ? { ...f, element: e.target.value } : f
                        )
                      )
                    }
                    placeholder={`Nama elemen ${idx + 1}...`}
                    className="min-h-[40px] min-w-0 flex-1 rounded-lg border-2 border-[#141413] bg-white px-3 text-sm font-bold text-[#141413]"
                  />
                  {filosofi.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setFilosofi((prev) =>
                          prev
                            .filter((_, i) => i !== idx)
                            .map((f, i) => ({
                              ...f,
                              code: String(i + 1).padStart(2, "0"),
                            }))
                        )
                      }
                      aria-label={`Hapus elemen ${item.code}`}
                      className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border-2 border-[#141413] bg-[#FFE8EB] text-[#991B1B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={item.meaning}
                  onChange={(e) =>
                    setFilosofi((prev) =>
                      prev.map((f, i) =>
                        i === idx ? { ...f, meaning: e.target.value } : f
                      )
                    )
                  }
                  placeholder="Makna elemen..."
                  className="w-full rounded-lg border-2 border-[#141413] bg-white p-2.5 text-xs leading-relaxed text-[#141413]"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="brutal-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#D92638] px-6 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving ? "Menyimpan Profile Aetheria..." : "Simpan Profile Aetheria"}
          </button>
        </div>

        <aside className="xl:col-span-5">
          <div className="sticky top-6 space-y-4 rounded-2xl border-2 border-[#141413] bg-[#FAF9F6] p-5 shadow-[4px_4px_0px_#141413]">
            <div className="flex items-center justify-between border-b-2 border-[#141413]/15 pb-3">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                Live Preview Publik
              </span>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-[#141413]/65">
                /profile-aetheria
              </span>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={SITE_INFO.logoAsset}
                alt="Logo Aetheria"
                className="h-12 w-12 rounded-xl border-2 border-[#141413] bg-white p-1.5 object-contain"
              />
              <div>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase text-[#991B1B]">
                  {subjudul || "Identitas Resmi"}
                </p>
                <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold leading-tight text-[#141413]">
                  {judul || "Judul Kabinet"}
                </h2>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border-2 border-[#141413]">
              <PortraitFrame
                src={activeBanner}
                alt="Preview Banner Kabinet Aetheria"
                slotCode="BANNER KABINET"
                placeholderLabel="Banner Profile Aetheria"
                accentBg="bg-[#EFECE6]"
                accentText="text-[#141413]"
                aspectClass="aspect-[21/9]"
                imagePosition="center"
              />
            </div>

            <div className="space-y-2 rounded-xl border-2 border-[#141413] bg-white p-4">
              {previewParagraphs.slice(0, 2).map((p, idx) => (
                <p key={idx} className="text-xs leading-relaxed text-[#141413]/85">
                  {p}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filosofi.map((f, idx) => (
                <div
                  key={`${f.code}-${idx}`}
                  className="rounded-xl border-2 border-[#141413] bg-white p-3"
                >
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-[#991B1B]">
                    ELEMEN {f.code}
                  </span>
                  <p className="mt-1 text-xs font-bold text-[#141413]">
                    {f.element || "Nama elemen..."}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
