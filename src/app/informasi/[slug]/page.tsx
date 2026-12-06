import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { getInformationPostById, listInformationPosts } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getInformationPostById(slug);
  if (!post) {
    return { title: "Informasi Tidak Ditemukan | OSKA SMKN 1 Ciomas" };
  }
  return {
    title: `${post.judul} | Pusat Informasi OSKA SMKN 1 Ciomas`,
    description: post.deskripsi.slice(0, 160),
  };
}

export default async function DetailInformasiPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, { items: allPosts }] = await Promise.all([
    getInformationPostById(slug),
    listInformationPosts(),
  ]);

  if (!post) notFound();

  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 3);
  const isOsis = post.org === "OSIS";
  const badgeBg = isOsis ? "bg-[#C81E32]" : "bg-[#1B49B8]";
  const softBg = isOsis ? "bg-[#FDECEC]" : "bg-[#EBF1FF]";
  const accentText = isOsis ? "text-[#8F1422]" : "text-[#133485]";

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/informasi"
          className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#141413]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Informasi</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg border-2 border-[#141413] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white shadow-[2px_2px_0px_#141413] ${badgeBg}`}
          >
            {post.org}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#141413] bg-white px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#141413]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {post.tanggal}
          </span>
        </div>
      </div>

      <header className="mt-8 text-center">
        <span
          className={`inline-block rounded-lg border-2 border-[#141413] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold ${softBg} ${accentText}`}
        >
          {post.kategori}
        </span>
        <h1 className="mx-auto mt-4 max-w-4xl font-[family-name:var(--font-syne)] text-[clamp(1.85rem,5vw,3.5rem)] font-extrabold leading-tight text-[#141413]">
          {post.judul}
        </h1>
        <p className="mt-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#52514E]">
          Dipublikasikan oleh Pengurus {post.org} SMKN 1 Ciomas &middot; Jadwal: {post.tanggal}
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl border-2 border-[#141413] bg-white shadow-[6px_6px_0px_#141413]">
        <PortraitFrame
          src={post.posterUrl}
          alt={`Poster ${post.judul}`}
          slotCode={`${post.org} · ${post.kategori.toUpperCase()}`}
          placeholderLabel={post.judul}
          accentBg={softBg}
          accentText={accentText}
          aspectClass="aspect-[16/9]"
          imagePosition="center"
        />
      </div>

      <article className="mx-auto mt-10 max-w-3xl rounded-2xl border-2 border-[#141413] bg-white p-6 shadow-[4px_4px_0px_#141413] sm:p-9">
        <p className="whitespace-pre-wrap text-base leading-relaxed text-[#141413] sm:text-lg sm:leading-8">
          {post.deskripsi}
        </p>
      </article>

      {related.length > 0 && (
        <section className="mt-16 border-t-2 border-[#141413]/20 pt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413]">
              Informasi Lainnya
            </h2>
            <Link
              href="/informasi"
              className="text-xs font-bold text-[#141413] underline underline-offset-4"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {related.map((item) => {
              const itemIsOsis = item.org === "OSIS";
              return (
                <article
                  key={item.id}
                  className="brutal-box brutal-card-hover flex flex-col justify-between overflow-hidden rounded-2xl"
                >
                  <PortraitFrame
                    src={item.posterUrl}
                    alt={item.judul}
                    slotCode={item.org}
                    placeholderLabel={item.judul}
                    accentBg={itemIsOsis ? "bg-[#FDECEC]" : "bg-[#EBF1FF]"}
                    accentText={itemIsOsis ? "text-[#8F1422]" : "text-[#133485]"}
                    aspectClass="aspect-[16/10]"
                    imagePosition="center"
                  />
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#52514E]">
                        {item.tanggal}
                      </p>
                      <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-bold leading-snug text-[#141413]">
                        {item.judul}
                      </h3>
                    </div>
                    <Link
                      href={`/informasi/${item.id}`}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[#141413] underline-offset-4 hover:underline"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
