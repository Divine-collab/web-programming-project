import express from "express";

import {
  getSceneById,
  updateScene,
  deleteScene,
} from "../controllers/sceneController.js";

const router = express.Router();

// GET /api/scenes/:id
router.get("/:id", getSceneById);

// PATCH /api/scenes/:id
router.patch("/:id", updateScene);

// DELETE /api/scenes/:id
router.delete("/:id", deleteScene);

export default router;