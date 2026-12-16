import Boom from "@hapi/boom";
import { describe, expect, it, vi } from "vitest";
import { findDedupeList } from "../repositories/dedupe.repository.js";
import { findDedupeListUseCase } from "./find-dedupe-list.use-case.js";

vi.mock("../repositories/dedupe.repository.js");

const authContext = { token: "mock-token" };

describe("findDedupeListUseCase", () => {
  it("returns the dedupe list from the repository", async () => {
    const page = { data: { table: { head: [], rows: [] } } };
    findDedupeList.mockResolvedValue(page);

    const result = await findDedupeListUseCase(
      authContext,
      "example-grant",
      "application-checks",
    );

    expect(findDedupeList).toHaveBeenCalledWith(
      authContext,
      "example-grant",
      "application-checks",
    );
    expect(result).toBe(page);
  });

  it.each([
    [404, Boom.notFound("Not Found"), 'Page "missing" not found'],
    [403, Boom.forbidden("Forbidden"), 'page "missing"'],
  ])("maps a %s backend error", async (statusCode, error, message) => {
    findDedupeList.mockRejectedValue(error);

    const mapped = await findDedupeListUseCase(
      authContext,
      "example-grant",
      "missing",
    ).catch((e) => e);

    expect(mapped.output.statusCode).toBe(statusCode);
    expect(mapped.message).toContain(message);
    expect(mapped.message).toContain("example-grant");
  });

  it("rethrows unknown errors unchanged", async () => {
    findDedupeList.mockRejectedValue(new Error("Network failure"));

    await expect(
      findDedupeListUseCase(authContext, "example-grant", "application-checks"),
    ).rejects.toThrow("Network failure");
  });
});
