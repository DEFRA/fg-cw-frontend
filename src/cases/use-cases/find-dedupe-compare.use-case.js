import { logger } from "../../common/logger.js";
import { findDedupeCompare } from "../repositories/dedupe.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";

export const findDedupeCompareUseCase = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  logger.info(
    `Finding the comparison of dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
  );

  try {
    const page = await findDedupeCompare(
      authContext,
      caseType,
      pageId,
      groupKey,
    );
    logger.info(
      `Finished: Finding the comparison of dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
    );
    return page;
  } catch (error) {
    throw mapCaseTypeError(error, caseType, pageId, groupKey);
  }
};
