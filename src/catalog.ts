/**
 * An option the user can choose in the property inspector.
 */
export type CatalogItem = {
	/** Name of the key icon, in imgs/keys. */
	icon: string;
	/** Text shown in the property inspector. */
	label: string;
	/** Text shown on the key; the label when omitted. */
	title?: string;
	/** Value saved in the settings of the action. */
	value: string;
};

export const DEFAULT_WIDGET = "@seelen/system-tray";

/**
 * Widgets of Seelen UI 2.9.0 that open when triggered from slu.exe (src/static/widgets/*\/metadata.yml). Left out are the
 * widgets that are always visible, such as the dock, and those that need data slu.exe cannot send, such as dialogs.
 */
export const WIDGETS: CatalogItem[] = [
	{ icon: "system-tray", label: "System Tray", title: "System\nTray", value: DEFAULT_WIDGET },
	{ icon: "apps-menu", label: "Apps Menu", title: "Apps\nMenu", value: "@seelen/apps-menu" },
	{ icon: "bluetooth", label: "Bluetooth", value: "@seelen/bluetooth-popup" },
	{ icon: "calendar", label: "Calendar", value: "@seelen/calendar-popup" },
	{ icon: "keyboard", label: "Keyboard Selector", title: "Keyboard\nSelector", value: "@seelen/keyboard-selector" },
	{ icon: "media", label: "Media", value: "@seelen/media-popup" },
	{ icon: "network", label: "Network", value: "@seelen/network-popup" },
	{ icon: "notifications", label: "Notifications", value: "@seelen/notifications" },
	{ icon: "power", label: "Power Menu", title: "Power\nMenu", value: "@seelen/power-menu" },
	{ icon: "quick-settings", label: "Quick Settings", title: "Quick\nSettings", value: "@seelen/quick-settings" },
	{ icon: "settings", label: "Seelen UI Settings", title: "Seelen UI\nSettings", value: "@seelen/settings" },
	{ icon: "user", label: "User Menu", title: "User\nMenu", value: "@seelen/user-menu" },
	{ icon: "workspaces", label: "Workspaces Viewer", title: "Workspaces\nViewer", value: "@seelen/workspaces-viewer" },
];

export const CUSTOM_COMMAND = "custom";
export const DEFAULT_COMMAND = "wm toggle";

/**
 * Commands of slu.exe; the value holds its arguments (libs/slu-ipc/src/commands.rs).
 */
export const COMMANDS: CatalogItem[] = [
	{ icon: "window-manager", label: "Toggle Window Manager", title: "Window\nManager", value: DEFAULT_COMMAND },
	{ icon: "float-window", label: "Toggle Floating Window", title: "Float\nWindow", value: "wm toggle-float" },
	{ icon: "wallpaper-next", label: "Next Wallpaper", title: "Next\nWallpaper", value: "wallpaper next" },
	{ icon: "wallpaper-previous", label: "Previous Wallpaper", title: "Previous\nWallpaper", value: "wallpaper prev" },
	{ icon: "desktop-left", label: "Switch Desktop Left", title: "Desktop\nLeft", value: "vd switch-to left" },
	{ icon: "desktop-right", label: "Switch Desktop Right", title: "Desktop\nRight", value: "vd switch-to right" },
	{ icon: "desktop-up", label: "Switch Desktop Up", title: "Desktop\nUp", value: "vd switch-to up" },
	{ icon: "desktop-down", label: "Switch Desktop Down", title: "Desktop\nDown", value: "vd switch-to down" },
	{ icon: "desktop-new", label: "New Desktop", title: "New\nDesktop", value: "vd create-new-workspace" },
	{ icon: "desktop-new-row", label: "New Desktop Row", title: "New\nDesktop Row", value: "vd create-new-workspace-row" },
	{ icon: "desktop-close", label: "Close Desktop", title: "Close\nDesktop", value: "vd destroy-current-workspace" },
	{ icon: "restart", label: "Restart Seelen UI", title: "Restart\nSeelen UI", value: "restart" },
];

/**
 * Finds the item with the given value, if it is in the catalog.
 */
export function findItem(items: CatalogItem[], value: string): CatalogItem | undefined {
	return items.find((item) => item.value === value);
}
