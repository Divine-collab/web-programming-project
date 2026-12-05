import express from "express";
import { prisma } from "../db.js";

const router = express.Router();

// Retrieve the current playthrough
router.get("/playthroughs/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid playthrough ID",
      });
    }

    const playthrough = await prisma.playthrough.findUnique({
      where: { id },
      include: {
        currentScene: {
          include: {
            outgoingChoices: true,
          },
        },
      },
    });

    if (!playthrough) {
      return res.status(404).json({
        error: "Playthrough not found",
      });
    }

    return res.status(200).json(playthrough);
  } catch (error) {
    next(error);
  }
});

// Make a choice and move to the next scene
router.post("/playthroughs/:id/choices", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { choiceId } = req.body ?? {};

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !Number.isSafeInteger(choiceId) ||
      choiceId <= 0
    ) {
      return res.status(400).json({
        error: "Invalid playthrough or choice ID",
      });
    }

    const playthrough = await prisma.playthrough.findUnique({
      where: { id },
    });

    if (!playthrough) {
      return res.status(404).json({
        error: "Playthrough not found",
      });
    }

    const choice = await prisma.choice.findUnique({
      where: { id: choiceId },
      include: { toScene: true },
    });

    if (!choice) {
      return res.status(404).json({
        error: "Choice not found",
      });
    }

    // Rule 2: the choice must belong to the current scene
    if (
      choice.fromSceneId !== playthrough.currentSceneId ||
      choice.toScene.storyId !== playthrough.storyId
    ) {
      return res.status(409).json({
        error: "Choice is not available from the current scene",
      });
    }

    const updatedPlaythrough = await prisma.playthrough.updateMany({
      where: {
        id,
        currentSceneId: choice.fromSceneId,
      },
      data: {
        currentSceneId: choice.toSceneId,
      },
    });

    if (updatedPlaythrough.count === 0) {
      return res.status(409).json({
        error: "Player position has changed",
      });
    }

    const result = await prisma.playthrough.findUnique({
      where: { id },
      include: {
        currentScene: {
          include: {
            outgoingChoices: true,
          },
        },
      },
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

// Start a new playthrough
router.post("/stories/:storyId/playthroughs", async (req, res, next) => {
  try {
    const storyId = Number(req.params.storyId);

    if (!Number.isSafeInteger(storyId) || storyId <= 0) {
      return res.status(400).json({
        error: "Invalid story ID",
      });
    }

    const story = await prisma.story.findUnique({
      where: { id: storyId },
      include: { startScene: true },
    });

    if (!story) {
      return res.status(404).json({
        error: "Story not found",
      });
    }

    if (!story.published) {
      return res.status(409).json({
        error: "Story is not published",
      });
    }

    if (!story.startScene || story.startScene.storyId !== storyId) {
      return res.status(409).json({
        error: "Story has no valid starting scene",
      });
    }

    const playthrough = await prisma.playthrough.create({
      data: {
        storyId,
        currentSceneId: story.startSceneId,
      },
      include: {
        currentScene: {
          include: {
            outgoingChoices: true,
          },
        },
      },
    });

    return res.status(201).json(playthrough);
  } catch (error) {
    next(error);
  }
});

export default router;