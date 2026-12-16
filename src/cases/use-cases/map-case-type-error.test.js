import Boom from "@hapi/boom";
import { describe, expect, it } from "vitest";
import { mapCaseTypeError } from "./map-case-type-error.js";

describe("mapCaseTypeError", () => {
  it.each([
    [404, Boom.notFound(), 'Case type "example-grant" not found'],
    [
      403,
      Boom.forbidden(),
      'You do not have the required roles for case type "example-grant"',
    ],
  ])("maps a %s for the case type", (statusCode, error, message) => {
    const mapped = mapCaseTypeError(error, "example-grant");

    expect(mapped.output.statusCode).toBe(statusCode);
    expect(mapped.message).toBe(message);
  });

  it.each([
    [
      404,
      Boom.notFound(),
      'Page "application-checks" not found for case type "example-grant"',
    ],
    [
      403,
      Boom.forbidden(),
      'You do not have the required roles for page "application-checks" of case type "example-grant"',
    ],
  ])(
    "maps a %s naming the page when given one",
    (statusCode, error, message) => {
      const mapped = mapCaseTypeError(
        error,
        "example-grant",
        "application-checks",
      );

      expect(mapped.output.statusCode).toBe(statusCode);
      expect(mapped.message).toBe(message);
    },
  );

  it.each([
    [
      404,
      Boom.notFound(),
      'Group "900000001" not found on page "application-checks" of case type "example-grant"',
    ],
    [
      403,
      Boom.forbidden(),
      'You do not have the required roles for group "900000001" on page "application-checks" of case type "example-grant"',
    ],
  ])(
    "maps a %s naming the group when given one",
    (statusCode, error, message) => {
      const mapped = mapCaseTypeError(
        error,
        "example-grant",
        "application-checks",
        "900000001",
      );

      expect(mapped.output.statusCode).toBe(statusCode);
      expect(mapped.message).toBe(message);
    },
  );

  it("returns other errors unchanged", () => {
    const error = Boom.badImplementation();

    expect(mapCaseTypeError(error, "example-grant")).toBe(error);
  });
});
