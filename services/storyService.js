import { prisma } from "../db.js";
import { validateStoryGraph } from "./storyValidation.js";

// Create a standard error with an HTTP status.
function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// --------------------------------------------------
// Return all stories with filtering and pagination.
// --------------------------------------------------
export async function findAll({ published, q, page, perPage }) {
  const where = {};

  if (published !== undefined) {
    where.published = published;
  }

  if (q) {
    where.OR = [{ title: { contains: q } }, { summary: { contains: q } }];
  }

  const skip = (page - 1) * perPage;

  const [stories, total] = await prisma.$transaction([
    prisma.story.findMany({
      where,
      skip,
      take: perPage,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { scenes: true },
        },
      },
    }),
    prisma.story.count({ where }),
  ]);

  return {
    data: stories,
    pagination: {
      page,
      perPage,
      total,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

// --------------------------------------------------
// Create a new story.
// --------------------------------------------------
export async function create(data) {
  if (!data.title || typeof data.title !== "string" || !data.title.trim()) {
    throw createError("A valid story title is required.", 400);
  }

  if (
    data.summary !== undefined &&
    data.summary !== null &&
    typeof data.summary !== "string"
  ) {
    throw createError("Summary must be a string.", 400);
  }

  return prisma.story.create({
    data: {
      title: data.title.trim(),
      summary: data.summary?.trim() || null,
    },
  });
}

// --------------------------------------------------
// Return one story with all its scenes.
// --------------------------------------------------
export async function findById(id) {
  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      scenes: true,
      startScene: true,
    },
  });

  if (!story) {
    throw createError("Story not found.", 404);
  }

  return story;
}

// --------------------------------------------------
// Update a story.
// --------------------------------------------------
export async function update(id, data) {
  const existingStory = await prisma.story.findUnique({
    where: { id },
  });

  if (!existingStory) {
    throw createError("Story not found.", 404);
  }

  const updateData = {};

  if (data.title !== undefined) {
    if (typeof data.title !== "string" || !data.title.trim()) {
      throw createError("Title must be a non-empty string.", 400);
    }

    updateData.title = data.title.trim();
  }

  if (data.summary !== undefined) {
    if (data.summary !== null && typeof data.summary !== "string") {
      throw createError("Summary must be a string or null.", 400);
    }

    updateData.summary = data.summary?.trim() || null;
  }

  if (data.startSceneId !== undefined) {
    if (data.startSceneId === null) {
      updateData.startSceneId = null;
    } else {
      const startSceneId = Number(data.startSceneId);

      if (!Number.isInteger(startSceneId) || startSceneId <= 0) {
        throw createError("Invalid start scene ID.", 400);
      }

      const scene = await prisma.scene.findFirst({
        where: {
          id: startSceneId,
          storyId: id,
        },
      });

      if (!scene) {
        throw createError("The starting scene must belong to this story.", 400);
      }

      updateData.startSceneId = startSceneId;
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw createError("No valid fields provided for update.", 400);
  }

  return prisma.story.update({
    where: { id },
    data: updateData,
    include: {
      scenes: true,
      startScene: true,
    },
  });
}

// --------------------------------------------------
// Delete a story.
// --------------------------------------------------
export async function remove(id) {
  const existingStory = await prisma.story.findUnique({
    where: { id },
  });

  if (!existingStory) {
    throw createError("Story not found.", 404);
  }

  await prisma.story.delete({
    where: { id },
  });
}
export async function publish(id) {
  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      scenes: {
        include: {
          outgoingChoices: true,
        },
      },
    },
  });

  if (!story) {
    const error = new Error("Story not found.");
    error.status = 404;
    throw error;
  }

  const choices = story.scenes.flatMap((scene) => scene.outgoingChoices);

  const validation = validateStoryGraph(story, story.scenes, choices);

  if (!validation.valid) {
    const error = new Error("This story cannot be published.");
    error.status = 409;
    error.details = {
  ...validation.details,
  ...(validation.error ? { error: validation.error } : {}),
    };
    throw error;
  }

  return prisma.story.update({
    where: { id },
    data: { published: true },
  });
}
