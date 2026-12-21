
import test from "node:test";
import assert from "node:assert/strict";
import { validateStoryGraph } from "../services/storyValidation.js";

test("rejects a story without a starting scene", () => {
  const story = { startSceneId: null };

  const result = validateStoryGraph(story, [], []);

  assert.equal(result.valid, false);
});

test("rejects a starting scene that does not belong to the story", () => {
  const story = { startSceneId: 99 };
  const scenes = [{ id: 1, title: "Beginning", isEnding: false }];

  const result = validateStoryGraph(story, scenes, []);

  assert.equal(result.valid, false);
});

test("detects unreachable scenes", () => {
  const story = { startSceneId: 1 };
  const scenes = [
    { id: 1, title: "Beginning", isEnding: true },
    { id: 2, title: "Hidden room", isEnding: true },
  ];

  const result = validateStoryGraph(story, scenes, []);

  assert.equal(result.valid, false);
  assert.equal(result.details.unreachable.length, 1);
  assert.equal(result.details.unreachable[0].id, 2);
});

test("detects non-ending scenes without outgoing choices", () => {
  const story = { startSceneId: 1 };
  const scenes = [
    { id: 1, title: "Beginning", isEnding: false },
  ];

  const result = validateStoryGraph(story, scenes, []);

  assert.equal(result.valid, false);
  assert.equal(result.details.deadEnds.length, 1);
});

test("accepts a valid story graph", () => {
  const story = { startSceneId: 1 };
  const scenes = [
    { id: 1, title: "Beginning", isEnding: false },
    { id: 2, title: "Ending", isEnding: true },
  ];
  const choices = [
    { fromSceneId: 1, toSceneId: 2 },
  ];

  const result = validateStoryGraph(story, scenes, choices);

  assert.equal(result.valid, true);
  assert.equal(result.details.unreachable.length, 0);
  assert.equal(result.details.deadEnds.length, 0);
});
