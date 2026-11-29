import { describe, it, expect } from "vitest";
import { isRunTrustworthy } from "./expiry";

describe("isRunTrustworthy", () => {
  it("never trusts an empty run", () => {
    expect(isRunTrustworthy(0, 100)).toBe(false);
    expect(isRunTrustworthy(0, null)).toBe(false);
  });

  it("trusts the first run (nothing to compare with)", () => {
    expect(isRunTrustworthy(20, null)).toBe(true);
  });

  it("trusts a run of similar size", () => {
    expect(isRunTrustworthy(95, 100)).toBe(true);
    expect(isRunTrustworthy(50, 100)).toBe(true);
  });

  it("does not trust a run that is less than half of the last one", () => {
    expect(isRunTrustworthy(49, 100)).toBe(false);
    expect(isRunTrustworthy(10, 300)).toBe(false);
  });
});
