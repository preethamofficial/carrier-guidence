# Research and recreation notes

Reference: <https://aiatlas.codefirsttech.ai/#/> — "AI Atlas", designed and
developed by Code First Technologies. Inspected with a live browser session and
with the site's own public assets.

## 1. Application overview

A single-page learning product with five public areas:

1. **Learn** — 216 lessons in 11 concepts / 65 modules. Each lesson is a
   narrated sequence of animated scenes. A lesson page has a course sidebar, a
   scene stage with a step timeline, and an explain panel (problem / concept /
   mechanism / trade-off / takeaway) plus goals.
2. **Stories** — three "story concept" lessons that teach one idea as a short
   film, with a mode switch (e.g. HTTPS vs HTTP) that changes the same journey.
3. **Playground** — a cloud architecture designer for Azure and AWS: drag or
   click resources from a categorised catalogue, nest containers, connect boxes,
   edit properties, read checks/warnings, apply templates, export JSON and read
   a build guide.
4. **Certification** — nine exams (CFT-AZ-101, CFT-AI-201, CFT-OPS-201,
   CFT-DSO-301, CFT-DSA-201, CFT-SYS-301, CFT-PM-201, CFT-LC-201), with a
   brief page (sections and weights, at-a-glance panel, name on certificate),
   a timed runner with question palette, flagging and review, a /1000 scaled
   score, section performance and per-question answer review, plus a public
   certificate verification page.
5. **KevvuTest** — a practice arena: pick a path, optionally narrow to a
   concept, choose 5/10/20 questions, answer with instant feedback and an
   explanation linking back to the lesson.

Global UI: sticky top bar with pill navigation and a Playground menu, an
Appearance panel (theme, palette, text size, reduced motion), a cookie notice,
a footer with verification and cookie settings, and a mobile bottom tab bar.

## 2. Routes inspected

| Reference route | What was inspected |
| --- | --- |
| `#/` | Hero, stats, search, concept cards, featured modules, footer |
| `#/stories` | Story hero, three story cards, "play the first story" |
| `#/<lesson>/<scene>` | Player: sidebar, stage, timeline, explain panel, navigation, narration control, keyboard |
| story lessons | Mode switch (HTTPS/HTTP), scene change, metrics change |
| `#/playground/azure` | Empty state, catalogue with category groups, toolbar (undo/redo, zoom, panel, tidy up, labels, templates, export, build guide, AWS switch, fullscreen), properties/outline/checks tabs |
| `#/playground/aws` | Same shell with the AWS catalogue |
| `#/exam` | Nine certification cards grouped by level with filter chips |
| `#/exam/<id>` | Brief, sections and weights, at-a-glance, name field, start / practice |
| `#/exam/<id>/take` | Timer, question types (single, multi, yes/no), palette, flag, submit dialog, results, section performance, answer review |
| `#/verify` | Code entry form and not-found state |
| `#/kevvutest` | Path picker, concept filters, question count, runner with instant feedback |

Responsive layouts were checked at desktop (1440×900) and phone (390×844)
widths; the app collapses to a single column with a bottom tab bar and hides
non-essential panels on small screens.

## 3. Data and content model

The public site exposes its whole structure in `/llms.txt` (concepts, modules,
lesson slugs, titles, scene counts, levels, minutes) and serves every lesson as
a lazily imported ES module whose default export contains the full scene data:

```
lesson = {
  slug, title, subtitle, concept, module, minutes, level,
  cast: [{ id, name, kind, role, icon }],
  steps: [{
    phase, tag, title, body,
    show: [ids],                   // nodes visible in this scene
    set: { nodeId: { badge, tone, caption } },
    flows: [{ from, to, label, status, dashed }],
    links: [{ from, to, kind }],
    zones: [{ label, tone, nodes }],
    notes: [{ at, title, body, tone, side }],
    metrics: [{ label, value, tone }],
    timeline: [...],
    say: [{ who, text }],
    modes: { https: {...}, http: {...} }   // story lessons only
  }],
  goals: [...], takeaways: [...]
}
```

Concepts and lesson counts (match the reference exactly): AI Agents & LLMs 23,
Azure Cloud 27, AIOps 9, MLOps 8, DevOps 23, DSA 35, System Design 33,
Project Management 17, SDLC 15, Networking 23, Story 3 — 11 concepts,
65 modules, 216 lessons, 1890 scenes.

The playground catalogues (Azure ~55 resources in 13 groups, AWS ~40 in 10
groups), templates, property schemas and checks were reconstructed from the
reference's visible catalogue, category names, empty state copy and inspector
layout.

## 4. Feature checklist

### Global
- [x] Pill navigation, Playground dropdown, active states, badge "NEW"
- [x] Mobile bottom navigation
- [x] Appearance panel: light/dark/system theme, three accent palettes, text
      size, reduced motion, stored locally
- [x] Cookie notice with accept and "cookie settings" re-open
- [x] Footer with attribution, LinkedIn, verification and local-progress note
- [x] Unknown routes → not-found page

### Learn
- [x] Concept → module → lesson sidebar with per-module progress and collapse
- [x] Search concepts/modules/lessons (search box, "/" shortcut, grouped results)
- [x] Lesson player: scene stage, auto-fit camera, nodes with icons/badges,
      flows with animated dots and labels, zones, notes, metrics, legend
- [x] Step timeline with previous/next, phase chips, keyboard arrows
- [x] Explain panel tabs: Explain / Scenes / Goals, key idea callout
- [x] Narration toggle (Web Speech API), autoplay scenes
- [x] Completion tracking, next/previous lesson, "up next" card
- [x] Print/PDF stylesheet for the explain panel

### Stories
- [x] Story hero and cards with level, minutes, scene count
- [x] Story lesson with mode switch that re-renders the scene

### Playground
- [x] Azure and AWS catalogues with search, grouped categories, collapse
- [x] Click-to-add and drag-and-drop onto canvas; nesting in containers with
      parent validation
- [x] Select, move, resize (container size), delete (Del), duplicate
- [x] Connect boxes with the "+" handle, connection labels, delete connections
- [x] Properties panel driven by each resource's field schema
- [x] Outline tree, checks panel with pass/warn/fail and counts
- [x] Templates, tidy up, zoom controls, grid/labels toggles, fullscreen
- [x] Export design as JSON download; build guide per platform
- [x] Undo/redo history, design persisted per platform in localStorage

### Certification
- [x] Catalogue grouped by level with filters
- [x] Exam brief: sections/weights, at-a-glance, path progress, name field
- [x] 40-question exam generated from the path's lessons: single answer,
      multiple answer and yes/no, with per-question lesson topic
- [x] Timer with auto-submit, question palette, flagging, clear answer,
      previous/next, submit confirmation
- [x] Scaled score /1000, pass mark 700, pass/fail result, section performance,
      answer review with correct answers and lesson links
- [x] Certificate with name, score, date and deterministic code
- [x] Verification page: found and not-found states

### KevvuTest
- [x] Path selection (9 paths), concept filter, 5/10/20 questions
- [x] Instant feedback, explanations, lesson links, running score summary

## 5. Backend / API requirements identified

The reference is a client-rendered SPA whose lesson content is served as static
modules. Its exam bank, proctoring, email-verified delivery, certificate
register and analytics require a private backend that is not reachable without
an account and is not part of the public bundle. No public API endpoints for
those flows were discoverable, and no attempt was made to access anything
unauthorised.

## 6. Features that could not be reproduced, and why

| Feature | Why | Alternative implemented |
| --- | --- | --- |
| Server-side exam question bank | Proprietary, not in the public bundle | Questions generated deterministically from each lesson's authored takeaways and summaries; wording differs from the real bank |
| Proctored, email-verified exam delivery | Needs the private backend and identity provider | Local timed runner with the same UX (palette, flags, review, scale) |
| Cross-device certificate verification | Needs the server-side register | Deterministic local code, verified against attempts stored in this browser; the page states this explicitly |
| Accounts, cloud progress sync | No public auth API | All progress and settings in `localStorage` |
| Pre-recorded narration audio | Audio files are not part of the public assets | Browser speech synthesis, toggleable |
| Server analytics / consent backend | Private | Consent stored locally, no tracking |
| Exact per-scene geometry | Scene coordinates are authored per scene; recreated from data with a layout pass | Auto-fit camera and collision-aware layout, some dense scenes differ slightly |

## 7. Design system notes

- Typeface: Plus Jakarta Sans (UI and headings), JetBrains Mono for codes.
- Light theme: page `#f4f8fc`, surfaces white, ink near-black, accent blue
  `#2563eb`, soft accent `#eff5ff`, muted slate text, 1px hairlines, 14–18 px
  card radii, soft shadows, pill chips and buttons.
- Dark theme and three accent palettes provided by the appearance panel.
- Spacing scale 4/8/12/16/24/32; 1240 px content width, 1080 px for prose
  pages; 3-column lesson layout (sidebar / stage / explain) collapsing to one
  column under 960 px.

## 8. Verification performed

- `npm run build` completes (React 18 + Vite 5), static output in `dist/`.
- Dev server exercised in a real browser: home, lesson player (including
  keyboard and autoplay), story lesson with mode switch, playground (add,
  nest, properties, checks), exam catalogue, exam brief, timed runner, submit,
  results and review, practice arena with instant feedback, verification
  page, not-found route, and a 390 px mobile layout.
- Console checked after each flow; the only messages observed were Vite HMR
  notices. No failed asset requests.

## 9. Rebrand and premium rebuild (Kinetiq)

The second iteration replaces the initial visual identity with an original
product: **Kinetiq**. Nothing from the reference's brand is used in the UI;
the original lesson content and structure remain attributed here.

**Identity**
- Name "Kinetiq" (kinetic + IQ), tagline "Engineering intelligence".
- Original mark: gradient tile with two chevrons firing a node out of an orbit,
  drawn as inline SVG in `src/components/Logo.jsx` and `public/favicon.svg`.
- Palette: violet → indigo → cyan gradient, near-black ink, glass navigation.
- Type: Space Grotesk display, Inter UI, JetBrains Mono for codes.
- Dark theme is the default; light theme and three accent palettes remain in the
  Appearance panel. Tokens live in `src/styles/brand.css`.

**What changed**
- Every screen was restyled through a brand layer (navigation, hero, cards,
  filters, lesson chrome, exam runner, playground, footer, empty states).
- New pages/components: `Certificates` (credentials wallet), `Certificate`
  (shared renderer with print, verification link and copy), `Loading` (branded
  splash), `ErrorBoundary`, `Hero3D`/`Scene3D` (three.js hero), new
  `HeroVisual` SVG fallback, new `Logo`.
- The stage is now inspectable: clicking any component in a scene opens a focus
  card and highlights the node, on top of pan/zoom and animated flows.
- Static boot splash in `index.html` hands over to React without a white flash.

**Certificate preservation**
- Stored results keep their original shape (`id`, `examId`, `code`, `score`,
  `passed`, `date`, `name`, `questions`, `answers`, `perQuestion`) and storage
  keys (`atlas:exams`) so previously issued credentials are untouched.
- New codes use the `KNQ-` prefix; existing `CFT-` codes still verify because
  verification is a lookup of the stored attempt.
- A certificate for a failed attempt is rendered as an "Attempt record" and
  never claims a pass.
- Print CSS isolates exactly the certificate area for PDF export.

**3D decisions**
- `three` + `@react-three/fiber`, confined to one lazy chunk.
- Mounted only after a WebGL probe, with a 3.2 s watchdog and a
  `webglcontextlost` fallback to the SVG hero; reduced motion never mounts it.
- During verification the browser window was covered, so WebGL could not
  present frames and the fallback path was the one exercised (confirmed in the
  DOM). The 3D scene itself was code-reviewed and built, but not visually
  verified on a visible GPU surface.
