import streamDeck from "@elgato/streamdeck";

import { locateSlu } from "./locate";
import { runSlu } from "./run";

/**
 * Settings shared by every action of the plugin.
 */
export type GlobalSettings = {
	/** Path of slu.exe chosen by the user; empty to detect it automatically. */
	sluPath?: string;
};

/**
 * Runs a Seelen UI command with the slu.exe that is configured or detected.
 */
export async function slu(args: string[]): Promise<void> {
	const { sluPath } = await streamDeck.settings.getGlobalSettings<GlobalSettings>();
	const executable = locateSlu(sluPath);
	if (!executable) {
		throw new Error(sluPath ? `slu.exe was not found at ${sluPath}` : "slu.exe was not found; is Seelen UI installed?");
	}

	const output = await runSlu(executable, args);
	if (output) {
		streamDeck.logger.info(`slu ${args.join(" ")}: ${output}`);
	}
}
