
import "dotenv/config";

import { fetchAndNormalizeGreenhouseJobs } from "./connectors/greenhouseConnector.js";
import { companyRepository } from "./repositories/companyRepository.js";
import { jobRepository } from "./repositories/jobRepository.js";
import { filterEligibleJobs } from "./services/jobMatchingService.js";
import prisma from "./database/prisma.js";

import type { CompanyCreateInput } from "./types/Company.js";

const testCompany: CompanyCreateInput = {
    name: "Stripe",
    careerUrl: "https://stripe.com/jobs",
    atsProvider: "greenhouse",
    boardId: "stripe"
};

async function main(): Promise<void> {
    try {
        // 1. Find the company or create it
        const existingCompany = await companyRepository.findByName(
            testCompany.name
        );

        const company = existingCompany ??
            await companyRepository.create(testCompany);

        console.log(`Using company: ${company.name} (${company.id})`);

        // 2. Fetch and normalize jobs
        const jobs = await fetchAndNormalizeGreenhouseJobs(company);

        console.log(`Fetched ${jobs.length} jobs from Greenhouse.`);

        // 3. Synchronize jobs with the database
        const syncResult = await jobRepository.syncCompanyJobs(
            company.id,
            jobs
        );

        console.log("Database synchronization:", syncResult);

        // 4. Filter eligible jobs
        const eligibleJobs = filterEligibleJobs(jobs);

        console.log(`Eligible jobs: ${eligibleJobs.length}`);

        // 5. Display eligible jobs
        console.table(
            eligibleJobs.map(job => ({
                company: company.name,
                title: job.title,
                location: job.location,
                arrangement: job.workArrangement,
                url: job.url
            }))
        );

    } catch (error) {
        console.error("Job synchronization failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

void main();
