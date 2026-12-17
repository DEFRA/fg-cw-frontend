import { describe, expect, it } from "vitest";
import { createCaseTypeViewLinks } from "./case-type-page-links.js";

const pages = [{ id: "application-checks", title: "Application checks" }];

describe("createCaseTypeViewLinks", () => {
  it("links to the case list views then each page, with the list view active", () => {
    expect(
      createCaseTypeViewLinks({
        caseType: "woodland",
        pages,
        view: undefined,
        totalCount: 3,
      }),
    ).toEqual([
      {
        text: "All cases (3)",
        href: "/case-types/woodland/cases",
        active: true,
      },
      {
        text: "My cases",
        href: "/case-types/woodland/cases?view=my-cases",
        active: false,
      },
      {
        text: "Application checks",
        href: "/case-types/woodland/application-checks",
        active: false,
      },
    ]);
  });

  it("keeps the search on the case list views", () => {
    const [allCases, myCases] = createCaseTypeViewLinks({
      caseType: "woodland",
      view: "my-cases",
      totalCount: 1,
      search: "SBI001",
    });

    expect(allCases.href).toBe("/case-types/woodland/cases?search=SBI001");
    expect(myCases).toEqual({
      text: "My cases (1)",
      href: "/case-types/woodland/cases?view=my-cases&search=SBI001",
      active: true,
    });
  });

  it("marks only the page active when a page is shown, with no counts", () => {
    expect(
      createCaseTypeViewLinks({
        caseType: "woodland",
        pages,
        activePageId: "application-checks",
      }),
    ).toEqual([
      { text: "All cases", href: "/case-types/woodland/cases", active: false },
      {
        text: "My cases",
        href: "/case-types/woodland/cases?view=my-cases",
        active: false,
      },
      {
        text: "Application checks",
        href: "/case-types/woodland/application-checks",
        active: true,
      },
    ]);
  });

  it("encodes the case type in every link", () => {
    const links = createCaseTypeViewLinks({
      caseType: "WF SPACE",
      pages,
      activePageId: "application-checks",
    });

    expect(links.map(({ href }) => href)).toEqual([
      "/case-types/WF%20SPACE/cases",
      "/case-types/WF%20SPACE/cases?view=my-cases",
      "/case-types/WF%20SPACE/application-checks",
    ]);
  });
});
