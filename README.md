# PathAbroad

**Lead capture and a counsellor CRM for study-abroad consultancies: an eligibility quiz that doubles as the lead form, results that show the reasoning behind every match, and a drag-and-drop pipeline with documents, tasks and a source report.**

**Live:** https://pathabroad-study-abroad-crm.vercel.app · **Quiz:** [/quiz](https://pathabroad-study-abroad-crm.vercel.app/quiz) · **CRM:** [/crm](https://pathabroad-study-abroad-crm.vercel.app/crm)

![PathAbroad: study-abroad lead capture and CRM](screenshots/cover.png)

## What it does

### Public site

- **Eligibility quiz (signature):** five steps — destinations, course, marks, budget and intake, then contact details. A panel beside it keeps a running summary and a live count of how many courses are a realistic fit, so students can see the answer forming before they hand over a phone number. Percentages convert to CGPA at the standard 9.5 divisor, and "IELTS not taken yet" is a first-class answer.
- **Results that show their working:** each course is scored out of a fixed 128 points and normalised to 100 — level 26, subject 22, chosen country 16, entry CGPA 14, budget 16, IELTS 12, intake 8, work rights 10, scholarship 4. Every row lists what the student clears **and what they don't**, the yearly cost of tuition plus living, and a verdict of strong, possible or a stretch. The scoring table is printed on the page.
- **Destinations:** six countries compared on tuition, living costs, post-study work rights, minimum IELTS and intakes, each with the courses in the catalogue.
- **Book counselling:** a free 30-minute session, with weekday slots and an optional course to discuss. Both the quiz and this form create a lead.

### Counsellor CRM

- **Kanban pipeline** (dnd-kit): New → Counselled → Applied → Offer → Visa → Enrolled. Drag a card to move a lead, or open it for the detail view. Leads from the quiz and the form arrive in New automatically.
- **Lead detail:** a timeline of every stage change, call, note and document; a **document checklist that follows the stage** (two documents at Counselled, six at Applied, eight at Visa); tasks with due dates; notes; and the shortlist.
- **Message templates:** WhatsApp and email templates per stage with `{{placeholders}}` filled from the lead — first name, counsellor, top country, shortlist and institution — copied in one click, which also logs the send to the timeline.
- **Due today:** every open task at or past its due date, across all leads, with overdue flagged.
- **Source report:** where leads come from, the pipeline by stage, and **which quiz score bands actually reach application** — the question a consultancy actually wants answered.

### Honest by design

- No invented visa success rates, testimonials or university partnerships.
- Courses the student is a stretch for are shown, with the reason.
- Costs are yearly ranges covering tuition **and** living, not tuition alone.
- A Google reviews widget in its not-connected state.
- Every page is noindex, and the contact details are non-dialable placeholders.

## Screens

| | |
|---|---|
| ![Home](screenshots/desktop-home.png) | ![Quiz step](screenshots/desktop-quiz-step.png) |
| ![Results with reasoning](screenshots/desktop-quiz-reasoning.png) | ![Destinations](screenshots/desktop-destinations.png) |
| ![Kanban pipeline](screenshots/desktop-crm-kanban.png) | ![Lead detail](screenshots/desktop-crm-lead.png) |
| ![Templates](screenshots/desktop-crm-templates.png) | ![Source report](screenshots/desktop-crm-report.png) |

| Mobile: quiz | Mobile: marks | Mobile: results | Mobile: CRM |
|---|---|---|---|
| ![Quiz](screenshots/mobile-quiz-destination.png) | ![Marks](screenshots/mobile-quiz-marks.png) | ![Results](screenshots/mobile-quiz-results.png) | ![CRM](screenshots/mobile-crm.png) |

Walkthrough video (mobile): [`screenshots/walkthrough.webm`](screenshots/walkthrough.webm) · [MP4](screenshots/walkthrough.mp4)

## Stack

- **Framework:** Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict)
- **UI kit:** Mantine 9 (Stepper, forms, Drawer, Tabs, Table, Notifications) with a custom royal-blue and sunny-yellow theme; Outfit via `next/font`
- **Kanban:** dnd-kit (pointer and keyboard sensors, drag overlay)
- **Charts:** `@mantine/charts` on Recharts (donut and bar)
- **Illustrations:** hand-written inline SVG spots, so there are no image requests
- **Validation:** zod, shared by the API route and the forms
- **Adapters:** Resend, a CRM webhook, and the WhatsApp Cloud API
- **Testing and hosting:** Playwright, ESLint, Vercel

## Architecture

The catalogue (six countries, eighteen courses), the pipeline stages, the document matrix and the templates are typed data. `matchProgrammes()` is a pure function: it returns a score, a verdict and an array of `{ ok, text }` reasons, so the results page renders the explanation rather than re-deriving it, and the same function powers the live count inside the quiz.

Leads captured in the browser are merged over the seeded pipeline, with edits held separately, so the CRM is fully interactive with no backend. `POST /api/leads` validates with zod, rate-limits by IP, drops honeypot submissions silently, and runs whichever adapters have keys set.

Mantine components are client components, so each route is a thin server shell that exports `metadata` and renders a client content component — which keeps the metadata on the server while letting compound components like `Grid.Col` work.

```mermaid
flowchart LR
  S[Student] --> Q[Eligibility quiz · 5 steps]
  Q --> M[matchProgrammes: score + reasons]
  M --> R[Results: countries, courses, why]
  S --> C[Counselling form]
  Q & C --> API[/api/leads · zod · rate limit · honeypot/]
  API -->|RESEND_*| E[Team inbox]
  API -->|CRM_WEBHOOK_URL| W[CRM / Zapier / n8n]
  API -->|WHATSAPP_TOKEN| WA[WhatsApp first contact]
  API -->|no keys| D[Demo mode]
  Q & C --> B[(Browser store)] --> CRM[/crm/]
  CRM --> K[Kanban · dnd-kit]
  CRM --> L[Lead detail: timeline, docs, tasks, templates]
  CRM --> T[Due today]
  CRM --> SR[Source report: which quiz bands convert]
```

## Run it

```bash
pnpm install
pnpm dev                       # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm build
pnpm start --port 3800 &
pnpm test:e2e                  # Playwright, against :3800
BASE_URL=https://pathabroad-study-abroad-crm.vercel.app pnpm test:e2e
BASE_URL=https://pathabroad-study-abroad-crm.vercel.app pnpm shots
```

## Environment variables

Nothing is required. See `.env.example`.

| Variable | Turns on |
|---|---|
| `RESEND_API_KEY`, `RESEND_FROM`, `TEAM_EMAIL` | Emails the counselling team each new lead |
| `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET` | POSTs each lead to a real CRM, Zapier or n8n |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Sends the first-contact WhatsApp template |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata |

## Lighthouse

Mobile, measured on the live site with Lighthouse 13.7.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` home | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| `/quiz` | 100 | 100 | 100 | 100 | 1.1 s | 0 |
| `/destinations` | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| `/counselling` | 100 | 100 | 100 | 100 | 1.1 s | 0 |
| `/crm` | 99 | 100 | 100 | 100 | 1.3 s | 0.014 |

Measured 9 December 2026.

Accessibility note: Mantine's default `dimmed` grey (3.32:1 on white) and its light-variant green
and amber badge text fall below AA at small sizes. The theme overrides all three with darker tones.

SEO note: PathAbroad is a sample business, so every page is `noindex` for all search engines and
can never rank as a real consultancy. Only the Internet Archive's crawler is allowed, which is why
Lighthouse's crawlability check passes.

## Image credits

No photographs are used. The mark, the spot illustrations and all other artwork are original inline SVG. The type is Outfit (SIL Open Font License) via Google Fonts, and the flags are Unicode emoji.

PathAbroad, its counsellors, leads, universities, course fees and contact details are sample content. Entry requirements, costs and visa notes are illustrative and are not advice.

---

Built by Boolean Works — [booleanworks.com](https://booleanworks.com) — available for projects like this.
