"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, ChevronLeft, ChevronRight, X, Code, ExternalLink, Maximize2, Minimize2 } from "lucide-react";
import { parseSections } from "@/app/lib/sections";
import ImageLightbox, { type LightboxImage } from "./ImageLightbox";
import { PROJECT_STYLES as S } from "./ProjectPanel.styles";

interface Project {
  name: string;
  tech: string;
  description: string;
  github_url: string;
  debloy?: boolean;
  sections?: string | null;
}

interface ProjectPanelProps {
  project: Project;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  // Mode lecture : le panneau passe au centre de l'écran, en grand.
  expanded: boolean;
  onToggleExpand: () => void;
}

export default function ProjectPanel({ project, onClose, onNext, onPrev, expanded, onToggleExpand }: ProjectPanelProps) {
  const sections = useMemo(() => parseSections(project.sections), [project.sections]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Toutes les images du projet à la suite : la visionneuse passe d'une
  // section à l'autre sans revenir au panneau.
  const allImages = useMemo<LightboxImage[]>(
    () => sections.flatMap((s) => s.images.map((url) => ({ url, caption: s.title || project.name }))),
    [sections, project.name]
  );

  // Changer de projet (flèches du panneau) ferme une visionneuse restée ouverte.
  const [lightboxProject, setLightboxProject] = useState(project.name);
  if (lightboxProject !== project.name) {
    setLightboxProject(project.name);
    setLightboxIndex(null);
  }

  // Échap quitte le mode lecture (la visionneuse intercepte Échap avant nous).
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggleExpand();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, onToggleExpand]);

  const textSize = expanded ? S.textExpanded : "";

  return (
    <div className={expanded ? S.containerExpanded : S.container}>

      {/* HEADER AVEC NAVIGATION */}
      <div className={S.header}>
        <div className={S.headerTitleWrapper}>
          <div className={S.headerSubtitle}>
            <Activity size={14} className="animate-pulse" />
            <span>DATA_STREAM</span>
          </div>
          <h2 className={expanded ? S.headerTitleExpanded : S.headerTitle}>
            {project.name}
          </h2>
        </div>

        <div className={S.navGroup}>
          <button onClick={onPrev} className={S.navBtn} aria-label="Projet précédent">
            <ChevronLeft size={18} />
          </button>
          <button onClick={onNext} className={S.navBtn} aria-label="Projet suivant">
            <ChevronRight size={18} />
          </button>
          <div className={S.navDivider} />
          <button
            onClick={onToggleExpand}
            className={S.navBtn}
            title={expanded ? "Réduire le panneau" : "Agrandir pour lire (mode lecture)"}
            aria-label={expanded ? "Réduire le panneau" : "Agrandir le panneau"}
          >
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button onClick={onClose} className={S.navCloseBtn} aria-label="Fermer le projet">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* CONTENU */}
      <div className={S.contentWrapper}>
        <div>
          <span className={S.sectionLabel}>Système_Tech</span>
          <span className={S.techBadge}>
            {project.tech}
          </span>
        </div>

        <div>
          <span className={S.sectionLabel}>Logs_Description</span>
          <p className={`${S.descriptionText} ${textSize}`}>
            {project.description}
          </p>
        </div>

        {/* SECTIONS LIBRES (Analyse, Pourquoi, Limites...) */}
        {sections.map((section) => (
          <section key={section.id} className={S.section}>
            {section.title && <h3 className={`${S.sectionTitle} ${textSize}`}>{section.title}</h3>}
            {section.content
              .split(/\n\s*\n/)
              .filter((paragraph) => paragraph.trim())
              .map((paragraph, i) => (
                <p key={i} className={`${S.sectionText} ${textSize}`}>{paragraph}</p>
              ))}
            {section.images.length > 0 && (
              <div className={section.images.length === 1 ? S.sectionImagesSingle : expanded ? S.sectionImagesGridExpanded : S.sectionImagesGrid}>
                {section.images.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setLightboxIndex(allImages.findIndex((img) => img.url === url))}
                    className={S.sectionImageLink}
                    title="Agrandir l'image"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- image uploadée à l'exécution, servie par /api/uploads */}
                    <img
                      src={url}
                      alt={`${section.title || project.name} — image ${i + 1}`}
                      loading="lazy"
                      className={
                        section.images.length === 1
                          ? expanded ? S.sectionImageExpanded : S.sectionImage
                          : expanded ? S.sectionImageThumbExpanded : S.sectionImageThumb
                      }
                    />
                    <span className={S.sectionImageZoomHint}>
                      <Maximize2 size={14} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* ACTIONS */}
      <div className={S.actionGrid}>
        <button className={S.btnSecondary} onClick={() => window.open(project.github_url, '_blank', 'noopener,noreferrer')}>
          <Code size={14} /> GitHub
        </button>
        <button
          className={project.debloy ? S.btnPrimary : S.btnPrimaryDisabled}
          disabled={!project.debloy}
          title={project.debloy ? undefined : "Déploiement non disponible pour ce projet"}
          onClick={() => window.open(`/demo/${encodeURIComponent(project.name)}`, '_blank', 'noopener,noreferrer')}
        >
          <ExternalLink size={14} /> {project.debloy ? "Déployer" : "Indisponible"}
        </button>
      </div>

      {lightboxIndex !== null && (
        <ImageLightbox
          images={allImages}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
