import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { findHeading } from "./dedupe-heading.js";

export const createDedupeCompareViewModel = ({ page, request }) => {
  const { content } = page.data;
  const { title } = page.data.page;
  const heading = findHeading(content, title);

  return {
    pageTitle: `${heading} \u2013 ${title}`,
    pageHeading: heading,
    header: createHeaderViewModel({ page, request }),
    breadcrumbs: [],
    data: { content },
  };
};
