import { z } from "zod";

export const JobAnalysisSchema = z.object({
    location: z.string().nullable(),
    workArrangement: z.enum(["remote", "hybrid", "onsite", "unknown"]),
    eligibleCountries: z.array(z.string()),
    evidence: z.string(),
    confidence: z.enum(["high", "medium", "low"])
});

export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;