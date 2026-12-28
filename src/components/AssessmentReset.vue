<template>
  <div v-if="hasAnswers" class="assessment-reset">
    <p id="assessment-hint" aria-live="polite">
      {{
        confirming
          ? "Alle antwoorden in dit tabblad wissen?"
          : "Eerdere antwoorden zijn nog actief in dit tabblad."
      }}
    </p>
    <div class="assessment-actions">
      <Button
        v-if="confirming"
        ref="keep"
        variant="text"
        size="sm"
        @click="cancel"
        @keydown.esc="cancel"
        >Annuleren</Button
      >
      <Button
        ref="action"
        size="sm"
        :variant="confirming ? 'primary' : 'outlined'"
        aria-describedby="assessment-hint"
        @click="start"
        @keydown.esc="cancel"
      >
        <template #leading><Icon name="restart" :size="16" /></template>
        {{ confirming ? "Wis en start opnieuw" : "Nieuwe beoordeling" }}
      </Button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import { useQuestionnaireStore } from "../store/questionnaireStore";
import { clearFlowTrail } from "../lib/flow-trail";
import { clearStoredRedirectTrail } from "../lib/redirect-trail";
import Button from "./primitives/Button.vue";
import Icon from "./primitives/Icon.vue";

const router = useRouter();
const store = useQuestionnaireStore();
const hasAnswers = computed(() =>
  Object.values(store.answers).some((answers) => Object.keys(answers).length > 0),
);
const confirming = ref(false);
const action = useTemplateRef<InstanceType<typeof Button>>("action");
const keep = useTemplateRef<InstanceType<typeof Button>>("keep");

async function cancel() {
  confirming.value = false;
  await nextTick();
  action.value?.$el.focus();
}
async function start() {
  if (!confirming.value) {
    confirming.value = true;
    await nextTick();
    keep.value?.$el.focus();
    return;
  }
  for (const id of Object.keys(store.answers)) store.clearAnswers(id);
  clearStoredRedirectTrail();
  clearFlowTrail();
  confirming.value = false;
  if (router.currentRoute.value.path !== "/") await router.push("/");
  await nextTick();
  document.querySelector<HTMLElement>(".landing-template__title")?.focus();
}
</script>
<style scoped>
.assessment-reset {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-xs) var(--spacing-md);
  margin: 0 0 var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--md-sys-shape-corner-medium);
  background: var(--panel-surface);
  box-shadow: 0 0 0 1px var(--panel-line);
}
.assessment-reset p {
  margin: 0;
  font: var(--md-sys-typescale-body-small);
}
.assessment-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
}
@media (max-width: 37.5rem) {
  .assessment-reset {
    padding-block: var(--spacing-md);
  }
}
</style>
