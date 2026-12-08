# DOL POS

Electron + React foundation for a desktop point-of-sale application. The app is intentionally a structure, not a finished checkout system: no payment processor, database, or server contract has been selected or implemented.

## Start the app

```powershell
npm install
npm run dev
```

`npm run build` creates the production bundles under `out/`.

## Architecture

```text
src/
  main/                       Electron main process; trusted local services
    ipc/                      Validated renderer-to-main request handlers
    services/                 Transaction and server-sync use cases
    storage/                  Add the durable local database/repositories here
  preload/                    Narrow, explicit API exposed to the UI
  renderer/src/                React application; no Node.js or secrets
    components/ui/             Reusable POS controls and layout components
    design-system/             MUI theme, tokens, and component defaults
    features/                  Checkout, transaction history, inventory, etc.
    styles/                    Global styles only; prefer theme/components
```

### Keep these boundaries

1. **Renderer:** React screens call `window.pos` for privileged operations. Do not import Electron, Node.js, database drivers, server credentials, or payment secrets into renderer code.
2. **Preload:** Expose only small, named capabilities. Do not expose `ipcRenderer`, generic channel invocation, or filesystem/network access.
3. **Main process:** Own local persistence, transaction rules, server communication, and payment-provider adapters. Validate every IPC payload here; renderer validation is for UX, not a security boundary.
4. **Services:** Put use cases in `src/main/services`. Keep UI concerns out of these modules and keep provider/server-specific details behind adapters.
5. **Repositories/adapters:** Put database and external-service implementations behind interfaces so the business rules can be tested independently.

The current service functions throw explicit “not configured” errors. Replace them with real implementations before wiring checkout actions to them; they are not mock success responses.

## POS transaction design rules

- Choose a durable local database before implementing sales. Save a transaction and its server-sync outbox record atomically so a crash or network outage cannot lose a sale.
- Give each sale a stable ID/idempotency key. Retrying server synchronization must not create a duplicate sale.
- Model transaction state and allowed transitions explicitly (for example, open, completed, pending sync, synced, voided/refunded). Keep refunds and voids as auditable operations rather than silently editing completed sales.
- Treat the server as the authority for cross-register/customer data. Queue retryable updates locally and make sync observable to the operator; distinguish offline, retrying, and failed states.
- Keep payment-provider integration behind its own adapter. Prefer provider-hosted/tokenized card handling; do not store raw card numbers, CVVs, PINs, or track data in app storage or logs.
- Add migrations, backup/recovery, audit records, and tests before using the app for real transactions.

## UI system

The renderer uses React and MUI (Material UI), with Emotion for styling and Lucide icons. MUI supplies premade accessible inputs, buttons, dialogs, tables, navigation, and layout primitives; the shared theme in `src/renderer/src/design-system/theme.js` centralizes colors, typography, and defaults. Build POS-specific wrappers under `components/ui/` and feature screens under `features/` rather than scattering one-off styles.

## Next integration steps

1. Define your server API, authentication, and offline-sync contract; implement the client and sync service in the main process.
2. Select a local database and implement transaction repositories plus migrations.
3. Define transaction states and payment-provider boundaries with the business owner/provider.
4. Add schema validation to IPC inputs and focused tests for transaction rules, persistence, retry/idempotency, and error states.
5. Implement checkout and history screens using the shared UI system.

Do not put production credentials in `.env` files packaged with the desktop app. Desktop binaries can be inspected; use short-lived credentials and server-side authorization.
