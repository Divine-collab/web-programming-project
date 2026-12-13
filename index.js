
import "dotenv/config";
import express from "express";
import { prisma } from "./db.js";

import storyRoutes from "./routes/storyRoutes.js";
import sceneRoutes from "./routes/sceneRoutes.js";
import choicesRouter from "./routes/choices.js";
import playthroughsRouter from "./routes/playthroughs.js";

const app = express();

app.use(express.json());

// Story and Scene routes (Cindy)
app.use("/api/stories", storyRoutes);
app.use("/api/scenes", sceneRoutes);

// Choice and Playthrough routes (Divine)
app.use("/api", choicesRouter);
app.use("/api", playthroughsRouter);

// Health-check endpoint
app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$connect();

    res.status(200).json({
      status: "ok",
      message: "API and database are working",
    });
  } catch (error) {
    next(error);
  }
});

// Serve frontend files
app.use(express.static("public"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// General error handler
app.use((error, req, res, next) => {
  console.error(error);

  // Prisma error handling
  if (error.code === "P2002") {
    return res.status(409).json({
      error: "A record with this value already exists.",
    });
  }

  if (error.code === "P2025") {
    return res.status(404).json({
      error: "Record not found.",
    });
  }

  // Application error handling
  const status = error.status || 500;

  res.status(status).json({
    error:
      status === 500
        ? "Internal server error"
        : error.message,
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
