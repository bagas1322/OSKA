"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";

interface PortraitFrameProps {
  src: string;
  alt: string;
  slotCode: string;
  placeholderLabel: string;
  accentBg: string;
  accentText: string;
  aspectClass?: string;
  imagePosition?: "top" | "center" | "pose";
}

export function PortraitFrame({
  src,
  alt,
  slotCode,
  placeholderLabel,
  accentBg,
  accentText,
  aspectClass = "aspect-[3/4]",
  imagePosition = "pose",
}: PortraitFrameProps) {
  const [imageError, setImageError] = useState(false);

  // Reset error state whenever a new image URL is supplied (e.g. after upload).
  useEffect(() => {
    setImageError(false);
  }, [src]);

  const positionClass =
    imagePosition === "center"
      ? "object-center"
      : imagePosition === "top"
        ? "object-top"
        : "object-[50%_58%]";

  if (!imageError && src) {
    return (
      <div
        className={`group relative w-full overflow-hidden border-b-2 border-[#121212] bg-[#F7F5F0] ${aspectClass}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          quality={75}
          loading="lazy"
          decoding="async"
          onError={() => setImageError(true)}
          className={`object-cover ${positionClass} lg:transition-transform lg:duration-200 lg:ease-out lg:group-hover:scale-105`}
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
        <span className="inline-block rounded-md border-2 border-[#121212] bg-white px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#141413]">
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
        <p className={`mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] opacity-70 ${accentText}`}>
          {src}
        </p>
      </div>

      <div className={`border-t border-current/20 pt-2 text-[11px] font-medium opacity-75 ${accentText}`}>
        Siap diisi foto resmi pengurus (Supabase Storage)
      </div>
    </div>
  );
}
