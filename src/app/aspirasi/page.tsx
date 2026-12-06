import type { Metadata } from "next";
import { AspirasiForm } from "@/components/AspirasiForm";
import type { OrgRole } from "@/lib/data";

export const metadata: Metadata = {
  title: "Kanal Aspirasi Siswa | OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
  description:
    "Sampaikan aspirasi, kritik, saran, atau evaluasi program kerja secara transparan maupun anonim kepada OSIS dan MPK SMKN 1 Ciomas.",
};

export default async function AspirasiPage({
  searchParams,
}: {
  searchParams: Promise<{ tujuan?: string }>;
}) {
  const params = await searchParams;
  const initialTujuan: OrgRole = params.tujuan === "MPK" ? "MPK" : "OSIS";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
            Ruang Suara Siswa
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(2rem,4.5vw,3rem)] font-extrabold leading-tight text-[#121212]">
            Kanal Aspirasi OSKA 26/27
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#121212]/85 sm:text-base">
            Setiap siswa SMK Negeri 1 Ciomas berhak menyampaikan masukan terkait program kerja,
            fasilitas sekolah, maupun evaluasi kinerja OSIS dan MPK Kabinet Aetheria.
          </p>

          <div className="mt-6 rounded-2xl border-2 border-[#121212] bg-[#FFFFFF] p-5 shadow-[4px_4px_0px_#121212]">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]">
              Alur Penanganan
            </h2>
            <ol className="mt-3 flex flex-col gap-2.5 text-sm text-[#121212]/85">
              <li>
                <span className="font-[family-name:var(--font-jetbrains-mono)] font-bold">01.</span>{" "}
                Pilih tujuan aspirasi (OSIS atau MPK) dan kategori yang sesuai.
              </li>
              <li>
                <span className="font-[family-name:var(--font-jetbrains-mono)] font-bold">02.</span>{" "}
                Identitas pengirim bersifat opsional (transparan atau anonim diperbolehkan).
              </li>
              <li>
                <span className="font-[family-name:var(--font-jetbrains-mono)] font-bold">03.</span>{" "}
                Pengurus terkait meninjau dan menindaklanjuti melalui dashboard internal.
              </li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-8">
          <AspirasiForm initialTujuan={initialTujuan} />
        </div>
      </div>
    </div>
  );
}
