<script setup lang="ts">
// L'adresse e-mail : un clic la copie (sans JS, c'est un simple lien mailto).
import { ref } from 'vue';

const props = defineProps<{ email: string }>();
const copiee = ref(false);
let minuteur: ReturnType<typeof setTimeout> | undefined;

async function copier(e: MouseEvent) {
  if (!navigator.clipboard) return; // laisse le mailto faire son travail
  e.preventDefault();
  try {
    await navigator.clipboard.writeText(props.email);
    copiee.value = true;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => (copiee.value = false), 2400);
  } catch {
    window.location.href = `mailto:${props.email}`;
  }
}
</script>

<template>
  <span class="copier">
    <a class="copier__adresse" :href="`mailto:${props.email}`" title="Copier l’adresse" @click="copier">{{
      props.email
    }}</a>
    <span class="copier__note" aria-live="polite">{{ copiee ? 'copiée !' : '' }}</span>
  </span>
</template>

<style scoped>
.copier {
  position: relative;
  display: inline-flex;
}

.copier__adresse {
  font-family: var(--mono);
  font-size: 14px;
  color: var(--gris);
  text-decoration: none;
}

.copier__adresse:hover {
  color: var(--stylo);
  text-decoration: underline;
}

.copier__note {
  position: absolute;
  left: 100%;
  top: -14px;
  margin-left: 8px;
  white-space: nowrap;
  font-family: var(--main);
  font-size: 26px;
  line-height: 1;
  color: var(--stylo);
  transform: rotate(-6deg);
  pointer-events: none;
}
</style>
