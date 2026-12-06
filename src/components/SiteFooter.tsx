import Link from "next/link";
import { NAV_ROUTES, SITE_INFO } from "@/lib/data";

export function SiteFooter() {
  return (
    <footer className="relative z-20 border-t-2 border-[#2E2D2A] bg-[#141413] text-[#F7F5F0]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#2E2D2A] bg-[#F7F5F0] p-1.5">
                <img
                  src={SITE_INFO.logoAsset}
                  alt="Logo Kabinet Aetheria SMKN 1 Ciomas"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-[family-name:var(--font-syne)] text-xl font-extrabold tracking-tight text-[#F7F5F0]">
                  {SITE_INFO.shortName}
                </p>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#A8A6A0]">
                  {SITE_INFO.cabinetName} {SITE_INFO.period}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8A6A0]">
              {SITE_INFO.tagline} Portal informasi resmi pengurus OSIS dan MPK{" "}
              {SITE_INFO.school.name}.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#A8A6A0]/85">
              {SITE_INFO.school.address}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#F7F5F0]">
              Navigasi
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {NAV_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link
                    href={route.path}
                    className="inline-flex min-h-[38px] items-center text-sm font-medium text-[#A8A6A0] underline-offset-4 hover:text-[#F7F5F0] hover:underline"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#F7F5F0]">
              Akses Pengurus
            </h2>
            <p className="mt-4 text-sm text-[#A8A6A0]">
              Masuk ke ruang kelola aspirasi, struktur, dan informasi khusus pengurus OSIS dan MPK.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#F7F5F0] bg-[#F7F5F0] px-5 text-sm font-bold text-[#141413] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              Login Pengurus
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t-2 border-[#2E2D2A] pt-6 text-xs text-[#A8A6A0] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {SITE_INFO.period} {SITE_INFO.projectName}. Seluruh hak cipta dilindungi.
          </p>
          <p className="font-[family-name:var(--font-jetbrains-mono)]">
            OSIS (#C81E32) &middot; MPK (#1B49B8)
          </p>
        </div>
      </div>
    </footer>
  );
}
