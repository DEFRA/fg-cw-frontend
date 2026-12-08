import Boom from "@hapi/boom";
import { logger } from "../../common/logger.js";
import { findByCaseType } from "../repositories/case.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";
import { toCaseListCriteria } from "./to-case-list-criteria.js";

export const findMyCasesByTypeUseCase = async (
  authContext,
  caseType,
  query = {},
) => {
  const assignedUserId = authContext.user?.id;
  if (!assignedUserId) {
    throw Boom.unauthorized("No user id in session");
  }

  logger.info(`Finding my cases for type ${caseType}`);

  try {
    return await findByCaseType(authContext, caseType, {
      ...toCaseListCriteria(query),
      assignedUserId,
    });
  } catch (error) {
    throw mapCaseTypeError(error, caseType);
  }
};
