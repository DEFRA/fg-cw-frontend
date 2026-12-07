import { logger } from "../../common/logger.js";
import { findByCaseType } from "../repositories/case.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";
import { toCaseListCriteria } from "./to-case-list-criteria.js";

export const findCasesByTypeUseCase = async (
  authContext,
  caseType,
  query = {},
) => {
  logger.info(`Finding cases for type ${caseType}`);

  try {
    return await findByCaseType(
      authContext,
      caseType,
      toCaseListCriteria(query),
    );
  } catch (error) {
    throw mapCaseTypeError(error, caseType);
  }
};
