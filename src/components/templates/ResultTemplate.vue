<template>
  <div class="result-template">
    <section class="result-template__main" aria-label="Resultaat">
      <div
        v-if="isLoading"
        class="result-template__content"
        aria-busy="true"
        aria-label="Resultaat laden"
      >
        <div class="result-template__section">
          <Skeleton variant="badge" />
          <Skeleton variant="title" />
          <Skeleton variant="line" />
          <Skeleton variant="line" />
          <Skeleton variant="short" />
        </div>
        <div class="result-template__section">
          <Skeleton variant="title" width="50%" />
          <Skeleton variant="line" />
          <Skeleton variant="short" />
        </div>
      </div>

      <Notice
        v-else-if="error"
        class="result-template__error"
        variant="error"
        title="Resultaat niet gevonden"
        title-tag="h1"
        role="alert"
      >
        <p>{{ error }}</p>
      </Notice>

      <div v-else-if="result" class="result-template__content">
        <ResultSectionList :result="result">
          <template #after-additional>
            <ContraindicationGate
              ref="gate"
              :contraindications="result.contraindications"
              :treatment="result.treatment"
            />
          </template>

          <DocumentationCopyPanel
            v-if="!result.contraindications?.length || gate?.allChecked"
            :text="documentation"
            @copied="emit('documentationCopied')"
            @error="emit('documentationError', $event)"
          />
        </ResultSectionList>
        <slot name="assessment" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useTemplateRef } from "vue";
import ContraindicationGate from "../organisms/ContraindicationGate.vue";
import DocumentationCopyPanel from "../organisms/DocumentationCopyPanel.vue";
import ResultSectionList from "../organisms/ResultSectionList.vue";
import Notice from "../molecules/Notice.vue";
import Skeleton from "../primitives/Skeleton.vue";
import type { ResultData } from "../../types";

const gate = useTemplateRef<InstanceType<typeof ContraindicationGate>>("gate");

withDefaults(
  defineProps<{
    isLoading: boolean;
    error?: string | null;
    result?: ResultData | null;
    documentation?: string;
  }>(),
  {
    error: null,
    result: null,
    documentation: "",
  },
);

const emit = defineEmits<{
  documentationCopied: [];
  documentationError: [error: unknown];
}>();
</script>

<style scoped>
.result-template {
  display: flex;
  flex-direction: column;
}

.result-template__main {
  width: 100%;
  max-width: var(--layout-content-max-width);
  flex: 1;
  box-sizing: border-box;
  padding: var(--spacing-lg) var(--spacing-md);
  margin: 0 auto;
  contain: layout style paint;
  container-type: inline-size;
  container-name: result-main;
}

.result-template__content {
  width: 100%;
  max-width: 45rem;
  margin-inline: auto;
  padding: clamp(1rem, 4cqi, 2rem);
  background: var(--panel-surface);
  border-radius: 1.25rem;
  box-shadow: var(--panel-shadow);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  animation: motion-enter-up var(--motion-duration-medium) var(--motion-easing-out);
}

.result-template__content[aria-busy="true"] {
  animation-delay: 120ms;
  animation-fill-mode: backwards;
}

.result-template__section {
  padding: 0;
}

.result-template__error {
  width: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .result-template__content {
    animation: none;
  }
}

@container result-main (max-width: 37.5rem) {
  .result-template__main {
    padding: var(--spacing-sm);
  }

  .result-template__content {
    gap: var(--spacing-md);
  }
}

.result-template__content :deep(.section-title) {
  font-weight: 650;
  letter-spacing: -0.015em;
  line-height: 1.4;
}
.result-template__content :deep(.result-heading) {
  font-size: clamp(1.45rem, 4cqi, 1.9rem);
  font-weight: 670;
  line-height: 1.23;
  letter-spacing: -0.035em;
}
.result-template__content :deep(.result-section--title) {
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--panel-line);
}
.result-template__content :deep(.result-description) {
  margin-top: var(--spacing-sm);
}
.result-template__content :deep(.sources-list li) {
  min-inline-size: 0;
}
</style>
