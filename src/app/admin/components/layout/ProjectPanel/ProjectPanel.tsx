"use client";
import { useMemo } from "react";
import { Activity, ChevronLeft, ChevronRight, X, Code, ExternalLink } from "lucide-react";
import { parseSections } from "@/app/lib/sections";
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
}

export default function ProjectPanel({ project, onClose, onNext, onPrev }: ProjectPanelProps) {
  const sections = useMemo(() => parseSections(project.sections), [project.sections]);

  return (
    <div className={S.container}>

      {/* HEADER AVEC NAVIGATION */}
      <div className={S.header}>
        <div className={S.headerTitleWrapper}>
          <div className={S.headerSubtitle}>
            <Activity size={14} className="animate-pulse" />
            <span>DATA_STREAM</span>
          </div>
          <h2 className={S.headerTitle}>
            {project.name}
          </h2>
        </div>

        <div className={S.navGroup}>
          <button onClick={onPrev} className={S.navBtn}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={onNext} className={S.navBtn}>
            <ChevronRight size={18} />
          </button>
          <div className={S.navDivider} />
          <button onClick={onClose} className={S.navCloseBtn}>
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
          <p className={S.descriptionText}>
            {project.description}
          </p>
        </div>

        {/* SECTIONS LIBRES (Analyse, Pourquoi, Limites...) */}
        {sections.map((section) => (
          <section key={section.id} className={S.section}>
            {section.title && <h3 className={S.sectionTitle}>{section.title}</h3>}
            {section.content
              .split(/\n\s*\n/)
              .filter((paragraph) => paragraph.trim())
              .map((paragraph, i) => (
                <p key={i} className={S.sectionText}>{paragraph}</p>
              ))}
            {section.image && (
              <a href={section.image} target="_blank" rel="noopener noreferrer" className={S.sectionImageLink}>
                {/* eslint-disable-next-line @next/next/no-img-element -- image uploadée à l'exécution, servie par /api/uploads */}
                <img src={section.image} alt={section.title || project.name} loading="lazy" className={S.sectionImage} />
              </a>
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

    </div>
  );
}