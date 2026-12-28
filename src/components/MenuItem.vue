<script setup lang="ts">
import Icon from "./primitives/Icon.vue";
import { ref } from "vue";
import { useRouter } from "vue-router";

defineProps<{
  name?: string;
  to?: string;
  hint?: string;
  detail?: string;
  artwork?: string;
  disabled?: boolean;
}>();

const router = useRouter();
const hover = ref(false);
const touch = ref(false);

function tap(): void {
  touch.value = true;
}
</script>

<template>
  <button
    type="button"
    :class="{ 'menu-item': true, hover, touch }"
    :data-art="artwork"
    :disabled="disabled"
    @click="to ? router.push(to) : undefined"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    @focus="hover = true"
    @blur="hover = false"
    @touchstart.passive="tap"
    @touchcancel="touch = false"
    @touchend="touch = false"
  >
    <div class="menu-image lab-art" aria-hidden="true">
      <slot :hover="hover" :touch="touch"></slot>
    </div>
    <div :class="{ 'menu-text': true, hover, touch }">
      <span class="menu-name">{{ name }}</span>
      <Icon v-if="!disabled" name="arrow-right" :size="18" class="menu-arrow" />
      <span v-if="detail && !hint" class="menu-hint">{{ detail }}</span>
      <span v-if="hint" class="menu-hint">{{ hint }}</span>
    </div>
  </button>
</template>

<style scoped>
.menu-item {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-height: var(--min-touch-target);
  border: none;
  background: var(--panel-surface);
  color: inherit;
  text-align: left;
  font: inherit;
  padding: 0;
  cursor: pointer;
  border-radius: inherit;
  touch-action: manipulation;
  transition: background-color var(--motion-duration-medium) var(--motion-easing-standard);
}
.menu-image {
  flex: 1;
  padding: 0.8rem;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--accent) 10%, var(--paper)),
    color-mix(in srgb, var(--accent) 4%, var(--paper))
  );
}
.menu-image > :deep(svg) {
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  transition: transform 0.48s var(--motion-easing-out);
}
.menu-text {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--spacing-xs);
  padding: 1.05rem 1.15rem 1.2rem;
  font: var(--md-sys-typescale-title-medium);
  line-height: 1.28;
}
.menu-name {
  font-size: 1.125rem;
  font-weight: 650;
  letter-spacing: -0.025em;
}
.menu-hint {
  grid-column: 1/-1;
  font: var(--md-sys-typescale-body-small);
  color: var(--md-sys-color-on-surface-variant);
}
.menu-arrow {
  color: var(--md-sys-color-primary);
  transition: transform 0.32s var(--motion-easing-out);
}
.menu-item.hover:enabled .menu-arrow {
  transform: translateX(2px);
}
.menu-item:is(.hover, .touch):enabled .menu-image > :deep(svg) {
  transform: translateY(-1px) scale(1.012);
}
.menu-item.hover:enabled .menu-name {
  color: var(--md-sys-color-primary);
}
.menu-item:focus-visible {
  outline: 3px solid var(--md-sys-color-primary);
  outline-offset: -3px;
}
.menu-item:disabled {
  cursor: default;
  color: var(--md-sys-color-on-surface-variant);
}
.menu-item:disabled .menu-image {
  filter: grayscale(0.95);
}
@container landing (max-width:44rem) {
  .menu-text {
    padding: 0.85rem;
  }
  .menu-name {
    font-size: 1rem;
  }
  .menu-arrow {
    display: none;
  }
  .menu-text {
    grid-template-columns: 1fr;
  }
}
@container landing (max-width:30rem) {
  .menu-text {
    padding: 0.75rem;
    min-height: 4.7rem;
    align-content: center;
  }
  .menu-name {
    font-size: 0.94rem;
  }
  .menu-hint {
    font-size: 0.78rem;
    line-height: 1.3;
  }
  .menu-image {
    padding: var(--spacing-xs);
  }
}
@media (hover: none) {
  .menu-item {
    user-select: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .menu-item:is(.hover, .touch):enabled .menu-image > :deep(svg),
  .menu-item.hover:enabled .menu-arrow {
    transform: none;
  }
}
</style>
