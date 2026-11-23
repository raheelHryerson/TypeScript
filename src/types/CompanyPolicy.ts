export interface CompanyPolicy {
    companyId: string;
    workArrangement: "remote" | "hybrid" | "onsite" | "unknown";
    remoteEligibleCountries: string[];
    officeLocations: string[];
    officeAttendanceRequirement?: string;
    sourceUrl: string;
    lastVerifiedAt: Date;
}