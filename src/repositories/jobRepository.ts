
import prisma from "../database/prisma.js";
import type { NormalizedJob } from "../types/Job.js";

interface SyncCompanyJobsOptions {
    allowEmpty?: boolean;
}

export const jobRepository = {
    async syncCompanyJobs(
        companyId: string,
        fetchedJobs: NormalizedJob[],
        options: SyncCompanyJobsOptions = {}
    ) {
        if (!companyId.trim()) {
            throw new Error("Company ID cannot be empty.");
        }

        // Protect against accidentally deactivating every job
        // because an ATS returned an unexpected empty response.
        if (fetchedJobs.length === 0 && !options.allowEmpty) {
            throw new Error(
                "Received zero jobs. Pass allowEmpty: true only after verifying the fetch completed successfully."
            );
        }

        const externalIds = fetchedJobs.map(job => job.externalId);

        // Every job must belong to the company being synchronized.
        if (fetchedJobs.some(job => job.companyId !== companyId)) {
            throw new Error(
                "All fetched jobs must belong to the specified company."
            );
        }

        // Validate external IDs before writing to the database.
        if (externalIds.some(id => !id.trim())) {
            throw new Error("Job external IDs cannot be empty.");
        }

        if (new Set(externalIds).size !== externalIds.length) {
            throw new Error("Duplicate external job IDs were received.");
        }

        const now = new Date();

        return prisma.$transaction(
            async transaction => {
                // Find jobs that already exist for this company.
                const existingJobs = externalIds.length > 0
                    ? await transaction.job.findMany({
                        where: {
                            companyId,
                            externalId: { in: externalIds }
                        },
                        select: {
                            externalId: true
                        }
                    })
                    : [];

                // Insert new jobs or refresh existing jobs.
                for (const job of fetchedJobs) {
                    const jobData = {
                        title: job.title,
                        description: job.description,
                        location: job.location,
                        workArrangement: job.workArrangement,
                        url: job.url,
                        postedAt: job.postedAt,
                        sourceUpdatedAt: job.sourceUpdatedAt,
                        dateSource: job.dateSource
                    };

                    await transaction.job.upsert({
                        where: {
                            companyId_externalId: {
                                companyId,
                                externalId: job.externalId
                            }
                        },
                        create: {
                            ...jobData,
                            externalId: job.externalId,
                            companyId,
                            firstSeenAt: now,
                            lastSeenAt: now,
                            isActive: true
                        },
                        update: {
                            ...jobData,
                            lastSeenAt: now,
                            isActive: true
                        }
                    });
                }

                // Jobs not returned by the latest successful fetch
                // are marked inactive instead of deleted.
                const missingJobs = await transaction.job.updateMany({
                    where: {
                        companyId,
                        isActive: true,
                        ...(externalIds.length > 0
                            ? { externalId: { notIn: externalIds } }
                            : {})
                    },
                    data: {
                        isActive: false
                    }
                });

                return {
                    fetched: fetchedJobs.length,
                    created: fetchedJobs.length - existingJobs.length,
                    refreshed: existingJobs.length,
                    deactivated: missingJobs.count
                };
            },
            {
                maxWait: 10_000,
                timeout: 60_000
            }
        );
    }
};
