"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { ArrowLeft, AlertCircle, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { SITE_INFO, type OrgRole } from "@/lib/data";

export function LoginForm({ initialRole }: { initialRole?: OrgRole }) {
  const router = useRouter();
  const [role, setRole] = useState<OrgRole>(initialRole ?? "OSIS");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB] text-[#991B1B]" : "bg-[#E6EEFF] text-[#1E3A8A]";

  const accessItems = isOsis
    ? [
        "Kelola Kotak Aspirasi khusus tujuan OSIS",
        "Atur Struktur BPH, Pembina & 6 Departemen OSIS",
        "Publikasikan Visi & Misi resmi OSIS 2026/2027",
      ]
    : [
        "Kelola Kotak Aspirasi khusus tujuan MPK",
        "Atur Struktur BPH & Komisi 1, 2, 3 MPK",
        "Publikasikan Visi & Misi serta agenda pengawasan MPK",
      ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Masukkan email dan kata sandi pengurus terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        role,
        redirect: false,
      });

      if (!result || result.error) {
        setError(
          `Kredensial tidak cocok untuk peran ${role}. Pastikan email, kata sandi, dan tab peran sudah benar.`
        );
        return;
      }

      router.push(role === "OSIS" ? "/dashboard/osis" : "/dashboard/mpk");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke layanan autentikasi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#FAF9F6] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/"
          className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFFFFF] px-4 text-sm font-bold text-[#121212]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <main className="mx-auto my-5 w-full max-w-5xl sm:my-8">
        <div className="brutal-box grid grid-cols-1 overflow-hidden rounded-2xl sm:rounded-3xl lg:grid-cols-12">
          <section
            className={`relative flex flex-col justify-between overflow-hidden border-b-2 border-[#121212] p-5 text-white transition-colors duration-300 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-10 ${accentBg}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-lg border-2 border-[#121212] bg-white px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#121212] shadow-[2px_2px_0px_#121212] sm:px-3 sm:text-xs">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AKSES TERISOLASI &middot; {role}</span>
              </div>

              <div className="mt-4 flex items-center gap-3.5 sm:mt-7 sm:gap-4">
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#121212] bg-white p-1.5 shadow-[3px_3px_0px_#121212] sm:h-20 sm:w-20 sm:rounded-2xl sm:p-2 sm:shadow-[4px_4px_0px_#121212]"
                >
                  <img
                    src={SITE_INFO.logoAsset}
                    alt="Logo Kabinet Aetheria"
                    className="h-full w-full object-contain"
                  />
                </motion.div>
                <div>
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-white/85 sm:text-xs">
                    {SITE_INFO.cabinetName}
                  </p>
                  <h1 className="font-[family-name:var(--font-syne)] text-xl font-extrabold leading-tight sm:text-3xl">
                    PORTAL INTERNAL OSKA 26/27
                  </h1>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 hidden rounded-2xl border-2 border-[#121212] bg-[#121212]/25 p-5 backdrop-blur-xs sm:block lg:mt-8">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-white/90">
                Hak Akses Panel {role}
              </p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-white/95">
                {accessItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="flex flex-col justify-center bg-[#FFFFFF] p-5 sm:p-8 lg:col-span-7 lg:p-10">
            <div>
              <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
                Masuk Pengurus
              </h2>
              <p className="mt-1 text-sm text-[#121212]/75">
                Pilih peran organisasi Anda lalu masukkan kredensial resmi pengurus.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Pilih peran organisasi"
              className="mt-6 grid grid-cols-2 gap-1.5 rounded-full border-2 border-[#121212] bg-[#FAF9F6] p-1.5"
            >
              {(["OSIS", "MPK"] as const).map((tab) => {
                const active = role === tab;
                const activeFill = tab === "OSIS" ? "bg-[#D92638]" : "bg-[#1D4ED8]";
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setRole(tab);
                      setError(null);
                    }}
                    className={`relative min-h-[44px] rounded-full text-sm font-bold transition-colors ${
                      active ? "text-white" : "text-[#121212] hover:bg-white/70"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="loginRolePill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className={`absolute inset-0 rounded-full border-2 border-[#121212] shadow-[2px_2px_0px_#121212] ${activeFill}`}
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>

            <div
              className={`mt-4 rounded-xl border-2 border-[#121212] px-4 py-2.5 text-xs font-semibold ${accentSoft}`}
            >
              Isolasi peran aktif: login {role} hanya membuka akses ke{" "}
              <code className="font-[family-name:var(--font-jetbrains-mono)]">
                /dashboard/{role.toLowerCase()}
              </code>
              . Pendaftaran publik dinonaktifkan.
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase tracking-wider text-[#121212]"
                >
                  Email Pengurus {role}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isOsis ? "osisaetheria@sch.id" : "mpkaetheria@sch.id"}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm text-[#121212] placeholder:text-[#121212]/50"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block font-[family-name:var(--font-space-grotesk)] text-xs font-bold uppercase tracking-wider text-[#121212]"
                >
                  Kata Sandi
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="min-h-[48px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] py-2.5 pl-4 pr-12 text-sm text-[#121212] placeholder:text-[#121212]/50"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#121212]/80 hover:bg-[#121212]/10"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-3.5 text-xs font-semibold text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`brutal-btn mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${accentBg}`}
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? "Memverifikasi..." : `Masuk Dashboard ${role}`}</span>
              </button>
            </form>
          </section>
        </div>
      </main>

      <p className="mx-auto w-full max-w-5xl text-center font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#121212]/70">
        Akses terbatas hanya untuk BPH &amp; Pengurus {SITE_INFO.shortName}
      </p>
    </div>
  );
}
