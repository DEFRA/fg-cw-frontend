import { createCaseTypeCasesPath } from "../../common/helpers/case-type-paths.js";
import { createCaseListViewModel } from "./case-list.view-model.js";
import { createCaseTypeViewLinks } from "./case-type-page-links.js";

const toUnlinkedCaseTypeRow = (row) => ({
  ...row,
  caseType: { text: row.caseType.text },
});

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
  });

  const formAction = createCaseTypeCasesPath(caseType);
  const title = `Cases \u2013 ${caseType}`;

  return {
    pageTitle: title,
    pageHeading: title,
    header: base.header,
    breadcrumbs: base.breadcrumbs,
    data: {
      formAction,
      view: base.data.view,
      viewLinks: createCaseTypeViewLinks({
        caseType,
        pages: page.data.pages,
        view,
        totalCount: page.data.pagination.totalCount,
        search: base.data.searchValue,
      }),
      table: {
        head: base.data.table.head,
        rows: base.data.table.rows.map(toUnlinkedCaseTypeRow),
      },
      pagination: base.data.pagination,
      emptyState: base.data.emptyState,
      searchValue: base.data.searchValue,
      assignedUserSuccessMessage: base.data.assignedUserSuccessMessage,
    },
  };
};
