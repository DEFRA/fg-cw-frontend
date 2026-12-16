import { createCaseTypePagePath } from "../../common/helpers/case-type-paths.js";

export const createCaseTypePageLinks = ({
  caseType,
  pages = [],
  activePageId,
}) =>
  pages.map(({ id, title }) => ({
    text: title,
    href: createCaseTypePagePath(caseType, id),
    active: id === activePageId,
  }));
