// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { enhanceAutocompletes } from "./autocomplete.js";

describe("enhanceAutocompletes", () => {
  it("turns a marked select into an autocomplete and leaves others alone", () => {
    document.body.innerHTML = `
      <label for="assignee">Caseworker</label>
      <select id="assignee" name="assignee" data-module="app-autocomplete"
        data-placeholder="Start typing a caseworker name">
        <option value=""></option>
        <option value="u1">Alex Morgan</option>
      </select>
      <select id="other" name="other"><option>One</option></select>`;

    enhanceAutocompletes();

    expect(document.querySelectorAll(".autocomplete__wrapper")).toHaveLength(1);
    expect(document.querySelector("input#assignee").placeholder).toBe(
      "Start typing a caseworker name",
    );
    expect(document.querySelector("select#other")).not.toBeNull();
  });
});
