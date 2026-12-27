// Shows which slu.exe is in use, and why the last key press failed.
const { streamDeckClient } = SDPIComponents;
const statusText = document.getElementById("status");
const failureText = document.getElementById("failure");

streamDeckClient.sendToPropertyInspector.subscribe(({ payload }) => {
	if (payload.event === "getStatus") {
		showStatus(payload.path);
	} else if (payload.event === "failure") {
		failureText.textContent = `Last press failed: ${payload.message}`;
		failureText.hidden = false;
	}
});

function showStatus(path) {
	statusText.classList.toggle("error", !path);
	if (path) {
		statusText.textContent = `Using ${path}`;
		return;
	}

	const link = document.createElement("a");
	link.href = "#";
	link.textContent = "Get Seelen UI";
	link.addEventListener("click", (ev) => {
		ev.preventDefault();
		streamDeckClient.send("openUrl", { url: "https://seelen.io/apps/seelen-ui" });
	});
	statusText.replaceChildren("slu.exe was not found. Install Seelen UI, or enter the path of slu.exe. ", link);
}

streamDeckClient.send("sendToPlugin", { event: "getStatus" });
