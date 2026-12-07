import { getFlashValue } from "../../common/helpers/flash-helpers.js";
import { logger } from "../../common/logger.js";
import {
  MY_CASES_VIEW,
  resolveCaseListView,
} from "../schemas/case-list-view.js";
import { findAllCasesUseCase } from "../use-cases/find-all-cases.use-case.js";
import { findMyCasesUseCase } from "../use-cases/find-my-cases.use-case.js";
import { createCaseListViewModel } from "../view-models/case-list.view-model.js";

const findCasesForView = {
  [MY_CASES_VIEW]: findMyCasesUseCase,
};

export const listCasesRoute = {
  method: "GET",
  path: "/cases",
  async handler(request, h) {
    const view = resolveCaseListView(request.query);

    if ("search" in request.query && !request.query.search) {
      return h.redirect(view ? `/cases?view=${view}` : "/cases");
    }

    const assignedCaseId = getFlashValue(request, "assignedCaseId");
    if (assignedCaseId) {
      logger.info(`Assigned user to case ${assignedCaseId}`);
    }

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const findCases = findCasesForView[view] ?? findAllCasesUseCase;
    const page = await findCases(authContext, request.query);

    const viewModel = createCaseListViewModel({
      page,
      view,
      request,
      assignedCaseId,
    });

    return h.view("pages/case-list", viewModel);
  },
};
