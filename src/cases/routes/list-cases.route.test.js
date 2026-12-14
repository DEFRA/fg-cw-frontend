import hapi from "@hapi/hapi";
import { load } from "cheerio";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { nunjucks } from "../../common/nunjucks/nunjucks.js";
import { findAllCasesUseCase } from "../use-cases/find-all-cases.use-case.js";
import { findMyCasesUseCase } from "../use-cases/find-my-cases.use-case.js";
import { listCasesRoute } from "./list-cases.route.js";

vi.mock("../use-cases/find-all-cases.use-case.js");
vi.mock("../use-cases/find-my-cases.use-case.js");
vi.mock("../../common/view-models/header.view-model.js");

const createMockPage = (cases, pagination = {}) => ({
  data: {
    cases,
    pagination: {
      totalCount: cases.length,
      ...pagination,
    },
  },
  header: { navItems: [] },
});

describe("listCasesRoute", () => {
  let server;
  let flashAssignedCaseId;

  beforeAll(async () => {
    server = hapi.server();
    server.ext("onPreHandler", (request, h) => {
      request.yar = {
        flash: (key) => {
          if (key === "assignedCaseId") {
            return flashAssignedCaseId ? [flashAssignedCaseId] : [];
          }

          return [];
        },
      };
      return h.continue;
    });
    server.route(listCasesRoute);
    await server.register([nunjucks]);

    await server.initialize();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("returns a list of cases", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    const view = $("#main-content").html();

    expect(view).toMatchSnapshot();
    expect(findAllCasesUseCase).toHaveBeenCalledOnce();
    expect(findAllCasesUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      {},
    );
    expect(findMyCasesUseCase).not.toHaveBeenCalled();
  });

  it("extracts assignedCaseId from flash and renders notification banner", async () => {
    flashAssignedCaseId = mockCases[0]._id;
    findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    const view = $(".govuk-notification-banner--success").html();

    expect(view).toMatchSnapshot();
    expect(findAllCasesUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      {},
    );
  });

  it("renders pagination when next page is available", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(
      createMockPage(mockCases, {
        hasNextPage: true,
        endCursor: "cursor-next",
      }),
    );

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);
    expect(result).toContain("govuk-pagination");
    expect(result).toContain("cursor=cursor-next&amp;direction=forward");
  });

  it("redirects to /cases when search query is empty", async () => {
    flashAssignedCaseId = undefined;

    const { statusCode, headers } = await server.inject({
      method: "GET",
      url: "/cases?search=",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(302);
    expect(headers.location).toBe("/cases");
    expect(findAllCasesUseCase).not.toHaveBeenCalled();
    expect(findMyCasesUseCase).not.toHaveBeenCalled();
  });

  it("finds my cases with the session user and the request query", async () => {
    flashAssignedCaseId = undefined;
    findMyCasesUseCase.mockResolvedValue(createMockPage(mockCases));
    const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/cases?view=my-cases&search=12345&cursor=my-cursor&direction=forward",
      auth: {
        credentials: { token: "mock-token", user },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);
    expect(findMyCasesUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user },
      {
        view: "my-cases",
        search: "12345",
        cursor: "my-cursor",
        direction: "forward",
      },
    );
  });

  it("returns an error page when finding my cases fails", async () => {
    flashAssignedCaseId = undefined;
    findMyCasesUseCase.mockRejectedValue(new Error("backend unavailable"));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/cases?view=my-cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(500);
  });

  it("passes search query parameter to use case", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/cases?search=12345",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);
    expect(findAllCasesUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      { search: "12345" },
    );
  });

  it("renders search component with heading and input", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    expect($("h2").text()).toContain("Search for cases");
    expect($("input#search").length).toBe(1);
    expect($("button").text()).toContain("Search");
  });

  it("preserves search value in input field", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases?search=SBI123",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    expect($("input#search").val()).toBe("SBI123");
  });

  it("renders empty state message when no cases match search", async () => {
    flashAssignedCaseId = undefined;
    findAllCasesUseCase.mockResolvedValue(createMockPage([]));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/cases?search=nonexistent",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    expect($("p").text()).toContain(
      "There are no cases matching your search criteria",
    );
  });

  describe("views", () => {
    const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };

    const get = (url = "/cases") =>
      server.inject({
        method: "GET",
        url,
        auth: {
          credentials: { token: "mock-token", user },
          strategy: "session",
        },
      });

    const viewLinksOf = ($) =>
      $(".moj-sub-navigation__link")
        .map((_, el) => ({
          text: $(el).text().trim(),
          href: $(el).attr("href"),
          current: $(el).attr("aria-current") ?? null,
        }))
        .get();

    beforeEach(() => {
      flashAssignedCaseId = undefined;
    });

    it.each(["/cases", "/cases?cursor=c1&direction=forward"])(
      "loads only All cases for %s",
      async (url) => {
        findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

        const { statusCode, result } = await get(url);
        const $ = load(result);

        expect(statusCode).toEqual(200);
        expect(findAllCasesUseCase).toHaveBeenCalledOnce();
        expect(findMyCasesUseCase).not.toHaveBeenCalled();
        expect($("table")).toHaveLength(1);
        expect($("tbody tr")).toHaveLength(mockCases.length);
      },
    );

    it.each([
      "/cases?view=my-cases",
      "/cases?view=my-cases&cursor=c1&direction=backward",
    ])("loads only My cases for %s", async (url) => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const { statusCode, result } = await get(url);
      const $ = load(result);

      expect(statusCode).toEqual(200);
      expect(findMyCasesUseCase).toHaveBeenCalledOnce();
      expect(findMyCasesUseCase).toHaveBeenCalledWith(
        { token: "mock-token", user },
        expect.objectContaining({ view: "my-cases" }),
      );
      expect(findAllCasesUseCase).not.toHaveBeenCalled();
      expect($("table")).toHaveLength(1);
      expect($("tbody tr")).toHaveLength(1);
    });

    it.each([
      "/cases?view=unknown",
      "/cases?view=",
      "/cases?view=all-cases",
      "/cases?view=my-cases&view=my-cases",
      "/cases?view=unknown&search=",
    ])("returns 404 without loading cases for %s", async (url) => {
      const { statusCode } = await get(url);

      expect(statusCode).toEqual(404);
      expect(findAllCasesUseCase).not.toHaveBeenCalled();
      expect(findMyCasesUseCase).not.toHaveBeenCalled();
    });

    it("marks All cases as the current view with its count", async () => {
      findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load((await get()).result);

      expect(viewLinksOf($)).toEqual([
        { text: "All cases (2)", href: "/cases", current: "page" },
        { text: "My cases", href: "/cases?view=my-cases", current: null },
      ]);
      expect($(".govuk-tabs")).toHaveLength(0);
    });

    it("marks My cases as the current view with its count", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const $ = load((await get("/cases?view=my-cases")).result);

      expect(viewLinksOf($)).toEqual([
        { text: "All cases", href: "/cases", current: null },
        {
          text: "My cases (1)",
          href: "/cases?view=my-cases",
          current: "page",
        },
      ]);
    });

    it("keeps the search and drops the cursor and sort in the view links", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const $ = load(
        (
          await get(
            "/cases?view=my-cases&search=SBI001&caseRef=asc&cursor=c1&direction=forward",
          )
        ).result,
      );

      expect(viewLinksOf($).map(({ href }) => href)).toEqual([
        "/cases?search=SBI001",
        "/cases?view=my-cases&search=SBI001",
      ]);
    });

    it("keeps the search form on My cases", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([]));

      const $ = load((await get("/cases?view=my-cases&search=SBI001")).result);

      expect($("form[action='/cases'] input[name=view]").val()).toBe(
        "my-cases",
      );
      expect($("input#search").val()).toBe("SBI001");
    });

    it("has no view in the search form on All cases", async () => {
      findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load((await get()).result);

      expect($("input[name=view]")).toHaveLength(0);
    });

    it("redirects an empty search back to My cases", async () => {
      const { statusCode, headers } = await get("/cases?view=my-cases&search=");

      expect(statusCode).toEqual(302);
      expect(headers.location).toBe("/cases?view=my-cases");
      expect(findMyCasesUseCase).not.toHaveBeenCalled();
    });

    it("keeps the view on sort links", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const $ = load((await get("/cases?view=my-cases")).result);

      expect($("thead a[href*='caseRef']").attr("href")).toBe(
        "/cases?view=my-cases&caseRef=asc",
      );
    });

    it("pages My cases with a single cursor and stays on the view", async () => {
      findMyCasesUseCase.mockResolvedValue(
        createMockPage([mockCases[0]], {
          hasNextPage: true,
          endCursor: "my-next",
        }),
      );

      const $ = load((await get("/cases?view=my-cases")).result);

      expect($(".govuk-pagination__next a").attr("href")).toBe(
        "/cases?view=my-cases&cursor=my-next&direction=forward",
      );
    });

    it("tells the user when no cases are assigned to them", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([]));

      const $ = load((await get("/cases?view=my-cases")).result);

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases assigned to you",
      );
      expect($("table")).toHaveLength(0);
      expect($(".moj-sub-navigation__link")).toHaveLength(2);
    });

    it("shows the search message on My cases when nothing matches", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([]));

      const $ = load((await get("/cases?view=my-cases&search=NOPE")).result);

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases matching your search criteria",
      );
      expect($(".app-case-list-page").text()).not.toContain(
        "There are no cases assigned to you",
      );
    });

    it("links My cases back to its first page when its cursor is out of date", async () => {
      findMyCasesUseCase.mockResolvedValue(
        createMockPage([], { totalCount: 4 }),
      );

      const $ = load(
        (await get("/cases?view=my-cases&cursor=old&direction=backward"))
          .result,
      );

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases on this page",
      );
      expect($(".app-case-list-page a.govuk-link").attr("href")).toBe(
        "/cases?view=my-cases",
      );
    });

    it("links All cases back to its first page when its cursor is out of date", async () => {
      findAllCasesUseCase.mockResolvedValue(
        createMockPage([], { totalCount: 4 }),
      );

      const $ = load(
        (await get("/cases?cursor=old&direction=backward")).result,
      );

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases on this page",
      );
      expect($(".app-case-list-page a.govuk-link").attr("href")).toBe("/cases");
      expect($("table")).toHaveLength(0);
    });

    it("shows the assignment banner on My cases", async () => {
      flashAssignedCaseId = mockCases[0]._id;
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const $ = load((await get("/cases?view=my-cases")).result);

      expect($(".govuk-notification-banner--success").text()).toContain(
        "has been assigned to",
      );
    });

    it("renders the Type cell as a govuk-link to the case type page on All cases", async () => {
      findAllCasesUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load((await get()).result);
      const typeLinks = $("tbody tr td:nth-child(3) a");

      expect(typeLinks).toHaveLength(mockCases.length);
      typeLinks.each((_, el) => {
        const typeLink = $(el);

        expect(typeLink.attr("href")).toBe(
          "/case-types/frps-private-beta/cases",
        );
        expect(typeLink.clone().children().remove().end().text().trim()).toBe(
          "frps-private-beta",
        );
        expect(typeLink.hasClass("govuk-link")).toBe(true);
        expect(typeLink.hasClass("govuk-!-font-weight-bold")).toBe(false);
        expect(typeLink.attr("target")).toBeUndefined();
        expect(typeLink.find(".govuk-visually-hidden").text()).toContain(
          "view all cases of this type",
        );
      });
    });

    it("renders the Type cell as a govuk-link on My cases", async () => {
      findMyCasesUseCase.mockResolvedValue(createMockPage([mockCases[0]]));

      const $ = load((await get("/cases?view=my-cases")).result);
      const typeLink = $("tbody tr:first-child td:nth-child(3) a");

      expect(typeLink).toHaveLength(1);
      expect(typeLink.attr("href")).toBe("/case-types/frps-private-beta/cases");
      expect(typeLink.clone().children().remove().end().text().trim()).toBe(
        "frps-private-beta",
      );
      expect(typeLink.hasClass("govuk-link")).toBe(true);
      expect(typeLink.hasClass("govuk-!-font-weight-bold")).toBe(false);
      expect(typeLink.attr("target")).toBeUndefined();
      expect(typeLink.find(".govuk-visually-hidden").text()).toContain(
        "view all cases of this type",
      );
    });

    it("uses schemeName for visible Type link text and workflowCode for href", async () => {
      findAllCasesUseCase.mockResolvedValue(
        createMockPage([
          {
            ...mockCases[0],
            workflowCode: "woodland",
            schemeName: "Woodland Management Plan",
          },
        ]),
      );

      const $ = load((await get()).result);
      const typeLink = $("tbody tr:first-child td:nth-child(3) a");

      expect(typeLink).toHaveLength(1);
      expect(typeLink.attr("href")).toBe("/case-types/woodland/cases");
      expect(typeLink.clone().children().remove().end().text().trim()).toBe(
        "Woodland Management Plan",
      );
    });

    it("renders the Type cell as plain text when workflowCode is missing", async () => {
      findAllCasesUseCase.mockResolvedValue(
        createMockPage([
          {
            ...mockCases[0],
            workflowCode: undefined,
            schemeName: "Woodland Management Plan",
          },
        ]),
      );

      const $ = load((await get()).result);
      const typeCell = $("tbody tr:first-child td:nth-child(3)");

      expect(typeCell.find("a")).toHaveLength(0);
      expect(typeCell.text().trim()).toBe("Woodland Management Plan");
    });
  });
});

const mockCases = [
  {
    _id: "68495db5afe2d27b09b2ee47",
    caseRef: "banana-123",
    workflowCode: "frps-private-beta",
    schemeName: "frps-private-beta",
    createdAt: "2025-06-11T10:43:01.603Z",
    currentPhase: "phase-1",
    currentStage: "contract",
    currentStatus: "NEW",
    currentStatusTheme: "INFO",
    payload: {
      clientRef: "banana-123",
      code: "frps-private-beta",
      submittedAt: "2023-10-01T12:00:00.000Z",
      identifiers: {
        sbi: "SBI001",
        frn: "FIRM0001",
        crn: "CUST0001",
        defraId: "DEFRA0001",
      },
      answers: {
        agreementName: "Test application name 1",
        scheme: "SFI",
        year: 2025,
        hasCheckedLandIsUpToDate: true,
        actionApplications: [
          {
            parcelId: "0118",
            sheetId: "AA0109",
            code: "CSAM1",
            appliedFor: {
              unit: "ha",
              quantity: 20.23,
            },
          },
        ],
      },
    },
    phases: [
      {
        stages: [
          {
            code: "application-receipt",
            taskGroups: [
              {
                code: "application-receipt-tasks",
                tasks: [
                  {
                    code: "simple-review",
                    isComplete: false,
                  },
                ],
              },
            ],
          },
          {
            code: "contract",
            taskGroups: [],
          },
        ],
      },
    ],
    assignedUser: {
      id: "user-id-1",
      name: "Example Caseworker",
    },
  },
  {
    _id: "68495db5afe2d27b09b2ee99",
    caseRef: "case-ref-2",
    workflowCode: "frps-private-beta",
    schemeName: "frps-private-beta",
    createdAt: "2025-06-11T10:43:01.603Z",
    currentPhase: "phase-1",
    currentStage: "contract",
    currentStatus: "OLD",
    currentStatusTheme: "NEUTRAL",
    payload: {
      clientRef: "banana-123",
      code: "frps-private-beta",
      submittedAt: "2023-10-01T12:00:00.000Z",
      identifiers: {
        sbi: "SBI001",
        frn: "FIRM0001",
        crn: "CUST0001",
        defraId: "DEFRA0001",
      },
      answers: {
        agreementName: "Test application name 1",
        scheme: "SFI",
        year: 2025,
        hasCheckedLandIsUpToDate: true,
        actionApplications: [
          {
            parcelId: "0118",
            sheetId: "AA0109",
            code: "CSAM1",
            appliedFor: {
              unit: "ha",
              quantity: 20.23,
            },
          },
        ],
      },
    },
    phases: [
      {
        stages: [
          {
            code: "application-receipt",
            taskGroups: [
              {
                code: "application-receipt-tasks",
                tasks: [
                  {
                    code: "simple-review",
                    isComplete: false,
                  },
                ],
              },
            ],
          },
          {
            code: "contract",
            taskGroups: [],
          },
        ],
      },
    ],
  },
];
