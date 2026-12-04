# AI Atlas — independent recreation

A complete, independently runnable recreation of the publicly accessible
**AI Atlas** application at <https://aiatlas.codefirsttech.ai/> (designed &
developed by [Code First Technologies](https://codefirsttech.ai)).

The app is a visual learning platform: 216 animated, narrated lessons across
11 concepts, three "story" lessons with switchable modes, a cloud design
playground (Azure and AWS), nine certification exams with scoring and local
certificates, certificate verification, and a practice arena ("KevvuTest").

Everything runs in the browser. There is no server, no account, no API key and
no tracking. Progress, exam attempts and playground designs are stored in
`localStorage` on the device.

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

Production build:

```bash
npm run build      # outputs static files to dist/
npm run preview    # serve the production build locally
```

Requirements: Node.js 18+.

## Routes

| Route | Page |
| --- | --- |
| `#/` | Home: hero, concept grid, featured modules, search |
| `#/stories` | Story concepts and the three story lessons |
| `#/<lesson-slug>/<scene>` | Lesson player (scene 1-based) |
| `#/playground/azure` | Azure design playground |
| `#/playground/aws` | AWS design playground |
| `#/exam` | Certification catalogue |
| `#/exam/<exam-id>` | Exam brief, sections, start / practice |
| `#/exam/<exam-id>/take` | Timed exam runner, results and answer review |
| `#/verify?code=<code>` | Certificate verification |
| `#/kevvutest` | Practice arena with instant feedback |

Unknown routes render a "not found" page with links back into the course.

## Content and data

`src/data/course.json` holds the concept → module → lesson structure and each
lesson's metadata (title, summary, minutes, level, scene count, goals,
takeaways, story flag). `src/data/lessons/*.js` are the 216 lesson scene
modules (cast, steps, flows, zones, notes, metrics, final takeaways).

Both were extracted from the reference site's own public material: its
`/llms.txt` index and the 216 lazily loaded lesson modules it serves. No
private endpoints, accounts or credentials were used. The lesson text, example
stories and structure are the work of Code First Technologies; this repository
is an independent recreation built for study and demonstration and is not
affiliated with or endorsed by them.

## Project structure

```
index.html
vite.config.js
public/favicon.svg
src/
  main.jsx            app entry
  App.jsx             route → page mapping, theme application
  styles/global.css   design tokens, components, responsive + print rules
  lib/
    router.js         hash router (useRoute, href, navigate)
    course.js         course totals, lookup, neighbours, progress helpers
    search.js         lesson/module/concept search
    progress.js       localStorage: lesson progress, settings, exam results
    exam.js           9 exam definitions, question generation, scoring
    playground-data.js Azure/AWS resource catalogs, templates, checks
  components/
    Header.jsx        top bar, playground menu, mobile bottom nav
    Footer.jsx        footer, cookie settings, verify link
    Icon.jsx          inline SVG icon set
    Avatar.jsx        brand mark
    SearchBox.jsx     search input with "/" shortcut
    CourseSidebar.jsx concept/module/lesson navigation with progress
    ScenePanel.jsx    scene step text, flow list, timeline
    Stage.jsx         SVG scene renderer (nodes, flows, zones, notes, metrics)
    HeroVisual.jsx    animated home hero diagram
    AppearancePanel.jsx theme, palette, text size, motion
    ConsentBanner.jsx cookie notice stored locally
  pages/
    Home.jsx  Lesson.jsx  Stories.jsx
    Playground.jsx  ExamList.jsx  ExamDetail.jsx  ExamRunner.jsx
    Verify.jsx  Practice.jsx  NotFound.jsx
docs/RESEARCH.md      research notes, feature checklist, limitations
```

## Tech

- React 18 + Vite 5 (no router, state, UI or styling dependencies).
- Hash routing so the built site works on any static host.
- Scenes are rendered as SVG/CSS 2.5D diagrams with an auto-fit camera,
  animated flow dots, zones, notes, metrics and an optional narration via the
  browser's Web Speech API.
- All content, exams, certificates and playground designs work offline.

## Notes and known limitations

- The reference's exam question bank, proctoring, email verification and
  server-side certificate register are proprietary and not publicly
  accessible. This build generates exam questions deterministically from the
  lessons' authored takeaways, scores them locally, and issues a local
  certificate code; verification therefore only finds credentials issued in
  the same browser.
- Narration uses the browser's speech synthesis rather than the reference's
  pre-recorded voice, so voice availability and quality depend on the OS.
- Scene layouts are reconstructed from the published scene data; a few dense
  scenes place nodes or notes closer together than the original.
- The original app's account features, cloud progress sync and server
  analytics are out of scope (no backend is available).

See `docs/RESEARCH.md` for the full inspection log and feature checklist.
