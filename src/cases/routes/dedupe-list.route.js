import { findDedupeListUseCase } from "../use-cases/find-dedupe-list.use-case.js";
import { createDedupeListViewModel } from "../view-models/dedupe-list.view-model.js";

export const dedupeListRoute = {
  method: "GET",
  path: "/case-types/{caseType}/{pageId}",
  async handler(request, h) {
    const { caseType, pageId } = request.params;

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const page = await findDedupeListUseCase(authContext, caseType, pageId);

    const viewModel = createDedupeListViewModel({ page, request, caseType });

    return h.view("pages/dedupe-list", viewModel);
  },
};
