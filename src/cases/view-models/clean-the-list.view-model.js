import { createHeaderViewModel } from "../../common/view-models/header.view-model.js";
import { validateComponents } from "../views/components/dynamic-content/validate-components.js";

// Every Clean the list page is a list of components from the backend, so
// one template renders them all. The components are checked against the
// allow-list before rendering: an unknown component, raw HTML or an event
// handler attribute fails the page rather than reaching the browser.
export const cleanTheListTemplate = "pages/configured-page";

export const createCleanTheListViewModel = ({ page, request }) => {
  validateComponents(page.data.components, request.logger);
  return {
    pageTitle: page.data.title,
    header: createHeaderViewModel({ page, request }),
    errorList: page.data.errorList,
    data: page.data,
  };
};
