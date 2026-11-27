"use client";
import { useState } from "react";
import { Eye, Pencil } from "lucide-react";

import Markdown from "../layout/Markdown/Markdown";

interface MarkdownFieldProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  required?: boolean;
  name?: string;
}

const TAB = "flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold transition-all border-b-2";

// Zone de texte Markdown de l'admin : onglet "Écrire" (textarea) et onglet
// "Aperçu" (rendu identique à celui du portfolio, voir Markdown.tsx).
export default function MarkdownField({ value, onChange, rows = 6, placeholder, required, name }: MarkdownFieldProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className="border border-cyan-500/30 bg-black/50 focus-within:border-cyan-400 transition-all">
      <div className="flex items-center justify-between gap-2 border-b border-cyan-500/20 pr-2">
        <div className="flex">
          <button type="button" onClick={() => setPreview(false)} className={`${TAB} ${!preview ? "border-cyan-400 text-cyan-300" : "border-transparent text-white/40 hover:text-white"}`}>
            <Pencil size={12} /> Écrire
          </button>
          <button type="button" onClick={() => setPreview(true)} className={`${TAB} ${preview ? "border-cyan-400 text-cyan-300" : "border-transparent text-white/40 hover:text-white"}`}>
            <Eye size={12} /> Aperçu
          </button>
        </div>
        <span className="hidden sm:block text-[9px] text-white/30 tracking-wider truncate">
          **gras** *italique* # titre - liste [lien](url) `code`
        </span>
      </div>

      {/* Le textarea reste monté (juste masqué) en aperçu : `required` continue
          de bloquer l'envoi d'un champ vide. */}
      <textarea
        name={name}
        required={required}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onInvalid={() => setPreview(false)}
        placeholder={placeholder}
        className={`w-full bg-transparent p-2 text-sm text-white font-mono outline-none resize-y ${preview ? "hidden" : ""}`}
      />
      {preview && (
        <div className="p-3 min-h-24">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-xs text-white/30 uppercase tracking-widest">Rien à afficher.</p>}
        </div>
      )}
    </div>
  );
}
