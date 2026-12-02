
import "dotenv/config";

import { fetchAndNormalizeGreenhouseJobs } from "./connectors/greenhouseConnector.js";
import { companyRepository } from "./repositories/companyRepository.js";
import type { CompanyCreateInput } from "./types/Company.js";
import { filterEligibleJobs, isEligibleJobForMySearch } from "./services/jobMatchingService.js";

const testCompany: CompanyCreateInput = {
    name: "Stripe",
    careerUrl: "https://stripe.com/jobs",
    atsProvider: "greenhouse",
    boardId: "stripe"
};

async function main() {
    try {
        // 1. Check whether the company already exists
        const existingCompany = await companyRepository.findByName(
            testCompany.name
        );

        // 2. Reuse the existing company or create a new one
        const company = existingCompany ??
            await companyRepository.create(testCompany);

        console.log(`Using company: ${company.name} (${company.id})`);

        // 3. Fetch jobs using the persisted company record
        const jobs = await fetchAndNormalizeGreenhouseJobs(company);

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
