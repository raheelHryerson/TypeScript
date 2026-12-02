
import { describe, it, expect, vi, afterEach } from "vitest";

import {
    fetchGreenhouseJobs,
    normalizeGreenhouseJob
} from "../../src/connectors/greenhouseConnector.js";

import type { Company } from "../../src/types/Company.js";
import type { GreenhouseJob } from "../../src/types/GreenhouseJob.js";

const mockCompany: Company = {
    id: "google-123",
    name: "Google",
    careerUrl: "https://careers.google.com",
    atsProvider: "greenhouse",
    boardId: "google",
    isActive: true,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z")
};

const mockGreenhouseJob: GreenhouseJob = {
    id: 12345,
    title: "Senior Software Engineer",
    location: {
        name: "Toronto, ON"
    },
    absolute_url: "https://boards.greenhouse.io/google/jobs/12345",
    updated_at: "2026-11-20T12:00:00Z",
    content: "<p>Build scalable applications...</p>"
};

describe("normalizeGreenhouseJob", () => {
    it("should normalize a Greenhouse job into our NormalizedJob format", () => {
        const result = normalizeGreenhouseJob(
            mockGreenhouseJob,
            mockCompany
        );

        expect(result).toEqual({
            externalId: "12345",
            companyId: "google-123",
            title: "Senior Software Engineer",
            description: "<p>Build scalable applications...</p>",
            location: "Toronto, ON",
            workArrangement: "unknown",
            url: mockGreenhouseJob.absolute_url,
            postedAt: null,
            sourceUpdatedAt: new Date("2026-11-20T12:00:00Z"),
            dateSource: "unknown"
        });
    });

    it("should return an empty description when content is missing", () => {
        const jobWithoutContent: GreenhouseJob = {
            ...mockGreenhouseJob
        };
        delete jobWithoutContent.content;

        const result = normalizeGreenhouseJob(
            jobWithoutContent,
            mockCompany
        );

        expect(result.description).toBe("");
    });

    it("should correctly map company information", () => {
        const result = normalizeGreenhouseJob(
            mockGreenhouseJob,
            mockCompany
        );

        expect(result.companyId).toBe(mockCompany.id);
    });

    it("should convert the ATS updated_at timestamp into a Date", () => {
        const result = normalizeGreenhouseJob(
            mockGreenhouseJob,
            mockCompany
        );

        expect(result.sourceUpdatedAt).toEqual(
            new Date(mockGreenhouseJob.updated_at)
        );
    });
});

describe("fetchGreenhouseJobs", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("should fetch and return Greenhouse jobs", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                new Response(
                    JSON.stringify({ jobs: [mockGreenhouseJob] }),
                    { status: 200 }
                )
            )
        );

        const result = await fetchGreenhouseJobs("google");

        expect(result).toHaveLength(1);
        expect(result[0]?.title).toBe("Senior Software Engineer");

        expect(fetch).toHaveBeenCalledWith(
            "https://boards-api.greenhouse.io/v1/boards/google/jobs?content=true"
        );
    });

    it("should throw an error when the API request fails", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                new Response("Not Found", { status: 404 })
            )
        );

        await expect(
            fetchGreenhouseJobs("invalid-board")
        ).rejects.toThrow("Response status: 404");
    });
});
