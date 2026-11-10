import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { checkAdminSession } from "@/app/actions";
import { IMAGE_TYPES, MAX_UPLOAD_SIZE, UPLOAD_DIR } from "@/app/lib/uploads";

// Upload d'une image de section (admin uniquement). Route Handler plutôt que
// Server Action : ces dernières limitent le corps de requête à 1 Mo.
export async function POST(request: Request) {
  const { authenticated } = await checkAdminSession();
  if (!authenticated) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Aucun fichier reçu." }, { status: 400 });
  }

  const ext = IMAGE_TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "Format non supporté (PNG, JPG, WEBP ou GIF)." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return Response.json({ error: "Image trop lourde (5 Mo maximum)." }, { status: 400 });
  }

  const fileName = `${randomBytes(16).toString("hex")}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), Buffer.from(await file.arrayBuffer()));

  return Response.json({ url: `/api/uploads/${fileName}` });
}
