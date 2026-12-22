import { describe, expect, it } from "vitest";
import { createDedupeCompareViewModel } from "./dedupe-compare.view-model.js";

const request = {
  path: "/case-types/example-grant/application-checks/groups/900000001/compare",
  params: { groupKey: "900000001" },
};

const caption = {
  component: "paragraph",
  classes: "govuk-caption-l",
  text: "SBI 900000001",
};

const heading = {
  component: "heading",
  level: 1,
  text: "Compare the applications for this SBI",
};

const table = {
  component: "comparison-table",
  columns: [{ text: "Case CASE-1" }],
  sections: [],
};

const create = (content = [caption, heading, table], params = {}) =>
  createDedupeCompareViewModel({
    page: {
      header: { navItems: [{ title: "Casework", href: "/cases" }] },
      data: {
        caseType: "example-grant",
        page: { id: "application-checks", title: "Application checks" },
        content,
      },
    },
    request: { ...request, params: { ...request.params, ...params } },
  });

describe("createDedupeCompareViewModel", () => {
  it("titles the page from the content's heading and the group", () => {
    const result = create();

    expect(result.pageTitle).toBe(
      "Compare the applications for this SBI \u2013 900000001 \u2013 Application checks",
    );
    expect(result.pageHeading).toBe("Compare the applications for this SBI");
    expect(result.breadcrumbs).toEqual([]);
    expect(result.header.navItems).toEqual([
      { title: "Casework", href: "/cases", disabled: false },
    ]);
  });

  it("names every value of a compound group key in the title, decoded", () => {
    const { pageTitle } = create(undefined, {
      groupKey: "900000001_A%2F1%5F2",
    });

    expect(pageTitle).toBe(
      "Compare the applications for this SBI \u2013 900000001, A/1_2 \u2013 Application checks",
    );
  });

  it("titles the page from the page title when the content has no heading", () => {
    expect(create([table]).pageHeading).toBe("Application checks");
  });

  it("passes the content through to render", () => {
    expect(create().data).toEqual({ content: [caption, heading, table] });
  });
});
