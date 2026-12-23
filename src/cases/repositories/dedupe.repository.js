import Boom from "@hapi/boom";
import { statusCodes } from "../../common/status-codes.js";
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

// The key arrives already URI-encoded once (from the group link the backend
// built). It is encoded again here so the backend route parameter decodes it
// back to the same value: browser → frontend route (decodes once) → this
// function (encodes once) → backend route (decodes once) → use case.
const createGroupPath = (caseType, pageId, groupKey) => {
  const encodedType = encodeURIComponent(caseType);
  const encodedPageId = encodeURIComponent(pageId);
  const encodedGroupKey = encodeURIComponent(groupKey);

  return `/case-types/${encodedType}/pages/${encodedPageId}/groups/${encodedGroupKey}`;
};

export const findDedupeGroup = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  const { payload } = await wreck.get(
    createGroupPath(caseType, pageId, groupKey),
    {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
    },
  );

  return payload;
};

export const findDedupeCompare = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  const { payload } = await wreck.get(
    `${createGroupPath(caseType, pageId, groupKey)}/compare`,
    {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
    },
  );

  return payload;
};

// The file is passed on as it arrives, so unlike wreck.get this has to check the
// status itself. An error's body is read to free the connection.
export const downloadDedupeCompareCsv = async (
  authContext,
  caseType,
  pageId,
  groupKey,
) => {
  const path = `${createGroupPath(caseType, pageId, groupKey)}/compare.csv`;

  const res = await wreck.request("GET", path, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
  });

  if (res.statusCode >= statusCodes.BAD_REQUEST) {
    await wreck.read(res);
    throw new Boom.Boom(res.statusMessage, { statusCode: res.statusCode });
  }

  return {
    stream: res,
    contentType: res.headers["content-type"],
    contentDisposition: res.headers["content-disposition"],
  };
};
