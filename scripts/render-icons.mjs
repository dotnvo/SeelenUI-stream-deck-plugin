// Renders the PNG images that Stream Deck and Marketplace require from assets/plugin-icon.svg.
import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync } from "node:fs";

const svg = readFileSync("assets/plugin-icon.svg");
const imgs = "com.dotnvo.seelen-ui-controls.sdPlugin/imgs/plugin";

for (const [file, width] of [
	[`${imgs}/marketplace.png`, 256],
	[`${imgs}/marketplace@2x.png`, 512],
	["assets/marketplace-app-icon.png", 288],
]) {
	writeFileSync(file, new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng());
	console.log(`${file} (${width} px)`);
}
