import { load } from "cheerio";
import { describe, expect, test } from "vitest";
import { render } from "../../../../common/nunjucks/render.js";

describe("dynamic-content template", () => {
  test("renders no content message when params is undefined", () => {
    const result = render("dynamic-content", undefined);

    expect(result.trim()).toBe("");
  });

  test("renders no content message when params is null", () => {
    const result = render("dynamic-content", null);

    expect(result.trim()).toBe("");
  });

  test("renders no content message when params is empty array", () => {
    const result = render("dynamic-content", []);

    expect(result.trim()).toBe("");
  });

  test("renders single text component", () => {
    const params = [
      {
        component: "text",
        text: "Hello world",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Hello world");
  });

  test("renders multiple components", () => {
    const params = [
      {
        component: "heading",
        text: "Test Heading",
        level: 2,
      },
      {
        component: "text",
        text: "Some text content",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Test Heading");
    expect(result).toContain("Some text content");
  });

  test("renders status component", () => {
    const params = [
      {
        component: "status",
        status: "active",
        text: "Active",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Active");
  });

  test("renders status component with labelsMap", () => {
    const params = [
      {
        component: "status",
        text: "PENDING_REVIEW",
        labelsMap: {
          PENDING_REVIEW: "Under Review",
          APPROVED: "Approved",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Under Review");
    expect(result).toContain("govuk-tag--grey");
  });

  test("renders status component with both classesMap and labelsMap", () => {
    const params = [
      {
        component: "status",
        text: "URGENT",
        classesMap: {
          URGENT: "govuk-tag--red",
        },
        labelsMap: {
          URGENT: "Urgent Action Required",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Urgent Action Required");
    expect(result).toContain("govuk-tag--red");
  });

  test("renders status component with colour parameter", () => {
    const params = [
      {
        component: "status",
        text: "urgent",
        colour: "red",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Urgent");
    expect(result).toContain("govuk-tag--red");
  });

  test("renders status component with classesMap overriding colour", () => {
    const params = [
      {
        component: "status",
        text: "critical",
        colour: "blue",
        classesMap: {
          critical: "govuk-tag--red",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Critical");
    expect(result).toContain("govuk-tag--red");
    expect(result).not.toContain("govuk-tag--blue");
  });

  test("renders status component with NONE theme", () => {
    const params = [
      {
        component: "status",
        text: "Plain Text",
        theme: "NONE",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Plain text");
    expect(result).toContain("govuk-tag--none");
    expect(result).not.toContain("govuk-tag--blue");
  });

  test("renders status component with themeMap", () => {
    const params = [
      {
        component: "status",
        text: "OFFERED",
        themeMap: {
          OFFERED: "NOTICE",
          ACCEPTED: "INFO",
          WITHDRAWN: "NEUTRAL",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Offered");
    expect(result).toContain("govuk-tag--yellow");
  });

  test("renders status component with themeMap and labelsMap", () => {
    const params = [
      {
        component: "status",
        text: "OFFERED",
        themeMap: {
          OFFERED: "NOTICE",
        },
        labelsMap: {
          OFFERED: "Offer Made",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Offer Made");
    expect(result).toContain("govuk-tag--yellow");
  });

  test("renders status component with theme taking precedence over themeMap", () => {
    const params = [
      {
        component: "status",
        text: "OFFERED",
        theme: "ERROR",
        themeMap: {
          OFFERED: "NOTICE",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Offered");
    expect(result).toContain("govuk-tag--red");
    expect(result).not.toContain("govuk-tag--yellow");
  });

  test("renders status component with themeMap taking precedence over classesMap", () => {
    const params = [
      {
        component: "status",
        text: "OFFERED",
        themeMap: {
          OFFERED: "NOTICE",
        },
        classesMap: {
          OFFERED: "govuk-tag--purple",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Offered");
    expect(result).toContain("govuk-tag--yellow");
    expect(result).not.toContain("govuk-tag--purple");
  });

  test("renders status component with invalid themeMap value as plain text", () => {
    const params = [
      {
        component: "status",
        text: "OFFERED",
        themeMap: {
          OFFERED: "INVALID_THEME",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Offered");
    expect(result).toContain("govuk-tag--none");
  });

  test("renders status component with themeMap missing value falls back to default", () => {
    const params = [
      {
        component: "status",
        text: "UNKNOWN_STATUS",
        themeMap: {
          OFFERED: "NOTICE",
          ACCEPTED: "INFO",
        },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Unknown_status");
    expect(result).toContain("govuk-tag--grey");
  });

  test("renders url component", () => {
    const params = [
      {
        component: "url",
        href: "https://example.com",
        text: "Example Link",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("https://example.com");
    expect(result).toContain("Example Link");
  });

  test("renders url component with default target _self and no rel", () => {
    const params = [
      {
        component: "url",
        href: "https://example.com",
        text: "Example Link",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('target="_self"');
    expect(result).not.toContain('rel="');
  });

  test("renders url component with _blank target and automatic rel", () => {
    const params = [
      {
        component: "url",
        href: "https://example.com",
        text: "Example Link",
        target: "_blank",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noopener noreferrer"');
  });

  test("renders url component with explicit rel override", () => {
    const params = [
      {
        component: "url",
        href: "https://example.com",
        text: "Example Link",
        target: "_blank",
        rel: "noreferrer",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noreferrer"');
  });

  test("renders url component with download attribute", () => {
    const params = [
      {
        component: "url",
        href: "/compare.csv",
        text: "Download as a CSV",
        download: true,
        classes: "govuk-link",
      },
    ];

    const result = render("dynamic-content", params);

    const link = load(result)("a");
    expect(link.attr()).toEqual({
      href: "/compare.csv",
      class: "govuk-link",
      download: "",
    });
    expect(link.text().trim()).toBe("Download as a CSV");
  });

  test("keeps the target and rel a download link sets itself", () => {
    const result = render("dynamic-content", [
      {
        component: "url",
        href: "/compare.csv",
        text: "Download",
        download: true,
        target: "_blank",
      },
    ]);

    expect(load(result)("a").attr()).toEqual({
      href: "/compare.csv",
      target: "_blank",
      rel: "noopener noreferrer",
      download: "",
    });
  });

  test("renders url component without download attribute by default", () => {
    const params = [
      {
        component: "url",
        href: "https://example.com",
        text: "Example Link",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).not.toContain("download");
    expect(result).toContain('target="_self"');
  });

  test("renders summary-list component with simple string label and text", () => {
    const params = [
      {
        component: "summary-list",
        rows: [
          {
            label: "Name",
            text: "Example Caseworker",
          },
          {
            label: "Date of birth",
            text: "5 January 1978",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-summary-list");
    expect(result).toContain("Name");
    expect(result).toContain("Example Caseworker");
    expect(result).toContain("Date of birth");
    expect(result).toContain("5 January 1978");
  });

  test("renders summary-list component with component array label and text", () => {
    const params = [
      {
        component: "summary-list",
        rows: [
          {
            label: [{ component: "text", text: "Parcel ID" }],
            text: [{ component: "text", text: "AA0301 0302" }],
          },
          {
            label: [
              { component: "text", text: "Status " },
              { component: "status", text: "URGENT", colour: "red" },
            ],
            text: [
              { component: "text", text: "100 ha " },
              { component: "status", text: "PASSED", colour: "green" },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Parcel ID");
    expect(result).toContain("AA0301 0302");
    expect(result).toContain("Status");
    expect(result).toContain("Urgent");
    expect(result).toContain("govuk-tag--red");
    expect(result).toContain("100 ha");
    expect(result).toContain("Passed");
    expect(result).toContain("govuk-tag--green");
  });

  test("renders summary-list component with mixed string and array formats", () => {
    const params = [
      {
        component: "summary-list",
        rows: [
          {
            label: "Simple label",
            text: "Simple text",
          },
          {
            label: [{ component: "text", text: "Complex label" }],
            text: "Simple text",
          },
          {
            label: "Simple label",
            text: [
              { component: "text", text: "Complex " },
              { component: "status", text: "text", colour: "blue" },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Simple label");
    expect(result).toContain("Simple text");
    expect(result).toContain("Complex label");
    expect(result).toContain("Complex");
    expect(result).toContain("Text");
    expect(result).toContain("govuk-tag--blue");
  });

  test("renders summary-list component with title as h2 by default", () => {
    const params = [
      {
        component: "summary-list",
        title: "Check details",
        rows: [
          {
            label: "Name",
            text: "Sarah Philips",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);
    const $ = load(result);

    expect(result).toContain("Check details");
    expect($("h2.govuk-heading-m").text().trim()).toBe("Check details");
    expect($("h3.govuk-heading-m")).toHaveLength(0);
    expect(result).toContain("Name");
    expect(result).toContain("Sarah Philips");
  });

  test("renders summary-list component with title using configured headingLevel", () => {
    const params = [
      {
        component: "summary-list",
        title: "Nested details",
        headingLevel: 3,
        rows: [
          {
            label: "Name",
            text: "Sarah Philips",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);
    const $ = load(result);

    expect($("h3.govuk-heading-m").text().trim()).toBe("Nested details");
    expect($("h2.govuk-heading-m")).toHaveLength(0);
  });

  test("renders summary-list component with title as h2 when headingLevel is invalid", () => {
    const params = [
      {
        component: "summary-list",
        title: "Fallback details",
        headingLevel: 7,
        rows: [
          {
            label: "Name",
            text: "Sarah Philips",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);
    const $ = load(result);

    expect($("h2.govuk-heading-m").text().trim()).toBe("Fallback details");
    expect($("h7")).toHaveLength(0);
  });

  test("renders summary-list component with rich text content", () => {
    const params = [
      {
        component: "summary-list",
        rows: [
          {
            label: "Payment status",
            text: [
              { component: "status", text: "OVERDUE", colour: "red" },
              { component: "text", text: " - " },
              { component: "url", href: "/pay-now", text: "Pay now" },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Payment status");
    expect(result).toContain("Overdue");
    expect(result).toContain("govuk-tag--red");
    expect(result).toContain("Pay now");
    expect(result).toContain("/pay-now");
  });

  test("renders summary-list component with number text", () => {
    const params = [
      {
        component: "summary-list",
        rows: [
          {
            label: "Count",
            text: 123,
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Count");
    expect(result).toContain("123");
  });

  test("renders table component", () => {
    const params = [
      {
        component: "table",
        rows: [
          [
            { label: "Name", component: "text", text: "Row 1 Col 1" },
            { label: "Value", component: "text", text: "Row 1 Col 2" },
          ],
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Name");
    expect(result).toContain("Value");
    expect(result).toContain("Row 1 Col 1");
    expect(result).toContain("Row 1 Col 2");
  });

  test("renders table component with caption", () => {
    const params = [
      {
        component: "table",
        caption: "Assessment Results",
        captionClasses: "govuk-table__caption--l",
        rows: [
          [
            { label: "Name", component: "text", text: "Test Data" },
            { label: "Score", component: "text", text: "95%" },
          ],
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Assessment Results");
    expect(result).toContain("govuk-table__caption--l");
    expect(result).toContain("<caption");
    expect(result).toContain("Test Data");
    expect(result).toContain("95%");
  });

  test("renders table component with title for backward compatibility", () => {
    const params = [
      {
        component: "table",
        title: "Legacy Title",
        rows: [
          [
            { label: "Name", component: "text", text: "Test Data" },
            { label: "Score", component: "text", text: "85%" },
          ],
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Legacy Title");
    expect(result).toContain("govuk-heading-m");
    expect(result).toContain("Test Data");
    expect(result).toContain("85%");
  });

  test("renders table component with caption overriding title", () => {
    const params = [
      {
        component: "table",
        caption: "New Caption",
        captionClasses: "govuk-table__caption--m",
        title: "Old Title",
        rows: [
          [
            { label: "Name", component: "text", text: "Test Data" },
            { label: "Score", component: "text", text: "92%" },
          ],
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("New Caption");
    expect(result).toContain("<caption");
    expect(result).not.toContain("Old Title");
    expect(result).toContain("Test Data");
    expect(result).toContain("92%");
  });

  test("renders container component with nested content", () => {
    const params = [
      {
        component: "container",
        items: [
          {
            component: "heading",
            text: "Container Heading",
            level: 3,
          },
          {
            component: "text",
            text: "Container content",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Container Heading");
    expect(result).toContain("Container content");
  });

  test("renders copyToClipboard component", () => {
    const params = [
      {
        component: "copyToClipboard",
        text: "Copy this text",
        value: "Clipboard value",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Copy this text");
  });

  test("renders details component with component arrays", () => {
    const params = [
      {
        component: "details",
        summaryItems: [{ component: "text", text: "Help with nationality" }],
        items: [
          {
            component: "text",
            text: "We need to know your nationality",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Help with nationality");
    expect(result).toContain("We need to know your nationality");
    expect(result).toContain("govuk-details");
    expect(result).toContain("govuk-details__summary");
    expect(result).toContain("govuk-details__summary-text");
    expect(result).toContain("govuk-details__text");
  });

  test("renders details component with nested components", () => {
    const params = [
      {
        component: "details",
        summaryItems: [{ component: "text", text: "More information" }],
        items: [
          {
            component: "heading",
            text: "Additional details",
            level: 4,
          },
          {
            component: "text",
            text: "Here is some detailed information.",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("More information");
    expect(result).toContain("Additional details");
    expect(result).toContain("Here is some detailed information");
    expect(result).toContain("govuk-details");
  });

  test("renders details component with summaryItems components", () => {
    const params = [
      {
        component: "details",
        summaryItems: [
          {
            component: "text",
            text: "Help with ",
          },
          {
            component: "status",
            status: "required",
            text: "Nationality",
          },
        ],
        items: [
          {
            component: "text",
            text: "We need your nationality information.",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Help with");
    expect(result).toContain("Nationality");
    expect(result).toContain("We need your nationality information");
  });

  test("renders paragraph component with default styling", () => {
    const params = [
      {
        component: "paragraph",
        text: "This is a paragraph.",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("This is a paragraph.");
    expect(result).toContain('<p class="govuk-body">');
    expect(result).toContain("</p>");
  });

  test("renders paragraph component with custom classes", () => {
    const params = [
      {
        component: "paragraph",
        text: "Important information",
        classes: "govuk-body govuk-!-font-weight-bold",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Important information");
    expect(result).toContain('class="govuk-body govuk-!-font-weight-bold"');
  });

  test("renders paragraph component with id", () => {
    const params = [
      {
        component: "paragraph",
        text: "Referenced content",
        id: "important-section",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Referenced content");
    expect(result).toContain('id="important-section"');
  });

  test("renders paragraph component with child text components", () => {
    const params = [
      {
        component: "paragraph",
        items: [
          { component: "text", text: "This is " },
          { component: "text", text: "simple text" },
          { component: "text", text: " in a paragraph." },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("This is ");
    expect(result).toContain("simple text");
    expect(result).toContain(" in a paragraph.");
    expect(result).toContain('<p class="govuk-body">');
    expect(result).toContain("</p>");
  });

  test("renders paragraph component with styled child components", () => {
    const params = [
      {
        component: "paragraph",
        items: [
          { component: "text", text: "This text is " },
          {
            component: "text",
            text: "bold",
            classes: "govuk-!-font-weight-bold",
          },
          { component: "text", text: " and styled." },
        ],
        classes: "govuk-body",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("This text is ");
    expect(result).toContain("bold");
    expect(result).toContain("govuk-!-font-weight-bold");
    expect(result).toContain(" and styled.");
    expect(result).toContain('<p class="govuk-body">');
  });

  test("renders paragraph component with mixed child components", () => {
    const params = [
      {
        component: "paragraph",
        items: [
          { component: "text", text: "Visit " },
          { component: "url", href: "/example", text: "this link" },
          { component: "text", text: " for " },
          {
            component: "text",
            text: "more information",
            classes: "govuk-!-font-weight-bold",
          },
          { component: "text", text: "." },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Visit ");
    expect(result).toContain("this link");
    expect(result).toContain('href="/example"');
    expect(result).toContain(" for ");
    expect(result).toContain("more information");
    expect(result).toContain("govuk-!-font-weight-bold");
    expect(result).toContain('<p class="govuk-body">');
  });

  test("renders paragraph component prioritising items over text", () => {
    const params = [
      {
        component: "paragraph",
        text: "This should be ignored",
        items: [
          { component: "text", text: "Items take " },
          { component: "text", text: "precedence" },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Items take ");
    expect(result).toContain("precedence");
    expect(result).not.toContain("This should be ignored");
  });

  test("renders paragraph component with empty items falls back to text", () => {
    const params = [
      {
        component: "paragraph",
        text: "Fallback text content",
        items: [],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Fallback text content");
    expect(result).toContain('<p class="govuk-body">');
  });

  test("renders paragraph component with empty items and no text renders empty", () => {
    const params = [
      {
        component: "paragraph",
        items: [],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('<p class="govuk-body">');
    expect(result).toContain("</p>");
    expect(result).not.toContain("undefined");
  });

  test("renders paragraph component with items containing simple text objects", () => {
    const params = [
      {
        component: "paragraph",
        items: [{ text: "Simple " }, { text: "text " }, { text: "objects" }],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Simple ");
    expect(result).toContain("text ");
    expect(result).toContain("objects");
  });

  test("renders paragraph component with text objects without component property but with classes", () => {
    const params = [
      {
        component: "paragraph",
        items: [
          { text: "This paragraph contains " },
          { text: "bold text", classes: "govuk-!-font-weight-bold" },
          { text: ", " },
          { component: "url", href: "https://example.com", text: "a link" },
          { text: ", and more text." },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("This paragraph contains ");
    expect(result).toContain("bold text");
    expect(result).toContain("govuk-!-font-weight-bold");
    expect(result).toContain("a link");
    expect(result).toContain('href="https://example.com"');
    expect(result).toContain(", and more text.");
    expect(result).toContain('<p class="govuk-body">');
  });

  test("renders unordered-list component with simple text items", () => {
    const params = [
      {
        component: "unordered-list",
        items: [{ text: "apples" }, { text: "oranges" }, { text: "pears" }],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("apples");
    expect(result).toContain("oranges");
    expect(result).toContain("pears");
    expect(result).toContain('<ul class="govuk-list govuk-list--bullet">');
    expect(result).toContain("</ul>");
  });

  test("renders unordered-list component with nested components", () => {
    const params = [
      {
        component: "unordered-list",
        items: [
          { component: "text", text: "apples" },
          { component: "url", href: "/oranges", text: "oranges" },
          { component: "text", text: "pears" },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("apples");
    expect(result).toContain("oranges");
    expect(result).toContain("/oranges");
    expect(result).toContain("pears");
    expect(result).toContain("govuk-list--bullet");
  });

  test("renders ordered-list component with simple text items", () => {
    const params = [
      {
        component: "ordered-list",
        items: [
          {
            text: "Applicant has applied for more than the total available area in the land parcel for this action.",
          },
          {
            text: "The land details and calculation have changed after the application was submitted.",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Applicant has applied for more than");
    expect(result).toContain("The land details and calculation have changed");
    expect(result).toContain('<ol class="govuk-list govuk-list--number">');
    expect(result).toContain("</ol>");
  });

  test("renders unordered-list with custom classes", () => {
    const params = [
      {
        component: "unordered-list",
        classes: "custom-list-class",
        items: [{ text: "Item 1" }, { text: "Item 2" }],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('class="custom-list-class"');
    expect(result).toContain("Item 1");
    expect(result).toContain("Item 2");
  });

  test("defaults to text component when component type not specified", () => {
    const params = [
      {
        text: "Default text component",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Default text component");
  });

  test("handles mixed component types in sequence", () => {
    const params = [
      {
        component: "heading",
        text: "Main Heading",
        level: 1,
      },
      {
        component: "text",
        text: "Introduction paragraph",
      },
      {
        component: "status",
        status: "complete",
        text: "Completed",
      },
      {
        component: "url",
        href: "/next-step",
        text: "Continue",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Main Heading");
    expect(result).toContain("Introduction paragraph");
    expect(result).toContain("Completed");
    expect(result).toContain("Continue");
    expect(result).toContain("/next-step");
  });

  test("renders accordion component with simple items", () => {
    const params = [
      {
        component: "accordion",
        id: "static-accordion",
        items: [
          {
            heading: [{ component: "text", text: "Section 1" }],
            content: [
              {
                component: "text",
                text: "Content here",
              },
            ],
          },
          {
            heading: [{ component: "text", text: "Section 2" }],
            content: [
              {
                component: "paragraph",
                text: "Paragraph content in section 2",
              },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion");
    expect(result).toContain('id="static-accordion"');
    expect(result).toContain("Section 1");
    expect(result).toContain("Section 2");
    expect(result).toContain("Content here");
    expect(result).toContain("Paragraph content in section 2");
  });

  test("renders accordion component with nested components in content", () => {
    const params = [
      {
        component: "accordion",
        id: "complex-accordion",
        items: [
          {
            heading: [{ component: "text", text: "Details" }],
            content: [
              {
                component: "heading",
                text: "Sub-heading",
                level: 3,
              },
              {
                component: "unordered-list",
                items: [{ text: "Item 1" }, { text: "Item 2" }],
              },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion");
    expect(result).toContain("Details");
    expect(result).toContain("Sub-heading");
    expect(result).toContain("Item 1");
    expect(result).toContain("Item 2");
  });

  test("renders accordion component with summary components", () => {
    const params = [
      {
        component: "accordion",
        id: "accordion-with-summary",
        items: [
          {
            heading: [{ component: "text", text: "More info" }],
            summary: [{ component: "text", text: "Additional context" }],
            content: [
              {
                component: "text",
                text: "Detailed information",
              },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion__section-summary");
    expect(result).toContain("Additional context");
    expect(result).toContain("More info");
    expect(result).toContain("Detailed information");
  });

  test("renders accordion component with expanded section", () => {
    const params = [
      {
        component: "accordion",
        id: "expanded-accordion",
        items: [
          {
            heading: [{ component: "text", text: "Expanded Section" }],
            expanded: true,
            content: [
              {
                component: "text",
                text: "This section is open by default",
              },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    // Check for the expanded class marker (JS will add aria-expanded at runtime)
    expect(result).toContain("govuk-accordion__section--expanded");
    expect(result).toContain("Expanded Section");
    expect(result).toContain("This section is open by default");
    // Verify it uses span, not button (JS will convert to button)
    expect(result).toContain('<span class="govuk-accordion__section-button"');
  });

  test("renders accordion with rich heading and summary components", () => {
    const params = [
      {
        component: "accordion",
        id: "rich-accordion",
        items: [
          {
            heading: [
              { component: "text", text: "Payment details " },
              { component: "status", text: "OVERDUE", colour: "red" },
            ],
            summary: [
              { component: "text", text: "Action required - " },
              { component: "url", href: "/pay-now", text: "Pay now" },
            ],
            content: [
              { component: "paragraph", text: "Your payment is overdue." },
            ],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Payment details");
    expect(result).toContain("Overdue");
    expect(result).toContain("govuk-tag--red");
    expect(result).toContain("Action required -");
    expect(result).toContain("Pay now");
    expect(result).toContain("/pay-now");
  });

  test("renders accordion component with rememberExpanded set to false", () => {
    const params = [
      {
        component: "accordion",
        id: "no-remember-accordion",
        rememberExpanded: false,
        items: [
          {
            heading: [{ component: "text", text: "Section 1" }],
            content: [{ component: "text", text: "Content 1" }],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion");
    expect(result).toContain('data-remember-expanded="false"');
    expect(result).toContain("Section 1");
  });

  test("renders accordion component with rememberExpanded set to true", () => {
    const params = [
      {
        component: "accordion",
        id: "remember-accordion",
        rememberExpanded: true,
        items: [
          {
            heading: [{ component: "text", text: "Section 1" }],
            content: [{ component: "text", text: "Content 1" }],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion");
    expect(result).toContain('data-remember-expanded="true"');
    expect(result).toContain("Section 1");
  });

  test("renders accordion component without rememberExpanded defaults to undefined", () => {
    const params = [
      {
        component: "accordion",
        id: "default-accordion",
        items: [
          {
            heading: [{ component: "text", text: "Section 1" }],
            content: [{ component: "text", text: "Content 1" }],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-accordion");
    expect(result).not.toContain("data-remember-expanded");
    expect(result).toContain("Section 1");
  });

  test("renders accordion section content with role region for accessibility", () => {
    const params = [
      {
        component: "accordion",
        id: "a11y-accordion",
        items: [
          {
            heading: [{ component: "text", text: "Section 1" }],
            content: [{ component: "text", text: "Content 1" }],
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('role="region"');
    expect(result).toContain('aria-labelledby="a11y-accordion-heading-1"');
  });

  test("renders line-break component", () => {
    const params = [
      {
        component: "line-break",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("<br />");
  });

  test("renders back-link component with its text and href", () => {
    const params = [
      {
        component: "back-link",
        text: "Back to application checks",
        href: "/case-types/example-grant/application-checks",
      },
    ];

    const $ = load(render("dynamic-content", params));
    const link = $("a.govuk-back-link");

    expect(link.text().trim()).toBe("Back to application checks");
    expect(link.attr("href")).toBe(
      "/case-types/example-grant/application-checks",
    );
  });

  test("renders back-link component with custom classes", () => {
    const params = [
      {
        component: "back-link",
        text: "Back",
        href: "/back",
        classes: "govuk-!-margin-top-0",
      },
    ];

    const $ = load(render("dynamic-content", params));

    expect($("a").attr("class")).toBe("govuk-back-link govuk-!-margin-top-0");
  });

  describe("comparison-table component", () => {
    const comparisonTable = (overrides = {}) => [
      {
        component: "comparison-table",
        caption: "Applications for SBI 900000001, one column for each case ID",
        emptyValue: "Not asked",
        columns: [{ text: "Case CASE-1" }, { text: "Case CASE-2" }],
        sections: [
          {
            title: "Project location",
            rows: [
              { label: "Easting", values: [[100200], []] },
              {
                label: "Where the water will come from",
                values: [["Rainwater harvesting", "Borehole <b>"], []],
              },
            ],
          },
          {
            title: "Items and estimated cost",
            rows: [{ label: "Grant", values: [["£68,900"], ["£80,000"]] }],
          },
        ],
        ...overrides,
      },
    ];

    const texts = ($, selector) =>
      $(selector)
        .map((_, el) => $(el).text().trim())
        .get();

    test("renders a column header per column", () => {
      const $ = load(render("dynamic-content", comparisonTable()));

      expect(texts($, "thead th[scope=col]")).toEqual([
        "Case CASE-1",
        "Case CASE-2",
      ]);
      expect($("thead td").text().trim()).toBe("");
    });

    test("renders each section as a row group headed by its title", () => {
      const $ = load(render("dynamic-content", comparisonTable()));

      expect($("tbody")).toHaveLength(2);
      expect(texts($, "tbody th[scope=rowgroup]")).toEqual([
        "Project location",
        "Items and estimated cost",
      ]);
    });

    test("hides the empty cells beside a section title from screen readers", () => {
      const $ = load(render("dynamic-content", comparisonTable()));

      expect(texts($, ".app-comparison-table__section td")).toEqual([
        "",
        "",
        "",
        "",
      ]);
      expect(
        $(".app-comparison-table__section td:not([aria-hidden=true])"),
      ).toHaveLength(0);
      expect(
        $("tr:not(.app-comparison-table__section) td[aria-hidden]"),
      ).toHaveLength(0);
    });

    test("renders each row label as a header for its row", () => {
      const $ = load(render("dynamic-content", comparisonTable()));

      expect(texts($, "tbody th[scope=row]")).toEqual([
        "Easting",
        "Where the water will come from",
        "Grant",
      ]);
    });

    test("renders a hidden caption and a focusable region named by it", () => {
      const $ = load(render("dynamic-content", comparisonTable()));
      const region = $(".app-comparison-table");

      expect(region.attr("role")).toBe("region");
      expect(region.attr("tabindex")).toBe("0");
      expect(region.attr("aria-label")).toBe(
        "Applications for SBI 900000001, one column for each case ID",
      );
      expect($("caption").attr("class")).toContain("govuk-visually-hidden");
      expect($("caption").text().trim()).toBe(
        "Applications for SBI 900000001, one column for each case ID",
      );
    });

    test("renders each line of a value on its own line, escaped", () => {
      const $ = load(render("dynamic-content", comparisonTable()));
      const cells = $("tbody tr")
        .eq(2)
        .find("td")
        .map((_, el) => $(el).html().trim())
        .get();

      expect(cells).toEqual([
        "Rainwater harvesting<br>Borehole &lt;b&gt;",
        "Not asked",
      ]);
    });

    test("renders the empty value for a value with no lines, marked as empty", () => {
      const $ = load(render("dynamic-content", comparisonTable()));
      const cells = $("tbody tr").eq(1).find("td");

      expect(cells.map((_, el) => $(el).text().trim()).get()).toEqual([
        "100200",
        "Not asked",
      ]);
      expect(
        cells
          .map((_, el) => $(el).hasClass("app-comparison-table__value--empty"))
          .get(),
      ).toEqual([false, true]);
    });

    test("adds custom classes to the region", () => {
      const $ = load(
        render("dynamic-content", comparisonTable({ classes: "app-wide" })),
      );

      expect($("div[role=region]").attr("class")).toBe(
        "app-comparison-table app-wide",
      );
    });

    test("renders no caption, and still names the region, when it has no caption", () => {
      const $ = load(
        render("dynamic-content", comparisonTable({ caption: undefined })),
      );

      expect($("caption")).toHaveLength(0);
      expect($(".app-comparison-table").attr("aria-label")).toBe(
        "Comparison table",
      );
    });

    test("renders a row nobody answered, with the empty value in every column", () => {
      const $ = load(
        render(
          "dynamic-content",
          comparisonTable({
            sections: [
              {
                title: "Project location",
                rows: [{ label: "Northing", values: [[], []] }],
              },
            ],
          }),
        ),
      );

      expect(texts($, "tbody th[scope=row]")).toEqual(["Northing"]);
      expect(texts($, ".app-comparison-table__value")).toEqual([
        "",
        "",
        "Not asked",
        "Not asked",
      ]);
    });

    test("renders only the section titles when there are no columns", () => {
      const $ = load(
        render(
          "dynamic-content",
          comparisonTable({
            columns: [],
            sections: [{ title: "Project location", rows: [] }],
          }),
        ),
      );

      expect(texts($, "th[scope=rowgroup]")).toEqual(["Project location"]);
      expect($("tbody td")).toHaveLength(0);
    });
  });

  test("renders line-break component within container for layout control", () => {
    const params = [
      {
        component: "container",
        items: [
          {
            component: "status",
            text: "COMPLETE",
            colour: "green",
          },
          {
            component: "text",
            text: " - Task finished successfully",
          },
          {
            component: "line-break",
          },
          {
            component: "url",
            href: "/next",
            text: "Continue to next step",
          },
        ],
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("Complete");
    expect(result).toContain("Task finished successfully");
    expect(result).toContain("<br />");
    expect(result).toContain("Continue to next step");
    expect(result).toContain("/next");
  });

  test("renders warning-text component with default settings", () => {
    const params = [
      {
        component: "warning-text",
        text: "You can be fined up to £5,000 if you do not register.",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-warning-text");
    expect(result).toContain(
      "You can be fined up to £5,000 if you do not register.",
    );
    expect(result).toContain(
      'class="govuk-warning-text__icon" aria-hidden="true">!</span>',
    );
    expect(result).toContain(
      '<span class="govuk-visually-hidden">Warning</span>',
    );
  });

  test("renders warning-text component with custom icon fallback text", () => {
    const params = [
      {
        component: "warning-text",
        text: "This action cannot be undone.",
        iconFallbackText: "Caution",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("govuk-warning-text");
    expect(result).toContain("This action cannot be undone.");
    expect(result).toContain(
      '<span class="govuk-visually-hidden">Caution</span>',
    );
  });

  test("renders warning-text component with custom classes and attributes", () => {
    const params = [
      {
        component: "warning-text",
        text: "Legal warning message",
        classes: "legal-warning",
        attributes: { "data-testid": "legal-warning" },
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain('class="govuk-warning-text legal-warning"');
    expect(result).toContain('data-testid="legal-warning"');
    expect(result).toContain("Legal warning message");
  });

  test("renders alert component with default variant", () => {
    const params = [
      {
        component: "alert",
        title: "Information alert",
        text: "This is an information alert.",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("moj-alert");
    expect(result).toContain("moj-alert--information");
    expect(result).toContain("This is an information alert.");
  });

  test("renders alert component with success variant", () => {
    const params = [
      {
        component: "alert",
        variant: "success",
        title: "Success alert",
        text: "File uploaded successfully.",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("moj-alert");
    expect(result).toContain("moj-alert--success");
    expect(result).toContain("File uploaded successfully.");
  });

  test("renders alert component with dismissible option", () => {
    const params = [
      {
        component: "alert",
        variant: "warning",
        title: "Warning alert",
        text: "This is a warning.",
        dismissible: true,
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("moj-alert");
    expect(result).toContain("moj-alert--warning");
    expect(result).toContain("This is a warning.");
    expect(result).toContain('data-module="moj-alert"');
  });

  test("escapes HTML in text component", () => {
    const params = [
      {
        component: "text",
        text: "This contains <script>alert('xss')</script> HTML",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain(
      "&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;",
    );
    expect(result).not.toContain("<script>");
  });

  test("escapes HTML in paragraph component", () => {
    const params = [
      {
        component: "paragraph",
        text: "Paragraph with <strong>bold</strong> text",
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("&lt;strong&gt;bold&lt;/strong&gt;");
    expect(result).not.toContain("<strong>");
  });

  test("escapes HTML in heading component", () => {
    const params = [
      {
        component: "heading",
        text: "Heading with <em>emphasis</em>",
        level: 2,
      },
    ];

    const result = render("dynamic-content", params);

    expect(result).toContain("&lt;em&gt;emphasis&lt;/em&gt;");
    expect(result).not.toContain("<em>");
  });
});
