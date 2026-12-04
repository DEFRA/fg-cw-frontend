import { wreck } from "../../common/wreck.js";

const headers = (authContext) => ({
  authorization: `Bearer ${authContext.token}`,
});

const encode = encodeURIComponent;
const typePath = (caseType) => `/types/${encode(caseType)}`;

// The backend resolves the path below the tab against the case type's
// configured pages, so it is passed through segment by segment.
const pagePath = ({ caseType, pageKey, path }) =>
  [
    `${typePath(caseType)}/pages/${encode(pageKey)}`,
    ...(path ? path.split("/").filter(Boolean).map(encode) : []),
  ].join("/");

const withQuery = (path, query = {}) => {
  const params = new URLSearchParams(
    Object.entries(query).flatMap(([name, value]) =>
      [].concat(value).map((item) => [name, item]),
    ),
  );
  return params.size ? `${path}?${params}` : path;
};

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

export const findPage = (authContext, identity, query) =>
  get(authContext, withQuery(pagePath(identity), query));

export const submitPage = (authContext, identity, payload) =>
  post(authContext, pagePath(identity), payload);
