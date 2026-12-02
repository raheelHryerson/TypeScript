import type { WorkArrangement } from "./WorkArrangement.js";

export type JobDateSource =
    | "employer"
    | "ats"
    | "first_seen"
    | "unknown";

// Data received from an ATS after normalization.
// Database-generated fields are deliberately excluded.
export interface NormalizedJob {
    externalId: string;
    companyId: string;
    title: string;
    description: string;
    location: string;
    workArrangement: WorkArrangement;
    url: string;
    postedAt: Date | null;
    sourceUpdatedAt: Date | null;
    dateSource: JobDateSource;
}

// Complete job record stored in PostgreSQL.
export interface Job extends NormalizedJob {
    id: string;
    firstSeenAt: Date;
    lastSeenAt: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}