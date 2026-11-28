import { describe, expect, it } from "vitest";
import { isCountable, parseCount } from "@/components/site/motion";

describe("parseCount", () => {
  it("splits a stat like 500+ into its number and suffix", () => {
    expect(parseCount("500+")).toEqual({ target: 500, prefix: "", suffix: "+", decimals: 0 });
  });
  it("keeps decimals for values like 1.2K", () => {
    expect(parseCount("1.2K")).toEqual({ target: 1.2, prefix: "", suffix: "K", decimals: 1 });
  });
});

describe("isCountable", () => {
  it("counts plain stats like 500+ and 95%", () => {
    expect(isCountable("500+")).toBe(true);
    expect(isCountable("95%")).toBe(true);
  });
  it("keeps 24/7 static so it never shows as 16/7 mid-count", () => {
    expect(isCountable("24/7")).toBe(false);
  });
});
