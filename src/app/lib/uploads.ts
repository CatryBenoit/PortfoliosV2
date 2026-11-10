import path from "path";

// Les images des sections sont uploadées à l'exécution : Next.js ne sert que
// les fichiers présents dans /public au moment du build, on les range donc à
// part et on les sert via /api/uploads/[file]. Par défaut dans prisma/uploads
// pour profiter du volume Docker déjà monté sur /app/prisma (voir README).
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "prisma", "uploads");

export const MAX_UPLOAD_SIZE = 5 * 1024 * 1024; // 5 Mo

// Pas de SVG volontairement : il peut embarquer du JavaScript.
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Nom généré côté serveur (hex aléatoire + extension connue) : ce motif
// strict suffit à bloquer toute tentative de "../" lors de la lecture.
export const UPLOAD_NAME_PATTERN = /^[a-f0-9]{32}\.(png|jpg|webp|gif)$/;
