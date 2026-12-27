import { lstatSync } from "node:fs";
import path from "node:path";

const EXECUTABLE = "slu.exe";

/**
 * Finds slu.exe, the command line interface of Seelen UI.
 *
 * A configured path is used as is: when it is wrong the result is `undefined` rather than another installation, so the
 * mistake is reported instead of hidden.
 * @param configured Path chosen by the user; empty to detect it automatically.
 * @param env Environment variables used to find the installation.
 * @returns The full path of slu.exe, or `undefined` when it was not found.
 */
export function locateSlu(configured?: string, env: NodeJS.ProcessEnv = process.env): string | undefined {
	const custom = cleanPath(configured);
	if (custom) {
		return isFile(custom) ? custom : undefined;
	}

	return candidates(env).find(isFile);
}

/**
 * Removes surrounding whitespace and quotes; Explorer's "Copy as path" adds quotes.
 */
function cleanPath(value?: string): string {
	return (value ?? "").trim().replace(/^"(.*)"$/, "$1").trim();
}

function candidates(env: NodeJS.ProcessEnv): string[] {
	const folders: string[] = [];

	// Default folder of the installer.
	if (env.ProgramFiles) {
		folders.push(path.join(env.ProgramFiles, "Seelen", "Seelen UI"));
	}

	// The installer adds its folder to PATH, which covers custom install locations.
	const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH");
	const pathValue = pathKey ? (env[pathKey] ?? "") : "";
	folders.push(...pathValue.split(path.delimiter).filter((folder) => path.isAbsolute(folder)));

	// Execution alias of the Microsoft Store version.
	if (env.LOCALAPPDATA) {
		folders.push(path.join(env.LOCALAPPDATA, "Microsoft", "WindowsApps"));
	}

	return folders.map((folder) => path.join(folder, EXECUTABLE));
}

/**
 * Uses `lstat`, as `stat` fails on the execution aliases of Microsoft Store apps.
 */
function isFile(file: string): boolean {
	try {
		return !lstatSync(file).isDirectory();
	} catch {
		return false;
	}
}
