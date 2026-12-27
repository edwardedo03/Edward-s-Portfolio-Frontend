"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ProjectImageProps = {
  imageUrl: string;
  alt: string;
  className: string;
  children?: ReactNode;
};

export default function ProjectImage({
  imageUrl,
  alt,
  className,
  children,
}: ProjectImageProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <>
      <button // ini preview kecil nya
        type="button"
        aria-label={`Perbesar gambar: ${alt}`}
        onClick={() => setIsOpen(true)}
        className={`group relative block w-full overflow-hidden text-left hover:opacity-45 cursor-pointer ${className}`}
        style={{
          backgroundImage: `url("${imageUrl}")`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        {children}
      </button>

      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              aria-label="Tutup pratinjau gambar"
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 h-full w-full cursor-zoom-out bg-black/85"
            />
            <div className="relative z-10 flex max-h-full max-w-full flex-col items-end gap-3">
              <button
                type="button"
                autoFocus
                aria-label="Tutup pratinjau gambar"
                onClick={() => setIsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl text-black shadow-lg cursor-pointer hover:bg-white/75 transition-all duration-300"
              >
                ×
              </button>
              <img
                src={imageUrl}
                alt={alt}
                className="max-h-[78vh] max-w-[92vw] rounded-3xl object-contain shadow-2xl"
              />
              <p className="max-w-full text-right text-sm text-white/80">
                {alt}
              </p>
              {/* ini text nama imagenya */}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
