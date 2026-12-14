import { describe, expect, it, vi } from "vitest";
import {
  createAssignedUserSuccessMessage,
  createCaseListViewModel,
  mapCasesToTable,
  mapText,
} from "./case-list.view-model.js";

vi.mock("../../common/view-models/header.view-model.js");

const mockRequest = {
  path: "/cases",
  url: new URL("http://localhost:3000/cases"),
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

describe("case-list.model", () => {
  describe("mapText", () => {
    it("returns text when provided", () => {
      expect(mapText("hello world")).toBe("hello world");
    });

    it("returns empty string when text is null", () => {
      expect(mapText(null)).toBe("");
    });

    it("returns empty string when text is undefined", () => {
      expect(mapText(undefined)).toBe("");
    });

    it("returns empty string when text is empty string", () => {
      expect(mapText("")).toBe("");
    });

    it("returns default text when provided and text is falsy", () => {
      expect(mapText(null, "default")).toBe("default");
      expect(mapText(undefined, "default")).toBe("default");
      expect(mapText("", "default")).toBe("default");
    });

    it("returns original text when provided, ignoring default", () => {
      expect(mapText("actual", "default")).toBe("actual");
    });
  });

  describe("createAssignedUserSuccessMessage", () => {
    const mockTableRows = [
      {
        _id: "case-1",
        id: { text: "CLIENT-001", href: "/cases/case-1" },
        assignee: { text: "John Doe" },
      },
      {
        _id: "case-2",
        id: { text: "CLIENT-002", href: "/cases/case-2" },
        assignee: { text: "" },
      },
      {
        _id: "case-3",
        id: { text: "CLIENT-003", href: "/cases/case-3" },
        assignee: { text: "Example Assignee" },
      },
    ];

    it("returns null when assignedCaseId is not provided", () => {
      expect(createAssignedUserSuccessMessage(null, mockTableRows)).toBeNull();
      expect(
        createAssignedUserSuccessMessage(undefined, mockTableRows),
      ).toBeNull();
      expect(createAssignedUserSuccessMessage("", mockTableRows)).toBeNull();
    });

    it("returns null when case is not found", () => {
      expect(
        createAssignedUserSuccessMessage("non-existent", mockTableRows),
      ).toBeNull();
    });

    it("returns null when case has no assigned user", () => {
      expect(
        createAssignedUserSuccessMessage("case-2", mockTableRows),
      ).toBeNull();
    });

    it("returns success message when case has assigned user", () => {
      const result = createAssignedUserSuccessMessage("case-1", mockTableRows);

      expect(result).toEqual({
        heading: "Case assigned successfully",
        ref: "CLIENT-001",
        link: "/cases/case-1",
        assignedUserName: "John Doe",
      });
    });

    it("returns success message for different assigned case", () => {
      const result = createAssignedUserSuccessMessage("case-3", mockTableRows);

      expect(result).toEqual({
        heading: "Case assigned successfully",
        ref: "CLIENT-003",
        link: "/cases/case-3",
        assignedUserName: "Example Assignee",
      });
    });
  });

  describe("createCaseListViewModel", () => {
    const mockCases = [
      {
        _id: "case-1",
        caseRef: "CASE-REF-001",
        workflowCode: "wmp",
        schemeName: "wmp",
        createdAt: "2021-03-10T00:00:00.000Z",
        payload: {
          identifiers: {
            sbi: "123456789",
          },
          answers: {
            applicant: {
              business: {
                name: "[business name]",
              },
            },
          },
        },
        hasLinkedCases: true,
        currentStatus: "NEW",
        currentStatusTheme: "INFO",
        assignedUser: {
          id: "user-1",
          name: "John Doe",
        },
      },
      {
        _id: "case-2",
        caseRef: "CASE-REF-002",
        workflowCode: "frps-private-beta",
        schemeName: "frps-private-beta",
        createdAt: "2021-03-15T00:00:00.000Z",
        hasLinkedCases: false,
        payload: {
          identifiers: {
            sbi: "987654321",
          },
          answers: {
            applicant: {
              business: {
                name: "[business name]",
              },
            },
          },
        },
        currentStatus: "IN PROGRESS",
        currentStatusTheme: "INFO",
        assignedUser: null,
      },
    ];

    it("creates complete view model for the selected view", () => {
      const result = createCaseListViewModel({
        page: createMockPage(mockCases),
        request: mockRequest,
      });

      expect(result).toEqual({
        pageTitle: "Cases",
        pageHeading: "Cases",
        breadcrumbs: [],
        data: {
          view: undefined,
          viewLinks: [
            { text: "All cases (2)", href: "/cases", active: true },
            { text: "My cases", href: "/cases?view=my-cases", active: false },
          ],
          table: {
            head: [
              { text: "Select" },
              { html: expect.stringContaining("Linked cases") },
              {
                html: expect.stringContaining("Type"),
                attributes: { "aria-sort": "none" },
              },
              {
                html: expect.stringContaining("ID"),
                attributes: { "aria-sort": "none" },
              },
              {
                text: "Business",
                attributes: { "aria-sort": "none" },
              },
              {
                text: "SBI",
                attributes: { "aria-sort": "none" },
              },
              {
                html: expect.stringContaining("Submitted"),
                attributes: { "aria-sort": "none" },
              },
              {
                text: "Status",
                attributes: { "aria-sort": "none" },
              },
              {
                text: "Assignee",
                attributes: { "aria-sort": "none" },
              },
            ],
            rows: [
              {
                _id: "case-1",
                select: { value: "case-1" },
                id: {
                  href: "/cases/case-1",
                  text: "CASE-REF-001",
                },
                linked: {
                  html: expect.stringContaining("Linked case"),
                },
                caseType: {
                  text: "wmp",
                  href: "/case-types/wmp/cases",
                },
                business: { text: "[business name]" },
                sbi: { text: "123456789" },
                submitted: {
                  text: "10 Mar 2021",
                },
                status: {
                  text: "New",
                  theme: "INFO",
                },
                assignee: { text: "John Doe" },
              },
              {
                _id: "case-2",
                select: { value: "case-2" },
                linked: {
                  html: expect.stringContaining("Case not linked"),
                },
                caseType: {
                  text: "frps-private-beta",
                  href: "/case-types/frps-private-beta/cases",
                },
                id: {
                  href: "/cases/case-2",
                  text: "CASE-REF-002",
                },
                business: { text: "[business name]" },
                sbi: { text: "987654321" },
                submitted: {
                  text: "15 Mar 2021",
                },
                status: {
                  text: "In progress",
                  theme: "INFO",
                },
                assignee: { text: "Not assigned" },
              },
            ],
          },
          pagination: {
            items: [],
            classes: "govuk-!-margin-bottom-2",
          },
          emptyState: undefined,
          searchValue: "",
          assignedUserSuccessMessage: null,
        },
      });
    });

    it("creates view model with empty cases", () => {
      const result = createCaseListViewModel({
        page: createMockPage([]),
        request: mockRequest,
      });

      expect(result.data.table.rows).toEqual([]);
      expect(result.data.viewLinks[0].text).toBe("All cases (0)");
    });

    it("falls back to workflowCode when schemeName is missing", () => {
      const result = createCaseListViewModel({
        page: createMockPage([
          {
            ...mockCases[0],
            schemeName: undefined,
          },
        ]),
        request: mockRequest,
      });

      expect(result.data.table.rows[0].caseType.text).toBe("wmp");
      expect(result.data.table.rows[0].caseType.href).toBe(
        "/case-types/wmp/cases",
      );
    });

    it("has consistent page title and page heading", () => {
      const result = createCaseListViewModel({
        page: createMockPage([]),
        request: mockRequest,
      });

      expect(result.pageTitle).toBe("Cases");
      expect(result.pageHeading).toBe("Cases");
    });

    it("has empty breadcrumbs array", () => {
      const result = createCaseListViewModel({
        page: createMockPage([]),
        request: mockRequest,
      });

      expect(result.breadcrumbs).toEqual([]);
    });

    it("includes assignedUserSuccessMessage when provided", () => {
      const result = createCaseListViewModel({
        page: createMockPage(mockCases),
        request: mockRequest,
        assignedCaseId: "case-1",
      });

      expect(result.data.assignedUserSuccessMessage).toEqual({
        heading: "Case assigned successfully",
        ref: "CASE-REF-001",
        link: "/cases/case-1",
        assignedUserName: "John Doe",
      });
    });
  });

  describe("status mapping", () => {
    it("maps NEW status with INFO theme", () => {
      const mockCases = [
        {
          _id: "case-1",
          clientRef: "REF-1",
          payload: {
            submittedAt: "2021-01-01T00:00:00.000Z",
          },
          currentStatus: "NEW",
          currentStatusTheme: "INFO",
          assignedUser: null,
        },
      ];

      const result = createCaseListViewModel({
        page: createMockPage(mockCases),
        request: mockRequest,
      });
      const statusCell = result.data.table.rows[0].status;

      expect(statusCell).toEqual({
        text: "New",
        theme: "INFO",
      });
    });

    it("maps IN_PROGRESS status with INFO theme", () => {
      const mockCases = [
        {
          _id: "case-1",
          payload: {
            clientRef: "REF-1",
            submittedAt: "2021-01-01T00:00:00.000Z",
          },
          currentStatus: "IN PROGRESS",
          currentStatusTheme: "INFO",
          assignedUser: null,
        },
      ];

      const result = createCaseListViewModel({
        page: createMockPage(mockCases),
        request: mockRequest,
      });
      const statusCell = result.data.table.rows[0].status;

      expect(statusCell).toEqual({
        text: "In progress",
        theme: "INFO",
      });
    });

    it("maps APPROVED status with SUCCESS theme", () => {
      const mockCases = [
        {
          _id: "case-1",
          payload: {
            clientRef: "REF-1",
            submittedAt: "2021-01-01T00:00:00.000Z",
          },
          currentStatus: "APPROVED",
          currentStatusTheme: "SUCCESS",
          assignedUser: null,
        },
      ];

      const result = createCaseListViewModel({
        page: createMockPage(mockCases),
        request: mockRequest,
      });
      const statusCell = result.data.table.rows[0].status;

      expect(statusCell).toEqual({
        text: "Approved",
        theme: "SUCCESS",
      });
    });
  });

  it("handles null status", () => {
    const mockCases = [
      {
        _id: "case-1",
        payload: {
          clientRef: "REF-1",
          submittedAt: "2021-01-01T00:00:00.000Z",
        },
        currentStatus: null,
        currentStatusTheme: null,
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const statusCell = result.data.table.rows[0].status;

    expect(statusCell).toEqual({
      text: "",
      theme: "",
    });
  });
});

describe("table structure mapping", () => {
  it("maps case data to correct table structure", () => {
    const mockCases = [
      {
        _id: "test-case-id",
        caseRef: "CASE-REF-123",
        workflowCode: "pmf",
        schemeName: "pmf",
        createdAt: "2021-06-15T14:30:00.000Z",
        payload: {
          submittedAt: "2021-06-15T14:30:00.000Z",
          identifiers: { sbi: "900000105" },
          answers: {
            applicant: {
              business: {
                name: "[business name]",
              },
            },
          },
        },
        hasLinkedCases: true,
        currentStatus: "NEW",
        currentStatusTheme: "INFO",
        assignedUser: { name: "Test User" },
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const tableData = result.data.table;

    expect(tableData.head).toEqual([
      { text: "Select" },
      { html: expect.stringContaining("Linked cases") },
      {
        html: expect.stringContaining("Type"),
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        html: expect.stringContaining("ID"),
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        text: "Business",
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        text: "SBI",
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        html: expect.stringContaining("Submitted"),
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        text: "Status",
        attributes: {
          "aria-sort": "none",
        },
      },
      {
        text: "Assignee",
        attributes: {
          "aria-sort": "none",
        },
      },
    ]);

    expect(tableData.rows[0]).toEqual({
      _id: "test-case-id",
      select: {
        value: "test-case-id",
      },
      id: {
        href: "/cases/test-case-id",
        text: "CASE-REF-123",
      },
      linked: {
        html: expect.stringContaining("Linked case"),
      },
      caseType: {
        text: "pmf",
        href: "/case-types/pmf/cases",
      },
      business: { text: "[business name]" },
      sbi: { text: "900000105" },
      submitted: {
        text: "15 Jun 2021",
      },
      status: {
        text: "New",
        theme: "INFO",
      },
      assignee: { text: "Test User" },
    });
  });

  it("handles missing optional fields gracefully", () => {
    const mockCases = [
      {
        _id: "minimal-case",
        payload: {
          clientRef: null,
          submittedAt: null,
          identifiers: null,
        },
        currentStatus: "UNKNOWN",
        currentStatusTheme: null,
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const row = result.data.table.rows[0];

    expect(row.caseType).toEqual({ text: "" });
    expect(row.id.text).toBe("");
    expect(row.sbi.text).toBe("");
    expect(row.submitted.text).toBe("");
    expect(row.status.text).toBe("Unknown");
    expect(row.assignee.text).toBe("Not assigned");
  });

  it("uses schemeName in the Type column when it is defined", () => {
    const mockCases = [
      {
        _id: "scheme-case",
        workflowCode: "grasslands",
        schemeName: "Grassland Private Beta",
        currentStatus: "NEW",
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const row = result.data.table.rows[0];

    expect(row.caseType.text).toBe("Grassland Private Beta");
    expect(row.caseType.href).toBe("/case-types/grasslands/cases");
  });

  it("uses the workflow code supplied as schemeName by the backend", () => {
    const mockCases = [
      {
        _id: "no-scheme-case",
        schemeName: "grasslands",
        currentStatus: "NEW",
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const row = result.data.table.rows[0];

    expect(row.caseType).toEqual({ text: "grasslands" });
  });

  it("omits case type href when linkCaseType is false", () => {
    const mockCases = [
      {
        _id: "unlinked-type-case",
        workflowCode: "woodland",
        schemeName: "Woodland Management Plan",
        currentStatus: "NEW",
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
      linkCaseType: false,
    });

    expect(result.data.table.rows[0].caseType).toEqual({
      text: "Woodland Management Plan",
    });
  });

  it("URL-encodes the workflow code in the case type href", () => {
    const mockCases = [
      {
        _id: "encoded-case",
        workflowCode: "WF SPACE",
        schemeName: "Workflow with spaces",
        currentStatus: "NEW",
        assignedUser: null,
      },
    ];

    const result = createCaseListViewModel({
      page: createMockPage(mockCases),
      request: mockRequest,
    });
    const row = result.data.table.rows[0];

    expect(row.caseType.text).toBe("Workflow with spaces");
    expect(row.caseType.href).toBe("/case-types/WF%20SPACE/cases");
  });
});

describe("sortable headers", () => {
  it("keeps the view on every sort link", () => {
    const { head } = mapCasesToTable(
      [],
      new URL("http://localhost:3000/cases?view=my-cases&caseRef=asc"),
    );

    expect(head[2].html).toContain(
      'href="/cases?view=my-cases&workflowCode=asc"',
    );
    expect(head[3].html).toContain('href="/cases?view=my-cases&caseRef=desc"');
    expect(head[6].html).toContain('href="/cases?view=my-cases&createdAt=asc"');
  });

  it("adds no view to sort links on All cases", () => {
    const { head } = mapCasesToTable(
      [],
      new URL("http://localhost:3000/cases"),
    );

    expect(head[2].html).toContain('href="/cases?workflowCode=asc"');
    expect(head[3].html).toContain('href="/cases?caseRef=asc"');
    expect(head[6].html).toContain('href="/cases?createdAt=asc"');
  });

  it("drops the cursor and search from sort links", () => {
    const { head } = mapCasesToTable(
      [],
      new URL(
        "http://localhost:3000/cases?view=my-cases&search=CASE&cursor=c1&direction=forward",
      ),
    );

    expect(head[3].html).toContain('href="/cases?view=my-cases&caseRef=asc"');
  });

  it("links to ?workflowCode=asc when no sort is active", () => {
    const result = createCaseListViewModel({
      page: createMockPage([]),
      request: mockRequest,
    });
    const caseTypeHeader = result.data.table.head[2];

    expect(caseTypeHeader.html).toContain('href="/cases?workflowCode=asc"');
    expect(caseTypeHeader.attributes["aria-sort"]).toBe("none");
  });

  it("shows ascending state and links to ?workflowCode=desc when ?workflowCode=asc is in URL", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?workflowCode=asc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });
    const caseTypeHeader = result.data.table.head[2];

    expect(caseTypeHeader.html).toContain('href="/cases?workflowCode=desc"');
    expect(caseTypeHeader.attributes["aria-sort"]).toBe("ascending");
  });

  it("shows descending state and links to ?workflowCode=asc when ?workflowCode=desc is in URL", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?workflowCode=desc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });
    const caseTypeHeader = result.data.table.head[2];

    expect(caseTypeHeader.html).toContain('href="/cases?workflowCode=asc"');
    expect(caseTypeHeader.attributes["aria-sort"]).toBe("descending");
  });

  it("links to ?caseRef=asc when no sort is active", () => {
    const result = createCaseListViewModel({
      page: createMockPage([]),
      request: mockRequest,
    });
    const idHeader = result.data.table.head[3];

    expect(idHeader.html).toContain('href="/cases?caseRef=asc"');
    expect(idHeader.attributes["aria-sort"]).toBe("none");
  });

  it("shows ascending state and links to ?caseRef=desc when ?caseRef=asc is in URL", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?caseRef=asc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });
    const idHeader = result.data.table.head[3];

    expect(idHeader.html).toContain('href="/cases?caseRef=desc"');
    expect(idHeader.attributes["aria-sort"]).toBe("ascending");
  });

  it("shows descending state and links to ?caseRef=asc when ?caseRef=desc is in URL", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?caseRef=desc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });
    const idHeader = result.data.table.head[3];

    expect(idHeader.html).toContain('href="/cases?caseRef=asc"');
    expect(idHeader.attributes["aria-sort"]).toBe("descending");
  });

  it("shows ascending state for Submitted header when ?createdAt=asc is in URL", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?createdAt=asc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });
    const submittedHeader = result.data.table.head[6];

    expect(submittedHeader.html).toContain('href="/cases?createdAt=desc"');
    expect(submittedHeader.attributes["aria-sort"]).toBe("ascending");
  });
});

describe("pagination", () => {
  const createMockPageWithPagination = (paginationData) => ({
    data: {
      cases: [],
      pagination: {
        totalCount: 0,
        ...paginationData,
      },
    },
    header: { navItems: [] },
  });

  it("has no previous or next links when neither hasPreviousPage nor hasNextPage", () => {
    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: false,
        hasNextPage: false,
      }),
      request: mockRequest,
    });

    expect(result.data.pagination.previous).toBeUndefined();
    expect(result.data.pagination.next).toBeUndefined();
  });

  it("has previous link when hasPreviousPage is true", () => {
    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: true,
        hasNextPage: false,
        startCursor: "cursor-abc",
      }),
      request: mockRequest,
    });

    expect(result.data.pagination.previous.href).toBe(
      "/cases?cursor=cursor-abc&direction=backward",
    );
    expect(result.data.pagination.next).toBeUndefined();
  });

  it("has next link when hasNextPage is true", () => {
    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: false,
        hasNextPage: true,
        endCursor: "cursor-xyz",
      }),
      request: mockRequest,
    });

    expect(result.data.pagination.next.href).toBe(
      "/cases?cursor=cursor-xyz&direction=forward",
    );
    expect(result.data.pagination.previous).toBeUndefined();
  });

  it("has both previous and next links when both flags are true", () => {
    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: true,
        hasNextPage: true,
        startCursor: "cursor-prev",
        endCursor: "cursor-next",
      }),
      request: mockRequest,
    });

    expect(result.data.pagination.previous.href).toBe(
      "/cases?cursor=cursor-prev&direction=backward",
    );
    expect(result.data.pagination.next.href).toBe(
      "/cases?cursor=cursor-next&direction=forward",
    );
  });

  it("preserves existing search params in pagination links", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?caseRef=asc"),
      query: {},
    };

    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: true,
        hasNextPage: true,
        startCursor: "cursor-prev",
        endCursor: "cursor-next",
      }),
      request,
    });

    expect(result.data.pagination.previous.href).toBe(
      "/cases?caseRef=asc&cursor=cursor-prev&direction=backward",
    );
    expect(result.data.pagination.next.href).toBe(
      "/cases?caseRef=asc&cursor=cursor-next&direction=forward",
    );
  });

  it("keeps the view and replaces the cursor when paging My cases", () => {
    const request = {
      path: "/cases",
      url: new URL(
        "http://localhost:3000/cases?view=my-cases&search=CASE&cursor=old&direction=forward",
      ),
      query: {
        view: "my-cases",
        search: "CASE",
        cursor: "old",
        direction: "forward",
      },
    };

    const result = createCaseListViewModel({
      page: createMockPageWithPagination({
        hasPreviousPage: true,
        hasNextPage: true,
        startCursor: "my-start",
        endCursor: "my-end",
      }),
      view: "my-cases",
      request,
    });

    expect(result.data.pagination.previous.href).toBe(
      "/cases?view=my-cases&search=CASE&cursor=my-start&direction=backward",
    );
    expect(result.data.pagination.next.href).toBe(
      "/cases?view=my-cases&search=CASE&cursor=my-end&direction=forward",
    );
  });
});

describe("search functionality", () => {
  it("includes searchValue in data when search query param is provided", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?search=12345"),
      query: { search: "12345" },
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });

    expect(result.data.searchValue).toBe("12345");
  });

  it("sets searchValue to empty string when no search query param", () => {
    const result = createCaseListViewModel({
      page: createMockPage([]),
      request: mockRequest,
    });

    expect(result.data.searchValue).toBe("");
  });

  it("sets searchValue to empty string when search query param is empty", () => {
    const request = {
      path: "/cases",
      url: new URL("http://localhost:3000/cases?search="),
      query: { search: "" },
    };

    const result = createCaseListViewModel({
      page: createMockPage([]),
      request,
    });

    expect(result.data.searchValue).toBe("");
  });
});

describe("view links", () => {
  const requestFor = (path, query = "") => {
    const url = new URL(`http://localhost:3000${path}${query}`);

    return { path, url, query: Object.fromEntries(url.searchParams) };
  };

  const linksFor = ({ view, request, totalCount = 3 }) =>
    createCaseListViewModel({
      page: {
        data: { cases: [], pagination: { totalCount } },
        header: { navItems: [] },
      },
      view,
      request,
    }).data.viewLinks;

  it("marks All cases active with its count when there is no view", () => {
    expect(linksFor({ request: requestFor("/cases") })).toEqual([
      { text: "All cases (3)", href: "/cases", active: true },
      { text: "My cases", href: "/cases?view=my-cases", active: false },
    ]);
  });

  it("marks My cases active with its count on the my-cases view", () => {
    expect(
      linksFor({
        view: "my-cases",
        request: requestFor("/cases", "?view=my-cases"),
      }),
    ).toEqual([
      { text: "All cases", href: "/cases", active: false },
      { text: "My cases (3)", href: "/cases?view=my-cases", active: true },
    ]);
  });

  it("keeps the search and drops the cursor and sort", () => {
    const links = linksFor({
      view: "my-cases",
      request: requestFor(
        "/cases",
        "?view=my-cases&search=CASE+1&cursor=c1&direction=forward&caseRef=asc&workflowCode=desc&createdAt=asc",
      ),
    });

    expect(links.map(({ href }) => href)).toEqual([
      "/cases?search=CASE+1",
      "/cases?view=my-cases&search=CASE+1",
    ]);
  });

  it("links within the current path", () => {
    const links = linksFor({
      request: requestFor("/case-types/woodland/cases"),
    });

    expect(links.map(({ href }) => href)).toEqual([
      "/case-types/woodland/cases",
      "/case-types/woodland/cases?view=my-cases",
    ]);
  });
});

describe("my cases view", () => {
  it("passes the view through for the search form", () => {
    const result = createCaseListViewModel({
      page: createMockPage([]),
      view: "my-cases",
      request: {
        path: "/cases",
        url: new URL("http://localhost:3000/cases?view=my-cases"),
        query: { view: "my-cases" },
      },
    });

    expect(result.data.view).toBe("my-cases");
  });

  it("finds the assigned case in the my cases rows for the banner", () => {
    const result = createCaseListViewModel({
      page: createMockPage([
        {
          _id: "my-case-1",
          caseRef: "MY-CASE-001",
          currentStatus: "NEW",
          assignedUser: { id: "60c72b2f9b1e8d001c8e4f5a", name: "Casey Test" },
        },
      ]),
      view: "my-cases",
      request: mockRequest,
      assignedCaseId: "my-case-1",
    });

    expect(result.data.assignedUserSuccessMessage).toEqual({
      heading: "Case assigned successfully",
      ref: "MY-CASE-001",
      link: "/cases/my-case-1",
      assignedUserName: "Casey Test",
    });
  });
});

describe("empty state", () => {
  const aCase = {
    _id: "case-1",
    caseRef: "CASE-001",
    workflowCode: "woodland",
    schemeName: "Woodland",
    createdAt: "2026-11-01T00:00:00.000Z",
    currentStatus: "NEW",
    currentStatusTheme: "INFO",
    hasLinkedCases: false,
    assignedUser: { id: "60c72b2f9b1e8d001c8e4f5a", name: "Casey Test" },
  };

  const pageWith = (cases, totalCount = cases.length) => ({
    data: { cases, pagination: { totalCount } },
    header: { navItems: [] },
  });

  const requestFor = (query = "") => {
    const url = new URL(`http://localhost:3000/cases${query}`);

    return {
      path: "/cases",
      url,
      query: Object.fromEntries(url.searchParams),
    };
  };

  const emptyStateOf = ({ page, view, request = requestFor(), ...rest }) =>
    createCaseListViewModel({ page, view, request, ...rest }).data.emptyState;

  it("is not set when the view has cases", () => {
    expect(emptyStateOf({ page: pageWith([aCase]) })).toBeUndefined();
    expect(
      emptyStateOf({ page: pageWith([aCase]), view: "my-cases" }),
    ).toBeUndefined();
  });

  it("tells the user there are no assigned cases when My cases is empty", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 0),
        view: "my-cases",
        request: requestFor("?view=my-cases"),
      }),
    ).toEqual({ message: "There are no cases assigned to you" });
  });

  it("tells the user there are no cases when All cases is empty", () => {
    expect(emptyStateOf({ page: pageWith([], 0) })).toEqual({
      message: "There are no cases",
    });
  });

  it("uses the given message when All cases is empty", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 0),
        noCasesMessage: "There are no cases for this case type",
      }),
    ).toEqual({ message: "There are no cases for this case type" });
  });

  it("links My cases back to its first page when its cursor is out of date", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 4),
        view: "my-cases",
        request: requestFor("?view=my-cases&cursor=my-1&direction=backward"),
      }),
    ).toEqual({
      message: "There are no cases on this page",
      firstPageHref: "/cases?view=my-cases",
    });
  });

  it("links All cases back to its first page when its cursor is out of date", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 4),
        request: requestFor("?cursor=all-1&direction=backward"),
      }),
    ).toEqual({
      message: "There are no cases on this page",
      firstPageHref: "/cases",
    });
  });

  it("keeps the view, search and sort in the first page link", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 4),
        view: "my-cases",
        request: requestFor(
          "?view=my-cases&search=CASE&caseRef=asc&cursor=my-1&direction=backward",
        ),
      }).firstPageHref,
    ).toBe("/cases?view=my-cases&search=CASE&caseRef=asc");
  });

  it("tells the user nothing matches when a search has no results", () => {
    const noMatches = {
      message: "There are no cases matching your search criteria",
    };

    expect(
      emptyStateOf({
        page: pageWith([], 0),
        request: requestFor("?search=NOPE"),
      }),
    ).toEqual(noMatches);
    expect(
      emptyStateOf({
        page: pageWith([], 0),
        view: "my-cases",
        request: requestFor("?view=my-cases&search=NOPE"),
      }),
    ).toEqual(noMatches);
  });

  it("treats a search with matches but an out-of-date cursor as an empty page", () => {
    expect(
      emptyStateOf({
        page: pageWith([], 3),
        request: requestFor("?search=CASE&cursor=all-1&direction=backward"),
      }),
    ).toEqual({
      message: "There are no cases on this page",
      firstPageHref: "/cases?search=CASE",
    });
  });
});
