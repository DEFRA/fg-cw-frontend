import { describe, expect, it, vi } from "vitest";
import { wreck } from "../../common/wreck.js";
import { findDedupeList } from "./dedupe.repository.js";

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
