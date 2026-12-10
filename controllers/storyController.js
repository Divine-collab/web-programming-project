import * as storyService from "../services/storyService.js";
import { publish } from "../services/storyService.js";

// Convert and validate an ID from the URL.
function parseId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Invalid story ID.");
    error.status = 400;
    throw error;
  }

  return id;
}

// GET /api/stories
export async function getAllStories(req, res, next) {
  try {
    const page = Number(req.query.page ?? 1);
    const perPage = Number(req.query.perPage ?? 10);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(perPage) ||
      perPage < 1 ||
      perPage > 50
    ) {
      const error = new Error("Invalid pagination parameters.");
      error.status = 400;
      throw error;
    }

    let published;

    if (req.query.published !== undefined) {
      if (!["true", "false"].includes(req.query.published)) {
        const error = new Error("Published must be true or false.");
        error.status = 400;
        throw error;
      }

      published = req.query.published === "true";
    }

    const q = req.query.q?.trim() || undefined;

    const result = await storyService.findAll({
      published,
      q,
      page,
      perPage,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

// POST /api/stories
export async function createStory(req, res, next) {
  try {
    const story = await storyService.create(req.body);

    res.status(201).json(story);
  } catch (error) {
    next(error);
  }
}

// GET /api/stories/:id
export async function getStoryById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const story = await storyService.findById(id);

    res.status(200).json(story);
  } catch (error) {
    next(error);
  }
}

// PATCH /api/stories/:id
export async function updateStory(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const story = await storyService.update(id, req.body);

    res.status(200).json(story);
  } catch (error) {
    next(error);
  }
}

// DELETE /api/stories/:id
export async function deleteStory(req, res, next) {
  try {
    const id = parseId(req.params.id);

    await storyService.remove(id);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export async function publishStory(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const story = await publish(id);

    res.status(200).json(story);
  } catch (error) {
    if (error.details) {
      return res.status(409).json({
        error: "this story cannot be published",
        details: error.details,
      });
    }

    next(error);
  }
}
