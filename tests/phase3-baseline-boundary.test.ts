import { describe, expect, it, vi } from 'vitest';

describe('Baseline view engine boundary', () => {
  it('payment-detail rendering does not import the risk engine', async () => {
    vi.resetModules();
    vi.doMock('../src/lib/riskRules', () => {
      throw new Error('PaymentCard must not import the risk engine');
    });
    await expect(import('../src/components/PaymentCard')).resolves.toHaveProperty('PaymentCard');
    vi.doUnmock('../src/lib/riskRules');
  });
});
