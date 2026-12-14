"""Everything a character carries or wears: ware, armor, weapons, gear, the
foci that are gear, and vehicles.

The mirror of :mod:`app.chummer_import.gear`.
"""

from __future__ import annotations

import uuid
import xml.etree.ElementTree as ET
from typing import Any

from ..data_loader import catalog, catalog_list
from ..data_loader._xml import parse_data
from ..engine.gear.ammo import ammo_fits_weapon
from ..engine.gear.weapons.hosts import ware_weapon_specs
from ..engine.lookups import _focus_by_id
from ..models import CharacterState, FocusInstall, GearInstall
from ._common import _Ctx, _Names, _player_text, _storage_locations, _sub
from .data_fields import _definitions, _from_data
from .improvements import _bonus_improvements, _Imp, _text, _with_rows, _write_improvements
from .metatype import export_metatype_weapons
from .natural_weapons import weapons_of, write_added_weapon


def _plain_decimal(value: float) -> str:
    """A decimal as Chummer writes one (`0.9`, `-0.1`, `1`): no float noise."""
    return f"{value:.6f}".rstrip("0").rstrip(".") or "0"


def _ware_writer(state: CharacterState, names: _Names) -> Any:
    """Return ``(by_parent, emit)`` for cyber- and bioware rows.

    An implant with a `<selectskill>` or `<hardwires>` bonus also carries the
    skill that was picked for it. This app keys those picks by the *install*
    row, whose id is regenerated on every import, so the pick travels on the
    implant itself rather than in a map of ids.
    """

    def _picks_of(inst_id: str) -> list[tuple[str, str]]:
        prefix = f"ware:{inst_id}:"
        return sorted((key[len(prefix) :], value) for key, value in state.skill_picks.items() if key.startswith(prefix))

    gear_by_parent, emit_gear = _gear_writer(state, names)
    weapon_specs = ware_weapon_specs(state)
    gear_specs = {row["id"]: row for row in catalog_list("gear")}
    ware_specs = {row["id"]: row for kind in ("cyberware", "bioware") for row in catalog()[kind]["items"]}
    by_parent: dict[str | None, list[Any]] = {}
    for r in [*state.cyberware, *state.bioware]:
        by_parent.setdefault(r.parent_id, []).append(r)

    def emit(parent_el: ET.Element, rowset: list[Any], tag: str) -> None:
        for r in rowset:
            w = _sub(parent_el, tag)
            _sub(w, "guid", r.id)
            _sub(w, "sourceid", r.ware_id)
            _sub(w, "name", names["ware"].get(r.ware_id, ""))
            _player_text(w, r)
            _sub(w, "grade", r.grade)
            _sub(w, "rating", r.rating)
            spec = ware_specs.get(r.ware_id) or {}
            if r.id in weapon_specs:
                _sub(w, "weaponguid", _ware_weapon_guid(r.id))
            if (
                spec.get("category") == "Cyberlimb"
                or spec.get("limbslot")
                or spec.get("inherit_attributes")
                or spec.get("mounts_to")
                or spec.get("modular_mount")
                or spec.get("blocks_mounts")
            ):
                # Cyberware.Load reads these saved fields rather than
                # rebuilding the limb/connector from the catalog definition.
                _sub(w, "category", spec.get("category") or "")
                _sub(w, "limbslot", spec.get("limbslot") or "")
                _sub(w, "limbslotcount", spec.get("limbslotcount") or "1")
                _sub(w, "inheritattributes", "True" if spec.get("inherit_attributes") else "False")
                _sub(w, "hasmodularmount", spec.get("modular_mount") or "")
                _sub(w, "plugsintomodularmount", spec.get("mounts_to") or "")
                _sub(w, "blocksmounts", ",".join(spec.get("blocks_mounts") or []))
            if getattr(r, "free", False):
                # Chummer's free purchase: `Cyberware.Purchase` sets Cost "0"
                _sub(w, "cost", 0)
            elif getattr(r, "cost", None) is not None:
                _sub(w, "cost", r.cost)
            if r.side:
                _sub(w, "location", r.side)
            if r.extra:
                _sub(w, "extra", r.extra)
            if getattr(r, "included", False):
                _sub(w, "included", "True")
            # Chummer's mark for "came with its parent": the parent's guid.
            # Empty on a top-level piece and on anything bought for a parent.
            _sub(w, "parentid", r.parent_id if r.parent_id and getattr(r, "included", False) else "")
            _sub(w, "discountedcost", "True" if getattr(r, "discounted", False) else "False")
            _sub(w, "essdiscount", getattr(r, "ess_discount", 0) or 0)
            # the `...nonretroactive` multipliers the piece holds in career
            # (`Cyberware.Load` takes 0 and 1 for a piece without them)
            _sub(w, "extraessadditivemultiplier", _plain_decimal(getattr(r, "ess_extra_additive", None) or 0.0))
            _sub(
                w,
                "extraessmultiplicativemultiplier",
                _plain_decimal(
                    1.0 if getattr(r, "ess_extra_multiplicative", None) is None else r.ess_extra_multiplicative
                ),
            )
            kind = "cyberware" if r.ware_id in _definitions("cyberware") else "bioware"
            _sub(w, "improvementsource", kind.capitalize())
            _from_data(w, kind, r.ware_id, included=bool(getattr(r, "included", False)))
            picks = _picks_of(r.id)
            if picks:
                picks_el = _sub(w, "skillpicks")
                for index, skill in picks:
                    pick = _sub(picks_el, "pick")
                    _sub(pick, "index", index)
                    _sub(pick, "skill", skill)
            kids = by_parent.get(r.id)
            if kids:
                emit(_sub(w, "children"), kids, tag)
            # what it holds (a Chemical Gland's chemical)
            held = gear_by_parent.get(r.id) or []
            if r.id in weapon_specs:
                held = [g for g in held if not ammo_fits_weapon(gear_specs.get(g.gear_id) or {}, weapon_specs[r.id])]
            if held:
                emit_gear(_sub(w, "gears"), held)

    return by_parent, emit


def _export_ware(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write cyber- and bioware, re-nested by parent. What sits in a vehicle
    mod (a drone arm's Shock Hand) is written with the mod instead."""
    by_parent, emit = _ware_writer(state, names)
    cyber_ids = {r.id for r in state.cyberware}
    bio_ids = {r.id for r in state.bioware}
    top = by_parent.get(None, [])
    # Chummer has no `<biowares>`: bioware is a `<cyberware>` told apart by its
    # `<improvementsource>`, and one written anywhere else is lost on opening
    emit(_sub(root, "cyberwares"), [r for r in top if r.id in cyber_ids or r.id in bio_ids], "cyberware")
    _mark_prototype_transhuman_ware(root, ctx)
    _export_ware_improvements(root, state, by_parent, top, cyber_ids)


def _mark_prototype_transhuman_ware(root: ET.Element, ctx: _Ctx) -> None:
    """`<prototypetranshuman>` on the bioware Prototype Transhuman's allowance
    covers. `Cyberware.Load` reads the mark off the save alone and counts a
    marked piece's essence as 0; with none, Chummer charged every piece in
    full and opened the character with less Essence than this app gave. The
    engine waives whole pieces, as Chummer does (`pricing.py`).
    """
    if not float(ctx["derived"].get("prototype_transhuman_ess") or 0):
        return
    waived = {
        str(row.get("id") or "") for row in ctx["derived"].get("bioware") or [] if row.get("prototype_transhuman")
    }
    # False on the rest, as `Cyberware.Save` writes it: read back, the
    # unticked stay unticked rather than leaving the engine to pick again
    for el in root.iter("cyberware"):
        if el.findtext("improvementsource") == "Bioware":
            _sub(el, "prototypetranshuman", "True" if el.findtext("guid") in waived else "False")


def _export_ware_improvements(
    root: ET.Element,
    state: CharacterState,
    by_parent: dict[str | None, list[Any]],
    top: list[Any],
    cyber_ids: set[str],
) -> None:
    """What `Cyberware.Create` leaves in `<improvements>` when it runs an
    implant's `<bonus>` at its rating, under the implant's guid — Chummer
    never runs it again on load. Only the implants written above: one in a
    vehicle mod works on the vehicle, not the character."""
    definitions = {
        node.findtext("id") or "": node
        for name, path in (("cyberware.xml", "./cyberwares/cyberware"), ("bioware.xml", "./biowares/bioware"))
        for node in parse_data(name).findall(path)
    }
    stack = list(top)
    while stack:
        row = stack.pop()
        stack.extend(by_parent.get(row.id) or [])
        definition = definitions.get(row.ware_id)
        bonus = definition.find("bonus") if definition is not None else None
        if definition is None or bonus is None:
            continue
        source = "Cyberware" if row.id in cyber_ids else "Bioware"
        owner = definition.findtext("name") or ""
        prefix = f"ware:{row.id}:"
        skills = {key[len(prefix) :]: value for key, value in state.skill_picks.items() if key.startswith(prefix)}
        rows = _bonus_improvements(bonus, int(row.rating or 1), row.extra or "", skills=skills)
        _write_improvements(root, _with_rows(root, rows, row.id, owner), row.id, source)


def _export_armor(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write armor and its mods."""
    armors = _sub(root, "armors")
    locations = _storage_locations(root, "armorlocations", state.armor_locations)
    amods_by_parent: dict[str | None, list[Any]] = {}
    for mrow in state.armor_mods:
        amods_by_parent.setdefault(mrow.parent_id, []).append(mrow)
    gear_by_parent, emit_gear = _gear_writer(state, names)
    for a in state.armor:
        el = _sub(armors, "armor")
        _sub(el, "guid", a.id)
        _sub(el, "sourceid", a.armor_id)
        _sub(el, "name", names["armor"].get(a.armor_id, ""))
        _player_text(el, a, "armorname")
        if a.location in locations:
            _sub(el, "location", a.location)
        if a.free:
            _sub(el, "cost", 0)
        elif a.cost is not None:
            _sub(el, "cost", a.cost)
        _sub(el, "rating", a.rating)
        _sub(el, "equipped", "True" if a.equipped else "False")
        _sub(el, "discountedcost", "True" if a.discounted else "False")
        _from_data(el, "armor", a.armor_id)
        mods = _sub(el, "armormods")
        for mrow in amods_by_parent.get(a.id, []):
            mm = _sub(mods, "armormod")
            _sub(mm, "guid", mrow.id)
            _sub(mm, "sourceid", mrow.mod_id)
            _sub(mm, "name", names["armormod"].get(mrow.mod_id, ""))
            _sub(mm, "rating", mrow.rating)
            _sub(mm, "included", "True" if mrow.included else "False")
            if mrow.stack_with:
                _sub(mm, "extra", mrow.stack_with)
            if mrow.free and not mrow.included:
                _sub(mm, "cost", 0)
            _from_data(mm, "armormod", mrow.mod_id, included=bool(mrow.included))
        # the gear it carries (a Holster, a Medkit), as Chummer keeps it
        carried = gear_by_parent.get(a.id)
        if carried:
            emit_gear(_sub(el, "gears"), carried)
    _export_armor_improvements(root, state, amods_by_parent)


def _export_armor_improvements(
    root: ET.Element, state: CharacterState, amods_by_parent: dict[str | None, list[Any]]
) -> None:
    """What `Armor.Create` and `ArmorMod.Create` leave in `<improvements>`
    when they run the `<bonus>` at the piece's rating, under its guid. Armor
    not worn keeps them disabled, its mods' with it."""
    armor = parse_data("armor.xml")
    definitions = {
        node.findtext("id") or "": node for node in [*armor.findall("./armors/armor"), *armor.findall("./mods/mod")]
    }
    for a in state.armor:
        for row, ref, source in [
            (a, a.armor_id, "Armor"),
            *((m, m.mod_id, "ArmorMod") for m in amods_by_parent.get(a.id, [])),
        ]:
            definition = definitions.get(ref)
            bonus = definition.find("bonus") if definition is not None else None
            if definition is None or bonus is None:
                continue
            rows = _bonus_improvements(bonus, int(row.rating or 1), None)
            owner = definition.findtext("name") or ""
            _write_improvements(root, _with_rows(root, rows, row.id, owner), row.id, source, enabled=a.equipped)


def _ware_weapon_guid(install_id: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"chummer-web:ware-weapon:{install_id}"))


def mounted_weapons(state: CharacterState) -> dict[str, str]:
    """Weapon row id -> the id of the mount it is bolted to.

    Chummer keeps such a gun inside the mount's own `<weapons>`, not the
    character's, and drops anything else that links the two on save — so the
    export writes it there and only there. A mount on a vehicle the character
    no longer has is not written, and its gun stays with the character's
    weapons; a gun two mounts name goes in the first."""
    vehicles = {v.id for v in [*state.vehicles, *state.drones]}
    weapons = {w.id for w in state.weapons}
    out: dict[str, str] = {}
    for row in state.weapon_mounts or []:
        if row.weapon_install_id in weapons and row.parent_id in vehicles:
            out.setdefault(row.weapon_install_id, row.id)
    return out


def _export_weapons(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write weapons and their accessories — all but the mounted ones, which
    `_emit_weapon_mounts` writes into their mount."""
    # the natural weapons the qualities wrote are already in it
    weapons = weapons_of(root)
    emit_weapon = _weapon_writer(state, names)
    mounted = mounted_weapons(state)
    for w in state.weapons:
        if w.id not in mounted:
            emit_weapon(weapons, w)

    wacc_by_parent: dict[str | None, list[Any]] = {}
    for arow in state.weapon_accessories:
        wacc_by_parent.setdefault(arow.parent_id, []).append(arow)
    mountless = _mountless_accessories()
    gear_by_parent, emit_gear = _gear_writer(state, names)
    specs = ware_weapon_specs(state)
    gear_specs = {row["id"]: row for row in catalog_list("gear")}
    for inst in [*state.cyberware, *state.bioware]:
        spec = specs.get(inst.id)
        if not spec:
            continue
        el = _sub(weapons, "weapon")
        _sub(el, "guid", _ware_weapon_guid(inst.id))
        _sub(el, "sourceid", spec["id"])
        _sub(el, "name", spec["name"])
        _sub(el, "parentid", inst.id)
        _sub(el, "cyberware", "True")
        _sub(el, "cost", 0)
        _from_data(el, "weapon", spec["id"])
        # a ware weapon the data file lacks keeps the catalogue's values
        for key in ("category", "type", "reach", "damage", "ap", "mode", "rc", "ammo", "accuracy", "useskill"):
            if el.find(key) is None:
                _sub(el, key, spec.get(key) or "")
        _emit_weapon_contents(el, inst.id, inst.loaded_ammo_id, gear_by_parent, emit_gear, specs, gear_specs)
        _emit_accessories(el, inst.id, wacc_by_parent, names, mountless)

    export_metatype_weapons(weapons, state, ctx)


def _mountless_accessories() -> set[str]:
    """Chummer writes "None" for an accessory that takes no mount; one that
    wants a mount and found none keeps its empty value, and its error."""
    return {str(row["id"]) for row in catalog().get("weapon_accessories") or [] if not row.get("mounts")}


def _emit_weapon_contents(
    el: ET.Element,
    inst_id: str,
    loaded_ammo_id: str | None,
    gear_by_parent: dict[str | None, list[Any]],
    emit_gear: Any,
    specs: dict[str, Any],
    gear_specs: dict[str, Any],
) -> None:
    # Web extension: ammunition ownership/selection, not Chummer clips.
    if loaded_ammo_id:
        _sub(el, "loadedammoguid", loaded_ammo_id)
    held = gear_by_parent.get(inst_id) or []
    if inst_id in specs:
        held = [g for g in held if ammo_fits_weapon(gear_specs.get(g.gear_id) or {}, specs[inst_id])]
    if held:
        emit_gear(_sub(el, "gears"), held)


def _weapon_writer(state: CharacterState, names: _Names) -> Any:
    """`emit(parent, row)`: one bought weapon, with its accessories and what
    it holds, as a `<weapon>` under `parent` — the character's `<weapons>`, or
    a mount's."""
    wacc_by_parent: dict[str | None, list[Any]] = {}
    for arow in state.weapon_accessories:
        wacc_by_parent.setdefault(arow.parent_id, []).append(arow)
    mountless = _mountless_accessories()
    # a gun a vehicle's own entry brought with it: Chummer marks one with the
    # host's id in `<parentid>`, and the reader skips it there because the
    # entry grants it again
    host_of = {
        row.weapon_install_id: row.parent_id
        for row in state.weapon_mounts or []
        if row.weapon_install_id and row.parent_id
    }
    gear_by_parent, emit_gear = _gear_writer(state, names)
    specs = ware_weapon_specs(state)
    gear_specs = {row["id"]: row for row in catalog_list("gear")}

    def emit(parent: ET.Element, w: Any) -> None:
        el = _sub(parent, "weapon")
        # the guid a Weapon Focus's improvement names it by
        _sub(el, "guid", w.id)
        _sub(el, "sourceid", w.weapon_id)
        _sub(el, "name", names["weapon"].get(w.weapon_id, ""))
        _player_text(el, w)
        _sub(el, "qty", w.qty)
        if w.included:
            _sub(el, "parentid", host_of.get(w.id, ""))
        _sub(el, "discountedcost", "True" if w.discounted else "False")
        if w.free:
            _sub(el, "cost", 0)
        _from_data(el, "weapon", w.weapon_id, included=bool(w.included))
        _emit_weapon_contents(el, w.id, w.loaded_ammo_id, gear_by_parent, emit_gear, specs, gear_specs)
        _emit_accessories(el, w.id, wacc_by_parent, names, mountless)

    return emit


def _export_added_weapons(root: ET.Element, state: CharacterState) -> None:
    """The weapon each piece of carried gear (a grenade, a Survival Kit) and
    armor (a shield) brings with it (`<addweapon>`), tied back by the
    owner's `<weaponguid>` — Chummer looks the weapon up by it."""
    gear_specs = {str(row["id"]): row for row in catalog_list("gear")}
    armor_specs = {str(row["id"]): row for row in catalog_list("armor")}
    carried = {g.id for g in state.gear}
    owners = [
        *(
            (g.id, str((gear_specs.get(g.gear_id) or {}).get("add_weapon_id") or ""))
            for g in state.gear
            if not g.parent_id or g.parent_id in carried
        ),
        *((a.id, str((armor_specs.get(a.armor_id) or {}).get("add_weapon_id") or "")) for a in state.armor),
    ]
    elements = {el.findtext("guid"): el for tag in ("gear", "armor") for el in root.iter(tag)}
    for owner, weapon_id in owners:
        if not weapon_id or (el := elements.get(owner)) is None:
            continue
        guid = write_added_weapon(root, owner, weapon_id)
        if guid:
            _sub(el, "weaponguid", guid)


def _emit_accessories(
    el: ET.Element, inst_id: str, by_parent: dict[str | None, list[Any]], names: _Names, mountless: set[str]
) -> None:
    accs = _sub(el, "accessories")
    for arow in by_parent.get(inst_id, []):
        ac = _sub(accs, "accessory")
        _sub(ac, "sourceid", arow.accessory_id)
        _sub(ac, "name", names["wacc"].get(arow.accessory_id, ""))
        _player_text(ac, arow)
        _sub(ac, "mount", arow.mount or ("None" if arow.accessory_id in mountless else ""))
        _sub(ac, "equipped", "True" if arow.equipped else "False")
        _sub(ac, "rating", arow.rating)
        _sub(ac, "included", "True" if arow.included else "False")
        if arow.free:
            _sub(ac, "cost", 0)
        _from_data(ac, "accessory", arow.accessory_id, included=bool(arow.included))


#: this app's Matrix attribute keys as Chummer names them in `<overclocked>`
_OVERCLOCKED = {
    "attack": "Attack",
    "sleaze": "Sleaze",
    "dataprocessing": "Data Processing",
    "firewall": "Firewall",
}


def _gear_writer(state: CharacterState, names: _Names) -> tuple[dict[str | None, list[Any]], Any]:
    """Gear of every bucket by parent id, and the writer of a `<gear>` list."""
    # the places a row of its own may be kept in (`_export_gear` writes them)
    locations = {loc.id for loc in state.gear_locations}
    gear_rows: list[Any] = [
        *state.gear,
        *state.commlinks,
        *state.cyberdecks,
        *state.rccs,
        *state.sensors,
        *state.optics,
        *state.programs,
        *state.apps,
    ]
    from ..engine.compute.gear import resolve_gear
    from ..engine.gear.electronic_modifications import SINGLE_PARTS

    bundle = resolve_gear(state.model_copy(deep=True))
    parts_remaining = {
        str(r["id"]): int(r["parts_remaining_units"]) for r in bundle["gear"] if "parts_remaining_units" in r
    }
    draft_ids = {str(r["id"]) for r in bundle["gear"] if r.get("modification_status") == "pending"}
    used_supplies = {
        s.id: sum(
            a.units
            for r in state.electronic_modification_records
            if r.status == "completed"
            for a in r.allocations
            if a.source_id == s.id
        )
        for s in state.electronic_parts_supplies
    }
    for supply in state.electronic_parts_supplies:
        left = max(0, supply.units - used_supplies[supply.id])
        if left:
            gear_rows.append(
                GearInstall(
                    id=supply.id, gear_id=SINGLE_PARTS, qty=1, purchased_parts_units=left, included=True, cost=0
                )
            )
            parts_remaining[supply.id] = left
    by_parent_g: dict[str | None, list[Any]] = {}
    program_ids = {p.id for p in state.programs}
    # Overclocker's pick, under Chummer's name for it (`Gear.Overclocked`):
    # what the deck got, so Chummer adds the same point
    overclocked = {
        str(row.get("id")): _OVERCLOCKED.get(str(row.get("overclocker") or ""), "None")
        for row in (state.derived or {}).get("cyberdecks") or []
    }
    module_gids = {str(r["id"]) for r in catalog_list("gear") if r.get("category") == "Cyberdeck Modules"}
    for g in gear_rows:
        if g.id in draft_ids or getattr(g, "parent_id", None) in draft_ids or parts_remaining.get(g.id) == 0:
            continue
        # Flatten residual parts; parent quantity must not multiply partial stock.
        by_parent_g.setdefault(None if g.id in parts_remaining else getattr(g, "parent_id", None), []).append(g)

    # this app's `qty` is in lots of `costfor` (a box of 10 rounds); Chummer's
    # `<qty>` counts the single items
    cost_for = {
        str(row["id"]): int(row.get("costfor") or 0)
        for bucket in ("gear", "commlinks", "cyberdecks", "rccs", "sensors", "optics", "programs", "apps")
        for row in catalog_list(bucket)
    }

    def emit_gear(parent_el: ET.Element, rows: list[Any]) -> None:
        for g in rows:
            gid = g.gear_id
            el = _sub(parent_el, "gear")
            _sub(el, "guid", g.id)
            _sub(el, "sourceid", gid)
            _sub(el, "name", names["gear"].get(gid, ""))
            if getattr(g, "name", None):
                # a Custom Item goes by the name the player gave it
                el.find("name").text = g.name  # type: ignore[union-attr]
            _player_text(el, g, "gearname")
            if not getattr(g, "parent_id", None) and getattr(g, "location", None) in locations:
                _sub(el, "location", g.location)
            _sub(el, "rating", getattr(g, "rating", 1))
            if g.id == state.home_node:
                # an A.I.'s home node (`IHasMatrixAttributes.IsHomeNode`)
                _sub(el, "homenode", "True")
            if g.id in program_ids:
                _sub(el, "equipped", "True" if g.running else "False")
            if g.id in overclocked:
                _sub(el, "overclocked", overclocked[g.id])
            elif gid in module_gids:
                _sub(el, "equipped", "True" if g.equipped else "False")
            if getattr(g, "extra", None):
                _sub(el, "extra", g.extra)
            _sub(
                el,
                "qty",
                (parts_remaining[g.id] // 4 if parts_remaining[g.id] % 4 == 0 else parts_remaining[g.id] / 4)
                if g.id in parts_remaining
                else int(getattr(g, "qty", 1) or 1) * max(1, cost_for.get(gid, 0)),
            )
            _sub(el, "discountedcost", "True" if getattr(g, "discounted", False) else "False")
            if getattr(g, "free", False) and not getattr(g, "included", False):
                # Chummer's free purchase: the picker sets Cost "0"
                _sub(el, "cost", 0)
            elif getattr(g, "cost", None) is not None:
                _sub(el, "cost", g.cost)
            if getattr(g, "parent_id", None):
                _sub(el, "included", "True" if getattr(g, "included", False) else "False")
            _from_data(el, "gear", gid, included=bool(getattr(g, "parent_id", None) and getattr(g, "included", False)))
            kids = by_parent_g.get(g.id)
            if kids:
                emit_gear(_sub(el, "children"), kids)

    return by_parent_g, emit_gear


def _export_gear(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write gear from every bucket, flattened back into one <gears>."""
    # a quality's own gear (a Technomancer's Living Persona) may be there already
    gears = root.find("gears")
    if gears is None:
        gears = _sub(root, "gears")
    _storage_locations(root, "gearlocations", state.gear_locations)
    by_parent_g, emit_gear = _gear_writer(state, names)
    emit_gear(gears, by_parent_g.get(None, []))
    _emit_focus_gear(gears, state, names)
    _export_gear_improvements(root, state, by_parent_g)
    # after the gear and armor are written, which get the `<weaponguid>`
    _export_added_weapons(root, state)
    _mark_active_device(root, state, ctx)


def _mark_active_device(root: ET.Element, state: CharacterState, ctx: _Ctx) -> None:
    """Make the device this app's Matrix initiative runs on Chummer's active
    commlink (`<active>`, which `Gear.Load` reads back into `ActiveCommlink`).

    Chummer picks one only when a commlink is bought, never on load, so a
    character opened without one has no Data Processing in their Matrix
    initiative and no Matrix attributes on the sheet. The one marked is the
    persona this app runs: the player's pick (`active_matrix_device`, which the
    import reads from this same element), else the one with the highest Data
    Processing — a technomancer's Living Persona, which their quality writes,
    or a commlink, deck or RCC. An A.I. runs from its home node, which
    `<homenode>` says already.

    A mark this app chose itself also gets `<autoactive>`, which is this app's
    own and Chummer ignores: read back, it leaves the pick unset, so the best
    device is still the one run. Chummer drops it when it saves the file, and
    the mark then reads back as the player's pick, which it is by then.
    """
    derived = ctx.get("derived") or {}
    device = (derived.get("matrix_initiative") or {}).get("device")
    gears = list(root.iter("gear"))
    if device == "living_persona":
        target = next((el for el in gears if el.findtext("name") == "Living Persona"), None)
        picked = state.active_matrix_device == "living_persona"
    elif device in ("commlink", "cyberdeck", "rcc"):
        guid = str((derived.get(device) or {}).get("id") or "")
        target = next((el for el in gears if guid and el.findtext("guid") == guid), None)
        picked = bool(guid) and state.active_matrix_device == guid
    else:
        return
    if target is not None and target.find("active") is None:
        _sub(target, "active", "True")
        if not picked:
            _sub(target, "autoactive", "True")


def _export_gear_improvements(root: ET.Element, state: CharacterState, by_parent: dict[str | None, list[Any]]) -> None:
    """What `Gear.Create` leaves in `<improvements>` when it runs the item's
    `<bonus>` at its rating, with its extra as the pick, under its guid: the
    character's own gear and what their armor carries, which is off with
    armor not worn. Not a focus, whose improvements wait for its bonding,
    nor what sits in a weapon, which works on that.

    A vehicle's gear counts only when it came with the vehicle (the Shiawase
    Caduceus's Medkit): `Vehicle.Create` makes its `<gears>` with improvements,
    but gear put in a vehicle afterwards is made without them
    (`PurchaseVehicleGear` passes `blnAddImprovements: false`), and so is
    what is put in that gear."""
    definitions = {node.findtext("id") or "": node for node in parse_data("gear.xml").findall("./gears/gear")}
    # (row, enabled, only what came with its parent)
    stack = [(row, True, False) for row in by_parent.get(None, [])]
    stack += [(row, a.equipped, False) for a in state.armor for row in by_parent.get(a.id, [])]
    stack += [(row, True, True) for v in [*state.vehicles, *state.drones] for row in by_parent.get(v.id, [])]
    while stack:
        row, enabled, built_in = stack.pop()
        if built_in and not getattr(row, "included", False):
            continue
        stack += [(child, enabled, built_in) for child in by_parent.get(row.id) or []]
        definition = definitions.get(row.gear_id)
        bonus = definition.find("bonus") if definition is not None else None
        if definition is None or bonus is None or (definition.findtext("category") or "").endswith("Foci"):
            continue
        rows = _bonus_improvements(bonus, int(getattr(row, "rating", 1) or 1), getattr(row, "extra", None) or "")
        owner = getattr(row, "name", None) or definition.findtext("name") or ""
        _write_improvements(root, _with_rows(root, rows, row.id, owner), row.id, "Gear", enabled=enabled)


def _focus_tradition(frow: FocusInstall) -> str:
    """The tradition a `<selecttradition>` focus is made for, if its pick
    names one."""
    if not (_focus_by_id(frow.gear_id) or {}).get("needs_tradition"):
        return ""
    names = {str(t.get("name") or "") for t in catalog().get("traditions") or []}
    return frow.extra if frow.extra and frow.extra in names else ""


def _emit_focus_gear(gears: ET.Element, state: CharacterState, names: _Names) -> None:
    """A focus is gear: Chummer keeps it in `<gears>` with `<bonded>`,
    and `<foci>` only holds a pointer to a bonded one.

    The gear's `<guid>` is the focus row's own id, which is what `_export_foci`
    writes as the `<gearid>` on the other side of that pointer.
    """
    # Chummer has no crafted focus: one made here goes out at what it cost here
    crafted_cost = {
        str(row.get("id")): row.get("nuyen") for row in (state.derived or {}).get("foci") or [] if row.get("crafted")
    }
    for frow in state.foci:
        el = _sub(gears, "gear")
        _sub(el, "guid", frow.id)
        _sub(el, "sourceid", frow.gear_id)
        _sub(el, "name", names["focus"].get(frow.gear_id, ""))
        _player_text(el, frow, "gearname")
        _sub(el, "category", "Foci")
        _sub(el, "rating", frow.force)
        tradition = _focus_tradition(frow)
        if tradition:
            # the tradition it is made for, which bonding asks for: Chummer
            # keeps the pick as the gear's `<extra>`
            _sub(el, "extra", tradition)
        _sub(el, "qty", 1)
        _sub(el, "bonded", "True" if frow.bonded else "False")
        if crafted_cost.get(frow.id) is not None:
            _sub(el, "cost", crafted_cost[frow.id])
        _from_data(el, "gear", frow.gear_id)
    for qrow in state.qi_foci:
        el = _sub(gears, "gear")
        _sub(el, "guid", qrow.id)
        _sub(el, "sourceid", names["qifocus"].get("id", ""))
        _sub(el, "name", names["qifocus"].get("name", ""))
        _player_text(el, qrow, "gearname")
        _sub(el, "category", "Foci")
        _sub(el, "rating", qrow.rating)
        _sub(el, "qty", 1)
        _sub(el, "bonded", "True" if qrow.bonded else "False")
        _from_data(el, "gear", names["qifocus"].get("id", ""))
        # Which power the Qi focus carries — Chummer's own `<extra>` on the
        # gear, the same field its `<selectpower>` bonus fills in.
        _sub(el, "extra", names["power"].get(qrow.power_id, ""))


def _focus_guid(gear_id: str) -> str:
    """The `<focus>` pointer's own guid: Chummer's `Focus` is a row apart from
    the gear it points at, and a shared guid would make the gear's
    improvements name the pointer instead."""
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"{gear_id}:focus"))


def _export_foci(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write `<foci>`, the bonded-focus pointers into `<gears>`.

    Chummer stores nothing here but the link. What this app knows on top —
    whether the focus was crafted rather than bought, the artificing test, the
    weapon a weapon focus is bound to, the rating a Qi focus grants its power —
    rides along as extra children, which Chummer's loader ignores.
    """
    foci = _sub(root, "foci")
    weapon_names = {w.id: names["weapon"].get(w.weapon_id, "") for w in state.weapons}
    # one bought but not bonded has no pointer, only its gear
    for frow in (row for row in state.foci if row.bonded):
        el = _sub(foci, "focus")
        _sub(el, "guid", _focus_guid(frow.id))
        _sub(el, "gearid", frow.id)
        _sub(el, "crafted", "True" if frow.crafted else "False")
        _sub(el, "formulabought", "True" if frow.formula_bought else "False")
        if frow.hits is not None:
            _sub(el, "hits", frow.hits)
        if frow.opposed_hits is not None:
            _sub(el, "opposedhits", frow.opposed_hits)
        # A weapon focus points at a weapon *row*, whose id is regenerated on
        # every import — so the link travels as the weapon's name instead.
        if frow.extra:
            _sub(el, "weaponname", weapon_names.get(frow.extra, ""))
    for qrow in (row for row in state.qi_foci if row.bonded):
        el = _sub(foci, "focus")
        _sub(el, "guid", _focus_guid(qrow.id))
        _sub(el, "gearid", qrow.id)
        _sub(el, "powerrating", qrow.power_rating)
        if qrow.extra:
            _sub(el, "powerextra", qrow.extra)
    _export_focus_improvements(root, state, names, "adept" in set(ctx["derived"].get("enabled_tabs") or []))


def _export_focus_improvements(root: ET.Element, state: CharacterState, names: _Names, adept: bool) -> None:
    """What bonding a focus leaves in `<improvements>`: its `<bonus>` run at
    its force, under its gear's guid — a Weapon Focus's dice name the weapon
    it is bound to. A Qi focus's power gets its free points (an adept's only,
    as `selectpowers` checks); `_export_free_power_rows` gives them a row."""
    definitions = {node.findtext("id") or "": node for node in parse_data("gear.xml").findall("./gears/gear")}
    for frow in (row for row in state.foci if row.bonded):
        definition = definitions.get(frow.gear_id)
        bonus = definition.find("bonus") if definition is not None else None
        if definition is None or bonus is None:
            continue
        pick = _focus_tradition(frow) if (_focus_by_id(frow.gear_id) or {}).get("needs_tradition") else frow.extra
        rows = _bonus_improvements(bonus, int(frow.force or 1), pick)
        _write_improvements(root, _with_rows(root, rows, frow.id, definition.findtext("name") or ""), frow.id, "Gear")
    qi = definitions.get(names["qifocus"].get("id", ""))
    choices = qi.findall("./bonus/selectpowers/selectpower") if qi is not None and adept else []
    for qrow in (row for row in state.qi_foci if row.bonded):
        power = names["power"].get(qrow.power_id, "")
        rows = []
        for choice in choices:
            levels = _text(choice, "val").replace("Rating", str(qrow.rating))
            kind = "AdeptPowerFreePoints" if _text(choice, "pointsperlevel") else "AdeptPowerFreeLevels"
            rows.append(_Imp(kind, power, unique=qrow.extra or "", rating=int(levels) if levels.isdigit() else 0))
        _write_improvements(root, rows, qrow.id, "Gear")


def _export_vehicles(root: ET.Element, state: CharacterState, names: _Names, ctx: _Ctx) -> None:
    """Write vehicles, drones and vehicle mods."""
    vehs = _sub(root, "vehicles")
    vmod_by_parent: dict[str | None, list[Any]] = {}
    for vrow in state.vehicle_mods:
        vmod_by_parent.setdefault(vrow.parent_id, []).append(vrow)
    gear_by_parent, emit_gear = _gear_writer(state, names)
    ware_by_parent, emit_ware = _ware_writer(state, names)
    emit_weapon = _weapon_writer(state, names)
    mounted = mounted_weapons(state)
    for v in [*state.vehicles, *state.drones]:
        el = _sub(vehs, "vehicle")
        _sub(el, "sourceid", v.gear_id)
        _sub(el, "name", names["gear"].get(v.gear_id, ""))
        _player_text(el, v, "vehiclename")
        if v.id == state.home_node:
            # an A.I. living in it (`Vehicle.IsHomeNode`)
            _sub(el, "homenode", "True")
        if v.free:
            _sub(el, "cost", 0)
        _from_data(el, "vehicle", v.gear_id)
        mods = _sub(el, "mods")
        for vrow in vmod_by_parent.get(v.id, []):
            mm = _sub(mods, "mod")
            _sub(mm, "sourceid", vrow.mod_id)
            _sub(mm, "name", names["vmod"].get(vrow.mod_id, ""))
            _sub(mm, "rating", vrow.rating)
            _sub(mm, "included", "True" if vrow.included else "False")
            if vrow.free:
                # Chummer's "free item" tick is a `<cost>` of 0
                _sub(mm, "cost", 0)
            _from_data(mm, "mod", vrow.mod_id)
            # the implants in it (a drone arm's Shock Hand)
            ware = ware_by_parent.get(vrow.id)
            if ware:
                emit_ware(_sub(mm, "cyberwares"), ware, "cyberware")
        # what is stowed in it (a camera, a medkit), as Chummer keeps it
        stowed = gear_by_parent.get(v.id)
        if stowed:
            emit_gear(_sub(el, "gears"), stowed)
        _emit_weapon_mounts(el, state, names, v.id, emit_weapon, mounted)


def _emit_weapon_mounts(
    vehicle_el: ET.Element,
    state: CharacterState,
    names: _Names,
    vehicle_id: str,
    emit_weapon: Any,
    mounted: dict[str, str],
) -> None:
    """Write one vehicle's weapon mounts.

    A mount is its size plus three options (visibility, flexibility, control),
    which is how Chummer stores it: the size on the mount itself, the rest as
    `<weaponmountoption>` rows.

    The gun bolted to it goes in the mount's `<weapons>`, as Chummer keeps it,
    and so not in the character's (`mounted_weapons`). An earlier export wrote
    it there and named it in a `<mountedweaponname>` of its own, which Chummer
    drops on save: a file that had been through Chummer came back with every
    mount empty.
    """
    rows = [row for row in state.weapon_mounts if row.parent_id == vehicle_id]
    if not rows:
        return
    weapons = {w.id: w for w in state.weapons}
    mounts = _sub(vehicle_el, "weaponmounts")
    for row in rows:
        el = _sub(mounts, "weaponmount")
        _sub(el, "guid", row.id)
        _sub(el, "sourceid", row.size_id)
        _sub(el, "name", names["wmount"].get(row.size_id, ""))
        _sub(el, "category", "Size")
        _sub(el, "included", "True" if row.included else "False")
        _sub(el, "weaponmountcategories", row.allowedweapons)
        options = _sub(el, "weaponmountoptions")
        for part_id, category in (
            (row.visibility_id, "Visibility"),
            (row.flexibility_id, "Flexibility"),
            (row.control_id, "Control"),
        ):
            if not part_id:
                continue
            opt = _sub(options, "weaponmountoption")
            _sub(opt, "sourceid", part_id)
            _sub(opt, "name", names["wmount"].get(part_id, ""))
            _sub(opt, "category", category)
        if row.weapon_install_id and mounted.get(row.weapon_install_id) == row.id:
            emit_weapon(_sub(el, "weapons"), weapons[row.weapon_install_id])
