import type { Job } from "../types/Job.js";


//Gets job from database
export function getJobs(): Job[]{
    return [];
}

//Get job by Id
export function getJobById(id: string): Job | undefined{
    //Search DB and find job, if exists
    const jobs: Job[] =[];
    const job = jobs.find(job => id == job.id)
    
    return job;
}

// Return array of jobs based on search title
export function filterJobsByTitle(search: string, jobs: Job[]): Job[] {
    return jobs.filter(job => job.title.toLowerCase().includes(search.toLowerCase()));
}

// Return array of jobs based on location
export function filterJobsByLocation(location: string, jobs: Job[]): Job[]{
    return jobs.filter(job=>job.location.toLowerCase().includes(location.toLowerCase()));
}

// Return array of jobs by work arrangement
export function filterJobsByWorkArrangement(arrangement: Job["workArrangement"], jobs: Job[]): Job[]{
    return jobs.filter(job=> job.workArrangement === arrangement)
}

// Return array of jobs by all
export function filterJobs(jobs: Job[], search?: string, location?: string, arrangement?: Job["workArrangement"]): Job[]{
    let listOfJobs = jobs;
    if (search!== undefined) listOfJobs = filterJobsByTitle(search, listOfJobs);
    if (location !== undefined) listOfJobs = filterJobsByLocation(location, listOfJobs);
    if (arrangement !== undefined) listOfJobs = filterJobsByWorkArrangement(arrangement, listOfJobs);

    return listOfJobs;
}

// Sort jobs by posted date, newest first
export function sortJobsByDate(jobs: Job[]): Job[] {
    return [...jobs].sort((a, b) => {
        if (!a.postedAt && !b.postedAt) return 0;
        if (!a.postedAt) return 1;
        if (!b.postedAt) return -1;

        return b.postedAt.getTime() - a.postedAt.getTime();
    });
}

// Sort jobs by first seen
export function sortJobsByFirstSeen(jobs: Job[]): Job[]{
    return [...jobs].sort((a,b) => {
        return b.firstSeenAt.getTime() - a.firstSeenAt.getTime();
    } );
}


export function isDuplicateJob(newJob: Job,existingJobs: Job[]): boolean{
    return existingJobs.some(id => newJob.externalId === id.externalId && newJob.companyId === id.companyId)
}

export function getNewJobs(fetchedJobs: Job[], existingJobs: Job[]): Job[]{
    return fetchedJobs.filter(job => 
        !isDuplicateJob(job, existingJobs))
}

// Mutable update for last seen
export function updateLastSeen(fetchedJobs: Job[], existingJobs: Job[]): Job[]{
    const now = new Date();

    const fetchedJobIds = new Set(
        fetchedJobs.map(job => `${job.companyId}:${job.externalId}`)
    );

    existingJobs.forEach(existingJob => {
        const jobId = `${existingJob.companyId}:${existingJob.externalId}`;

        if (fetchedJobIds.has(jobId)) {
            existingJob.lastSeenAt = now;
        }
    });

    return existingJobs;
}

// Get missing Jobs
export function getMissingJobs(fetchedJobs: Job[], existingJobs: Job[]): Job[]{

    const fetchedJobIds = new Set(
        fetchedJobs.map(job => `${job.companyId}:${job.externalId}`)
    );

    const jobsToReturn = existingJobs.filter(existingJob => {
        const jobId = `${existingJob.companyId}:${existingJob.externalId}`;

         return (!fetchedJobIds.has(jobId))
    });

    return jobsToReturn
}

export function markMissingJobsInactive(fetchJobs: Job[], existingJobs: Job[]){
   const fetchedJobs = new Set(fetchJobs.map(job => `${job.companyId}:${job.externalId}`));

   existingJobs.forEach(existingJob => {
    const jobId = `${existingJob.companyId}:${existingJob.externalId}`;

    if(!fetchedJobs.has(jobId)){
        existingJob.isActive=false;
    }
   })
   return existingJobs;
}

export function reactivateExistingJobs(fetchedJobs: Job[], existingJobs: Job[]): Job[]{
    const fetchedJobIds = new Set(fetchedJobs.map(job => `${job.companyId}:${job.externalId}`));
    
    existingJobs.forEach(existingJob => {
        const jobId = `${existingJob.companyId}:${existingJob.externalId}`;

        if (fetchedJobIds.has(jobId) && existingJob.isActive === false){
            existingJob.isActive = true;
        }
    })

    return existingJobs;
}

export function upsertJobs(companyId: string, fetchedJobs: Job[], existingJobs: Job[]): Job[]{
    const existingJobsList = existingJobs.filter(job => job.companyId === companyId);
    const newJobs = getNewJobs(fetchedJobs, existingJobsList);
    const otherCompanyJobs = existingJobs.filter(job => job.companyId !== companyId);
    
    let currentJob = updateLastSeen(fetchedJobs, existingJobsList);
    currentJob = reactivateExistingJobs(fetchedJobs, currentJob);
    currentJob = markMissingJobsInactive(fetchedJobs, currentJob);

    return [...otherCompanyJobs, ...newJobs, ...currentJob];
}