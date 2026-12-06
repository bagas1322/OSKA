"use client";

import { useState } from "react";
import { Camera } from "lucide-react";

interface PortraitFrameProps {
  src: string;
  alt: string;
  slotCode: string;
  placeholderLabel: string;
  accentBg: string;
  accentText: string;
  aspectClass?: string;
}

export function PortraitFrame({
  src,
  alt,
  slotCode,
  placeholderLabel,
  accentBg,
  accentText,
  aspectClass = "aspect-[3/4]",
}: PortraitFrameProps) {
  const [imageError, setImageError] = useState(false);

  if (!imageError && src) {
    return (
      <div className={`group relative w-full overflow-hidden border-b-2 border-[#121212] bg-[#FAF9F6] ${aspectClass}`}>
        <img
          src={src}
          alt={alt}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col justify-between border-b-2 border-[#121212] p-4 ${accentBg} ${aspectClass}`}
      role="img"
      aria-label={`${alt} (slot foto resmi belum diunggah)`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`inline-block rounded-md border-2 border-[#121212] bg-white px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold ${accentText}`}
        >
          {slotCode}
        </span>
        <Camera className={`h-4 w-4 ${accentText}`} strokeWidth={2.25} aria-hidden="true" />
      </div>

      <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#121212] bg-white">
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]">
            FOTO
          </span>
        </div>
        <p className={`mt-3 text-xs font-bold ${accentText}`}>{placeholderLabel}</p>
        <p className="mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
          {src}
        </p>
      </div>

      <div className="border-t border-[#121212]/25 pt-2 text-[11px] font-medium text-[#121212]/75">
        Siap diisi foto resmi pengurus (Cloudinary / Supabase)
      </div>
    </div>
  );
}
