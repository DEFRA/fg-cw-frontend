import { downloadDedupeCompareUseCase } from "../use-cases/download-dedupe-compare.use-case.js";

export const downloadDedupeCompareRoute = {
  method: "GET",
  path: "/case-types/{caseType}/{pageId}/groups/{groupKey}/compare.csv",
  async handler(request, h) {
    const { caseType, pageId, groupKey } = request.params;

    const authContext = {
      token: request.auth.credentials.token,
      user: request.auth.credentials.user,
    };

    const { stream, contentType, contentDisposition } =
      await downloadDedupeCompareUseCase(
        authContext,
        caseType,
        pageId,
        groupKey,
      );

    // Only the headers set here go to the browser, not the rest of the backend's.
    return h
      .response(stream)
      .passThrough(false)
      .type(contentType)
      .header("content-disposition", contentDisposition);
  },
};
