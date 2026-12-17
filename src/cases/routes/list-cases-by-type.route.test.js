import Boom from "@hapi/boom";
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
import { findCasesByTypeUseCase } from "../use-cases/find-cases-by-type.use-case.js";
import { findMyCasesByTypeUseCase } from "../use-cases/find-my-cases-by-type.use-case.js";
import { listCasesByTypeRoute } from "./list-cases-by-type.route.js";

vi.mock("../use-cases/find-cases-by-type.use-case.js");
vi.mock("../use-cases/find-my-cases-by-type.use-case.js");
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

describe("listCasesByTypeRoute", () => {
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
    server.route(listCasesByTypeRoute);
    await server.register([nunjucks]);

    await server.initialize();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("returns a list of cases filtered by type", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    const view = $("#main-content").html();

    expect(view).toMatchSnapshot();
    expect(findCasesByTypeUseCase).toHaveBeenCalledOnce();
    expect(findCasesByTypeUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      "woodland",
      {},
    );
    expect(findMyCasesByTypeUseCase).not.toHaveBeenCalled();
  });

  it("renders page heading with case type", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

    const { result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    const $ = load(result);
    expect($("title").text()).toContain("Cases \u2013 woodland");
  });

  it("renders empty state message when no cases exist for the type", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage([]));

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);

    const $ = load(result);
    expect($("p").text()).toContain("There are no cases for this case type");
  });

  it("redirects when search query is empty", async () => {
    flashAssignedCaseId = undefined;

    const { statusCode, headers } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases?search=",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(302);
    expect(headers.location).toBe("/case-types/woodland/cases");
    expect(findCasesByTypeUseCase).not.toHaveBeenCalled();
  });

  it("passes search query parameter to repository", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases?search=12345",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);
    expect(findCasesByTypeUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      "woodland",
      { search: "12345" },
    );
  });

  it("sets search form action to the case-type-scoped path", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

    const { result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    const $ = load(result);
    expect($("form").attr("action")).toBe("/case-types/woodland/cases");
  });

  it("logs assignment when assignedCaseId flash is set", async () => {
    flashAssignedCaseId = "case-123";
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(200);
    flashAssignedCaseId = undefined;
  });

  it("returns 404 when the backend reports case type not found", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockRejectedValue(Boom.notFound("Not Found"));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/case-types/DOES-NOT-EXIST/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(404);
  });

  it("returns 403 when the user lacks roles for the case type", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockRejectedValue(Boom.forbidden("Forbidden"));

    const { statusCode } = await server.inject({
      method: "GET",
      url: "/case-types/WF-RESTRICTED/cases",
      auth: {
        credentials: { token: "mock-token" },
        strategy: "session",
      },
    });

    expect(statusCode).toEqual(403);
  });

  describe("views", () => {
    const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };

    const get = (url) =>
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

    it.each([
      "/case-types/woodland/cases",
      "/case-types/woodland/cases?cursor=c1&direction=forward",
    ])("loads only All cases for the type for %s", async (url) => {
      findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const { statusCode, result } = await get(url);
      const $ = load(result);

      expect(statusCode).toEqual(200);
      expect(findCasesByTypeUseCase).toHaveBeenCalledOnce();
      expect(findMyCasesByTypeUseCase).not.toHaveBeenCalled();
      expect($("table")).toHaveLength(1);
    });

    it.each([
      "/case-types/woodland/cases?view=my-cases",
      "/case-types/woodland/cases?view=my-cases&cursor=c1&direction=backward",
    ])("loads only My cases for the type for %s", async (url) => {
      findMyCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const { statusCode, result } = await get(url);
      const $ = load(result);

      expect(statusCode).toEqual(200);
      expect(findMyCasesByTypeUseCase).toHaveBeenCalledOnce();
      expect(findMyCasesByTypeUseCase).toHaveBeenCalledWith(
        { token: "mock-token", user },
        "woodland",
        expect.objectContaining({ view: "my-cases" }),
      );
      expect(findCasesByTypeUseCase).not.toHaveBeenCalled();
      expect($("table")).toHaveLength(1);
    });

    it.each([
      "/case-types/woodland/cases?view=unknown",
      "/case-types/woodland/cases?view=",
      "/case-types/woodland/cases?view=my-cases&view=my-cases",
      "/case-types/woodland/cases?view=unknown&search=",
    ])("returns 404 without loading cases for %s", async (url) => {
      const { statusCode } = await get(url);

      expect(statusCode).toEqual(404);
      expect(findCasesByTypeUseCase).not.toHaveBeenCalled();
      expect(findMyCasesByTypeUseCase).not.toHaveBeenCalled();
    });

    it("marks the current view and links within the case type", async () => {
      findMyCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load(
        (await get("/case-types/woodland/cases?view=my-cases&search=SBI001"))
          .result,
      );

      expect(viewLinksOf($)).toEqual([
        {
          text: "All cases",
          href: "/case-types/woodland/cases?search=SBI001",
          current: null,
        },
        {
          text: "My cases (1)",
          href: "/case-types/woodland/cases?view=my-cases&search=SBI001",
          current: "page",
        },
      ]);
      expect($(".govuk-tabs")).toHaveLength(0);
    });

    it("links to the type's pages after the case list views", async () => {
      const page = createMockPage(mockCases);
      page.data.pages = [
        { id: "application-checks", title: "Application checks" },
      ];
      findCasesByTypeUseCase.mockResolvedValue(page);

      const $ = load((await get("/case-types/woodland/cases")).result);

      expect(viewLinksOf($)).toEqual([
        {
          text: "All cases (1)",
          href: "/case-types/woodland/cases",
          current: "page",
        },
        {
          text: "My cases",
          href: "/case-types/woodland/cases?view=my-cases",
          current: null,
        },
        {
          text: "Application checks",
          href: "/case-types/woodland/application-checks",
          current: null,
        },
      ]);
    });

    it("shows only the case list views when the type has no pages", async () => {
      findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load((await get("/case-types/woodland/cases")).result);

      expect(viewLinksOf($).map(({ text }) => text)).toEqual([
        "All cases (1)",
        "My cases",
      ]);
    });

    it("keeps the view in the search form and on sort and paging links", async () => {
      findMyCasesByTypeUseCase.mockResolvedValue(
        createMockPage(mockCases, { hasNextPage: true, endCursor: "next" }),
      );

      const $ = load(
        (await get("/case-types/woodland/cases?view=my-cases")).result,
      );

      expect(
        $("form[action='/case-types/woodland/cases'] input[name=view]").val(),
      ).toBe("my-cases");
      expect($("thead a[href*='caseRef']").attr("href")).toBe(
        "/case-types/woodland/cases?view=my-cases&caseRef=asc",
      );
      expect($(".govuk-pagination__next a").attr("href")).toBe(
        "/case-types/woodland/cases?view=my-cases&cursor=next&direction=forward",
      );
    });

    it("redirects an empty search back to My cases for the type", async () => {
      const { statusCode, headers } = await get(
        "/case-types/woodland/cases?view=my-cases&search=",
      );

      expect(statusCode).toEqual(302);
      expect(headers.location).toBe("/case-types/woodland/cases?view=my-cases");
      expect(findMyCasesByTypeUseCase).not.toHaveBeenCalled();
    });

    it("keeps the view links when the type has no cases", async () => {
      findCasesByTypeUseCase.mockResolvedValue(createMockPage([]));

      const $ = load((await get("/case-types/woodland/cases")).result);

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases for this case type",
      );
      expect($(".moj-sub-navigation__link")).toHaveLength(2);
    });

    it("tells the user when no cases of the type are assigned to them", async () => {
      findMyCasesByTypeUseCase.mockResolvedValue(createMockPage([]));

      const $ = load(
        (await get("/case-types/woodland/cases?view=my-cases")).result,
      );

      expect($(".app-case-list-page").text()).toContain(
        "There are no cases assigned to you",
      );
      expect($("table")).toHaveLength(0);
    });

    it("shows the assignment banner on My cases for the type", async () => {
      flashAssignedCaseId = mockCases[0]._id;
      findMyCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load(
        (await get("/case-types/woodland/cases?view=my-cases")).result,
      );

      expect($(".govuk-notification-banner--success").text()).toContain(
        "has been assigned to",
      );
    });

    it("renders the Type cell as plain text on the filtered case type page", async () => {
      findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));

      const $ = load((await get("/case-types/woodland/cases")).result);
      const typeCell = $("tbody tr:first-child td:nth-child(3)");

      expect(typeCell.find("a")).toHaveLength(0);
      expect(typeCell.text().trim()).toBe("Woodland Management Plan");
    });

    it.each([
      [404, Boom.notFound("Not Found")],
      [403, Boom.forbidden("Forbidden")],
    ])(
      "returns %s when the backend rejects My cases for the type",
      async (expected, error) => {
        findMyCasesByTypeUseCase.mockRejectedValue(error);

        const { statusCode } = await get(
          "/case-types/woodland/cases?view=my-cases",
        );

        expect(statusCode).toEqual(expected);
      },
    );
  });
});

const mockCases = [
  {
    _id: "68495db5afe2d27b09b2ee47",
    caseRef: "banana-123",
    workflowCode: "woodland",
    schemeName: "Woodland Management Plan",
    createdAt: "2025-06-11T10:43:01.603Z",
    currentStatus: "NEW",
    currentStatusTheme: "INFO",
    payload: {
      clientRef: "banana-123",
      code: "woodland",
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
        actionApplications: [],
      },
    },
    assignedUser: {
      id: "user-id-1",
      name: "Example Caseworker",
    },
  },
];
