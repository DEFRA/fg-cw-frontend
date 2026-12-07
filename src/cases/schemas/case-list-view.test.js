import { describe, expect, it } from "vitest";
import { MY_CASES_VIEW, resolveCaseListView } from "./case-list-view.js";

describe("resolveCaseListView", () => {
  it("returns no view when the query has none", () => {
    expect(resolveCaseListView({ search: "CASE-1" })).toBeUndefined();
  });

  it("returns no view when called without a query", () => {
    expect(resolveCaseListView()).toBeUndefined();
  });

  it("returns my-cases for the my-cases view", () => {
    expect(resolveCaseListView({ view: "my-cases" })).toBe(MY_CASES_VIEW);
  });

  it.each([
    ["an unknown view", "unknown"],
    ["an empty view", ""],
    ["the All cases view by name", "all-cases"],
    ["a different case", "My-Cases"],
    ["a repeated view", ["my-cases", "my-cases"]],
  ])("throws not found for %s", (_, view) => {
    expect(() => resolveCaseListView({ view })).toThrow(
      expect.objectContaining({
        output: expect.objectContaining({ statusCode: 404 }),
      }),
    );
  });
});
