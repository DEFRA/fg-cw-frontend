import { describe, expect, it, vi } from "vitest";
import { wreck } from "../../common/wreck.js";
import {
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
