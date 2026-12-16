import Boom from "@hapi/boom";

const groupOn = (groupKey) => (groupKey ? `group "${groupKey}" on ` : "");

const pageOf = (pageId) => (pageId ? `page "${pageId}" of ` : "");

const notFoundMessage = (caseType, pageId, groupKey) => {
  if (groupKey) {
    return `Group "${groupKey}" not found on page "${pageId}" of case type "${caseType}"`;
  }

  return pageId
    ? `Page "${pageId}" not found for case type "${caseType}"`
    : `Case type "${caseType}" not found`;
};

const errorMap = {
  404: (caseType, pageId, groupKey) =>
    Boom.notFound(notFoundMessage(caseType, pageId, groupKey)),
  403: (caseType, pageId, groupKey) =>
    Boom.forbidden(
      `You do not have the required roles for ${groupOn(groupKey)}${pageOf(pageId)}case type "${caseType}"`,
    ),
};

export const mapCaseTypeError = (error, caseType, pageId, groupKey) => {
  const statusCode = error.output?.statusCode;
  const factory = errorMap[statusCode];
  return factory ? factory(caseType, pageId, groupKey) : error;
};
