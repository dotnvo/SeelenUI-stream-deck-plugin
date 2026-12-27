import streamDeck from "@elgato/streamdeck";

import { RunCommand } from "./actions/run-command";
import { TriggerWidget } from "./actions/trigger-widget";
import { registerPropertyInspector } from "./property-inspector";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new TriggerWidget());
streamDeck.actions.registerAction(new RunCommand());
registerPropertyInspector();

streamDeck.connect();
