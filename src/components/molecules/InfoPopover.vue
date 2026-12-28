<template>
  <teleport to="body">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      v-if="activeOptionId"
      ref="popoverRef"
      class="info-popover"
      :id="`option-info-${activeOptionId}`"
      :style="normalizedStyle"
      role="dialog"
      aria-label="Meer informatie"
      tabindex="-1"
      @mouseenter="emit('cancelClose')"
      @mouseleave="emit('scheduleClose')"
      @focusin="emit('cancelClose')"
      @focusout="emit('scheduleClose')"
    >
      <!-- eslint-disable vue/no-v-html -- sanitized Markdown from compiled YAML -->
      <div class="info-popover__body">
        <strong class="info-popover__heading">Toelichting</strong>
        <div v-html="html" />
      </div>
      <!-- eslint-enable vue/no-v-html -->
      <IconButton
        class="info-popover__close-action"
        data-testid="info-popover-close"
        icon="x"
        size="sm"
        aria-label="Informatie sluiten"
        @click="emit('close')"
      />
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import IconButton from "../primitives/IconButton.vue";
import type { PopoverStyle } from "../../types";
import type { StyleValue } from "vue";

const props = defineProps<{
  activeOptionId: string | null;
  focusOnOpen: boolean;
  html: string;
  popoverStyle: PopoverStyle;
}>();

const emit = defineEmits<{
  cancelClose: [];
  scheduleClose: [];
  close: [];
}>();

const normalizedStyle = computed(() => props.popoverStyle as StyleValue);
const popoverRef = ref<HTMLElement | null>(null);

watch(
  () => [props.activeOptionId, props.focusOnOpen] as const,
  ([activeOptionId, focusOnOpen]) => {
    if (!activeOptionId || !focusOnOpen) return;
    void nextTick(() => {
      popoverRef.value?.focus({ preventScroll: true });
    });
  },
  { immediate: true },
);
</script>

<style scoped>
.info-popover {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  width: 100%;
  max-width: 300px;
  max-height: 300px;
  padding: var(--spacing-xs);
  border: 1px solid var(--panel-line);
  overscroll-behavior: contain;
  border-radius: var(--md-sys-shape-corner-medium);
  background-color: var(--panel-surface, var(--md-sys-color-surface));
  box-shadow: var(--panel-raised), var(--md-sys-elevation-2);
  color: var(--md-sys-color-on-surface);
  font: var(--md-sys-typescale-body-small);
  opacity: 0;
  overflow: hidden;
  pointer-events: auto;
  text-align: left;
  line-height: 1.55;
  visibility: hidden;
  z-index: 1000;
}

.info-popover__close-action {
  align-self: start;
}
.info-popover__body {
  overflow: auto;
  overscroll-behavior: contain;
  overflow-wrap: anywhere;
  padding: 0.65rem 0.1rem 0.7rem 0.8rem;
}
.info-popover__heading {
  display: block;
  color: var(--md-sys-color-primary);
  font-weight: 650;
  margin-bottom: var(--spacing-xs);
}
.info-popover__body :deep(p) {
  margin: 0;
}
.info-popover__body :deep(p + p) {
  margin-top: var(--spacing-sm);
}
@media (prefers-reduced-motion: no-preference) {
  .info-popover {
    animation: reveal-detail 160ms var(--motion-easing-out);
  }
}
@keyframes reveal-detail {
  from {
    transform: translateY(3px) scale(0.985);
  }
}
</style>
