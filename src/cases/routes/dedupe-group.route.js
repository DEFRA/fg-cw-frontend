import { findDedupeGroupUseCase } from "../use-cases/find-dedupe-group.use-case.js";
import { createDedupeGroupViewModel } from "../view-models/dedupe-group.view-model.js";

export const dedupeGroupRoute = {
  method: "GET",
  path: "/case-types/{caseType}/{pageId}/groups/{groupKey}",
  async handler(request, h) {
    const { caseType, pageId, groupKey } = request.params;

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const page = await findDedupeGroupUseCase(
      authContext,
      caseType,
      pageId,
      groupKey,
    );

    const viewModel = createDedupeGroupViewModel({ page, request, caseType });

    return h.view("pages/dedupe-group", viewModel);
  },
};
