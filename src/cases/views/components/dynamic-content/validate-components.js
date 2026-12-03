import Boom from "@hapi/boom";

import { supportedComponents } from "./supported-components.js";

// Copied from farming-grants-agreements-ui (e171ffc). Changed: raw `html`
// and unsafe attributes are refused on every component, not only on
// checkboxes, because the components here include form fields whose
// parameters go straight to the GOV.UK macros. Text is always escaped.

const supportedComponentsSet = new Set(supportedComponents);

const safeAttributeNamePattern = /^[a-z_:][a-z\d:._-]*$/i;

const isUnsafeAttributeName = (name) =>
  !safeAttributeNamePattern.test(name) || /^on/i.test(name);

const hasUnsafeAttributes = (attributes) => {
  if (
    !attributes ||
    typeof attributes !== "object" ||
    Array.isArray(attributes)
  ) {
    return true;
  }

  return Object.keys(attributes).some(isUnsafeAttributeName);
};

const isUnsafeProperty = ([name, value]) =>
  name === "html" || (name === "attributes" && hasUnsafeAttributes(value));

const findUnsupportedComponent = (value) => {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  if (
    Object.hasOwn(value, "component") &&
    !supportedComponentsSet.has(value.component)
  ) {
    return { componentType: value.component };
  }

  return Object.values(value).map(findUnsupportedComponent).find(Boolean);
};

const assertSupportedComponents = (components, logger) => {
  const unsupportedComponent = findUnsupportedComponent(components);
  if (!unsupportedComponent) {
    return;
  }

  const { componentType } = unsupportedComponent;

  if (process.env.NODE_ENV !== "production") {
    logger?.error({ componentType }, "Unsupported page component");
  }

  throw Boom.badGateway("Unsupported page component");
};

const containsUnsafeContent = (value) => {
  if (!value || typeof value !== "object") {
    return false;
  }

  return Object.entries(value).some(
    (entry) => isUnsafeProperty(entry) || containsUnsafeContent(entry[1]),
  );
};

const assertSafeContent = (components) => {
  if (containsUnsafeContent(components)) {
    throw Boom.badGateway("Unsupported page component content");
  }
};

export const validateComponents = (components, logger) => {
  assertSupportedComponents(components, logger);
  assertSafeContent(components);
};
