import Boom from "@hapi/boom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadDedupeCompareCsv } from "../repositories/dedupe.repository.js";
import { downloadDedupeCompareUseCase } from "./download-dedupe-compare.use-case.js";

vi.mock("../repositories/dedupe.repository.js");

const authContext = { token: "mock-token", user: { id: "user-1" } };

describe("downloadDedupeCompareUseCase", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns the stream and headers from the repository", async () => {
    const mockResult = {
      stream: "mock-stream",
      contentType: "text/csv; charset=utf-8",
      contentDisposition: 'attachment; filename="compare.csv"',
    };
    downloadDedupeCompareCsv.mockResolvedValue(mockResult);

    const result = await downloadDedupeCompareUseCase(
      authContext,
      "example-grant",
      "application-checks",
      "900000001",
    );

    expect(result).toEqual(mockResult);
    expect(downloadDedupeCompareCsv).toHaveBeenCalledWith(
      authContext,
      "example-grant",
      "application-checks",
      "900000001",
    );
  });

  it("maps a 404 error to a not-found with the group key", async () => {
    downloadDedupeCompareCsv.mockRejectedValue(Boom.notFound("Not found"));

    await expect(
      downloadDedupeCompareUseCase(
        authContext,
        "example-grant",
        "application-checks",
        "900000001",
      ),
    ).rejects.toMatchObject({
      output: { statusCode: 404 },
      message: expect.stringContaining("900000001"),
    });
  });

  it("maps a 403 error to a forbidden with the group key", async () => {
    downloadDedupeCompareCsv.mockRejectedValue(Boom.forbidden("Forbidden"));

    await expect(
      downloadDedupeCompareUseCase(
        authContext,
        "example-grant",
        "application-checks",
        "900000001",
      ),
    ).rejects.toMatchObject({
      output: { statusCode: 403 },
      message: expect.stringContaining("900000001"),
    });
  });
});
