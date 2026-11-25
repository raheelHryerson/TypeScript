import { describe, it, expect } from "vitest";
import { filterJobsByTitle } from "../../src/services/jobService.js";
import type { Job } from "../../src/types/Job.js";

//testData
const jobs: Job[] = [
    {
        id: "1",
        externalId: "gh-101",
        companyId: "company-1",
        companyName: "Google",
        title: "Software Engineer",
        description: "Backend development",
        location: "Toronto, Canada",
        workArrangement: "hybrid",
        url: "https://example.com/job/1",
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        dateSource: "employer",
        isActive: true,
    },
    {
        id: "2",
        externalId: "gh-102",
        companyId: "company-2",
        companyName: "Amazon",
        title: "Senior Software Engineer",
        description: "Distributed systems",
        location: "Remote, Canada",
        workArrangement: "remote",
        url: "https://example.com/job/2",
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        dateSource: "employer",
        isActive: true,
    },
    {
        id: "3",
        externalId: "gh-103",
        companyId: "company-3",
        companyName: "Microsoft",
        title: "Backend Engineer",
        description: "API development",
        location: "Vancouver, Canada",
        workArrangement: "onsite",
        url: "https://example.com/job/3",
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        dateSource: "unknown",
        isActive: true,
    }
];

describe("filterJobsByTitle", () => {
    it("should return jobs matching titles containing Software Engineer", () => {
        // 2. Call filterJobsByTitle()
        const result = filterJobsByTitle("Software Engineer", jobs);
        // 3. Assert the expected result
        expect(result).toHaveLength(2);
        expect(result.map(job => job.title)).toEqual(["Software Engineer", "Senior Software Engineer"]);
    });
    it("should return jobs that include backend engineer", () =>{
        const result = filterJobsByTitle("backend", jobs);
        
        expect(result).toHaveLength(1);
        expect(result.map(jobs => jobs.title)).toEqual(["Backend Engineer"]);
    });
    
});