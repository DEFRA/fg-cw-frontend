import { describe, expect, it, vi } from "vitest";
import { createCaseListByTypeViewModel } from "./case-list-by-type.view-model.js";

vi.mock("../../common/view-models/header.view-model.js");

const mockRequest = {
  path: "/case-types/woodland/cases",
  url: new URL("http://localhost:3000/case-types/woodland/cases"),
  query: {},
};

const createMockPage = (cases) => ({
  data: {
    cases,
    pagination: {
      totalCount: cases.length,
    },
  },
  header: { navItems: [] },
});

const mockCases = [
  {
    _id: "case-1",
    caseRef: "CASE-REF-001",
    workflowCode: "woodland",
    schemeName: "Woodland Management Plan",
    createdAt: "2021-03-10T00:00:00.000Z",
    payload: {
      identifiers: { sbi: "123456789" },
      answers: {
        applicant: {
          business: { name: "[business name]" },
        },
      },
    },
    hasLinkedCases: false,
    currentStatus: "NEW",
    currentStatusTheme: "INFO",
    assignedUser: null,
  },
];

describe("createCaseListByTypeViewModel", () => {
  it("sets page title and heading to include the case type", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.pageTitle).toBe("Cases \u2013 woodland");
    expect(result.pageHeading).toBe("Cases \u2013 woodland");
  });

  it("links to All cases and My cases for the case type, with the active count", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.viewLinks).toEqual([
      {
        text: "All cases (1)",
        href: "/case-types/woodland/cases",
        active: true,
      },
      {
        text: "My cases",
        href: "/case-types/woodland/cases?view=my-cases",
        active: false,
      },
    ]);
  });

  it("links to each page of the case type after the case list views", () => {
    const page = createMockPage(mockCases);
    page.data.pages = [
      { id: "application-checks", title: "Application checks" },
    ];

    const result = createCaseListByTypeViewModel({
      page,
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.viewLinks.at(-1)).toEqual({
      text: "Application checks",
      href: "/case-types/woodland/application-checks",
      active: false,
    });
    expect(result.data.viewLinks).toHaveLength(3);
  });

  it("marks My cases active on the my-cases view", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      view: "my-cases",
      request: {
        path: "/case-types/woodland/cases",
        url: new URL(
          "http://localhost:3000/case-types/woodland/cases?view=my-cases",
        ),
        query: { view: "my-cases" },
      },
      caseType: "woodland",
    });

    expect(result.data.view).toBe("my-cases");
    expect(
      result.data.viewLinks.map(({ text, active }) => ({ text, active })),
    ).toEqual([
      { text: "All cases", active: false },
      { text: "My cases (1)", active: true },
    ]);
  });

  it("copies only the fields the case-type page uses", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(Object.keys(result)).toEqual([
      "pageTitle",
      "pageHeading",
      "header",
      "breadcrumbs",
      "data",
    ]);
    expect(Object.keys(result.data)).toEqual([
      "formAction",
      "view",
      "viewLinks",
      "table",
      "pagination",
      "emptyState",
      "searchValue",
      "assignedUserSuccessMessage",
    ]);
  });

  it("sets formAction to the case-type-scoped path", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.formAction).toBe("/case-types/woodland/cases");
  });

  it("does not set an empty state when there are cases", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.emptyState).toBeUndefined();
  });

  it("tells the user there are no cases for the case type when All cases is empty", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage([]),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.emptyState).toEqual({
      message: "There are no cases for this case type",
    });
  });

  it("tells the user there are no assigned cases when My cases is empty", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage([]),
      view: "my-cases",
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.emptyState).toEqual({
      message: "There are no cases assigned to you",
    });
  });

  it("strips the case type href but preserves other row fields", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.data.table.rows).toHaveLength(1);

    const row = result.data.table.rows[0];
    expect(row.caseType).toEqual({ text: "Woodland Management Plan" });
    expect(row.id).toEqual({ href: "/cases/case-1", text: "CASE-REF-001" });
    expect(row.status).toEqual({ text: "New", theme: "INFO" });
    expect(row.assignee).toEqual({ text: "Not assigned" });
  });

  it("URL-encodes the caseType in formAction", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage([]),
      request: {
        ...mockRequest,
        path: "/case-types/WF%20SPACE/cases",
        url: new URL("http://localhost:3000/case-types/WF%20SPACE/cases"),
      },
      caseType: "WF SPACE",
    });

    expect(result.data.formAction).toBe("/case-types/WF%20SPACE/cases");
  });

  it("has empty breadcrumbs", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage([]),
      request: mockRequest,
      caseType: "woodland",
    });

    expect(result.breadcrumbs).toEqual([]);
  });

  it("generates sort links using the current pathname", () => {
    const result = createCaseListByTypeViewModel({
      page: createMockPage([]),
      request: mockRequest,
      caseType: "woodland",
    });

    const caseTypeHeader = result.data.table.head[2];
    expect(caseTypeHeader.html).toContain(
      'href="/case-types/woodland/cases?workflowCode=asc"',
    );
  });
});
