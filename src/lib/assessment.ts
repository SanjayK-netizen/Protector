import type { UserContext } from '../config';
import { evaluateRisk } from './riskRules';
import type { RiskAssessment } from './riskRules';
import type { ParsedUpiPayload } from './upiParser';
import { ENGINE_OPTIONS } from './scenarios';

export type ParticipantMode = 'baseline' | 'qrshield';

export function assessmentForMode(
  mode: ParticipantMode,
  payload: ParsedUpiPayload,
  context: UserContext,
  assess: typeof evaluateRisk = evaluateRisk
): RiskAssessment | undefined {
  if (mode === 'baseline') return undefined;
  return assess(payload, ENGINE_OPTIONS, context);
}
