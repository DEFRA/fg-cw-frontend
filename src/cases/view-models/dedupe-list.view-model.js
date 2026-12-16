import { createCaseTypeCasesPath } from "../../common/helpers/case-type-paths.js";
import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { viewLinkDefinitions } from "./case-list.view-model.js";
import { createCaseTypePageLinks } from "./case-type-page-links.js";

const NOT_ASSIGNED = "Not assigned";

const createCaseListViewHref = (casesPath, view) =>
  view ? `${casesPath}?${new URLSearchParams({ view })}` : casesPath;

const createViewLinks = (caseType, dedupePage) => {
  const casesPath = createCaseTypeCasesPath(caseType);

  return [
    ...viewLinkDefinitions.map(({ view, text }) => ({
      text,
      href: createCaseListViewHref(casesPath, view),
      active: false,
    })),
    ...createCaseTypePageLinks({
      caseType,
      pages: [dedupePage],
      activePageId: dedupePage.id,
    }),
  ];
};

const toTableRow = (cells) => [
  ...cells.map((items) => ({ component: "container", items })),
  { component: "text", text: NOT_ASSIGNED },
];

export const createDedupeListViewModel = ({ page, request, caseType }) => {
  const { content, table } = page.data;
  const { title } = page.data.page;
  const rows = table.rows.map(toTableRow);

  return {
    pageTitle: `${title} \u2013 ${caseType}`,
    pageHeading: title,
    header: createHeaderViewModel({ page, request }),
    breadcrumbs: [],
    data: {
      description: content.description,
      viewLinks: createViewLinks(caseType, page.data.page),
      table: {
        component: "table",
        caption: title,
        captionClasses: "govuk-visually-hidden",
        head: [...table.head, content.headings.assignee].map((text) => ({
          text,
        })),
        rows,
      },
      emptyMessage: rows.length === 0 ? content.emptyMessage : null,
    },
  };
};
