"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Trash2, X } from "lucide-react";

interface DeleteConfirmModalProps {
  open: boolean;
  itemLabel: string;
  description: string;
  successTitle?: string;
  onConfirm: () => Promise<boolean>;
  onClose: () => void;
}

export function DeleteConfirmModal({
  open,
  itemLabel,
  description,
  successTitle = "Data Berhasil Dihapus",
  onConfirm,
  onClose,
}: DeleteConfirmModalProps) {
  const [phase, setPhase] = useState<"confirm" | "deleting" | "success">("confirm");

  useEffect(() => {
    if (open) setPhase("confirm");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase === "confirm") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, phase, onClose]);

  async function handleConfirm() {
    setPhase("deleting");
    const ok = await onConfirm();
    if (ok) {
      setPhase("success");
      setTimeout(() => {
        onClose();
      }, 1300);
    } else {
      setPhase("confirm");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Konfirmasi hapus ${itemLabel}`}
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            className="brutal-box w-full max-w-md rounded-2xl p-6"
          >
            {phase === "success" ? (
              <div className="flex flex-col items-center py-4 text-center">
                <motion.div
                  initial={{ scale: 0.4, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#121212] bg-[#16A34A] text-white shadow-[3px_3px_0px_#121212]"
                >
                  <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
                </motion.div>
                <h2 className="mt-4 font-[family-name:var(--font-syne)] text-xl font-extrabold text-[#121212]">
                  {successTitle}
                </h2>
                <p className="mt-1 text-xs text-[#121212]/75">
                  Perubahan telah diterapkan dan daftar diperbarui otomatis.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#121212] bg-[#FFE8EB] text-[#991B1B]">
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold text-[#121212]">
                      Yakin ingin menghapus data ini?
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup dialog"
                    disabled={phase === "deleting"}
                    onClick={onClose}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FAF9F6]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#121212]/80">{description}</p>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={phase === "deleting"}
                    onClick={onClose}
                    className="min-h-[44px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-sm font-bold text-[#121212]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={phase === "deleting"}
                    onClick={handleConfirm}
                    className="brutal-btn min-h-[44px] rounded-xl bg-[#D92638] px-5 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {phase === "deleting" ? "Menghapus..." : "Ya, Hapus Data"}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
