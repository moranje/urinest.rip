import { readFileSync } from "node:fs";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import axe from "axe-core";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter, RouterView, type Router } from "vue-router";
import { nextTick } from "vue";
import LandingPage from "../views/LandingPage.vue";
import QuestionnairePage from "../views/QuestionnairePage.vue";
import ResultPage from "../views/ResultPage.vue";
import ErrorPage from "../views/ErrorPage.vue";
import { useRoleStore } from "../store/roleStore";
import { useQuestionnaireStore } from "../store/questionnaireStore";
import mainData from "../../public/main.json";

vi.mock("../lib/log-sink", () => ({
  persistError: vi.fn(),
  persistTelemetry: vi.fn(),
}));

vi.mock("../lib/framework-telemetry", () => ({
  createSupabaseTelemetryAdapter: () => ({ track: vi.fn() }),
}));

interface AxeResult {
  violations: Array<{ id: string; impact?: string; description: string }>;
}

const AXE_TEST_TIMEOUT_MS = 20_000;

function createTestRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", name: "Landing", component: LandingPage },
      {
        path: "/questionnaire/:id",
        name: "Questionnaire",
        component: QuestionnairePage,
        props: true,
      },
      { path: "/info/:resultKey", name: "Result", component: ResultPage, props: true },
      { path: "/error", name: "Error", component: ErrorPage },
    ],
  });
}

async function runAxe(wrapper: VueWrapper): Promise<AxeResult> {
  const landmark = document.createElement("main");
  landmark.id = "route-axe-root";
  landmark.appendChild(wrapper.element);
  document.body.appendChild(landmark);
  try {
    return (await axe.run(landmark, {
      runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
    })) as AxeResult;
  } finally {
    document.body.removeChild(landmark);
  }
}

async function settleRouteUi(): Promise<void> {
  await flushPromises();
  await nextTick();
  await flushPromises();
}

async function mountRouteView(
  component: typeof LandingPage | typeof QuestionnairePage | typeof ResultPage | typeof ErrorPage,
  routePath: string,
  props: Record<string, unknown> = {},
): Promise<VueWrapper> {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createTestRouter();
  router.push(routePath);
  await router.isReady();

  const wrapper = mount(component, {
    attachTo: document.body,
    props,
    global: {
      plugins: [pinia, router],
    },
  });
  await settleRouteUi();
  return wrapper;
}

async function mountQuestionnaireRoute(routePath: string, id: string) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createTestRouter();
  router.push(routePath);
  await router.isReady();

  const wrapper = mount(QuestionnairePage, {
    attachTo: document.body,
    props: { id },
    global: {
      plugins: [pinia, router],
    },
  });
  await settleRouteUi();
  return { router, wrapper };
}

async function mountQuestionnaireRouteWithCompletedAnswers(routePath: string, id: string) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createTestRouter();
  const questionnaireStore = useQuestionnaireStore();
  await questionnaireStore.loadInitialData();
  questionnaireStore.setAnswer(id, "q_strip_nitrite", { value: "negative", text: "Negatief" });
  questionnaireStore.setAnswer(id, "q_strip_leuko", { value: "negative", text: "Negatief" });
  questionnaireStore.setAnswer(id, "q_strip_ery", { value: "negative", text: "Negatief" });
  router.push(routePath);
  await router.isReady();

  const wrapper = mount(QuestionnairePage, {
    attachTo: document.body,
    props: { id },
    global: {
      plugins: [pinia, router],
    },
  });
  await settleRouteUi();
  return { router, wrapper };
}

async function mountResultRoute(routePath: string, resultKey: string) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createTestRouter();
  router.push(routePath);
  await router.isReady();

  const wrapper = mount(ResultPage, {
    attachTo: document.body,
    props: { resultKey },
    global: {
      plugins: [pinia, router],
    },
  });
  await settleRouteUi();
  return { router, wrapper };
}

async function mountRouterViewRoute(routePath: string) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createTestRouter();
  router.push(routePath);
  await router.isReady();

  const wrapper = mount(
    {
      components: { RouterView },
      template: "<RouterView />",
    },
    {
      attachTo: document.body,
      global: {
        plugins: [pinia, router],
      },
    },
  );
  await settleRouteUi();
  return { router, wrapper };
}

describe("route accessibility smoke", () => {
  beforeEach(() => {
    sessionStorage.clear?.();
    localStorage.clear?.();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(mainData), { status: 200 })),
    );
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: true })),
    });
    Object.defineProperty(navigator, "maxTouchPoints", {
      configurable: true,
      value: 0,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it.each(["/info/uti.local.healthy.1", "/questionnaire/gezonde-vrouwen"])(
    "blocks treatment routes for triage, including role switches on %s",
    async (path) => {
      vi.stubGlobal("localStorage", {
        getItem: (key: string) => (key === "urinest-role" ? "triagist" : null),
        setItem: vi.fn(),
      });
      const { wrapper } = await mountRouterViewRoute(path);
      expect(wrapper.get("h1").text()).toBe("Alleen voor behandelaars");
      expect(wrapper.find(".documentation-section").exists()).toBe(false);
      const role = useRoleStore();
      role.setRole("behandelaar");
      await settleRouteUi();
      expect(wrapper.get("h1").text()).not.toBe("Alleen voor behandelaars");
      role.setRole("triagist");
      await settleRouteUi();
      expect(wrapper.get("h1").text()).toBe("Alleen voor behandelaars");
      wrapper.unmount();
    },
  );

  it("ignores browser shortcuts on clinical questions", async () => {
    const { wrapper } = await mountQuestionnaireRoute("/questionnaire/strip", "strip");
    for (const modifier of ["metaKey", "ctrlKey", "altKey", "repeat"]) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "a", [modifier]: true }));
    }
    await settleRouteUi();
    expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");
    wrapper.unmount();
  });

  it(
    "landing route has no axe violations",
    async () => {
      const wrapper = await mountRouteView(LandingPage, "/");
      const result = await runAxe(wrapper);

      expect(result.violations.map((violation) => violation.id)).toEqual([]);
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "questionnaire route has no axe violations",
    async () => {
      const wrapper = await mountRouteView(QuestionnairePage, "/questionnaire/strip", {
        id: "strip",
      });
      const result = await runAxe(wrapper);

      expect(result.violations.map((violation) => violation.id)).toEqual([]);
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "urinestrip route supports keyboard flow, labels, and focus order",
    async () => {
      const wrapper = await mountRouteView(QuestionnairePage, "/questionnaire/strip", {
        id: "strip",
      });

      const title = wrapper.get("h1");
      expect(title.text()).toBe("Wat toont de nitriettest?");
      expect(title.attributes("tabindex")).toBe("-1");
      expect(document.activeElement).toBe(title.element);

      const group = wrapper.get('[role="radiogroup"]');
      expect(group.attributes("aria-labelledby")).toBe(title.attributes("id"));
      expect(group.attributes("aria-describedby")).toBe("q-step-q_strip_nitrite");
      expect(wrapper.get("#q-step-q_strip_nitrite").text()).toContain("alarmsignalen");

      const nitriteOptions = wrapper.findAll<HTMLButtonElement>('[role="radio"]');
      expect(nitriteOptions.map((option) => option.attributes("aria-checked"))).toEqual([
        "false",
        "false",
      ]);
      expect(nitriteOptions.map((option) => option.attributes("tabindex"))).toEqual(["0", "-1"]);

      nitriteOptions[0]?.element.focus();
      await nitriteOptions[0]?.trigger("keydown.right");
      expect(document.activeElement).toBe(nitriteOptions[1]?.element);

      await nitriteOptions[1]?.trigger("keydown.space");
      await settleRouteUi();

      const nextTitle = wrapper.get("h1");
      expect(nextTitle.text()).toBe("Wat toont de leukocytentest?");
      expect(wrapper.findAll(".choice-option__text").map((label) => label.text())).toEqual([
        "Positief (1+)",
        "Positief (2+)",
        "Positief (3+)",
        "Negatief",
      ]);
      expect(document.activeElement).toBe(nextTitle.element);
      expect(wrapper.get('[role="radiogroup"]').attributes("aria-labelledby")).toBe(
        nextTitle.attributes("id"),
      );
      expect(
        wrapper.findAll('[role="radio"]').map((option) => option.attributes("tabindex")),
      ).toEqual(["0", "-1", "-1", "-1"]);

      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "questionnaire browser history restores the previous routed question",
    async () => {
      const { router, wrapper } = await mountQuestionnaireRoute("/questionnaire/strip", "strip");

      expect(router.currentRoute.value.query.q).toBe("q_strip_nitrite");
      expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");

      const nitriteOptions = wrapper.findAll<HTMLButtonElement>('[role="radio"]');
      await nitriteOptions[1]?.trigger("keydown.space");
      await settleRouteUi();

      expect(router.currentRoute.value.query.q).toBe("q_strip_leuko");
      expect(wrapper.get("h1").text()).toBe("Wat toont de leukocytentest?");

      router.back();
      await settleRouteUi();

      expect(router.currentRoute.value.query.q).toBe("q_strip_nitrite");
      expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");
      expect(
        wrapper.findAll('[role="radio"]').map((option) => option.attributes("aria-checked")),
      ).toEqual(["false", "true"]);

      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "questionnaire redirect preserves the source flow in browser history",
    async () => {
      const { router, wrapper } = await mountRouterViewRoute("/questionnaire/strip");

      expect(router.currentRoute.value.fullPath).toBe("/questionnaire/strip?q=q_strip_nitrite");
      expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");

      await wrapper.findAll<HTMLButtonElement>('[role="radio"]')[0]?.trigger("keydown.space");
      await settleRouteUi();

      expect(router.currentRoute.value.name).toBe("Questionnaire");
      expect(router.currentRoute.value.params.id).toBe("bacteriurie");
      expect(router.currentRoute.value.query.q).toBe("q_bac_tissue");
      expect(wrapper.get("h1").text()).toBe("Is er sprake van weefselinvasie?");

      router.back();
      await settleRouteUi();

      expect(router.currentRoute.value.fullPath).toBe("/questionnaire/strip?q=q_strip_nitrite");
      expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");
      expect(
        wrapper.findAll('[role="radio"]').map((option) => option.attributes("aria-checked")),
      ).toEqual(["true", "false"]);
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "questionnaire relies on browser history instead of a synthetic back button",
    async () => {
      const { router, wrapper } = await mountQuestionnaireRoute("/questionnaire/strip", "strip");

      await wrapper.findAll<HTMLButtonElement>('[role="radio"]')[1]?.trigger("keydown.space");
      await settleRouteUi();

      expect(router.currentRoute.value.query.q).toBe("q_strip_leuko");
      expect(wrapper.find(".question-toolbar__back").exists()).toBe(false);
      expect(wrapper.find(".back-button").exists()).toBe(false);
      expect(wrapper.find('[aria-label*="Terug"]').exists()).toBe(false);
      expect(wrapper.find('[aria-label*="Vorige"]').exists()).toBe(false);
      expect(wrapper.text()).not.toContain("Terug");
      expect(wrapper.text()).not.toContain("Vorige");
      expect(wrapper.get(".question-toolbar__restart").attributes("aria-label")).toBe(
        "Opnieuw beginnen",
      );
      const controllerSource = readFileSync(
        "src/composables/useQuestionnairePageController.ts",
        "utf8",
      );
      expect(controllerSource).not.toContain("router.back");
      expect(controllerSource).not.toContain("history.back");

      router.back();
      await settleRouteUi();

      expect(router.currentRoute.value.query.q).toBe("q_strip_nitrite");
      expect(wrapper.get("h1").text()).toBe("Wat toont de nitriettest?");
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "completed stored answers do not carry an invalid question route into result back target",
    async () => {
      const { router, wrapper } = await mountQuestionnaireRouteWithCompletedAnswers(
        "/questionnaire/strip?q=q_strip_missing",
        "strip",
      );

      await settleRouteUi();

      expect(router.currentRoute.value.name).toBe("Result");
      expect(router.currentRoute.value.query).toEqual({});
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it("only clears answers across flows after confirming a new assessment", async () => {
    const { router, wrapper } = await mountRouterViewRoute("/info/other.noConclusiveAbnormality");
    const store = useQuestionnaireStore();
    store.setAnswer("strip", "q_strip_nitrite", { value: "negative", text: "Negatief" });
    store.setAnswer("bacteriurie", "q_bac_tissue", { value: "local", text: "Lokaal" });
    await settleRouteUi();
    const actions = () => wrapper.findAll(".assessment-actions button");
    await actions()[0]!.trigger("click");
    await actions()[0]!.trigger("click");
    expect(store.getAnswer("strip", "q_strip_nitrite")).toBeTruthy();
    await actions()[0]!.trigger("click");
    await actions()[1]!.trigger("click");
    await settleRouteUi();
    expect(router.currentRoute.value.path).toBe("/");
    expect(store.getAnswer("strip", "q_strip_nitrite")).toBeFalsy();
    expect(store.getAnswer("bacteriurie", "q_bac_tissue")).toBeFalsy();
    expect(wrapper.find(".assessment-reset").exists()).toBe(false);
    wrapper.unmount();
  });

  it(
    "result route has no axe violations",
    async () => {
      const wrapper = await mountRouteView(ResultPage, "/info/other.noConclusiveAbnormality", {
        resultKey: "other.noConclusiveAbnormality",
      });
      const result = await runAxe(wrapper);

      expect(result.violations.map((violation) => violation.id)).toEqual([]);
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "result route relies on browser history instead of a synthetic back button",
    async () => {
      const { wrapper } = await mountResultRoute(
        "/info/other.noConclusiveAbnormality",
        "other.noConclusiveAbnormality",
      );

      expect(wrapper.find(".back-button").exists()).toBe(false);
      expect(wrapper.find('[aria-label*="Terug"]').exists()).toBe(false);
      expect(wrapper.text()).not.toContain("Terug");
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "direct result URL resolves data without leaving the shell loader visible",
    async () => {
      const { router, wrapper } = await mountRouterViewRoute("/info/uti.local.healthy.1");

      expect(router.currentRoute.value.name).toBe("Result");
      expect(router.currentRoute.value.params.resultKey).toBe("uti.local.healthy.1");
      expect(wrapper.find('[aria-label="Resultaat laden"]').exists()).toBe(false);
      expect(wrapper.find(".result-template__error").exists()).toBe(false);
      expect(wrapper.get("h1").text()).toBe("Cystitis: Gezonde vrouw");
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "direct missing result URL renders an error instead of a persistent loader",
    async () => {
      const { router, wrapper } = await mountRouterViewRoute("/info/missing.result");

      expect(router.currentRoute.value.name).toBe("Result");
      expect(wrapper.find('[aria-label="Resultaat laden"]').exists()).toBe(false);
      expect(wrapper.get(".result-template__error").attributes("role")).toBe("alert");
      expect(wrapper.get("h1").text()).toBe("Resultaat niet gevonden");
      expect(wrapper.text()).toContain("Controleer de link of start de vragenlijst opnieuw.");
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );

  it(
    "error route has no axe violations",
    async () => {
      const wrapper = await mountRouteView(ErrorPage, "/error?message=Laden%20mislukt");
      const result = await runAxe(wrapper);

      expect(result.violations.map((violation) => violation.id)).toEqual([]);
      expect(wrapper.get(".error-content").classes()).toContain("notice--error");
      expect(wrapper.get("h1").text()).toBe("Er is iets misgegaan");
      expect(wrapper.text()).not.toContain("Terug");
      wrapper.unmount();
    },
    AXE_TEST_TIMEOUT_MS,
  );
});
