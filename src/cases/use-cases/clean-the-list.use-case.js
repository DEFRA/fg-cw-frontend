import {
  assignIssues,
  findAssignIssues,
  findCaseTypeNavigation,
  findCleanTheList,
  findIssue,
  findIssueForm,
  updateIssue,
} from "../repositories/clean-the-list.repository.js";

// Clean the list is a backend for frontend: these pass identities and form
// values through unchanged and return the backend's page model.

export const findCaseTypeNavigationUseCase = (authContext, caseType) =>
  findCaseTypeNavigation(authContext, caseType);

export const findCleanTheListUseCase = (authContext, identity) =>
  findCleanTheList(authContext, identity);

export const findIssueUseCase = (authContext, identity) =>
  findIssue(authContext, identity);

export const findIssueFormUseCase = (authContext, identity) =>
  findIssueForm(authContext, identity);

export const updateIssueUseCase = (authContext, identity, form) =>
  updateIssue(authContext, identity, {
    version: form.version,
    ...(identity.action === "contact" && {
      crmId: form.crmId ?? "",
      note: form.note ?? "",
    }),
  });

export const findAssignIssuesUseCase = (authContext, identity, issues) =>
  findAssignIssues(authContext, identity, issues);

export const assignIssuesUseCase = (authContext, identity, form) =>
  assignIssues(authContext, identity, {
    issues: [].concat(form.issue ?? []),
    assigneeId: form.assignee ?? "",
  });
