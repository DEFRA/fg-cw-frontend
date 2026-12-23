import { PassThrough } from "node:stream";
import Boom from "@hapi/boom";
import hapi from "@hapi/hapi";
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
import { downloadDedupeCompareUseCase } from "../use-cases/download-dedupe-compare.use-case.js";
import { downloadDedupeCompareRoute } from "./download-dedupe-compare.route.js";

vi.mock("../use-cases/download-dedupe-compare.use-case.js");

const csvContent =
  '\uFEFF"Section","Question","Case A"\r\n"Costs","Grant","£1,000"\r\n';

const createCsvStream = () => {
  const stream = new PassThrough();
  stream.end(csvContent);
  return stream;
};

describe("downloadDedupeCompareRoute", () => {
  let server;
  const user = { id: "60c72b2f9b1e8d001c8e4f5a", idpRoles: [] };
  const csvUrl =
    "/case-types/example-grant/application-checks/groups/900000001/compare.csv";

  const get = (url) =>
    server.inject({
      method: "GET",
      url,
      auth: { credentials: { token: "mock-token", user }, strategy: "session" },
    });

  beforeAll(async () => {
    server = hapi.server();
    server.route([downloadDedupeCompareRoute]);
    await server.register([nunjucks, errors]);
    await server.initialize();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("returns the CSV with the right headers", async () => {
    downloadDedupeCompareUseCase.mockResolvedValue({
      stream: createCsvStream(),
      contentType: "text/csv; charset=utf-8",
      contentDisposition: 'attachment; filename="compare-sbi-900000001.csv"',
    });

    const { statusCode, headers, payload } = await get(csvUrl);

    expect(statusCode).toEqual(200);
    expect(headers["content-type"]).toContain("text/csv");
    expect(headers["content-disposition"]).toBe(
      'attachment; filename="compare-sbi-900000001.csv"',
    );
    expect(payload).toContain("Section");
    expect(payload).toContain("£1,000");
  });

  it("does not pass on the backend's other headers", async () => {
    const stream = createCsvStream();
    // As on the backend's response, which hapi copies headers from by default.
    stream.statusCode = 200;
    stream.headers = {
      "content-type": "text/csv; charset=utf-8",
      "x-internal": "backend-only",
      "set-cookie": ["backend=1"],
    };
    downloadDedupeCompareUseCase.mockResolvedValue({
      stream,
      contentType: "text/csv; charset=utf-8",
      contentDisposition: 'attachment; filename="compare-sbi-900000001.csv"',
    });

    const { statusCode, headers, payload } = await get(csvUrl);

    expect(statusCode).toEqual(200);
    expect(headers["content-type"]).toBe("text/csv; charset=utf-8");
    expect(headers["x-internal"]).toBeUndefined();
    expect(headers["set-cookie"]).toBeUndefined();
    expect(payload).toBe(csvContent);
  });

  it("calls the use case with the right parameters", async () => {
    downloadDedupeCompareUseCase.mockResolvedValue({
      stream: createCsvStream(),
      contentType: "text/csv; charset=utf-8",
      contentDisposition: 'attachment; filename="compare-sbi-900000001.csv"',
    });

    await get(csvUrl);

    expect(downloadDedupeCompareUseCase).toHaveBeenCalledWith(
      { token: "mock-token", user },
      "example-grant",
      "application-checks",
      "900000001",
    );
  });

  it("shows page not found for an unknown group", async () => {
    downloadDedupeCompareUseCase.mockRejectedValue(Boom.notFound("Not Found"));

    const { statusCode, headers, result } = await get(
      "/case-types/example-grant/application-checks/groups/900000009/compare.csv",
    );

    expect(statusCode).toEqual(404);
    expect(headers["content-disposition"]).toBeUndefined();
    expect(result).toContain("Page not found");
  });

  it("shows the access page when the user lacks the roles", async () => {
    downloadDedupeCompareUseCase.mockRejectedValue(Boom.forbidden("Forbidden"));

    const { statusCode, headers, result } = await get(csvUrl);

    expect(statusCode).toEqual(403);
    expect(headers["content-disposition"]).toBeUndefined();
    expect(result).toContain("You do not have access to this page");
  });

  it("passes a compound group key decoded once by the route", async () => {
    downloadDedupeCompareUseCase.mockResolvedValue({
      stream: createCsvStream(),
      contentType: "text/csv; charset=utf-8",
      contentDisposition: 'attachment; filename="compare.csv"',
    });

    await get(
      "/case-types/example-grant/application-checks/groups/900000001_A%252F1/compare.csv",
    );

    expect(downloadDedupeCompareUseCase).toHaveBeenCalledWith(
      expect.anything(),
      "example-grant",
      "application-checks",
      "900000001_A%2F1",
    );
  });
});
