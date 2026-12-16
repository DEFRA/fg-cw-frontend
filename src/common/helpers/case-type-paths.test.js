import { describe, expect, it } from "vitest";
import {
  createCaseTypeCasesPath,
  createCaseTypePagePath,
} from "./case-type-paths.js";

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

describe("createCaseTypePagePath", () => {
  it("builds the path of a page of the case type", () => {
    expect(createCaseTypePagePath("woodland", "application-checks")).toBe(
      "/case-types/woodland/application-checks",
    );
  });

  it("URL-encodes the case type and page id", () => {
    expect(createCaseTypePagePath("WF SPACE", "a/b")).toBe(
      "/case-types/WF%20SPACE/a%2Fb",
    );
  });
});
