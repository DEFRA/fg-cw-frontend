import {
  createCaseTypeCasesPath,
  createCaseTypePagePath,
} from "../../common/helpers/case-type-paths.js";
import { createCaseListViewLinks } from "./case-list.view-model.js";

const createCaseTypePageLinks = ({ caseType, pages = [], activePageId }) =>
  pages.map(({ id, title }) => ({
    text: title,
    href: createCaseTypePagePath(caseType, id),
    active: id === activePageId,
  }));

// The tabs for a case type: its case list views, then its pages. A page only
// gets a tab when it is passed in: the case list passes every page it may see,
// but the dedupe pages pass only their own, as their responses do not carry the
// page links yet, so another page's tab is missing there.
export const createCaseTypeViewLinks = ({
  caseType,
  pages,
  activePageId,
  view,
  totalCount,
  search,
}) => [
  ...createCaseListViewLinks({
    path: createCaseTypeCasesPath(caseType),
    search,
    view,
    totalCount,
    listShown: !activePageId,
  }),
  ...createCaseTypePageLinks({ caseType, pages, activePageId }),
];
