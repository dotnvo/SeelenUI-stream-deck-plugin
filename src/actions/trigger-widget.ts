import { action } from "@elgato/streamdeck";

import { type CatalogItem, DEFAULT_WIDGET, findItem, WIDGETS } from "../catalog";
import { SluAction } from "./slu-action";

/**
 * Opens a Seelen UI widget; most widgets close when they are triggered again.
 */
@action({ UUID: "com.dotnvo.seelen-ui-controls.trigger-widget" })
export class TriggerWidget extends SluAction<TriggerWidgetSettings> {
	protected override getArgs({ widget }: TriggerWidgetSettings): string[] {
		return ["widget", "trigger", widget || DEFAULT_WIDGET];
	}

	protected override getItem({ widget }: TriggerWidgetSettings): CatalogItem | undefined {
		return findItem(WIDGETS, widget || DEFAULT_WIDGET);
	}
}

type TriggerWidgetSettings = {
	/** Identifier of the widget. */
	widget?: string;
};
