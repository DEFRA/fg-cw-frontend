import hapi from "@hapi/hapi";
import yar from "@hapi/yar";
import { load } from "cheerio";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { nunjucks } from "../../common/nunjucks/nunjucks.js";
import { flashContext } from "../../server/plugins/flash-context.js";
import {
  findPageUseCase,
  submitPageUseCase,
} from "../use-cases/configured-page.use-case.js";
import { configuredPageRoutes } from "./configured-page.route.js";

vi.mock("../use-cases/configured-page.use-case.js");
vi.mock("../../common/view-models/header.view-model.js");

const page = "/case-types/water-management/pages/clean-the-list";
const issue = `${page}/issues/eyJzYmkiOiIxIn0`;
const auth = { credentials: { token: "token" }, strategy: "session" };
const navigation = {
  label: "Case lists",
  items: [
    { id: "cases", text: "Cases", href: "/case-types/water-management/cases" },
    { id: "clean-the-list", text: "Clean the list", href: page, current: true },
  ],
};
const text = ($, selector) => $(selector).text().replace(/\s+/g, " ").trim();

describe("configuredPageRoutes", () => {
  let server;

  beforeAll(async () => {
    server = hapi.server();
    server.route(configuredPageRoutes);
    await server.register([
      nunjucks,
      flashContext,
      {
        plugin: yar,
        options: {
          name: "session",
          storeBlank: false,
          cookieOptions: {
            password: "a-test-password-that-is-at-least-32-characters",
            isSecure: false,
          },
        },
      },
    ]);
    await server.initialize();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("renders the list the backend sends, with bulk reassign", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Clean the list",
        navigation,
        errorList: [],
        components: [
          { component: "heading", level: 1, size: "l", text: "Clean the list" },
          { component: "paragraph", text: "0 of 1 issues completed." },
          {
            component: "form",
            id: "assign-issues",
            method: "GET",
            formAction: `${page}/assign`,
            hiddenFields: [],
            components: [{ component: "button", text: "Reassign issues" }],
          },
          {
            component: "table",
            caption: "Clean the list",
            captionClasses: "govuk-visually-hidden",
            head: [{ text: "Reassign" }, { text: "Issue" }, { text: "Status" }],
            rows: [
              [
                {
                  component: "checkbox",
                  id: "issue-1",
                  name: "issue",
                  form: "assign-issues",
                  value: "eyJzYmkiOiIxIn0",
                  label: "Select SBI 1",
                },
                {
                  component: "container",
                  items: [
                    { component: "url", text: "SBI 1", href: issue },
                    { component: "hint", text: "2 applications, £100" },
                  ],
                },
                { component: "status", text: "Not started", colour: "blue" },
              ],
            ],
          },
        ],
      },
    });

    const { statusCode, result } = await server.inject({
      method: "GET",
      url: page,
      auth,
    });

    expect(statusCode).toBe(200);
    const $ = load(result);
    expect(text($, "h1")).toBe("Clean the list");
    expect($("[aria-current=page]").attr("href")).toBe(page);
    expect(
      $("th")
        .map((_i, th) => $(th).text().trim())
        .get(),
    ).toEqual(["Reassign", "Issue", "Status"]);
    expect($("input[name=issue]").attr("form")).toBe("assign-issues");
    expect($("form#assign-issues").attr("action")).toBe(`${page}/assign`);
    expect(text($, "tbody td:nth-child(2)")).toBe("SBI 1 2 applications, £100");
    expect($(".govuk-tag--blue").text().trim()).toBe("Not started");
  });

  it("renders an issue's configured table and its form action", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "SBI 1",
        navigation,
        backLink: { href: page, text: "Back to clean the list" },
        errorList: [],
        components: [
          {
            component: "heading",
            level: 1,
            size: "l",
            items: [
              { component: "text", text: "SBI 1:" },
              { component: "status", text: "Not started", colour: "blue" },
            ],
          },
          { component: "paragraph", text: "Elmwood Land Co" },
          {
            component: "table",
            head: [{ text: "Case ID" }, { text: "Items" }],
            rows: [
              [
                { component: "url", text: "WM-1", href: "/cases/abc" },
                {
                  component: "container",
                  items: [
                    {
                      component: "paragraph",
                      classes: "govuk-body govuk-!-margin-bottom-1",
                      items: [
                        {
                          component: "text",
                          text: "Reservoir: ",
                          classes: "govuk-!-font-weight-bold",
                        },
                        { component: "text", text: "Lined" },
                      ],
                    },
                  ],
                },
              ],
            ],
          },
          {
            component: "form",
            formAction: issue,
            hiddenFields: [{ name: "version", value: "2" }],
            components: [
              {
                component: "container",
                classes: "govuk-button-group",
                items: [
                  {
                    component: "button",
                    text: "Set to In progress",
                    name: "command",
                    value: "start",
                  },
                  {
                    component: "button",
                    text: "Contact customer",
                    href: `${issue}/contact`,
                    classes: "govuk-button--secondary",
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const { result } = await server.inject({ method: "GET", url: issue, auth });

    const $ = load(result);
    expect(text($, "h1")).toBe("SBI 1: Not started");
    expect(text($, "tbody td:nth-child(2)")).toBe("Reservoir: Lined");
    expect($("a.govuk-back-link").attr("href")).toBe(page);
    expect($("form").attr("action")).toBe(issue);
    expect($("form button").attr("name")).toBe("command");
    expect($("form button").val()).toBe("start");
    expect($("input[name=version]").val()).toBe("2");
    expect($("a.govuk-button--secondary").attr("href")).toBe(
      `${issue}/contact`,
    );
  });

  it("redirects where the backend says after a change", async () => {
    submitPageUseCase.mockResolvedValue({ redirect: issue });

    const { statusCode, headers } = await server.inject({
      method: "POST",
      url: issue,
      payload: { version: "0", command: "start" },
      auth,
    });

    expect(statusCode).toBe(302);
    expect(headers.location).toBe(issue);
    expect(submitPageUseCase).toHaveBeenCalledWith(
      { token: "token", user: undefined },
      {
        caseType: "water-management",
        pageKey: "clean-the-list",
        path: "issues/eyJzYmkiOiIxIn0",
      },
      { version: "0", command: "start" },
    );
  });

  // A dedupe page sends no success messages (as in the prototype), but a
  // configured page that does gets one flash after its redirect.
  it("shows a success message the backend sends once after a redirect", async () => {
    submitPageUseCase.mockResolvedValue({
      redirect: page,
      notification: {
        variant: "success",
        title: "Issue completed",
        text: "SBI 1 has been completed",
      },
    });
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Clean the list",
        navigation,
        errorList: [],
        components: [{ component: "paragraph", text: "None" }],
      },
    });

    const posted = await server.inject({
      method: "POST",
      url: `${issue}/complete`,
      payload: { version: "1" },
      auth,
    });
    const cookie = posted.headers["set-cookie"][0].split(";")[0];
    const first = await server.inject({
      method: "GET",
      url: page,
      auth,
      headers: { cookie },
    });
    const again = await server.inject({
      method: "GET",
      url: page,
      auth,
      headers: {
        cookie: first.headers["set-cookie"]?.[0].split(";")[0] ?? cookie,
      },
    });

    expect(posted.headers.location).toBe(page);
    expect(text(load(first.result), ".govuk-notification-banner")).toContain(
      "SBI 1 has been completed",
    );
    expect(load(again.result)(".govuk-notification-banner").length).toBe(0);
  });

  it("shows a refused contact again with the backend's error", async () => {
    submitPageUseCase.mockResolvedValue({
      status: 400,
      page: {
        header: { navItems: [] },
        data: {
          title: "Contact customer",
          backLink: { href: issue, text: "Back" },
          errorList: [{ text: "Enter the CRM ID", href: "#crmId" }],
          components: [
            {
              component: "text",
              text: "SBI 1: Elmwood Land Co",
              classes: "govuk-caption-l",
            },
            { component: "heading", size: "l", text: "Contact customer" },
            {
              component: "form",
              formAction: `${issue}/contact`,
              hiddenFields: [{ name: "version", value: "1" }],
              components: [
                {
                  component: "text-input",
                  id: "crmId",
                  name: "crmId",
                  label: { text: "CRM ID" },
                  value: "",
                  errorMessage: { text: "Enter the CRM ID" },
                },
                {
                  component: "textarea",
                  id: "note",
                  name: "note",
                  label: { text: "Note (optional)" },
                  value: "Kept",
                },
                { component: "button", text: "Confirm" },
              ],
            },
          ],
        },
      },
    });

    const { statusCode, result } = await server.inject({
      method: "POST",
      url: `${issue}/contact`,
      payload: { version: "1", crmId: "" },
      auth,
    });

    expect(statusCode).toBe(400);
    const $ = load(result);
    expect(text($, ".govuk-error-summary")).toContain("Enter the CRM ID");
    expect($("#crmId-error").length).toBe(1);
    expect($("textarea#note").val()).toBe("Kept");
    expect($(".govuk-grid-column-two-thirds form").length).toBe(1);
  });

  it("marks the caseworker select for the autocomplete", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Assign issue",
        errorList: [],
        components: [
          {
            component: "form",
            formAction: `${page}/assign`,
            hiddenFields: [{ name: "issue", value: "eyJzYmkiOiIxIn0" }],
            components: [
              {
                component: "select",
                id: "assignee",
                name: "assignee",
                label: { text: "Caseworker" },
                autocomplete: true,
                placeholder: "Start typing a caseworker name",
                items: [
                  { value: "", text: "" },
                  { value: "u1", text: "Alex Morgan" },
                ],
              },
            ],
          },
        ],
      },
    });

    const { result } = await server.inject({
      method: "GET",
      url: `${page}/assign?issue=eyJzYmkiOiIxIn0`,
      auth,
    });

    const $ = load(result);
    expect($("select#assignee").attr("data-module")).toBe("app-autocomplete");
    expect($("select#assignee").attr("data-placeholder")).toBe(
      "Start typing a caseworker name",
    );
    expect($("input[name=issue]").val()).toBe("eyJzYmkiOiIxIn0");
  });

  it("renders the backend's paging links", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Clean the list",
        navigation,
        errorList: [],
        components: [
          {
            component: "pagination",
            next: { href: `${page}?page=2` },
            items: [
              { number: 1, href: page, current: true },
              { number: 2, href: `${page}?page=2`, current: false },
            ],
          },
        ],
      },
    });

    const { result } = await server.inject({
      method: "GET",
      url: page,
      auth,
    });

    const $ = load(result);
    expect($(".govuk-pagination__next a").attr("href")).toBe(`${page}?page=2`);
    expect($("[aria-current=page]").last().text().trim()).toBe("1");
  });

  it("refuses a page with a component it does not render", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Odd",
        errorList: [],
        components: [{ component: "script", text: "alert(1)" }],
      },
    });

    const { statusCode } = await server.inject({
      method: "GET",
      url: page,
      auth,
    });

    expect(statusCode).toBe(502);
  });

  it("follows the backend back to the issue when a form no longer applies", async () => {
    findPageUseCase.mockResolvedValue({ redirect: issue });

    const { statusCode, headers } = await server.inject({
      method: "GET",
      url: `${issue}/complete`,
      auth,
    });

    expect(statusCode).toBe(302);
    expect(headers.location).toBe(issue);
  });

  it("links to Compare in a new tab and downloads the CSV", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "SBI 1",
        navigation,
        errorList: [],
        components: [
          {
            component: "paragraph",
            classes: "govuk-body app-group-links",
            items: [
              {
                component: "url",
                text: "Compare all applications (opens in new tab)",
                href: `${issue}/compare`,
                target: "_blank",
                classes: "govuk-link",
              },
              {
                component: "url",
                text: "Download as CSV",
                href: `${issue}/compare.csv`,
                download: true,
                icon: "csv",
                classes: "govuk-link",
              },
            ],
          },
        ],
      },
    });

    const { payload } = await server.inject({
      method: "GET",
      url: issue,
      auth,
    });
    const $ = load(payload);
    const [compare, csv] = $(".app-group-links a")
      .toArray()
      .map((a) => $(a));

    expect(compare.attr("target")).toBe("_blank");
    expect(compare.attr("rel")).toBe("noopener noreferrer");
    expect(compare.attr("download")).toBeUndefined();
    expect(csv.attr("download")).toBeDefined();
    expect(csv.find("svg").attr("aria-hidden")).toBe("true");
    expect(csv.text().replace(/\s+/g, " ").trim()).toBe("CSV Download as CSV");
  });

  it("renders Compare full width with one column per application", async () => {
    findPageUseCase.mockResolvedValue({
      header: { navItems: [] },
      data: {
        title: "Compare the applications for this SBI",
        fullWidth: true,
        errorList: [],
        components: [
          { component: "heading", level: 1, text: "Compare the applications" },
          {
            component: "comparison-table",
            caption: "Applications for SBI 1, one column for each case ID",
            emptyValue: "Not asked",
            columns: [{ text: "Case WM-1" }, { text: "Case WM-2" }],
            sections: [
              {
                title: "Water source",
                rows: [
                  {
                    label: "Where the water will come from",
                    values: [["River", "Borehole <b>"], null],
                  },
                  { label: "Grant", values: ["£150,000", "£95,000"] },
                ],
              },
            ],
          },
        ],
      },
    });

    const { statusCode, payload } = await server.inject({
      method: "GET",
      url: `${issue}/compare`,
      auth,
    });
    const $ = load(payload);

    expect(statusCode).toBe(200);
    expect(findPageUseCase).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({
        path: `${issue.split("/pages/clean-the-list/")[1]}/compare`,
      }),
      {},
    );
    expect($(".govuk-grid-column-two-thirds").length).toBe(0);
    expect(text($, ".app-compare caption")).toBe(
      "Applications for SBI 1, one column for each case ID",
    );
    expect(
      $(".app-compare thead th.app-compare__case")
        .toArray()
        .map((th) => $(th).text().trim()),
    ).toEqual(["Case WM-1", "Case WM-2"]);
    expect(text($, ".app-compare__section th")).toBe("Water source");
    const [water, grant] = $(".app-compare tbody tr:not(.app-compare__section)")
      .toArray()
      .map((tr) => $(tr));
    expect(water.find("td").first().html().trim()).toBe(
      "River<br>Borehole &lt;b&gt;",
    );
    expect(text($, ".app-compare__none")).toBe("Not asked");
    expect(grant.find("td").last().text().trim()).toBe("£95,000");
  });

  it("sends the backend's CSV as a file", async () => {
    findPageUseCase.mockResolvedValue({
      download: {
        filename: "compare-sbi-1.csv",
        contentType: "text/csv; charset=utf-8",
        content: '\uFEFF"Section","Question","Case WM-1"\r\n',
      },
    });

    const { statusCode, headers, payload } = await server.inject({
      method: "GET",
      url: `${issue}/compare.csv`,
      auth,
    });

    expect(statusCode).toBe(200);
    expect(headers["content-type"]).toBe("text/csv; charset=utf-8");
    expect(headers["content-disposition"]).toBe(
      'attachment; filename="compare-sbi-1.csv"',
    );
    expect(payload).toBe('\uFEFF"Section","Question","Case WM-1"\r\n');
  });
});
