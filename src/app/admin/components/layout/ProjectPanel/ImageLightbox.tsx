"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PROJECT_STYLES as S } from "./ProjectPanel.styles";

export type LightboxImage = { url: string; caption: string };

interface ImageLightboxProps {
  images: LightboxImage[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

// Visionneuse plein écran des images d'un projet (flèches ← → pour naviguer,
// Échap ou clic sur le fond pour fermer). Rendue via un portal dans <body> :
// le wrapper du panneau projet utilise un `transform`, qui transformerait
// sinon ce "fixed inset-0" en simple calque de la taille du panneau.
export default function ImageLightbox({ images, index, onIndexChange, onClose }: ImageLightboxProps) {
  const count = images.length;
  const prev = () => onIndexChange((index - 1 + count) % count);
  const next = () => onIndexChange((index + 1) % count);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Capture + stopPropagation : Échap ne doit fermer que la visionneuse,
      // pas aussi le mode lecture du panneau en dessous.
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onIndexChange((index - 1 + count) % count);
      else if (e.key === "ArrowRight") onIndexChange((index + 1) % count);
      else return;
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [index, count, onClose, onIndexChange]);

  const image = images[index];
  if (!image) return null;

  return createPortal(
    <div className={S.lightboxBackdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="Visionneuse d'images">
      <button onClick={onClose} className={S.lightboxClose} aria-label="Fermer">
        <X size={22} />
      </button>

      {count > 1 && (
        <button onClick={(e) => { e.stopPropagation(); prev(); }} className={`${S.lightboxNav} left-3 sm:left-6`} aria-label="Image précédente">
          <ChevronLeft size={28} />
        </button>
      )}

      <figure className={S.lightboxFigure} onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element -- image uploadée à l'exécution, servie par /api/uploads */}
        <img src={image.url} alt={image.caption} className={S.lightboxImage} />
        <figcaption className={S.lightboxCaption}>
          <span>{image.caption}</span>
          {count > 1 && <span className="text-cyan-400">{index + 1} / {count}</span>}
        </figcaption>
      </figure>

      {count > 1 && (
        <button onClick={(e) => { e.stopPropagation(); next(); }} className={`${S.lightboxNav} right-3 sm:right-6`} aria-label="Image suivante">
          <ChevronRight size={28} />
        </button>
      )}
    </div>,
    document.body
  );
}
