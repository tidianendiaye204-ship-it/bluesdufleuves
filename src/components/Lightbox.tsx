import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Share2, Download } from "lucide-react";

interface LightboxProps {
  images: Array<{
    src: string;
    alt: string;
    badge?: string;
  }>;
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export function Lightbox({ images, initialIndex = 0, isOpen, onClose }: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const thumbsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !thumbsContainerRef.current) return;
    const activeThumb = thumbsContainerRef.current.querySelector<HTMLButtonElement>(
      `[data-thumb-idx="${currentIndex}"]`,
    );
    activeThumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [currentIndex, isOpen]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      switch (e.key) {
        case "ArrowRight":
          goToNext();
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "Escape":
          onClose();
          break;
      }
    },
    [isOpen, goToNext, goToPrevious, onClose],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[currentIndex] ?? images[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartXRef.current = t.clientX;
    touchStartYRef.current = t.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartXRef.current;
    const dy = t.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  const shareOnWhatsApp = () => {
    const pageUrl =
      typeof window !== "undefined"
        ? window.location.href
        : "https://levillagepodor.com/blues-du-fleuve";
    const text = `${currentImage.alt} — Festival Les Blues du Fleuve (The Village Podor) : ${pageUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-100 bg-[#020810]/95 backdrop-blur-md flex flex-col justify-between select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={currentImage.alt}
    >
      {/* Barre supérieure : Compteur, Badge, Partage WhatsApp, Téléchargement & Fermeture */}
      <div
        className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 border-b border-white/10 bg-[#04111f]/75 backdrop-blur-xl z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-extrabold text-white tabular-nums">
            {currentIndex + 1} / {images.length}
          </span>
          {currentImage.badge && (
            <span className="px-3 py-1 rounded-full bg-sky-500/25 border border-sky-400/40 text-[10px] font-black uppercase tracking-widest text-sky-300 truncate">
              {currentImage.badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={shareOnWhatsApp}
            title="Partager sur WhatsApp"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
          >
            <Share2 size={14} />
            <span className="hidden sm:inline">Partager</span>
          </button>
          <a
            href={currentImage.src}
            download
            title="Enregistrer la photo"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <Download size={15} />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/15 hover:bg-red-500/80 text-white transition cursor-pointer"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Zone centrale : Image + Swipe tactile mobile + Flèches latérales */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-14 py-3"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          key={currentImage.src}
          src={currentImage.src}
          alt={currentImage.alt}
          className="max-w-full max-h-full object-contain rounded-xl shadow-[0_20px_70px_rgba(0,0,0,0.75)]"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrevious}
              className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#04111f]/80 hover:bg-sky-500 border border-white/20 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
              aria-label="Image précédente"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={goToNext}
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#04111f]/80 hover:bg-sky-500 border border-white/20 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
              aria-label="Image suivante"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {/* Pied de visionneuse : Légende officielle + Pellicule de miniatures */}
      <div
        className="px-4 sm:px-6 pt-3 pb-4 bg-[#04111f]/85 backdrop-blur-xl border-t border-white/10 space-y-3 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs sm:text-sm font-medium text-white/95 leading-snug">
            {currentImage.alt}
          </p>
          <p className="text-[10px] uppercase tracking-widest text-sky-300/75 font-bold mt-0.5 sm:hidden">
            Glissez à gauche ou à droite pour défiler
          </p>
        </div>

        {images.length > 1 && (
          <div
            ref={thumbsContainerRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 max-w-4xl mx-auto"
          >
            {images.map((img, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={`thumb-${idx}-${img.src}`}
                  type="button"
                  data-thumb-idx={idx}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Voir photo ${idx + 1}`}
                  className={`relative h-12 w-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    active
                      ? "border-sky-400 scale-105 opacity-100 shadow-md shadow-sky-500/30"
                      : "border-transparent opacity-50 hover:opacity-85"
                  }`}
                >
                  <img src={img.src} alt="" loading="lazy" className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
