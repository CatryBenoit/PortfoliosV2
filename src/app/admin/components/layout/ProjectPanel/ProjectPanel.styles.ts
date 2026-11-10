// ProjectPanel.styles.ts
import { GLOW, SURFACE, cx } from "../theme";

export const PROJECT_STYLES = {
  // Apparence uniquement : le positionnement (fixed/top/right) est géré par
  // le wrapper dans HUD.styles.ts (projectPanelWrapper) — un seul endroit
  // responsable du placement évite les conflits left/right/width superposés.
  container: cx(
    "w-[560px] max-w-[90vw] max-h-[80vh] overflow-y-auto p-8 rounded-lg border-2 border-cyan-400/50",
    SURFACE.panel,
    GLOW.md
  ),
  // Mode lecture : grand panneau centré (placé au centre par HUD.styles.ts).
  containerExpanded: cx(
    "w-[min(1100px,95vw)] max-h-[90vh] overflow-y-auto p-6 sm:p-10 rounded-lg border-2 border-cyan-400",
    SURFACE.panel,
    GLOW.lg
  ),
  textExpanded: "!text-base sm:!text-lg",

  // En-tête (Header)
  header: "flex justify-between items-center mb-6 border-b-2 border-cyan-500/30 pb-4",
  headerTitleWrapper: "flex-1 min-w-0 pr-4",
  headerSubtitle: "text-[10px] text-cyan-400 tracking-[0.2em] flex items-center gap-2 mb-1",
  headerTitle: "text-white font-bold text-xl uppercase tracking-wider truncate",
  headerTitleExpanded: "text-white font-bold text-2xl sm:text-3xl uppercase tracking-wider truncate",

  // Groupe de boutons de navigation (Haut droite)
  navGroup: cx("flex items-center gap-1.5 p-1 border border-cyan-500/50 rounded", SURFACE.insetAlt),
  navBtn: "p-1.5 text-cyan-400 rounded transition-all hover:bg-cyan-500/20",
  navCloseBtn: "p-1.5 text-cyan-400 rounded transition-all hover:bg-red-500/20 hover:text-red-400",
  navDivider: "w-[1px] h-4 bg-cyan-500/30 mx-1",

  // Contenu (Specs & Description)
  contentWrapper: "space-y-6 mb-8",
  sectionLabel: "text-[11px] text-cyan-400/70 block mb-2 uppercase tracking-widest font-bold",
  techBadge: cx("inline-block bg-cyan-500 text-black text-[12px] px-3 py-1 font-black uppercase", GLOW.xs),
  descriptionText: "text-slate-100 text-sm leading-relaxed text-left font-medium",

  // Sections libres (Analyse, Pourquoi, Limites...)
  section: "space-y-3 border-t border-cyan-500/20 pt-5",
  sectionTitle: "text-cyan-300 text-sm font-bold uppercase tracking-[0.2em] before:content-['>_'] before:text-cyan-500",
  sectionText: "text-slate-200 text-sm leading-relaxed text-left whitespace-pre-line",
  // Une image seule prend toute la largeur ; plusieurs passent en grille de miniatures.
  sectionImagesSingle: "block",
  sectionImagesGrid: "grid grid-cols-2 gap-2",
  sectionImagesGridExpanded: "grid grid-cols-2 md:grid-cols-3 gap-3",
  // Bouton (et non lien) : un clic ouvre la visionneuse plein écran.
  sectionImageLink: "group relative block w-full border border-cyan-500/30 hover:border-cyan-400 transition-all cursor-zoom-in",
  sectionImage: "w-full h-auto max-h-80 object-contain bg-black/40",
  sectionImageExpanded: "w-full h-auto max-h-[60vh] object-contain bg-black/40",
  sectionImageThumb: "w-full h-32 object-cover bg-black/40",
  sectionImageThumbExpanded: "w-full h-48 object-cover bg-black/40",
  sectionImageZoomHint:
    "absolute top-2 right-2 p-1.5 bg-black/70 border border-cyan-500/50 text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity",

  // Visionneuse plein écran (ImageLightbox)
  lightboxBackdrop: "fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-12 font-mono",
  lightboxFigure: "flex flex-col items-center gap-3 max-w-full max-h-full",
  lightboxImage: cx("max-w-full max-h-[80vh] object-contain border-2 border-cyan-400/50", GLOW.lg),
  lightboxCaption: "flex items-center gap-4 text-xs text-white uppercase tracking-widest",
  lightboxClose:
    "absolute top-4 right-4 p-2 text-cyan-400 border border-cyan-500/50 bg-black/60 hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/20 transition-all",
  lightboxNav:
    "absolute top-1/2 -translate-y-1/2 p-2 sm:p-3 text-cyan-400 border border-cyan-500/50 bg-black/60 hover:bg-cyan-500/20 transition-all",

  // Zone d'action (Boutons du bas)
  actionGrid: "grid grid-cols-2 gap-4",
  btnSecondary: "flex items-center justify-center gap-2 bg-slate-800 border border-slate-500 py-3 text-[10px] text-white uppercase font-bold transition-all hover:bg-slate-700",
  btnPrimary: cx(
    "flex items-center justify-center gap-2 bg-cyan-600 border border-cyan-400 py-3 text-[10px] text-white uppercase font-bold transition-all hover:bg-cyan-500",
    GLOW.sm
  ),
  btnPrimaryDisabled:
    "flex items-center justify-center gap-2 bg-slate-800/60 border border-slate-600 py-3 text-[10px] text-slate-500 uppercase font-bold cursor-not-allowed",
};
