"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  logoUrl?: string | null;
  size?: number;
  showText?: boolean;
  className?: string;
  textClassName?: string;
}

/**
 * Business logo. Falls back to a stylised "5P" mark when no logo has been
 * uploaded, or when the configured logo image fails to load.
 */
export function Logo({
  logoUrl,
  size = 44,
  showText = true,
  className,
  textClassName,
}: LogoProps) {
  const [errored, setErrored] = useState(false);
  const showImage = !!logoUrl && !errored;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {showImage ? (
        <Image
          src={logoUrl as string}
          alt="5 Point Pickleball Kiblawan"
          width={size}
          height={size}
          className="rounded-full object-cover ring-2 ring-brand-gold/40"
          onError={() => setErrored(true)}
          priority
          unoptimized
        />
      ) : (
        <div
          className="flex items-center justify-center rounded-full bg-gold-gradient font-display font-black text-brand-green-900 shadow-gold"
          style={{ width: size, height: size, fontSize: size * 0.4 }}
        >
          5P
        </div>
      )}
      {showText && (
        <div className={cn("leading-tight", textClassName)}>
          <p className="font-display text-sm font-bold text-white sm:text-base">
            5 Point Pickleball
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-gold">
            Kiblawan
          </p>
        </div>
      )}
    </div>
  );
}
