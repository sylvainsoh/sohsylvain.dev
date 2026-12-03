<script setup lang="ts">
// Le « v7.2 » de l'en-tête : un clic explique la numérotation, comme une note glissée dans le cahier.
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{
  version: string;
  explication: string;
  lienChangelog: string;
  idBulle?: string;
}>();

const ouvert = ref(false);
const racine = ref<HTMLElement | null>(null);
const bulleId = props.idBulle ?? 'bulle-version';

function basculer() {
  ouvert.value = !ouvert.value;
}

function clicDehors(e: MouseEvent) {
  if (ouvert.value && racine.value && !racine.value.contains(e.target as Node)) ouvert.value = false;
}

function echap(e: KeyboardEvent) {
  if (e.key === 'Escape' && ouvert.value) {
    ouvert.value = false;
    racine.value?.querySelector('button')?.focus();
  }
}

onMounted(() => {
  document.addEventListener('click', clicDehors);
  document.addEventListener('keydown', echap);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', clicDehors);
  document.removeEventListener('keydown', echap);
});
</script>

<template>
  <span ref="racine" class="badge">
    <button
      type="button"
      class="badge__bouton"
      :aria-expanded="ouvert"
      :aria-controls="bulleId"
      @click="basculer"
    >
      <span class="sr-only">Version </span>v{{ props.version }}
    </button>
    <span v-if="ouvert" :id="bulleId" class="badge__bulle" role="note">
      <span class="badge__main">{{ props.explication }}</span>
      <span class="badge__regle">v1 = 2020, mon premier vrai poste. Avant, c’était la v0.</span>
      <a class="badge__lien" :href="props.lienChangelog">Lire le changelog</a>
    </span>
  </span>
</template>

<style scoped>
.badge {
  position: relative;
  display: inline-flex;
}

.badge__bouton {
  appearance: none;
  border: 0;
  background: none;
  padding: 6px 4px;
  margin: -6px -4px;
  font: inherit;
  font-family: var(--mono);
  font-size: 14px;
  color: var(--gris);
  cursor: help;
  text-decoration: underline dotted 1px;
  text-underline-offset: 4px;
}

.badge__bouton:hover,
.badge__bouton[aria-expanded='true'] {
  color: var(--stylo);
}

.badge__bulle {
  position: absolute;
  z-index: 20;
  top: calc(100% + 14px);
  left: -12px;
  width: min(280px, 80vw);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px 14px;
  background: var(--papier);
  border: 1px solid var(--filet);
  border-left: 2px solid var(--marge);
  box-shadow: 0 10px 30px -12px rgb(22 22 26 / 0.25);
  transform: rotate(-0.6deg);
}

.badge__main {
  font-family: var(--main);
  font-size: 26px;
  line-height: 1;
  color: var(--stylo);
}

.badge__regle {
  font-size: 14px;
  line-height: 1.45;
  color: var(--encre-2);
}

.badge__lien {
  font-size: 14px;
  font-weight: 500;
}
</style>
