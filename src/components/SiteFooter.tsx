import Link from "next/link";
import { NAV_ROUTES, SITE_INFO } from "@/lib/data";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t-2 border-[#121212] bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-4">
              <img
                src={SITE_INFO.logoAsset}
                alt="Logo Kabinet Aetheria SMKN 1 Ciomas"
                className="h-16 w-16 object-contain"
              />
              <div>
                <p className="font-[family-name:var(--font-syne)] text-xl font-extrabold tracking-tight text-[#121212]">
                  {SITE_INFO.shortName}
                </p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#121212]/75">
                  {SITE_INFO.cabinetName} {SITE_INFO.period}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#121212]/80">
              {SITE_INFO.tagline} Portal informasi resmi pengurus OSIS dan MPK{" "}
              {SITE_INFO.school.name}.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#121212]/75">
              {SITE_INFO.school.address}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]">
              Navigasi
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {NAV_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link
                    href={route.path}
                    className="inline-flex min-h-[36px] items-center text-sm font-medium text-[#121212]/85 underline-offset-4 hover:text-[#121212] hover:underline"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#121212]">
              Akses Pengurus
            </h2>
            <p className="mt-4 text-sm text-[#121212]/80">
              Masuk ke ruang kelola aspirasi khusus pengurus OSIS dan MPK Kabinet Aetheria.
            </p>
            <Link
              href="/login"
              className="brutal-btn mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#121212] px-5 text-sm font-bold text-white"
            >
              Login Pengurus
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t-2 border-[#121212] pt-6 text-xs text-[#121212]/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {SITE_INFO.period} {SITE_INFO.projectName}. Seluruh hak cipta dilindungi.
          </p>
          <p className="font-[family-name:var(--font-jetbrains-mono)]">
            OSIS (#D92638) &middot; MPK (#1D4ED8)
          </p>
        </div>
      </div>
    </footer>
  );
}
