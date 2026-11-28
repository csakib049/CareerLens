import { describe, it, expect } from "vitest";
import { detectRemote } from "./detectRemote";

const base = { title: "Backend Developer", description: "", location: "Remote", isRemote: true };

describe("detectRemote", () => {
    it("ignores jobs that are not remote", () => {
        expect(detectRemote({ ...base, isRemote: false, description: "work from anywhere" })).toBe("unknown");
    });

    it("trusts a Worldwide location", () => {
        expect(detectRemote({ ...base, location: "Worldwide" })).toBe("worldwide");
    });

    it("finds clear worldwide wording", () => {
        expect(detectRemote({ ...base, description: "You can work from anywhere you like." })).toBe("worldwide");
        expect(detectRemote({ ...base, description: "We are hiring remote candidates worldwide." })).toBe("worldwide");
    });

    it("does not trust company bragging like 'customers worldwide'", () => {
        expect(detectRemote({ ...base, description: "We serve customers worldwide with great software." })).toBe("unknown");
    });

    it("detects US-only and EU-only", () => {
        expect(detectRemote({ ...base, description: "Remote (US only)" })).toBe("region-limited");
        expect(detectRemote({ ...base, title: "Developer - Full Remote, European Timezones Only" })).toBe("region-limited");
    });

    it("detects must-live-in rules", () => {
        expect(detectRemote({ ...base, description: "You must be located in Canada." })).toBe("region-limited");
        expect(detectRemote({ ...base, description: "Must be authorized to work in the US." })).toBe("region-limited");
    });

    it("restrictions beat worldwide wording", () => {
        expect(
            detectRemote({ ...base, location: "Worldwide", description: "Candidates must be located in Germany." }),
        ).toBe("region-limited");
    });

    it("treats a named place as region-limited", () => {
        expect(detectRemote({ ...base, location: "Berlin" })).toBe("region-limited");
        expect(detectRemote({ ...base, location: "Germany" })).toBe("region-limited");
    });

    it("says unknown when nothing is clear", () => {
        expect(detectRemote(base)).toBe("unknown");
    });

    it("does not treat 'anywhere in Germany' as worldwide", () => {
        expect(detectRemote({ ...base, description: "Remote role, work from anywhere in Germany." })).toBe("unknown");
        expect(detectRemote({ ...base, description: "Work from anywhere in the world." })).toBe("worldwide");
    });

    it("a named place beats worldwide wording in the text", () => {
        expect(detectRemote({ ...base, location: "Munich", description: "You can work from anywhere." })).toBe(
            "region-limited",
        );
    });

    it("treats 'Remote job' and '100% remote' as generic locations", () => {
        expect(detectRemote({ ...base, location: "Remote job" })).toBe("unknown");
        expect(detectRemote({ ...base, location: "100% Remote" })).toBe("unknown");
    });



});