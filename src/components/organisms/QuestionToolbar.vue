<template>
  <div class="question-toolbar">
    <span class="question-toolbar__spacer"><slot /></span>
    <IconButton
      v-if="canRestart"
      class="question-toolbar__restart"
      icon="restart"
      aria-label="Opnieuw beginnen"
      @click="emit('restart')"
    />
  </div>
</template>

<script setup lang="ts">
import IconButton from "../primitives/IconButton.vue";

defineProps<{
  canRestart: boolean;
}>();

const emit = defineEmits<{
  restart: [];
}>();
</script>

<style scoped>
.question-toolbar {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-sm);
}

.question-toolbar__spacer {
  flex: 1;
}

.question-toolbar__spacer {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  color: var(--md-sys-color-primary);
  font: var(--md-sys-typescale-title-small);
  font-weight: 650;
}
.question-toolbar {
  min-height: var(--min-touch-target);
  margin-top: calc(-1 * var(--spacing-sm));
}
</style>
