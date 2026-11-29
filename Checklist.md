# Interactive Fiction: Team Checklist

**Goal:** Reduce confusion, avoid overlap, and make dependencies clear before the **11 December 2026 deadline** (end of day).

**How to use this file:** Change `- [ ]` to `- [x]` when a task is done, then commit with a real message (for example, `docs: tick publish endpoint`). Always `git pull` before editing this file and `git push` after.

---

## Current Status

### Completed so far

- [x] Subject read, work split into Cindy and Divine
- [x] Checklist created

### Next priority tasks

- Repo + Prisma 7 setup (both together) — blocks everything
- Decide the start-scene model — blocks the Story/Scene schema
- Story & Scene schema + migration (Cindy) — blocks Choice and Playthrough
- Choice & Playthrough schema (Divine)
- Agree on the JSON contract — blocks the front end

### Current level reached

**10 / 13 / 16 / 18 → write the one that applies: none yet**

---

## Team Structure

> Who takes which part: **Cindy** · **Divine**
> Write names here and in the README.

### Cindy — Stories, Scenes & Publishing

Owns **Story and Scene models**, story/scene CRUD, publishing, pagination, story list, story editor, and scene editor screens.

Also owns **Rule 3: graph validation**.

### Divine — Choices, Playing & Move Rules

Owns **Choice and Playthrough models**, choices API, plays API, choice editor, and player screen.

Also owns:

- **Rule 2:** move legality, 409
- **Rule 1:** choice stays in its story, 400

> The subject forbids "one does front end, the other back end".  
> Each part touches Prisma, Express, the DOM, and fetch.  
> Each of us must be able to explain the other's part at the presentation.

---

## Core Rules

### Before starting any task

- Pull the latest code from GitHub.
- Check whether another task depends on yours.
- If blocked, message the other person immediately.

### Handoff rule

When a task is completed:

1. Push the code.
2. Test it with Postman, a REST client, or the browser.
3. Tell the other person exactly what changed.
4. Share endpoint and file names if needed.

### Conflict prevention

- One person per file whenever possible.
- Do not edit the other person's feature without telling them.
- Use separate branches:
  - `part1/...`
  - `part2/...`
- Merge to `main` only after testing.
- Make small commits with real messages under your own name. The commit history is graded.

---

## Phase 1 — Foundation

**Dates:** 29 November – 1 December  
**Target:** Level 10

### A. Shared Setup — Both Together

> **Must finish before any other work begins.**

**Tasks**

- [ ] Create a public GitHub repo and add both people as collaborators.
- [ ] Run `npm init`; install `express`, `prisma`, `@prisma/client`, and `@prisma/adapter-better-sqlite3`.
- [ ] Configure Prisma 7 consistently:
  - `prisma/schema.prisma` — provider, no URL
  - `prisma.config.mjs` — datasource URL
  - `db.js` — driver adapter
- [ ] Add scripts in `package.json`: `setup`, `start`, and `test`.
- [ ] Decide the start-scene model (`startSceneId` on Story or `isStart` on Scene) and write down why.
- [ ] Agree on JSON shapes and the error format `{ error, details }`.
- [ ] Create the folder structure: `routes/`, `public/` (ES modules), and `tests/`.
- [ ] Create a README skeleton with "who did what".
- [ ] Place a seed story in the project (8 scenes is enough).

**Deliverable**

- [ ] `npm install`, `npm run setup`, and `npm start` work.
- [ ] Both people can run the project locally.

### B. Database Models — Cindy

**Tasks**

- [ ] Create the Story model with the start-scene field chosen by the team.
- [ ] Create the Scene model (`title`, `body`, `isEnding`, and relation to Story).
- [ ] Add named relations between Story and Scene.
- [ ] Commit the migration.
- [ ] Add `GET /api/stories` and return JSON.

**Requirements before starting**

- Shared setup is complete.
- The start-scene model is decided.

**Deliverable**

- [ ] Story and Scene tables exist.
- [ ] Divine is unblocked — tell them as soon as this is pushed.

### C. Database Models — Divine

**Tasks**

- [ ] Create the Choice model with named relations to Scene (`fromScene` / `toScene`).
- [ ] Create the Playthrough model (which story, which current scene).
- [ ] Commit the migration.

**Requirements before starting**

- Scene model pushed by Cindy.

**Deliverable**

- [ ] Choice and Playthrough tables exist.
- [ ] Clean-clone check passes.

### D. Story List Page — Cindy

**Tasks**

- [ ] Show stories on the story list page, fetched from the API.
- [ ] Make the create-story form work end to end: create a story and see it appear.

**Deliverable**

- [ ] Level 10 reached ✅

---

## Phase 2 — Core CRUD + Front End

**Dates:** 2 December – 4 December  
**Target:** Level 13

### A. Stories & Scenes API + Screens — Cindy

**Tasks**

- [ ] Implement Story CRUD: `POST 201`, `PATCH`, and `DELETE 204`.
- [ ] Implement Scene CRUD (`/api/stories/:id/scenes`, `/api/scenes/:id`).
- [ ] Add server-side validation and display messages on the screen.
- [ ] Convert `req.params` and `req.query` values from strings.
- [ ] Return `404` for missing records.
- [ ] Create the story editor screen (fields and scene list).
- [ ] Create the scene editor screen (`title`, `body`, and "is an ending").
- [ ] Add loading, result, and error states to every Cindy screen.
- [ ] Check `res.ok` on every fetch and do not parse JSON after a `204`.

**Requirements before starting**

- Level 10 is complete.

**Deliverable**

- [ ] Stories and scenes can be created, edited, and deleted from the browser.

### B. Choices API + Player — Divine

**Tasks**

- [ ] Implement `POST /api/scenes/:id/choices` (201).
- [ ] Implement `PATCH /api/choices/:id` and `DELETE /api/choices/:id` (204).
- [ ] Add server-side validation for choice input.
- [ ] Create the choice editor: list choices leaving a scene with their targets.
- [ ] Create the player screen: scene text and choices as buttons.
- [ ] Add loading, result, and error states to every Divine screen.
- [ ] Check `res.ok` on every fetch.

**Requirements before starting**

- Scene CRUD from Cindy is working, so there are scenes to wire.

**Deliverable**

- [ ] Choices are wired between scenes from the browser.
- [ ] A player can read a story from start to finish ✅

### C. Shared Error Layer — Both

**Tasks**

- [ ] Add the final 404 layer, then error-handling middleware, in that order.
- [ ] Use the correct status codes everywhere: `200`, `201`, `204`, `400`, `404`.

**Deliverable**

- [ ] Level 13 reached ✅

---

## Phase 3 — The Server Owns the Truth

**Dates:** 5 December – 7 December  
**Target:** Level 16

### A. Robustness — Cindy

**Tasks**

- [ ] Decide and document how deleting a scene referenced by choices is handled: cascade, block with `409`, or another approach.
- [ ] Add central Prisma error mapping: `P2002 → 409`, `P2025 → 404`.
- [ ] Set the start scene through `PATCH /api/stories/:id` and verify it belongs to that story.
- [ ] Do not trust identity-like values from the query string.

**Deliverable**

- [ ] No `500` is returned for predictable errors.

### B. Playthroughs + Rules 1 & 2 — Divine

**Tasks**

- [ ] Implement `POST /api/plays { storyId }` to create a playthrough on the start scene.
- [ ] Implement `GET /api/plays/:id` to return the current scene and available choices.
- [ ] Implement Rule 2:
  - `POST /api/plays/:id/choices { choiceId }`
  - Return `409` if the choice does not leave the current scene.
  - Do not move the playthrough.
- [ ] Implement Rule 1: choice targeting a scene in another story returns `400`.
- [ ] Read the current scene from the database; never send it from the browser.
- [ ] Make the player screen use the plays API.
- [ ] Decide what happens to playthroughs when a story or scene is deleted.

**Requirements before starting**

- Phase 2 is complete.

**Deliverable**

- [ ] An illegal move is refused with `409` and demonstrated in dev tools.

### C. First Tests — Both

**Tasks**

- [ ] Write one unit test (Divine).
- [ ] Write one HTTP integration test.
- [ ] Ensure `npm test` passes.

**Deliverable**

- [ ] Level 16 reached ✅

---

## Phase 4 — Graph Validation + Decisions

**Dates:** 8 December – 9 December  
**Target:** Level 18

### A. Publishing — Rule 3 — Cindy

**Tasks**

- [ ] Implement `POST /api/stories/:id/publish` to check that the start scene is set.
- [ ] Verify every scene is reachable from the start using BFS or DFS.
- [ ] Verify every scene has a choice or is an ending.
- [ ] Refuse publication with `409` and details: `{ unreachable: [...], deadEnds: [...] }`.
- [ ] Display publication refusal details legibly on the publish button or screen.
- [ ] Add pagination/filter support: `published`, `q`, `page`, `perPage`, with a maximum for `perPage`.
- [ ] Add tests for refused publication and successful publication.

**Deliverable**

- [ ] A broken story is refused with named scenes; a fixed one publishes.

### B. Rule Tests + Player Polish — Divine

**Tasks**

- [ ] Test illegal moves: `409` and the playthrough remains unchanged.
- [ ] Test cross-story choices: `400`.
- [ ] In the player, show an ending scene with no choices.
- [ ] Identify which test fails if Rule 2 is removed.

**Deliverable**

- [ ] The three rules are covered by tests.

### C. README Decisions — Both

**Tasks**

- [ ] Explain why relations are named.
- [ ] Explain why an illegal move is `409`, not `400`.
- [ ] Document `onDelete` for each relation and explain why.
- [ ] Explain the chosen start-scene model and its cost.
- [ ] Document the cost of the reachability walk on 200 scenes.
- [ ] Keep commit history readable; do not use a single "final" commit.

**Deliverable**

- [ ] Level 18 reached ✅

---

## Phase 5 — Hand-in Preparation

**Dates:** 10 December – 11 December

### A. Video — Both

**Length:** 3 to 5 minutes  
**Required order**

- [ ] Create a story, add a few scenes, and wire the choices.
- [ ] Refuse publication and show unreachable scenes/dead ends named on screen.
- [ ] Publish the same story once fixed.
- [ ] Complete a playthrough from the start to an ending.
- [ ] Trigger an illegal move through dev tools or a REST client:
  - show `409`
  - show that the playthrough did not advance
- [ ] Commit the video or link it from the README.

### B. Final README — Both

**Tasks**

- [ ] Test install steps from a clean clone.
- [ ] Add who did what, by name.
- [ ] State the level we believe we reached and why.
- [ ] Add a decisions section.
- [ ] Honestly list anything that does not work.

### C. Presentation Preparation — Both

**Length:** 5 minutes

- Approximately 2 minutes: what we built
- Approximately 2 minutes: one question each
- Approximately 1 minute spare

**General preparation**

- [ ] Each of us can explain the other's part.
- [ ] Each of us can state plainly that we understand all the code.

**Practice answers**

- [ ] What stops a player jumping to the ending? What if the check lived in the browser?
- [ ] Why does Choice need named relations to Scene?
- [ ] How do you find an unreachable scene, and what does it cost on 200 scenes?
- [ ] Why that start-scene model, and what did it cost?
- [ ] Why Cascade here and not there?
- [ ] Show a `400`, `404`, and `409`, and justify each.
- [ ] Which test fails if Rule 2 is broken?

---

## Bonus

> Only after Level 18, up to 2 points.

- [ ] Export/import a story as JSON.
- [ ] Generate a read-only graph preview from the data.
- [ ] Add "Go back one step" or a trail of visited scenes.
- [ ] Improve keyboard navigation and accessibility:
  - labels
  - focus
  - `aria-live`
- [ ] Deploy an instance.
- [ ] Create a genuinely good seed story.
- [ ] Add a drag-and-drop graph editor — last, or not at all.