import { computed, onMounted, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { handleError } from "../lib/errors";
import { useRoleStore } from "../store/roleStore";
import { useQuestionnaireStore } from "../store/questionnaireStore";
import type { ResultData } from "../types";

export function useResultPage(resultKey: MaybeRefOrGetter<string>) {
  const store = useQuestionnaireStore();
  const roleStore = useRoleStore();
  const resolved = ref<ResultData | null>(null);
  const restricted = computed(
    () =>
      roleStore.role === "triagist" &&
      Boolean(resolved.value?.treatment || toValue(resultKey).startsWith("uti.")),
  );
  const resultData = computed(() => (restricted.value ? null : resolved.value));
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const planDocumentation = computed(() => {
    if (!resultData.value) return "";
    return (resultData.value.documentation || "").trim();
  });

  const resolveResultData = (key: string): void => {
    const foundResult = store.getResultByKey(key);

    if (foundResult) {
      resolved.value = foundResult;
      return;
    }

    handleError(new Error("Result key not found"), "result-page:key-not-found");
    error.value = "Controleer de link of start de vragenlijst opnieuw.";
  };

  const loadResult = async (key = toValue(resultKey)): Promise<void> => {
    isLoading.value = true;
    error.value = null;
    resolved.value = null;

    if (!store.dataReady) {
      try {
        await store.loadInitialData();
      } catch (loadError) {
        if (key !== toValue(resultKey)) return;
        handleError(loadError, "result-page:load-data");
        error.value = "Kon vragenlijstgegevens niet laden";
        isLoading.value = false;
        return;
      }
    }

    if (key !== toValue(resultKey)) return;
    resolveResultData(key);
    isLoading.value = false;
  };

  onMounted(() => {
    void loadResult();
  });

  watch(
    () => toValue(resultKey),
    async (newKey, oldKey) => {
      if (newKey !== oldKey) {
        await loadResult(newKey);
      }
    },
  );

  return {
    error,
    restricted,
    isLoading,
    loadResult,
    planDocumentation,
    resultData,
  };
}
