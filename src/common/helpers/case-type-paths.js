export const createCaseTypeCasesPath = (caseType) =>
  `/case-types/${encodeURIComponent(caseType)}/cases`;

export const createCaseTypePagePath = (caseType, pageId) =>
  `/case-types/${encodeURIComponent(caseType)}/${encodeURIComponent(pageId)}`;
