<p align="center">
  <img src="public/images/sahaara-logo.png" alt="SAHAARA logo" width="104" />
</p>

<h1 align="center">SAHAARA <span>सहारा</span></h1>

<p align="center">
  <strong>Student Assistance &amp; Holistic Access to Resources and Aid</strong><br />
  One entry point for campus safety, crisis triage, and student support.<br />
  ServiceNow Hackathon submission · formerly <strong>1DOOR</strong>
</p>

<p align="center">
  React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Express 4 · Gemini via <code>@google/genai</code>
</p>

## Overview

Campus help is fragmented: students in distress are expected to know which office to contact, which form to fill, and whether their problem is "serious enough." SAHAARA replaces that maze with a single entry point that accepts a concern through a quick form or an AI-assisted conversation, produces a student-editable summary, and routes the request to the correct university team using fixed, deterministic rules.

An always-available SOS path bypasses AI completely and escalates directly to a human responder. Both student and staff views share live request state, so status changes and staff notes appear immediately on the student's dashboard.

### Key highlights

- **One front door** for academic, wellbeing, financial, accommodation, and general support concerns.
- **AI drafts, rules decide** — Gemini classifies and summarizes; routing is deterministic and never model-driven.
- **Safety is not model-dependent** — explicit safety question, deterministic crisis-keyword guard, and a human-only SOS flow.
- **Consent before sharing** — nothing reaches staff until the student reviews, edits, and approves the summary.
- **Closed-loop tracking** — staff assignment, status, and notes sync live to the student timeline.
- **Demo-safe fallbacks** — the app remains usable without a Gemini API key.

## Screenshots

### Landing & unified entry view
![SAHAARA landing page with a single university-account entry point, staff view switch, and persistent SOS button](docs/screenshots/landing.png)

### Instant SOS crisis escalation flow
![SAHAARA SOS screen with 24/7 crisis lines and a notify-a-human-responder action](docs/screenshots/sos.png)

### Staff operations dashboard & triage table
![SAHAARA staff dashboard with KPI cards, triage table, filters, and request detail drawer](docs/screenshots/staff-dashboard.png)

## Key Features

### 1. Unified, plain-language intake

- Landing screen exposes one primary action (`Continue with university account`), a `Staff view` switch with live open-queue count, and a persistent SOS entry point.
- Student dashboard offers three paths: **Student Support Form**, **AI Assistant**, and **SOS — I need help now**.
- The form uses four plain-language topic cards — Exam stress, Can't sleep, Money worries, Something else — followed by conditional questions, optional free text, and a mandatory safety check. A `Fill Riya's example` shortcut supports demos.
- The AI Assistant provides a chat UI with starter prompts and a pinned safety question. Students can switch to `Talk to a person instead` from either intake path.

### 2. AI-assisted intake and fixed-rule routing

- `POST /api/analyze` sends the compiled concern to Gemini with a strict JSON schema and returns:
  - `category`: `academic` | `wellbeing` | `financial` | `accommodation` | `other`
  - `urgency`: `mild` | `moderate` | `high`
  - `summary`: a two-sentence, student-reviewable summary
- The configured model is `gemini-4-hydrogen` with `ThinkingLevel.LOW` in `server.ts`. The API key stays server-side.
- `src/utils/aiClient.ts` applies a 12-second timeout, validates the response, and falls back to a local keyword classifier so the demo never breaks.
- `src/utils/routingEngine.ts` maps category + urgency to a support team, next step, contact window, rationale, and interim resources. This layer is deterministic and contains no AI calls.
- The review screen lets students edit the summary, explicitly approve sharing, or keep mild concerns private as self-help only.

### 3. Instant SOS and crisis escalation

- The red SOS action is always available in the student top bar and as a fixed mobile thumb-zone button.
- `src/utils/safety.ts` performs deterministic crisis-phrase detection before analysis, during form entry, in assistant chat, and while editing the summary.
- Answering `Yes` to the explicit safety question jumps straight to SOS. AI chat is never used on the SOS screen.
- The SOS screen provides tap-to-call crisis lines (Campus Crisis Line placeholder and Tele-MANAS `14416`) and a `Notify a human responder` action.
- Notifying a responder creates a high-urgency `SOS-*` request in the staff queue, pre-assigned to the on-duty responder, and prevents duplicate open SOS alerts for the same student.

### 4. Real-time staff triage dashboard

- KPI cards: **Total Requests**, **Pending / Unassigned**, **Ongoing / Assigned**, and **Urgent / SOS**.
- Operations table columns: Student ID, Student Name, Request Category, Slot / Time, Dept Allotted, and Status.
- Queue filters: All, Unassigned, High urgency. Search matches student, ID, request ID, summary, team, category, contact window, or assigned staff.
- Detail drawer shows the student-approved summary, category, urgency, recommended team, and suggested next step.
- Staff can assign a named team member (which advances `Received`/`Reviewing` to `Assigned`) and set status through `Received` → `Reviewing` → `Assigned` → `Booked` → `Closed`.
- Status changes are timestamped in request history; staff notes and status changes appear immediately on the student dashboard.

### 5. Student tracking and confidential support

- Each request renders a five-stage live timeline plus current status, assigned staff member, expected contact window, staff note, approved summary, and interim resources.
- Mild concerns with optional sharing can be saved as a **private self-help toolkit**, explicitly labeled as not shared with university staff.
- Sharing is opt-in: the student must review and edit the summary and check an explicit consent box before a request enters the staff queue.
- Confidentiality is implemented through consent and the private self-help path. There is no separate anonymous-request flow in this prototype; requests are tied to the demo student record.

### Safety and AI boundaries

| Guardrail | Implementation |
| --- | --- |
| AI scope | Gemini only classifies category/urgency and drafts a summary. |
| Routing | Fixed rules in `routingEngine.ts`; never an AI decision. |
| Safety | Explicit safety question + deterministic keyword detection + human-only SOS screen. |
| Consent | No staff visibility until the student approves the summary. |
| Human escalation | SOS notification creates an urgent staff-queue item immediately. |

## Tech Stack & Architecture

### Stack

| Layer | Technology | Version (`package.json` → `bun.lock`) | Notes |
| --- | --- | --- | --- |
| UI | React, React DOM | `^19.0.1` → `19.3.1` | Component-based SPA with local state |
| Language | TypeScript | `^7.0.2` → `7.0.2` | `bun run lint` runs `tsc --noEmit` |
| Build/dev | Vite | `^8.3.0` → `8.4.2` | Vite middleware mode during development |
| React plugin | `@vitejs/plugin-react` | `^6.1.1` → `6.3.1` | Fast Refresh for React |
| Styling | Tailwind CSS | `^4.3.3` → `4.3.5` | Custom theme and design tokens in `src/index.css` |
| Styling plugin | `@tailwindcss/vite` | `^4.3.3` → `4.3.5` | Tailwind integration for Vite |
| Fonts | Google Fonts | — | Plus Jakarta Sans, Public Sans, IBM Plex Mono |
| Icons | `lucide-react` | `^0.546.0` → `0.546.0` | Interface icon set |
| Backend | Express | `^4.21.2` → `4.22.3` | JSON API + static/SPA serving |
| Dev runner | `tsx` | `^4.21.0` → `4.23.15` | Runs `server.ts` directly |
| Environment | `dotenv` | `^17.2.3` → `17.4.2` | Loads `.env` in `server.ts` |
| AI | `@google/genai` | `^3.9.0` → `3.9.0` | Gemini classification, summaries, and chat replies |
| Data | In-memory React state + `src/data/mockData.ts` | — | No database; demo data resets on refresh |

`motion` is declared in `package.json` but is not imported anywhere in `src/`.

### Architecture

```text
Browser (React SPA)
├── Student flow
│   Login → Dashboard → Support Form / AI Assistant
│         → Review & Consent → Dashboard timeline
├── Staff flow
│   StaffView → KPI cards + triage table + detail drawer
└── Shared state in src/App.tsx
    requests · private self-help records · SOS state
            │
            │ fetch /api/analyze, /api/chat
            ▼
Express (server.ts)
├── POST /api/analyze  → Gemini structured classification + summary
├── POST /api/chat     → Gemini short supportive reply
├── Dev:  Vite middleware (HMR)
└── Prod: serve dist/ + SPA fallback
```

### API endpoints

| Method | Path | Request body | Success response | Failure behavior |
| --- | --- | --- | --- | --- |
| `POST` | `/api/analyze` | `{ "text": string, "source": string }` | `{ "category", "urgency", "summary", "engine": "gemini" }` | `400` missing text; `503` missing/placeholder key; `502` Gemini error or invalid schema |
| `POST` | `/api/chat` | `{ "messages": [{ "role", "text" }], "studentName": string }` | `{ "reply": string, "engine": "gemini" }` | `400` no messages; `503` missing/placeholder key; `502` Gemini error or empty reply |
| `GET` | `*` | — | `index.html` from `dist/` | Production only; `404` if the build is missing |

`/api/chat` sends only the last eight transcript messages to Gemini. The client falls back to calm offline prompts when the API is unavailable.

### Folder structure

```text
.
├── public/images/                 # SAHAARA logo and support card artwork
├── docs/screenshots/              # README screenshots
├── src/
│   ├── App.tsx                    # Shared state, screen flow, staff/student actions
│   ├── main.tsx                   # React entry point
│   ├── index.css                  # Tailwind import, theme tokens, base styles
│   ├── types.ts                   # Domain types (requests, status, staff, analysis)
│   ├── assets/images/             # Landing hero image
│   ├── components/
│   │   ├── LoginScreen.tsx        # Landing / unified entry
│   │   ├── StudentDashboard.tsx   # Student entry cards + request tracking
│   │   ├── SupportForm.tsx        # Guided intake + safety check
│   │   ├── AiAssistant.tsx        # Conversational intake
│   │   ├── ReviewAndConfirm.tsx   # Editable summary + consent + private path
│   │   ├── SosScreen.tsx          # Human-only crisis escalation
│   │   ├── StaffView.tsx          # KPI dashboard + triage table + drawer
│   │   ├── TopBar.tsx             # Role switch, SOS, branding
│   │   └── StepProgress.tsx       # 4-step intake progress
│   ├── data/mockData.ts           # Demo student, staff, and seeded requests
│   └── utils/
│       ├── aiClient.ts            # API calls, timeouts, keyword fallback
│       ├── routingEngine.ts       # Deterministic routing rules
│       └── safety.ts              # Crisis-phrase detection + safety question
├── server.ts                      # Express server + Gemini endpoints + Vite mount
├── vite.config.ts                 # React/Tailwind plugins, aliases, build config
├── package.json
└── .env.example
```

## Local Setup & Running Instructions

### Prerequisites

- **Bun** (recommended; the repo includes `bun.lock`) or **Node.js 20.19+ / 22.12+** with npm (Vite 8 requirement).
- A Gemini API key is optional for the demo, required for live AI responses.

### Run with Bun (recommended)

```bash
bun install
cp .env.example .env
# Edit .env and set GEMINI_API_KEY to a real key (optional for the fallback demo)
bun run dev
```

Open **http://localhost:3000**.

`bun run dev` executes `tsx server.ts`. The Express server mounts Vite in middleware mode; there is no separate frontend dev server.

### Run with npm

```bash
npm install
npm run dev
```

The same server starts at **http://localhost:3000**. `npm run dev` is also mapped to `tsx server.ts`.

### Environment variables

| Variable | Required | Behavior |
| --- | --- | --- |
| `GEMINI_API_KEY` | No, for demo | Enables `/api/analyze` and `/api/chat`. A missing value or the placeholder `MY_GEMINI_API_KEY` returns `503`, and the UI uses the keyword fallback and offline assistant replies. |
| `PORT` | No | Server port. Defaults to `3000`. |
| `APP_URL` | No | Present in `.env.example` for the hosting environment; not read by the current server code. |

`.env` is gitignored; only `.env.example` is committed.

### Production build

```bash
bun run build
NODE_ENV=production bun server.ts
```

This builds the SPA into `dist/` and serves it through Express with an SPA fallback. The server listens on `PORT` (default `3000`). The package script `bun run start` maps to `node server.ts` and requires Node.js 22.18+ for native TypeScript execution.

### Demo walkthrough

1. Open the app and select **Continue with university account**.
2. Choose **Student Support Form** → **Fill Riya's example** → **Submit concern**.
3. Review the fixed-rule next step, edit the summary if desired, approve it, and share.
4. Switch to **Staff view**, select the request row, assign a staff member, change its status, and add a note.
5. Switch back to **Student view** to see the live timeline and staff update.
6. Trigger **SOS** from the top bar, select **Notify a human responder**, then check the staff queue for the urgent `SOS-*` request.

## Prototype Scope

- No authentication, database, email, or SMS integration. `Sign In` is a demo action, and all data lives in React state for the current session.
- `docs/screenshots` and the seeded requests use sample names, staff, and contact details. Crisis-line numbers are placeholders and must be replaced before any real deployment.
- Gemini output can be wrong or unavailable. Routing remains deterministic, safety checks remain local, and the SOS path never depends on AI.
- This is a hackathon prototype, not a production clinical or emergency-response system.
