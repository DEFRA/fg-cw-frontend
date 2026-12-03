// Copied from farming-grants-agreements-ui (e171ffc), with this service's
// messages and cases for the form fields.
import { afterEach, describe, expect, it, vi } from "vitest";

import { supportedComponents } from "./supported-components.js";
import { validateComponents } from "./validate-components.js";

describe("validateComponents", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts every supported component type", () => {
    const components = supportedComponents.map((component) => ({ component }));

    expect(() => validateComponents(components)).not.toThrow();
  });

  it("rejects a nested unsupported component and logs its type", () => {
    const logger = { error: vi.fn() };
    const components = [
      {
        component: "container",
        items: [{ component: "unsupported-widget" }],
      },
    ];

    expect(() => validateComponents(components, logger)).toThrow(
      "Unsupported page component",
    );
    expect(logger.error).toHaveBeenCalledWith(
      { componentType: "unsupported-widget" },
      "Unsupported page component",
    );
  });

  it("rejects a watermark supplied as a content component", () => {
    expect(() =>
      validateComponents([{ component: "watermark", text: "DRAFT" }]),
    ).toThrow("Unsupported page component");
  });

  it("does not log an unsupported component in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const logger = { error: vi.fn() };

    expect(() =>
      validateComponents([{ component: "unsupported-widget" }], logger),
    ).toThrow("Unsupported page component");
    expect(logger.error).not.toHaveBeenCalled();
  });

  it.each(["", null, false, 0])(
    "rejects an invalid supplied component type: %j",
    (componentType) => {
      const logger = { error: vi.fn() };

      expect(() =>
        validateComponents([{ component: componentType }], logger),
      ).toThrow("Unsupported page component");
      expect(logger.error).toHaveBeenCalledWith(
        { componentType },
        "Unsupported page component",
      );
    },
  );

  it.each([
    {
      component: "checkboxes",
      name: "confirm",
      items: [{ value: "confirmed", html: "<img src=x onerror=alert(1)>" }],
    },
    {
      component: "checkboxes",
      name: "confirm",
      items: [
        {
          value: "confirmed",
          text: "Confirm",
          attributes: { onclick: "alert(1)" },
        },
      ],
    },
    {
      component: "checkboxes",
      name: "confirm",
      items: [
        {
          value: "confirmed",
          text: "Confirm",
          attributes: { "data-test onclick": "alert(1)" },
        },
      ],
    },
    {
      component: "checkboxes",
      name: "confirm",
      attributes: 'onclick="alert(1)"',
      items: [{ value: "confirmed", text: "Confirm" }],
    },
    {
      component: "checkboxes",
      name: "confirm",
      attributes: null,
      items: [{ value: "confirmed", text: "Confirm" }],
    },
  ])("rejects unsafe checkbox content", (checkboxes) => {
    expect(() => validateComponents([checkboxes])).toThrow(
      "Unsupported page component content",
    );
  });

  it.each([
    {
      component: "text-input",
      name: "crmId",
      attributes: { onfocus: "alert(1)" },
    },
    {
      component: "paragraph",
      items: [{ component: "text", html: "<script>alert(1)</script>" }],
    },
    {
      component: "form",
      formAction: "/x",
      components: [{ component: "button", attributes: { onclick: "x()" } }],
    },
  ])("rejects raw html and event handlers on any component", (component) => {
    expect(() => validateComponents([component])).toThrow(
      "Unsupported page component content",
    );
  });

  it("accepts a form with fields and attributes that are not handlers", () => {
    expect(() =>
      validateComponents([
        {
          component: "form",
          formAction: "/x",
          hiddenFields: [{ name: "version", value: "1" }],
          components: [
            {
              component: "text-input",
              name: "crmId",
              attributes: { maxlength: "40", autocomplete: "off" },
            },
            { component: "select", name: "assignee", autocomplete: true },
          ],
        },
      ]),
    ).not.toThrow();
  });

  it("accepts a safe nested GOV.UK checkbox model", () => {
    const checkboxes = {
      component: "checkboxes",
      name: "confirm",
      hint: {
        text: "Read the agreement before confirming",
        attributes: { "data-testid": "checkbox-hint" },
      },
      formGroup: {
        classes: "govuk-!-margin-bottom-6",
        attributes: { "data-testid": "checkbox-form-group" },
      },
      items: [
        {
          value: "confirmed",
          text: "I confirm",
          checked: true,
          attributes: { "data-testid": "confirm-checkbox" },
          label: {
            classes: "govuk-label--s",
            attributes: { "data-testid": "confirm-label" },
          },
          hint: {
            text: "This confirmation is required",
            attributes: { "data-testid": "confirm-hint" },
          },
        },
      ],
    };

    expect(() => validateComponents([checkboxes])).not.toThrow();
  });
});
