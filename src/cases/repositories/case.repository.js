import { isUnprocessable } from "../../common/helpers/validation-helpers.js";
import { wreck } from "../../common/wreck.js";

export const findAll = async (authContext, criteria) => {
  const params = criteria ? `?${new URLSearchParams(criteria)}` : "";
  const { payload } = await wreck.get(`/cases${params}`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
  });

  return payload;
};

export const findByCaseType = async (authContext, caseType, criteria) => {
  const params = criteria ? `?${new URLSearchParams(criteria)}` : "";
  const encodedType = encodeURIComponent(caseType);
  const { payload } = await wreck.get(`/types/${encodedType}/cases${params}`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
  });

  return payload;
};

export const findById = async (authContext, caseId, tabId = null) => {
  const qs = tabId ? `?tabId=${tabId}` : "";
  const { payload } = await wreck.get(`/cases/${caseId}${qs}`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
  });
  return payload;
};

export const findTabById = async (authContext, caseId, tabId, queryString) => {
  const qs = queryString ? `?${queryString}` : "";
  const { payload } = await wreck.get(`/cases/${caseId}/tabs/${tabId}${qs}`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
    timeout: 10000,
  });
  return payload;
};

export const updateTaskStatus = async (
  authContext,
  { caseId, taskGroupCode, taskCode, value, completed, comment = null },
) => {
  await wreck.patch(
    `/cases/${caseId}/task-groups/${taskGroupCode}/tasks/${taskCode}/value`,
    {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
      payload: {
        value,
        completed,
        comment: comment === "" ? null : comment,
      },
    },
  );
};

export const completeStage = async (authContext, caseId) => {
  await wreck.post(`/cases/${caseId}/stage`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
  });
};

// The backend refuses an outcome it can't complete with a 422 whose message is
// written for the caseworker, such as an email that can't be sent. That comes
// back as a refusal, with the message as its reason when the body has one. Any
// other error is thrown.
export const updateStageOutcome = async (
  authContext,
  { caseId, ...payload },
) => {
  try {
    await wreck.patch(`/cases/${caseId}/stage/outcome`, {
      headers: {
        authorization: `Bearer ${authContext.token}`,
      },
      payload,
    });

    return { refused: false };
  } catch (error) {
    if (!isUnprocessable(error)) {
      throw error;
    }

    return { refused: true, reason: readMessage(error.data?.payload) };
  }
};

// Wreck parses a JSON body. One it didn't parse arrives as a buffer, and may
// not be JSON at all.
const readMessage = (payload) => {
  try {
    const body = Buffer.isBuffer(payload)
      ? JSON.parse(payload.toString())
      : payload;

    return typeof body?.message === "string" && body.message !== ""
      ? body.message
      : null;
  } catch {
    return null;
  }
};

export const assignUserToCase = async (
  authContext,
  { caseId, assignedUserId, notes },
) => {
  await wreck.patch(`/cases/${caseId}/assigned-user`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
    payload: { assignedUserId, notes },
  });
};

export const addNoteToCase = async (authContext, { caseId, text }) => {
  await wreck.post(`/cases/${caseId}/notes`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
    payload: { text },
  });
};

export const triggerPageAction = async (
  authContext,
  { caseId, actionCode },
) => {
  const { res, payload } = await wreck.post(`/cases/${caseId}/page-action`, {
    headers: {
      authorization: `Bearer ${authContext.token}`,
    },
    payload: { actionCode },
    timeout: 10000,
  });
  return { res, payload };
};
