"""Copy the Growing Sword Extended option lists from modinfo.lua into index.html.

Usage:
    python update_options.py "path/to/Growing Sword Extended/modinfo.lua"

Runs modinfo.lua with real Lua through lupa (pip install lupa), then replaces the block between
"BEGIN MOD_OPTIONS" and "END MOD_OPTIONS" in index.html. Only the options the calculator uses are copied.
"""
import json
import pathlib
import sys

import lupa.lua51 as lupa

# The options the calculator models (leveling, damage and prestige perks), by modinfo name, in modinfo order
USED = [
    "ifprestige",
    "flat_bonus_damage", "base_damage", "damage_cap", "damage_buff",
    "prestige_base_damage", "prestige_base_levels", "prestige_damage_buff", "prestige_levels", "prestige_damage_past_max",
    # Prestige perks
    "crit_buff", "crit_base", "crit_chance_base", "max_crit_buff", "max_crit_chance",
    "crit_damage_per_prestige", "crit_chance_per_prestige",
    "speed_buff", "speed_per_prestige", "max_speed_buff",
    "multidrop_buff", "multidrop_gives_xp", "prestige_levels_to_multidrop", "prestige_levels_per_multidrop",
    "multidrop_max_chance_decrease_per_chance", "minimal_multidrop_chance", "maximal_multidrop_chance",
    "multidrop_chance_per_tries_left", "base_multidrop_chance",
    "base_range", "range_buff", "range_increase_per_level", "max_range",
    "healing_buff", "healing_max_chance", "healing_base_chance", "healing_chance_per_prestige",
    "static_or_percent_healing", "healing_ammount_per_prestige", "max_heal",
    "freeze_buff", "freeze_max_chance", "freeze_base_chance", "freeze_chance_per_prestige",
    "freeze_base", "freeze_max", "freeze_increase",
    # EXP
    "rounding", "hp_xp", "xp_to_max", "xp_curve",
    "prestige_hp_xp", "prestige_xp_to_max", "prestige_xp_curve",
]


def number(v):
    return int(v) if float(v).is_integer() else float(v)


def main():
    modinfo = pathlib.Path(sys.argv[1])
    page = pathlib.Path(__file__).with_name("index.html")

    lua = lupa.LuaRuntime()
    env = lua.eval("{}")
    chunk = lua.globals().loadstring(modinfo.read_text(encoding="utf-8"), "modinfo.lua")
    lua.globals().setfenv(chunk, env)
    chunk()

    found, section = {}, ""
    for _, opt in env.configuration_options.items():
        if opt.name == "":  # title("...") section header
            section = opt.label
        elif opt.name in USED:
            found[opt.name] = {
                "name": opt.name,
                "section": section,
                "label": opt.label,
                "hover": opt.hover or "",
                "default": number(opt.default),
                "options": [[number(o.data), o.description] for _, o in opt.options.items()],
            }
    missing = [n for n in USED if n not in found]
    if missing:
        sys.exit(f"modinfo.lua has no option named: {', '.join(missing)}")

    lines = [
        f"// BEGIN MOD_OPTIONS: copied from modinfo.lua {env.version} by update_options.py. Don't edit by hand.",
        f"const MOD_VERSION = {json.dumps(env.version)};",
        "const MOD_OPTIONS = [",
        *[f"  {json.dumps(found[n], ensure_ascii=False)}," for n in USED],
        "];",
        "// END MOD_OPTIONS",
    ]
    html = page.read_text(encoding="utf-8")
    start = html.index("// BEGIN MOD_OPTIONS")
    end = html.index("// END MOD_OPTIONS") + len("// END MOD_OPTIONS")
    page.write_text(html[:start] + "\n".join(lines) + html[end:], encoding="utf-8")
    print(f"Copied {len(USED)} options from modinfo.lua {env.version}")


if __name__ == "__main__":
    main()
