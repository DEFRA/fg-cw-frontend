import { describe, expect, it } from "vitest";
import { createCaseTypeCasesPath } from "./case-type-paths.js";

describe("createCaseTypeCasesPath", () => {
  it("builds the case type cases path", () => {
    expect(createCaseTypeCasesPath("woodland")).toBe(
      "/case-types/woodland/cases",
    );
  });

  it("URL-encodes the case type", () => {
    expect(createCaseTypeCasesPath("WF SPACE")).toBe(
      "/case-types/WF%20SPACE/cases",
    );
  });
});
