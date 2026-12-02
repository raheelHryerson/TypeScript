
import "dotenv/config";

import { randomUUID } from "node:crypto";
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it
} from "vitest";

import prisma from "../../src/database/prisma.js";
import { jobRepository } from "../../src/repositories/jobRepository.js";

import type { NormalizedJob } from "../../src/types/Job.js";

let companyId = "";

function createNormalizedJob(
    externalId: string,
    overrides: Partial<NormalizedJob> = {}
): NormalizedJob {
    return {
        externalId,
        companyId,
        title: `Software Engineer ${externalId}`,
        description: "Build scalable software applications.",
        location: "Toronto, ON",
        workArrangement: "hybrid",
        url: `https://example.com/jobs/${externalId}`,
        postedAt: null,
        sourceUpdatedAt: new Date("2026-11-20T12:00:00Z"),
        dateSource: "ats",
        ...overrides
    };
}

async function findJob(externalId: string) {
    return prisma.job.findUnique({
        where: {
            companyId_externalId: {
                companyId,
                externalId
            }
        }
    });
}

describe("JobRepository", () => {
    beforeAll(async () => {
        const testCompany = await prisma.company.create({
            data: {
                name: `Job Repository Test ${randomUUID()}`,
                careerUrl: "https://example.com/careers",
                atsProvider: "custom",
                boardId: null
            }
        });

        companyId = testCompany.id;
    });

    beforeEach(async () => {
        // Each test starts with an empty set of jobs.
        await prisma.job.deleteMany({
            where: { companyId }
        });
    });

    afterAll(async () => {
        try {
            if (companyId) {
                await prisma.job.deleteMany({
                    where: { companyId }
                });

                await prisma.company.delete({
                    where: { id: companyId }
                });
            }
        } finally {
            await prisma.$disconnect();
        }
    });

    it("should create new jobs", async () => {
        const jobs = [
            createNormalizedJob("job-101"),
            createNormalizedJob("job-102")
        ];

        const result = await jobRepository.syncCompanyJobs(
            companyId,
            jobs
        );

        expect(result).toEqual({
            fetched: 2,
            created: 2,
            refreshed: 0,
            deactivated: 0
        });

        const savedJobs = await prisma.job.findMany({
            where: { companyId }
        });

        expect(savedJobs).toHaveLength(2);

        expect(savedJobs[0]?.isActive).toBe(true);
        expect(savedJobs[0]?.firstSeenAt).toBeInstanceOf(Date);
        expect(savedJobs[0]?.lastSeenAt).toBeInstanceOf(Date);
        expect(savedJobs[0]?.createdAt).toBeInstanceOf(Date);
    });

    it("should update existing jobs without creating duplicates", async () => {
        const originalJob = createNormalizedJob("job-201");

        await jobRepository.syncCompanyJobs(
            companyId,
            [originalJob]
        );

        const originalRecord = await findJob("job-201");

        expect(originalRecord).not.toBeNull();

        const updateStartedAt = new Date();

        const updatedJob = createNormalizedJob("job-201", {
            title: "Senior Software Engineer",
            description: "Updated job description.",
            location: "Mississauga, ON",
            workArrangement: "remote"
        });

        const result = await jobRepository.syncCompanyJobs(
            companyId,
            [updatedJob]
        );

        expect(result).toEqual({
            fetched: 1,
            created: 0,
            refreshed: 1,
            deactivated: 0
        });

        const updatedRecord = await findJob("job-201");

        expect(updatedRecord?.title).toBe("Senior Software Engineer");
        expect(updatedRecord?.description).toBe("Updated job description.");
        expect(updatedRecord?.location).toBe("Mississauga, ON");
        expect(updatedRecord?.workArrangement).toBe("remote");

        // Updating a job should not reset its original creation timestamps.
        expect(updatedRecord?.firstSeenAt).toEqual(
            originalRecord?.firstSeenAt
        );

        expect(updatedRecord?.createdAt).toEqual(
            originalRecord?.createdAt
        );

        // lastSeenAt should reflect the latest synchronization.
        expect(updatedRecord!.lastSeenAt.getTime()).toBeGreaterThanOrEqual(
            updateStartedAt.getTime()
        );

        const count = await prisma.job.count({
            where: {
                companyId,
                externalId: "job-201"
            }
        });

        expect(count).toBe(1);
    });

    it("should reactivate previously inactive jobs", async () => {
        await jobRepository.syncCompanyJobs(
            companyId,
            [createNormalizedJob("job-301")]
        );

        await prisma.job.update({
            where: {
                companyId_externalId: {
                    companyId,
                    externalId: "job-301"
                }
            },
            data: {
                isActive: false
            }
        });

        const inactiveJob = await findJob("job-301");
        expect(inactiveJob?.isActive).toBe(false);

        await jobRepository.syncCompanyJobs(
            companyId,
            [createNormalizedJob("job-301")]
        );

        const reactivatedJob = await findJob("job-301");

        expect(reactivatedJob?.isActive).toBe(true);
    });

    it("should mark missing jobs as inactive", async () => {
        const firstJob = createNormalizedJob("job-401");
        const secondJob = createNormalizedJob("job-402");

        await jobRepository.syncCompanyJobs(
            companyId,
            [firstJob, secondJob]
        );

        // The next ATS response no longer contains the second job.
        const result = await jobRepository.syncCompanyJobs(
            companyId,
            [firstJob]
        );

        expect(result).toEqual({
            fetched: 1,
            created: 0,
            refreshed: 1,
            deactivated: 1
        });

        const savedFirstJob = await findJob("job-401");
        const savedSecondJob = await findJob("job-402");

        expect(savedFirstJob?.isActive).toBe(true);
        expect(savedSecondJob?.isActive).toBe(false);

        // Missing jobs are retained rather than deleted.
        expect(savedSecondJob).not.toBeNull();
    });

    it("should reject an unexpected empty response", async () => {
        await jobRepository.syncCompanyJobs(
            companyId,
            [createNormalizedJob("job-501")]
        );

        await expect(
            jobRepository.syncCompanyJobs(companyId, [])
        ).rejects.toThrow("Received zero jobs");

        const existingJob = await findJob("job-501");

        // An unexpected empty response must not deactivate existing jobs.
        expect(existingJob?.isActive).toBe(true);
    });

    it("should allow an explicitly approved empty response", async () => {
        await jobRepository.syncCompanyJobs(
            companyId,
            [createNormalizedJob("job-601")]
        );

        const result = await jobRepository.syncCompanyJobs(
            companyId,
            [],
            { allowEmpty: true }
        );

        expect(result).toEqual({
            fetched: 0,
            created: 0,
            refreshed: 0,
            deactivated: 1
        });

        const existingJob = await findJob("job-601");

        expect(existingJob?.isActive).toBe(false);
    });

    it("should reject duplicate external IDs", async () => {
        const duplicateJobs = [
            createNormalizedJob("job-701"),
            createNormalizedJob("job-701")
        ];

        await expect(
            jobRepository.syncCompanyJobs(
                companyId,
                duplicateJobs
            )
        ).rejects.toThrow("Duplicate external job IDs");

        const count = await prisma.job.count({
            where: { companyId }
        });

        expect(count).toBe(0);
    });

    it("should reject jobs belonging to another company", async () => {
        const invalidJob = createNormalizedJob("job-801", {
            companyId: "another-company"
        });

        await expect(
            jobRepository.syncCompanyJobs(
                companyId,
                [invalidJob]
            )
        ).rejects.toThrow("All fetched jobs must belong to the specified company.");

        const count = await prisma.job.count({
            where: { companyId }
        });

        expect(count).toBe(0);
    });

    it("should roll back the transaction if a job upsert fails", async () => {
        const validJob = createNormalizedJob("job-901");

        // Simulate invalid data reaching Prisma during synchronization.
        const invalidJob = {
            ...createNormalizedJob("job-902"),
            title: null
        } as unknown as NormalizedJob;

        await expect(
            jobRepository.syncCompanyJobs(
                companyId,
                [validJob, invalidJob]
            )
        ).rejects.toThrow();

        // The first job was inserted before the second operation failed.
        // The transaction should have rolled that insert back.
        const count = await prisma.job.count({
            where: { companyId }
        });

        expect(count).toBe(0);
    });
});
