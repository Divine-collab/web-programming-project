import express from "express";
import { prisma } from "../db.js";
import { isSameStory } from "../utils/validation.js";

const router = express.Router();

// Create a choice
router.post("/scenes/:sceneId/choices", async (req, res, next) => {
  try {
    const fromSceneId = Number(req.params.sceneId);
    const { label, toSceneId } = req.body ?? {};
    // Validate input
    if (
      !Number.isSafeInteger(fromSceneId) ||
      fromSceneId <= 0 ||
      typeof label !== "string" ||
      !label.trim() ||
      !Number.isSafeInteger(toSceneId) ||
      toSceneId <= 0
    ) {
      return res.status(400).json({
        error: "Invalid choice data",
      });
    }

    // Retrieve both scenes
    const fromScene = await prisma.scene.findUnique({
      where: { id: fromSceneId },
    });

    const toScene = await prisma.scene.findUnique({
      where: { id: toSceneId },
    });

    // Check that both scenes exist
    if (!fromScene || !toScene) {
      return res.status(404).json({
        error: "Scene not found",
      });
    }

    // Rule 1: choices must stay within the same story
    if (!isSameStory(fromScene, toScene)) {
      return res.status(400).json({
        error: "Choices cannot connect scenes from different stories",
      });
    }

    // Create the choice
    const choice = await prisma.choice.create({
      data: {
        label: label.trim(),
        fromSceneId,
        toSceneId,
      },
    });

    return res.status(201).json(choice);
  } catch (error) {
    next(error);
  }
});
// Update a choice
router.patch("/choices/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { label, toSceneId } = req.body ?? {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid choice ID",
      });
    }

    if (
      (label === undefined && toSceneId === undefined) ||
      (label !== undefined &&
        (typeof label !== "string" || !label.trim())) ||
      (toSceneId !== undefined &&
        (!Number.isSafeInteger(toSceneId) || toSceneId <= 0))
    ) {
      return res.status(400).json({
        error: "Invalid choice data",
      });
    }

    const choice = await prisma.choice.findUnique({
      where: { id },
      include: { fromScene: true },
    });

    if (!choice) {
      return res.status(404).json({
        error: "Choice not found",
      });
    }

    const destinationId = toSceneId ?? choice.toSceneId;

    const toScene = await prisma.scene.findUnique({
      where: { id: destinationId },
    });

    if (!toScene) {
      return res.status(404).json({
        error: "Destination scene not found",
      });
    }

    // Rule 1: choices must stay within the same story
    if (!isSameStory(choice.fromScene, toScene)) {
      return res.status(400).json({
        error: "Choices cannot connect scenes from different stories",
      });
    }

    const updatedChoice = await prisma.choice.update({
      where: { id },
      data: {
        label: label !== undefined ? label.trim() : choice.label,
        toSceneId: destinationId,
      },
    });

    return res.status(200).json(updatedChoice);
  } catch (error) {
    next(error);
  }
});

// Delete a choice
router.delete("/choices/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid choice ID",
      });
    }

    const choice = await prisma.choice.findUnique({
      where: { id },
    });

    if (!choice) {
      return res.status(404).json({
        error: "Choice not found",
      });
    }

    await prisma.choice.delete({
      where: { id },
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Retrieve all choices for a scene
router.get("/scenes/:sceneId/choices", async (req, res, next) => {
  try {
    const sceneId = Number(req.params.sceneId);

    if (!Number.isSafeInteger(sceneId) || sceneId <= 0) {
      return res.status(400).json({
        error: "Invalid scene ID",
      });
    }

    const scene = await prisma.scene.findUnique({
      where: { id: sceneId },
    });

    if (!scene) {
      return res.status(404).json({
        error: "Scene not found",
      });
    }

    const choices = await prisma.choice.findMany({
      where: { fromSceneId: sceneId },
      orderBy: { id: "asc" },
    });

    return res.status(200).json(choices);
  } catch (error) {
    next(error);
  }
});

export default router;