"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, AlertCircle, Check, Calendar } from "lucide-react";
import { INFORMASI_CATEGORIES, type OrgRole } from "@/lib/data";
import type { InformationPostRecord } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { compressImageForUpload } from "@/lib/compress-image";

interface InformasiFormPageProps {
  role: OrgRole;
  mode: "create" | "edit";
  initialPost?: InformationPostRecord;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function InformasiFormPage({ role, mode, initialPost }: InformasiFormPageProps) {
  const router = useRouter();
  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB]" : "bg-[#E6EEFF]";
  const accentText = isOsis ? "text-[#991B1B]" : "text-[#1E3A8A]";
  const backHref = `/dashboard/${role.toLowerCase()}?tab=informasi`;

  const [judul, setJudul] = useState(initialPost?.judul ?? "");
  const [kategori, setKategori] = useState<string>(
    initialPost?.kategori ?? INFORMASI_CATEGORIES[0]
  );
  const [tanggal, setTanggal] = useState(
    initialPost?.tanggal ?? new Date().toISOString().slice(0, 10)
  );
  const [deskripsi, setDeskripsi] = useState(initialPost?.deskripsi ?? "");
  const [posterUrl, setPosterUrl] = useState(initialPost?.posterUrl ?? "");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFilePicked(file: File | null) {
    setError(null);
    if (!file) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      setError("Format poster harus JPG, PNG, atau WEBP.");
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

    if (judul.trim().length < 4 || deskripsi.trim().length < 10 || !tanggal.trim()) {
      setError("Judul (min 4 karakter), tanggal, dan deskripsi (min 10 karakter) wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      let finalPoster = posterUrl;
      if (selectedFile) {
        const compressed = await compressImageForUpload(selectedFile, 1400, 0.85);
        const fd = new FormData();
        fd.append("file", compressed);
        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok || !upData.url) {
          setError(upData.error ?? `Gagal mengunggah poster kegiatan (HTTP ${upRes.status}).`);
          return;
        }
        finalPoster = upData.url;
      }

      const payload = {
        judul: judul.trim(),
        kategori,
        tanggal: tanggal.trim(),
        posterUrl: finalPoster,
        deskripsi: deskripsi.trim(),
      };

      const url =
        mode === "edit" && initialPost
          ? `/api/informasi/${initialPost.id}`
          : "/api/informasi";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan informasi.");
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => {
        router.push(backHref);
        router.refresh();
      }, 700);
    } finally {
      setSaving(false);
    }
  }

  const activePreviewImg = previewUrl ?? posterUrl;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FAF9F6] px-4 pb-24 pt-6 sm:px-6 sm:pb-12 lg:px-10">
      <div className="mx-auto w-full max-w-6xl min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#121212]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Daftar</span>
          </Link>

          <span
            className={`rounded-lg border-2 border-[#121212] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white shadow-[2px_2px_0px_#121212] ${accentBg}`}
          >
            PANEL {role} &middot; {mode === "edit" ? "EDIT INFORMASI" : "TAMBAH INFORMASI"}
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            {mode === "edit"
              ? `Edit Informasi & Event ${role}`
              : `Publikasikan Informasi Baru ${role}`}
          </h1>
          <p className="mt-1 text-sm text-[#121212]/75">
            Informasi yang disimpan akan langsung tampil di halaman publik /informasi dengan label {role}.
          </p>
        </div>

        <div className="mt-6 grid w-full max-w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <form onSubmit={handleSubmit} className="brutal-box min-w-0 w-full max-w-full overflow-hidden rounded-2xl p-5 sm:p-8 lg:col-span-7">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="info-page-judul"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Judul Informasi / Event
                </label>
                <input
                  id="info-page-judul"
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Pekan Olahraga & Seni SMKN 1 Ciomas 2026"
                  className="mt-1.5 box-border block min-h-[46px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm text-[#121212]"
                />
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="info-page-kat"
                    className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                  >
                    Kategori
                  </label>
                  <select
                    id="info-page-kat"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="mt-1.5 box-border block min-h-[46px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
                  >
                    {INFORMASI_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="info-page-tgl"
                    className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                  >
                    Tanggal Pelaksanaan
                  </label>
                  <input
                    id="info-page-tgl"
                    type="date"
                    required
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="mt-1.5 box-border block min-h-[46px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
                  />
                </div>
              </div>

              <div>
                <span className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
                  Upload Poster / Foto Kegiatan (Direct Upload tanpa URL)
                </span>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={onDrop}
                  className={`mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#121212] p-4 text-center transition-colors ${
                    dragActive ? accentSoft : "bg-[#FAF9F6] hover:bg-white"
                  }`}
                >
                  <Upload className="h-6 w-6 text-[#121212]" aria-hidden="true" />
                  <span className="mt-2 text-xs font-bold text-[#121212]">
                    Seret poster kegiatan ke sini atau klik untuk memilih file
                  </span>
                  <span className="mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
                    JPG / PNG / WEBP &middot; Maksimal 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onFileInputChange}
                    className="sr-only"
                  />
                </label>
                {selectedFile && (
                  <p className={`mt-1.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold ${accentText}`}>
                    File dipilih: {selectedFile.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-page-desc"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Deskripsi Lengkap
                </label>
                <textarea
                  id="info-page-desc"
                  rows={6}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Tuliskan rincian agenda, waktu, lokasi, ketentuan, dan informasi penting lainnya..."
                  className="mt-1.5 w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#121212]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-3.5 text-xs font-bold text-[#991B1B]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {savedSuccess && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5 text-xs font-bold text-[#121212]"
              >
                <Check className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>Informasi berhasil dipublikasikan. Mengalihkan ke daftar...</span>
              </div>
            )}

            <div className="mt-6 flex w-full flex-col-reverse gap-3 border-t-2 border-[#121212]/15 pt-5 sm:flex-row sm:justify-end">
              <Link
                href={backHref}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-5 text-sm font-bold text-[#121212] sm:w-auto"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={saving}
                className={`brutal-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-xl px-6 text-sm font-bold text-white disabled:opacity-60 sm:w-auto ${accentBg}`}
              >
                {saving
                  ? "Menyimpan..."
                  : mode === "edit"
                  ? "Simpan Perubahan"
                  : "Publikasikan Informasi"}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-5">
            <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
              Live Preview Kartu Publik (/informasi)
            </p>
            <article className="brutal-box overflow-hidden rounded-2xl">
              <PortraitFrame
                src={activePreviewImg}
                alt={`Pratinjau poster ${judul || "Informasi"}`}
                slotCode={`${role} · ${kategori.toUpperCase()}`}
                placeholderLabel={judul.trim() || "Poster / Foto Kegiatan"}
                accentBg={accentSoft}
                accentText={accentText}
                aspectClass="aspect-[16/10]"
              />
              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-md border-2 border-[#121212] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-white ${accentBg}`}
                  >
                    {role}
                  </span>
                  <span className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/75">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {tanggal || "YYYY-MM-DD"}
                  </span>
                </div>
                <p className={`mt-3 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold ${accentText}`}>
                  {kategori}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
                  {judul.trim() || "Judul Informasi / Event"}
                </h2>
                <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-[#121212]/80">
                  {deskripsi.trim() || "Ringkasan deskripsi kegiatan akan muncul di sini..."}
                </p>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
}
