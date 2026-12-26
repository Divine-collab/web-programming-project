
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const testDirectory = mkdtempSync(join(tmpdir(), "interactive-fiction-"));

const databaseUrl = `file:${join(testDirectory, "test.db")}`;
const baseUrl = "http://localhost:3002/api";

let server;
let prisma;
let story1;
let story2;
let scene1;
let scene2;
let scene3;
let choice;

before(async () => {
  process.env.DATABASE_URL = databaseUrl;

  execSync("npx prisma7 migrate deploy", {
    env: process.env,
    stdio: "inherit",
  });

  const db = await import("../db.js");
  prisma = db.prisma;

  story1 = await prisma.story.create({
    data: { title: "Test Forest" },
  });

  story2 = await prisma.story.create({
    data: { title: "Test Space" },
  });

  scene1 = await prisma.scene.create({
    data: {
      title: "Forest Entrance",
      body: "You enter a forest.",
      storyId: story1.id,
    },
  });

  scene2 = await prisma.scene.create({
    data: {
      title: "Dark Cave",
      body: "You discover a cave.",
      storyId: story1.id,
      isEnding: true,
    },
  });

  scene3 = await prisma.scene.create({
    data: {
      title: "Spaceship",
      body: "You enter a spaceship.",
      storyId: story2.id,
      isEnding: true,
    },
  });

  choice = await prisma.choice.create({
    data: {
      label: "Explore the cave",
      fromSceneId: scene1.id,
      toSceneId: scene2.id,
    },
  });

  await prisma.story.update({
    where: { id: story1.id },
    data: {
      startSceneId: scene1.id,
      published: true,
    },
  });

  server = spawn("node", ["index.js"], {
    env: {
      ...process.env,
      PORT: "3002",
      DATABASE_URL: databaseUrl,
    },
    stdio: "inherit",
  });

  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) {
      throw new Error("Test server exited unexpectedly");
    }

    try {
      const response = await fetch(`${baseUrl}/health`);

      if (response.ok) return;
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error("Test server failed to start");
});

after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    await new Promise((resolve) => {
      server.once("exit", resolve);
      server.kill();
    });
  }

  if (prisma) {
    await prisma.$disconnect();
  }

  rmSync(testDirectory, {
    recursive: true,
    force: true,
  });
});

test("Rule 1: rejects cross-story choice creation", async () => {
  const response = await fetch(`${baseUrl}/scenes/${scene1.id}/choices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      label: "Go to space",
      toSceneId: scene3.id,
    }),
  });

  assert.equal(response.status, 400);
});

test("Rule 1: rejects cross-story choice updates", async () => {
  const response = await fetch(`${baseUrl}/choices/${choice.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toSceneId: scene3.id,
    }),
  });

  assert.equal(response.status, 400);

  const savedChoice = await prisma.choice.findUnique({
    where: { id: choice.id },
  });

  assert.equal(savedChoice.toSceneId, scene2.id);
});

test("Rule 2: rejects illegal moves without changing player position", async () => {
  const startResponse = await fetch(`${baseUrl}/plays`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ storyId: story1.id }),
  });

  assert.equal(startResponse.status, 201);

  const playthrough = await startResponse.json();

  assert.equal(playthrough.currentSceneId, scene1.id);

  const legalResponse = await fetch(
    `${baseUrl}/plays/${playthrough.id}/choices`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choiceId: choice.id }),
    },
  );

  assert.equal(legalResponse.status, 200);

  const updatedPlaythrough = await legalResponse.json();

  assert.equal(updatedPlaythrough.currentSceneId, scene2.id);

  const illegalResponse = await fetch(
    `${baseUrl}/plays/${playthrough.id}/choices`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choiceId: choice.id }),
    },
  );

  assert.equal(illegalResponse.status, 409);

  const savedPlaythrough = await prisma.playthrough.findUnique({
    where: { id: playthrough.id },
  });

  assert.equal(savedPlaythrough.currentSceneId, scene2.id);
});

test("Scene deletion: rejects deletion of a starting scene", async () => {
  const response = await fetch(`${baseUrl}/scenes/${scene1.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 409);

  const savedScene = await prisma.scene.findUnique({
    where: { id: scene1.id },
  });

  assert.ok(savedScene);
});

test("Scene deletion: rejects deletion of a scene referenced by a choice", async () => {
  const response = await fetch(`${baseUrl}/scenes/${scene2.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 409);

  const savedScene = await prisma.scene.findUnique({
    where: { id: scene2.id },
  });

  assert.ok(savedScene);
});

test("Scene deletion: deletes an unreferenced scene", async () => {
  const response = await fetch(`${baseUrl}/scenes/${scene3.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);

  const deletedScene = await prisma.scene.findUnique({
    where: { id: scene3.id },
  });

  assert.equal(deletedScene, null);
});

test("Scene deletion: returns 404 for a nonexistent scene", async () => {
  const response = await fetch(`${baseUrl}/scenes/999999`, {
    method: "DELETE",
  });

  assert.equal(response.status, 404);
});

test("Publishing: accepts a valid story", async () => {
  const story = await prisma.story.create({
    data: { title: "Valid Publication Story" },
  });

  const start = await prisma.scene.create({
    data: {
      title: "Beginning",
      body: "The adventure begins.",
      storyId: story.id,
    },
  });

  const ending = await prisma.scene.create({
    data: {
      title: "Ending",
      body: "The adventure ends.",
      storyId: story.id,
      isEnding: true,
    },
  });

  await prisma.choice.create({
    data: {
      label: "Continue",
      fromSceneId: start.id,
      toSceneId: ending.id,
    },
  });

  await prisma.story.update({
    where: { id: story.id },
    data: { startSceneId: start.id },
  });

  const response = await fetch(`${baseUrl}/stories/${story.id}/publish`, {
    method: "POST",
  });

  assert.equal(response.status, 200);

  const savedStory = await prisma.story.findUnique({
    where: { id: story.id },
  });

  assert.equal(savedStory.published, true);
});

test("Publishing: rejects a story without a starting scene", async () => {
  const story = await prisma.story.create({
    data: { title: "Story Without Start" },
  });

  const response = await fetch(`${baseUrl}/stories/${story.id}/publish`, {
    method: "POST",
  });

  assert.equal(response.status, 409);

  const savedStory = await prisma.story.findUnique({
    where: { id: story.id },
  });

  assert.equal(savedStory.published, false);
});

test("Publishing: rejects stories with unreachable scenes", async () => {
  const story = await prisma.story.create({
    data: { title: "Story With Unreachable Scene" },
  });

  const start = await prisma.scene.create({
    data: {
      title: "Starting Scene",
      body: "The story begins.",
      storyId: story.id,
    },
  });

  const unreachable = await prisma.scene.create({
    data: {
      title: "Hidden Ending",
      body: "Nobody can reach this scene.",
      storyId: story.id,
      isEnding: true,
    },
  });

  await prisma.story.update({
    where: { id: story.id },
    data: { startSceneId: start.id },
  });

  const response = await fetch(`${baseUrl}/stories/${story.id}/publish`, {
    method: "POST",
  });

  assert.equal(response.status, 409);

  const result = await response.json();

  assert.ok(
    result.details.unreachable.some((scene) => scene.id === unreachable.id)
  );

  const savedStory = await prisma.story.findUnique({
    where: { id: story.id },
  });

  assert.equal(savedStory.published, false);
});

test("Publishing: rejects non-ending scenes without outgoing choices", async () => {
  const story = await prisma.story.create({
    data: { title: "Story With Dead End" },
  });

  const deadEnd = await prisma.scene.create({
    data: {
      title: "Dead End",
      body: "There is nowhere to go.",
      storyId: story.id,
    },
  });

  await prisma.story.update({
    where: { id: story.id },
    data: { startSceneId: deadEnd.id },
  });

  const response = await fetch(`${baseUrl}/stories/${story.id}/publish`, {
    method: "POST",
  });

  assert.equal(response.status, 409);

  const result = await response.json();

  assert.ok(
    result.details.deadEnds.some((scene) => scene.id === deadEnd.id)
  );

  const savedStory = await prisma.story.findUnique({
    where: { id: story.id },
  });

  assert.equal(savedStory.published, false);
});
