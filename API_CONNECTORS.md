# API_CONNECTORS.md

Opt-in API connectivity infrastructure for the WFM Simulator (`window.WFM_CONNECTORS`).

## Design Principles

- **Opt-in & Offline-First**: Zero network requests are ever issued unless a user explicitly configures an endpoint and triggers a sync (or enables polling on an active connector).
- **Single Ingestion Pipeline**: Every API payload (JSON, CSV/TSV, XLSX, XLS) flows through the exact same normalization, validation, calculation, storage, and UI rendering path as file uploads — never a parallel parser.
- **Secret Isolation**: Endpoint metadata (`url`, `method`, `authType`, `authHeader`, `dataPath`, `fieldMap`, `pollMin`, `enabled`, `adapter`) is saved locally in `state.settings.apiConnectors` and **excluded** from team exports (`wfm-config.js` via `TEAM_SKIP`). Auth tokens/secrets live **only** in `sessionStorage` (`wfmSimApiSecrets`) and are cleared on tab close or Workspace Reset.
- **Silence When Healthy**: The header `#apiChip` stays hidden unless a configured connector fails; per-input triggers stay subtle until connected.

## Supported Data Input Channels (All 7 Inputs)

| Kind | UI Entry Point | Purpose | Accepted Formats |
|------|----------------|---------|------------------|
| `fc` | Home (`#dzForecast`), Connectors Hub | Interval call history & forecast | JSON array, CSV, XLSX/XLS |
| `sidur` | Home (`#dzRoster`), Connectors Hub | Scheduled shifts, Iron baseline, leave statuses | JSON array, CSV, XLSX/XLS |
| `commit` | Hourly modal (`#absPanel`), Connectors Hub | Hourly committed hours (no-shows measurement) | JSON array, CSV, XLSX/XLS |
| `unav` | Hourly modal (`#absPanel`), Connectors Hub | Hourly unavailable time % table | JSON array, 2D table, CSV, XLSX |
| `cons` | Auto-Scheduler (`#dzSchCon`), Connectors Hub | Rep availability constraints & vacations | JSON array, matrix, CSV, XLSX |
| `courses` | Recruitment & Training (`.crsBar`), Connectors Hub | Training & onboarding courses (Gantt) | JSON array, CSV, XLSX |
| `fri` | Friday Rotation card (`.friDz`), Connectors Hub | Last Friday worked roster (rotation memory) | JSON array, CSV, XLSX |

## Canonical JSON Examples

Every channel's live schema can be copied directly from the **🔌 Live API connectors** modal (`📋 JSON schema`) or via `WFM_CONNECTORS.schema(kind)`.

- **`fc`**: `[{"date":"2026-07-05","interval":"08:00","volume":48,"aht":295,"agents":12,"mpt":120}]`
- **`sidur`**: `[{"date":"2026-07-05","name":"Rep A","start":"08:00","end":"17:00","team":"Team 1","skill":"קו 1","site":"רחובות","status":""}]`
- **`commit`**: `[{"date":"2026-07-05","hour":"08:00","committed_hours":42.5}]`
- **`unav`**: `[{"hour":"08:00","sun":14,"mon":13,"tue":14,"wed":15,"thu":14,"fri":11}]`
- **`cons`**: `[{"name":"Rep A","date":"2026-07-12","start":"08:00","end":"13:00","type":"partial"}]`
- **`courses`**: `[{"name":"קורס אוגוסט","site":"רחובות","start":"2026-08-02","duration":12,"req":14,"yield":85}]`
- **`fri`**: `[{"date":"2026-07-03","name":"Rep A","start":"08:00","end":"13:00"}]`

Nested API responses are supported via `dataPath` (dot notation, e.g., `"data.rows"`) and external column names via `fieldMap` (e.g., `{"offered":"volume","intervalStart":"interval"}`).

## Programmatic SDK (`window.WFM_CONNECTORS`)

```js
// 1. Direct programmatic ingestion (push JSON, CSV string, ArrayBuffer, or File)
await WFM_CONNECTORS.ingest("fc", [
  { date: "2026-07-05", interval: "08:00", volume: 48, aht: 295 }
]);

// 2. Configure an endpoint (token stays in sessionStorage only)
WFM_CONNECTORS.configure("courses", {
  url: "https://internal-wfm.company.local/api/courses",
  authType: "bearer",
  token: "SESSION_TOKEN",
  dataPath: "data.items",
  fieldMap: { className: "name", startDate: "start", target: "req" },
  pollMin: 15
});

// 3. Sync one or all enabled connectors
await WFM_CONNECTORS.sync("courses");
await WFM_CONNECTORS.syncAll();

// 4. Register a custom corporate adapter (e.g. Genesys Cloud, Verint, SSO gateway)
WFM_CONNECTORS.registerAdapter("tikshuv-gateway", async (kind, cfg, token) => {
  const res = await fetch(cfg.url, { headers: { Authorization: "Bearer " + token } });
  return await res.json();
});

// 5. Listen to connector lifecycle events
window.addEventListener("wfm:connector", (e) => {
  console.log(e.detail); // { kind, state: "ok"|"err", rows, ms, err }
});
```

## CORS & Enterprise Deployment Notes

Because the app runs client-side (including from `file://` or an intranet folder), target REST APIs should return appropriate CORS headers (`Access-Control-Allow-Origin`) or be reached through a local/intranet reverse proxy.
