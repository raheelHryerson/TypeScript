import type { WorkArrangement } from "./WorkArrangement.js";

export interface Job{
    id: string;
    externalId: string;
    companyId: string;
    companyName: string;
    title: string;
    description: string;
    location: string;
    workArrangement: WorkArrangement;
    url: string;
    postedAt?: Date;
    updatedAt?: Date;
    firstSeenAt: Date;
    lastSeenAt: Date;
    dateSource: "employer" | "ats" | "first_seen" | "unknown";
    isActive: boolean;
}