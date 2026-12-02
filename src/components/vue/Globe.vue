<script setup lang="ts">
// Le globe des voyages, dessiné au stylo : on le fait tourner à la souris, au doigt ou aux flèches.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

type Pays = { code: string; nom: string; detail?: string; lon: number; lat: number; gauche?: boolean };
const props = defineProps<{ pays: Pays[] }>();

const toile = ref<HTMLCanvasElement | null>(null);
const choisi = ref<string | null>(null);
const pret = ref(false);

const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
const zoom = ref(1);

let rotation: [number, number] = [-props.pays[0].lon, -20];
let zoomAffiche = 1;
let cible: { lon: number; lat: number } | null = null;
let touche = false; // dès qu'on y touche, le globe ne tourne plus seul
let glisse: { x: number; y: number; id: number } | null = null;
let elan: [number, number] = [0, 0];
let visible = false;
let image = 0;
let cote = 0;
let monde: any = null;
let visites: any[] = [];
let motif: CanvasPattern | null = null;
let calme = false;
let guetteur: IntersectionObserver | null = null;
let mesure: ResizeObserver | null = null;

const graticule = geoGraticule10();
const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// Hachures au stylo pour les pays visités.
function hachures(ctx: CanvasRenderingContext2D) {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  const t = c.getContext('2d')!;
  t.fillStyle = '#dfe3fb';
  t.fillRect(0, 0, 8, 8);
  t.strokeStyle = '#2a3eb1';
  t.lineWidth = 1.6;
  t.beginPath();
  t.moveTo(-2, 10);
  t.lineTo(10, -2);
  t.moveTo(-2, 2);
  t.lineTo(2, -2);
  t.moveTo(6, 10);
  t.lineTo(10, 6);
  t.stroke();
  return ctx.createPattern(c, 'repeat');
}

function dessiner() {
  const el = toile.value;
  if (!el || !monde || !cote) return;
  const ctx = el.getContext('2d')!;
  const r = window.devicePixelRatio || 1;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, cote, cote);

  const rayon = (cote / 2 - 14) * zoomAffiche;
  const m = cote / 2;
  const projection = geoOrthographic().scale(rayon).translate([m, m]).rotate([rotation[0], rotation[1]]).clipAngle(90);
  const trace = geoPath(projection, ctx);

  // L'eau, éclairée d'en haut à gauche pour donner du volume.
  const ombre = ctx.createRadialGradient(m - rayon * 0.4, m - rayon * 0.45, rayon * 0.1, m, m, rayon);
  ombre.addColorStop(0, '#ffffff');
  ombre.addColorStop(0.7, '#f3f4fb');
  ombre.addColorStop(1, '#dcdfee');
  ctx.beginPath();
  trace({ type: 'Sphere' });
  ctx.fillStyle = ombre;
  ctx.fill();

  ctx.beginPath();
  trace(graticule);
  ctx.strokeStyle = 'rgb(42 62 177 / 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  trace(monde);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgb(22 22 26 / 0.45)';
  ctx.lineWidth = 0.8;
  ctx.lineJoin = 'round';
  ctx.stroke();

  motif ??= hachures(ctx);
  for (const p of visites) {
    ctx.beginPath();
    trace(p);
    ctx.fillStyle = motif ?? '#2a3eb1';
    ctx.fill();
    ctx.strokeStyle = '#2a3eb1';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.beginPath();
  trace({ type: 'Sphere' });
  ctx.strokeStyle = '#2a3eb1';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Un point et un nom par pays visible de ce côté du globe.
  const centre: [number, number] = [-rotation[0], -rotation[1]];
  ctx.font = "600 15px 'Host Grotesk Variable', system-ui, sans-serif";
  ctx.textBaseline = 'middle';
  for (const p of props.pays) {
    if (geoDistance([p.lon, p.lat], centre) > 1.4) continue;
    const xy = projection([p.lon, p.lat]);
    if (!xy) continue;
    const actif = p.code === choisi.value;
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], actif ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = '#e2474f';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.textAlign = p.gauche ? 'right' : 'left';
    const x = xy[0] + (p.gauche ? -12 : 12);
    ctx.strokeText(p.nom, x, xy[1]);
    ctx.fillStyle = '#16161a';
    ctx.fillText(p.nom, x, xy[1]);
  }
}

// Une image ; redemande la suivante seulement si quelque chose bouge encore.
function avancer() {
  image = 0;
  let bouge = false;

  if (cible) {
    const dl = ((((-cible.lon - rotation[0]) % 360) + 540) % 360) - 180;
    const dp = -cible.lat - rotation[1];
    const pas = calme ? 1 : 0.09;
    rotation = [rotation[0] + dl * pas, rotation[1] + dp * pas];
    if (Math.abs(dl) + Math.abs(dp) < 0.1) cible = null;
    else bouge = true;
  } else if (!glisse && Math.abs(elan[0]) + Math.abs(elan[1]) > 0.02) {
    rotation = [rotation[0] + elan[0], borner(rotation[1] + elan[1], -80, 80)];
    elan = [elan[0] * 0.94, elan[1] * 0.94];
    bouge = true;
  } else if (!touche && !calme) {
    rotation = [rotation[0] + 0.12, rotation[1]];
    bouge = true;
  }

  const dz = zoom.value - zoomAffiche;
  if (Math.abs(dz) > 0.004) {
    zoomAffiche += dz * (calme ? 1 : 0.12);
    bouge = true;
  } else zoomAffiche = zoom.value;

  dessiner();
  if (bouge && visible) relancer();
}

function relancer() {
  if (!image) image = requestAnimationFrame(avancer);
}

function aller(p: Pays) {
  touche = true;
  elan = [0, 0];
  choisi.value = p.code;
  cible = { lon: p.lon, lat: p.lat };
  zoom.value = Math.max(zoom.value, 2.2);
  relancer();
}

function zoomer(facteur: number) {
  touche = true;
  zoom.value = borner(zoom.value * facteur, ZOOM_MIN, ZOOM_MAX);
  relancer();
}

function prendre(e: PointerEvent) {
  touche = true;
  cible = null;
  elan = [0, 0];
  glisse = { x: e.clientX, y: e.clientY, id: e.pointerId };
  toile.value?.setPointerCapture(e.pointerId);
}

function tirer(e: PointerEvent) {
  if (!glisse || glisse.id !== e.pointerId) return;
  const k = 75 / ((cote / 2) * zoomAffiche);
  elan = [(e.clientX - glisse.x) * k, -(e.clientY - glisse.y) * k];
  rotation = [rotation[0] + elan[0], borner(rotation[1] + elan[1], -80, 80)];
  glisse = { x: e.clientX, y: e.clientY, id: e.pointerId };
  relancer();
}

function lacher() {
  glisse = null;
  if (calme) elan = [0, 0];
  relancer();
}

function touches(e: KeyboardEvent) {
  const pas = 12 / zoomAffiche;
  const sens: Record<string, [number, number]> = {
    ArrowLeft: [pas, 0],
    ArrowRight: [-pas, 0],
    ArrowUp: [0, -pas],
    ArrowDown: [0, pas],
  };
  if (e.key === '+' || e.key === '=') return zoomer(1.4);
  if (e.key === '-') return zoomer(1 / 1.4);
  const d = sens[e.key];
  if (!d) return;
  e.preventDefault();
  touche = true;
  cible = null;
  rotation = [rotation[0] + d[0], borner(rotation[1] + d[1], -80, 80)];
  relancer();
}

onMounted(async () => {
  calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { default: carte } = (await import('world-atlas/countries-110m.json')) as any;
  const tous = feature(carte, carte.objects.countries) as any;
  monde = tous;
  visites = props.pays.flatMap((p) => {
    const f = tous.features.find((x: any) => String(x.id) === p.code);
    if (!f) return [];
    if (f.geometry.type !== 'MultiPolygon') return [f];
    // Les territoires très éloignés (la Guyane pour la France) ne comptent pas comme visités.
    const proches = f.geometry.coordinates.filter(
      (c: any) => geoDistance(geoCentroid({ type: 'Polygon', coordinates: c }), [p.lon, p.lat]) < 1,
    );
    return [{ ...f, geometry: { type: 'MultiPolygon', coordinates: proches } }];
  });
  await document.fonts?.ready;

  const el = toile.value;
  if (!el) return;
  mesure = new ResizeObserver(() => {
    cote = el.clientWidth;
    const r = window.devicePixelRatio || 1;
    el.width = Math.round(cote * r);
    el.height = Math.round(cote * r);
    dessiner();
  });
  mesure.observe(el);
  guetteur = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) relancer();
  });
  guetteur.observe(el);
  pret.value = true;
});

onBeforeUnmount(() => {
  cancelAnimationFrame(image);
  mesure?.disconnect();
  guetteur?.disconnect();
});
</script>

<template>
  <div class="globe">
    <div class="globe__cadre">
      <canvas
        ref="toile"
        class="globe__toile"
        tabindex="0"
        role="img"
        :aria-label="`Globe terrestre. Pays visités : ${props.pays.map((p) => p.nom).join(', ')}. Flèches pour tourner, plus et moins pour zoomer.`"
        @pointerdown="prendre"
        @pointermove="tirer"
        @pointerup="lacher"
        @pointercancel="lacher"
        @keydown="touches"
      ></canvas>
      <div v-if="pret" class="globe__zoom">
        <button type="button" aria-label="Zoomer" :disabled="zoom >= ZOOM_MAX" @click="zoomer(1.4)">+</button>
        <button type="button" aria-label="Dézoomer" :disabled="zoom <= ZOOM_MIN" @click="zoomer(1 / 1.4)">−</button>
      </div>
    </div>
    <ul class="globe__pays" role="list">
      <li v-for="p in props.pays" :key="p.code">
        <button type="button" :aria-pressed="choisi === p.code" @click="aller(p)">
          <span class="globe__nom">{{ p.nom }}</span>
          <span v-if="p.detail" class="globe__detail">{{ p.detail }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.globe {
  display: grid;
  grid-template-columns: minmax(0, 560px) minmax(180px, 1fr);
  gap: 32px 48px;
  align-items: center;
}

.globe__cadre {
  position: relative;
}

.globe__toile {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 18px;
  cursor: grab;
  touch-action: pan-y; /* au doigt, la page défile toujours de haut en bas */
}

.globe__toile:active {
  cursor: grabbing;
}

.globe__zoom {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.globe__zoom button {
  width: 44px;
  height: 44px;
  border: 1px solid var(--filet);
  border-radius: 50%;
  background: var(--papier);
  font: 500 22px/1 var(--sans);
  color: var(--stylo);
  cursor: pointer;
}

.globe__zoom button:hover:not(:disabled) {
  border-color: var(--stylo);
}

.globe__zoom button:disabled {
  opacity: 0.4;
  cursor: default;
}

.globe__pays {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--filet);
}

.globe__pays button {
  width: 100%;
  min-height: 56px;
  padding: 12px 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 2px 16px;
  border: 0;
  border-bottom: 1px solid var(--filet);
  background: none;
  font: inherit;
  text-align: left;
  color: var(--encre);
  cursor: pointer;
}

.globe__pays button:hover,
.globe__pays button[aria-pressed='true'] {
  color: var(--stylo);
}

.globe__nom {
  font-size: 20px;
  font-weight: 500;
}

.globe__detail {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--gris);
}

@media (max-width: 1023px) {
  .globe {
    grid-template-columns: minmax(0, 560px);
  }
}
</style>
