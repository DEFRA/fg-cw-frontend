import {
  findCaseTypeNavigation,
  findPage,
  submitPage,
} from "../repositories/configured-page.repository.js";

// Configured pages are a backend for frontend: these pass the page's path and
// form values through unchanged and return the backend's page model. Which
// pages exist, and what each does, is the backend's configuration.

export const findCaseTypeNavigationUseCase = (authContext, caseType) =>
  findCaseTypeNavigation(authContext, caseType);

export const findPageUseCase = (authContext, identity, query) =>
  findPage(authContext, identity, query);

// Only the fields a configured page can post; the CSRF token stays here.
const fields = ["version", "command", "crmId", "note", "issue", "assignee"];

export const submitPageUseCase = (authContext, identity, form) =>
  submitPage(
    authContext,
    identity,
    Object.fromEntries(
      fields
        .filter((name) => form[name] !== undefined)
        .map((name) => [name, form[name]]),
    ),
  );
