import type { Job } from "../types/Job.js";
import { classifyWorkArrangement } from "./jobClassificationService.js";

export function isRelevantJobTitle(title: string): boolean {
    const normalizedTitle = title.toLowerCase();

        // Strong indicators of an engineering role
    const engineeringKeywords = [
        "engineer",
        "software",
        "backend",
        "back-end",
        "frontend",
        "front-end",
        "full stack",
        "full-stack",
        "fullstack",
        "developer",
        "programmer",
        "forward deployed"
    ];
    

    // AI/ML roles need additional engineering evidence
    const aiMlKeywords = ["ai", "ml", "machine learning"];

    const hasEngineeringKeyword = engineeringKeywords.some(keyword =>
        normalizedTitle.includes(keyword)
    );

    const hasAiMlKeyword = aiMlKeywords.some(keyword =>
        normalizedTitle.includes(keyword)
    );

    return hasEngineeringKeyword || (
        hasAiMlKeyword &&
        hasEngineeringKeyword
    );
}

export function isEligibleJobForMySearch(job: Job): boolean{
    
    const gtaCities = [
        "toronto",
        "mississauga",
        "brampton",
        "markham",
        "vaughan",
        "richmond hill",
        "oakville"
    ];
    
    if (job.workArrangement === "remote"){
        return job.location.toLowerCase().includes("canada");
    }
    else if (job.workArrangement === "hybrid"){
        const isInGTA = gtaCities.some(city => job.location.toLowerCase().includes(city));
        return isInGTA;
    }
    return false;
}

export function filterEligibleJobs(jobs: Job[]): Job[]{
    return jobs.filter(job => isEligibleJobForMySearch(job) && isRelevantJobTitle(job.title))
}