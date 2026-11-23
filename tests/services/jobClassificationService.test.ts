
import { describe, it, expect } from "vitest";
import { classifyWorkArrangement } from "../../src/services/jobClassificationService.js";

describe("classifyWorkArrangement", () => {
    it.each([
        ["Remote - Canada", "", "remote"],
        ["", "Fully remote position", "remote"],
        ["Hybrid - Toronto, ON", "", "hybrid"],
        ["", "3 days in office, 2 days remote", "hybrid"],
        ["On-site - Vancouver", "", "onsite"],
        ["", "Office-based position", "onsite"],
        ["Toronto, ON", "", "unknown"],
        ["", "Flexible working environment", "unknown"],
    ] as const)(
        "should classify %s / %s as %s",
        (location, description, expected) => {
            expect(classifyWorkArrangement(location, description)).toBe(expected);
        }
    );

    it("should handle uppercase and mixed-case keywords", () => {
        expect(
            classifyWorkArrangement("REMOTE - CANADA", "")
        ).toBe("remote");

        expect(
            classifyWorkArrangement("HYBRID - TORONTO", "")
        ).toBe("hybrid");
    });
});
