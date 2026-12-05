import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppNavigation } from '../src/components/AppNavigation';
import { CompareScreen } from '../src/screens/CompareScreen';
import { DashboardScreen } from '../src/screens/DashboardScreen';
import { HistoryScreen } from '../src/screens/HistoryScreen';
import { InspectScreen } from '../src/screens/InspectScreen';
import { LimitationsScreen } from '../src/screens/LimitationsScreen';
import { TestSessionScreen } from '../src/screens/TestSessionScreen';
import { VerdictPanel } from '../src/components/VerdictPanel';
import { evaluateRisk } from '../src/lib/riskRules';
import { parseUpiPayload } from '../src/lib/upiParser';

describe('QRShield screens', () => {
  it('renders the active app screens', () => {
    const elements = [
      createElement(AppNavigation, { route: { page: 'dashboard' } }),
      createElement(DashboardScreen, { history: [] }),
      createElement(InspectScreen),
      createElement(CompareScreen),
      createElement(TestSessionScreen),
      createElement(HistoryScreen),
      createElement(LimitationsScreen),
    ];
    for (const element of elements) {
      expect(() => renderToStaticMarkup(element)).not.toThrow();
    }
  });

  it('exposes Compare and Test session navigation', () => {
    const nav = renderToStaticMarkup(createElement(AppNavigation, { route: { page: 'dashboard' } }));
    expect(nav).toContain('Test session');
    expect(nav).toContain('Compare modes');
  });

  it('labels clean results as unverified and explains the authenticity limit', () => {
    const assessment = evaluateRisk(
      parseUpiPayload('upi://pay?pa=merchant@oksbi&pn=Merchant&am=50'),
      {},
      'general'
    );
    const markup = renderToStaticMarkup(createElement(VerdictPanel, { assessment }));

    expect(markup).toContain('No risk indicators detected (not verified as safe)');
    expect(markup).not.toContain('SAFE');
    expect(markup).toContain('cannot confirm that a QR code is original');
  });
});
