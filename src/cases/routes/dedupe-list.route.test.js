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
import { findCasesByTypeUseCase } from "../use-cases/find-cases-by-type.use-case.js";
import { findDedupeListUseCase } from "../use-cases/find-dedupe-list.use-case.js";
import { dedupeListRoute } from "./dedupe-list.route.js";
import { listCasesByTypeRoute } from "./list-cases-by-type.route.js";

vi.mock("../use-cases/find-dedupe-list.use-case.js");
vi.mock("../use-cases/find-cases-by-type.use-case.js");

const createMockPage = (rows) => ({
  header: { navItems: [] },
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

const group = (sbi, count, total) => [
  [
    {
      component: "url",
      text: `SBI ${sbi}`,
      href: `/case-types/example-grant/application-checks/groups/${sbi}`,
    },
    {
      component: "paragraph",
      classes: "govuk-hint govuk-!-margin-bottom-0",
      text: `${count} applications, ${total}`,
    },
  ],
];

describe("dedupeListRoute", () => {
  let server;
  const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };

  const get = (url) =>
    server.inject({
      method: "GET",
      url,
      auth: { credentials: { token: "mock-token", user }, strategy: "session" },
    });

  beforeAll(async () => {
    server = hapi.server();
    server.ext("onPreHandler", (request, h) => {
      request.yar = { flash: () => [] };
      return h.continue;
    });
    server.route([listCasesByTypeRoute, dedupeListRoute]);
    await server.register([nunjucks, errors]);
    await server.initialize();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("renders the groups of the page with a Who column", async () => {
    findDedupeListUseCase.mockResolvedValue(
      createMockPage([
        group("900000003", 4, "£328,000"),
        group("900000002", 2, "£335,400"),
      ]),
    );

    const { statusCode, result } = await get(
      "/case-types/example-grant/application-checks",
    );

    expect(statusCode).toEqual(200);
    expect(findDedupeListUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user },
      "example-grant",
      "application-checks",
    );

    const $ = load(result);
    expect($("#main-content").html()).toMatchSnapshot();
    expect($("title").text()).toContain(
      "Application checks \u2013 example-grant",
    );
    expect($("h1").text().trim()).toBe("Application checks");
    expect(
      $("thead th")
        .map((_, el) => $(el).text().trim())
        .get(),
    ).toEqual(["Checks", "Who"]);
    expect(
      $("tbody tr")
        .map((_, el) => $(el).find("td").last().text().trim())
        .get(),
    ).toEqual(["Not assigned", "Not assigned"]);
    expect($("tbody tr:first-child a").attr("href")).toBe(
      "/case-types/example-grant/application-checks/groups/900000003",
    );
    expect($("tbody tr:first-child .govuk-hint").text().trim()).toBe(
      "4 applications, £328,000",
    );
    expect(
      $(".moj-sub-navigation__link[aria-current=page]").text().trim(),
    ).toBe("Application checks");
  });

  it("shows the empty message when there are no groups", async () => {
    findDedupeListUseCase.mockResolvedValue(createMockPage([]));

    const { statusCode, result } = await get(
      "/case-types/example-grant/application-checks",
    );

    const $ = load(result);
    expect(statusCode).toEqual(200);
    expect($("table")).toHaveLength(0);
    expect($(".app-dedupe-list-page").text()).toContain(
      "There are no businesses with more than one application.",
    );
  });

  it("shows page not found for an unknown page", async () => {
    findDedupeListUseCase.mockRejectedValue(Boom.notFound("Not Found"));

    const { statusCode, result } = await get(
      "/case-types/example-grant/not-a-page",
    );

    expect(statusCode).toEqual(404);
    expect(load(result)("main").text()).toContain("Page not found");
  });

  it("shows the access page when the user lacks the roles", async () => {
    findDedupeListUseCase.mockRejectedValue(Boom.forbidden("Forbidden"));

    const { statusCode, result } = await get(
      "/case-types/example-grant/application-checks",
    );

    expect(statusCode).toEqual(403);
    expect(load(result)("h1").text()).toContain(
      "You do not have access to this page",
    );
  });

  it("leaves the case list at /cases", async () => {
    findCasesByTypeUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: { cases: [], pagination: { totalCount: 0 } },
    });

    const { statusCode } = await get("/case-types/example-grant/cases");

    expect(statusCode).toEqual(200);
    expect(findCasesByTypeUseCase).toHaveBeenCalledOnce();
    expect(findDedupeListUseCase).not.toHaveBeenCalled();
  });
});
