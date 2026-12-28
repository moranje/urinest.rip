<template>
  <div v-if="checklistItems.length > 0" class="result-section contraindications-section">
    <div class="check-heading">
      <h2 class="section-title">Contra-indicaties uitsluiten</h2>
      <span class="check-count" aria-live="polite"
        >{{ checkedKeys.length }} van {{ checklistItems.length }} uitgesloten</span
      >
    </div>
    <div class="check-progress" aria-hidden="true">
      <span :style="{ transform: 'scaleX(' + checkedKeys.length / checklistItems.length + ')' }" />
    </div>
    <div class="checklist">
      <div
        v-for="item in checklistItems"
        :key="item.key"
        class="checklist-item"
        :class="{ 'checklist-item--checked': isChecked(item.key) }"
      >
        <Checkbox
          :id="item.inputId"
          :model-value="isChecked(item.key)"
          :label="`Uitgesloten – ${item.text}`"
          @update:model-value="setChecked(item.key, $event)"
        />
      </div>
    </div>
  </div>

  <Card
    v-if="allChecked && treatmentText"
    class="treatment-section"
    variant="accent"
    aria-live="polite"
  >
    <h2 class="section-title">Behandeling</h2>
    <p>{{ treatmentText }}</p>
  </Card>
  <Notice
    v-else-if="!allChecked && treatmentText"
    class="contraindication-notice"
    variant="info"
    title="Controle nodig"
    role="status"
  >
    <p>
      Vink alleen aan wat je hebt uitgesloten. Bij twijfel of een contra-indicatie kies je geen
      standaardbehandeling.
    </p>
  </Notice>
  <p v-if="treatmentText" class="sr-only" aria-live="polite">{{ treatmentStatusMessage }}</p>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Notice from "../molecules/Notice.vue";
import Card from "../primitives/Card.vue";
import Checkbox from "../primitives/Checkbox.vue";
import type { Contraindication } from "../../types";

type ChecklistItem = Contraindication & {
  key: string;
  inputId: string;
};

const props = withDefaults(
  defineProps<{
    contraindications?: readonly Contraindication[];
    treatment?: string;
  }>(),
  {
    contraindications: () => [],
    treatment: "",
  },
);

const checkedKeys = ref<string[]>([]);

const checklistItems = computed<ChecklistItem[]>(() =>
  props.contraindications
    .filter((item) => item && typeof item.text === "string" && item.text.trim().length > 0)
    .map((item, index) => {
      const key = item.id || `contraindication-${index}`;
      return {
        ...item,
        key,
        inputId: `ci-check-${key}`,
      };
    }),
);

const treatmentText = computed(() => props.treatment.trim());

const allChecked = computed(() => {
  if (checklistItems.value.length === 0) return true;
  return checklistItems.value.every((item) => checkedKeys.value.includes(item.key));
});

const treatmentStatusMessage = computed(() => {
  if (!treatmentText.value) return "";
  return allChecked.value
    ? "Behandeling beschikbaar na controle van contra-indicaties."
    : "Behandeling verborgen tot alle contra-indicaties zijn gecontroleerd.";
});

function isChecked(key: string): boolean {
  return checkedKeys.value.includes(key);
}

function setChecked(key: string, checked: boolean): void {
  if (checked) {
    if (!checkedKeys.value.includes(key)) {
      checkedKeys.value = [...checkedKeys.value, key];
    }
    return;
  }
  checkedKeys.value = checkedKeys.value.filter((currentKey) => currentKey !== key);
}

watch([checklistItems, treatmentText], () => {
  checkedKeys.value = [];
});

defineExpose({ allChecked });
</script>

<style scoped>
.result-section {
  padding: 0;
}

.section-title {
  margin-top: 0;
  margin-bottom: var(--spacing-sm);
  color: var(--md-sys-color-primary);
  font: var(--md-sys-typescale-title-medium);
}

.result-section p {
  margin: 0;
  font: var(--md-sys-typescale-body-large);
  line-height: 1.6;
}

.treatment-section p {
  margin: 0;
  font: var(--md-sys-typescale-body-large);
  line-height: 1.6;
}

.contraindications-section {
  background: none;
}

.checklist {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.checklist-item {
  min-height: var(--min-touch-target);
  padding: var(--spacing-xs) 0;
}

.checklist-item :deep(.checkbox-field__label) {
  transition: color var(--motion-duration-long) var(--motion-easing-standard);
}

.checklist-item--checked :deep(.checkbox-field__label) {
  color: var(--md-sys-color-on-surface-variant);
}

.check-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  column-gap: var(--spacing-sm);
}
.check-count {
  color: var(--md-sys-color-on-surface-variant);
  font: var(--md-sys-typescale-body-small);
  font-variant-numeric: tabular-nums;
}
.treatment-section {
  animation: motion-enter-up var(--motion-duration-medium) var(--motion-easing-out);
}
.check-progress {
  height: 3px;
  overflow: hidden;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--panel-line);
  margin: var(--spacing-xs) 0 var(--spacing-sm);
}
.check-progress span {
  display: block;
  background: var(--md-sys-color-primary);
  height: 100%;
  transform-origin: left;
  transition: transform var(--motion-duration-long) var(--motion-easing-out);
}
</style>
