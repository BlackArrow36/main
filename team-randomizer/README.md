# Team Randomizer

*Part of the [mini projects hub](../README.md).*

A small, dependency-free web page that splits a list of players into random, evenly sized teams. Players you roll with are remembered in a side panel, where you can organise them into folders and load them back in one click.

It is plain HTML, CSS and JavaScript. There is no build step, no server and no tracking. Everything is stored in your browser.

- [Features](#features)
- [Running it](#running-it)
- [User guide](#user-guide)
- [Data and privacy](#data-and-privacy)
- [Project structure](#project-structure)
- [How the code works](#how-the-code-works)
- [Adding a language](#adding-a-language)
- [Adding a colour theme](#adding-a-colour-theme)
- [Browser support and limitations](#browser-support-and-limitations)
- [Changelog](#changelog)

---

## Features

- **Fair team splits.** Team sizes never differ by more than one player (e.g. 8 players in 3 teams gives 3 / 3 / 2).
- **Fast ways to load players:**
  - type names one at a time;
  - paste a whole list into the name box;
  - use **Import list…** to paste a list or load a `.txt` / `.csv` file;
  - drop a text file anywhere on the page;
  - load a single saved player or a whole saved folder from the side panel.
- **Remembers your list.** The current player list, the number of teams and your settings survive a page reload.
- **Saved players.** Everyone you roll with is saved to the **Frequently used** panel, where players can be dragged into folders.
- **Manual adjustment.** Players can be dragged between teams after a roll.
- **Languages:** English, Polish and German. The browser language is detected automatically.
- **Colour themes:** Dark (the original look and the default), Light, Ocean, Forest, Sepia, or *System default*, which follows the operating system's light/dark setting.
- **Works on phones.** On narrow screens the layout stacks into a single column.

## Running it

Any of these work:

1. **Open the file:** double-click `team-randomizer/index.html`, or open the hub's `index.html` and pick **Team Randomizer**.
2. **GitHub Pages:** enable Pages for the repository (branch `main`, root folder). The app is then served at `https://<user>.github.io/<repo>/team-randomizer/`, and the hub at `https://<user>.github.io/<repo>/`.
3. **Local web server** (optional). From the repository root, run for example:
   ```sh
   python -m http.server 8000
   ```
   then open <http://localhost:8000/team-randomizer/>.

The **← All projects** link in the top bar goes back to the hub.

> Saved data is tied to the site the page is opened from, not to its folder, so lists saved on GitHub Pages before the app moved into `team-randomizer/` are still there. A list saved while using `file:///…/index.html` won't appear on the GitHub Pages copy, and the reverse is also true.

## User guide

### 1. Add players

| Method | How |
|---|---|
| One by one | Type a name in the box under the list and press **Enter** (or click **+**). |
| Paste a list | Paste several names into the same box. Every name is added at once. |
| Import dialog | Click **Import list…**, then paste text or choose a `.txt` / `.csv` file. The dialog shows how many names it found before you confirm. Tick **Replace the current list** to start from scratch. **Ctrl + Enter** imports. |
| Drop a file | Drag a text file onto any part of the page. The import dialog opens with its contents. |
| From saved players | Open the side panel (the ◀ button in the top-right corner). Click **«** next to a player to add that player, or **«** next to a folder to add everyone in it. |

**Accepted list format**

- Names can be separated by **new lines, commas, semicolons or tabs**.
- List numbering (`1.`, `2)`) and bullets (`-`, `*`, `•`) at the start of a name are removed.
- Quotes around a name (`"Anna"`) are removed. Extra spaces are trimmed.
- Duplicates are skipped. After an import you'll see how many names were added and how many were skipped.

For example, this text copied from a group chat:

```
1. Kasia
2. Tomek
3. Ola
- Marek
Piotr, Zosia; Wojtek
```

imports 7 players.

> Because commas separate names, a name written as `Smith, John` is split in two when pasted or imported. Type such names into the box by hand instead.
> For a spreadsheet, copy only the column with names (or save a one-column CSV) and leave out any header row. Files are read as UTF-8.

**Editing the list:** click a name to rename it, or click **×** to remove it. **Clear** empties the whole list after asking for confirmation.

### 2. Roll teams

1. Set **Number of teams** (a whole number, at least 2).
2. Click **Roll teams**. Any name still typed in the input box is added first.

The page checks the following before rolling:

- an empty list or a team count below 2 shows a message;
- more teams than players shows a message;
- if the players can't be split evenly, you're asked to confirm, and some teams get one extra player.

Click **Roll teams** again for a new draw. To fine-tune the result, **drag a player from one team to another**.

### 3. Frequently used panel

Open the panel with the ◀ button on the right edge of the page.

- Every player who has been in a roll is saved automatically into **General**.
- **+** creates a new folder. Type over its name to rename it. Folder names must be unique.
- **Drag** saved players between folders to organise them (e.g. *Monday football*, *Office*).
- **«** next to a folder adds everyone in it (including subfolders) to the current list. **«** next to a player adds only that player.
- **×** next to a player removes it from the saved players. **×** next to a folder deletes the folder *and the players saved in it*. On **General**, **×** empties the folder instead. Each of these asks for confirmation.

Each player name is saved only once across all folders. Moving a player to a folder takes the player out of the previous one.

### 4. Language and theme

Use the **Language** and **Theme** selectors at the top of the page. Both choices are remembered. Without a saved language, the page uses the browser's preferred language if it is supported, and English otherwise.

## Data and privacy

All data is kept in the browser's `localStorage` and never leaves your device.

| Key | Contents |
|---|---|
| `frequent` | Saved players and folders (the *Frequently used* panel). JSON tree, see below. The key name is kept from the first version so existing data still loads. |
| `teamRandomizer.players` | The current player list (JSON array of strings). |
| `teamRandomizer.teamCount` | Last used number of teams. |
| `teamRandomizer.language` | Language code (`en`, `pl`, `de`). |
| `teamRandomizer.theme` | Theme name (`system`, `dark`, `light`, `ocean`, `forest`, `sepia`). |

To reset everything, clear the site data in your browser's settings, or run `localStorage.clear()` in the developer console.

If the browser blocks storage (for example some private-browsing modes), the page still works, but a message warns that nothing will be remembered.

Format of the `frequent` value:

```json
{
  "type": "Folder",
  "fname": "Root Folder",
  "items": [],
  "folders": [
    { "type": "Folder", "fname": "General", "items": [{ "type": "Item", "name": "Anna" }], "folders": [] },
    { "type": "Folder", "fname": "Monday football", "items": [{ "type": "Item", "name": "Bartek" }], "folders": [] }
  ]
}
```

The internal names `Root Folder` and `General` are never translated. Only their on-screen labels change with the language. Data from older versions, which also stored an `id` field, loads without changes. Unreadable or duplicated entries are repaired on load.

## Project structure

All files live in the `team-randomizer/` folder of the hub repository.

```
index.html   Page markup, settings bar, import dialog; inline script that applies the theme before first paint
styles.css   All styling; colour themes are CSS custom properties
i18n.js      Translations (en, pl, de) and the tiny translation helper (window.I18n)
script.js    Application logic
README.md    This document
```

`i18n.js` must be loaded before `script.js`. Both are loaded with `defer`.

## How the code works

`script.js` is a single function that runs immediately (an IIFE) with `'use strict'`, so it adds no global variables. It is split into numbered sections:

| Section | Responsibility |
|---|---|
| 1. Storage | `storageGet` / `storageSet` / `readJSON` wrap `localStorage` in `try/catch`, so blocked storage or corrupt JSON never breaks the page. |
| 2. Data model | `Item` (a saved player) and `Folder` (a tree of folders and items). Names are unique across the whole tree. `toJSON` / `fromJSON` handle persistence, and `repair()` cleans bad data. |
| 3. State | `players` (current list), `teams` (last roll, as arrays of names), `frequent` (root `Folder`). |
| 4. Player list | `parseNames()` turns free text into names, `addPlayers()` / `addSinglePlayer()` / `renamePlayer()` / `removePlayer()`, the paste handler and the import dialog. |
| 5. Rolling teams | `shuffle()` (Fisher–Yates), `splitIntoTeams()` (sizes differ by at most one), `roll()` (validation), `rememberPlayers()` (saves to *General*), `renderTeams()`. |
| 6. Frequently used | `renderFolder()` / `renderSavedPlayer()` build the panel. Includes folder create, rename, delete and load actions. |
| 7. Drag & drop | `startDrag()` / `makeDropTarget()`. Each drag carries a `kind` (`saved` or `team`), so panel folders only accept saved players and teams only accept team members. Files dropped on the page open the import dialog. |
| 8. Language & theme | `setLanguage()` updates the collator used for sorting and re-renders everything. `applyTheme()` sets `data-theme` on `<html>`. |
| 9. UI helpers & start-up | `createEl`, `iconButton`, `showToast`, `togglePanel`, `init()`. |

The UI is redrawn from state: after any change, the relevant `render…()` function rebuilds that part of the page. All user-provided text is inserted with `textContent`, never as HTML.

### Translation helper (`i18n.js`)

- `I18n.t(key, params)` returns a translated string. `{placeholders}` are replaced from `params`. Missing keys fall back to English and print a console warning.
- Static text in `index.html` is marked with attributes that `I18n.apply()` fills in:
  - `data-i18n="key"` sets the element's text,
  - `data-i18n-placeholder`, `data-i18n-title` and `data-i18n-aria-label` set those attributes.
- `I18n.detect(saved)` chooses the language, and `I18n.setLanguage(code)` switches it.

## Adding a language

1. In `i18n.js`, copy the whole `en: { … }` block and paste it after the last language.
2. Change the key to the language's two-letter code (e.g. `fr`), and set `_name` to the language's own name (`'Français'`).
3. Translate every value. Keep `{placeholders}` such as `{name}`, `{count}`, `{n}` exactly as they are.
4. Reload the page. The language appears in the selector automatically, and browsers set to that language pick it by default.

Open the developer console and switch to the new language: a `[i18n] Missing translation…` warning lists any key you missed.

## Adding a colour theme

1. In `styles.css`, copy one of the `:root[data-theme="…"] { … }` blocks, give it a new name (e.g. `"rose"`) and adjust the colours. Set `color-scheme` to `light` or `dark` so native controls match.
2. In `script.js`, add the name to the `THEMES` array.
3. In `i18n.js`, add a label for it in every language. The key is `theme` + the capitalised name, e.g. `themeRose: 'Rose'`.

| Variable | Used for |
|---|---|
| `--bg`, `--text`, `--text-muted` | Page background, normal and secondary text |
| `--surface`, `--surface-raised`, `--surface-sunken` | Cards and panel; headings and hovered rows; team cards |
| `--border` | Card outlines |
| `--control-bg`, `--control-text`, `--control-border` | Inputs, selects, buttons |
| `--accent` | Focus rings, drop-target outline, hover border |
| `--danger`, `--success` | **×** and **«** / **+** buttons, error text |
| `--toggle-bg`, `--toggle-text` | The side-panel toggle button |
| `--scrollbar-thumb`, `--scrollbar-track` | Side-panel scrollbar |
| `--shadow`, `--backdrop` | Shadows and the dimmed background behind the dialog |

## Browser support and limitations

- Works in current versions of Chrome, Edge, Firefox and Safari. The import dialog uses the native `<dialog>` element (Safari 15.4+).
- Drag and drop uses the HTML5 drag-and-drop API, which most mobile browsers don't support. On phones, use the **«** buttons to load saved players. Moving players between teams after a roll isn't available there.
- A roll uses `Math.random()`, which is fine for picking teams but not suitable for anything security-related.

## Changelog

### 2026-12 – moved into the mini projects hub

- The app now lives in `team-randomizer/`. The repository root is a hub page that links to it and to future projects.
- New **← All projects** link in the top bar (translated in all three languages).
- Saved players and settings are kept: `localStorage` is per site, not per folder.

### 2026-11 – list import, languages, themes, bug fixes

**New**
- Import dialog (paste text or load a `.txt` / `.csv` file), multi-name paste into the add box, file drop anywhere on the page.
- **«** buttons in the side panel load a saved player or a whole folder into the list.
- The current list and number of teams are remembered between visits. A **Clear** button empties the list.
- English / Polish / German interface with automatic language detection.
- Six theme options: System default, Dark, Light, Ocean, Forest and Sepia.
- Responsive layout, keyboard focus styles, non-blocking messages instead of most `alert()` pop-ups.

**Fixed**
- Uneven splits created the wrong number of teams (e.g. 8 players in 3 teams gave 4 teams of 3/2/2/1).
- Asking for more teams than players froze the page in an infinite loop.
- A renamed player could no longer be removed and stayed in every roll.
- Every intermediate name typed while renaming was saved to *General*. Now only players who are actually rolled are saved.
- Folder renaming never checked for duplicate names (the check was inverted). Creating a second folder silently did nothing.
- Dragging a saved player onto a team deleted it from the saved players. Drags between the panel and the teams are now rejected.
- Drag and drop didn't work in Firefox (no drag data was set).
- Corrupt data in `localStorage` crashed the page on load.
- Empty or whitespace-only names could be added.
- The team-count box could disagree with the real value after a reload, and accepted values like `2.5`.
- Team numbering started at 0. Team members were sorted by character code instead of alphabetically.
- Removed a broken link to the deleted `kim_jest.html`, the unused `moveFolder` / `getItem` / `removeFolderByName` / `parseFolder` methods (one of which referenced an undefined variable), and accidental global variables.
- Unified the mixed Polish/English interface text through the translation system.
