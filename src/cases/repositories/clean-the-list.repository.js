import { wreck } from "../../common/wreck.js";

const headers = (authContext) => ({
  authorization: `Bearer ${authContext.token}`,
});

const encode = encodeURIComponent;
const typePath = (caseType) => `/types/${encode(caseType)}`;
const pagePath = ({ caseType, pageKey }) =>
  `${typePath(caseType)}/pages/${encode(pageKey)}`;
const issuePath = (identity) =>
  `${pagePath(identity)}/issues/${encode(identity.issueKey)}`;

const get = async (authContext, path) =>
  (await wreck.get(path, { headers: headers(authContext) })).payload;

// The backend answers a refused change with the page to show again, so a
// 400 or 409 is returned to the caller rather than thrown.
const post = async (authContext, path, payload) => {
  try {
    return (await wreck.post(path, { headers: headers(authContext), payload }))
      .payload;
  } catch (error) {
    const status = error.output?.statusCode;
    if ((status === 400 || status === 409) && error.data?.payload?.data) {
      return { status, page: error.data.payload };
    }
    throw error;
  }
};

export const findCaseTypeNavigation = (authContext, caseType) =>
  get(authContext, `${typePath(caseType)}/navigation`);

export const findCleanTheList = (authContext, identity) =>
  get(authContext, pagePath(identity));

export const findIssue = (authContext, identity) =>
  get(authContext, issuePath(identity));

export const findIssueForm = (authContext, identity) =>
  get(authContext, `${issuePath(identity)}/${encode(identity.action)}`);

export const updateIssue = (authContext, identity, payload) =>
  post(
    authContext,
    `${issuePath(identity)}/${encode(identity.action)}`,
    payload,
  );

export const findAssignIssues = (authContext, identity, issues) => {
  const query = new URLSearchParams(issues.map((issue) => ["issue", issue]));
  return get(authContext, `${pagePath(identity)}/assignments?${query}`);
};

export const assignIssues = (authContext, identity, payload) =>
  post(authContext, `${pagePath(identity)}/assignments`, payload);
