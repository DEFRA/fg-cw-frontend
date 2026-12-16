import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { createCaseTypeViewLinks } from "./case-type-page-links.js";

export const NOT_ASSIGNED = "Not assigned";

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
      viewLinks: createCaseTypeViewLinks({
        caseType,
        pages: [page.data.page],
        activePageId: page.data.page.id,
      }),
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
