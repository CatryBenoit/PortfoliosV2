// Sections libres d'un projet (Analyse, Pourquoi, Limites...). Stockées en
// base sous forme de chaîne JSON (colonne `sections`), car SQLite n'a pas de
// type tableau : ce module est le seul endroit qui (dé)sérialise ce format.

export type ProjectSection = {
  id: string;
  title: string;
  content: string;
  images: string[]; // URLs des images uploadées (/api/uploads/...)
};

// Titres proposés en un clic dans l'admin — n'importe quel titre reste possible.
export const SECTION_PRESETS = ["Contexte", "Analyse", "Pourquoi ce projet", "Réalisation", "Résultats", "Limites", "Améliorations"];

export function newSection(title = ""): ProjectSection {
  return { id: Math.random().toString(36).slice(2, 10), title, content: "", images: [] };
}

// Tolérant : une valeur absente ou un JSON corrompu donne simplement aucune section.
export function parseSections(raw: string | null | undefined): ProjectSection[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s) => s && typeof s === "object")
      .map((s) => ({
        id: String(s.id || Math.random().toString(36).slice(2, 10)),
        title: String(s.title || ""),
        content: String(s.content || ""),
        images: Array.isArray(s.images)
          ? s.images.filter((url: unknown): url is string => typeof url === "string" && !!url)
          : // Ancien format : une seule image par section (champ `image`).
            typeof s.image === "string" && s.image ? [s.image] : [],
      }));
  } catch {
    return [];
  }
}

// Ignore les sections complètement vides pour ne pas polluer le panneau public.
export function serializeSections(sections: ProjectSection[]): string | null {
  const kept = sections.filter((s) => s.title.trim() || s.content.trim() || s.images.length);
  return kept.length ? JSON.stringify(kept) : null;
}
