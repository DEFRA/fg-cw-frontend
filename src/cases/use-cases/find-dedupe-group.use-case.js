import { logger } from "../../common/logger.js";
import { findDedupeGroup } from "../repositories/dedupe.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";

export const findDedupeGroupUseCase = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  logger.info(
    `Finding dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
  );

  try {
    const page = await findDedupeGroup(authContext, caseType, pageId, groupKey);
    logger.info(
      `Finished: Finding dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
    );
    return page;
  } catch (error) {
    throw mapCaseTypeError(error, caseType, pageId, groupKey);
  }
};
