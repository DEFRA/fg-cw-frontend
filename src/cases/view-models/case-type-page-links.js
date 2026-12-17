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

// The tabs for a case type: its case list views, then its pages.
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
