"use client";

import { useState, useEffect, ChangeEvent, DragEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, AlertCircle, Check } from "lucide-react";
import {
  MPK_KOMISI_META,
  OSIS_DEPARTEMEN_META,
  type MemberGroup,
  type MemberRecord,
  type OrgRole,
} from "@/lib/data";
import { PortraitFrame } from "@/components/PortraitFrame";
import { compressImageForUpload } from "@/lib/compress-image";

interface StrukturFormPageProps {
  role: OrgRole;
  mode: "create" | "edit";
  initialMember?: MemberRecord;
}

const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function StrukturFormPage({ role, mode, initialMember }: StrukturFormPageProps) {
  const router = useRouter();
  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB]" : "bg-[#E6EEFF]";
  const accentText = isOsis ? "text-[#991B1B]" : "text-[#1E3A8A]";
  const defaultBackHref = `/dashboard/${role.toLowerCase()}?tab=struktur`;
  const [backHref, setBackHref] = useState(defaultBackHref);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(`aetheria_struktur_${role}`);
      if (raw) {
        const saved = JSON.parse(raw) as { unit?: string; page?: number };
        const params = new URLSearchParams({ tab: "struktur" });
        if (saved.unit) params.set("unit", saved.unit);
        if (saved.page && saved.page >= 1) params.set("page", String(saved.page));
        setBackHref(`/dashboard/${role.toLowerCase()}?${params.toString()}`);
      }
    } catch {
      // Fallback to defaultBackHref.
    }
  }, [role]);

  const [group, setGroup] = useState<MemberGroup>(initialMember?.group ?? "BPH");
  const [unitCode, setUnitCode] = useState<string>(initialMember?.unitCode ?? "BPH");
  const [isLeader, setIsLeader] = useState<boolean>(initialMember?.isLeader ?? false);
  const [roleTitle, setRoleTitle] = useState<string>(initialMember?.roleTitle ?? "");
  const [fullName, setFullName] = useState<string>(initialMember?.fullName ?? "");
  const [sortOrder, setSortOrder] = useState<number>(initialMember?.sortOrder ?? 1);
  const [photoUrl, setPhotoUrl] = useState<string>(initialMember?.photoUrl ?? "");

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
      setError(`Ukuran gambar maksimal ${MAX_MB} MB.`);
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

  function resolveUnitName(g: MemberGroup, code: string): string | null {
    if (g === "BPH") return isOsis ? "Badan Pengurus Harian" : "Badan Pengurus Harian MPK";
    if (g === "DEPARTEMEN") {
      return OSIS_DEPARTEMEN_META.find((d) => d.kode === code)?.nama ?? code;
    }
    if (g === "KOMISI") {
      return MPK_KOMISI_META.find((k) => k.kode === code)?.fokus ?? code;
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (fullName.trim().length < 2 || roleTitle.trim().length < 2) {
      setError("Nama lengkap dan jabatan wajib diisi minimal 2 karakter.");
      return;
    }

    setSaving(true);
    try {
      let finalPhotoUrl = photoUrl;
      if (selectedFile) {
        const compressed = await compressImageForUpload(selectedFile, 1200, 0.85);
        const fd = new FormData();
        fd.append("file", compressed);
        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok || !upData.url) {
          setError(
            upData.error ??
              `Gagal mengunggah foto pengurus (HTTP ${upRes.status}). Coba pilih foto lain.`
          );
          return;
        }
        finalPhotoUrl = upData.url;
      }

      const normalizedUnitCode = group === "BPH" ? "BPH" : unitCode;
      const payload = {
        group,
        unitCode: normalizedUnitCode,
        unitName: resolveUnitName(group, normalizedUnitCode),
        isLeader,
        roleTitle: roleTitle.trim(),
        fullName: fullName.trim(),
        photoUrl: finalPhotoUrl,
        sortOrder,
      };

      const url =
        mode === "edit" && initialMember
          ? `/api/org/members/${initialMember.id}`
          : "/api/org/members";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan data pengurus.");
        return;
      }

      setPhotoUrl(finalPhotoUrl);
      setSavedSuccess(true);
      setTimeout(() => {
        router.push(backHref);
        router.refresh();
      }, 700);
    } catch {
      setError("Koneksi terganggu saat mengunggah foto atau menyimpan data. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const activePreviewImg = previewUrl ?? photoUrl;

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
            PANEL {role} &middot; {mode === "edit" ? "EDIT PENGURUS" : "TAMBAH PENGURUS"}
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            {mode === "edit"
              ? `Edit Data Pengurus ${role}`
              : `Tambah Pengurus Baru ${role}`}
          </h1>
          <p className="mt-1 text-sm text-[#121212]/75">
            Isi biodata struktur di sebelah kiri dan tinjau kartu pratinjau langsung di sebelah kanan.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <form onSubmit={handleSubmit} className="brutal-box rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-4">
              <div>
                <span className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]">
                  Upload Foto Potret Resmi (Rasio 3:4, tanpa URL)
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
                    Seret file foto ke sini atau klik untuk memilih dari perangkat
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="struktur-group"
                    className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                  >
                    Kelompok Struktur
                  </label>
                  <select
                    id="struktur-group"
                    value={group}
                    onChange={(e) => {
                      const next = e.target.value as MemberGroup;
                      setGroup(next);
                      if (next === "DEPARTEMEN") setUnitCode("KBP");
                      else if (next === "KOMISI") setUnitCode("KOMISI_1");
                      else setUnitCode("BPH");
                    }}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
                  >
                    {isOsis ? (
                      <>
                        <option value="BPH">BPH OSIS Sejajar</option>
                        <option value="DEPARTEMEN">Departemen OSIS (1-6)</option>
                      </>
                    ) : (
                      <>
                        <option value="BPH">BPH MPK Sejajar</option>
                        <option value="KOMISI">Komisi MPK (1-3)</option>
                      </>
                    )}
                  </select>
                </div>

                {group === "DEPARTEMEN" && isOsis && (
                  <div>
                    <label
                      htmlFor="struktur-dept"
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                    >
                      Pilih Departemen
                    </label>
                    <select
                      id="struktur-dept"
                      value={unitCode}
                      onChange={(e) => setUnitCode(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
                    >
                      {OSIS_DEPARTEMEN_META.map((d) => (
                        <option key={d.kode} value={d.kode}>
                          {d.kode} - {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {group === "KOMISI" && !isOsis && (
                  <div>
                    <label
                      htmlFor="struktur-komisi"
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                    >
                      Pilih Komisi
                    </label>
                    <select
                      id="struktur-komisi"
                      value={unitCode}
                      onChange={(e) => setUnitCode(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3.5 text-sm font-semibold text-[#121212]"
                    >
                      {MPK_KOMISI_META.map((k) => (
                        <option key={k.kode} value={k.kode}>
                          {k.nama} - {k.fokus}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="struktur-name"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Nama Lengkap Pengurus
                </label>
                <input
                  id="struktur-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masukkan nama lengkap pengurus"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm text-[#121212]"
                />
              </div>

              <div>
                <label
                  htmlFor="struktur-role"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                >
                  Jabatan Resmi
                </label>
                <input
                  id="struktur-role"
                  type="text"
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="Contoh: Ketua Departemen KSIT / Sekretaris 1"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm text-[#121212]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="struktur-order"
                    className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase text-[#121212]"
                  >
                    Nomor Urut Tampilan
                  </label>
                  <input
                    id="struktur-order"
                    type="number"
                    min={1}
                    max={999}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm font-bold text-[#121212]"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 py-3 text-sm font-bold text-[#121212]">
                  <input
                    type="checkbox"
                    checked={isLeader}
                    onChange={(e) => setIsLeader(e.target.checked)}
                    className="h-4 w-4 accent-[#121212]"
                  />
                  <span>Tandai sebagai Ketua Unit</span>
                </label>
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
                <span>Data pengurus berhasil disimpan. Mengalihkan ke daftar...</span>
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
                  : "Simpan Pengurus Baru"}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-5">
            <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
              Live Preview Kartu Pengurus
            </p>
            <div className="brutal-box mx-auto max-w-sm overflow-hidden rounded-2xl">
              <PortraitFrame
                src={activePreviewImg}
                alt={`Pratinjau ${fullName || "Pengurus"}`}
                slotCode={group === "BPH" ? "BPH" : unitCode || group}
                placeholderLabel={fullName.trim() || "Nama Lengkap Pengurus"}
                accentBg={accentSoft}
                accentText={accentText}
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border-2 border-[#121212] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${
                      isLeader ? `${accentBg} text-white` : `${accentSoft} ${accentText}`
                    }`}
                  >
                    {isLeader ? "KETUA / PIMPINAN" : group}
                  </span>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]/65">
                    URUTAN #{sortOrder}
                  </span>
                </div>
                <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
                  {fullName.trim() || "Nama Lengkap Pengurus"}
                </h2>
                <p className="mt-1 text-sm text-[#121212]/75">
                  {roleTitle.trim() || "Jabatan Pengurus"}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
