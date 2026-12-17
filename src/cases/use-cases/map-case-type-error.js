import Boom from "@hapi/boom";

const pageOf = (pageId) => (pageId ? `page "${pageId}" of ` : "");

const errorMap = {
  404: (caseType, pageId) =>
    Boom.notFound(
      pageId
        ? `Page "${pageId}" not found for case type "${caseType}"`
        : `Case type "${caseType}" not found`,
    ),
  403: (caseType, pageId) =>
    Boom.forbidden(
      `You do not have the required roles for ${pageOf(pageId)}case type "${caseType}"`,
    ),
};

export const mapCaseTypeError = (error, caseType, pageId) => {
  const statusCode = error.output?.statusCode;
  const factory = errorMap[statusCode];
  return factory ? factory(caseType, pageId) : error;
};
