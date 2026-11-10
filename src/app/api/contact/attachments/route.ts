import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { ATTACHMENT_DIR, ATTACHMENT_TYPES, MAX_UPLOAD_SIZE } from "@/app/lib/uploads";

// Pièce jointe du formulaire de contact. Ouvert à tous les visiteurs (le
// formulaire est public) : on borne donc le volume par adresse IP pour
// éviter qu'un script ne remplisse le disque. Compteur en mémoire, remis à
// zéro au redémarrage — suffisant pour un portfolio sur un seul conteneur.
const RATE_LIMIT = 10; // fichiers
const RATE_WINDOW = 60 * 60 * 1000; // par heure
const recentUploads = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (recentUploads.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  if (recent.length >= RATE_LIMIT) {
    recentUploads.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentUploads.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (isRateLimited(ip)) {
    return Response.json({ error: "Trop de fichiers envoyés, réessayez plus tard." }, { status: 429 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Aucun fichier reçu." }, { status: 400 });
  }

  const ext = ATTACHMENT_TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "Format non supporté (PDF, PNG, JPG, WEBP ou DOCX)." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return Response.json({ error: "Fichier trop lourd (5 Mo maximum)." }, { status: 400 });
  }

  const fileName = `${randomBytes(16).toString("hex")}.${ext}`;
  await mkdir(ATTACHMENT_DIR, { recursive: true });
  await writeFile(path.join(ATTACHMENT_DIR, fileName), Buffer.from(await file.arrayBuffer()));

  return Response.json({ url: `/api/contact/attachments/${fileName}` });
}
