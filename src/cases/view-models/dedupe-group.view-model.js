import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { createCaseTypeViewLinks } from "./case-type-page-links.js";
import { NOT_ASSIGNED, toContainerCells } from "./dedupe-table.js";

const findHeading = (header, fallback) =>
  header.find(({ component }) => component === "heading")?.text ?? fallback;

export const createDedupeGroupViewModel = ({ page, request, caseType }) => {
  const { header, assignedToLabel, table } = page.data;
  const { title } = page.data.page;
  const heading = findHeading(header, title);

  const backLinks = header.filter(({ component }) => component === "back-link");
  const headerContent = header.filter(
    ({ component }) => component !== "back-link",
  );

  return {
    pageTitle: `${heading} \u2013 ${title}`,
    pageHeading: heading,
    header: createHeaderViewModel({ page, request }),
    breadcrumbs: [],
    data: {
      viewLinks: createCaseTypeViewLinks({
        caseType,
        pages: [page.data.page],
        activePageId: page.data.page.id,
      }),
      backLinks,
      header: headerContent,
      assignedTo: { label: assignedToLabel, value: NOT_ASSIGNED },
      table: {
        component: "table",
        caption: heading,
        captionClasses: "govuk-visually-hidden",
        head: table.head.map((text) => ({ text })),
        rows: table.rows.map(toContainerCells),
      },
    },
  };
};
