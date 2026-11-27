"use client";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { MARKDOWN_STYLES as S } from "./Markdown.styles";

// Rendu Markdown des descriptions et sections de projet. react-markdown
// n'interprète pas le HTML brut (pas de rehype-raw) : un texte saisi dans
// l'admin ne peut donc jamais injecter de script dans la page.
//  - remark-gfm : tableaux, listes de tâches, ~~barré~~, liens automatiques
//  - remark-breaks : un simple retour à la ligne reste un retour à la ligne
//    (comme avant le Markdown, pour ne pas casser les textes existants)
const COMPONENTS: Components = {
  h1: ({ children }) => <h3 className={S.h1}>{children}</h3>,
  h2: ({ children }) => <h4 className={S.h2}>{children}</h4>,
  h3: ({ children }) => <h5 className={S.h3}>{children}</h5>,
  h4: ({ children }) => <h6 className={S.h3}>{children}</h6>,
  p: ({ children }) => <p className={S.p}>{children}</p>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={S.a}>
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className={S.strong}>{children}</strong>,
  em: ({ children }) => <em className={S.em}>{children}</em>,
  del: ({ children }) => <del className={S.del}>{children}</del>,
  ul: ({ children, className }) => <ul className={className?.includes("contains-task-list") ? S.taskList : S.ul}>{children}</ul>,
  ol: ({ children }) => <ol className={S.ol}>{children}</ol>,
  li: ({ children }) => <li className={S.li}>{children}</li>,
  input: ({ checked }) => <input type="checkbox" checked={!!checked} readOnly disabled className={S.checkbox} />,
  blockquote: ({ children }) => <blockquote className={S.blockquote}>{children}</blockquote>,
  code: ({ className, children }) =>
    // Un bloc ``` porte une classe "language-xxx" ou contient des sauts de ligne.
    className || String(children).includes("\n") ? (
      <code className={S.codeBlock}>{children}</code>
    ) : (
      <code className={S.codeInline}>{children}</code>
    ),
  pre: ({ children }) => <pre className={S.pre}>{children}</pre>,
  hr: () => <hr className={S.hr} />,
  table: ({ children }) => (
    <div className={S.tableWrapper}>
      <table className={S.table}>{children}</table>
    </div>
  ),
  th: ({ children }) => <th className={S.th}>{children}</th>,
  td: ({ children }) => <td className={S.td}>{children}</td>,
  // eslint-disable-next-line @next/next/no-img-element -- images Markdown arbitraires (la CSP limite aux images du site)
  img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt || ""} loading="lazy" className={S.img} />,
};

export default function Markdown({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`${S.root} ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
