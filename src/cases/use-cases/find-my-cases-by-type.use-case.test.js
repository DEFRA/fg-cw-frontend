import Boom from "@hapi/boom";
import { describe, expect, it, vi } from "vitest";
import { findByCaseType } from "../repositories/case.repository.js";
import { findMyCasesByTypeUseCase } from "./find-my-cases-by-type.use-case.js";

vi.mock("../repositories/case.repository.js");

describe("findMyCasesByTypeUseCase", () => {
  const assignedUserId = "60c72b2f9b1e8d001c8e4f5a";
  const authContext = {
    token: "mock-token",
    user: { id: assignedUserId, idpRoles: ["FCP.Casework.Read"] },
  };

  it("finds cases of the type assigned to the user in the session", async () => {
    const page = { data: { cases: [], pagination: {} } };
    findByCaseType.mockResolvedValueOnce(page);

    const result = await findMyCasesByTypeUseCase(authContext, "woodland", {});

    expect(findByCaseType).toHaveBeenCalledOnce();
    expect(findByCaseType).toHaveBeenCalledWith(authContext, "woodland", {
      assignedUserId,
    });
    expect(result).toEqual(page);
  });

  it("uses the session user over an assignedUserId in the query", async () => {
    findByCaseType.mockResolvedValueOnce({});

    await findMyCasesByTypeUseCase(authContext, "woodland", {
      assignedUserId: "60c72b2f9b1e8d001c8e4f5b",
    });

    expect(findByCaseType).toHaveBeenCalledWith(authContext, "woodland", {
      assignedUserId,
    });
  });

  it("passes search, sort and paging through and drops the view", async () => {
    findByCaseType.mockResolvedValueOnce({});

    await findMyCasesByTypeUseCase(authContext, "woodland", {
      view: "my-cases",
      search: "CASE-1",
      createdAt: "asc",
      cursor: "c1",
      direction: "backward",
      unknown: "value",
    });

    expect(findByCaseType).toHaveBeenCalledWith(authContext, "woodland", {
      search: "CASE-1",
      createdAt: "asc",
      cursor: "c1",
      direction: "backward",
      assignedUserId,
    });
  });

  it("finds cases when called without a query", async () => {
    findByCaseType.mockResolvedValueOnce({});

    await findMyCasesByTypeUseCase(authContext, "woodland");

    expect(findByCaseType).toHaveBeenCalledWith(authContext, "woodland", {
      assignedUserId,
    });
  });

  it.each([
    ["no user", { token: "mock-token" }],
    ["no user id", { token: "mock-token", user: { idpRoles: [] } }],
  ])(
    "throws unauthorised without calling the backend when there is %s",
    async (_, context) => {
      await expect(
        findMyCasesByTypeUseCase(context, "woodland", {}),
      ).rejects.toMatchObject({ output: { statusCode: 401 } });
      expect(findByCaseType).not.toHaveBeenCalled();
    },
  );

  it("maps a 404 backend error to a case type not found error", async () => {
    findByCaseType.mockRejectedValueOnce(Boom.notFound("Not Found"));

    const error = await findMyCasesByTypeUseCase(
      authContext,
      "MISSING",
      {},
    ).catch((e) => e);

    expect(error.output.statusCode).toBe(404);
    expect(error.message).toContain("MISSING");
  });

  it("maps a 403 backend error to a forbidden error", async () => {
    findByCaseType.mockRejectedValueOnce(Boom.forbidden("Forbidden"));

    const error = await findMyCasesByTypeUseCase(
      authContext,
      "RESTRICTED",
      {},
    ).catch((e) => e);

    expect(error.output.statusCode).toBe(403);
    expect(error.message).toContain("RESTRICTED");
  });

  it("rethrows unknown errors unchanged", async () => {
    findByCaseType.mockRejectedValueOnce(new Error("Network failure"));

    await expect(
      findMyCasesByTypeUseCase(authContext, "woodland", {}),
    ).rejects.toThrow("Network failure");
  });
});
