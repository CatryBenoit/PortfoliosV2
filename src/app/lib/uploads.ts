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

// ---------------------------------------------------------------------------
// Pièces jointes du formulaire de contact
//
// Envoyées par n'importe quel visiteur : rangées à part, jamais servies
// publiquement (téléchargement réservé à l'admin connecté, voir
// /api/contact/attachments/[file]), en dehors de /public et du dossier images.
// ---------------------------------------------------------------------------
export const ATTACHMENT_DIR = process.env.ATTACHMENT_DIR || path.join(process.cwd(), "prisma", "contact-attachments");

export const MAX_ATTACHMENTS = 3;

export const ATTACHMENT_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export const ATTACHMENT_NAME_PATTERN = /^[a-f0-9]{32}\.(pdf|png|jpg|webp|docx)$/;
