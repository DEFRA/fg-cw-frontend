import { setFlashNotification } from "../../common/helpers/flash-helpers.js";
import {
  findPageUseCase,
  submitPageUseCase,
} from "../use-cases/configured-page.use-case.js";
import {
  configuredPageTemplate,
  createConfiguredPageViewModel,
} from "../view-models/configured-page.view-model.js";

// The tab and every page configured below it. The backend owns which pages
// exist; this only passes their path through.
const page = "/case-types/{caseType}/pages/{pageKey}";

const authContext = (request) => ({
  token: request.auth.credentials.token,
  user: request.auth.credentials.user,
});

const render = (h, request, result, status = 200) =>
  h
    .view(
      configuredPageTemplate,
      createConfiguredPageViewModel({ page: result, request }),
    )
    .code(status);

// A file the backend built, such as a group's comparison as CSV.
const sendFile = (h, { filename, contentType, content }) =>
  h
    .response(content)
    .type(contentType)
    .header(
      "content-disposition",
      `attachment; filename="${filename.replace(/[^\w.-]/g, "-")}"`,
    );

// Every response is a page to render, a refused change to render again with
// its status, a file to download, or somewhere to go next, with the
// backend's success message shown once on the page it leads to
// (Post/Redirect/Get).
const respond = (h, request, result) => {
  if (result.download) return sendFile(h, result.download);
  if (result.redirect) {
    if (result.notification) {
      setFlashNotification(request, result.notification);
    }
    return h.redirect(result.redirect);
  }
  if (result.status) return render(h, request, result.page, result.status);
  return render(h, request, result);
};

const identity = (request) => ({
  caseType: request.params.caseType,
  pageKey: request.params.pageKey,
  path: request.params.path ?? "",
});

const view = async (request, h) =>
  respond(
    h,
    request,
    await findPageUseCase(
      authContext(request),
      identity(request),
      request.query,
    ),
  );

export const configuredPageRoutes = [
  { method: "GET", path: page, handler: view },
  { method: "GET", path: `${page}/{path*}`, handler: view },
  {
    method: "POST",
    path: `${page}/{path*}`,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await submitPageUseCase(
          authContext(request),
          identity(request),
          request.payload ?? {},
        ),
      ),
  },
];
