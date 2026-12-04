# Kinetiq — Engineering intelligence, visually

An interactive engineering academy: 216 animated lessons across AI agents,
cloud architecture, DevOps, system design and algorithms, with a cloud design
lab, nine certification exams, a credentials wallet and printable certificates.

Kinetiq is a **rebranded, independently built learning platform**. Its content
structure and lesson material were researched from the publicly accessible
[AI Atlas](https://aiatlas.codefirsttech.ai/) site (designed by Code First
Technologies) and reimplemented with an original identity, interface and
architecture. It is not affiliated with, endorsed by or presented as an official
product of that company.

Everything runs in the browser: no server, no account, no API keys, no tracking.
Progress, exam attempts, certificates and playground designs are stored in
`localStorage` on the device.

## Brand

| | |
| --- | --- |
| **Name** | Kinetiq |
| **Tagline** | Engineering intelligence |
| **Mark** | A gradient "signal gate": two chevrons firing a node out of an orbit |
| **Palette** | Violet `#7c5cff` → indigo `#5b6cff` → cyan `#22d3ee`; ink `#07090f` in dark, `#f6f7fb` in light |
| **Type** | Space Grotesk (display), Inter (UI), JetBrains Mono (codes) |
| **Assets** | `public/favicon.svg`, `src/components/Logo.jsx` (inline SVG, no image files) |

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # static build in dist/
npm run preview    # serve the production build
```

Requires Node.js 18+.

## Routes

| Route | Page |
| --- | --- |
| `#/` | Home: hero, learning tracks, 65 module cards, progress |
| `#/stories` | Story concepts |
| `#/<lesson-slug>/<scene>` | Lesson player (scene 1-based, interactive diagram) |
| `#/playground/azure` | Azure design lab |
| `#/playground/aws` | AWS design lab |
| `#/exam` | Certification catalogue |
| `#/exam/<exam-id>` | Exam brief and start / practice |
| `#/exam/<exam-id>/take` | Timed exam, results, answer review and certificate |
| `#/certificates` | Credentials wallet: every stored attempt and certificate |
| `#/verify?code=<code>` | Certificate verification |
| `#/kevvutest` | Practice studio with instant feedback |
| anything else | Not-found page |

## Features

**Learning**
- 216 lessons / 65 modules / 11 tracks / 1890 scenes, progress per lesson module.
- Scene stage: animated request paths, zones, notes, metrics, legend,
  pan/zoom, and **click any component to inspect it**.
- Step timeline, keyboard navigation, autoplay, narration via Web Speech API.
- Search across concepts, modules and lessons (`/` shortcut).
- Story lessons with a mode switch that re-renders the scene.

**Credentials (preserved and improved)**
- Nine exams with a timed runner, question palette, flags, submit
  confirmation, /1000 scaled scoring and answer review.
- Every attempt is stored locally with its id, score, date and certificate
  code. Previously issued codes remain valid and are still listed.
- New branded certificate: learner name, course, level, score, issue date and
  certificate ID, with **Download / print certificate** (print-isolated page),
  **Copy verify link** and **Verify** actions.
- Credentials wallet lists all attempts (earned and not yet passed) without
  claiming a pass that did not happen.
- Verification page resolves codes issued in this browser; the page states
  plainly that this build verifies locally.

**Design labs** — Azure (~55 resources) and AWS (~40) catalogues, nesting,
connections, properties, checks, templates, export, build guide, undo/redo.

**Practice studio** — pick a path, filter by concept, 5/10/20 questions,
instant feedback with lesson links.

## 3D and motion

- `three` + `@react-three/fiber` render the hero intelligence graph
  (`src/components/Scene3D.jsx`), lazy-loaded in its own chunk and only mounted
  after a WebGL capability probe.
- If WebGL is unavailable, the context is lost, no frame is presented within
  ~3 s, or the user prefers reduced motion, the hero falls back to a
  theme-aware SVG agent diagram (`HeroVisual.jsx`).
- Motion respects `prefers-reduced-motion` and the in-app reduced-motion
  setting; all other animation is CSS-based.

## Architecture

```
index.html                  static splash, fonts, theme bootstrap
vite.config.js
src/
  main.jsx                  mount + splash hand-over
  App.jsx                   routing, theme, error boundary, suspense
  styles/global.css         base system and page styles
  styles/brand.css          Kinetiq tokens, premium surfaces, print rules
  lib/
    router.js               hash router
    course.js               course structure helpers
    search.js               search index
    progress.js             localStorage progress/settings/exam results
    exam.js                 exam catalogue, generation, scoring, codes
    playground-data.js      Azure/AWS catalogues, templates, checks
  components/
    Header.jsx, Footer.jsx, Logo.jsx, Loading.jsx
    Hero3D.jsx, Scene3D.jsx, HeroVisual.jsx
    Certificate.jsx         branded certificate + print/verify actions
    Stage.jsx, ScenePanel.jsx, CourseSidebar.jsx, SearchBox.jsx
    ErrorBoundary.jsx, AppearancePanel.jsx, ConsentBanner.jsx, Icon.jsx
  pages/
    Home, Lesson, Stories, Playground, ExamList, ExamDetail, ExamRunner,
    Certificates, Verify, Practice, NotFound
  data/
    course.json             11 concepts, 65 modules, 216 lessons
    lessons/*.js            216 lesson scene modules
docs/RESEARCH.md            research log, feature checklist, limitations
```

## Notes and limitations

- Exam questions are generated from lesson takeaways, so wording differs from
  the reference's proprietary bank; proctoring and email verification are not
  reproducible without that backend.
- Certificates are issued and stored per browser. Verification is local by
  design and the UI says so; clearing site data removes them (export the PDF
  to keep a copy).
- The 3D hero requires WebGL. On devices without it (or in a background/
  minimised window) the SVG fallback is shown instead.
- The 3D chunk is ~820 kB raw / ~221 kB gzipped and is loaded lazily, never on
  first paint.
- Content structure and lesson text originate from the reference site; see
  `docs/RESEARCH.md` for attribution and scope.
