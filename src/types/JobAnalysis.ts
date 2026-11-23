import type { WorkArrangement } from "./WorkArrangement.js";

export interface JobAnalysis{
    location: string | null;
    workArrangement: WorkArrangement;
    eligibleCountries: string[];
    evidence: string;
    confidence: "high" | "medium" | "low"
}