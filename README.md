# QRShield (Protector)

QRShield reads the contents of a QR code and checks payment details for common risk patterns before a payment is made. It does not determine whether a code is original or fake: a QR payload can be copied, and the app has no authoritative merchant or bank verification source.

The Inspect screen includes live camera scanning and an image upload fallback; QR decoding runs locally in the browser. The app does not make payments, verify payments with a bank or merchant, or send inspection data to a server.

## Run it

Requires Node.js 18 or newer.

Run commands from the repository root, the folder containing `package.json`. If your terminal is in the parent folder (`D:\QR Sheild`), first enter the project folder:

```powershell
Set-Location .\Protector
```

```bash
npm install
npm run dev
```

## Test and build

```bash
npm test
npm run build
```

The current suite has 99 tests across 11 test files. The production build runs TypeScript checks and Vite. After building, preview the production output with:

```bash
npm run preview
```

## How it works

1. `src/lib/upiParser.ts` extracts payment details from a `upi://pay` payload and identifies unsupported payloads and web links.
2. `src/lib/riskRules.ts` checks for seven risk patterns: name mismatch, unrecognized UPI handle, configured-payee look-alike, deceptive payment wording, unusual amount, non-UPI or web-link payload, and urgency wording.
3. QRShield shows the details, any indicators found, and a suggested next step.

The handle list in `src/data/knownHandles.json` is only a convenience list and is not an authoritative or current verification source. General inspection has no preconfigured merchant payees; the controlled synthetic scenarios use their own test payees.

## Phase 3 comparison and test session

- **Compare** shows each built-in synthetic scenario in Baseline and QRShield modes. Baseline displays payment details only and does not call the risk engine.
- **Test session** requires an anonymous participant code and explicit consent before starting. It records simulated decisions and consent in this browser's local history; History can export records as CSV.
- The built-in comparison scenarios use synthetic data only. **No human testing has been done.** Test-session UI and automated scenario results are not human-test evidence.
- The session does not make a real payment, and QRShield does not verify a payment or payee with a bank or merchant.

## Important limitations

- **A result is not proof of authenticity.** “No indicators found” means only that these checks did not match; it does not mean the QR code or payee is genuine.
- **A result is not proof of fraud.** “Suspicious” means risk patterns were found; verify the recipient independently.
- **Copied QR codes cannot be identified without a trusted original to compare against.**
- Amount thresholds are placeholders, not evidence-based recommendations.
- No bank, merchant, or payment network is contacted to validate a transaction.
- Live camera scanning and image upload are implemented, but no human testing has validated them. QR decoding runs locally in the browser; history remains in this browser and may be cleared or unavailable.

See [Known limitations](docs/LIMITATIONS.md) before relying on any result. Do not use this prototype as the sole basis for making a payment.

## Project layout

```text
src/lib/        parser, risk rules, scenarios, assessment, session, history, CSV
src/screens/    Dashboard, Inspect, Compare, Test session, Scenario, Start, Summary, History, Limitations
src/data/       synthetic scenarios and convenience UPI-handle list
src/config.ts   thresholds and settings
tests/          parser, rules, screens, routing, session, and export tests
docs/           LIMITATIONS.md
```

Stack: React 18, TypeScript, Vite 6, Vitest 2.
