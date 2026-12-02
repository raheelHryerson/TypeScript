
import "dotenv/config";
import { describe, it, expect, afterAll } from "vitest";
import prisma from "../../src/database/prisma.js";

describe("Prisma database connection", () => {
    afterAll(async () => {
        await prisma.$disconnect();
    });

    it("should connect to the database and query companies", async () => {
        await expect(prisma.company.count()).resolves.toBeGreaterThanOrEqual(0);
    });

    it("should query jobs", async () => {
        await expect(prisma.job.count()).resolves.toBeGreaterThanOrEqual(0);
    });
});
