import { classifyWorkArrangement } from "../services/jobClassificationService.js";
import type { Company } from "../types/Company.js";
import type { GreenhouseJob } from "../types/GreenhouseJob.js";
import type { Job } from "../types/Job.js";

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

export function normalizeGreenhouseJob(greenhouseJob: GreenhouseJob, company: Company): Job {
    const currentDate = new Date();
    return {
        id: `${company.id}:${greenhouseJob.id}`,
        externalId: greenhouseJob.id.toString(),
        companyId: company.id,
        companyName: company.name,
        title: greenhouseJob.title,
        description: greenhouseJob.content ?? "",
        location: greenhouseJob.location.name,
        workArrangement: classifyWorkArrangement(
            greenhouseJob.location.name,
            greenhouseJob.content ?? ""
        ),
        url: greenhouseJob.absolute_url,
        updatedAt: new Date(greenhouseJob.updated_at),
        firstSeenAt: currentDate,
        lastSeenAt: currentDate,
        dateSource: "unknown",
        isActive: true,
    }
    
}

// fetches and noramlizes greenhouse jobs
export async function fetchAndNormalizeGreenhouseJobs(company: Company): Promise<Job[]>{
    
    if (!company.boardId) {
    throw new Error(`Company ${company.name} is missing its Greenhouse board ID`);
    }   
    
    return (await fetchGreenhouseJobs(company.boardId)).map(job => normalizeGreenhouseJob(job, company))
}

