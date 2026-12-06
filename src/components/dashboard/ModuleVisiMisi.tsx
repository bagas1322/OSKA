"use client";

import { useState, useEffect, FormEvent } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Check, AlertCircle } from "lucide-react";
import { SITE_INFO, type OrgRole, type VisionMissionRecord } from "@/lib/data";

interface ModuleVisiMisiProps {
  role: OrgRole;
  initialData: VisionMissionRecord;
  onSaved: (next: VisionMissionRecord) => void;
}

export function ModuleVisiMisi({ role, initialData, onSaved }: ModuleVisiMisiProps) {
  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB]" : "bg-[#E6EEFF]";
  const accentText = isOsis ? "text-[#991B1B]" : "text-[#1E3A8A]";

  const [visi, setVisi] = useState(initialData.visi);
  const [misiList, setMisiList] = useState<string[]>(initialData.misi);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setVisi(initialData.visi);
    setMisiList(initialData.misi);
  }, [initialData]);

  function addMisi() {
    setMisiList((prev) => [...prev, ""]);
  }

  function updateMisi(index: number, value: string) {
    setMisiList((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function removeMisi(index: number) {
    if (misiList.length <= 1) return;
    setMisiList((prev) => prev.filter((_, i) => i !== index));
  }

  function moveMisi(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= misiList.length) return;
    setMisiList((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSavedNotice(false);

    const cleanedMisi = misiList.map((m) => m.trim()).filter(Boolean);
    if (visi.trim().length < 10) {
      setError("Teks Visi minimal 10 karakter.");
      return;
    }
    if (cleanedMisi.length === 0) {
      setError("Minimal 1 poin Misi wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/org/visi-misi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visi: visi.trim(), misi: cleanedMisi }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan Visi & Misi.");
        return;
      }
      onSaved(data.visionMission);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
          Modul 04 / Publikasi Visi &amp; Misi Terisolasi
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
          Editor Visi &amp; Misi {role}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handleSave} className="brutal-box rounded-2xl p-6 lg:col-span-6">
          <div>
            <label
              htmlFor="editor-visi"
              className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase tracking-wider text-[#121212]"
            >
              Visi {role} {SITE_INFO.period}
            </label>
            <textarea
              id="editor-visi"
              rows={4}
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-3.5 text-sm leading-relaxed text-[#121212]"
            />
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase tracking-wider text-[#121212]">
                Daftar Poin Misi ({misiList.length})
              </span>
              <button
                type="button"
                onClick={addMisi}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Misi</span>
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              {misiList.map((item, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-[#121212] bg-[#FAF9F6] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold">
                    {index + 1}
                  </span>
                  <textarea
                    rows={2}
                    aria-label={`Poin misi ${index + 1}`}
                    value={item}
                    onChange={(e) => updateMisi(index, e.target.value)}
                    placeholder={`Tuliskan poin misi ke-${index + 1}...`}
                    className="w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-2.5 text-sm text-[#121212]"
                  />
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-label={`Naikkan urutan misi ${index + 1}`}
                      disabled={index === 0}
                      onClick={() => moveMisi(index, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#121212] bg-white disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Turunkan urutan misi ${index + 1}`}
                      disabled={index === misiList.length - 1}
                      onClick={() => moveMisi(index, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#121212] bg-white disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus misi ${index + 1}`}
                      disabled={misiList.length <= 1}
                      onClick={() => removeMisi(index)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FFE8EB] text-[#991B1B] disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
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
              <span>Visi &amp; Misi {role} berhasil dipublikasikan ke halaman struktur publik.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className={`brutal-btn mt-6 min-h-[48px] w-full rounded-xl px-5 text-sm font-bold text-white disabled:opacity-60 ${accentBg}`}
          >
            {saving ? "Mempublikasikan..." : `Publikasikan Visi & Misi ${role}`}
          </button>
        </form>

        <div className="lg:col-span-6">
          <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
            Live Preview Halaman Publik (/struktur-{role.toLowerCase()})
          </p>
          <section
            className={`rounded-2xl border-2 border-[#121212] p-6 text-white shadow-[4px_4px_0px_#121212] sm:p-8 ${accentBg}`}
          >
            <span
              className={`inline-block rounded-lg border-2 border-[#121212] bg-white px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold ${accentText}`}
            >
              {isOsis ? "EKSEKUTIF SISWA" : "LEGISLATIF SISWA"} &middot; {SITE_INFO.period}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-syne)] text-2xl font-extrabold sm:text-3xl">
              Struktur {role} SMKN 1 Ciomas
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/95 sm:text-base">
              {visi.trim() || "Tulis teks visi pada panel editor di samping..."}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 border-t-2 border-white/30 pt-5">
              {misiList.filter((m) => m.trim()).map((misi, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border-2 border-[#121212] p-4 text-[#121212] ${accentSoft}`}
                >
                  <span
                    className={`font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold ${accentText}`}
                  >
                    MISI {role} 0{idx + 1}
                  </span>
                  <p className="mt-1 text-sm font-medium leading-relaxed">{misi}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
