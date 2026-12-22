import { describe, expect, it } from "vitest";
import { findHeading } from "./dedupe-heading.js";

describe("findHeading", () => {
  it("gives the text of the first heading", () => {
    expect(
      findHeading(
        [
          { component: "paragraph", text: "SBI 900000001" },
          { component: "heading", text: "Compare the applications" },
          { component: "heading", text: "Another heading" },
        ],
        "Application checks",
      ),
    ).toBe("Compare the applications");
  });

  it("gives the fallback when there is no heading", () => {
    expect(
      findHeading([{ component: "text", text: "Text" }], "Application checks"),
    ).toBe("Application checks");
  });
});
