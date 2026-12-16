import { wreck } from "../../common/wreck.js";

export const findDedupeList = async (authContext, caseType, pageId) => {
  const encodedType = encodeURIComponent(caseType);
  const encodedPageId = encodeURIComponent(pageId);
  const { payload } = await wreck.get(
    `/case-types/${encodedType}/pages/${encodedPageId}`,
    {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
    },
  );

  return payload;
};

export const findDedupeGroup = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  const encodedType = encodeURIComponent(caseType);
  const encodedPageId = encodeURIComponent(pageId);
  const encodedGroupKey = encodeURIComponent(groupKey);
  const { payload } = await wreck.get(
    `/case-types/${encodedType}/pages/${encodedPageId}/groups/${encodedGroupKey}`,
    {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
    },
  );

  return payload;
};
