
import * as sceneService from "../services/sceneService.js";

function parseId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Invalid ID.");
    error.status = 400;
    throw error;
  }

  return id;
}

export async function getStoryScenes(req, res, next) {
  try {
    const storyId = parseId(req.params.id);
    const scenes = await sceneService.findByStoryId(storyId);

    res.status(200).json(scenes);
  } catch (error) {
    next(error);
  }
}

export async function createScene(req, res, next) {
  try {
    const storyId = parseId(req.params.id);
    const scene = await sceneService.create(storyId, req.body);

    res.status(201).json(scene);
  } catch (error) {
    next(error);
  }
}

export async function getSceneById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const scene = await sceneService.findById(id);

    res.status(200).json(scene);
  } catch (error) {
    next(error);
  }
}

export async function updateScene(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const scene = await sceneService.update(id, req.body);

    res.status(200).json(scene);
  } catch (error) {
    next(error);
  }
}

export async function deleteScene(req, res, next) {
  try {
    const id = parseId(req.params.id);
    await sceneService.remove(id);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
