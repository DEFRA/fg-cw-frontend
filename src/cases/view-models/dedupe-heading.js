// A dedupe page's heading is the text of the first heading in its config
// components, else the given fallback.
export const findHeading = (components, fallback) =>
  components.find(({ component }) => component === "heading")?.text ?? fallback;
