import { type ChildProcess, spawn } from "node:child_process";
import path from "node:path";
import { type WebSocket, WebSocketServer } from "ws";

export const PLUGIN = "com.dotnvo.seelen-ui-controls";
const PLUGIN_DIR = path.resolve(`${PLUGIN}.sdPlugin`);

type Message = { event: string; context?: string; id?: string; payload?: Record<string, unknown> };

/**
 * Minimal stand-in for the Stream Deck app: starts the built plugin and talks to it over the plugin WebSocket protocol.
 */
export class FakeStreamDeck {
	readonly received: Message[] = [];
	globalSettings: Record<string, unknown> = {};

	#listeners = new Set<() => void>();
	#process?: ChildProcess;
	#server?: WebSocketServer;
	#socket?: WebSocket;

	async start(env: NodeJS.ProcessEnv = process.env): Promise<void> {
		const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
		this.#server = server;
		await new Promise((resolve) => server.once("listening", resolve));

		server.on("connection", (socket) => {
			this.#socket = socket;
			socket.on("message", (data) => {
				const message = JSON.parse(data.toString()) as Message;
				this.received.push(message);
				if (message.event === "getGlobalSettings") {
					this.send({ event: "didReceiveGlobalSettings", id: message.id, payload: { settings: this.globalSettings } });
				}
				this.#listeners.forEach((listener) => listener());
			});
		});

		const info = {
			application: { font: "", language: "en", platform: "windows", platformVersion: "10.0", version: "7.1.0.0" },
			colors: {},
			devicePixelRatio: 1,
			devices: [{ id: "device", name: "Test", size: { columns: 5, rows: 3 }, type: 0 }],
			plugin: { uuid: PLUGIN, version: "1.0.0.0" },
		};
		const { port } = server.address() as { port: number };
		const args = ["bin/plugin.js", "-port", `${port}`, "-pluginUUID", "test", "-registerEvent", "registerPlugin", "-info", JSON.stringify(info)];
		this.#process = spawn(process.execPath, args, { cwd: PLUGIN_DIR, env, stdio: "inherit" });

		await this.waitFor((message) => message.event === "registerPlugin");
	}

	stop(): void {
		this.#process?.kill();
		this.#socket?.terminate();
		this.#server?.close();
	}

	send(message: Record<string, unknown>): void {
		this.#socket?.send(JSON.stringify(message));
	}

	/** Sends an action event, such as `keyDown`, for the action with the given UUID suffix. */
	sendAction(event: string, action: string, payload: Record<string, unknown>): void {
		this.send({ action: `${PLUGIN}.${action}`, context: "key", device: "device", event, payload });
	}

	press(action: string, settings: Record<string, unknown> = {}): void {
		const payload = { controller: "Keypad", coordinates: { column: 0, row: 0 }, isInMultiAction: false, resources: {}, settings, state: 0 };
		this.sendAction("willAppear", action, payload);
		this.sendAction("keyDown", action, payload);
	}

	openPropertyInspector(action: string): void {
		const payload = { controller: "Keypad", coordinates: { column: 0, row: 0 }, isInMultiAction: false, resources: {}, settings: {}, state: 0 };
		this.sendAction("willAppear", action, payload);
		this.send({ action: `${PLUGIN}.${action}`, context: "key", device: "device", event: "propertyInspectorDidAppear" });
	}

	/** Resolves with the first matching message, including those already received. */
	waitFor(predicate: (message: Message) => boolean, timeout = 3000): Promise<Message> {
		return new Promise((resolve, reject) => {
			const check = (): void => {
				const match = this.received.find(predicate);
				if (match) {
					clearTimeout(timer);
					this.#listeners.delete(check);
					resolve(match);
				}
			};
			const timer = setTimeout(() => {
				this.#listeners.delete(check);
				reject(new Error(`Timed out; received ${JSON.stringify(this.received)}`));
			}, timeout);
			this.#listeners.add(check);
			check();
		});
	}
}
