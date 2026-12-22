import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { findHeading } from "./dedupe-heading.js";

// The page opens in a new tab, so its title names the group to tell the tabs
// apart. A group key is its encoded values joined by "_".
const toGroupName = (groupKey) =>
  groupKey.split("_").map(decodeURIComponent).join(", ");

export const createDedupeCompareViewModel = ({ page, request }) => {
  const { content } = page.data;
  const { title } = page.data.page;
  const heading = findHeading(content, title);
  const groupName = toGroupName(request.params.groupKey);

  return {
    pageTitle: `${heading} \u2013 ${groupName} \u2013 ${title}`,
    pageHeading: heading,
    header: createHeaderViewModel({ page, request }),
    breadcrumbs: [],
    data: { content },
  };
};
