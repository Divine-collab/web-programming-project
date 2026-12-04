
import { prisma } from "./db.js";

try {
  await prisma.$connect();
  console.log("Database connected successfully!");

  const stories = await prisma.story.findMany();
  console.log("Stories:", stories);
} catch (error) {
  console.error("Database connection failed:", error);
} finally {
  await prisma.$disconnect();
}
