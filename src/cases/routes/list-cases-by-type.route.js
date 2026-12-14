import { createCaseTypeCasesPath } from "../../common/helpers/case-type-paths.js";
import { getFlashValue } from "../../common/helpers/flash-helpers.js";
import { logger } from "../../common/logger.js";
import {
  MY_CASES_VIEW,
  resolveCaseListView,
} from "../schemas/case-list-view.js";
import { findCasesByTypeUseCase } from "../use-cases/find-cases-by-type.use-case.js";
import { findMyCasesByTypeUseCase } from "../use-cases/find-my-cases-by-type.use-case.js";
import { createCaseListByTypeViewModel } from "../view-models/case-list-by-type.view-model.js";

const findCasesForView = {
  [MY_CASES_VIEW]: findMyCasesByTypeUseCase,
};

export const listCasesByTypeRoute = {
  method: "GET",
  path: "/case-types/{caseType}/cases",
  async handler(request, h) {
    const { caseType } = request.params;
    const view = resolveCaseListView(request.query);

    if ("search" in request.query && !request.query.search) {
      const path = createCaseTypeCasesPath(caseType);
      return h.redirect(view ? `${path}?view=${view}` : path);
    }

    const assignedCaseId = getFlashValue(request, "assignedCaseId");
    if (assignedCaseId) {
      logger.info(`Assigned user to case ${assignedCaseId}`);
    }

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const findCases = findCasesForView[view] ?? findCasesByTypeUseCase;
    const page = await findCases(authContext, caseType, request.query);

    const viewModel = createCaseListByTypeViewModel({
      page,
      view,
      request,
      caseType,
      assignedCaseId,
    });

    return h.view("pages/case-list-by-type", viewModel);
  },
};
