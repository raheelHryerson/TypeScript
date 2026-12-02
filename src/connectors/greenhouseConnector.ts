import { classifyWorkArrangement } from "../services/jobClassificationService.js";
import type { Company } from "../types/Company.js";
import type { GreenhouseJob } from "../types/GreenhouseJob.js";
import type { NormalizedJob } from "../types/Job.js";

interface GreenhouseJobsResponse {
    jobs: GreenhouseJob[];
}

export async function fetchGreenhouseJobs(boardId: string): Promise<GreenhouseJob[]>{
    const url = `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs?content=true`
    const response = await fetch(url);
    if(!response.ok){
        throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json() as GreenhouseJobsResponse;
    return result.jobs;
}

export function normalizeGreenhouseJob(
    greenhouseJob: GreenhouseJob,
    company: Company
): NormalizedJob {
    return {
        externalId: greenhouseJob.id.toString(),
        companyId: company.id,
        title: greenhouseJob.title,
        description: greenhouseJob.content ?? "",
        location: greenhouseJob.location.name,
        workArrangement: classifyWorkArrangement(
            greenhouseJob.location.name,
            greenhouseJob.content ?? ""
        ),
        url: greenhouseJob.absolute_url,
        postedAt: null,
        sourceUpdatedAt: new Date(greenhouseJob.updated_at),
        dateSource: "unknown"
    };
}

// fetches and noramlizes greenhouse jobs
export async function fetchAndNormalizeGreenhouseJobs(company: Company): Promise<NormalizedJob[]>{
    
    if (!company.boardId) {
    throw new Error(`Company ${company.name} is missing its Greenhouse board ID`);
    }   
    
    return (await fetchGreenhouseJobs(company.boardId)).map(job => normalizeGreenhouseJob(job, company))
}

