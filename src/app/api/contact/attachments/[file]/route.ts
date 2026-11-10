import { readFile } from "fs/promises";
import path from "path";

import { checkAdminSession } from "@/app/actions";
import { ATTACHMENT_DIR, ATTACHMENT_NAME_PATTERN, ATTACHMENT_TYPES } from "@/app/lib/uploads";

const MIME_BY_EXT = Object.fromEntries(Object.entries(ATTACHMENT_TYPES).map(([mime, ext]) => [ext, mime]));

// Téléchargement d'une pièce jointe de contact : réservé à l'admin connecté
// (le lien arrive par mail, il ne doit rien révéler à qui le trouverait).
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { authenticated } = await checkAdminSession();
  if (!authenticated) {
    return new Response(
      "<!doctype html><meta charset=utf-8><title>Accès refusé</title><p style=\"font-family:monospace\">Pièce jointe protégée : connectez-vous sur <a href=\"/admin\">/admin</a>, puis rouvrez ce lien.</p>",
      { status: 401, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const { file } = await params;
  if (!ATTACHMENT_NAME_PATTERN.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(ATTACHMENT_DIR, file));
    return new Response(data, {
      headers: {
        "Content-Type": MIME_BY_EXT[file.split(".").pop()!],
        // Toujours en téléchargement : un fichier envoyé par un inconnu ne
        // doit pas s'afficher (et donc s'exécuter) dans l'origine du site.
        "Content-Disposition": `attachment; filename="${file}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
