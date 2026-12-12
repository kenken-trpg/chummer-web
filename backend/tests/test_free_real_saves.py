"""Check zero-price purchases against unmodified upstream Chummer saves."""

from pathlib import Path

import pytest

from app.characters import import_character
from app.chummer_export import state_to_chum5
from app.chummer_import import chum5_to_state

SAVES = Path(__file__).resolve().parents[1] / "vendor" / "chummer-tests"


@pytest.mark.parametrize("name", ["Draught", "Serpent"])
def test_zero_price_real_save_roundtrip(name: str) -> None:
    path = next(SAVES.glob(f"*/{name}.chum5"), None)
    if path is None:
        pytest.skip(f"{name} fixture unavailable")
    original = import_character(chum5_to_state(path.read_bytes())[0])
    restored = import_character(original.model_dump(mode="json"))
    again = import_character(chum5_to_state(state_to_chum5(restored))[0])
    for character in (original, restored, again):
        if name == "Draught":
            items = character.derived["armor_items"]
            assert [(r["name"], r["nuyen"]) for r in items if r.get("free")] == [("Clothing", 0)] * 2
        else:
            # Steel Lynx includes the mount only. The accessory still costs 200.
            lynx = next(d for d in character.derived["drones"] if d["name"] == "Steel Lynx Combat Drone (Large)")
            mount = next(m for m in lynx["weapon_mounts"] if m["weapon_name"] == "Stoner-Ares M202")
            assert mount["included"]
            rows = character.derived["weapons"]
            assert [(r["name"], r["included"], r["nuyen"]) for r in rows if r.get("free")] == [
                ("Stoner-Ares M202", False, 200)
            ]
