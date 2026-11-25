import { describe, it, expect } from "vitest";
import {
    isRelevantJobTitle,
    isEligibleJobForMySearch,
    filterEligibleJobs
} from "../../src/services/jobMatchingService.js";
import type { Job } from "../../src/types/Job.js";

const baseJob: Job = {
    id: "1",
    externalId: "123",
    companyId: "company-1",
    companyName: "Example",
    title: "Software Engineer",
    description: "",
    location: "",
    workArrangement: "unknown",
    url: "https://example.com",
    firstSeenAt: new Date("2026-01-01T00:00:00Z"),
    lastSeenAt: new Date("2026-01-01T00:00:00Z"),
    dateSource: "unknown",
    isActive: true
};

describe("isRelevantJobTitle", () => {
    it.each([
        ["Senior Software Engineer", true],
        ["Software Engineer II", true],
        ["Backend Engineer", true],
        ["Full-Stack Engineer", true],
        ["Frontend Engineer", true],
        ["AI Engineer", true],
        ["Applied AI Engineer", true],
        ["Android Engineer", true],
        ["Forward Deployed Engineer", true],
        ["Account Executive", false],
        ["Product Manager", false],
        ["Technical Recruiter", false],
        ["Account Executive, AI Sales", false],
        ["AI Solutions Program Manager, Finance", false],
    ])("should classify '%s' as relevant: %s", (title, expected) => {
        expect(isRelevantJobTitle(title)).toBe(expected);
    });
});

describe("isEligibleJobForMySearch", () => {
    it.each([
        ["Remote - Canada", "remote", true],
        ["Remote in Canada", "remote", true],
        ["US-Remote", "remote", false],
        ["Toronto, ON", "hybrid", true],
        ["Mississauga, ON", "hybrid", true],
        ["Vancouver, BC", "hybrid", false],
        ["Toronto, ON", "onsite", false],
        ["Toronto, ON", "unknown", false],
    ] as const)(
        "should return %s / %s as eligible: %s",
        (location, workArrangement, expected) => {
            const job: Job = {
                ...baseJob,
                location,
                workArrangement
            };

            expect(isEligibleJobForMySearch(job)).toBe(expected);
        }
    );
});

describe("filterEligibleJobs", () => {
    it("should include relevant jobs that meet my search criteria", () => {
        const job: Job = {
            ...baseJob,
            title: "Software Engineer",
            location: "Toronto, ON",
            workArrangement: "hybrid"
        };

        const result = filterEligibleJobs([job]);

        expect(result).toHaveLength(1);
        expect(result[0]?.title).toBe("Software Engineer");
    });

    it("should exclude irrelevant job titles", () => {
        const job: Job = {
            ...baseJob,
            title: "Account Executive",
            location: "Toronto, ON",
            workArrangement: "hybrid"
        };

        const result = filterEligibleJobs([job]);

        expect(result).toHaveLength(0);
    });

    it("should exclude jobs outside my location preferences", () => {
        const job: Job = {
            ...baseJob,
            title: "Software Engineer",
            location: "Vancouver, BC",
            workArrangement: "hybrid"
        };

        const result = filterEligibleJobs([job]);

        expect(result).toHaveLength(0);
    });
});