import Boom from "@hapi/boom";
import hapi from "@hapi/hapi";
import { load } from "cheerio";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { nunjucks } from "../../common/nunjucks/nunjucks.js";
import { errors } from "../../server/plugins/errors.js";
import { findDedupeGroupUseCase } from "../use-cases/find-dedupe-group.use-case.js";
import { findDedupeListUseCase } from "../use-cases/find-dedupe-list.use-case.js";
import { dedupeGroupRoute } from "./dedupe-group.route.js";
import { dedupeListRoute } from "./dedupe-list.route.js";

vi.mock("../use-cases/find-dedupe-group.use-case.js");
vi.mock("../use-cases/find-dedupe-list.use-case.js");

const row = ({ caseRef, id, easting, northing, grant, status, theme }) => [
  [{ component: "url", text: caseRef, href: `/cases/${id}` }],
  [
    { component: "text", text: `E:${easting}` },
    { component: "line-break" },
    { component: "text", text: `N:${northing}` },
  ],
  [{ component: "text", text: grant }],
  [{ component: "status", text: status, theme }],
];

// Fake grid references — no real coordinates in test fixtures.

const createMockPage = () => ({
  header: { navItems: [] },
  data: {
    caseType: "example-grant",
    page: { id: "application-checks", title: "Application checks" },
    header: [
      {
        component: "back-link",
        text: "Back to application checks",
        href: "/case-types/example-grant/application-checks",
      },
      { component: "heading", level: 1, text: "Check SBI 900000001" },
    ],
    assignedToLabel: "Assigned to",
    table: {
      head: ["Case ID", "Location", "Grant value", "Status"],
      rows: [
        row({
          caseRef: "CASE-1",
          id: "1",
          easting: 100200,
          northing: 300400,
          grant: "£68,900",
          status: "Application received",
          theme: "NEUTRAL",
        }),
        row({
          caseRef: "CASE-2",
          id: "2",
          easting: 100500,
          northing: 300600,
          grant: "£80,000",
          status: "In review",
          theme: "INFO",
        }),
      ],
    },
  },
});

describe("dedupeGroupRoute", () => {
  let server;
  const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };
  const groupUrl =
    "/case-types/example-grant/application-checks/groups/900000001";

  const get = (url) =>
    server.inject({
      method: "GET",
      url,
      auth: { credentials: { token: "mock-token", user }, strategy: "session" },
    });

  beforeAll(async () => {
    server = hapi.server();
    server.route([dedupeListRoute, dedupeGroupRoute]);
    await server.register([nunjucks, errors]);
    await server.initialize();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("renders the group with its header, Assigned to line and table", async () => {
    findDedupeGroupUseCase.mockResolvedValue(createMockPage());

    const { statusCode, result } = await get(groupUrl);

    expect(statusCode).toEqual(200);
    expect(findDedupeGroupUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user },
      "example-grant",
      "application-checks",
      "900000001",
    );

    const $ = load(result);
    expect($("#main-content").html()).toMatchSnapshot();
    expect($("title").text()).toContain(
      "Check SBI 900000001 \u2013 Application checks",
    );
    expect($("a.govuk-back-link").text().trim()).toBe(
      "Back to application checks",
    );
    expect($("a.govuk-back-link").attr("href")).toBe(
      "/case-types/example-grant/application-checks",
    );
    expect($("h1").text().trim()).toBe("Check SBI 900000001");
    expect(
      $(".app-dedupe-group-page > p").text().replace(/\s+/g, " ").trim(),
    ).toBe("Assigned to: Not assigned");
    expect(
      $("thead th")
        .map((_, el) => $(el).text().trim())
        .get(),
    ).toEqual(["Case ID", "Location", "Grant value", "Status"]);
    expect($("tbody tr")).toHaveLength(2);
    expect($("tbody tr:first-child a").attr("href")).toBe("/cases/1");
    expect($("tbody tr:first-child br")).toHaveLength(1);
    expect($("tbody tr:first-child .govuk-tag--grey").text().trim()).toBe(
      "Application received",
    );
    expect(
      $(".moj-sub-navigation__link[aria-current=page]").text().trim(),
    ).toBe("Application checks");
  });

  it("renders the back link before the main content and sub navigation", async () => {
    findDedupeGroupUseCase.mockResolvedValue(createMockPage());

    const { result } = await get(groupUrl);
    const $ = load(result);
    const html = $("body").html();
    const backLinkIndex = html.indexOf("govuk-back-link");
    const subNavIndex = html.indexOf("moj-sub-navigation");

    const backLink = $("a.govuk-back-link");

    expect($("#main-content a.govuk-back-link")).toHaveLength(0);
    expect(
      backLink.parent(".app-case-list-page").nextAll("#main-content"),
    ).toHaveLength(1);
    expect(subNavIndex).toBeGreaterThan(-1);
    expect(backLinkIndex).toBeLessThan(subNavIndex);
  });

  it("shows page not found for an unknown group", async () => {
    findDedupeGroupUseCase.mockRejectedValue(Boom.notFound("Not Found"));

    const { statusCode, result } = await get(
      "/case-types/example-grant/application-checks/groups/900000009",
    );

    expect(statusCode).toEqual(404);
    expect(load(result)("main").text()).toContain("Page not found");
  });

  it("shows the access page when the user lacks the roles", async () => {
    findDedupeGroupUseCase.mockRejectedValue(Boom.forbidden("Forbidden"));

    const { statusCode, result } = await get(groupUrl);

    expect(statusCode).toEqual(403);
    expect(load(result)("h1").text()).toContain(
      "You do not have access to this page",
    );
  });

  it("passes a compound group key decoded once by the route", async () => {
    findDedupeGroupUseCase.mockResolvedValue(createMockPage());

    // The backend builds the link with one extra encode, so the browser sends
    // 900000001_A%252F1 which Hapi decodes to 900000001_A%2F1.
    await get(
      "/case-types/example-grant/application-checks/groups/900000001_A%252F1",
    );

    expect(findDedupeGroupUseCase).toHaveBeenCalledWith(
      expect.anything(),
      "example-grant",
      "application-checks",
      "900000001_A%2F1",
    );
  });

  it("leaves the list at the page's own address", async () => {
    findDedupeListUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        page: { id: "application-checks", title: "Application checks" },
        content: {
          description: "Description",
          emptyMessage: "None",
          headings: { assignee: "Who" },
        },
        table: { head: [], rows: [] },
      },
    });

    const { statusCode } = await get(
      "/case-types/example-grant/application-checks",
    );

    expect(statusCode).toEqual(200);
    expect(findDedupeGroupUseCase).not.toHaveBeenCalled();
  });
});
