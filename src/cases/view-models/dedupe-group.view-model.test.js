import { describe, expect, it } from "vitest";
import { createDedupeGroupViewModel } from "./dedupe-group.view-model.js";

const request = {
  path: "/case-types/example-grant/application-checks/groups/900000001",
};

const backLink = {
  component: "back-link",
  text: "Back to application checks",
  href: "/case-types/example-grant/application-checks",
};

const heading = { component: "heading", text: "Check SBI 900000001" };

const cell = [{ component: "url", text: "CASE-1", href: "/cases/1" }];

const createMockPage = (header) => ({
  header: { navItems: [{ title: "Casework", href: "/cases" }] },
  data: {
    caseType: "example-grant",
    page: { id: "application-checks", title: "Application checks" },
    header,
    assignedToLabel: "Assigned to",
    table: { head: ["Case ID"], rows: [[cell], [cell]] },
  },
});

const create = (header = [backLink, heading]) =>
  createDedupeGroupViewModel({
    page: createMockPage(header),
    request,
    caseType: "example-grant",
  });

describe("createDedupeGroupViewModel", () => {
  it("titles the page from the header's heading", () => {
    const result = create();

    expect(result.pageTitle).toBe(
      "Check SBI 900000001 \u2013 Application checks",
    );
    expect(result.pageHeading).toBe("Check SBI 900000001");
    expect(result.breadcrumbs).toEqual([]);
    expect(result.header.navItems).toEqual([
      { title: "Casework", href: "/cases", disabled: false },
    ]);
  });

  it("titles the page from the page title when the header has no heading", () => {
    expect(create([backLink]).pageHeading).toBe("Application checks");
  });

  it("splits back links from the rest of the header", () => {
    const result = create();

    expect(result.data.backLinks).toEqual([backLink]);
    expect(result.data.header).toEqual([heading]);
  });

  it("adds the Assigned to placeholder", () => {
    expect(create().data.assignedTo).toEqual({
      label: "Assigned to",
      value: "Not assigned",
    });
  });

  it("renders the table with each cell's components in a container", () => {
    const row = [{ component: "container", items: cell }];

    expect(create().data.table).toEqual({
      component: "table",
      caption: "Check SBI 900000001",
      captionClasses: "govuk-visually-hidden",
      head: [{ text: "Case ID" }],
      rows: [row, row],
    });
  });

  it("links to the case list views and marks Application checks current", () => {
    expect(create().data.viewLinks).toEqual([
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
