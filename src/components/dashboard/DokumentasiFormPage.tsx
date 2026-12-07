"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, AlertCircle, Check } from "lucide-react";
import { DOKUMENTASI_CATEGORIES } from "@/lib/data";
import type { DocumentationItemRecord } from "@/lib/dokumentasi-store";
import { compressImageForUpload } from "@/lib/compress-image";

interface DokumentasiFormPageProps {
  mode: "create" | "edit";
  initialItem?: DocumentationItemRecord;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function DokumentasiFormPage({ mode, initialItem }: DokumentasiFormPageProps) {
  const router = useRouter();
  const backHref = "/dashboard/osis?tab=dokumentasi";

  const [judul, setJudul] = useState(initialItem?.judul ?? "");
  const [kategori, setKategori] = useState(
    initialItem?.kategori ?? DOKUMENTASI_CATEGORIES[0]
  );
  const [tanggal, setTanggal] = useState(
    initialItem?.tanggal ?? new Date().toISOString().slice(0, 10)
  );
  const [keterangan, setKeterangan] = useState(initialItem?.keterangan ?? "");
  const [fotoUrl, setFotoUrl] = useState(initialItem?.fotoUrl ?? "");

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
      setError("Format gambar harus JPG, PNG, atau WEBP.");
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
    if (!judul.trim() || !tanggal.trim() || !keterangan.trim()) {
      setError("Judul kegiatan, tanggal, dan keterangan wajib diisi.");
      return;
    }
    if (mode === "create" && !selectedFile && !fotoUrl) {
      setError("Pilih atau seret foto dokumentasi kegiatan terlebih dahulu.");
      return;
    }

    setSaving(true);
    try {
      let finalPhotoUrl = fotoUrl;
      if (selectedFile) {
        const compressed = await compressImageForUpload(selectedFile, 1600, 0.85);
        const formData = new FormData();
        formData.append("file", compressed);
        formData.append("folder", "dokumentasi");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json().catch(() => ({}));
        if (!uploadRes.ok || !uploadData.url) {
          setError(uploadData.error ?? "Gagal mengunggah foto dokumentasi.");
          setSaving(false);
          return;
        }
        finalPhotoUrl = uploadData.url;
      }

      const endpoint =
        mode === "create"
          ? "/api/dokumentasi"
          : `/api/dokumentasi/${initialItem?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: judul.trim(),
          kategori,
          tanggal,
          fotoUrl: finalPhotoUrl,
          keterangan: keterangan.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan dokumentasi kegiatan.");
        setSaving(false);
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => {
        router.push(backHref);
        router.refresh();
      }, 650);
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan dokumentasi.");
    } finally {
      setSaving(false);
    }
  }

  const activePhoto = previewUrl || fotoUrl;

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 pb-24 pt-6 sm:px-6 sm:pb-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#141413] bg-white px-4 text-sm font-bold text-[#141413] shadow-[3px_3px_0px_#141413] hover:bg-[#FAF9F6]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Dokumentasi</span>
        </Link>
        <span className="rounded-lg border-2 border-[#141413] bg-[#D92638] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
          OSIS &middot; DOKUMENTASI
        </span>
      </div>

      <div className="mb-6">
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413] sm:text-3xl">
          {mode === "create" ? "Tambah Dokumentasi Kegiatan" : "Edit Dokumentasi Kegiatan"}
        </h1>
        <p className="mt-1 text-sm text-[#141413]/75">
          Foto yang disimpan akan tampil di galeri publik /dokumentasi dengan tata letak Masonry.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 rounded-2xl border-2 border-[#141413] bg-white p-5 shadow-[4px_4px_0px_#141413] sm:p-6 lg:col-span-7">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#991B1B] bg-[#FFE8EB] p-3.5 text-xs font-semibold text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {savedSuccess && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#166534] bg-[#DCFCE7] p-3.5 text-xs font-semibold text-[#166534]">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Dokumentasi berhasil disimpan. Mengalihkan kembali ke dashboard...</span>
            </div>
          )}

          <div>
            <label
              htmlFor="doc-judul"
              className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
            >
              Judul Kegiatan
            </label>
            <input
              id="doc-judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Classmeeting Wiranusa 2026"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white px-3.5 text-sm font-medium text-[#141413]"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="doc-kategori"
                className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
              >
                Kategori / Divisi
              </label>
              <select
                id="doc-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white px-3.5 text-sm font-semibold text-[#141413]"
              >
                {DOKUMENTASI_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="doc-tanggal"
                className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
              >
                Tanggal Kegiatan
              </label>
              <input
                id="doc-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="mt-1.5 box-border block min-h-[44px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#141413] bg-white px-3.5 text-sm font-medium text-[#141413]"
                required
              />
            </div>
          </div>

          <div>
            <span className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]">
              Upload Foto Dokumentasi (Direct Upload)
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
                  : "Seret foto kegiatan ke sini atau klik untuk memilih file"}
              </p>
              <p className="mt-1 text-[11px] text-[#141413]/65">
                JPG / PNG / WEBP &middot; Maksimal {MAX_MB} MB
              </p>
              <label className="brutal-btn mt-3 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-white px-4 text-xs font-bold text-[#141413]">
                <span>Pilih File Foto</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileInput}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="doc-keterangan"
              className="block font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#141413]"
            >
              Keterangan Singkat
            </label>
            <textarea
              id="doc-keterangan"
              rows={4}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Ceritakan momen, lokasi, dan peserta kegiatan..."
              className="mt-1.5 w-full rounded-xl border-2 border-[#141413] bg-white p-3.5 text-sm leading-relaxed text-[#141413]"
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Link
              href={backHref}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FAF9F6] px-5 text-sm font-bold text-[#141413] hover:bg-[#EFECE6]"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="brutal-btn inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#D92638] px-6 text-sm font-bold text-white disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : mode === "create"
                  ? "Simpan Dokumentasi"
                  : "Simpan Perubahan"}
            </button>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border-2 border-[#141413] bg-[#FAF9F6] p-5 shadow-[4px_4px_0px_#141413]">
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#991B1B]">
              Live Preview Masonry Card
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#141413] bg-white p-3 shadow-[3px_3px_0px_#141413]">
              <div className="overflow-hidden rounded-xl border-2 border-[#141413] bg-[#EFECE6]">
                {activePhoto ? (
                  <img
                    src={activePhoto}
                    alt={judul || "Preview Foto Dokumentasi"}
                    className="h-auto w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center p-6 text-center text-xs font-semibold text-[#141413]/55">
                    Preview foto kegiatan akan tampil di sini
                  </div>
                )}
              </div>
              <div className="mt-3 px-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded border border-[#141413] bg-[#FFE8EB] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#991B1B]">
                    {kategori}
                  </span>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-[#141413]/70">
                    {tanggal}
                  </span>
                </div>
                <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
                  {judul.trim() || "Judul Kegiatan"}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#141413]/75">
                  {keterangan.trim() || "Keterangan singkat kegiatan akan tampil di sini."}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
