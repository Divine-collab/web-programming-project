import "dotenv/config";
import express from "express";
import { prisma } from "./db.js";
import choicesRouter from "./routes/choices.js";
import playthroughsRouter from "./routes/playthroughs.js";

const app = express();

app.use(express.json());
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

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// General error handler
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: "Internal server error",
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});