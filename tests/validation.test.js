import test from "node:test";
import assert from "node:assert/strict";
import { isSameStory, isLegalMove } from "../utils/validation.js";

// Rule 1
test("allows choices within the same story", () => {
  assert.equal(
    isSameStory({ storyId: 1 }, { storyId: 1 }),
    true
  );
});

test("rejects choices between different stories", () => {
  assert.equal(
    isSameStory({ storyId: 1 }, { storyId: 2 }),
    false
  );
});

// Rule 2
test("allows a choice from the current scene", () => {
  assert.equal(
    isLegalMove({ currentSceneId: 1 }, { fromSceneId: 1 }),
    true
  );
});

test("rejects a choice from another scene", () => {
  assert.equal(
    isLegalMove({ currentSceneId: 2 }, { fromSceneId: 1 }),
    false
  );
});