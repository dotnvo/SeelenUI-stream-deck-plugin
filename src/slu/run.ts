import { execFile } from "node:child_process";

const DEFAULT_TIMEOUT = 10_000;

/**
 * Error thrown when slu.exe could not run a command; the message can be shown to the user.
 */
export class SluError extends Error {
	override readonly name = "SluError";
}

/**
 * Runs slu.exe directly, without a shell, so arguments never need quoting and cannot run anything else.
 * @param executable Full path of slu.exe.
 * @param args Arguments, one per item.
 * @param timeout Time to wait, in milliseconds, before the command is stopped.
 * @returns The output of the command.
 */
export function runSlu(executable: string, args: string[], timeout = DEFAULT_TIMEOUT): Promise<string> {
	return new Promise((resolve, reject) => {
		execFile(executable, args, { shell: false, timeout, windowsHide: true }, (error, stdout, stderr) => {
			if (!error) {
				resolve(stdout.trim());
			} else if (error.killed) {
				reject(new SluError(`Seelen UI did not respond within ${timeout / 1000} seconds`));
			} else {
				reject(new SluError(stderr.trim() || error.message));
			}
		});
	});
}
