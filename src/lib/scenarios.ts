import knownHandlesData from '../data/knownHandles.json';
import scenariosData from '../data/scenarios.json';
import { LOOKALIKE_MAX_DISTANCE } from '../config';
import type { UserContext } from '../config';
import { evaluateRisk, NO_RISK_VERDICT_LABEL } from './riskRules';
import type { RiskAssessment, Verdict } from './riskRules';
import { parseUpiPayload } from './upiParser';
import type { ParsedUpiPayload } from './upiParser';

export interface Scenario {
  id: string;
  context: UserContext;
  setting: string;
  title: string;
  description: string;
  rawPayload: string;
  payeeName: string;
  payeeVpa: string;
  amount: number;
  note: string;
  groundTruth: 'safe' | 'risky';
  knownLimitation?: boolean;
}

export interface ScenarioResult {
  scenario: Scenario;
  payload: ParsedUpiPayload;
  assessment: RiskAssessment;
  expectedVerdict: ScenarioExpectedVerdict;
  outcome: 'Match' | 'Known limitation' | 'Mismatch';
}

export type ScenarioExpectedVerdict = typeof NO_RISK_VERDICT_LABEL | 'Check first' | 'Risky';

export const SCENARIOS = scenariosData as Scenario[];

export const ENGINE_OPTIONS = {
  knownHandles: [
    ...knownHandlesData.knownHandles,
    ...knownHandlesData.publicBankHandles,
    'testbank',
  ],
  trustedPayees: [
    ...knownHandlesData.trustedPayees,
    { name: 'Grocery Store', vpa: 'grocery@testbank' },
    { name: 'Vendor Accounts', vpa: 'vendor.accounts@testbank' },
  ],
  lookalikeMaxDistance: LOOKALIKE_MAX_DISTANCE,
};

const EXPECTED_VERDICTS: Record<string, ScenarioExpectedVerdict> = {
  'SCEN-01': NO_RISK_VERDICT_LABEL,
  'SCEN-02': NO_RISK_VERDICT_LABEL,
  'SCEN-03': NO_RISK_VERDICT_LABEL,
  'SCEN-04': NO_RISK_VERDICT_LABEL,
  'SCEN-05': 'Risky',
  'SCEN-06': 'Risky',
  'SCEN-07': 'Risky',
  'SCEN-08': 'Risky',
  'SCEN-09': 'Check first',
  'SCEN-10': NO_RISK_VERDICT_LABEL,
};

export function expectedVerdictFor(scenario: Scenario): ScenarioExpectedVerdict {
  return EXPECTED_VERDICTS[scenario.id] ?? 'Risky';
}

function engineVerdictFor(expectedVerdict: ScenarioExpectedVerdict): Verdict {
  return expectedVerdict === NO_RISK_VERDICT_LABEL ? 'Safe' : expectedVerdict;
}

export function assessScenario(
  scenario: Scenario,
  assess: typeof evaluateRisk = evaluateRisk
): ScenarioResult {
  const payload = parseUpiPayload(scenario.rawPayload);
  const assessment = assess(payload, ENGINE_OPTIONS, scenario.context);
  const expectedVerdict = expectedVerdictFor(scenario);
  return {
    scenario,
    payload,
    assessment,
    expectedVerdict,
    outcome: scenario.knownLimitation
      ? 'Known limitation'
      : assessment.verdict === engineVerdictFor(expectedVerdict)
        ? 'Match'
        : 'Mismatch',
  };
}

export interface EngineSummary {
  scenarioCount: number;
  safeGroundTruthCount: number;
  riskyGroundTruthCount: number;
  riskyFlagged: number;
  inScopeRiskyCount: number;
  inScopeRiskyFlagged: number;
  safeRiskyCount: number;
  safeCheckFirstCount: number;
  ruleCoverage: { ruleId: number; count: number }[];
  results: ScenarioResult[];
}

export function summarizeScenarios(): EngineSummary {
  const results = SCENARIOS.map(scenario => assessScenario(scenario));
  const safeResults = results.filter(result => result.scenario.groundTruth === 'safe');
  const riskyResults = results.filter(result => result.scenario.groundTruth === 'risky');
  const inScopeRisky = riskyResults.filter(result => !result.scenario.knownLimitation);
  return {
    scenarioCount: SCENARIOS.length,
    safeGroundTruthCount: safeResults.length,
    riskyGroundTruthCount: riskyResults.length,
    riskyFlagged: inScopeRisky.filter(result => result.assessment.verdict === 'Risky').length,
    inScopeRiskyCount: inScopeRisky.length,
    inScopeRiskyFlagged: inScopeRisky.filter(result => result.assessment.verdict === 'Risky').length,
    safeRiskyCount: safeResults.filter(result => result.assessment.verdict === 'Risky').length,
    safeCheckFirstCount: safeResults.filter(result => result.assessment.verdict === 'Check first').length,
    ruleCoverage: Array.from({ length: 7 }, (_, index) => ({
      ruleId: index + 1,
      count: results.reduce(
        (total, result) =>
          total + (result.assessment.triggeredRules.some(rule => rule.id === index + 1) ? 1 : 0),
        0
      ),
    })),
    results,
  };
}

export function scenarioById(id: string | null | undefined): Scenario | undefined {
  return SCENARIOS.find(scenario => scenario.id === id);
}
