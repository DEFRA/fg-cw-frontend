import { setFlashData } from "./flash-helpers.js";

const withFullStop = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

// The backend refused the outcome, so the case stays at its status and the
// reason shows on the case page. The caseworker usually can't fix the reason
// themselves, such as a case with no CRN, so they're told to contact support.
export const flashStageOutcomeProblem = (request, { problem, formData }) =>
  setFlashData(request, {
    formData,
    notification: {
      variant: "error",
      title: "The case has not been updated",
      text: `${withFullStop(problem)} Contact support.`,
      showTitleAsHeading: true,
    },
  });
