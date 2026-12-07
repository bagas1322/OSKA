"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ROUTES, SITE_INFO } from "@/lib/data";

export function FloatingNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setPendingPath(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activePath = pendingPath ?? pathname;

  const isRouteActive = (path: string) => {
    if (path === "/") return activePath === "/";
    return activePath === path || activePath.startsWith(`${path}/`);
  };

  const getActiveBg = (path: string) => {
    if (path === "/struktur-osis") return "bg-[#D92638]";
    if (path === "/struktur-mpk") return "bg-[#1D4ED8]";
    return "bg-[#121212]";
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 transition-all duration-200 sm:px-6 ${scrolled ? "pt-2 sm:pt-2.5" : "pt-3 sm:pt-4"
        }`}
    >
      <nav
        aria-label="Navigasi utama OSKA SMKN 1 Ciomas"
        className={`mx-auto flex items-center justify-between rounded-full border-2 border-[#141413] bg-[#FAF9F6] transition-all duration-200 ${scrolled
          ? "max-w-5xl px-3 py-1.5 shadow-[3px_3px_0px_#141413]"
          : "max-w-6xl px-3 py-2 shadow-[4px_4px_0px_#141413] sm:px-4"
          }`}
      >
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 rounded-full pr-2 transition-opacity hover:opacity-85"
        >
          <img
            src={SITE_INFO.logoAsset}
            alt="Logo Kabinet Aetheria"
            className={`object-contain transition-all duration-200 ${scrolled ? "h-8 w-8 sm:h-9 sm:w-9" : "h-9 w-9 sm:h-10 sm:w-10"
              }`}
          />
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-syne)] text-sm font-extrabold tracking-tight text-[#121212] sm:text-base">
              AETHERIA
            </span>
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold text-[#121212]/75">
              OSKA 26/27
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ROUTES.map((route) => {
            const isActive = isRouteActive(route.path);
            return (
              <Link
                key={route.path}
                href={route.path}
                prefetch={true}
                onClick={() => setPendingPath(route.path)}
                className={`relative flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold transition-colors ${isActive ? "text-white" : "text-[#121212] hover:bg-[#FAF9F6]"
                  }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className={`absolute inset-0 rounded-full ${getActiveBg(route.path)}`}
                  />
                )}
                <span className="relative z-10">{route.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="brutal-btn hidden min-h-[44px] items-center rounded-full bg-[#121212] px-5 text-sm font-bold text-white lg:inline-flex"
          >
            Login
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-[#121212] bg-[#FAF9F6] lg:hidden"
          >
            <motion.span
              animate={mobileOpen ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block h-0.5 w-5 bg-[#121212]"
            />
            <motion.span
              animate={mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.15 }}
              className="block h-0.5 w-5 bg-[#121212]"
            />
            <motion.span
              animate={mobileOpen ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block h-0.5 w-5 bg-[#121212]"
            />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 -z-10 bg-[#121212]/25 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mx-auto mt-2.5 max-h-[calc(100svh-5.5rem)] max-w-6xl overflow-y-auto rounded-2xl border-2 border-[#121212] bg-[#FFFFFF] p-3.5 shadow-[4px_4px_0px_#121212] lg:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_ROUTES.map((route, idx) => {
                  const isActive = isRouteActive(route.path);
                  return (
                    <motion.div
                      key={route.path}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.035 }}
                    >
                      <Link
                        href={route.path}
                        prefetch={true}
                        onClick={() => {
                          setPendingPath(route.path);
                          setMobileOpen(false);
                        }}
                        className={`flex min-h-[46px] items-center justify-between rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-colors ${isActive
                          ? `${getActiveBg(route.path)} border-[#121212] text-white`
                          : "border-transparent text-[#121212] hover:border-[#121212] hover:bg-[#FAF9F6]"
                          }`}
                      >
                        <span>{route.label}</span>
                        {isActive && (
                          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs">
                            AKTIF
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="mt-2 border-t-2 border-[#121212] pt-3">
                  <Link
                    href="/login"
                    className="brutal-btn flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#121212] px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Login Pengurus (OSIS / MPK)
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
