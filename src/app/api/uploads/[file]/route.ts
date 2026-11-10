import { readFile } from "fs/promises";
import path from "path";

import { IMAGE_TYPES, UPLOAD_DIR, UPLOAD_NAME_PATTERN } from "@/app/lib/uploads";

const MIME_BY_EXT = Object.fromEntries(Object.entries(IMAGE_TYPES).map(([mime, ext]) => [ext, mime]));

// Sert publiquement les images des sections de projet.
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!UPLOAD_NAME_PATTERN.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, file));
    return new Response(data, {
      headers: {
        "Content-Type": MIME_BY_EXT[file.split(".").pop()!],
        // Le nom est unique et jamais réécrit : on peut cacher indéfiniment.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
