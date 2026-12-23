import { logger } from "../../common/logger.js";
import { downloadDedupeCompareCsv } from "../repositories/dedupe.repository.js";
import { mapCaseTypeError } from "./map-case-type-error.js";

export const downloadDedupeCompareUseCase = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  logger.info(
    `Downloading the CSV comparison of dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
  );

  try {
    const result = await downloadDedupeCompareCsv(
      authContext,
      caseType,
      pageId,
      groupKey,
    );
    logger.info(
      `Finished: Downloading the CSV comparison of dedupe group ${groupKey} on page ${pageId} for case type ${caseType}`,
    );
    return result;
  } catch (error) {
    throw mapCaseTypeError(error, caseType, pageId, groupKey);
  }
};
