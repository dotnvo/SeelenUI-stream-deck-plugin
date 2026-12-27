import { describe, expect, it } from "vitest";

import { runSlu, SluError } from "../src/slu/run";

// Node.js stands in for slu.exe, so the tests do not need Seelen UI.
const node = process.execPath;

describe("runSlu", () => {
	it("resolves with trimmed stdout", async () => {
		await expect(runSlu(node, ["-e", "console.log('ok')"])).resolves.toBe("ok");
	});

	it("passes arguments through untouched, without a shell", async () => {
		const args = ["@seelen/system-tray", "a b", "& calc", "%PATH%", "$(x)", '"quoted"'];
		const output = await runSlu(node, ["-e", "console.log(JSON.stringify(process.argv.slice(1)))", "--", ...args]);
		expect(JSON.parse(output)).toEqual(args);
	});

	it("rejects with stderr when the exit code is not zero", async () => {
		const run = runSlu(node, ["-e", "console.error('App(\"Widget not found\")'); process.exit(1)"]);
		await expect(run).rejects.toThrow(SluError);
		await expect(run).rejects.toThrow("Widget not found");
	});

	it("rejects when the executable cannot be started", async () => {
		await expect(runSlu("C:\\does\\not\\exist\\slu.exe", [])).rejects.toThrow(SluError);
	});

	it("rejects when the command takes too long", async () => {
		await expect(runSlu(node, ["-e", "setTimeout(() => {}, 10000)"], 300)).rejects.toThrow("did not respond");
	});
});
