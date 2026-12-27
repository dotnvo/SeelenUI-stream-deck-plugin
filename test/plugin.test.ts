import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_COMMAND, DEFAULT_WIDGET, COMMANDS, WIDGETS } from "../src/catalog";
import { FakeStreamDeck, PLUGIN } from "./stream-deck";

// Runs the built plugin (npm run build) against a stand-in for the Stream Deck app. Node.js stands in for slu.exe: it
// succeeds for `--version`, and fails for the commands of Seelen UI.
describe("plugin", () => {
	let deck: FakeStreamDeck;
	let empty: string;

	beforeEach(async () => {
		deck = new FakeStreamDeck();
		empty = mkdtempSync(path.join(tmpdir(), "slu-plugin-"));
		// An environment in which Seelen UI is not installed. PATH must be set: Windows child processes otherwise inherit it,
		// and the tests would control the Seelen UI of the developer.
		await deck.start({ SystemRoot: process.env.SystemRoot, TEMP: empty, TMP: empty, PATH: empty });
	});

	afterEach(() => {
		deck.stop();
		rmSync(empty, { recursive: true, force: true });
	});

	it("shows an alert when Seelen UI is not installed", async () => {
		deck.press("trigger-widget");
		await deck.waitFor((m) => m.event === "showAlert");
	});

	it("shows an alert when slu.exe fails", async () => {
		deck.globalSettings = { sluPath: process.execPath };
		deck.press("run-command", { command: "wm toggle" });
		await deck.waitFor((m) => m.event === "showAlert");
	});

	it("shows an alert when the custom arguments are empty", async () => {
		deck.globalSettings = { sluPath: process.execPath };
		deck.press("run-command", { command: "custom", customArgs: "  " });
		await deck.waitFor((m) => m.event === "showAlert");
	});

	it("runs custom arguments and confirms success", async () => {
		deck.globalSettings = { sluPath: process.execPath };
		deck.press("run-command", { command: "custom", customArgs: "--version" });
		await deck.waitFor((m) => m.event === "showOk");
		expect(deck.received.some((m) => m.event === "showAlert")).toBe(false);
	});

	it("titles keys after what they do", async () => {
		deck.press("trigger-widget", { widget: "@seelen/calendar-popup" });
		await deck.waitFor((m) => m.event === "setTitle" && m.payload?.title === "Calendar");
	});

	it("shows the icon of the chosen widget, and goes back to the default icon", async () => {
		deck.press("run-command", { command: "vd switch-to left" });
		const left = await deck.waitFor((m) => m.event === "setImage");
		expect(left.payload?.image).toMatch(/desktop-left|^data:image/);

		deck.received.length = 0;
		deck.sendAction("didReceiveSettings", "run-command", { controller: "Keypad", settings: { command: "custom" } });
		const custom = await deck.waitFor((m) => m.event === "setImage");
		expect(custom.payload?.image).toBeUndefined();
	});

	it("lists widgets and commands in the property inspector", async () => {
		deck.openPropertyInspector("trigger-widget");
		deck.sendAction("sendToPlugin", "trigger-widget", { event: "getWidgets" });
		const widgets = await deck.waitFor((m) => m.payload?.event === "getWidgets");
		expect(widgets.payload?.items).toHaveLength(WIDGETS.length);

		deck.sendAction("sendToPlugin", "trigger-widget", { event: "getCommands" });
		const commands = await deck.waitFor((m) => m.payload?.event === "getCommands");
		expect(commands.payload?.items).toHaveLength(COMMANDS.length + 1);
	});

	it("reports the slu.exe in use to the property inspector", async () => {
		deck.openPropertyInspector("trigger-widget");
		deck.sendAction("sendToPlugin", "trigger-widget", { event: "getStatus" });
		await deck.waitFor((m) => m.payload?.event === "getStatus" && m.payload.path === null);

		deck.send({ event: "didReceiveGlobalSettings", payload: { settings: { sluPath: process.execPath } } });
		await deck.waitFor((m) => m.payload?.event === "getStatus" && m.payload.path === process.execPath);
	});
});

describe("catalog", () => {
	it("can create and close the desktops it switches between", () => {
		expect(COMMANDS.map((item) => item.value)).toEqual(
			expect.arrayContaining(["vd create-new-workspace", "vd create-new-workspace-row", "vd destroy-current-workspace"]),
		);
	});

	it("has a different icon file for every item", () => {
		const icons = [...WIDGETS, ...COMMANDS].map((item) => item.icon);
		expect(new Set(icons).size).toBe(icons.length);
		for (const icon of icons) {
			expect(existsSync(`${PLUGIN}.sdPlugin/imgs/keys/${icon}.svg`), icon).toBe(true);
		}
	});

	it("has unique values that include the defaults", () => {
		for (const [items, fallback] of [
			[WIDGETS, DEFAULT_WIDGET],
			[COMMANDS, DEFAULT_COMMAND],
		] as const) {
			const values = items.map((item) => item.value);
			expect(new Set(values).size).toBe(values.length);
			expect(values).toContain(fallback);
		}
	});
});
