import express from "express";

import {
  getAllStories,
  createStory,
  getStoryById,
  updateStory,
  deleteStory,
  publishStory,
} from "../controllers/storyController.js";

import {
  getStoryScenes,
  createScene,
} from "../controllers/sceneController.js";

const router = express.Router();

// GET /api/stories
router.get("/", getAllStories);

// POST /api/stories
router.post("/", createStory);
router.post("/:id/publish", publishStory);

// GET /api/stories/:id
router.get("/:id", getStoryById);

// PATCH /api/stories/:id
router.patch("/:id", updateStory);

// DELETE /api/stories/:id
router.delete("/:id", deleteStory);

// GET /api/stories/:id/scenes
router.get("/:id/scenes", getStoryScenes);

// POST /api/stories/:id/scenes
router.post("/:id/scenes", createScene);

export default router;