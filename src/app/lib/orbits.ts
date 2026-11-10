// Placement des planètes sur des orbites sans collision possible.
//
// Chaque planète tourne à une vitesse angulaire différente (0.5 / rayon) :
// deux planètes sur des orbites trop proches finissent forcément par se
// rattraper, quel que soit leur angle de départ. La seule garantie est donc
// de donner à chacune son propre "couloir" : l'orbite N est placée à
// rayon(N-1) + encombrement(N-1) + encombrement(N) + marge, où
// l'encombrement est le rayon de la planète, ou la portée de sa lune si
// elle en a une. Les couloirs ne se chevauchent jamais, les planètes non plus.
//
// Utilisé côté serveur (actions.ts : positions enregistrées en base après
// chaque modification, planètes visibles uniquement) et côté client
// (page.tsx : vue filtrée par techno, qui mélange plusieurs systèmes).

const SUN_RADIUS = 3.5; // halo du soleil (voir Soleil.tsx)
const SUN_CLEARANCE = 2; // espace libre entre le halo et la première orbite
const PLANET_RADIUS = 1.6; // taille d'une planète sélectionnée (la plus grande, voir Planet.tsx)
const LANE_MARGIN = 1.2; // espace libre entre deux couloirs voisins

export type MoonConfig = {
  size: number;
  distance: number; // distance au centre de la planète
  speed: number;
  startAngle: number;
  lightness: number; // nuance de gris
};

// Générateur pseudo-aléatoire initialisé par l'id du projet (mulberry32) :
// une planète garde la même lune d'un chargement à l'autre, et le calcul des
// orbites connaît exactement la portée de cette lune.
function seededRandom(key: string | number) {
  let h = 2166136261;
  for (const char of String(key)) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getMoonConfig(key: string | number): MoonConfig | null {
  const random = seededRandom(key);
  if (random() <= 0.7) return null;
  return {
    size: 0.1 + random() * 0.2,
    distance: 2 + random() * 0.8,
    speed: (random() > 0.5 ? 1 : -1) * (0.5 + random()),
    startAngle: random() * Math.PI * 2,
    lightness: 0.3 + random() * 0.4,
  };
}

function footprint(key: string | number) {
  const moon = getMoonConfig(key);
  return moon ? Math.max(PLANET_RADIUS, moon.distance + moon.size) : PLANET_RADIUS;
}

// Réattribue un rayon d'orbite à chaque planète affichée. Le rayon enregistré
// en base ne sert plus qu'à l'ordre (plus petit = plus proche du soleil) et
// l'angle de départ est conservé.
export function layoutOrbits<T extends { id: string | number; pos: [number, number, number] }>(planets: T[]): T[] {
  const sorted = [...planets].sort(
    (a, b) => Math.hypot(a.pos[0], a.pos[2]) - Math.hypot(b.pos[0], b.pos[2]) || String(a.id).localeCompare(String(b.id))
  );

  let previousRadius = SUN_RADIUS + SUN_CLEARANCE;
  let previousFootprint = 0;

  return sorted.map((planet) => {
    const size = footprint(planet.id);
    const radius = previousRadius + previousFootprint + size + (previousFootprint ? LANE_MARGIN : 0);
    previousRadius = radius;
    previousFootprint = size;

    const angle = Math.atan2(planet.pos[2], planet.pos[0]);
    return {
      ...planet,
      pos: [Math.cos(angle) * radius, planet.pos[1], Math.sin(angle) * radius] as [number, number, number],
    };
  });
}
