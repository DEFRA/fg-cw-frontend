import { setFlashData } from "./flash-helpers.js";

// The backend refused the outcome for a reason the caseworker can act on, so
// the case stays at its status and the reason shows on the case page.
export const flashStageOutcomeProblem = (request, { problem, formData }) =>
  setFlashData(request, {
    formData,
    notification: {
      variant: "error",
      title: "The case has not been updated",
      text: problem,
      showTitleAsHeading: true,
    },
  });
