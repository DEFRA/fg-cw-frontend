import { describe, expect, it, vi } from "vitest";
import { setFlashData } from "./flash-helpers.js";
import { flashStageOutcomeProblem } from "./stage-outcome-problem-helpers.js";

vi.mock("./flash-helpers.js");

describe("flashStageOutcomeProblem", () => {
  it("flashes the reason as an error banner and keeps the form data", () => {
    const request = {};
    const formData = { actionCode: "approve", "approve-comment": "Looks good" };

    flashStageOutcomeProblem(request, {
      problem: "Cannot send the email",
      formData,
    });

    expect(setFlashData).toHaveBeenCalledWith(request, {
      formData,
      notification: {
        variant: "error",
        title: "The case has not been updated",
        text: "Cannot send the email",
        showTitleAsHeading: true,
      },
    });
  });
});
