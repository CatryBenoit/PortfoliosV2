<!-- PORTFOLIO_CONFIG
system: PRO
tech: Next.js, TypeScript, Prisma
color: #22d3ee
desc: Portfolio personnel en 3D : chaque projet est une planète en orbite, avec panneau d'administration et synchronisation automatique depuis GitHub.
visible: true
debloy: true
-->

# 🪐 Galactic Portfolio

Portfolio personnel en 3D sur le thème spatial : chaque projet est une planète en orbite autour d'un soleil, regroupée par système solaire (Pro / Perso / Scolaire). Construit avec **Next.js** et **React Three Fiber**, avec un panneau d'administration pour gérer les projets et une synchronisation automatique depuis GitHub.

## ✨ Fonctionnalités

- **Scène 3D interactive** (Three.js / React Three Fiber) : navigation à la souris, sélection de planète, caméra qui suit l'orbite, effet hyperespace lors des changements de système.
- **HUD spatial** : filtre par technologie, sélecteur de planètes, panneau de compétences, formulaire de contact (avec jusqu'à 3 pièces jointes), bouton de téléchargement du CV.
- **Panneau projet** : description et sections rédigées en **Markdown** (titres, listes, liens, tableaux, code… avec onglet Aperçu dans l'admin ; le HTML brut n'est jamais interprété), sections détaillées avec images, visionneuse plein écran (flèches ← →, Échap) et mode lecture qui centre le panneau en grand.
- **Orbites sans collision** : chaque planète reçoit son propre couloir d'orbite, calculé à partir de sa taille et de celle de sa lune ; le rayon saisi dans l'admin ne sert qu'à l'ordre (plus petit = plus proche du soleil). Les orbites des planètes **visibles** sont recalculées et enregistrées, système par système, après chaque enregistrement ou synchro GitHub (bouton « Recalculer les orbites » pour forcer).
- **Accessibilité** : mode épilepsie (désactive l'effet hyperespace) et mode dyslexie (police plus lisible), persistés en `localStorage`.
- **Panneau admin** (`/admin`, protégé par mot de passe) :
  - Créer une planète manuellement.
  - Modifier une planète existante (nom, système, tech, couleur, description, lien GitHub, visibilité, disponibilité du déploiement).
  - Synchroniser automatiquement les dépôts publics GitHub en planètes.
- **Visibilité par projet** : un booléen `visible` détermine si le projet apparaît sur le portfolio public — utile pour préparer un projet avant de le publier.
- **Statut de déploiement** : un booléen `debloy` active ou grise le bouton « Déployer » du panneau projet.

## 🛠️ Stack technique

- [Next.js 16](https://nextjs.org) (App Router, Turbopack) + React 19
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) / [drei](https://github.com/pmndrs/drei) / postprocessing
- [Prisma](https://www.prisma.io) + SQLite
- Tailwind CSS 4
- Server Actions pour toutes les opérations serveur (pas d'API routes séparées)

## 📦 Installation

```bash
npm install
```

Le script `postinstall` tente d'exécuter `prisma skills sync` (échoue silencieusement si indisponible, ce n'est pas bloquant).

### Variables d'environnement

Copiez `.env.example` en `.env` et complétez-le :

| Variable | Description |
|---|---|
| `DATABASE_URL` | Chemin de la base SQLite locale (ex: `file:./SQL.db`, résolu relativement au dossier `prisma/`). |
| `ADMIN_PASSWORD` | Mot de passe du panneau `/admin`. **Ne jamais préfixer par `NEXT_PUBLIC_`** : il doit rester côté serveur. |
| `GITHUB_TOKEN` | Personal Access Token GitHub (scope `public_repo` suffit) pour la synchro des dépôts. Reste côté serveur uniquement. |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Clé publique [Web3Forms](https://web3forms.com) pour le formulaire de contact (pas un secret, utilisée côté client). |

### Base de données

```bash
npx prisma migrate dev
```

Applique les migrations et génère le client Prisma. En développement, si `ADMIN_PASSWORD` change ou si la base est vide, seule cette commande est nécessaire (pas besoin de seed : la base démarre vide).

### Lancer le serveur de développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) pour le portfolio public, et [http://localhost:3000/admin](http://localhost:3000/admin) pour l'administration.

## 🔧 Panneau d'administration

Une fois connecté sur `/admin` :

- **Forger un projet manuel** : crée une planète « privée » (non liée à un dépôt GitHub).
- **Planètes en base** : liste tous les projets existants, avec un bouton **Modifier** pour éditer n'importe quel champ (y compris la visibilité et le statut de déploiement) sans passer par la synchro GitHub.
- **Sections détaillées** : dans le formulaire d'un projet, ajoutez autant de sections que voulu (raccourcis Contexte, Analyse, Pourquoi ce projet, Limites… ou titre libre), réordonnables, chacune avec du texte (ligne vide = nouveau paragraphe) et une image optionnelle (PNG/JPG/WEBP/GIF, 5 Mo max). Les images sont stockées dans `prisma/uploads/` (modifiable via `UPLOAD_DIR`) et servies par `/api/uploads/...`.
- **Importer nouveaux projets** : ajoute uniquement les dépôts GitHub absents de la base, sans modifier les planètes existantes.
- **Tout synchroniser** : récupère tous les dépôts publics du compte configuré et les transforme en planètes (créées ou mises à jour). La position orbitale et les sections détaillées d'un projet existant sont conservées entre deux synchros.

### Configurer un dépôt GitHub pour la synchro

Ajoutez un bloc commentaire dans le `README.md` du dépôt à synchroniser :

```markdown
<!-- PORTFOLIO_CONFIG
system: PRO
tech: Next.js, TypeScript, Prisma
color: #22d3ee
desc: Une courte description du projet.
visible: true
debloy: true
-->
```

Tous les champs sont optionnels et indépendants :

- `system` : `PRO`, `PERSO` ou `SCOLAIRE` (mis en majuscule automatiquement).
- `tech` : liste de technologies affichée sur la planète.
- `color` : couleur hexadécimale de l'atmosphère de la planète.
- `desc` : description affichée dans le panneau projet (sinon, la description du dépôt GitHub est utilisée).
- `visible` : `true` ou `false` — si absent, la valeur déjà en base n'est **pas** modifiée (donc pas de risque d'écraser un réglage fait depuis l'admin).
- `debloy` : `true` ou `false` — même logique que `visible`, contrôle l'activation du bouton « Déployer ».

## 🐳 Déploiement Docker

Une image est construite et publiée automatiquement sur `ghcr.io/catrybenoit/portfoliov2:latest` à chaque push sur `main` (voir `.github/workflows/docker-publish.yml`).

```bash
docker run -d \
  -p 3000:3000 \
  -e ADMIN_PASSWORD=... \
  -e GITHUB_TOKEN=... \
  -v portfolio_db:/app/prisma \
  ghcr.io/catrybenoit/portfoliov2:latest
```

Le conteneur exécute `prisma db push` au démarrage pour créer le schéma si la base est absente, sans jamais écraser les données existantes. Montez un volume sur `/app/prisma` pour conserver les données (planètes, messages de contact, images des sections, pièces jointes de contact) entre les redéploiements.

Les pièces jointes du formulaire de contact ne passent pas par Web3Forms (fonction payante) : elles sont stockées dans `prisma/contact-attachments/` (modifiable via `ATTACHMENT_DIR`) et le mail reçu contient des liens de téléchargement qui ne fonctionnent qu'une fois connecté sur `/admin`.

## 📁 Structure du projet

```
src/app/
├── page.tsx                 # Portfolio public (scène 3D)
├── admin/
│   ├── page.tsx              # Panneau d'administration
│   └── components/           # HUD, panneaux, scène 3D (Planet, Soleil, HyperSpace...)
├── actions.ts                 # Server Actions (auth admin, CRUD projets, synchro GitHub)
└── lib/prisma.ts              # Instance Prisma partagée
prisma/schema.prisma           # Modèle de données (Project, Message)
```

## 👤 Auteur

Benoît Catry
