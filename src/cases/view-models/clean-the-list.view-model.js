import Boom from "@hapi/boom";
import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";

const templates = {
  "clean-the-list": "pages/clean-the-list/summary",
  issue: "pages/clean-the-list/issue",
  "issue-contact": "pages/clean-the-list/contact",
  "issue-complete": "pages/clean-the-list/complete",
  "assign-issues": "pages/clean-the-list/assign",
};

export const cleanTheListTemplate = (page) => {
  const template = templates[page.data.pageType];
  if (!template) throw Boom.notFound("Unknown Clean the list page");
  return template;
};

export const createCleanTheListViewModel = ({ page, request }) => ({
  pageTitle: page.data.title,
  header: createHeaderViewModel({ page, request }),
  errorList: page.data.errorList,
  data: page.data,
});
