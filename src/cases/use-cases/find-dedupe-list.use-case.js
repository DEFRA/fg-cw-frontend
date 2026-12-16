import Boom from "@hapi/boom";
import { logger } from "../../common/logger.js";
import { findDedupeList } from "../repositories/dedupe.repository.js";

const errorMap = {
  404: (caseType, pageId) =>
    Boom.notFound(`Page "${pageId}" not found for case type "${caseType}"`),
  403: (caseType, pageId) =>
    Boom.forbidden(
      `You do not have the required roles for page "${pageId}" of case type "${caseType}"`,
    ),
};

const mapDedupeListError = (error, caseType, pageId) => {
  const factory = errorMap[error.output?.statusCode];
  return factory ? factory(caseType, pageId) : error;
};

export const findDedupeListUseCase = async (authContext, caseType, pageId) => {
  logger.info(`Finding dedupe list ${pageId} for case type ${caseType}`);

  try {
    return await findDedupeList(authContext, caseType, pageId);
  } catch (error) {
    throw mapDedupeListError(error, caseType, pageId);
  }
};
