# Mini projects

A hub for small, self-contained web tools. Each project is plain HTML, CSS and JavaScript in its own folder. There is no build step, no server and no tracking.

Open `index.html` to see the list of projects and pick one.

## Projects

| Project | Folder | What it does |
|---|---|---|
| [Team Randomizer](team-randomizer/README.md) | `team-randomizer/` | Splits a list of players into random, evenly sized teams and remembers the people you play with. English, Polish and German. |
| [DST Sword Calculator](dst-sword-calculator/README.md) | `dst-sword-calculator/` | Previews the options of the Growing Sword Extended mod for Don't Starve Together (levels, EXP, endless prestige, prestige perks) with the mod's own lists and formulas, and lists which options to change from the defaults. |

## Running it

1. **Open the file:** double-click `index.html`. The hub and every project work straight from disk.
2. **GitHub Pages:** enable Pages for the repository (branch `main`, root folder). The hub is served at `https://<user>.github.io/<repo>/`, and each project at `https://<user>.github.io/<repo>/<folder>/`.
3. **Local web server** (optional), for example:
   ```sh
   python -m http.server 8000
   ```
   then open <http://localhost:8000>.

## Structure

```
index.html             The hub page: a card for each project (styles are inline)
README.md              This document
dst-sword-calculator/  DST Sword Calculator – see its own README.md
team-randomizer/       Team Randomizer – see its own README.md
```

## Adding a project

1. Create a folder for it next to the existing project folders, with its own `index.html` (and a `README.md`).
2. In the hub's `index.html`, copy the Team Randomizer `<li class="project">` card and change the link, title, description, tags and `--project-color`.
3. Link to `your-folder/index.html`, not just `your-folder/`. A bare folder link works on GitHub Pages but shows a folder listing when the hub is opened from disk.
4. Optionally add a link back to the hub (`../index.html`) in the project's header, like Team Randomizer's **← All projects**.
5. Add a row to the [Projects](#projects) table above.

### Saved data

`localStorage` is shared by every page on the same site. On GitHub Pages that means all projects in this repository (and in fact every Pages repository of the same user). To keep projects from overwriting each other's data, prefix every storage key with the project's name, as Team Randomizer does (`teamRandomizer.players`, `teamRandomizer.theme`, …).

Keys already in use:

| Project | Keys |
|---|---|
| Team Randomizer | `frequent`, `teamRandomizer.*` |
| DST Sword Calculator | none |
