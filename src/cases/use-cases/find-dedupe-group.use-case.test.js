import Boom from "@hapi/boom";
import { describe, expect, it, vi } from "vitest";
import { findDedupeGroup } from "../repositories/dedupe.repository.js";
import { findDedupeGroupUseCase } from "./find-dedupe-group.use-case.js";

vi.mock("../repositories/dedupe.repository.js");

const authContext = { token: "mock-token" };

const find = () =>
  findDedupeGroupUseCase(
    authContext,
    "example-grant",
    "application-checks",
    "900000001",
  );

describe("findDedupeGroupUseCase", () => {
  it("returns the group from the repository", async () => {
    const page = { data: { table: { head: [], rows: [] } } };
    findDedupeGroup.mockResolvedValue(page);

    const result = await find();

    expect(findDedupeGroup).toHaveBeenCalledWith(
      authContext,
      "example-grant",
      "application-checks",
      "900000001",
    );
    expect(result).toBe(page);
  });

  it.each([
    [404, Boom.notFound("Not Found"), 'Group "900000001" not found'],
    [403, Boom.forbidden("Forbidden"), 'group "900000001"'],
  ])("maps a %s backend error", async (statusCode, error, message) => {
    findDedupeGroup.mockRejectedValue(error);

    const mapped = await find().catch((e) => e);

    expect(mapped.output.statusCode).toBe(statusCode);
    expect(mapped.message).toContain(message);
    expect(mapped.message).toContain('page "application-checks"');
  });

  it("rethrows unknown errors unchanged", async () => {
    findDedupeGroup.mockRejectedValue(new Error("Network failure"));

    await expect(find()).rejects.toThrow("Network failure");
  });
});
