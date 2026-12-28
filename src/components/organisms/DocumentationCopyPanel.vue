<template>
  <section v-if="trimmedText" class="result-section documentation-section">
    <h2 class="section-title">Documenteer (voor EPD)</h2>
    <p class="documentation-note">
      Controleer de concepttekst en pas dosering en afspraken aan voor deze patiënt.
    </p>
    <Card class="documentation-content" variant="outlined">
      <pre class="documentation-text">{{ trimmedText }}</pre>
      <CopyAction
        class="documentation-copy-action"
        :text="trimmedText"
        label="Kopieer"
        @copied="emit('copied')"
        @error="emit('error', $event)"
      />
    </Card>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import CopyAction from "../molecules/CopyAction.vue";
import Card from "../primitives/Card.vue";

const props = defineProps<{
  text: string;
}>();

const emit = defineEmits<{
  copied: [];
  error: [error: unknown];
}>();

const trimmedText = computed(() => props.text.trim());
</script>

<style scoped>
.section-title {
  margin-top: 0;
  margin-bottom: var(--spacing-sm);
  color: var(--md-sys-color-primary);
  font: var(--md-sys-typescale-title-medium);
}

.documentation-content {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.documentation-text {
  flex-grow: 1;
  min-width: 0;
  margin: 0;
  color: var(--md-sys-color-on-surface-variant);
  font: var(--md-sys-typescale-body-medium);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.documentation-copy-action {
  flex-shrink: 0;
  min-inline-size: 9.5rem;
}

@container result-main (max-width: 30rem) {
  .documentation-content {
    flex-direction: column;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm);
  }

  .documentation-copy-action {
    width: 100%;
  }
}

.documentation-note {
  font: var(--md-sys-typescale-body-small);
  margin: 0 0 var(--spacing-sm);
  color: var(--md-sys-color-on-surface-variant);
}
@media (prefers-reduced-motion: no-preference) {
  .documentation-section {
    animation: motion-enter-up var(--motion-duration-medium) var(--motion-easing-out);
  }
}
</style>
