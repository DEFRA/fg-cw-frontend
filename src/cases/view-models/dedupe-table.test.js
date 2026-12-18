import { describe, expect, it } from "vitest";
import { NOT_ASSIGNED, toContainerCells } from "./dedupe-table.js";

describe("NOT_ASSIGNED", () => {
  it("is a readable label", () => {
    expect(NOT_ASSIGNED).toBe("Not assigned");
  });
});

describe("toContainerCells", () => {
  it("wraps each cell in a container component", () => {
    const cells = [
      [{ component: "text", text: "A" }],
      [{ component: "url", text: "B", href: "/b" }],
    ];

    expect(toContainerCells(cells)).toEqual([
      { component: "container", items: [{ component: "text", text: "A" }] },
      {
        component: "container",
        items: [{ component: "url", text: "B", href: "/b" }],
      },
    ]);
  });
});
