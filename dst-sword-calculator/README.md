# DST Sword Calculator

*Part of the [mini projects hub](../README.md).*

A planning tool for the **Growing Sword Extended** mod for Don't Starve Together, in which a sword levels up from kills and can be prestiged without limit. **Every setting on the page is one of the mod's options**, with the same lists, labels and defaults as the game's mod settings. Pick the values players will see, check how long the sword takes to level and how far prestige takes it, then see which options to change from the defaults.

The page is a single `index.html` with inline CSS and JavaScript, with no dependencies. `update_options.py` copies the option lists from the mod (see [Updating the option lists](#updating-the-option-lists)).

## Running it

Open `index.html` directly, or pick **DST Sword Calculator** on the hub. On GitHub Pages it is served at `https://<user>.github.io/<repo>/dst-sword-calculator/`.

The **← All projects** link at the top goes back to the hub.

## What it models

The calculator uses the same formulas as the mod's prefab (`scripts/prefabs/growingswordextended.lua`, version 2.1.0):

```
Max level             =  ⌊(Damage CAP − Base damage) ÷ Damage per level⌋
Level cap             =  max level                                                  (new sword)
                      =  Prestige Base Levels + prestige max level increase × P     (prestige P)
EXP to reach level L  =  EXP to max level × (L ÷ max level) ^ Level curve           (new sword)
                      =  Prestige EXP to base levels × (L ÷ Prestige Base Levels) ^ Prestige level curve
Damage at level L     =  Base damage + Damage per level × L                         (new sword)
                      =  Prestige base damage + Prestige Damage per level × min(L, base levels)
                         + Damage past max level × max(0, L − base levels)          (prestige)
EXP per kill          =  enemy max health ÷ HP to XP   (Prestige HP to XP after a prestige), then Rounding Value
```

"The same as before" options take the value they copy, and a *Damage CAP* below *Base damage* counts as *Base damage*, as in the mod. With *Flat bonus damage* on, the tables also show how the damage splits into the weapon hit (up to *Base damage*) and the bonus hit.

It covers 54 of the mod's 59 options: the 17 that affect leveling and damage (section 1 of the page) and the 37 prestige perk options (section 5).

| modinfo section | Options |
|---|---|
| Basic options | Prestige |
| Damage options | Flat bonus damage, Base damage, Damage CAP, Damage per level |
| Prestige damage | Prestige base damage, Prestige Base Levels, Prestige Damage per level, prestige max level increase, Damage past max level |
| Crit, Speed, Multidrop, Range, On-hit healing and On-hit freezing options (P) | All of them |
| Basic EXP | Rounding Value, HP to XP, EXP to max level, Level curve |
| Prestige EXP | Prestige HP to XP, Prestige EXP to base levels, Prestige level curve |

Crafting and the HP-based bonus hits (Low HP and High HP buff) aren't modeled.

The perks follow the prefab's `applyCrit`, `calculateSpeed`, `calculateRange`, `healWeilder`, `applyFreeze` and `MultiDrop`. Each perk is `start + per prestige × P`, capped at its max. Crit, healing and freezing start at prestige 1. Bonus loot starts at *level needed* and adds a try every *bonus tries* prestiges. With *If multidrop will give EXP too* on, each extra drop gives the kill's EXP again, so the leveling times count each kill as 1 + the expected extra drops. That assumes the enemies are monsters or freezable, with loot, as spiders and hounds are.

Long lists (more than 12 entries) get a slider under the arrows to jump through them. Tick **Edit option lists** to try entries the mod doesn't have: type the entries in order, mark the default with `*`, and use `-1` for "The same as before" (or "infinite scaling" in *Max crit damage buff* and *Max speed buff*). Section 6 still compares against the mod's own lists and marks values that aren't in them.

## What's on the page

| Section | What it shows |
|---|---|
| 1. Mod options | The options as in-game arrow lists, with the max level, time to the first max level, what each prestige adds, damage after the prestiges shown, and a chart of damage over the sword's life. |
| 2. Levels | EXP, kills, time and damage for one climb. A Stage picker switches between the new sword and any prestige shown. |
| 3. Prestige stages | One row per climb: level cap, EXP, kills, time, total time and damage range. |
| 4. EXP per kill | What common enemies are worth (max health from the game's `tuning.lua`), and how many kills the first max level and the prestige 1 climb take. |
| 5. Prestige perks | The perk options, a summary of each perk at prestige 1 with its limit and the prestige that reaches it, and a table of every perk by prestige with the damage at the level cap and the average hit including crits. **Reset perks to defaults** resets only this section. |
| 6. What to change from default to get this state | Every option that differs from the mod's default, with the value to pick and how many clicks it is from the default. **Copy as text** copies the list. |

Three fields next to the chart are only for estimates and are not mod options: **Kills per minute** (default 4), **Enemy health** (default 100, a spider) and **Prestiges to show** (default 10, up to 100). If the level caps get very large, fewer prestiges are shown so the page stays fast.

## Updating the option lists

The option lists in `index.html` (the block between `BEGIN MOD_OPTIONS` and `END MOD_OPTIONS`) are copied from the mod's `modinfo.lua`. After changing the lists in the mod, run:

```
pip install lupa
python update_options.py "path/to/Growing Sword Extended/modinfo.lua"
```

`lupa` runs `modinfo.lua` with real Lua, so the copy always matches what the game reads. The script stops with an error if an option the calculator uses is missing. A new option, or a changed formula, also needs a change in the page's script (`META`, `settings()` and the model functions).

## Saved data

None. The page doesn't use `localStorage`, so every option goes back to its default when the page is reloaded.

## Changelog

### 2026-12 – prestige perks

- New *Prestige perks* section with the 37 perk options (crit, move speed, bonus loot, range, healing, freezing), a summary of each perk and a table by prestige.
- Bonus loot that gives EXP now shortens the leveling times.
- *What to change* is now section 6 and includes the perk options.

### 2026-12 – follows Growing Sword Extended 2.1.0

- The options, lists, labels and defaults are the mod's own, copied from `modinfo.lua` by `update_options.py`.
- The formulas are the mod's: prestige level cap from *Prestige Base Levels*, separate damage for levels added by prestige, *Prestige base damage* defaulting to the *Damage CAP*, *Rounding Value*, separate *Prestige HP to XP*, and the flat bonus damage split.
- EXP uses the mod's new *EXP to max level* and *Level curve* options.
- Long lists get a slider. Edited lists keep the order they are typed in, like `modinfo.lua`.
- The EXP per kill table uses real enemies with their health from the game.

### 2026-12 – endless prestige, separate normal and prestige options

- Prestige has no limit. Each prestige resets level and XP and raises the level cap.
- Normal and prestige leveling have their own damage and XP settings. The prestige ones default to the normal ones.
- Max level is calculated from starting damage, max damage and damage per level instead of being an option.
- Removed Max prestige, Prestige XP growth, Power kept, Boss XP, the Flat XP mode and prestige perks.
- Replaced the Lua code section with *What to change from default to get this state*.

### 2026-12 – simplified to mod options only

- Every setting is now a mod option. Max level, starting damage and boss XP are options instead of constants. The leveling curve is set by the *XP to max level* and *Level curve* options instead of being fitted to time targets.
- Removed the time targets, curve fitting, manual curve parameters, leveling graph, editable perk list and the "Check a weapon" section.
- Moved into the mini projects hub.
