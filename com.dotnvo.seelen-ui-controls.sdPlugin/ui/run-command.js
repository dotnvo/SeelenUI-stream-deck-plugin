// Shows the arguments only for the custom command.
const command = document.getElementById("command");
const custom = document.getElementById("custom");

command.addEventListener("valuechange", () => {
	custom.hidden = command.value !== "custom";
});
