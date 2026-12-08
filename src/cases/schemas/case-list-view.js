import Boom from "@hapi/boom";

export const MY_CASES_VIEW = "my-cases";

export const resolveCaseListView = (query = {}) => {
  if (!("view" in query)) {
    return undefined;
  }

  if (query.view === MY_CASES_VIEW) {
    return MY_CASES_VIEW;
  }

  throw Boom.notFound("Case list view not found");
};
