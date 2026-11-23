
import { fetchAndNormalizeGreenhouseJobs } from "./connectors/greenhouseConnector.js";
import type { Company } from "./types/Company.js";
import { filterEligibleJobs, isEligibleJobForMySearch } from "./services/jobMatchingService.js";

const testCompany: Company = {
    id: "stripe",
    name: "Stripe",
    careerUrl: "https://job-boards.greenhouse.io/stripe",
    atsProvider: "greenhouse",
    boardId: "stripe",
    isActive: true,
    createdAt: new Date()
};

async function main() {
    try {
        const jobs = await fetchAndNormalizeGreenhouseJobs(testCompany);

                const revenueJob = jobs.find(job =>
            job.externalId === "8234357"
        );

        console.log("Revenue job:", {
            title: revenueJob?.title,
            location: revenueJob?.location,
            arrangement: revenueJob?.workArrangement,
            eligible: revenueJob
                ? isEligibleJobForMySearch(revenueJob)
                : false
        });
        console.log("Revenue description:");
        console.log(revenueJob?.description);
        const eligibleJobs = filterEligibleJobs(jobs);

        console.log(`Total jobs: ${jobs.length}`);
        console.log(`Eligible jobs: ${eligibleJobs.length}`);

        console.table(
            eligibleJobs.map(job => ({
                company: job.companyName,
                title: job.title,
                location: job.location,
                arrangement: job.workArrangement,
                url: job.url
            }))
        );
    } catch (error) {
        console.error("Failed to fetch Stripe jobs:", error);
    }
}

main();
