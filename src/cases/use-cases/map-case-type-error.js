import Boom from "@hapi/boom";

const errorMap = {
  404: (caseType) => Boom.notFound(`Case type "${caseType}" not found`),
  403: (caseType) =>
    Boom.forbidden(
      `You do not have the required roles for case type "${caseType}"`,
    ),
};

export const mapCaseTypeError = (error, caseType) => {
  const statusCode = error.output?.statusCode;
  const factory = errorMap[statusCode];
  return factory ? factory(caseType) : error;
};
