import { describe, expect, it } from "vitest";
import { toggleModality, toModalityOptions } from "./modality";

describe("modalidad del despacho", () => {
  it.each([
    ["presencial", ["presencial"]],
    ["online", ["online"]],
    ["ambas", ["presencial", "online"]],
  ])("%s marca %j", (value, options) => {
    expect(toModalityOptions(value)).toEqual(options);
  });

  it.each([
    ["presencial", "online", "ambas"],
    ["online", "presencial", "ambas"],
    ["ambas", "online", "presencial"],
    ["ambas", "presencial", "online"],
    ["online", "online", null],
  ] as const)("%s al pulsar %s queda %s", (value, option, expected) => {
    expect(toggleModality(value, option)).toBe(expected);
  });
});
