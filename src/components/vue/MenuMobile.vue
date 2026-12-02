<script setup lang="ts">
// Menu plein écran du mobile. Hydraté seulement sous 760 px (client:media).
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

type Lien = { href: string; label: string; actif: boolean };

const props = defineProps<{ liens: Lien[]; version: string; email: string }>();

const ouvert = ref(false);
const bouton = ref<HTMLButtonElement | null>(null);
const panneau = ref<HTMLElement | null>(null);

function fermer() {
  ouvert.value = false;
}

function echap(e: KeyboardEvent) {
  if (e.key === 'Escape' && ouvert.value) {
    fermer();
    bouton.value?.focus();
  }
}

watch(ouvert, (v) => {
  document.documentElement.style.overflow = v ? 'hidden' : '';
  if (v) requestAnimationFrame(() => panneau.value?.querySelector<HTMLElement>('a')?.focus());
});

onMounted(() => document.addEventListener('keydown', echap));
onBeforeUnmount(() => {
  document.removeEventListener('keydown', echap);
  document.documentElement.style.overflow = '';
});
</script>

<template>
  <div class="menu">
    <button
      ref="bouton"
      type="button"
      class="menu__bouton"
      aria-controls="menu-mobile"
      :aria-expanded="ouvert"
      @click="ouvert = !ouvert"
    >
      {{ ouvert ? 'Fermer' : 'Menu' }}
    </button>
    <nav v-if="ouvert" id="menu-mobile" ref="panneau" class="menu__panneau" aria-label="Navigation principale">
      <ul>
        <li v-for="l in props.liens" :key="l.href">
          <a :href="l.href" :aria-current="l.actif ? 'page' : undefined" @click="fermer">{{ l.label }}</a>
        </li>
      </ul>
      <p class="menu__pied">
        <span>v{{ props.version }}</span>
        <a :href="`mailto:${props.email}`">{{ props.email }}</a>
      </p>
    </nav>
  </div>
</template>

<style scoped>
.menu__bouton {
  appearance: none;
  border: 0;
  background: transparent;
  min-height: 44px;
  padding: 0 14px;
  margin-right: -14px;
  font: inherit;
  font-size: 16px;
  font-weight: 500;
  color: var(--encre);
  cursor: pointer;
}

.menu__panneau {
  position: fixed;
  z-index: 30;
  inset: 64px 0 0 0;
  overflow-y: auto;
  background: var(--papier);
  padding: 24px 20px 32px 46px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.menu__panneau::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 23px;
  width: 2px;
  background: var(--marge);
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

li a {
  display: block;
  padding: 10px 0;
  font-size: 34px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--encre);
  text-decoration: none;
}

li a[aria-current='page'] {
  color: var(--stylo);
}

.menu__pied {
  margin: 32px 0 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--gris);
}
</style>
