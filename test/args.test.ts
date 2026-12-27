import { describe, expect, it } from "vitest";

import { splitArgs } from "../src/slu/args";

describe("splitArgs", () => {
	it.each([
		["wm toggle", ["wm", "toggle"]],
		["  vd   switch-to\tleft ", ["vd", "switch-to", "left"]],
		["widget trigger '@seelen/system-tray'", ["widget", "trigger", "@seelen/system-tray"]],
		['resource load theme "C:\\My Themes\\a.yml"', ["resource", "load", "theme", "C:\\My Themes\\a.yml"]],
		["popup create '{\"title\":\"a b\"}'", ["popup", "create", '{"title":"a b"}']],
		['a "" b', ["a", "", "b"]],
		['--name="a b"', ["--name=a b"]],
		["", []],
		["   ", []],
	])("splits %j", (input, expected) => {
		expect(splitArgs(input)).toEqual(expected);
	});

	it("rejects a quote that is never closed", () => {
		expect(() => splitArgs('popup close "abc')).toThrow("quote");
	});
});
