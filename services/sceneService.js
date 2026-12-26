
import { prisma } from "../db.js";

function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function findByStoryId(storyId) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw createError("Story not found.", 404);
  }

  return prisma.scene.findMany({
    where: { storyId },
    include: { startingFor: true },
    orderBy: { id: "asc" },
  });
}

export async function create(storyId, data) {
  if (!data || typeof data !== "object") {
    throw createError("Invalid scene data.", 400);
  }

  if (typeof data.title !== "string" || !data.title.trim()) {
    throw createError("A valid scene title is required.", 400);
  }

  if (typeof data.body !== "string") {
    throw createError("Scene body must be a string.", 400);
  }

  if (
    data.isEnding !== undefined &&
    typeof data.isEnding !== "boolean"
  ) {
    throw createError("isEnding must be a boolean.", 400);
  }

  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw createError("Story not found.", 404);
  }

  return prisma.scene.create({
    data: {
      title: data.title.trim(),
      body: data.body,
      isEnding: data.isEnding ?? false,
      storyId,
    },
  });
}

export async function findById(id) {
  const scene = await prisma.scene.findUnique({
    where: { id },
    include: {
      story: true,
      startingFor: true,
    },
  });

  if (!scene) {
    throw createError("Scene not found.", 404);
  }

  return scene;
}

export async function update(id, data) {
  if (!data || typeof data !== "object") {
    throw createError("Invalid scene data.", 400);
  }

  const existingScene = await prisma.scene.findUnique({
    where: { id },
  });

  if (!existingScene) {
    throw createError("Scene not found.", 404);
  }

  const updateData = {};

  if (data.title !== undefined) {
    if (typeof data.title !== "string" || !data.title.trim()) {
      throw createError("Title must be a non-empty string.", 400);
    }

    updateData.title = data.title.trim();
  }

  if (data.body !== undefined) {
    if (typeof data.body !== "string") {
      throw createError("Body must be a string.", 400);
    }

    updateData.body = data.body;
  }

  if (data.isEnding !== undefined) {
    if (typeof data.isEnding !== "boolean") {
      throw createError("isEnding must be a boolean.", 400);
    }

    updateData.isEnding = data.isEnding;
  }

  if (Object.keys(updateData).length === 0) {
    throw createError("No valid fields provided for update.", 400);
  }

  return prisma.scene.update({
    where: { id },
    data: updateData,
  });
}


export async function remove(id) {
  const existingScene = await prisma.scene.findUnique({
    where: { id },
  });

  if (!existingScene) {
    throw createError("Scene not found.", 404);
  }

  const startingStory = await prisma.story.findUnique({
    where: { startSceneId: id },
  });

  if (startingStory) {
    throw createError(
      "Cannot delete the starting scene. Choose another starting scene first.",
      409
    );
  }

  const relatedChoices = await prisma.choice.count({
    where: {
      OR: [
        { fromSceneId: id },
        { toSceneId: id },
      ],
    },
  });

  if (relatedChoices > 0) {
    throw createError(
      "Cannot delete this scene while choices reference it. Delete or redirect those choices first.",
      409
    );
  }

  const activePlaythroughs = await prisma.playthrough.count({
    where: { currentSceneId: id },
  });

  if (activePlaythroughs > 0) {
    throw createError(
      "Cannot delete this scene while a playthrough is currently using it.",
      409
    );
  }

  await prisma.scene.delete({
    where: { id },
  });
}
