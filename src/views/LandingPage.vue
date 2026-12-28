<template>
  <LandingTemplate
    :items="questionnaireStore.questionnaireList"
    :icon-keys="landingIconKeys"
    title="Beslishulp urineonderzoek"
    :unavailable-ids="unavailableIds"
    label="Beslishulp urineonderzoek"
    secondary-heading="Bekende bevinding"
    :questionnaire-path="questionnairePath"
    :icon-component="resolveLandingIconComponent"
    :prefetch-questionnaire="prefetchQuestionnaire"
    @prefetch-error="handlePrefetchError"
  >
    <template #assessment><AssessmentReset /></template>
  </LandingTemplate>
</template>

<script setup lang="ts">
import { useRoleStore } from "../store/roleStore";
import { computed, onMounted } from "vue";
import AssessmentReset from "../components/AssessmentReset.vue";
import LandingTemplate from "../components/templates/LandingTemplate.vue";
import {
  landingIconKeys,
  questionnairePath,
  resolveLandingIconComponent,
} from "../lib/app-compatibility";
import { handleError } from "../lib/errors";
import { useQuestionnaireStore } from "../store/questionnaireStore";

const questionnaireStore = useQuestionnaireStore();

const roleStore = useRoleStore();
const unavailableIds = computed(() =>
  questionnaireStore.questionnaireList
    .filter((item) => item.audience?.length && !item.audience.includes(roleStore.role))
    .map((item) => item.id),
);

const questionnairePageChunk = () => import("./QuestionnairePage.vue");

const prefetchQuestionnaire = async (_id: string): Promise<void> => {
  await Promise.all([questionnaireStore.loadInitialData(), questionnairePageChunk()]);
};

const handlePrefetchError = (error: unknown, id: string): void => {
  handleError(error, "landing:prefetch-questionnaire", { questionnaireId: id });
};

onMounted(async () => {
  if (!questionnaireStore.dataReady && !questionnaireStore.isLoading) {
    await questionnaireStore.loadInitialData();
  }
});
</script>
