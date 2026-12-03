import { setFlashNotification } from "../../common/helpers/flash-helpers.js";
import {
  assignIssuesUseCase,
  findAssignIssuesUseCase,
  findCleanTheListUseCase,
  findIssueFormUseCase,
  findIssueUseCase,
  updateIssueUseCase,
} from "../use-cases/clean-the-list.use-case.js";
import {
  cleanTheListTemplate,
  createCleanTheListViewModel,
} from "../view-models/clean-the-list.view-model.js";

const page = "/case-types/{caseType}/pages/{pageKey}";
const issue = `${page}/issues/{issueKey}`;

const authContext = (request) => ({
  token: request.auth.credentials.token,
  user: request.auth.credentials.user,
});

const render = (h, request, result, status = 200) =>
  h
    .view(
      cleanTheListTemplate(result),
      createCleanTheListViewModel({ page: result, request }),
    )
    .code(status);

// Every response is either a page to render, a refused change to render
// again with its status, or somewhere to go next, with the backend's success
// message shown once on the page it leads to (Post/Redirect/Get).
const respond = (h, request, result) => {
  if (result.redirect) {
    if (result.notification) {
      setFlashNotification(request, result.notification);
    }
    return h.redirect(result.redirect);
  }
  if (result.status) return render(h, request, result.page, result.status);
  return render(h, request, result);
};

export const cleanTheListRoutes = [
  {
    method: "GET",
    path: page,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await findCleanTheListUseCase(authContext(request), request.params),
      ),
  },
  {
    method: "GET",
    path: issue,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await findIssueUseCase(authContext(request), request.params),
      ),
  },
  {
    method: "GET",
    path: `${issue}/{action}`,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await findIssueFormUseCase(authContext(request), request.params),
      ),
  },
  {
    method: "POST",
    path: `${issue}/{action}`,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await updateIssueUseCase(
          authContext(request),
          request.params,
          request.payload ?? {},
        ),
      ),
  },
  {
    method: "GET",
    path: `${page}/assign`,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await findAssignIssuesUseCase(
          authContext(request),
          request.params,
          [].concat(request.query.issue ?? []),
        ),
      ),
  },
  {
    method: "POST",
    path: `${page}/assign`,
    handler: async (request, h) =>
      respond(
        h,
        request,
        await assignIssuesUseCase(
          authContext(request),
          request.params,
          request.payload ?? {},
        ),
      ),
  },
];
