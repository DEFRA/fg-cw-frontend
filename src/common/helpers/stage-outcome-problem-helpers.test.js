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
        text: "Cannot send the email. Contact support.",
        showTitleAsHeading: true,
      },
    });
  });

  it("doesn't add a second full stop", () => {
    flashStageOutcomeProblem(
      {},
      {
        problem: "The case could not be updated.",
        formData: {},
      },
    );

    expect(setFlashData.mock.calls[0][1].notification.text).toBe(
      "The case could not be updated. Contact support.",
    );
  });
});
