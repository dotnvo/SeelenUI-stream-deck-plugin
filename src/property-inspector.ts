import streamDeck from "@elgato/streamdeck";

import { type CatalogItem, COMMANDS, CUSTOM_COMMAND, WIDGETS } from "./catalog";
import type { GlobalSettings } from "./slu";
import { locateSlu } from "./slu/locate";

/**
 * Answers the requests of the property inspectors: the options of their lists, and which slu.exe is in use.
 */
export function registerPropertyInspector(): void {
	streamDeck.ui.onSendToPlugin<{ event?: string }>(async ({ payload }) => {
		switch (payload.event) {
			case "getWidgets":
				return sendItems(payload.event, WIDGETS);
			case "getCommands":
				return sendItems(payload.event, [...COMMANDS, { label: "Custom", value: CUSTOM_COMMAND }]);
			case "getStatus":
				return sendStatus(await streamDeck.settings.getGlobalSettings<GlobalSettings>());
		}
	});

	streamDeck.settings.onDidReceiveGlobalSettings<GlobalSettings>(({ settings }) => sendStatus(settings));
}

/**
 * Shows why a command failed in the property inspector, if it is open.
 */
export function sendFailure(message: string): Promise<void> {
	return streamDeck.ui.sendToPropertyInspector({ event: "failure", message });
}

function sendItems(event: string, items: Pick<CatalogItem, "label" | "value">[]): Promise<void> {
	return streamDeck.ui.sendToPropertyInspector({ event, items: items.map(({ label, value }) => ({ label, value })) });
}

function sendStatus({ sluPath }: GlobalSettings): Promise<void> {
	return streamDeck.ui.sendToPropertyInspector({ event: "getStatus", path: locateSlu(sluPath) ?? null });
}
