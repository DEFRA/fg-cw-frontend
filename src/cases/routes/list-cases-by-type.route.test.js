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
import { findCaseTypeNavigationUseCase } from "../use-cases/configured-page.use-case.js";
import { findCasesByTypeUseCase } from "../use-cases/find-cases-by-type.use-case.js";
import { listCasesByTypeRoute } from "./list-cases-by-type.route.js";

vi.mock("../use-cases/find-cases-by-type.use-case.js");
vi.mock("../use-cases/configured-page.use-case.js");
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

  beforeEach(() => {
    findCaseTypeNavigationUseCase.mockResolvedValue({
      data: { label: "Case lists", items: [] },
    });
  });

  it("shows a configured page's tab beside the cases when the backend offers one", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));
    findCaseTypeNavigationUseCase.mockResolvedValue({
      data: {
        label: "Case lists",
        items: [
          {
            id: "cases",
            text: "Cases",
            href: "/case-types/woodland/cases",
            current: true,
          },
          {
            id: "clean-the-list",
            text: "Clean the list",
            href: "/case-types/woodland/pages/clean-the-list",
            badge: { text: "3", label: "Issues not completed:" },
            current: false,
          },
        ],
      },
    });

    const { result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: { credentials: { token: "mock-token" }, strategy: "session" },
    });

    const $ = load(result);
    const tabs = $("nav.app-case-list-tabs a");
    expect(tabs.map((_i, a) => $(a).attr("href")).get()).toEqual([
      "/case-types/woodland/cases",
      "/case-types/woodland/pages/clean-the-list",
    ]);
    expect($(tabs[0]).attr("aria-current")).toBe("page");
    expect(
      $("nav.app-case-list-tabs li")
        .map((_i, li) => $(li).attr("class"))
        .get(),
    ).toEqual([
      "govuk-tabs__list-item govuk-tabs__list-item--selected",
      "govuk-tabs__list-item",
    ]);
    expect($(tabs[1]).text().replace(/\s+/g, " ").trim()).toBe(
      "Clean the list Issues not completed: 3",
    );
  });

  it("still shows the cases when the tabs cannot be loaded", async () => {
    flashAssignedCaseId = undefined;
    findCasesByTypeUseCase.mockResolvedValue(createMockPage(mockCases));
    findCaseTypeNavigationUseCase.mockRejectedValue(Boom.badGateway());

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: "/case-types/woodland/cases",
      auth: { credentials: { token: "mock-token" }, strategy: "session" },
    });

    expect(statusCode).toBe(200);
    expect(load(result)("nav.app-case-list-tabs")).toHaveLength(0);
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
    expect(findCasesByTypeUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user: undefined },
      "woodland",
      {},
    );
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
