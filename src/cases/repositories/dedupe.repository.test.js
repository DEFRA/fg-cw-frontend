import { createServer } from "node:http";
import Wreck from "@hapi/wreck";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { wreck } from "../../common/wreck.js";
import {
  downloadDedupeCompareCsv,
  findDedupeCompare,
  findDedupeGroup,
  findDedupeList,
} from "./dedupe.repository.js";

vi.mock("../../common/wreck.js");

describe("findDedupeList", () => {
  it("gets the page of the case type from the backend", async () => {
    const payload = { data: {} };
    wreck.get.mockResolvedValueOnce({ payload });

    const result = await findDedupeList(
      { token: "mock-token" },
      "WF SPACE",
      "application-checks",
    );

    expect(wreck.get).toHaveBeenCalledWith(
      "/case-types/WF%20SPACE/pages/application-checks",
      { headers: { authorization: "Bearer mock-token" } },
    );
    expect(result).toBe(payload);
  });
});

describe("findDedupeGroup", () => {
  it("gets the group of the page from the backend, encoding the group key", async () => {
    const payload = { data: {} };
    wreck.get.mockResolvedValueOnce({ payload });

    // The key arrives already encoded once (900000001_A%2F1); the repository
    // encodes it again so the backend route decodes it back to 900000001_A%2F1.
    const result = await findDedupeGroup(
      { token: "mock-token" },
      "example-grant",
      "application-checks",
      "900000001_A%2F1",
    );

    expect(wreck.get).toHaveBeenCalledWith(
      "/case-types/example-grant/pages/application-checks/groups/900000001_A%252F1",
      { headers: { authorization: "Bearer mock-token" } },
    );
    expect(result).toBe(payload);
  });
});

describe("findDedupeCompare", () => {
  it("gets the comparison of the group from the backend, encoding the group key", async () => {
    const payload = { data: {} };
    wreck.get.mockResolvedValueOnce({ payload });

    const result = await findDedupeCompare(
      { token: "mock-token" },
      "example-grant",
      "application-checks",
      "900000001_A%2F1",
    );

    expect(wreck.get).toHaveBeenCalledWith(
      "/case-types/example-grant/pages/application-checks/groups/900000001_A%252F1/compare",
      { headers: { authorization: "Bearer mock-token" } },
    );
    expect(result).toBe(payload);
  });
});

// Real requests to a local server, so that these cover what wreck.request gives
// back rather than what a mock says it does.
describe("downloadDedupeCompareCsv", () => {
  const csv = '\uFEFF"Section","Question"\r\n"Costs","£1,000"\r\n';
  let backend;
  let respond;
  let received;

  const download = (groupKey = "900000001") =>
    downloadDedupeCompareCsv(
      { token: "mock-token" },
      "example-grant",
      "application-checks",
      groupKey,
    );

  beforeAll(async () => {
    backend = createServer((req, res) => {
      received = req;
      respond(res);
    });
    await new Promise((resolve) => backend.listen(0, "127.0.0.1", resolve));
  });

  beforeEach(() => {
    const { port } = backend.address();
    wreck.request.mockImplementation((method, path, options) =>
      Wreck.request(method, `http://127.0.0.1:${port}${path}`, options),
    );
    wreck.read.mockImplementation((res) => Wreck.read(res));
  });

  afterAll(async () => {
    await new Promise((resolve) => backend.close(resolve));
  });

  it("gives the backend's file and its headers, encoding the group key", async () => {
    respond = (res) =>
      res
        .writeHead(200, {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": 'attachment; filename="compare.csv"',
        })
        .end(csv);

    const result = await download("900000001_A%2F1");

    expect(received.method).toBe("GET");
    expect(received.url).toBe(
      "/case-types/example-grant/pages/application-checks/groups/900000001_A%252F1/compare.csv",
    );
    expect(received.headers.authorization).toBe("Bearer mock-token");
    expect(result.contentType).toBe("text/csv; charset=utf-8");
    expect(result.contentDisposition).toBe(
      'attachment; filename="compare.csv"',
    );
    expect(await Wreck.read(result.stream)).toEqual(Buffer.from(csv));
  });

  it("fails the file when the backend's connection drops partway", async () => {
    respond = (res) => {
      res.writeHead(200, { "content-type": "text/csv; charset=utf-8" });
      res.write(csv, () => res.destroy());
    };

    const { stream } = await download();

    await expect(Wreck.read(stream)).rejects.toThrow();
  });

  it.each([403, 404, 500])(
    "throws the backend's %s rather than giving a file",
    async (statusCode) => {
      respond = (res) => res.writeHead(statusCode).end("{}");

      await expect(download()).rejects.toMatchObject({
        isBoom: true,
        output: { statusCode },
      });
    },
  );
});
