"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import { Upload, Check, AlertCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/data";
import type { HeroSettingRecord } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { compressImageForUpload } from "@/lib/compress-image";

interface ModuleHeroBerandaProps {
  initialHero: HeroSettingRecord;
  onSaved: (next: HeroSettingRecord) => void;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function ModuleHeroBeranda({ initialHero, onSaved }: ModuleHeroBerandaProps) {
  const [subtitle, setSubtitle] = useState(initialHero.subtitle);
  const [tagline, setTagline] = useState(initialHero.tagline);
  const [heroImageUrl, setHeroImageUrl] = useState(initialHero.heroImageUrl);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSubtitle(initialHero.subtitle);
    setTagline(initialHero.tagline);
    setHeroImageUrl(initialHero.heroImageUrl);
  }, [initialHero]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFilePicked(file: File | null) {
    setError(null);
    if (!file) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      setError("Format banner Hero harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_MB} MB.`);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleFilePicked(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    handleFilePicked(e.dataTransfer.files?.[0] ?? null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSavedNotice(false);

    setSaving(true);
    try {
      let finalUrl = heroImageUrl;
      if (selectedFile) {
        const compressed = await compressImageForUpload(selectedFile, 1600, 0.86);
        const fd = new FormData();
        fd.append("file", compressed);
        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok || !upData.url) {
          setError(upData.error ?? `Gagal mengunggah foto banner Hero (HTTP ${upRes.status}).`);
          return;
        }
        finalUrl = upData.url;
      }

      const res = await fetch("/api/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroImageUrl: finalUrl,
          subtitle: subtitle.trim(),
          tagline: tagline.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan pengaturan Hero Beranda.");
        return;
      }

      setHeroImageUrl(data.hero.heroImageUrl);
      setSelectedFile(null);
      onSaved(data.hero);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  }

  const activePreviewImage = previewUrl ?? heroImageUrl;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
          Modul 06 / Khusus Admin OSIS
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
          Pengaturan Hero Media Beranda
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handleSubmit} className="brutal-box rounded-2xl p-6 lg:col-span-5">
          <div>
            <span className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
              Upload Foto / Banner Hero Beranda
            </span>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#121212] p-4 text-center transition-colors ${
                dragActive ? "bg-[#FFE8EB]" : "bg-[#FAF9F6] hover:bg-white"
              }`}
            >
              <Upload className="h-6 w-6 text-[#121212]" aria-hidden="true" />
              <span className="mt-2 text-xs font-bold text-[#121212]">
                Seret foto banner ke sini atau klik untuk memilih file
              </span>
              <span className="mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
                Rasio disarankan 16:9 atau 21:9 &middot; JPG / PNG / WEBP (Maks 5 MB)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFileInputChange}
                className="sr-only"
              />
            </label>
            {selectedFile && (
              <p className="mt-1.5 truncate font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#991B1B]">
                File dipilih: {selectedFile.name}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label
              htmlFor="hero-subtitle"
              className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
            >
              Subjudul Hero
            </label>
            <input
              id="hero-subtitle"
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="hero-tagline"
              className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
            >
              Tagline Hero
            </label>
            <textarea
              id="hero-tagline"
              rows={3}
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5 text-sm text-[#121212]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-3 text-xs font-bold text-[#991B1B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {savedNotice && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3 text-xs font-bold text-[#121212]"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hero Beranda berhasil diperbarui dan langsung aktif di halaman utama.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="brutal-btn mt-5 min-h-[48px] w-full rounded-xl bg-[#D92638] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving ? "Mempublikasikan..." : "Publikasikan Hero Beranda"}
          </button>
        </form>

        <div className="lg:col-span-7">
          <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
            Live Preview Hero Beranda (/)
          </p>
          <div className="brutal-box rounded-2xl bg-[#FAF9F6] p-6 text-center">
            <img
              src={SITE_INFO.logoAsset}
              alt="Logo Aetheria"
              className="mx-auto h-16 w-16 object-contain"
            />
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212]">
              {SITE_INFO.shortName}
            </h2>
            <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
              {subtitle || "Kabinet Aetheria 2026/2027"}
            </p>
            <p className="mx-auto mt-1 max-w-lg text-xs text-[#121212]/80">
              {tagline || SITE_INFO.tagline}
            </p>

            <div className="brutal-box mt-5 overflow-hidden rounded-xl text-left">
              <PortraitFrame
                src={activePreviewImage}
                alt="Pratinjau Banner Hero Beranda"
                slotCode="HERO-PREVIEW"
                placeholderLabel="Banner Hero Beranda"
                accentBg="bg-[#FFFFFF]"
                accentText="text-[#121212]"
                aspectClass="aspect-[16/9]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
