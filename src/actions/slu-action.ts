import streamDeck, {
	type Action,
	type DidReceiveSettingsEvent,
	type KeyDownEvent,
	SingletonAction,
	type WillAppearEvent,
} from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import type { CatalogItem } from "../catalog";
import { sendFailure } from "../property-inspector";
import { slu } from "../slu";

/**
 * An action that runs slu.exe when its key is pressed, and shows an alert when that fails.
 */
export abstract class SluAction<T extends JsonObject> extends SingletonAction<T> {
	override onWillAppear(ev: WillAppearEvent<T>): Promise<void> {
		return this.#updateKey(ev.action, ev.payload.settings);
	}

	override onDidReceiveSettings(ev: DidReceiveSettingsEvent<T>): Promise<void> {
		return this.#updateKey(ev.action, ev.payload.settings);
	}

	override async onKeyDown(ev: KeyDownEvent<T>): Promise<void> {
		try {
			await slu(this.getArgs(ev.payload.settings));
			if (this.confirmsSuccess(ev.payload.settings)) {
				await ev.action.showOk();
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			streamDeck.logger.error(`${this.manifestId}: ${message}`);
			await Promise.all([ev.action.showAlert(), sendFailure(message)]);
		}
	}

	/** Gets the arguments for slu.exe; throws when the settings are not valid. */
	protected abstract getArgs(settings: T): string[];

	/** Gets the catalog item the user chose; `undefined` when it has no title and icon of its own. */
	protected abstract getItem(settings: T): CatalogItem | undefined;

	/** Determines whether to show a checkmark, for commands that may have no visible effect. */
	protected confirmsSuccess(_settings: T): boolean {
		return false;
	}

	/**
	 * Shows the title and icon of the chosen item. A title or icon set by the user in Stream Deck takes precedence.
	 */
	async #updateKey(action: Action<T>, settings: T): Promise<void> {
		if (action.isKey()) {
			const item = this.getItem(settings);
			await action.setTitle(item?.title ?? item?.label ?? "");
			await action.setImage(item && `imgs/keys/${item.icon}.svg`);
		}
	}
}
