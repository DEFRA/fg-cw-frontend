import { findDedupeCompareUseCase } from "../use-cases/find-dedupe-compare.use-case.js";
import { createDedupeCompareViewModel } from "../view-models/dedupe-compare.view-model.js";

export const dedupeCompareRoute = {
  method: "GET",
  path: "/case-types/{caseType}/{pageId}/groups/{groupKey}/compare",
  async handler(request, h) {
    const { caseType, pageId, groupKey } = request.params;

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const page = await findDedupeCompareUseCase(
      authContext,
      caseType,
      pageId,
      groupKey,
    );

    const viewModel = createDedupeCompareViewModel({ page, request });

    return h.view("pages/dedupe-compare", viewModel);
  },
};
