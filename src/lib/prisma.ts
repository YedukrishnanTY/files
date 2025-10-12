// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

declare global {
  // Prevent multiple PrismaClient instances in dev
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: ["error", "warn"], // optional, helps debug
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;
