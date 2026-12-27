# Controls for Seelen UI

A [Stream Deck](https://www.elgato.com/stream-deck) plugin that controls [Seelen UI](https://github.com/eythaann/Seelen-UI) on Windows through its command line interface, `slu.exe`.

This is an unofficial plugin; it is not affiliated with Seelen or Elgato.

## Actions

- **Trigger Widget** opens a Seelen UI widget, such as the system tray, calendar or quick settings. Most widgets close when you press the key again. Popups open at the mouse pointer.
- **Run Command** toggles the window manager or a floating window, changes the wallpaper, creates, closes and switches virtual desktops, or restarts Seelen UI. Choose **Custom** to enter any other `slu.exe` arguments, for example `vd switch-to 2`.

Seelen UI arranges virtual desktops in rows and columns, separately for each monitor, and the desktop commands act on the monitor under the mouse pointer. **New Desktop** adds a column and **New Desktop Row** adds a row; the switch commands do nothing when there is no desktop in that direction. **Close Desktop** closes the whole column, or the row when there is only one column, and moves its windows to the next one.

Each key shows the icon and name of what you choose; you can replace both in the Stream Deck app.

A key shows an alert when a command fails. Select the key in the Stream Deck app before pressing it to see the reason.

![Key icons](docs/key-icons.png)

## Requirements

- Windows 10 or later
- Stream Deck 7.1 or later
- Seelen UI, running. Tested with 2.9.0.

`slu.exe` is detected automatically. If you installed Seelen UI somewhere unusual, enter the path in the settings of any key; it applies to all keys.

## Development

Requires Node.js 24 or later.

```sh
npm install
npm run build
npm test                # needs a build first
npx streamdeck link com.dotnvo.seelen-ui-controls.sdPlugin   # then restart Stream Deck once
npm run watch           # rebuild and reload on change
```

`node scripts/render-icons.mjs` renders the PNG icons from `assets/plugin-icon.svg`.

To build the installer, increment the four-part `Version` in `manifest.json` and run `.\build.ps1`. It installs the locked dependencies, runs the tests, and writes `dist/Seelen-UI-Controls-<version>.streamDeckPlugin`. GitHub Actions runs the same script on pull requests and pushes to main.

See [RELEASING.md](RELEASING.md) for releases and the Marketplace submission.
