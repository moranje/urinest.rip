<template>
  <component :is="tag" class="card" :class="[`card--${variant}`]">
    <slot />
  </component>
</template>

<script setup lang="ts">
type Variant = "plain" | "elevated" | "outlined" | "accent";
type CardTag = "div" | "section" | "article";

withDefaults(
  defineProps<{
    variant?: Variant;
    tag?: CardTag;
  }>(),
  { variant: "plain", tag: "div" },
);
</script>

<style scoped>
.card {
  background: var(--md-sys-color-surface-container-low);
  border: 0;
  border-radius: var(--md-sys-shape-corner-medium);
  color: var(--md-sys-color-on-surface);
  overflow: hidden;
  padding: var(--spacing-md);
}

.card--plain {
  background: var(--md-sys-color-surface-container-low);
}

.card--elevated {
  background: var(--panel-surface);
  border-radius: 1.25rem;
  box-shadow: var(--panel-shadow);
}

.card--outlined {
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--panel-line);
}

.card--accent {
  background: color-mix(in srgb, var(--md-sys-color-primary) 7%, var(--panel-surface));
  padding-block: clamp(16px, 2.5vw, 24px);
  padding-inline: clamp(20px, 3vw, 28px);
  box-shadow: inset 4px 0 0 var(--md-sys-color-primary);
}
</style>
