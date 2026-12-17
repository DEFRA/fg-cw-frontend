import { describe, expect, it } from "vitest";
import { createDedupeListViewModel } from "./dedupe-list.view-model.js";

const request = { path: "/case-types/example-grant/application-checks" };

const cell = [{ component: "url", text: "SBI 900000001", href: "/groups/1" }];

const createMockPage = (rows) => ({
  header: { navItems: [{ title: "Casework", href: "/cases" }] },
  data: {
    caseType: "example-grant",
    page: { id: "application-checks", title: "Application checks" },
    content: {
      description: "Applications made against a single business.",
      emptyMessage: "There are no businesses with more than one application.",
      headings: { details: "Checks", assignee: "Who" },
    },
    table: { head: ["Checks"], rows },
  },
});

const create = (rows) =>
  createDedupeListViewModel({
    page: createMockPage(rows),
    request,
    caseType: "example-grant",
  });

describe("createDedupeListViewModel", () => {
  it("titles the page from the config", () => {
    const result = create([[cell]]);

    expect(result.pageTitle).toBe("Application checks \u2013 example-grant");
    expect(result.pageHeading).toBe("Application checks");
    expect(result.data.description).toBe(
      "Applications made against a single business.",
    );
    expect(result.breadcrumbs).toEqual([]);
    expect(result.header.navItems).toEqual([
      { title: "Casework", href: "/cases", disabled: false },
    ]);
  });

  it("adds the Who column, headed from the config and not assigned in every row", () => {
    const result = create([[cell], [cell]]);

    const row = [
      { component: "container", items: cell },
      { component: "text", text: "Not assigned" },
    ];

    expect(result.data.table).toEqual({
      component: "table",
      caption: "Application checks",
      captionClasses: "govuk-visually-hidden",
      head: [{ text: "Checks" }, { text: "Who" }],
      rows: [row, row],
    });
    expect(result.data.emptyMessage).toBeNull();
  });

  it("shows the empty message when there are no groups", () => {
    const result = create([]);

    expect(result.data.table.rows).toEqual([]);
    expect(result.data.emptyMessage).toBe(
      "There are no businesses with more than one application.",
    );
  });

  it("links to the case list views and marks the page's own tab current", () => {
    expect(create([]).data.viewLinks).toEqual([
      {
        text: "All cases",
        href: "/case-types/example-grant/cases",
        active: false,
      },
      {
        text: "My cases",
        href: "/case-types/example-grant/cases?view=my-cases",
        active: false,
      },
      {
        text: "Application checks",
        href: "/case-types/example-grant/application-checks",
        active: true,
      },
    ]);
  });
});
