import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { locateSlu } from "../src/slu/locate";

describe("locateSlu", () => {
	let root: string;

	const createExe = (...segments: string[]): string => {
		const file = path.join(root, ...segments);
		mkdirSync(path.dirname(file), { recursive: true });
		writeFileSync(file, "");
		return file;
	};

	beforeEach(() => {
		root = mkdtempSync(path.join(tmpdir(), "slu-locate-"));
	});

	afterEach(() => rmSync(root, { recursive: true, force: true }));

	it("uses the configured path when it exists", () => {
		const configured = createExe("custom", "slu.exe");
		createExe("pf", "Seelen", "Seelen UI", "slu.exe");
		expect(locateSlu(configured, { ProgramFiles: path.join(root, "pf") })).toBe(configured);
	});

	it("ignores whitespace and quotes pasted around the configured path", () => {
		const configured = createExe("custom", "slu.exe");
		expect(locateSlu(`  "${configured}" `, {})).toBe(configured);
	});

	it("does not fall back when the configured path is missing", () => {
		createExe("pf", "Seelen", "Seelen UI", "slu.exe");
		expect(locateSlu(path.join(root, "nope", "slu.exe"), { ProgramFiles: path.join(root, "pf") })).toBeUndefined();
	});

	it("does not accept a folder as the configured path", () => {
		mkdirSync(path.join(root, "folder"));
		expect(locateSlu(path.join(root, "folder"), {})).toBeUndefined();
	});

	it("finds the default installer location", () => {
		const exe = createExe("pf", "Seelen", "Seelen UI", "slu.exe");
		expect(locateSlu(undefined, { ProgramFiles: path.join(root, "pf") })).toBe(exe);
	});

	it("finds the Microsoft Store execution alias", () => {
		const exe = createExe("local", "Microsoft", "WindowsApps", "slu.exe");
		expect(locateSlu("", { LOCALAPPDATA: path.join(root, "local") })).toBe(exe);
	});

	it("searches PATH, whatever the casing of the variable, skipping empty and relative entries", () => {
		const exe = createExe("on-path", "slu.exe");
		expect(locateSlu(undefined, { Path: ["", ".", path.join(root, "missing"), path.join(root, "on-path")].join(path.delimiter) })).toBe(exe);
	});

	it("returns undefined when Seelen UI is not installed", () => {
		expect(locateSlu(undefined, {})).toBeUndefined();
	});
});
