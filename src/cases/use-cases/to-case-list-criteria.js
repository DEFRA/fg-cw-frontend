const criteriaFields = [
  "search",
  "caseRef",
  "workflowCode",
  "createdAt",
  "cursor",
  "direction",
];

export const toCaseListCriteria = (query = {}) =>
  Object.fromEntries(
    criteriaFields
      .filter((field) => query[field] !== undefined)
      .map((field) => [field, query[field]]),
  );
