import { describe, expect, it } from "vitest";
import {
  determineOutcome,
  parseOutcome,
  toLegacyOutcome,
  validateConditions,
  type TypedOutcome,
} from "@moranje/beslismodel/core";
import mainData from "../../public/main.json";

type Option = { id: string; value: string; text: string };
type Question = {
  id: string;
  type: string;
  options: Option[];
  conditions?: Condition[];
};
type Step = { questionIds: string[] };
type Condition = { questionId: string; operator: string; value: unknown };
type LogicRule = {
  id: string;
  conditions: Condition[];
  actionType: string;
  resultKey?: string;
  redirectToQuestionnaire?: string;
};
type Flow = {
  id: string;
  questions: Question[];
  steps: Step[];
  results: Record<string, unknown>;
  resultsLogic: LogicRule[];
};
type Answer = { value: string; text: string };
type AnswerMap = Record<string, Answer | Answer[] | string>;

const flows = (mainData.questionnaires as Flow[]).map((flow) => [flow.id, flow] as const);
const flowById = new Map(flows);

const answer = (value: string): Answer => ({ value, text: value });

function getFlow(id: string): Flow {
  const flow = flowById.get(id);
  if (!flow) throw new Error(`Missing flow ${id}`);
  return flow;
}

function expectOutcome(flowId: string, answers: AnswerMap, expected: TypedOutcome): void {
  const flow = getFlow(flowId);
  const result = determineOutcome(answers, flow.resultsLogic);
  const parsed = parseOutcome(result.outcome);
  expect(parsed).toEqual(expected);
  expect(toLegacyOutcome(parsed)).toBe(toLegacyOutcome(expected));
}

describe("critical clinical flow paths", () => {
  it.each([
    [
      "strip nitriet-positive redirects to bacteriurie",
      "strip",
      { q_strip_nitrite: answer("positive"), _role: "behandelaar" },
      { type: "redirect", target: "bacteriurie", raw: "redirect:bacteriurie" },
    ],
    [
      "strip leukocyturie redirects to leukocyturie flow",
      "strip",
      {
        q_strip_nitrite: answer("negative"),
        q_strip_leuko: answer("positive_1"),
        _role: "behandelaar",
      },
      { type: "redirect", target: "leukocyturie", raw: "redirect:leukocyturie" },
    ],
    [
      "strip isolated erythrocyturia redirects to hematurie flow",
      "strip",
      {
        q_strip_nitrite: answer("negative"),
        q_strip_leuko: answer("negative"),
        q_strip_ery: answer("positive_1"),
        _role: "behandelaar",
      },
      { type: "redirect", target: "hematurie", raw: "redirect:hematurie" },
    ],
    [
      "strip all negative returns no conclusive abnormality",
      "strip",
      {
        q_strip_nitrite: answer("negative"),
        q_strip_leuko: answer("negative"),
        q_strip_ery: answer("negative"),
        _role: "behandelaar",
      },
      {
        type: "result",
        key: "other.noConclusiveAbnormality",
        raw: "result:other.noConclusiveAbnormality",
      },
    ],
    [
      "pregnant local cystitis nitrofurantoin path resolves",
      "bacteriurie",
      {
        q_bac_tissue: answer("local"),
        q_bac_risk: answer("pregnant"),
        q_bac_tx_local_pregnant: answer("0"),
        _role: "behandelaar",
      },
      { type: "result", key: "uti.local.pregnant.0", raw: "result:uti.local.pregnant.0" },
    ],
    [
      "pregnant tissue invasion routes to referral result",
      "bacteriurie",
      {
        q_bac_tissue: answer("tissueInvasion"),
        q_bac_risk: answer("pregnant"),
        _role: "behandelaar",
      },
      {
        type: "result",
        key: "uti.tissueInvasion.pregnant",
        raw: "result:uti.tissueInvasion.pregnant",
      },
    ],
    [
      "elderly asymptomatic bacteriurie returns no antibiotics",
      "bacteriurie",
      {
        q_bac_tissue: answer("local"),
        q_bac_risk: answer("elderly"),
        q_bac_elderly: answer("asymptomatic"),
        _role: "behandelaar",
      },
      { type: "result", key: "uti.local.elderly", raw: "result:uti.local.elderly" },
    ],
    [
      "healthy local cystitis treatment option resolves",
      "bacteriurie",
      {
        q_bac_tissue: answer("local"),
        q_bac_risk: answer("healthy"),
        q_bac_catheter: answer("no"),
        q_bac_tx_local_healthy: answer("0"),
        _role: "behandelaar",
      },
      { type: "result", key: "uti.local.healthy.0", raw: "result:uti.local.healthy.0" },
    ],
    [
      "leukocyturie child dipslide path resolves",
      "leukocyturie",
      {
        q_leuk_population: answer("child"),
        q_leuk_followup_child: answer("dipslide"),
        _role: "triagist",
      },
      { type: "result", key: "leukocytes.dipslide", raw: "result:leukocytes.dipslide" },
    ],
    [
      "hematurie visible path resolves",
      "hematurie",
      { q_hematuria_type: answer("visible"), _role: "behandelaar" },
      { type: "result", key: "blood.visibleHematuria", raw: "result:blood.visibleHematuria" },
    ],
    [
      "dipslide positive redirects to bacteriurie",
      "dipslide",
      { q_ds_cled: answer("positive"), _role: "triagist" },
      { type: "redirect", target: "bacteriurie", raw: "redirect:bacteriurie" },
    ],
    [
      "healthy-women all criteria and nitrofurantoin resolves",
      "gezonde-vrouwen",
      {
        q_gv_checklist: ["8", "1", "2", "3", "4", "5", "6", "7"].map(answer),
        q_gv_treatment: answer("1"),
        _role: "behandelaar",
      },
      { type: "result", key: "uti.local.healthy.1", raw: "result:uti.local.healthy.1" },
    ],
  ])("%s", (_name, flowId, answers, expected) => {
    expectOutcome(flowId as string, answers as AnswerMap, expected as TypedOutcome);
  });

  it.each([
    ["bacteriurie", "q_bac_tissue", "asymptomatic", "other.asymptomatic"],
    ["bacteriurie", "q_bac_tissue", "childUrgent", "referral.child"],
    ["bacteriurie", "q_bac_tissue", "infant", "referral.infant"],
    ["leukocyturie", "q_leuk_population", "infant", "referral.infant"],
    ["dipslide", "q_ds_cled", "uncertain", "other.uncertainDipslide"],
    ["sediment", "q_sed_bacteruria", "negative", "other.negativeSediment"],
    ["kweek", "q_kweek_result", "ambiguous", "other.ambiguousCulture"],
  ])("%s routes %s=%s safely for both roles", (id, field, value, key) => {
    for (const role of ["triagist", "behandelaar"]) {
      expectOutcome(
        id,
        { [field]: answer(value), _role: role },
        { type: "result", key, raw: `result:${key}` },
      );
      expect(getFlow(id).results[key]).not.toHaveProperty("treatment");
    }
  });

  it("requires explicit eligibility even with all seven symptoms and history criteria", () => {
    expectOutcome(
      "gezonde-vrouwen",
      { q_gv_checklist: ["1", "2", "3", "4", "5", "6", "7"].map(answer), _role: "behandelaar" },
      { type: "result", key: "other.ruleNotApplicable", raw: "result:other.ruleNotApplicable" },
    );
  });

  it.each([
    ["local", "triage.u3"],
    ["tissueInvasion", "triage.u2"],
  ])("triage ends before prescribing for %s", (status, key) => {
    expectOutcome(
      "bacteriurie",
      { q_bac_tissue: answer(status), _role: "triagist" },
      { type: "result", key, raw: `result:${key}` },
    );
    expect(getFlow("bacteriurie").results[key]).not.toHaveProperty("urgency");
  });

  it("keeps the Verenso outcome separate from general cystitis advice", () => {
    expectOutcome(
      "bacteriurie",
      {
        q_bac_tissue: answer("local"),
        q_bac_risk: answer("elderly"),
        q_bac_elderly: answer("symptomatic_multiple"),
        q_bac_sex: answer("female"),
        q_bac_tx_local_elderly_vuln: answer("verenso"),
        _role: "behandelaar",
      },
      { type: "result", key: "uti.verenso.local", raw: "result:uti.verenso.local" },
    );
    expect(getFlow("bacteriurie").results["uti.verenso.local"]).toMatchObject({
      treatment: expect.stringContaining("5 dagen"),
    });
  });

  it("prevents conflicting content on shared result URLs", () => {
    const results = new Map<string, unknown>();
    for (const [, flow] of flows) {
      for (const [key, result] of Object.entries(flow.results)) {
        if (results.has(key)) expect(result, key).toEqual(results.get(key));
        results.set(key, result);
      }
    }
  });

  it("keeps the sediment boundary and avoids inverted renal advice", () => {
    expect(getFlow("sediment").questions[0]?.options[0]?.text).toContain("20 of meer");
    for (const [, flow] of flows) {
      for (const result of Object.values(flow.results)) {
        expect(JSON.stringify(result)).not.toMatch(
          /875\/125 mg 2 dd|met volle blaas|afspraak ingepland/,
        );
      }
    }
  });

  it.each(["local", "tissueInvasion"])(
    "stops at clinical review for a child with a catheter (%s)",
    (status) => {
      expectOutcome(
        "bacteriurie",
        {
          q_bac_tissue: answer(status),
          q_bac_risk: answer("children"),
          q_bac_catheter: answer("yes"),
          _role: "behandelaar",
        },
        { type: "result", key: "referral.complex", raw: "result:referral.complex" },
      );
    },
  );

  it("keeps catheter advice for women with renal risk and tissue invasion", () => {
    expectOutcome(
      "bacteriurie",
      {
        q_bac_tissue: answer("tissueInvasion"),
        q_bac_risk: answer("vulnerable_renal_urologic"),
        q_bac_catheter: answer("yes"),
        q_bac_tx_ti_vuln_cath: answer("1"),
        _role: "behandelaar",
      },
      {
        type: "result",
        key: "uti.tissueInvasion.cadWoman.1",
        raw: "result:uti.tissueInvasion.cadWoman.1",
      },
    );
  });

  it("preserves NHG medication exceptions and follow-up", () => {
    const results = getFlow("bacteriurie").results;
    for (const [key, result] of Object.entries(results)) {
      const copy = JSON.stringify(result);
      if (copy.includes("Fosfomycine, eenmalig")) {
        expect(copy, key).not.toContain("2 g)");
        expect(copy, key).toContain("3 g, 2–3 uur");
      }
      if (copy.includes("2 dd 960 mg")) expect(copy, key).toContain("2–7 dagen");
      if (copy.includes("Ciprofloxacine,")) expect(copy, key).toContain("elke 24 uur");
    }
    expect(results["uti.tissueInvasion.children.0"]).toMatchObject({
      warnings: expect.stringContaining("benzylalcohol"),
      treatment: expect.stringContaining("maximaal 1500/375"),
    });
    expect(getFlow("hematurie").results["blood.microscopicHematuria"]).toMatchObject({
      testAfterTreatment: expect.stringContaining("sediment, eGFR en ACR na 6 maanden"),
    });
  });

  it("documents nitrofurantoin pregnancy contraindication from 36 weeks", () => {
    const result = getFlow("bacteriurie").results["uti.local.pregnant.0"] as {
      contraindications?: Array<{ text: string }>;
      warnings?: string;
    };

    expect(result.contraindications?.map((item) => item.text)).toContain(
      "Zwangerschapsduur ≥ 36 weken",
    );
    expect(result.warnings).toContain("gecontra-indiceerd vanaf 36 weken zwangerschap");
  });

  it("surfaces ketamine-related differential diagnosis on unexplained negative UWI outcomes", () => {
    const results = [
      getFlow("strip").results["other.noConclusiveAbnormality"],
      getFlow("sediment").results["other.negativeSediment"],
      getFlow("kweek").results["other.noUrineTractInfection"],
      getFlow("gezonde-vrouwen").results["other.ruleNotApplicable"],
    ] as Array<{ documentation?: string; explainer?: string }>;

    for (const result of results) {
      expect(`${result.documentation ?? ""} ${result.explainer ?? ""}`).toContain("ketamine");
    }
  });
});

describe("dead-end coverage", () => {
  it.each(flows)("has no reachable dead ends for %s", (flowId, flow) => {
    const questionById = new Map(flow.questions.map((question) => [question.id, question]));
    const orderedQuestionIds = flow.steps.flatMap((step) => step.questionIds);
    const failures: string[] = [];
    const seen = new Set<string>();

    const nextQuestionId = (answers: AnswerMap, startQuestionId: string | null): string | null => {
      let searching = !startQuestionId;
      for (const questionId of orderedQuestionIds) {
        if (!searching) {
          searching = questionId === startQuestionId;
          continue;
        }
        const question = questionById.get(questionId);
        if (!question) continue;
        if (validateConditions(answers, question.conditions ?? []).isValid) return questionId;
      }
      return null;
    };

    const enumerateOptions = (question: Question): Array<Answer | Answer[]> => {
      if (question.type === "multiple" || question.type === "multi_select") {
        const subsets: Answer[][] = [];
        for (let mask = 1; mask < 1 << question.options.length; mask += 1) {
          subsets.push(
            question.options
              .filter((_option, index) => (mask & (1 << index)) !== 0)
              .map((option) => answer(option.value)),
          );
        }
        return subsets;
      }
      return question.options.map((option) => answer(option.value));
    };

    const walk = (answers: AnswerMap, currentQuestionId: string | null): void => {
      const next = nextQuestionId(answers, currentQuestionId);
      if (!next) {
        const outcome = parseOutcome(determineOutcome(answers, flow.resultsLogic).outcome);
        if (outcome.type === "none") {
          failures.push(JSON.stringify(answers));
          return;
        }
        if (outcome.type === "result" && !flow.results[outcome.key]) {
          failures.push(`missing result ${outcome.key}`);
        }
        if (outcome.type === "redirect" && !flowById.has(outcome.target)) {
          failures.push(`missing flow ${outcome.target}`);
        }
        return;
      }

      const question = questionById.get(next);
      if (!question) {
        failures.push(`missing question ${next}`);
        return;
      }

      for (const optionAnswer of enumerateOptions(question)) {
        const nextAnswers = { ...answers, [question.id]: optionAnswer };
        const signature = `${next}|${JSON.stringify(nextAnswers)}`;
        if (seen.has(signature)) continue;
        seen.add(signature);
        walk(nextAnswers, next);
      }
    };

    for (const role of ["behandelaar", "triagist"]) {
      walk({ _role: role }, null);
    }

    expect(failures).toEqual([]);
  });
});
