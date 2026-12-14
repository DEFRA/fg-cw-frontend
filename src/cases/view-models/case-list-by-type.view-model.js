import { createCaseListViewModel } from "./case-list.view-model.js";

export const createCaseListByTypeViewModel = ({
  page,
  view,
  request,
  caseType,
  assignedCaseId,
}) => {
  const base = createCaseListViewModel({
    page,
    view,
    request,
    assignedCaseId,
    noCasesMessage: "There are no cases for this case type",
    linkCaseType: false,
  });

  const formAction = `/case-types/${encodeURIComponent(caseType)}/cases`;
  const title = `Cases \u2013 ${caseType}`;

  return {
    pageTitle: title,
    pageHeading: title,
    header: base.header,
    breadcrumbs: base.breadcrumbs,
    data: {
      formAction,
      view: base.data.view,
      viewLinks: base.data.viewLinks,
      table: base.data.table,
      pagination: base.data.pagination,
      emptyState: base.data.emptyState,
      searchValue: base.data.searchValue,
      assignedUserSuccessMessage: base.data.assignedUserSuccessMessage,
    },
  };
};
