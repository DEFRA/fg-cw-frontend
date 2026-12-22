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
import { findDedupeCompareUseCase } from "../use-cases/find-dedupe-compare.use-case.js";
import { findDedupeGroupUseCase } from "../use-cases/find-dedupe-group.use-case.js";
import { dedupeCompareRoute } from "./dedupe-compare.route.js";
import { dedupeGroupRoute } from "./dedupe-group.route.js";

vi.mock("../use-cases/find-dedupe-compare.use-case.js");
vi.mock("../use-cases/find-dedupe-group.use-case.js");

// Fake grid references — no real coordinates in test fixtures.
const createMockPage = () => ({
  header: { navItems: [] },
  data: {
    caseType: "example-grant",
    page: { id: "application-checks", title: "Application checks" },
    content: [
      {
        component: "paragraph",
        classes: "govuk-caption-l",
        text: "SBI 900000001",
      },
      {
        component: "heading",
        level: 1,
        text: "Compare the applications for this SBI",
      },
      {
        component: "paragraph",
        text: "Example Farm Ltd: 2 applications. Scroll sideways to see them all.",
      },
      {
        component: "comparison-table",
        caption: "Applications for SBI 900000001, one column for each case ID",
        emptyValue: "Not asked",
        columns: [{ text: "Case CASE-1" }, { text: "Case CASE-2" }],
        sections: [
          {
            title: "Project location",
            rows: [
              { label: "Easting", values: [[100200], [100500]] },
              { label: "Northing", values: [[300400], []] },
            ],
          },
          {
            title: "Water source",
            rows: [
              {
                label: "Where the water will come from",
                values: [["Rainwater harvesting", "Borehole"], []],
              },
            ],
          },
        ],
      },
    ],
  },
});

describe("dedupeCompareRoute", () => {
  let server;
  const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };
  const compareUrl =
    "/case-types/example-grant/application-checks/groups/900000001/compare";

  const get = (url) =>
    server.inject({
      method: "GET",
      url,
      auth: { credentials: { token: "mock-token", user }, strategy: "session" },
    });

  beforeAll(async () => {
    server = hapi.server();
    server.route([dedupeGroupRoute, dedupeCompareRoute]);
    await server.register([nunjucks, errors]);
    await server.initialize();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("renders the comparison with its caption, heading, intro and table", async () => {
    findDedupeCompareUseCase.mockResolvedValue(createMockPage());

    const { statusCode, result } = await get(compareUrl);

    expect(statusCode).toEqual(200);
    expect(findDedupeCompareUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user },
      "example-grant",
      "application-checks",
      "900000001",
    );

    const $ = load(result);
    expect($("#main-content").html()).toMatchSnapshot();
    expect($("title").text()).toContain(
      "Compare the applications for this SBI \u2013 900000001 \u2013 Application checks",
    );
    expect($(".govuk-caption-l").text().trim()).toBe("SBI 900000001");
    expect($("h1").text().trim()).toBe("Compare the applications for this SBI");
    expect(
      $("thead th[scope=col]")
        .map((_, el) => $(el).text().trim())
        .get(),
    ).toEqual(["Case CASE-1", "Case CASE-2"]);
    expect(
      $("th[scope=rowgroup]")
        .map((_, el) => $(el).text().trim())
        .get(),
    ).toEqual(["Project location", "Water source"]);
  });

  it("shows the lines of each answer, and Not asked for no answer", async () => {
    findDedupeCompareUseCase.mockResolvedValue(createMockPage());

    const { result } = await get(compareUrl);
    const $ = load(result);
    const cells = (label) =>
      $(`th[scope=row]:contains("${label}")`)
        .siblings("td")
        .map((_, el) => $(el).html().trim())
        .get();

    expect(cells("Northing")).toEqual(["300400", "Not asked"]);
    expect(cells("Where the water will come from")).toEqual([
      "Rainwater harvesting<br>Borehole",
      "Not asked",
    ]);
  });

  it("has no case-type tabs or back link, as it opens in a new tab", async () => {
    findDedupeCompareUseCase.mockResolvedValue(createMockPage());

    const { result } = await get(compareUrl);
    const $ = load(result);

    expect($(".moj-sub-navigation")).toHaveLength(0);
    expect($(".govuk-back-link")).toHaveLength(0);
  });

  it("shows page not found for an unknown group", async () => {
    findDedupeCompareUseCase.mockRejectedValue(Boom.notFound("Not Found"));

    const { statusCode, result } = await get(
      "/case-types/example-grant/application-checks/groups/900000009/compare",
    );

    expect(statusCode).toEqual(404);
    expect(load(result)("main").text()).toContain("Page not found");
  });

  it("shows the access page when the user lacks the roles", async () => {
    findDedupeCompareUseCase.mockRejectedValue(Boom.forbidden("Forbidden"));

    const { statusCode, result } = await get(compareUrl);

    expect(statusCode).toEqual(403);
    expect(load(result)("h1").text()).toContain(
      "You do not have access to this page",
    );
  });

  it("passes a compound group key decoded once by the route", async () => {
    findDedupeCompareUseCase.mockResolvedValue(createMockPage());

    // The backend builds the link with one extra encode, so the browser sends
    // 900000001_A%252F1 which Hapi decodes to 900000001_A%2F1.
    await get(
      "/case-types/example-grant/application-checks/groups/900000001_A%252F1/compare",
    );

    expect(findDedupeCompareUseCase).toHaveBeenCalledWith(
      expect.anything(),
      "example-grant",
      "application-checks",
      "900000001_A%2F1",
    );
  });

  it("leaves the group at its own address", async () => {
    findDedupeGroupUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        page: { id: "application-checks", title: "Application checks" },
        header: [],
        assignedToLabel: "Assigned to",
        table: { head: [], rows: [] },
      },
    });

    const { statusCode } = await get(
      "/case-types/example-grant/application-checks/groups/900000001",
    );

    expect(statusCode).toEqual(200);
    expect(findDedupeCompareUseCase).not.toHaveBeenCalled();
  });
});
