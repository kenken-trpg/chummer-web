"""Vehicles, with their mods and what is mounted or stowed in them."""

from __future__ import annotations

import uuid
import xml.etree.ElementTree as ET  # the Element type only — parsing goes through parse_untrusted
from typing import Any

from ..data_loader import CatalogDict
from ..data_loader._xml import _int, _text
from ..notices import Notice, notice, ui
from ._common import _free_item, _player_text, _Resolver, _unexpected_children
from .combat import _read_weapon, weapon_resolvers


def _import_vehicles(root: ET.Element, cat: CatalogDict, st: dict[str, Any], warn: list[Notice]) -> None:
    """Read vehicles, drones and vehicle mods."""
    veh_r = _Resolver(cat["vehicles"])
    drone_r = _Resolver(cat["drones"])
    vmod_r = _Resolver(cat["vehicle_mods"])
    mount_r = _Resolver(cat["weapon_mounts"])
    mount_categories = {row["id"]: row.get("category") or "" for row in cat["weapon_mounts"]}
    mod_ware: dict[int, list[dict[str, Any]]] = dict(st.pop("_vehicle_mod_ware", None) or {})
    # A mount's gun is a weapon row of the character here, linked by id. Chummer
    # nests it in the mount instead, so it is read in below, and so does our
    # export now; an older one wrote the link as `<mountedweaponname>`, which
    # this still honours for such a file.
    weapon_ids: dict[str, str] = {}
    for wrow in st.get("weapons") or []:
        wname = next((w["name"] for w in cat["weapons"] if w["id"] == wrow.get("weapon_id")), "")
        weapon_ids.setdefault(wname.lower(), wrow["id"])
    weap_r, wacc_r = weapon_resolvers(cat)
    st_mounts: list[dict[str, Any]] = []
    st_veh: list[dict[str, Any]] = list(st.get("drones") or [])  # gear rows come later
    st_veh_only: list[dict[str, Any]] = []
    st_vmods: list[dict[str, Any]] = []
    carried: list[tuple[str, ET.Element]] = []
    for v in root.findall("./vehicles/vehicle"):
        is_drone = veh_r.resolve(v, [], ui("engine.kind.vehicle")) is None
        vid = (
            drone_r.resolve(v, [], ui("engine.kind.drone"))
            if is_drone
            else veh_r.resolve(v, warn, ui("engine.kind.vehicle"))
        )
        if not vid:
            vid = veh_r.resolve(v, [], ui("engine.kind.vehicle")) or drone_r.resolve(v, warn, ui("engine.kind.drone"))
        if not vid:
            continue
        listed = (drone_r if is_drone else veh_r).costs.get(vid)
        row = {
            "id": str(uuid.uuid4()),
            "gear_id": vid,
            "rating": 1,
            "qty": 1,
            "free": _free_item(v, listed),
            **_player_text(v, "vehiclename"),
        }
        (st_veh if is_drone else st_veh_only).append(row)
        if _text(v.find("homenode")).lower() == "true":
            # an A.I.'s home node; the engine drops it from anyone else
            st["home_node"] = row["id"]
        for m in v.findall("./mods/mod") + v.findall("./vehiclemods/vehiclemod"):
            mid = vmod_r.resolve(m, warn, ui("engine.kind.vehicleMod"))
            held_ware = mod_ware.pop(id(m), [])
            if mid:
                mod_row = {
                    "id": str(uuid.uuid4()),
                    "mod_id": mid,
                    "parent_id": row["id"],
                    "rating": max(1, _int(m.find("rating"), 1)),
                    "included": _text(m.find("included")).lower() == "true",
                }
                if not mod_row["included"] and _free_item(m, vmod_r.costs.get(mid)):
                    mod_row["free"] = True
                st_vmods.append(mod_row)
                for ware_row in held_ware:
                    # only the mod's own implants: what is plugged into those
                    # already has its parent
                    ware_row.setdefault("parent_id", mod_row["id"])
        for m in v.findall("./weaponmounts/weaponmount"):
            size_id = mount_r.resolve(m, warn, ui("engine.kind.weaponMount"))
            if not size_id:
                continue
            parts = {"Visibility": "", "Flexibility": "", "Control": ""}
            for opt in m.findall("./weaponmountoptions/weaponmountoption"):
                part_id = mount_r.resolve(opt, warn, ui("engine.kind.weaponMount"))
                if part_id and mount_categories.get(part_id) in parts:
                    parts[mount_categories[part_id]] = part_id
            # The guns Chummer nests in the mount become weapon rows here.
            # One with a `<parentid>` came with the drone's own entry and was
            # not bought — like the granted weapons `_import_weapons` skips.
            # The engine builds a drone's included mounts but not yet the gun
            # in them, so such a mount comes out empty.
            mounted = _read_mounted(m, weap_r, wacc_r, st, warn)
            by_name = weapon_ids.get(_text(m.find("mountedweaponname")).lower())
            st_mounts.append(
                {
                    "id": str(uuid.uuid4()),
                    "parent_id": row["id"],
                    "size_id": size_id,
                    "visibility_id": parts["Visibility"],
                    "flexibility_id": parts["Flexibility"],
                    "control_id": parts["Control"],
                    "included": _text(m.find("included")).lower() == "true",
                    "weapon_install_id": mounted[0] if mounted else by_name,
                    # not `<weaponmountcategories>`: that lists categories the
                    # size accepts, while `allowedweapons` is the catalog's list
                    # of weapon *names* an included drone mount is built for.
                    # Reading one into the other rejected every mounted gun.
                }
            )
            if len(mounted) > 1:
                # Chummer's mount holds a list. Only one gun can be linked to a
                # mount here, so the rest stay in the character's weapons for
                # the vehicle tab to assign.
                warn.append(notice("engine.import.mountExtraWeapons", name=_text(v.find("name"))))
        vehicle_id = str(row["id"])
        carried += [
            (vehicle_id, g)
            for g in _unexpected_children(vid, v.findall("./gears/gear"))
            # Chummer builds a vehicle's Sensor Array from its sensor rating
            # and saves it as gear; this app keeps the rating instead
            if _text(g.find("name")) != "Sensor Array"
        ]
        if _unexpected_children(vid, v.findall("./weapons/weapon")):
            warn.append(notice("engine.import.vehicleLoadSkipped", name=_text(v.find("name"))))
    # implants in a mod that could not be read have nowhere to go
    orphans = {id(row) for rows in mod_ware.values() for row in rows}
    if orphans:
        st["cyberware"] = [row for row in st.get("cyberware") or [] if id(row) not in orphans]
    st["drones"] = st_veh
    st["vehicles"] = st_veh_only
    st["vehicle_mods"] = st_vmods
    _infer_drone_mods(cat, st, st_vmods, st_mounts)
    st["weapon_mounts"] = st_mounts
    # what is stowed in them — `_import_gear` knows the buckets
    st["_vehicle_gear"] = carried


def _read_mounted(
    mount: ET.Element, weap_r: _Resolver, wacc_r: _Resolver, st: dict[str, Any], warn: list[Notice]
) -> list[str]:
    """The guns Chummer nests in a mount, as weapon rows of the character;
    returns their ids. Their ammunition is kept as `_import_weapons` keeps a
    carried gun's, for `_import_gear` to read."""
    st_weap: list[dict[str, Any]] = st.setdefault("weapons", [])
    st_wacc: list[dict[str, Any]] = st.setdefault("weapon_accessories", [])
    weapon_gear: list[tuple[str, ET.Element]] = st.setdefault("_weapon_gear", [])
    weapon_loaded: dict[str, str] = st.setdefault("_weapon_loaded", {})
    mounted: list[str] = []
    for w in mount.findall("./weapons/weapon"):
        if _text(w.find("parentid")):
            continue
        wid = _read_weapon(w, weap_r, wacc_r, st_weap, st_wacc, warn)
        if not wid:
            continue
        mounted.append(wid)
        weapon_gear.extend((wid, g) for g in w.findall("./gears/gear"))
        if _text(w.find("loadedammoguid")):
            weapon_loaded[wid] = _text(w.find("loadedammoguid"))
    return mounted


def _infer_drone_mods(
    cat: CatalogDict, st: dict[str, Any], mods: list[dict[str, Any]], mounts: list[dict[str, Any]]
) -> None:
    """Turn on `<dronemods>` for a save that could only have been built under it.

    The settings file is not part of the save, but Chummer offers the
    `<optionaldrone>` mods and mount sizes only while the drone modification
    rules are on (`CharacterSettings.BookXPath`). A drone carrying one — a
    downgrade, say — was built under them, and judging it without them splits
    its one pool of mod slots back into categories it overflows.
    """
    optional = {
        str(item["id"])
        for item in [*(cat.get("vehicle_mods") or []), *(cat.get("weapon_mounts") or [])]
        if item.get("optionaldrone")
    }
    fitted = [row.get("mod_id") for row in mods if not row.get("included")]
    fitted += [row.get("size_id") for row in mounts if not row.get("included")]
    if any(item in optional for item in fitted):
        st.setdefault("settings", {})["drone_mods"] = True
