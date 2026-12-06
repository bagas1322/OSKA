"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Plus, Trash2, AlertCircle, Check } from "lucide-react";
import type { OrgRole, ProkerItem } from "@/lib/data";
import type { DivisionProfileRecord } from "@/lib/division-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { compressImageForUpload } from "@/lib/compress-image";

interface DivisionFormPageProps {
  role: OrgRole;
  division: DivisionProfileRecord;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function DivisionFormPage({ role, division }: DivisionFormPageProps) {
  const router = useRouter();
  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#C81E32]" : "bg-[#1B49B8]";
  const accentSoft = isOsis ? "bg-[#FDECEC]" : "bg-[#EBF1FF]";
  const accentText = isOsis ? "text-[#8F1422]" : "text-[#133485]";
  const backHref = `/dashboard/${role.toLowerCase()}?tab=struktur`;

  const [nama, setNama] = useState(division.nama);
  const [deskripsi, setDeskripsi] = useState(division.deskripsi);
  const [groupPhotoUrl, setGroupPhotoUrl] = useState(division.groupPhotoUrl);
  const [bannerPhotoUrl, setBannerPhotoUrl] = useState(division.bannerPhotoUrl);
  const [proker, setProker] = useState<ProkerItem[]>(division.proker);

  const [groupFile, setGroupFile] = useState<File | null>(null);
  const [groupPreview, setGroupPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    return () => {
      if (groupPreview) URL.revokeObjectURL(groupPreview);
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [groupPreview, bannerPreview]);

  function validateFile(file: File | null): boolean {
    if (!file) return false;
    if (!ACCEPTED_MIME.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, atau WEBP.");
      return false;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Ukuran gambar maksimal ${MAX_MB} MB.`);
      return false;
    }
    return true;
  }

  function pickGroupFile(file: File | null) {
    setError(null);
    if (!validateFile(file) || !file) return;
    if (groupPreview) URL.revokeObjectURL(groupPreview);
    setGroupFile(file);
    setGroupPreview(URL.createObjectURL(file));
  }

  function pickBannerFile(file: File | null) {
    setError(null);
    if (!validateFile(file) || !file) return;
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  }

  function addProker() {
    setProker((prev) => [
      ...prev,
      { namaProker: "", deskripsi: "", status: "Terjadwal" },
    ]);
  }

  function updateProker(idx: number, field: keyof ProkerItem, value: string) {
    setProker((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  }

  function removeProker(idx: number) {
    setProker((prev) => prev.filter((_, i) => i !== idx));
  }

  async function uploadSingleFile(file: File): Promise<string> {
    const compressed = await compressImageForUpload(file, 1440, 0.85);
    const fd = new FormData();
    fd.append("file", compressed);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error ?? `Gagal mengunggah foto (HTTP ${res.status}).`);
    return data.url;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSavedNotice(false);

    setSaving(true);
    try {
      let nextGroupUrl = groupPhotoUrl;
      let nextBannerUrl = bannerPhotoUrl;

      if (groupFile) {
        nextGroupUrl = await uploadSingleFile(groupFile);
      }
      if (bannerFile) {
        nextBannerUrl = await uploadSingleFile(bannerFile);
      }

      const cleanedProker = proker.filter(
        (p) => p.namaProker.trim().length >= 2 && p.deskripsi.trim().length >= 2
      );

      const res = await fetch(`/api/org/divisions/${division.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          deskripsi: deskripsi.trim(),
          groupPhotoUrl: nextGroupUrl,
          bannerPhotoUrl: nextBannerUrl,
          proker: cleanedProker,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan perubahan divisi.");
        return;
      }

      setSavedNotice(true);
      setTimeout(() => {
        router.push(backHref);
        router.refresh();
      }, 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  const activeGroupPreview = groupPreview ?? groupPhotoUrl;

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
            EDIT {isOsis ? `DEPARTEMEN ${division.kode}` : `KOMISI 0${division.nomor}`}
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            Foto Bersama, Deskripsi &amp; Proker ({division.kode})
          </h1>
          <p className="mt-1 text-sm text-[#121212]/75">
            Unggah foto bersama langsung dari perangkat dan atur daftar program kerja tanpa pop-up.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <form onSubmit={handleSubmit} className="brutal-box rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
                    Foto Bersama Kartu Grid (16:10)
                  </span>
                  <label
                    onDragOver={(e: DragEvent<HTMLLabelElement>) => e.preventDefault()}
                    onDrop={(e: DragEvent<HTMLLabelElement>) => {
                      e.preventDefault();
                      pickGroupFile(e.dataTransfer.files?.[0] ?? null);
                    }}
                    className="mt-2 flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#121212] bg-[#FAF9F6] p-3 text-center hover:bg-white"
                  >
                    <Upload className="h-5 w-5 text-[#121212]" aria-hidden="true" />
                    <span className="mt-1.5 text-xs font-bold text-[#121212]">
                      Pilih / Seret Foto Bersama
                    </span>
                    <span className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
                      JPG / PNG / WEBP (Maks 5 MB)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        pickGroupFile(e.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>
                  {groupFile && (
                    <p className={`mt-1 truncate font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${accentText}`}>
                      {groupFile.name}
                    </p>
                  )}
                </div>

                <div>
                  <span className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
                    Banner Halaman Detail (21:9, Opsional)
                  </span>
                  <label
                    onDragOver={(e: DragEvent<HTMLLabelElement>) => e.preventDefault()}
                    onDrop={(e: DragEvent<HTMLLabelElement>) => {
                      e.preventDefault();
                      pickBannerFile(e.dataTransfer.files?.[0] ?? null);
                    }}
                    className="mt-2 flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#121212] bg-[#FAF9F6] p-3 text-center hover:bg-white"
                  >
                    <Upload className="h-5 w-5 text-[#121212]" aria-hidden="true" />
                    <span className="mt-1.5 text-xs font-bold text-[#121212]">
                      Pilih / Seret Banner Detail
                    </span>
                    <span className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
                      Jika kosong memakai Foto Bersama
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        pickBannerFile(e.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>
                  {bannerFile && (
                    <p className={`mt-1 truncate font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${accentText}`}>
                      {bannerFile.name}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="div-nama"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Nama {isOsis ? "Departemen" : "Komisi"}
                </label>
                <input
                  id="div-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm font-semibold text-[#121212]"
                />
              </div>

              <div>
                <label
                  htmlFor="div-deskripsi"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Deskripsi Tugas Pokok &amp; Fungsi
                </label>
                <textarea
                  id="div-deskripsi"
                  rows={4}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5 text-sm leading-relaxed text-[#121212]"
                />
              </div>

              <div className="border-t-2 border-[#121212]/15 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
                    Daftar Program Kerja ({proker.length})
                  </span>
                  <button
                    type="button"
                    onClick={addProker}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tambah Proker</span>
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-3">
                  {proker.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold ${accentText}`}>
                          PROKER 0{idx + 1}
                        </span>
                        <button
                          type="button"
                          aria-label={`Hapus proker ${idx + 1}`}
                          onClick={() => removeProker(idx)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FDECEC] text-[#8F1422]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={item.namaProker}
                          onChange={(e) => updateProker(idx, "namaProker", e.target.value)}
                          placeholder="Nama Program Kerja"
                          className="min-h-[40px] rounded-lg border-2 border-[#121212] bg-white px-3 text-xs font-bold text-[#121212] sm:col-span-2"
                        />
                        <select
                          value={item.status}
                          onChange={(e) => updateProker(idx, "status", e.target.value)}
                          className="min-h-[40px] rounded-lg border-2 border-[#121212] bg-white px-2.5 text-xs font-bold text-[#121212]"
                        >
                          <option value="Terjadwal">Terjadwal</option>
                          <option value="Berjalan">Berjalan</option>
                          <option value="Terlaksana">Terlaksana</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={item.deskripsi}
                        onChange={(e) => updateProker(idx, "deskripsi", e.target.value)}
                        placeholder="Deskripsi singkat pelaksanaan & tujuan proker..."
                        className="mt-2 w-full rounded-lg border-2 border-[#121212] bg-white p-2.5 text-xs text-[#121212]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FDECEC] p-3.5 text-xs font-bold text-[#8F1422]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {savedNotice && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5 text-xs font-bold text-[#121212]"
              >
                <Check className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>Foto bersama &amp; profil divisi tersimpan ke Supabase. Mengalihkan...</span>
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
                {saving ? "Menyimpan..." : "Simpan Foto & Profil Divisi"}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-5">
            <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
              Live Preview Kartu Publik
            </p>
            <article className="brutal-box overflow-hidden rounded-2xl">
              <PortraitFrame
                src={activeGroupPreview}
                alt={`Pratinjau foto bersama ${nama}`}
                slotCode={isOsis ? `DEPARTEMEN 0${division.nomor} · ${division.kode}` : `KOMISI 0${division.nomor}`}
                placeholderLabel={`Foto Bersama ${division.kode}`}
                accentBg={accentSoft}
                accentText={accentText}
                aspectClass="aspect-[16/10]"
                imagePosition="center"
              />
              <div className="p-5">
                <span
                  className={`inline-block rounded-md border-2 border-[#121212] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-white ${accentBg}`}
                >
                  {isOsis ? `DEPARTEMEN 0${division.nomor} · ${division.kode}` : `KOMISI 0${division.nomor}`}
                </span>
                <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
                  {nama || division.nama}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#121212]/80">
                  {deskripsi || division.deskripsi}
                </p>
                <p className="mt-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]/70">
                  {proker.length} Program Kerja terdaftar
                </p>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
}
