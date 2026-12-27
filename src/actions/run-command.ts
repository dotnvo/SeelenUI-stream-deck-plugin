import { action } from "@elgato/streamdeck";

import { type CatalogItem, COMMANDS, CUSTOM_COMMAND, DEFAULT_COMMAND, findItem } from "../catalog";
import { splitArgs } from "../slu/args";
import { SluAction } from "./slu-action";

/**
 * Runs one of the Seelen UI commands, or any arguments the user enters.
 */
@action({ UUID: "com.dotnvo.seelen-ui-controls.run-command" })
export class RunCommand extends SluAction<RunCommandSettings> {
	protected override getArgs({ command, customArgs }: RunCommandSettings): string[] {
		const args = splitArgs((command === CUSTOM_COMMAND ? customArgs : command || DEFAULT_COMMAND) ?? "");
		if (args.length === 0) {
			throw new Error("Enter the arguments to run");
		}
		return args;
	}

	protected override getItem({ command }: RunCommandSettings): CatalogItem | undefined {
		return findItem(COMMANDS, command || DEFAULT_COMMAND);
	}

	protected override confirmsSuccess({ command }: RunCommandSettings): boolean {
		return command === CUSTOM_COMMAND;
	}
}

type RunCommandSettings = {
	/** Arguments of the chosen command, or `custom`. */
	command?: string;
	/** Arguments entered by the user, for the custom command. */
	customArgs?: string;
};
