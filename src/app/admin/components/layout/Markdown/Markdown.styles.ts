// Markdown.styles.ts
//
// Styles du rendu Markdown (descriptions et sections de projet). La taille de
// texte n'est fixée que sur la racine (`text-sm` par défaut) : le mode
// lecture du panneau projet l'agrandit en passant une autre classe.

export const MARKDOWN_STYLES = {
  root: "text-sm text-slate-200 leading-relaxed text-left space-y-3 break-words",

  h1: "text-[1.25em] text-white font-bold uppercase tracking-wider mt-5 first:mt-0",
  h2: "text-[1.1em] text-cyan-300 font-bold uppercase tracking-wider mt-4 first:mt-0",
  h3: "text-[1em] text-cyan-400 font-bold uppercase tracking-widest mt-3 first:mt-0",

  p: "",
  a: "text-cyan-400 underline underline-offset-2 decoration-cyan-500/50 hover:text-cyan-300 hover:decoration-cyan-300 transition-colors",
  strong: "text-white font-bold",
  em: "italic text-slate-100",
  del: "line-through text-slate-500",

  ul: "list-disc pl-5 space-y-1 marker:text-cyan-400",
  ol: "list-decimal pl-5 space-y-1 marker:text-cyan-400 marker:font-bold",
  taskList: "space-y-1",
  li: "pl-1 [&>input]:mr-2",
  checkbox: "accent-cyan-400 align-middle",

  blockquote: "border-l-2 border-cyan-400 bg-cyan-500/5 pl-4 pr-2 py-2 text-slate-300 italic",

  codeInline: "bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-1.5 py-0.5 text-[0.9em] rounded-sm",
  codeBlock: "text-cyan-100 text-[0.85em]",
  pre: "bg-[#03060a] border border-cyan-500/30 p-3 overflow-x-auto hud-scrollbar whitespace-pre",

  hr: "border-0 border-t border-cyan-500/30 my-4",

  tableWrapper: "overflow-x-auto hud-scrollbar",
  table: "w-full border-collapse text-[0.9em]",
  th: "border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-left text-cyan-300 font-bold uppercase tracking-wider",
  td: "border border-cyan-500/20 px-2 py-1",

  img: "max-w-full h-auto border border-cyan-500/30",
};
