"use client";

import { useState, FormEvent } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { ASPIRASI_CATEGORIES, type OrgRole } from "@/lib/data";

interface SubmittedReceipt {
  id: string;
  tujuan: OrgRole;
  kategori: string;
  namaPengirim: string | null;
  createdAt: string;
}

export function AspirasiForm({ initialTujuan }: { initialTujuan?: OrgRole }) {
  const [tujuan, setTujuan] = useState<OrgRole>(initialTujuan ?? "OSIS");
  const [kategori, setKategori] = useState<string>(ASPIRASI_CATEGORIES[0]);
  const [namaPengirim, setNamaPengirim] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (deskripsi.trim().length < 10) {
      setErrorMessage("Deskripsi aspirasi minimal 10 karakter agar pengurus dapat menindaklanjuti.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/aspirasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tujuan,
          kategori,
          namaPengirim: namaPengirim.trim() || undefined,
          deskripsi: deskripsi.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error ?? "Gagal mengirim aspirasi. Silakan coba lagi.");
        return;
      }

      setReceipt({
        id: data.record.id,
        tujuan: data.record.tujuan,
        kategori: data.record.kategori,
        namaPengirim: data.record.namaPengirim,
        createdAt: data.record.createdAt,
      });
      setNamaPengirim("");
      setDeskripsi("");
    } catch {
      setErrorMessage("Terjadi gangguan jaringan saat mengirim aspirasi. Coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div
        role="status"
        className="brutal-box rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#121212]" aria-hidden="true" />
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212]">
              Aspirasi Berhasil Tercatat
            </h2>
            <p className="mt-1 text-sm text-[#121212]/80">
              Terima kasih telah berpartisipasi membangun lingkungan SMKN 1 Ciomas. Laporan Anda
              telah masuk ke dashboard pengurus {receipt.tujuan}.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/70">
              NOMOR TIKET
            </dt>
            <dd className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] font-bold text-[#121212]">
              {receipt.id}
            </dd>
          </div>
          <div>
            <dt className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/70">
              TUJUAN
            </dt>
            <dd className="mt-0.5 font-bold text-[#121212]">{receipt.tujuan}</dd>
          </div>
          <div>
            <dt className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/70">
              KATEGORI
            </dt>
            <dd className="mt-0.5 font-semibold text-[#121212]">{receipt.kategori}</dd>
          </div>
          <div>
            <dt className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/70">
              PENGIRIM
            </dt>
            <dd className="mt-0.5 font-semibold text-[#121212]">
              {receipt.namaPengirim ?? "Anonim (Transparan)"}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => setReceipt(null)}
          className="brutal-btn mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#121212] px-5 text-sm font-bold text-white"
        >
          Kirim Aspirasi Lainnya
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="brutal-box rounded-2xl p-6 sm:p-8">
      <fieldset>
        <legend className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]">
          1. Pilih Tujuan Aspirasi <span className="text-[#D92638]">*</span>
        </legend>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label
            className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border-2 border-[#121212] p-4 transition-colors ${
              tujuan === "OSIS"
                ? "bg-[#D92638] text-white shadow-[3px_3px_0px_#121212]"
                : "bg-[#FAF9F6] text-[#121212] hover:bg-[#FFE8EB]"
            }`}
          >
            <input
              type="radio"
              name="tujuan"
              value="OSIS"
              checked={tujuan === "OSIS"}
              onChange={() => setTujuan("OSIS")}
              className="mt-1 h-4 w-4 accent-[#121212]"
            />
            <div>
              <span className="block font-[family-name:var(--font-space-grotesk)] text-base font-bold">
                OSIS (Eksekutif)
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  tujuan === "OSIS" ? "text-white/90" : "text-[#121212]/75"
                }`}
              >
                Usulan event, program kerja, ekstrakurikuler, dan kegiatan siswa.
              </span>
            </div>
          </label>

          <label
            className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border-2 border-[#121212] p-4 transition-colors ${
              tujuan === "MPK"
                ? "bg-[#1D4ED8] text-white shadow-[3px_3px_0px_#121212]"
                : "bg-[#FAF9F6] text-[#121212] hover:bg-[#E6EEFF]"
            }`}
          >
            <input
              type="radio"
              name="tujuan"
              value="MPK"
              checked={tujuan === "MPK"}
              onChange={() => setTujuan("MPK")}
              className="mt-1 h-4 w-4 accent-[#121212]"
            />
            <div>
              <span className="block font-[family-name:var(--font-space-grotesk)] text-base font-bold">
                MPK (Legislatif)
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  tujuan === "MPK" ? "text-white/90" : "text-[#121212]/75"
                }`}
              >
                Evaluasi kinerja OSKA, fasilitas sekolah, dan peraturan organisasi.
              </span>
            </div>
          </label>
        </div>
      </fieldset>

      <div className="mt-6">
        <label
          htmlFor="kategori-aspirasi"
          className="block font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]"
        >
          2. Kategori Aspirasi <span className="text-[#D92638]">*</span>
        </label>
        <select
          id="kategori-aspirasi"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          required
          className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#121212]"
        >
          {ASPIRASI_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        <label
          htmlFor="nama-pengirim"
          className="block font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]"
        >
          3. Nama Pengirim (Opsional)
        </label>
        <input
          id="nama-pengirim"
          type="text"
          value={namaPengirim}
          onChange={(e) => setNamaPengirim(e.target.value)}
          maxLength={120}
          placeholder="Nama Lengkap / Kelas (Opsional - Transparan / Anonim diperbolehkan)"
          className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#121212] placeholder:text-[#121212]/55"
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="deskripsi-aspirasi"
            className="block font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]"
          >
            4. Deskripsi Masalah / Evaluasi untuk OSKA 26/27 <span className="text-[#D92638]">*</span>
          </label>
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#121212]/70">
            {deskripsi.length}/2000
          </span>
        </div>
        <textarea
          id="deskripsi-aspirasi"
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          required
          rows={6}
          maxLength={2000}
          placeholder="Tuliskan aspirasi, saran, atau evaluasi secara jelas dan konstruktif..."
          className="mt-2 w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#121212] placeholder:text-[#121212]/55"
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-4 text-sm font-semibold text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#121212]/75">
          Aspirasi Anda akan diteruskan langsung ke dashboard internal pengurus {tujuan}.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className={`brutal-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
            tujuan === "OSIS" ? "bg-[#D92638]" : "bg-[#1D4ED8]"
          }`}
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Mengirim Aspirasi..." : `Kirim ke ${tujuan}`}</span>
        </button>
      </div>
    </form>
  );
}
