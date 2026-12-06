"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { FloatingNavbar } from "@/components/FloatingNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthOrDashboard = pathname === "/login" || pathname.startsWith("/dashboard");

  if (isAuthOrDashboard) {
    return <>{children}</>;
  }

  const isHome = pathname === "/";

  return (
    <SmoothScrollProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:border-2 focus:border-[#121212] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold"
      >
        Langsung ke konten utama
      </a>
      <FloatingNavbar />
      <motion.main
        id="main-content"
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={isHome ? "" : "pt-24 sm:pt-28"}
      >
        {children}
      </motion.main>
      <SiteFooter />
    </SmoothScrollProvider>
  );
}
