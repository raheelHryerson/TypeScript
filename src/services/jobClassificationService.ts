import type { Job } from "../types/Job.js";

export function classifyWorkArrangement(
    location: string,
    description: string
): Job["workArrangement"] {

    const arrangement = `${location} ${description}`.toLowerCase();
    const hasOfficeDays = /\b\d+\s+days?\s+(in|at)\s+(the\s+)?office\b/.test(arrangement);
    const hasRemoteDays = /\b\d+\s+days?\s+remote\b/.test(arrangement);

    // Explicit hybrid indicators
    if (
        arrangement.includes("hybrid") ||
        arrangement.includes("partially remote") ||
        (hasOfficeDays && hasRemoteDays)
    ) {
        return "hybrid";
    }

    if (arrangement.includes("remote") || hasRemoteDays) {
        return "remote";
    }

    // Explicit onsite indicators
    if (
        arrangement.includes("onsite") ||
        arrangement.includes("on-site") ||
        arrangement.includes("office-based")
    ) {
        return "onsite";
    }

    return "unknown";
}
