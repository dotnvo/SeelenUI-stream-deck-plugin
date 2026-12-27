// Shows the arguments only for the custom command, and explains the commands that switch desktop.
const command = document.getElementById("command");
const custom = document.getElementById("custom");
const desktops = document.getElementById("desktops");

command.addEventListener("valuechange", () => {
	custom.hidden = command.value !== "custom";
	desktops.hidden = !command.value?.startsWith("vd switch-to ");
});
