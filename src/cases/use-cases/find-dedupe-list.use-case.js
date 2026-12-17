import { logger } from "../../common/logger.js";
import { findDedupeList } from "../repositories/dedupe.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";

export const findDedupeListUseCase = async (authContext, caseType, pageId) => {
  logger.info(`Finding dedupe list ${pageId} for case type ${caseType}`);

  try {
    const page = await findDedupeList(authContext, caseType, pageId);
    logger.info(
      `Finished: Finding dedupe list ${pageId} for case type ${caseType}`,
    );
    return page;
  } catch (error) {
    throw mapCaseTypeError(error, caseType, pageId);
  }
};
