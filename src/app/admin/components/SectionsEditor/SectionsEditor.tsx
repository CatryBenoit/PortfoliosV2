"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, X } from "lucide-react";

import { newSection, SECTION_PRESETS, type ProjectSection } from "@/app/lib/sections";

interface SectionsEditorProps {
  sections: ProjectSection[];
  onChange: (sections: ProjectSection[]) => void;
}

// Éditeur des sections libres d'un projet : chaque section a un titre au
// choix (raccourcis Analyse / Pourquoi / Limites...), un texte (une ligne
// vide = nouveau paragraphe) et une image optionnelle.
export default function SectionsEditor({ sections, onChange }: SectionsEditorProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const update = (id: string, patch: Partial<ProjectSection>) =>
    onChange(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const remove = (id: string) => onChange(sections.filter((s) => s.id !== id));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleImage = async (id: string, file: File | undefined) => {
    if (!file) return;
    setUploadingId(id);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload refusé");
      update(id, { image: json.url });
    } catch (error) {
      console.error("Erreur d'upload :", error);
      alert(`❌ Échec de l'upload : ${error instanceof Error ? error.message : "erreur inconnue"}`);
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {sections.length === 0 && (
        <p className="text-[10px] text-white/40 uppercase tracking-widest">Aucune section : seule la description sera affichée.</p>
      )}

      {sections.map((section, index) => (
        <div key={section.id} className="border border-cyan-500/30 bg-black/30 p-3 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-cyan-400/70 font-bold shrink-0">#{index + 1}</span>
            <input
              type="text"
              value={section.title}
              onChange={(e) => update(section.id, { title: e.target.value })}
              placeholder="Titre de la section (ex: Analyse)"
              className="flex-1 min-w-0 bg-black/50 border border-cyan-500/30 p-2 text-sm text-white font-bold focus:border-cyan-400 outline-none transition-all"
            />
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} title="Monter" className="p-2 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20 disabled:opacity-30 transition-all">
              <ArrowUp size={14} />
            </button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === sections.length - 1} title="Descendre" className="p-2 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20 disabled:opacity-30 transition-all">
              <ArrowDown size={14} />
            </button>
            <button type="button" onClick={() => remove(section.id)} title="Supprimer la section" className="p-2 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-all">
              <Trash2 size={14} />
            </button>
          </div>

          <textarea
            value={section.content}
            onChange={(e) => update(section.id, { content: e.target.value })}
            rows={5}
            placeholder="Contenu… (laissez une ligne vide pour créer un nouveau paragraphe)"
            className="w-full bg-black/50 border border-cyan-500/30 p-2 text-sm text-white focus:border-cyan-400 outline-none transition-all resize-y"
          />

          {section.image ? (
            <div className="relative border border-cyan-500/30 bg-black/40">
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçu d'une image uploadée */}
              <img src={section.image} alt="" className="w-full max-h-48 object-contain" />
              <button type="button" onClick={() => update(section.id, { image: null })} title="Retirer l'image" className="absolute top-2 right-2 p-1.5 bg-black/80 text-red-400 border border-red-500/50 hover:bg-red-500 hover:text-white transition-all">
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className={`flex items-center justify-center gap-2 border border-dashed border-cyan-500/40 p-3 text-[10px] text-cyan-400 uppercase tracking-widest font-bold cursor-pointer hover:border-cyan-400 hover:bg-cyan-500/10 transition-all ${uploadingId === section.id ? "opacity-50 pointer-events-none" : ""}`}>
              <ImagePlus size={14} />
              {uploadingId === section.id ? "Upload en cours..." : "Ajouter une image (PNG, JPG, WEBP, GIF — 5 Mo max)"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  handleImage(section.id, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {SECTION_PRESETS.map((title) => (
          <button
            key={title}
            type="button"
            onClick={() => onChange([...sections, newSection(title)])}
            className="flex items-center gap-1 border border-cyan-500/30 bg-black/50 px-2.5 py-1.5 text-[10px] text-cyan-400 uppercase tracking-widest font-bold hover:border-cyan-400 hover:bg-cyan-500/10 transition-all"
          >
            <Plus size={12} /> {title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange([...sections, newSection()])}
          className="flex items-center gap-1 border border-cyan-400 bg-cyan-950/40 px-2.5 py-1.5 text-[10px] text-cyan-300 uppercase tracking-widest font-bold hover:bg-cyan-400 hover:text-black transition-all"
        >
          <Plus size={12} /> Section libre
        </button>
      </div>
    </div>
  );
}
