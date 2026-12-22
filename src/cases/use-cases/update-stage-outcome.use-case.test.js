import Boom from "@hapi/boom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateStageOutcome } from "../repositories/case.repository.js";
import { findCaseByIdUseCase } from "./find-case-by-id.use-case.js";
import {
  updateStageOutcomeUseCase,
  validateStageOutcomeAction,
} from "./update-stage-outcome.use-case.js";

vi.mock("../repositories/case.repository.js");
vi.mock("./find-case-by-id.use-case.js");

describe("updateStageOutcomeUseCase", () => {
  const authContext = {
    profile: {
      oid: "12345678-1234-1234-1234-123456789012",
      email: "casey.test@example.test",
      name: "Casey Test",
      roles: ["FCP.Casework.Read"],
    },
  };
  const mockCaseData = {
    _id: "case-123",
    currentStatus: "NEW",
    stage: {
      code: "application-review",
      actions: [
        {
          code: "approve",
          label: "Approve",
          comment: {
            label: "Approval reason",
            mandatory: true,
          },
        },
        {
          code: "reject",
          label: "Reject",
          comment: {
            label: "Rejection reason",
            mandatory: true,
          },
        },
        {
          code: "on-hold",
          label: "Put on hold",
          comment: {
            label: "Hold reason",
            mandatory: false,
          },
        },
        {
          code: "no-comment",
          label: "No comment action",
        },
      ],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    findCaseByIdUseCase.mockResolvedValue({
      data: mockCaseData,
      header: { navItems: [] },
    });
  });

  describe("successful stage outcome update", () => {
    it("updates stage outcome with valid required comment", async () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "This application looks good",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-123",
        actionData,
      });

      expect(findCaseByIdUseCase).toHaveBeenCalledWith(authContext, "case-123");
      expect(updateStageOutcome).toHaveBeenCalledWith(authContext, {
        caseId: "case-123",
        actionCode: "approve",
        comment: "This application looks good",
      });
      expect(result).toEqual({ success: true });
    });

    it("updates stage outcome with optional comment", async () => {
      const actionData = {
        actionCode: "on-hold",
        commentFieldName: "on-hold-comment",
        comment: "Waiting for additional documents",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-456",
        actionData,
      });

      expect(updateStageOutcome).toHaveBeenCalledWith(authContext, {
        caseId: "case-456",
        actionCode: "on-hold",
        comment: "Waiting for additional documents",
      });
      expect(result).toEqual({ success: true });
    });

    it("updates stage outcome without comment when not required", async () => {
      const actionData = {
        actionCode: "on-hold",
        commentFieldName: "on-hold-comment",
        comment: "",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-789",
        actionData,
      });

      expect(updateStageOutcome).toHaveBeenCalledWith(authContext, {
        caseId: "case-789",
        actionCode: "on-hold",
        comment: "",
      });
      expect(result).toEqual({ success: true });
    });

    it("updates stage outcome for action without comment field", async () => {
      const actionData = {
        actionCode: "no-comment",
        commentFieldName: "no-comment-comment",
        comment: undefined,
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-no-comment",
        actionData,
      });

      expect(updateStageOutcome).toHaveBeenCalledWith(authContext, {
        caseId: "case-no-comment",
        actionCode: "no-comment",
        comment: undefined,
      });
      expect(result).toEqual({ success: true });
    });

    it("validates required comment without submitting via helper", async () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "This application looks good",
      };

      const result = validateStageOutcomeAction(mockCaseData, actionData);

      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });
  });

  describe("validation errors", () => {
    it("returns error when actionCode is missing", async () => {
      const actionData = {
        actionCode: undefined,
        commentFieldName: "approve-comment",
        comment: "Some comment",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-123",
        actionData,
      });

      expect(findCaseByIdUseCase).not.toHaveBeenCalled();
      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        errors: {
          actionCode: {
            text: "Choose an option",
            href: "#actionCode",
          },
        },
      });
    });

    it("returns error when actionCode is empty string", async () => {
      const actionData = {
        actionCode: "",
        commentFieldName: "approve-comment",
        comment: "Some comment",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-123",
        actionData,
      });

      expect(findCaseByIdUseCase).not.toHaveBeenCalled();
      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        errors: {
          actionCode: {
            text: "Choose an option",
            href: "#actionCode",
          },
        },
      });
    });

    it("returns error when actionCode is null", async () => {
      const actionData = {
        actionCode: null,
        commentFieldName: "approve-comment",
        comment: "Some comment",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-123",
        actionData,
      });

      expect(findCaseByIdUseCase).not.toHaveBeenCalled();
      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        errors: {
          actionCode: {
            text: "Choose an option",
            href: "#actionCode",
          },
        },
      });
    });

    it("returns error when required comment is missing", async () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-123",
        actionData,
      });

      expect(findCaseByIdUseCase).toHaveBeenCalledWith(authContext, "case-123");
      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        errors: {
          "approve-comment": {
            text: "Approval reason is required",
            href: "#approve-comment",
          },
        },
      });
    });

    it("returns error when required comment is only whitespace", async () => {
      const actionData = {
        actionCode: "reject",
        commentFieldName: "reject-comment",
        comment: "   \t\n  ",
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-whitespace",
        actionData,
      });

      expect(updateStageOutcome).not.toHaveBeenCalled();
      expect(result).toEqual({
        success: false,
        errors: {
          "reject-comment": {
            text: "Rejection reason is required",
            href: "#reject-comment",
          },
        },
      });
    });

    it("returns error when required comment is null", async () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: null,
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-null",
        actionData,
      });

      expect(result).toEqual({
        success: false,
        errors: {
          "approve-comment": {
            text: "Approval reason is required",
            href: "#approve-comment",
          },
        },
      });
    });

    it("returns error when required comment is undefined", async () => {
      const actionData = {
        actionCode: "reject",
        commentFieldName: "reject-comment",
        comment: undefined,
      };

      const result = await updateStageOutcomeUseCase(authContext, {
        caseId: "case-undefined",
        actionData,
      });

      expect(result).toEqual({
        success: false,
        errors: {
          "reject-comment": {
            text: "Rejection reason is required",
            href: "#reject-comment",
          },
        },
      });
    });
  });

  describe("error handling", () => {
    it("throws Boom error when action is not found", async () => {
      const actionData = {
        actionCode: "non-existent-action",
        commentFieldName: "non-existent-comment",
        comment: "Some comment",
      };

      await expect(
        updateStageOutcomeUseCase(authContext, {
          caseId: "case-123",
          actionData,
        }),
      ).rejects.toThrow(
        Boom.badRequest("Invalid action selected: non-existent-action"),
      );

      expect(findCaseByIdUseCase).toHaveBeenCalledWith(authContext, "case-123");
      expect(updateStageOutcome).not.toHaveBeenCalled();
    });

    it("propagates repository errors", async () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "Valid comment",
      };

      const repositoryError = new Error("Database connection failed");
      updateStageOutcome.mockRejectedValue(repositoryError);

      await expect(
        updateStageOutcomeUseCase(authContext, {
          caseId: "case-repo-error",
          actionData,
        }),
      ).rejects.toThrow("Database connection failed");

      expect(updateStageOutcome).toHaveBeenCalledWith(authContext, {
        caseId: "case-repo-error",
        actionCode: "approve",
        comment: "Valid comment",
      });
    });

    describe("when the backend refuses the outcome", () => {
      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "Valid comment",
      };

      // The shape wreck rejects with for a 4xx from the backend.
      const backendError = (statusCode, statusMessage, payload) =>
        new Boom.Boom(`Response Error: ${statusCode} ${statusMessage}`, {
          statusCode,
          data: { isResponseError: true, payload },
        });

      it("returns the reason from a 422 as a problem", async () => {
        updateStageOutcome.mockRejectedValue(
          backendError(422, "Unprocessable Entity", {
            statusCode: 422,
            error: "Unprocessable Entity",
            message:
              'Cannot send "Agreement offer email": "eventData.crn" is not allowed to be empty',
          }),
        );

        const result = await updateStageOutcomeUseCase(authContext, {
          caseId: "case-123",
          actionData,
        });

        expect(result).toEqual({
          success: false,
          problem:
            'Cannot send "Agreement offer email": "eventData.crn" is not allowed to be empty',
        });
      });

      it("reads the reason from a payload wreck could not parse", async () => {
        updateStageOutcome.mockRejectedValue(
          backendError(
            422,
            "Unprocessable Entity",
            Buffer.from(JSON.stringify({ message: "Cannot send the email" })),
          ),
        );

        const { problem } = await updateStageOutcomeUseCase(authContext, {
          caseId: "case-123",
          actionData,
        });

        expect(problem).toBe("Cannot send the email");
      });

      it("gives a general reason when a 422 carries none", async () => {
        updateStageOutcome.mockRejectedValue(
          backendError(422, "Unprocessable Entity", {}),
        );

        const { problem } = await updateStageOutcomeUseCase(authContext, {
          caseId: "case-123",
          actionData,
        });

        expect(problem).toBe("The case could not be updated. Try again later.");
      });

      it.each([
        [400, "Bad Request"],
        [403, "Forbidden"],
        [412, "Precondition Failed"],
      ])("still throws a %s", async (statusCode, statusMessage) => {
        const error = backendError(statusCode, statusMessage, {
          message: "Not for caseworkers",
        });
        updateStageOutcome.mockRejectedValue(error);

        await expect(
          updateStageOutcomeUseCase(authContext, {
            caseId: "case-123",
            actionData,
          }),
        ).rejects.toBe(error);
      });
    });

    it("propagates findCaseByIdUseCase errors", async () => {
      const findCaseError = new Error("Case not found");
      findCaseByIdUseCase.mockRejectedValue(findCaseError);

      const actionData = {
        actionCode: "approve",
        commentFieldName: "approve-comment",
        comment: "Valid comment",
      };

      await expect(
        updateStageOutcomeUseCase(authContext, {
          caseId: "non-existent-case",
          actionData,
        }),
      ).rejects.toThrow("Case not found");

      expect(findCaseByIdUseCase).toHaveBeenCalledWith(
        authContext,
        "non-existent-case",
      );
      expect(updateStageOutcome).not.toHaveBeenCalled();
    });
  });
});
