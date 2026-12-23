import { config } from "../common/config.js";
import { editComponentsRoute } from "../temp/routes/edit-components.route.js";
import { viewComponentsRoute } from "../temp/routes/get-components.route.js";
import { updateComponentsRoute } from "../temp/routes/update-components.route.js";
import { agreementsProxyRoutes } from "./routes/agreements-proxy.route.js";
import { assignUserToCaseRoute } from "./routes/assign-user/assign-user-to-case.route.js";
import { viewAssignUserToCaseRoute } from "./routes/assign-user/view-assign-user-to-case.route.js";
import {
  confirmStageOutcomeRoute,
  viewConfirmStageOutcomeRoute,
} from "./routes/confirm-stage-outcome.route.js";
import { dedupeCompareRoute } from "./routes/dedupe-compare.route.js";
import { dedupeGroupRoute } from "./routes/dedupe-group.route.js";
import { dedupeListRoute } from "./routes/dedupe-list.route.js";
import { downloadDedupeCompareRoute } from "./routes/download-dedupe-compare.route.js";
import { getSecretWorkflowRoute } from "./routes/get-secret-workflow.route.js";
import { getSecretRoute } from "./routes/get-secret.route.js";
import { listCasesByTypeRoute } from "./routes/list-cases-by-type.route.js";
import { listCasesRoute } from "./routes/list-cases.route.js";
import { listTasksRoute } from "./routes/list-tasks.route.js";
import { createNoteRoute } from "./routes/notes/create-note.route.js";
import { newNoteRoute } from "./routes/notes/new-note.route.js";
import { viewNotesRoute } from "./routes/notes/view-notes.route.js";
import { pageActionRoute } from "./routes/page-action.route.js";
import { reportRoute } from "./routes/report.route.js";
import { viewCaseTabRoute } from "./routes/tabs/view-case-tab.route.js";
import { updateStageOutcomeRoute } from "./routes/update-stage-outcome.route.js";
import { updateTaskStatusRoute } from "./routes/update-task-status.route.js";
import { viewTaskRoute } from "./routes/view-task.route.js";
import { timelineRoute } from "./routes/view-timeline.route.js";

export const cases = {
  plugin: {
    name: "cases",
    register(server) {
      const routes = [
        ...agreementsProxyRoutes,
        listCasesByTypeRoute,
        dedupeListRoute,
        dedupeGroupRoute,
        dedupeCompareRoute,
        downloadDedupeCompareRoute,
        listCasesRoute,
        reportRoute,
        pageActionRoute,
        viewNotesRoute,
        newNoteRoute,
        createNoteRoute,
        timelineRoute,
        listTasksRoute,
        viewTaskRoute,
        updateTaskStatusRoute,
        updateStageOutcomeRoute,
        viewConfirmStageOutcomeRoute,
        confirmStageOutcomeRoute,
        getSecretRoute,
        getSecretWorkflowRoute,
        viewAssignUserToCaseRoute,
        assignUserToCaseRoute,
        viewCaseTabRoute,
      ];

      if (config.get("isComponentEditorEnabled")) {
        routes.push(
          viewComponentsRoute,
          editComponentsRoute,
          updateComponentsRoute,
        );
      }

      server.route(routes);
    },
  },
};
