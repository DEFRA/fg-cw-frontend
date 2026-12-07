import { getFlashValue } from "../../common/helpers/flash-helpers.js";
import { logger } from "../../common/logger.js";
import { findCaseTypeNavigationUseCase } from "../use-cases/configured-page.use-case.js";
import { findCasesByTypeUseCase } from "../use-cases/find-cases-by-type.use-case.js";
import { createCaseListByTypeViewModel } from "../view-models/case-list-by-type.view-model.js";

// The extra tabs are a convenience: the case list still shows without them.
const findNavigation = async (authContext, caseType) => {
  try {
    return (await findCaseTypeNavigationUseCase(authContext, caseType)).data;
  } catch (error) {
    logger.warn(
      `Could not load tabs for case type ${caseType}: ${error.message}`,
    );
    return null;
  }
};

export const listCasesByTypeRoute = {
  method: "GET",
  path: "/case-types/{caseType}/cases",
  async handler(request, h) {
    const { caseType } = request.params;

    if ("search" in request.query && !request.query.search) {
      return h.redirect(`/case-types/${encodeURIComponent(caseType)}/cases`);
    }

    const assignedCaseId = getFlashValue(request, "assignedCaseId");
    if (assignedCaseId) {
      logger.info(`Assigned user to case ${assignedCaseId}`);
    }

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const [page, navigation] = await Promise.all([
      findCasesByTypeUseCase(authContext, caseType, request.query),
      findNavigation(authContext, caseType),
    ]);

    const viewModel = createCaseListByTypeViewModel({
      page,
      request,
      caseType,
      assignedCaseId,
      navigation,
    });

    return h.view("pages/case-list-by-type", viewModel);
  },
};
