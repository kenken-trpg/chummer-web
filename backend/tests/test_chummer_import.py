"""Chummer5a .chum5 / .chum5lz import (see backend/app/chummer_import/)."""

from __future__ import annotations

import lzma
import re
import xml.etree.ElementTree as ET

import pytest

from app.characters import import_character
from app.chummer_export import state_to_chum5
from app.chummer_import import chum5_to_state, decompress_chum5lz
from app.data_loader import catalog
from app.data_loader._xml import _text
from app.models import CharacterState
from app.notices import NoticeError
from tests.notice_asserts import has

SAMPLE = b"""<?xml version="1.0" encoding="utf-8"?>
<character>
  <name>Realname</name><alias>Jax</alias>
  <metatype>Elf</metatype><metavariant>None</metavariant>
  <buildmethod>Priority</buildmethod><created>False</created>
  <priorities>
    <prioritymetatype>D</prioritymetatype><priorityattributes>B</priorityattributes>
    <priorityspecial>A</priorityspecial><priorityskills>C</priorityskills>
    <priorityresources>E</priorityresources><prioritytalent>Magician</prioritytalent>
  </priorities>
  <attributes>
    <attribute><name>BOD</name><metatypemin>1</metatypemin><base>2</base><karma>0</karma></attribute>
    <attribute><name>LOG</name><metatypemin>1</metatypemin><base>4</base><karma>1</karma></attribute>
    <attribute><name>MAG</name><metatypemin>1</metatypemin><base>5</base><karma>0</karma></attribute>
    <attribute><name>ESS</name><base>6</base></attribute>
  </attributes>
  <skills>
    <skills>
      <skill><name>Spellcasting</name><base>5</base><karma>1</karma>
        <specializations><spec><name>Combat</name></spec></specializations></skill>
    </skills>
    <groups><group><name>Stealth</name><base>2</base><karma>0</karma></group></groups>
    <knoskills>
      <skill><name>Sperethiel</name><type>Language</type><isnativelanguage>True</isnativelanguage></skill>
      <skill><name>Magical Theory</name><type>Academic</type><base>3</base></skill>
    </knoskills>
  </skills>
  <qualities>
    <quality><name>Focused Concentration</name><qualitysource>Selected</qualitysource></quality>
    <quality><name>Elf</name><qualitysource>Metatype</qualitysource></quality>
    <quality><name>Totally Made Up Quality</name><qualitysource>Selected</qualitysource></quality>
  </qualities>
  <spells>
    <spell><name>Acid Stream</name><category>Combat</category></spell>
    <spell><name>Nonexistent Spell</name></spell>
  </spells>
  <tradition><name>Hermetic</name></tradition>
  <lifestyles><lifestyle><baselifestyle>Medium</baselifestyle><months>2</months></lifestyle></lifestyles>
  <contacts><contact><name>Fixer Sam</name><role>Fixer</role><connection>3</connection><loyalty>2</loyalty></contact></contacts>
</character>"""


def test_maps_core_identity_and_priorities() -> None:
    st, _ = chum5_to_state(SAMPLE)
    assert st["name"] == "Jax"  # alias beats name
    assert st["metatype"] == "Elf"
    assert st["metavariant"] is None  # "None" -> None
    assert st["talent"] == "Magician"
    assert st["build_method"] == "Priority"
    assert st["career"] is False
    assert st["priorities"] == {
        "Heritage": "D",
        "Attributes": "B",
        "Talent": "A",
        "Skills": "C",
        "Resources": "E",
    }


def test_attributes_fold_in_min_base_karma_and_take_essence_from_the_metatype() -> None:
    st, _ = chum5_to_state(SAMPLE)
    # Chummer <base> is spend above the metatype minimum: min 1 + base 4 + karma 1
    assert st["attributes"]["LOG"] == 6
    assert st["attributes"]["MAG"] == 6  # min 1 + base 5
    assert st["attributes"]["BOD"] == 3  # min 1 + base 2
    assert "ESSENCE" not in st["attributes"]
    # Essence is the metatype's starting value, never the file's: what the save
    # holds is what ware already took off, and taking that as the rating would
    # lose the loss again on the next compute.
    assert st["attributes"]["ESS"] == 6
    lowered = SAMPLE.replace(b"<name>ESS</name><base>6</base>", b"<name>ESS</name><base>2</base>")
    assert lowered != SAMPLE
    assert chum5_to_state(lowered)[0]["attributes"]["ESS"] == 6


def test_skills_groups_knowledge_native() -> None:
    st, _ = chum5_to_state(SAMPLE)
    assert st["skills"]["Spellcasting"] == 6
    assert st["skill_specializations"]["Spellcasting"] == "Combat"
    assert st["skill_groups"]["Stealth"] == 2
    assert st["knowledge_skills"] == {"Magical Theory": 3}
    assert st["native_languages"] == ["Sperethiel"]


def test_unresolved_entries_become_warnings_not_errors() -> None:
    st, warnings = chum5_to_state(SAMPLE)
    assert len(st["quality_ids"]) == 1  # Selected only; Metatype grant skipped
    assert len(st["spells"]) == 1  # Acid Stream resolved, nonexistent dropped
    assert has(warnings, "engine.import.skippedUnknown", kind="engine.kind.quality", name="Totally Made Up Quality")
    assert has(warnings, "engine.import.skippedUnknown", kind="engine.kind.spell", name="Nonexistent Spell")


def test_by_name_resolution_for_tradition_lifestyle_contact() -> None:
    st, _ = chum5_to_state(SAMPLE)
    assert st.get("tradition_id")
    assert st["lifestyles"] and st["lifestyles"][0]["months"] == 2
    assert st["contacts"][0]["name"] == "Fixer Sam"


def test_names_chummer_has_since_corrected_still_resolve() -> None:
    """Older saves carry no sourceid on these, only the name the data dropped."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <qualities>
        <quality><name>Biocompatability (Cyberware)</name><qualitysource>Selected</qualitysource></quality>
        <quality><name>Dishevelled</name><qualitysource>Selected</qualitysource></quality>
      </qualities>
      <gears><gear><name>Rapelling Gloves</name><category>Climbing Gear</category><qty>1</qty></gear></gears>
    </character>"""
    st, warnings = chum5_to_state(xml)
    names = {row["id"]: row["name"] for row in catalog()["qualities"]}
    assert sorted(names[q] for q in st["quality_ids"]) == ["Biocompatibility (Cyberware)", "Disheveled"]
    assert not has(warnings, "engine.import.skippedUnknown", name="Rapelling Gloves")


def test_a_quality_resolves_by_the_id_chummer_saved_before_its_name() -> None:
    """Chummer writes the data id to `<id>` (`<guid>` is the instance). "College
    Education" is two qualities — SASS's changes a limit, Run Faster's halves
    Academic point costs — and matching by name took the SASS one, so every
    save with the Run Faster one lost the discount."""
    run_faster = "604aea10-3f13-4f28-a87b-25b8bf677276"
    xml = f"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <qualities><quality>
        <guid>6f8fdf12-a624-44a6-a1b1-f188cd287a96</guid><id>{run_faster}</id>
        <name>College Education</name><qualitysource>Selected</qualitysource>
      </quality></qualities>
    </character>""".encode()
    st, _ = chum5_to_state(xml)
    assert st["quality_ids"] == [run_faster]


def test_a_stream_saved_as_a_res_tradition_is_read_as_the_stream() -> None:
    """Current Chummer writes the stream as `<tradition>` of type RES; the
    `<stream>` element is its legacy form."""
    stream = next(s for s in catalog()["streams"] if s["name"] == "Default")
    xml = f"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <tradition><traditiontype>RES</traditiontype><id>{stream["id"]}</id><name>Default</name></tradition>
    </character>""".encode()
    st, warnings = chum5_to_state(xml)
    assert st["stream_id"] == stream["id"]
    assert "tradition_id" not in st
    assert not warnings


def test_imported_state_validates_and_computes() -> None:
    st, _ = chum5_to_state(SAMPLE)
    ch = import_character({k: v for k, v in st.items() if k != "_warnings"})
    assert ch.id
    assert isinstance(ch.derived, dict)  # compute() ran


def test_decompress_passes_plain_xml_through() -> None:
    assert decompress_chum5lz(b"<?xml ?><character/>").startswith(b"<?xml")
    assert decompress_chum5lz(b"\xef\xbb\xbf<character/>").startswith(b"\xef\xbb\xbf")


def test_decompress_reads_legacy_lzma() -> None:
    payload = lzma.compress(SAMPLE, format=lzma.FORMAT_ALONE)
    assert decompress_chum5lz(payload).lstrip().startswith(b"<?xml")


def test_decompress_reads_chummer_chum5lz_layout() -> None:
    """Chummer LzmaHelper writes 5-byte props + 8-byte size (0xFF*8 with the
    end marker it always uses) + raw LZMA1 — verify that exact byte layout."""
    alone = bytearray(lzma.compress(SAMPLE, format=lzma.FORMAT_ALONE))
    alone[5:13] = b"\xff" * 8  # size field as Chummer writes it (eos = true)
    assert decompress_chum5lz(bytes(alone)) == SAMPLE


def test_decompress_reads_xz() -> None:
    assert decompress_chum5lz(lzma.compress(SAMPLE)).lstrip().startswith(b"<?xml")


@pytest.mark.parametrize("fmt", [lzma.FORMAT_ALONE, lzma.FORMAT_XZ])
def test_decompress_bounds_decoder_memory_independently_of_output(monkeypatch: pytest.MonkeyPatch, fmt: int) -> None:
    import app.chummer_import.container as ci

    # The XML and archive are tiny; only the dictionary exceeds this test's
    # decoder budget. Use a small real dictionary so a regression is safe too.
    filter_id = lzma.FILTER_LZMA1 if fmt == lzma.FORMAT_ALONE else lzma.FILTER_LZMA2
    payload = lzma.compress(SAMPLE, format=fmt, filters=[{"id": filter_id, "dict_size": 1024 * 1024}])
    assert len(payload) < ci._MAX_DECOMPRESSED_BYTES
    monkeypatch.setattr(ci, "_MAX_LZMA_MEMORY_BYTES", 512 * 1024)
    with pytest.raises(NoticeError) as caught:
        ci.decompress_chum5lz(payload)
    assert caught.value.notice["key"] == "api.chum5lzUndecompressible"
    # The same stream works when its dictionary fits, without changing XML.
    monkeypatch.setattr(ci, "_MAX_LZMA_MEMORY_BYTES", 2 * 1024 * 1024)
    assert ci.decompress_chum5lz(payload) == SAMPLE


def test_decompress_rejects_garbage_with_hint() -> None:
    with pytest.raises(NoticeError) as caught:
        decompress_chum5lz(b"\x00\x01\x02not-compressed-not-xml\xff\xfe")
    assert caught.value.notice["key"] == "api.chum5lzUndecompressible"


def test_import_route_rejects_decoder_memory_over_budget(monkeypatch: pytest.MonkeyPatch) -> None:
    from starlette.testclient import TestClient

    import app.chummer_import.container as ci
    from app.main import app

    payload = lzma.compress(SAMPLE, format=lzma.FORMAT_ALONE)
    monkeypatch.setattr(ci, "_MAX_LZMA_MEMORY_BYTES", 512 * 1024)
    response = TestClient(app).post(
        "/api/characters/import-chummer",
        content=payload,
        headers={"content-type": "application/octet-stream"},
    )
    assert response.status_code == 400
    assert response.json()["detail"]["key"] == "api.chum5lzUndecompressible"


def test_decompress_rejects_bomb_over_the_size_cap(monkeypatch: pytest.MonkeyPatch) -> None:
    import app.chummer_import.container as ci

    monkeypatch.setattr(ci, "_MAX_DECOMPRESSED_BYTES", 64 * 1024)
    # ~4 MB of a repeating byte -> a tiny FORMAT_ALONE payload
    bomb = lzma.compress(b"<character>" + b" " * (4 * 1024 * 1024) + b"</character>", format=lzma.FORMAT_ALONE)
    assert len(bomb) < 64 * 1024
    with pytest.raises(NoticeError) as caught:
        ci.decompress_chum5lz(bomb)
    assert caught.value.notice["key"] == "api.chum5lzUndecompressible"


def test_non_character_xml_rejected() -> None:
    with pytest.raises(NoticeError) as caught:
        chum5_to_state(b"<notacharacter><foo/></notacharacter>")
    assert caught.value.notice["key"] == "api.notACharacterFile"


def test_xml_entity_expansion_is_blocked() -> None:
    # a "billion laughs" style payload — defusedxml must refuse it, not expand it
    evil = (
        b'<?xml version="1.0"?>'
        b'<!DOCTYPE lolz [<!ENTITY lol "lol">'
        b'<!ENTITY lol2 "&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;">'
        b'<!ENTITY lol3 "&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;">]>'
        b"<character>&lol3;</character>"
    )
    with pytest.raises(NoticeError) as caught:
        chum5_to_state(evil)
    assert caught.value.notice["key"] == "api.xmlUnparsable"


_PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="


def _with_mugshot(mugshot: str) -> bytes:
    return SAMPLE.replace(b"</character>", f"<mugshot>{mugshot}</mugshot></character>".encode())


@pytest.mark.parametrize(
    ("mugshot", "expected"),
    [
        # Chummer's own form: bare base64, the type guessed from the header
        (_PNG_B64, f"data:image/png;base64,{_PNG_B64}"),
        # wrapped across lines by an editor — still the same picture
        (f"{_PNG_B64[:40]}\n  {_PNG_B64[40:]}", f"data:image/png;base64,{_PNG_B64}"),
        (f"data:image/png;base64,{_PNG_B64}", f"data:image/png;base64,{_PNG_B64}"),
        # anything that is not an inline raster image goes into <img src> nowhere
        ("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", ""),
        ("data:text/html;base64,PGgxPmhpPC9oMT4=", ""),
        ("data:image/png,not-base64", ""),
    ],
)
def test_mugshot_is_kept_only_as_a_raster_data_uri(mugshot: str, expected: str) -> None:
    st, _ = chum5_to_state(_with_mugshot(mugshot))
    assert st.get("portrait", "") == expected


def test_priorities_in_chummers_own_form_are_read() -> None:
    """Chummer saves `<prioritymetatype>E,0</prioritymetatype>` straight under
    `<character>` — letter, then the sum-to-ten value. Only a bare letter used
    to be accepted, so every real save came in as C across the board."""
    legacy = b"""<priorities>
    <prioritymetatype>D</prioritymetatype><priorityattributes>B</priorityattributes>
    <priorityspecial>A</priorityspecial><priorityskills>C</priorityskills>
    <priorityresources>E</priorityresources><prioritytalent>Magician</prioritytalent>
  </priorities>"""
    chummer = (
        b"<prioritymetatype>E,0</prioritymetatype><priorityattributes>A,4</priorityattributes>"
        b"<priorityspecial>B,3</priorityspecial><priorityskills>C,2</priorityskills>"
        b"<priorityresources>D,1</priorityresources><prioritytalent>Adept</prioritytalent>"
    )
    assert legacy in SAMPLE
    st, _ = chum5_to_state(SAMPLE.replace(legacy, chummer))
    assert st["priorities"] == {"Heritage": "E", "Attributes": "A", "Talent": "B", "Skills": "C", "Resources": "D"}
    assert st["talent"] == "Adept"


_CHUMMER_ADDED = b"""
  <weapons><weapon><sourceid>63dcfdb6-bbd9-4a58-bbf4-cd35f7614fdc</sourceid><name>Unarmed Attack</name></weapon></weapons>
  <gears><gear><id>9f0d5d35-43f3-4877-b384-cf4188b5bca7</id><name>Lighter</name></gear></gears>
  <cyberwares><cyberware><sourceid>47c48542-48c3-417e-91f0-b5a456183f05</sourceid><name>Datajack</name>
    <gears><gear><name>Universal Connector Cord (Meter)</name></gear></gears></cyberware></cyberwares>
  <vehicles><vehicle><sourceid>c0d3e7fd-d5fd-48c4-b49d-0c7dea26895d</sourceid><name>Dodge Scoot (Scooter)</name>
    <gears><gear><id>2ca81a10-d0f7-4b39-ac93-a84f2f69f9d9</id><name>Sensor Array</name></gear></gears></vehicle></vehicles>
"""


def _import_keys(extra: bytes) -> list[str]:
    _, warnings = chum5_to_state(SAMPLE.replace(b"</character>", extra + b"</character>"))
    return [w["key"] for w in warnings]


def test_what_chummer_adds_itself_is_not_reported_as_lost() -> None:
    """`<hide />` entries (the Unarmed Attack, a Survival Kit's lighter) and the
    gear a ware or vehicle entry includes (a Datajack's cord, a vehicle's
    Sensor Array) are in every save though nobody picked them. Reporting each
    as "could not be imported" buried the entries that really were lost."""
    baseline = _import_keys(b"")
    assert _import_keys(_CHUMMER_ADDED) == baseline


def test_gear_nobody_included_is_still_reported() -> None:
    picked = (
        _CHUMMER_ADDED.replace(b"<name>Universal Connector Cord (Meter)</name>", b"<name>Sim Module, Hot</name>")
        .replace(b"<name>Lighter</name>", b"<name>Homebrew Gizmo</name>")
        .replace(b"<id>9f0d5d35-43f3-4877-b384-cf4188b5bca7</id>", b"")
    )
    keys = _import_keys(picked)
    assert keys.count("engine.import.skippedUnknown") == _import_keys(b"").count("engine.import.skippedUnknown") + 1
    # a Datajack holds no gear: the module is taken out, and that is said;
    # it needs a host of its own, which the sheet says in turn
    assert "engine.import.gearMovedOut" in keys
    state, _ = chum5_to_state(SAMPLE.replace(b"</character>", picked + b"</character>"))
    assert has(import_character(state).derived["warnings"], "engine.gear.needsHost")


_LENS_IN_CONTACTS = b"""
  <gears><gear><id>1a3a9204-959b-4db5-83de-094f921c5e7f</id><name>Contacts</name>
    <category>Vision Devices</category><rating>3</rating><qty>1</qty>
    <children><gear><id>badca1de-593e-4bae-9a0b-e40528c0774e</id><name>Polychromic Lens</name>
      <category>Tools of the Trade</category><qty>1</qty><parentid /></gear></children>
  </gear></gears>
"""


def test_gear_that_goes_in_an_optic_stays_there() -> None:
    """Gangerbean keeps a Polychromic Lens in its Contacts, where the lens's
    `<required><geardetails>` puts it. The gear engine had no optic among its
    hosts, so the lens was cascaded away as an orphan: gone from the sheet and
    its 100 nuyen from the spend, with nothing said."""
    lens = "badca1de-593e-4bae-9a0b-e40528c0774e"
    state, _ = chum5_to_state(SAMPLE.replace(b"</character>", _LENS_IN_CONTACTS + b"</character>"))
    contacts = next(r for r in state["optics"] if r["gear_id"] == "1a3a9204-959b-4db5-83de-094f921c5e7f")
    out = import_character(state)
    kept = next(r for r in out.gear if r.gear_id == lens)
    assert kept.parent_id == contacts["id"]
    assert not has(out.derived["warnings"], "engine.gear.doesNotFit")
    without, _ = chum5_to_state(SAMPLE)
    spent = import_character(without).derived["nuyen_spent"]
    # the Contacts R3 (600) and the lens in it (100)
    assert out.derived["nuyen_spent"] - spent == 600 + 100


def test_gear_that_does_not_go_in_an_optic_is_carried_on_its_own() -> None:
    chisel = "f5ac4b53-82ad-4a2f-8f3d-990e075951f7"
    xml = _LENS_IN_CONTACTS.replace(
        b"<id>badca1de-593e-4bae-9a0b-e40528c0774e</id><name>Polychromic Lens</name>",
        f"<id>{chisel}</id><name>Chisel</name>".encode(),
    )
    state, warnings = chum5_to_state(SAMPLE.replace(b"</character>", xml + b"</character>"))
    assert has(warnings, "engine.import.gearMovedOut")
    out = import_character(state)
    assert next(r for r in out.gear if r.gear_id == chisel).parent_id is None
    assert not has(out.derived["warnings"], "engine.gear.doesNotFit")


_GRIDLINK = "831a60c3-f57b-40c7-9b4d-92906897ee90"


def _car_with_gridlink(cost: bytes) -> bytes:
    return (
        b"<vehicles><vehicle><sourceid>898906ec-f2b9-43a4-98ad-6f79230b9a0c</sourceid>"
        b"<name>Ford Americar (Sedan)</name><mods><mod>"
        b"<sourceid>" + _GRIDLINK.encode() + b"</sourceid><name>GridLink</name>"
        b"<rating>0</rating>" + cost + b"<included>False</included>"
        b"</mod></mods></vehicle></vehicles>"
    )


def _gridlink(cost: bytes) -> tuple[dict, CharacterState]:
    state, _ = chum5_to_state(SAMPLE.replace(b"</character>", _car_with_gridlink(cost) + b"</character>"))
    mod = next(r for r in state["vehicle_mods"] if r["mod_id"] == _GRIDLINK)
    return mod, import_character(state)


def test_a_mod_chummer_was_told_is_free_costs_nothing() -> None:
    """Gangerbean's GridLink: Chummer's "free item" tick saves `<cost>0`,
    and this app charged the catalogue's 750 for it."""
    mod, out = _gridlink(b"<cost>0</cost>")
    assert mod.get("free") is True
    _, paid = _gridlink(b"<cost>750</cost>")
    assert paid.derived["nuyen_spent"] - out.derived["nuyen_spent"] == 750
    row = next(m for v in out.derived["vehicles"] for m in v["mods"] if m["mod_id"] == _GRIDLINK)
    assert (row["free"], row["nuyen"]) == (True, 0)


def test_a_mod_saved_with_its_price_or_without_one_is_not_free() -> None:
    for cost in (b"<cost>750</cost>", b""):
        mod, _ = _gridlink(cost)
        assert "free" not in mod


def test_a_free_mod_stays_free_through_the_export() -> None:
    _, out = _gridlink(b"<cost>0</cost>")
    again, _ = chum5_to_state(state_to_chum5(out))
    assert next(r for r in again["vehicle_mods"] if r["mod_id"] == _GRIDLINK).get("free") is True


_UNBONDED_FOCI = b"""
  <gears>
    <gear><guid>0c1b4a52-3f0e-4c35-9a52-6c0d3c1f7a01</guid><id>{power}</id><name>Power Focus</name>
      <category>Foci</category><rating>2</rating><qty>1</qty><bonded>False</bonded></gear>
    <gear><guid>0c1b4a52-3f0e-4c35-9a52-6c0d3c1f7a02</guid><id>a64c073c-8aa9-4383-b885-267f8ce1ea99</id>
      <name>Qi Focus</name><category>Foci</category><rating>1</rating><qty>1</qty><extra /><bonded>False</bonded></gear>
  </gears>
"""


def _with_unbonded_foci() -> bytes:
    """A mystic adept carrying a Power Focus F2 and a Qi Focus F1, neither
    bonded: in `<gears>` with `<bonded>False` and no `<foci>` pointer, the way
    Gangerbean keeps its Qi Focus."""
    power = next(f["id"] for f in catalog()["foci"] if f["name"] == "Power Focus")
    xml = SAMPLE.replace(b"<prioritytalent>Magician<", b"<prioritytalent>Mystic Adept<")
    return xml.replace(b"</character>", _UNBONDED_FOCI.replace(b"{power}", power.encode()) + b"</character>")


def test_a_focus_not_bonded_comes_in_and_costs_its_price_only() -> None:
    """The gear pass skips category Foci and the foci pass read only what
    `<foci>` points at, so a focus bought but not bonded was dropped with
    nothing said, its price with it (Gangerbean's Qi Focus R1, 3,000 nuyen)."""
    state, warnings = chum5_to_state(_with_unbonded_foci())
    assert [(f["force"], f["bonded"]) for f in state["foci"]] == [(2, False)]
    assert [(q["rating"], q["power_id"], q["bonded"]) for q in state["qi_foci"]] == [(1, "", False)]
    out = import_character(state)
    bare, bare_warnings = chum5_to_state(SAMPLE.replace(b"<prioritytalent>Magician<", b"<prioritytalent>Mystic Adept<"))
    assert warnings == bare_warnings
    before = import_character(bare).derived
    # Power Focus F2 (36,000) and Qi Focus F1 (3,000); no bonding karma
    assert out.derived["nuyen_spent"] - before["nuyen_spent"] == 36000 + 3000
    assert out.derived["karma"]["spent"] == before["karma"]["spent"]
    # not bonded, so not against MAG and no bonus
    assert out.derived["focus_limits"]["count"] == 0
    assert out.derived["skill_bonus"].get("Spellcasting", 0) == before["skill_bonus"].get("Spellcasting", 0)


def test_a_focus_not_bonded_goes_out_unbonded() -> None:
    state, _ = chum5_to_state(_with_unbonded_foci())
    root = ET.fromstring(state_to_chum5(import_character(state)))
    foci = [g for g in root.findall("./gears/gear") if _text(g.find("category")) == "Foci"]
    assert sorted(_text(g.find("bonded")) for g in foci) == ["False", "False"]
    assert root.findall("./foci/focus") == []
    back, _ = chum5_to_state(ET.tostring(root))
    assert [f["bonded"] for f in back["foci"] + back["qi_foci"]] == [False, False]


_EAGLE_ADEPT = b"""
  <mentorspirits><mentorspirit><id>9e38a8c0-f11c-461d-a489-ba1432f4551f</id><name>Eagle</name></mentorspirit></mentorspirits>
  <powers><power><name>Combat Sense</name><rating>0</rating></power>
    <power><name>Critical Strike</name><rating>1</rating><extra>Unarmed Combat</extra></power></powers>
  <improvements>
    <improvement><improvedname>Perception</improvedname><improvementttype>Skill</improvementttype>
      <improvementsource>MentorSpirit</improvementsource></improvement>
    <improvement><improvedname>Combat Sense</improvedname><improvementttype>AdeptPowerFreeLevels</improvementttype>
      <improvementsource>MentorSpirit</improvementsource></improvement>
  </improvements>
"""


def test_a_mentor_choice_is_recovered_from_the_improvements_it_made() -> None:
    """Chummer saves without `<extrachoice1>` keep the pick only as what it
    did: Eagle's adept option is an `AdeptPowerFreeLevels` "Combat Sense"."""
    st, _ = chum5_to_state(SAMPLE.replace(b"</character>", _EAGLE_ADEPT + b"</character>"))
    assert st["mentor_choices"] == ["Adept: 1 free level of Combat Sense"]


def test_a_power_only_free_levels_hold_up_is_not_imported_as_bought() -> None:
    """Rating 0 is Chummer's row for a power the mentor's free level carries;
    as a paid level 1 it billed half a power point nobody spent."""
    st, _ = chum5_to_state(SAMPLE.replace(b"</character>", _EAGLE_ADEPT + b"</character>"))
    names = {p["name"]: p["id"] for p in catalog()["powers"]}
    assert [p["power_id"] for p in st["adept_powers"]] == [names["Critical Strike"]]


def test_an_explicit_mentor_choice_still_wins() -> None:
    explicit = _EAGLE_ADEPT.replace(
        b"<name>Eagle</name>",
        b"<name>Eagle</name><extrachoice1>Magician: +2 dice summoning spirits of air</extrachoice1>",
    )
    st, _ = chum5_to_state(SAMPLE.replace(b"</character>", explicit + b"</character>"))
    assert st["mentor_choices"] == ["Magician: +2 dice summoning spirits of air"]


_MASKED = b"""
  <qualities><quality><name>Mentor Spirit</name><qualitysource>Selected</qualitysource></quality></qualities>
  <mentorspirits><mentorspirit><id>9e38a8c0-f11c-461d-a489-ba1432f4551f</id><name>Eagle</name>
    <mentormask>True</mentormask></mentorspirit></mentorspirits>
"""


def _mentors_mask() -> str:
    return next(q["id"] for q in catalog()["qualities"] if q["name"] == "Mentor's Mask")


def test_a_mentor_taken_with_the_old_mask_tick_takes_the_quality() -> None:
    """Chummer before 2019 took Mentor's Mask with a tick on the mentor; it is
    a 0-karma quality now, and nothing reads the tick any more."""
    st, warn = chum5_to_state(SAMPLE.replace(b"</character>", _MASKED + b"</character>"))
    assert st["quality_ids"].count(_mentors_mask()) == 1
    assert has(warn, "engine.import.mentorsMaskQuality")


def test_a_mentor_without_the_tick_takes_no_mask() -> None:
    plain = _MASKED.replace(b"<mentormask>True</mentormask>", b"<mentormask>False</mentormask>")
    st, warn = chum5_to_state(SAMPLE.replace(b"</character>", plain + b"</character>"))
    assert _mentors_mask() not in st["quality_ids"]
    assert not has(warn, "engine.import.mentorsMaskQuality")


def test_the_mask_already_taken_as_the_quality_is_not_taken_twice() -> None:
    both = _MASKED.replace(
        b"</quality></qualities>",
        b"</quality><quality><name>Mentor's Mask</name><qualitysource>Selected</qualitysource></quality></qualities>",
    )
    st, warn = chum5_to_state(SAMPLE.replace(b"</character>", both + b"</character>"))
    assert st["quality_ids"].count(_mentors_mask()) == 1
    assert not has(warn, "engine.import.mentorsMaskQuality")


def test_ware_nested_three_deep_keeps_each_parent() -> None:
    """A modular connector holds the arm, the arm holds its enhancements: the
    enhancements belong to the arm, not to the connector at the top."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <cyberwares><cyberware><name>Modular Connector, Shoulder</name><grade>Used</grade>
        <children><cyberware><name>Obvious Full Arm, Modular</name><grade>Used</grade>
          <children><cyberware><name>Customized Agility</name><rating>6</rating><grade>Used</grade></cyberware></children>
        </cyberware></children>
      </cyberware></cyberwares>
    </character>"""
    st, _ = chum5_to_state(xml)
    ware = {row["id"]: row for row in catalog()["cyberware"]["items"]}
    by_name = {ware[row["ware_id"]]["name"]: row for row in st["cyberware"]}
    connector = by_name["Modular Connector, Shoulder"]
    arm = by_name["Obvious Full Arm, Modular"]
    assert "parent_id" not in connector
    assert arm["parent_id"] == connector["id"]
    assert by_name["Customized Agility"]["parent_id"] == arm["id"]

    # the enhancement's `+` availability rolls into the arm, not the connector
    rows = {row["name"]: row for row in import_character(st).derived["cyberware"]}
    assert rows["Modular Connector, Shoulder"]["avail"] == "8"  # 12, Used -4


NEWSKILLS = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
  <newskills>
    <skills>
      <skill><suid>adf31a50-b228-4e09-a09c-46ab9f5e59a1</suid><isknowledge>False</isknowledge>
        <karma>1</karma><base>4</base>
        <specs><spec><name>Revolvers</name><free>False</free></spec></specs></skill>
      <skill><suid>9cff9aa7-d092-4f89-8b7b-3ab835818874</suid><karma>0</karma><base>0</base></skill>
      <skill><suid>a1366ec2-772d-4f08-8c65-5f79464d975b</suid><karma>0</karma><base>3</base>
        <specific>Horns</specific></skill>
      <skill><suid>00000000-1111-2222-3333-444444444444</suid><karma>0</karma><base>2</base></skill>
    </skills>
    <knoskills>
      <skill><suid>a72084f6-3a4c-4c23-82aa-4697e543ee0b</suid><isknowledge>True</isknowledge>
        <karma>0</karma><base>0</base><name>German</name><type>Language</type></skill>
      <skill><isknowledge>True</isknowledge><karma>0</karma><base>2</base>
        <name>Runner Hangouts</name><type>Street</type></skill>
    </knoskills>
    <groups><group><karma>0</karma><base>2</base><name>Stealth</name></group></groups>
  </newskills>
</character>"""


def test_skills_in_chummers_newskills_layout() -> None:
    """Chummer writes `<newskills>` and names an active skill only by its
    skills.xml id; this app's own export used `<skills>` with names."""
    st, warnings = chum5_to_state(NEWSKILLS)
    assert st["skills"] == {"Pistols": 5}  # base 4 + karma 1; Sneaking at 0 is no skill
    assert st["skill_specializations"] == {"Pistols": "Revolvers"}
    assert [(row["skill_name"], row["extra"], row["rating"]) for row in st["exotic_skills"]] == [
        ("Exotic Melee Weapon", "Horns", 3)
    ]
    assert st["skill_groups"] == {"Stealth": 2}
    assert st["knowledge_skills"] == {"Runner Hangouts": 2}
    assert st["knowledge_categories"] == {"Runner Hangouts": "Street"}
    # a pre-5.212.72 save has no <isnativelanguage>: a language with no points is the native one
    assert st["native_languages"] == ["German"]
    assert has(warnings, "engine.import.skippedUnknown", name="00000000-1111-2222-3333-444444444444")


def test_ware_a_player_put_in_is_bought_and_what_came_with_it_is_not() -> None:
    """Chummer's `<parentid>` is the parent's guid on what the parent's data
    added and empty on what was bought for it — which is paid for."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <cyberwares><cyberware><guid>11111111-0000-0000-0000-000000000000</guid>
        <name>Obvious Full Arm</name><grade>Standard</grade><parentid />
        <children>
          <cyberware><name>Customized Agility</name><rating>4</rating><grade>Standard</grade><parentid /></cyberware>
          <cyberware><name>Biomonitor</name><grade>Standard</grade>
            <parentid>11111111-0000-0000-0000-000000000000</parentid></cyberware>
        </children>
      </cyberware></cyberwares>
    </character>"""
    st, _ = chum5_to_state(xml)
    ware = {row["id"]: row["name"] for row in catalog()["cyberware"]["items"]}
    included = {ware[row["ware_id"]]: row.get("included") for row in st["cyberware"]}
    assert included == {"Obvious Full Arm": False, "Customized Agility": False, "Biomonitor": True}
    rows = {row["name"]: row for row in import_character(st).derived["cyberware"]}
    assert rows["Customized Agility"]["nuyen"] > 0  # bought, so it costs
    assert rows["Biomonitor"]["nuyen"] == 0


def test_bioware_chummer_keeps_among_the_cyberware_is_read_as_bioware() -> None:
    """Chummer writes bioware as `<cyberware>` rows in `<cyberwares>`, marked
    only by `<improvementsource>Bioware</improvementsource>`; filed with the
    cyberware they were priced nowhere and dropped."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <cyberwares>
        <cyberware><name>Datajack</name><grade>Standard</grade><improvementsource>Cyberware</improvementsource></cyberware>
        <cyberware><name>Muscle Toner</name><rating>2</rating><grade>Standard</grade>
          <improvementsource>Bioware</improvementsource></cyberware>
      </cyberwares>
    </character>"""
    st, _ = chum5_to_state(xml)
    derived = import_character(st).derived
    assert [row["name"] for row in derived["cyberware"]] == ["Datajack"]
    assert [(row["name"], row["rating"]) for row in derived["bioware"]] == [("Muscle Toner", 2)]
    assert derived["bioware"][0]["nuyen"] > 0


def test_lifestyle_qualities_come_in_but_not_the_built_in_ones() -> None:
    """A `Selected` quality is the player's pick; a `BuiltIn` one comes with
    the lifestyle and is derived again. Chummer's `<extra>` holding display
    text is kept only where the quality asks for a pick."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <lifestyles><lifestyle><baselifestyle>Low</baselifestyle><months>2</months>
        <lifestylequalities>
          <lifestylequality><id>ff0cb981-4459-46e7-ab75-d8c5bcb0c486</id><name>Cramped</name>
            <extra>Cramped [-10%]</extra><lifestylequalitysource>Selected</lifestylequalitysource></lifestylequality>
          <lifestylequality><id>adaf6b3d-874a-42e5-b08b-37adf1222f23</id><name>Grid Subscription</name>
            <extra>Public Grid</extra><lifestylequalitysource>BuiltIn</lifestylequalitysource></lifestylequality>
        </lifestylequalities>
      </lifestyle></lifestyles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    (row,) = st["lifestyles"]
    assert row["months"] == 2
    assert row["quality_ids"] == ["ff0cb981-4459-46e7-ab75-d8c5bcb0c486"]
    assert row["quality_extras"] == {}
    assert warnings == []


def test_an_accessory_a_save_puts_on_no_mount_takes_no_slot() -> None:
    """Chummer's "None" mount takes no slot. A save from before Chummer
    tracked mounts has every accessory on it — two Stock accessories on one
    Savalette Guardian included — and Chummer does not re-check them."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <weapons><weapon><name>Savalette Guardian</name><accessories>
        <accessory><name>Folding Stock</name><mount>None</mount></accessory>
        <accessory><name>Gecko Grip</name><mount>None</mount></accessory>
        <accessory><name>Silencer</name><mount>None</mount></accessory>
      </accessories></weapon></weapons>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []  # "Silencer" is the old name of Silencer/Suppressor
    derived = import_character(st).derived
    mounts = {acc["name"]: acc["mount"] for acc in derived["weapons"][0]["accessories"] if not acc["included"]}
    assert mounts == {"Folding Stock": "None", "Gecko Grip": "None", "Silencer/Suppressor": "None"}
    assert not has(derived["errors"], "engine.gear.noFreeMount")


def test_what_chummer_made_up_rather_than_took_from_data_is_not_reported() -> None:
    """A Shapeshifter's Bite is built from its critter powers and saved with
    an empty id; there is nothing to import and nobody to warn."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <weapons><weapon><sourceid>00000000-0000-0000-0000-000000000000</sourceid>
        <name>Bite (Vulpine Form)</name><category>Critter Powers</category></weapon></weapons>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert st["weapons"] == []
    assert warnings == []


def test_items_the_player_prices_keep_their_price_and_name() -> None:
    """`Variable(lo-hi)` in Chummer's data: the save's `<cost>` is the price
    picked, and a Custom Item's `<name>` is the player's (its `<id>` says
    which entry it is)."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <armors><armor><sourceid>31c68476-6328-476a-ae8a-94f65d505a04</sourceid><name>Clothing</name>
        <cost>1000</cost></armor></armors>
      <gears>
        <gear><id>0025f1c7-45a4-4ec5-a692-e18aab2f97a9</id><name>Golden Lotus Flower</name>
          <category>Custom</category><cost>100</cost><qty>1</qty></gear>
        <gear><name>Hermes Ikon</name><category>Commlinks</category><children>
          <gear><id>f1d72c1e-32f6-48d1-88c9-f916119cbaf8</id><name>Theme Music</name>
            <category>Commlink Apps</category><cost>40</cost></gear></children></gear>
      </gears>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    derived = import_character(st).derived
    assert [(row["name"], row["nuyen"]) for row in derived["armor_items"]] == [("Clothing", 1000)]
    (lotus,) = derived["gear"]
    assert (lotus["label"], lotus["nuyen"]) == ("Golden Lotus Flower", 100)
    assert [(row["name"], row["nuyen"]) for row in derived["apps"]] == [("Theme Music", 40)]


def test_a_picked_price_is_held_to_its_range() -> None:
    from app.engine import compute
    from app.models import ArmorInstall, CharacterState, GearInstall, Priorities

    custom = "0025f1c7-45a4-4ec5-a692-e18aab2f97a9"
    clothing = "31c68476-6328-476a-ae8a-94f65d505a04"
    out = compute(
        CharacterState(
            id="p",
            name="p",
            priorities=Priorities(),
            metatype="Human",
            attributes={},
            armor=[ArmorInstall(armor_id=clothing, cost=5)],  # Clothing starts at 20
            gear=[GearInstall(gear_id=custom, cost=2500, name="Rosary")],
        )
    )
    assert out.armor[0].cost == 20
    assert out.derived["armor_items"][0]["nuyen"] == 20
    assert (out.derived["gear"][0]["label"], out.derived["gear"][0]["nuyen"]) == ("Rosary", 2500)


def test_gear_carried_in_armor_comes_in_on_the_armor_and_goes_back_out_there() -> None:
    """Chummer keeps a Holster or a Medkit in the armor's own `<gears>`; a
    Personal Drone Rack older saves list with the mods is gear too, and a
    helmet's sensor and vision enhancements sit there as well."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <armors><armor><name>Armor Jacket</name>
        <armormods><armormod><name>Personal Drone Rack</name></armormod></armormods>
        <gears>
          <gear><name>Holster</name><qty>1</qty></gear>
          <gear><name>Medkit</name><rating>3</rating><qty>1</qty></gear>
        </gears>
      </armor>
      <armor><name>Helmet</name>
        <gears>
          <gear><name>Single Sensor</name><qty>1</qty></gear>
          <gear><name>Vision Magnification</name><qty>1</qty></gear>
          <gear><name>Vision Enhancement</name><rating>2</rating><qty>1</qty></gear>
        </gears>
      </armor></armors>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    jacket, helmet = st["armor"]
    assert st["armor_mods"] == []
    assert {g["parent_id"] for g in st["gear"]} == {jacket["id"]}
    assert len(st["gear"]) == 3
    # Vision Magnification is an optic here, not a sensor function
    assert {g["parent_id"] for g in st["optics"] + st["sensors"]} == {helmet["id"]}
    assert (len(st["optics"]), len(st["sensors"])) == (2, 1)
    derived = import_character(st).derived
    jacket_row, helmet_row = derived["armor_items"]
    assert jacket_row["capacity_used"] == 1 + 3 + 5
    assert helmet_row["capacity_used"] == 1 + 1 + 2
    assert {row["bucket"] for row in helmet_row["gear"]} == {"optics", "sensors"}
    assert not has(derived["warnings"], "engine.gear.doesNotFit")

    root = ET.fromstring(state_to_chum5(CharacterState.model_validate(st)))
    armors = root.findall("./armors/armor")
    assert sorted(_text(g.find("name")) for g in armors[0].findall("./gears/gear")) == [
        "Holster",
        "Medkit",
        "Personal Drone Rack",
    ]
    assert len(armors[1].findall("./gears/gear")) == 3
    assert root.findall("./gears/gear") == []


def test_a_stack_of_commlinks_keeps_its_count() -> None:
    """Chummer's `<qty>` on a commlink (two burner Meta Links) is paid for
    and written back, not read as one."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears><gear><name>Meta Link</name><qty>2</qty></gear></gears>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    (link,) = st["commlinks"]
    assert link["qty"] == 2
    derived = import_character(st).derived
    assert derived["commlinks"][0]["nuyen"] == 200
    root = ET.fromstring(state_to_chum5(CharacterState.model_validate(st)))
    assert root.findtext("./gears/gear/qty") == "2"


def test_what_a_commlink_comes_with_is_not_bought_again() -> None:
    """A Nixdorf Sekretar's entry includes a rating-3 Agent. Older saves do
    not mark it, but it came with the commlink: free, and not an item over
    the Availability limit on its own."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears><gear><name>Nixdorf Sekretar w/ Liebesekretar</name><children>
        <gear><name>Agent</name><category>Software</category><rating>3</rating><cost>0</cost></gear>
      </children></gear></gears>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    (agent,) = st["apps"]
    assert agent["included"] is True
    derived = import_character(st).derived
    assert derived["apps"][0]["nuyen"] == 0
    assert derived["nuyen_spent"] == 6000


def test_serpent_top_level_mapsoft_survives_import_and_export() -> None:
    # Serpent.chum5 saves this Mapsoft under <gears>, not under a commlink.
    # Keep the relevant entry inline: Windows backend CI fetches catalog data
    # but does not download the optional 34 Chummer test saves.
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears><gear>
        <guid>6557cef3-a781-49b8-afed-cbb8fac60aef</guid>
        <id>2f30c3cc-a62e-4ac1-8e1f-5fa217cadae4</id>
        <name>Mapsoft</name><category>Software</category>
        <rating>0</rating><qty>1</qty><extra>Seattle</extra>
      </gear></gears>
    </character>"""
    state, _ = chum5_to_state(xml)
    loose = [app for app in state["apps"] if app["gear_id"] == "2f30c3cc-a62e-4ac1-8e1f-5fa217cadae4"]
    assert len(loose) == 1
    assert loose[0].get("parent_id") is None

    character = import_character(state)
    mapsoft = [app for app in character.derived["apps"] if app["name"] == "Mapsoft"]
    assert len(mapsoft) == 1
    assert (mapsoft[0]["extra"], mapsoft[0]["parent_id"], mapsoft[0]["nuyen"]) == ("Seattle", None, 100)
    assert any(app.gear_id == loose[0]["gear_id"] for app in character.apps)

    exported = ET.fromstring(state_to_chum5(character))
    assert any(
        _text(gear.find("name")) == "Mapsoft" and _text(gear.find("extra")) == "Seattle"
        for gear in exported.findall("./gears/gear")
    )


def test_the_black_market_discount_is_kept_per_item() -> None:
    """Chummer marks the one item the buyer took the Black Market Pipeline's
    10% off with `<discountedcost>`, rather than discounting everything of
    that category."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <weapons>
        <weapon><name>Ares Predator V</name><discountedcost>True</discountedcost></weapon>
        <weapon><name>Ares Predator V</name><discountedcost>False</discountedcost></weapon>
      </weapons>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    assert [row["discounted"] for row in st["weapons"]] == [True, False]
    root = ET.fromstring(state_to_chum5(CharacterState.model_validate(st)))
    assert [_text(w.find("discountedcost")) for w in root.findall("./weapons/weapon")] == ["True", "False"]


def test_what_is_stowed_in_a_vehicle_comes_in_on_it() -> None:
    """A vehicle carries gear in its own `<gears>`. Its Sensor Array is not
    one: Chummer builds that from the vehicle's sensor rating and saves it,
    while this app keeps the rating."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <vehicles><vehicle><name>Ford Americar (Sedan)</name><gears>
        <gear><name>Sensor Array</name><rating>2</rating><cost>0</cost></gear>
        <gear><name>Medkit</name><rating>3</rating><qty>1</qty></gear>
      </gears></vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    (vehicle,) = st["vehicles"]
    assert [(row["gear_id"], row["parent_id"]) for row in st["gear"]] == [
        (next(g["id"] for g in catalog()["gear"] if g["name"] == "Medkit"), vehicle["id"])
    ]
    derived = import_character(st).derived
    assert not has(derived["warnings"], "engine.gear.doesNotFit")
    assert [row["name"] for row in derived["vehicles"][0]["gear"]] == ["Medkit"]
    root = ET.fromstring(state_to_chum5(CharacterState.model_validate(st)))
    assert [_text(g.find("name")) for g in root.findall("./vehicles/vehicle/gears/gear")] == ["Medkit"]
    assert root.findall("./gears/gear") == []


def test_a_career_saves_spending_is_kept_as_history() -> None:
    """The expense log's negative rows say where the balance went. They are
    history only — what they bought is priced from the character itself — so
    they are shown and written back, never counted again."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod><created>True</created>
      <karma>5</karma><nuyen>1000</nuyen>
      <expenses>
        <expense><type>Karma</type><amount>10</amount><reason>Run payout</reason><refund>False</refund></expense>
        <expense><type>Karma</type><amount>-6</amount><reason>Gained Positive Quality Toughness</reason>
          <refund>False</refund></expense>
        <expense><type>Nuyen</type><amount>-240</amount><reason>Purchased Gear Ammo</reason><refund>False</refund></expense>
      </expenses>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    assert [(row["label"], row["karma"], row["nuyen"]) for row in st["expense_log"]] == [
        ("Gained Positive Quality Toughness", -6, 0),
        ("Purchased Gear Ammo", 0, -240),
    ]
    assert [row["karma"] for row in st["reward_log"]] == [10]
    derived = import_character(st).derived
    assert derived["karma"]["remaining"] == 5  # the adjustment still meets the balance
    assert derived["karma_earned"] == 10  # spending is not earning
    root = ET.fromstring(state_to_chum5(CharacterState.model_validate(st)))
    amounts = sorted(int(e.findtext("amount") or 0) for e in root.findall("./expenses/expense"))
    assert amounts == [-240, -6, 10]


def test_an_electronic_modification_comes_in_with_the_deck_it_is_soldered_into() -> None:
    """DT p.66 modifications sit in a device's `<children>`. They used to be
    left out of the catalog entirely, so three of Chummer's own test saves
    imported with an unknown piece of gear."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears>
        <gear><name>Hermes Ikon</name><category>Commlinks</category><children>
          <gear><name>Increase Data Processing Modification</name>
            <category>Electronic Modification</category><qty>1</qty></gear></children></gear>
      </gears>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    derived = import_character(st).derived
    (mod,) = derived["gear"]
    assert (mod["name"], mod["nuyen"]) == ("Increase Data Processing Modification", 0)
    assert mod["parent_id"] == derived["commlinks"][0]["id"]
    assert derived["commlinks"][0]["dataprocessing"] == 6  # a Hermes Ikon's 5, plus the point


def test_a_container_keeps_what_the_save_put_in_it() -> None:
    """A Spare Clip holds ammo, a Medkit holds supplies, a briefcase holds
    grenades. `gear.xml` says nothing about any of it — no capacity, no
    `<addoncategories>` — so this app used to pull every one of those apart on
    import and carry the contents separately. Holding a thing is not a rule
    that needs data behind it: the arrangement stays, and nothing is said
    about it."""
    from tests.chum5_fixtures import build_chum5

    xml = build_chum5(
        gear=[
            {
                "name": "Spare Clip",
                "children": [
                    {"name": "Ammo: Injection Darts", "qty": 10, "children": [{"name": "Narcoject"}]},
                ],
            }
        ],
    )
    state, warnings = chum5_to_state(xml)
    assert [w for w in warnings if w["key"] == "engine.import.gearMovedOut"] == []
    names = {str(g["id"]): g["name"] for g in catalog()["gear"]}
    ch = import_character(state)
    by_id = {row.id: row for row in ch.gear}
    held = {names[row.gear_id]: names[by_id[row.parent_id].gear_id] if row.parent_id else None for row in ch.gear}
    assert held == {
        "Spare Clip": None,
        "Ammo: Injection Darts": "Spare Clip",
        "Narcoject": "Ammo: Injection Darts",
    }
    assert not has(ch.derived["warnings"], "engine.gear.doesNotFit")

    back = import_character(chum5_to_state(state_to_chum5(ch))[0])
    by_id = {row.id: row for row in back.gear}
    again = {names[row.gear_id]: names[by_id[row.parent_id].gear_id] if row.parent_id else None for row in back.gear}
    assert again == held


def test_a_container_does_not_loosen_the_childs_own_side() -> None:
    """Carrying is not attaching. A container takes anything that does not
    belong somewhere else; something that names its host, or that plugs into a
    host that lists what it takes, still has to be there — a PI-Tac program in
    a PI-Tac, not in the first commlink to hand."""
    from app.engine.gear.misc_hosts import _misc_child_fits

    clip = {"name": "Spare Clip", "category": "Ammunition"}
    ammo = {"name": "Ammo: APDS", "category": "Ammunition"}
    assert _misc_child_fits(clip, ammo, container=True)
    assert not _misc_child_fits(clip, ammo)  # a host, not a bag: the data decides

    # names its host
    dart = {"name": "Narcoject", "category": "Toxins", "required_names": ["Ammo: Injection Darts"]}
    assert not _misc_child_fits(clip, dart, container=True)
    # plugs into a host that lists what it takes
    pi_tac = {"name": "PI-Tac I", "category": "Commlinks", "addoncategories": ["PI-Tac Programs"]}
    program = {"name": "Co-Pilot", "category": "PI-Tac Programs", "requireparent": True}
    assert _misc_child_fits(pi_tac, program, container=True)
    assert not _misc_child_fits(clip, program, container=True)


def test_an_autosoft_loaded_into_a_drone_stays_there() -> None:
    """Chummer saves the autosofts a drone runs in its `<gears>`, with the
    model or weapon each covers in `<extra>`. Both come back, and go out
    again the same way."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears><gear><name>[Model] Stealth Autosoft</name><rating>2</rating><qty>1</qty>
        <extra>Horizon Noizquito (Microdrone)</extra></gear></gears>
      <vehicles><vehicle><name>Horizon Noizquito (Microdrone)</name><gears>
        <gear><name>Clearsight Autosoft</name><rating>3</rating><qty>1</qty></gear>
      </gears></vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    (drone,) = st["drones"]
    assert sorted((row["rating"], row.get("parent_id"), row.get("extra")) for row in st["programs"]) == [
        (2, None, "Horizon Noizquito (Microdrone)"),
        (3, drone["id"], None),
    ]
    ch = import_character(st)
    assert not has(ch.derived["warnings"], "engine.gear.pickExtra")
    root = ET.fromstring(state_to_chum5(ch))
    assert "Clearsight Autosoft" in [_text(g.find("name")) for g in root.findall("./vehicles/vehicle/gears/gear")]
    loose = root.find("./gears/gear")
    assert loose is not None and _text(loose.find("extra")) == "Horizon Noizquito (Microdrone)"


def test_what_a_kit_brings_is_not_reported_as_not_fitting() -> None:
    """A Survival Kit's Matches is listed under "Survival Gear" there but is a
    "Tools" item in the catalog, which the kit takes no add-ons of. It came
    with the kit, so it stays — once — without a "does not fit" warning."""
    from tests.chum5_fixtures import build_chum5

    xml = build_chum5(
        gear=[{"name": "Survival Kit", "children": [{"name": "Matches", "included": True}]}],
    )
    ch = import_character(chum5_to_state(xml)[0])
    names = {str(g["id"]): g["name"] for g in catalog()["gear"]}
    assert sorted(names[row.gear_id] for row in ch.gear) == ["Matches", "Survival Kit"]
    assert not has(ch.derived["warnings"], "engine.gear.doesNotFit")


def test_gear_dragged_into_a_commlink_armor_or_vehicle_is_carried_on_its_own() -> None:
    """The same drag as ammo into a Spare Clip, onto the hosts that are not
    gear: a reader into a commlink that takes no such add-on, or into a jacket
    that has no capacity for it. What only goes on a host of its own (a Seeker
    Shaft) could not be carried alone either, so it stays and is reported."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <gears><gear><name>Hermes Ikon</name><qty>1</qty><children>
        <gear><name>Biometric Reader</name><qty>1</qty></gear>
      </children></gear></gears>
      <armors><armor><name>Armor Jacket</name><gears>
        <gear><name>Biometric Reader</name><qty>1</qty></gear>
      </gears></armor></armors>
      <vehicles><vehicle><name>Ford Americar (Sedan)</name><gears>
        <gear><name>Seeker Shaft</name><qty>1</qty></gear>
        <gear><name>Medkit</name><rating>3</rating><qty>1</qty></gear>
      </gears></vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert sorted((w["params"]["name"], w["params"]["host"]) for w in warnings) == [
        ("Biometric Reader", "Armor Jacket"),
        ("Biometric Reader", "Hermes Ikon"),
    ]
    names = {str(g["id"]): g["name"] for g in catalog()["gear"]}
    (vehicle,) = st["vehicles"]
    assert sorted((names[row["gear_id"]], row.get("parent_id")) for row in st["gear"]) == [
        ("Biometric Reader", None),
        ("Biometric Reader", None),
        ("Medkit", vehicle["id"]),
        ("Seeker Shaft", vehicle["id"]),
    ]
    derived = import_character(st).derived
    assert [w["params"]["name"] for w in derived["warnings"] if w["key"] == "engine.gear.doesNotFit"] == [
        {"tr": "Seeker Shaft"}
    ]


def test_the_holster_an_armor_comes_with_is_not_bought_again() -> None:
    """Ares Victory: Wild Hunt names its Holster as `<usegear>Holster</usegear>`,
    text rather than a `<name>` child. The included-gear index missed that
    form, so the free Holster came in as 150¥ of gear — Barrett paid it three
    times."""
    raw = b"""<?xml version="1.0" encoding="utf-8"?><character>
      <metatype>Human</metatype>
      <armors><armor><name>Ares Victory: Wild Hunt</name><rating>0</rating>
        <gears><gear><name>Holster</name><category>Clothing</category><qty>1</qty>
          <cost>0</cost><parentid>28dcb75f-9b25-4e26-9d18-4c9de0c14b06</parentid></gear></gears>
      </armor></armors>
    </character>"""
    state = chum5_to_state(raw)[0]
    assert [row for row in state.get("gear") or [] if row.get("parent_id")] == []
    assert import_character(state).derived["nuyen_spent"] == 3000


def test_the_chemical_in_a_gland_is_kept_and_priced_into_it() -> None:
    """SCSi keeps Psyche in a Chemical Gland. Chummer prices the gland as
    `20000 + (99 * Gear Cost)` and adds the chemical's own price; the import
    used to drop the chemical, so the sheet was 20,000¥ short and the export
    lost it."""
    raw = b"""<?xml version="1.0" encoding="utf-8"?><character>
      <metatype>Human</metatype>
      <cyberwares><cyberware><name>Chemical Gland (Internal Release or Gradual Release)</name>
        <improvementsource>Bioware</improvementsource><grade>Standard</grade><extra>Psyche</extra>
        <gears><gear><name>Psyche</name><category>Drugs</category><qty>1</qty></gear></gears>
      </cyberware></cyberwares>
    </character>"""
    state, warnings = chum5_to_state(raw)
    assert warnings == []
    ch = import_character(state)
    gland = ch.derived["bioware"][0]
    assert gland["nuyen"] == 20000 + 99 * 200
    assert [row["name"] for row in gland["gear"]] == ["Psyche"]
    assert ch.derived["nuyen_spent"] == 20000 + 99 * 200 + 200
    assert not has(ch.derived["warnings"], "engine.gear.doesNotFit")

    back = import_character(chum5_to_state(state_to_chum5(ch))[0])
    assert back.derived["nuyen_spent"] == ch.derived["nuyen_spent"]
    assert [row.parent_id for row in back.gear] == [back.bioware[0].id]


def _gear_named(name: str) -> str:
    return next(str(row["id"]) for row in catalog()["gear"] if row["name"] == name)


def test_what_is_inside_a_gear_item_is_bought_once_for_each_of_it() -> None:
    """Chummer's `Gear.TotalCost`: three gas grenades are three loads of CS/Tear
    Gas, not one. A box of ammo counts its rounds. And a box of 2,000
    datachips is 200 lots, not the 99 the engine used to cut it to."""
    from app.engine import compute
    from app.models import GearInstall
    from tests.engine_support import _mundane

    grenade = GearInstall(gear_id=_gear_named("Minigrenade: Gas"), qty=3)
    gas = GearInstall(gear_id=_gear_named("CS/Tear Gas"), parent_id=grenade.id)
    chips = GearInstall(gear_id=_gear_named("Datachip"), qty=200)
    rows = {row["name"]: row for row in compute(_mundane("held", gear=[grenade, gas, chips])).derived["gear"]}
    assert rows["CS/Tear Gas"]["nuyen"] == 20 * 3
    assert rows["Minigrenade: Gas"]["nuyen"] == 40 * 3
    assert (rows["Datachip"]["qty"], rows["Datachip"]["nuyen"]) == (200, 1000)


def test_a_weapon_chummer_made_from_gear_is_not_bought_again() -> None:
    """A grenade bought as gear shows in Chummer's `<weapons>` too, with the
    gear's guid in `<parentid>` and no price. Importing it as a weapon paid for
    the grenade twice (SCSi: 480¥)."""
    raw = b"""<?xml version="1.0" encoding="utf-8"?><character>
      <metatype>Human</metatype>
      <weapons>
        <weapon><name>Minigrenade: Gas</name><cost>0</cost><parentid>abc</parentid></weapon>
        <weapon><name>Combat Knife</name><cost>300</cost><parentid /></weapon>
      </weapons>
    </character>"""
    state, _ = chum5_to_state(raw)
    names = {str(row["id"]): row["name"] for row in catalog()["weapons"]}
    assert [names[row["weapon_id"]] for row in state["weapons"]] == ["Combat Knife"]


def test_gear_a_drone_names_in_plain_text_comes_with_it() -> None:
    """A Telestrian Shamus's data lists `<gear>Quicksilver Camera</gear>`,
    the name as text. The included-gear index read only `<name>` children, so
    the free camera came in as 2,500¥ of gear (BLUE)."""
    raw = b"""<?xml version="1.0" encoding="utf-8"?><character>
      <metatype>Human</metatype>
      <vehicles><vehicle><name>Telestrian Shamus</name>
        <gears><gear><name>Quicksilver Camera</name><cost>0</cost><parentid>x</parentid></gear></gears>
      </vehicle></vehicles>
    </character>"""
    state, _ = chum5_to_state(raw)
    assert state.get("gear") in (None, [])


def test_implants_in_a_drone_arm_are_read_priced_by_the_drone_and_kept() -> None:
    """Mittens's Direktionssekretar has a Shock Hand and a Customized Agility
    in its Drone Arm. The import never read a mod's `<cyberwares>` — 48,000¥
    gone without a word — and the export had nowhere to write them. Inside a
    drone, Chummer takes Agility from the drone's Pilot (4): Customized
    Agility 8 is (8 - 5 + 1) x 5000."""
    raw = b"""<?xml version="1.0" encoding="utf-8"?><character>
      <metatype>Human</metatype>
      <vehicles><vehicle><name>Saeder-Krupp Direktionssekretar</name><mods>
        <mod><name>Drone Arm</name><included>True</included><cyberwares>
          <cyberware><name>Customized Agility</name><rating>8</rating><grade>Standard</grade></cyberware>
          <cyberware><name>Shock Hand</name><rating>0</rating><grade>Standard</grade></cyberware>
        </cyberwares></mod>
      </mods></vehicle></vehicles>
    </character>"""
    state, warnings = chum5_to_state(raw)
    assert warnings == []
    ch = import_character(state)
    arm = next(m for m in ch.derived["drones"][0]["mods"] if m["name"] == "Drone Arm")
    held = {row["name"]: (row["rating"], row["nuyen"]) for row in arm["cyberware"]}
    assert held == {"Customized Agility": (8, 20000), "Shock Hand": (1, 5000)}

    back = import_character(chum5_to_state(state_to_chum5(ch))[0])
    assert back.derived["nuyen_spent"] == ch.derived["nuyen_spent"]
    assert {row.parent_id for row in back.cyberware} == {back.vehicle_mods[0].id}


def test_a_quality_taken_more_than_once_keeps_every_take() -> None:
    """Chummer saves Gremlins at 2 as two `<quality>`s. Folding them into one
    lost a level's karma (Monomax's second Favored and Prejudiced: 8 karma)."""
    from tests.chum5_fixtures import build_chum5

    xml = build_chum5(qualities=["Gremlins", "Gremlins", "Ambidextrous"])
    state, _ = chum5_to_state(xml)
    ids = {r["name"]: r["id"] for r in catalog()["qualities"]}
    assert state["quality_ids"].count(ids["Gremlins"]) == 2
    assert state["quality_ids"].count(ids["Ambidextrous"]) == 1
    derived = import_character(state).derived
    assert [q["name"] for q in derived["qualities"]].count("Gremlins") == 2


def test_a_contact_saved_free_costs_nothing_and_stays_free() -> None:
    """Chummer's "Free" box: Monomax's third contact is ticked, and charging
    for it put the karma 3 off what the save says."""
    from tests.chum5_fixtures import build_chum5

    rows = [
        {"name": "Paid", "connection": 2, "loyalty": 1},
        {"name": "Gift", "connection": 3, "loyalty": 3, "free": True},
    ]
    plain = import_character(chum5_to_state(build_chum5(contacts=rows[:1]))[0])
    both = import_character(chum5_to_state(build_chum5(contacts=rows))[0])
    assert both.derived["contact_points"]["used"] == plain.derived["contact_points"]["used"]
    back = import_character(chum5_to_state(state_to_chum5(both))[0])
    assert [c.free for c in back.contacts] == [False, True]


def test_a_number_past_the_input_cap_is_clamped_by_the_read() -> None:
    """A save is a visitor's file, and `<karma>` there is a hand edit away.

    The models refuse an int past `MAX_INPUT_INT`; read through unchanged it
    would fail validation after the read had already said the save was fine.
    """
    raw = re.sub(rb"<karma>\d+</karma>", b"<karma>99999999999999999999999999</karma>", SAMPLE, count=1)
    assert raw != SAMPLE
    state, _ = chum5_to_state(raw)
    import_character(state)


def test_a_gun_in_a_drones_weapon_mount_is_read_and_linked_to_it() -> None:
    """Chummer nests the mounted gun in the mount; this app keeps it as a
    weapon of the character and links the mount to it by id."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <vehicles><vehicle><name>MCT-Nissan Roto-drone (Medium)</name>
        <weaponmounts><weaponmount><name>Standard (Drone)</name><category>Size</category>
          <weaponmountcategories>Tasers,Holdouts,Light Pistols</weaponmountcategories>
          <weapons><weapon><name>Narcoject One</name><qty>1</qty></weapon></weapons>
        </weaponmount></weaponmounts>
      </vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    (weapon,) = st["weapons"]
    (mount,) = st["weapon_mounts"]
    assert mount["weapon_install_id"] == weapon["id"]
    # `<weaponmountcategories>` lists categories, while `allowedweapons` is a
    # list of weapon names: reading one into the other rejected every gun
    assert not mount.get("allowedweapons")
    ch = import_character(st)
    (drone,) = ch.derived["drones"]
    assert [row["weapon_name"] for row in drone["weapon_mounts"]] == ["Narcoject One"]


def test_a_gun_a_drones_own_entry_brings_is_not_bought_again() -> None:
    """A nested weapon with a `<parentid>` came with the drone, like the
    granted weapons the character's own `<weapons>` list skips."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <vehicles><vehicle><guid>d1</guid><name>F-B Bumblebee</name>
        <weaponmounts><weaponmount><name>Heavy [SR5]</name><category>Size</category>
          <weapons><weapon><name>Stoner-Ares M202</name><parentid>d1</parentid></weapon></weapons>
        </weaponmount></weaponmounts>
      </vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    assert st["weapons"] == []
    (mount,) = st["weapon_mounts"]
    assert mount["weapon_install_id"] is None


def test_a_mount_holding_more_than_one_gun_keeps_them_all_and_says_so() -> None:
    """Only one gun links to a mount here. The rest stay in the character's
    weapons for the vehicle tab to assign."""
    xml = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <vehicles><vehicle><name>MCT-Nissan Roto-drone (Medium)</name>
        <weaponmounts><weaponmount><name>Standard (Drone)</name><category>Size</category>
          <weapons>
            <weapon><name>Narcoject One</name></weapon>
            <weapon><name>ArmTech MGL-12</name></weapon>
          </weapons>
        </weaponmount></weaponmounts>
      </vehicle></vehicles>
    </character>"""
    st, warnings = chum5_to_state(xml)
    assert has(warnings, "engine.import.mountExtraWeapons")
    assert len(st["weapons"]) == 2
    (mount,) = st["weapon_mounts"]
    assert mount["weapon_install_id"] == st["weapons"][0]["id"]


_MOUNTED_AK = b"""<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
  <vehicles><vehicle><name>Dodge Scoot (Scooter)</name>
    <weaponmounts><weaponmount><name>Standard [SR5]</name><category>Size</category>
      <weapons><weapon><guid>g1</guid><name>AK-97</name><qty>1</qty>
        <gears><gear><guid>a1</guid><name>Ammo: Regular Ammo</name><category>Ammunition</category>
          <qty>20</qty></gear></gears>
      </weapon></weapons>
    </weaponmount></weaponmounts>
  </vehicle></vehicles>
</character>"""


def test_a_mounted_gun_keeps_its_ammunition() -> None:
    """The ammunition stowed in a mounted gun is read like a carried gun's."""
    st, warnings = chum5_to_state(_MOUNTED_AK)
    assert warnings == []
    (weapon,) = st["weapons"]
    (ammo,) = st["gear"]
    assert ammo["parent_id"] == weapon["id"]


def test_a_mounted_gun_is_written_into_its_mount_and_only_there() -> None:
    """Chummer keeps the gun in the mount's `<weapons>` and drops anything
    else that links the two on save. The export used to write the gun with
    the character's weapons and name it in a `<mountedweaponname>`, so a file
    saved again by Chummer came back with every mount empty."""
    ch = import_character(chum5_to_state(_MOUNTED_AK)[0])
    root = ET.fromstring(state_to_chum5(ch))
    assert root.findall("./weapons/weapon") == []
    (gun,) = root.findall("./vehicles/vehicle/weaponmounts/weaponmount/weapons/weapon")
    assert gun.findtext("name") == "AK-97"
    assert [g.findtext("name") for g in gun.findall("./gears/gear")] == ["Ammo: Regular Ammo"]
    assert root.find(".//mountedweaponname") is None

    back, warnings = chum5_to_state(ET.tostring(root))
    assert warnings == []
    (weapon,) = back["weapons"]
    assert back["weapon_mounts"][0]["weapon_install_id"] == weapon["id"]
    assert back["gear"][0]["parent_id"] == weapon["id"]


def test_spirits_and_sprites_a_japanese_chummer_saved_are_read() -> None:
    """Chummer running in Japanese saves a spirit's or sprite's `<name>`
    translated, and the row has no `<sourceid>` to fall back on."""
    xml = """<character><metatype>Human</metatype><buildmethod>Priority</buildmethod>
      <spirits>
        <spirit><name>マシン・スプライト</name><crittername>Purphoros</crittername><force>4</force>
          <services>1</services><bound>True</bound><type>Sprite</type></spirit>
        <spirit><name>大気の精霊</name><force>3</force><services>2</services><bound>True</bound>
          <type>Spirit</type></spirit>
      </spirits>
    </character>""".encode()
    st, warnings = chum5_to_state(xml)
    assert warnings == []
    cat = catalog()
    (sprite,) = st["sprites"]
    assert next(r["name"] for r in cat["sprites"] if r["id"] == sprite["sprite_id"]) == "Machine Sprite"
    assert (sprite["level"], sprite["nickname"]) == (4, "Purphoros")
    (spirit,) = st["spirits"]
    assert next(r["name"] for r in cat["spirits"] if r["id"] == spirit["spirit_id"]) == "Spirit of Air"


def test_a_gun_a_drone_came_with_stays_free_across_a_round_trip() -> None:
    """The export puts it in its mount and marks it with the host's id in
    `<parentid>`, as Chummer does, so the read skips it and the drone's entry
    grants it again."""
    from app.models import GearInstall
    from tests.engine_support import BUMBLEBEE, _mundane

    ch = import_character(_mundane("bee", drones=[GearInstall(gear_id=BUMBLEBEE)]).model_dump())
    xml = state_to_chum5(ch)
    assert ET.fromstring(xml).findall("./weapons/weapon") == []
    (node,) = ET.fromstring(xml).findall("./vehicles/vehicle/weaponmounts/weaponmount/weapons/weapon")
    assert _text(node.find("name")) == "Stoner-Ares M202"
    assert _text(node.find("parentid"))
    st, warnings = chum5_to_state(xml.encode() if isinstance(xml, str) else xml)
    assert warnings == []
    again = import_character(st)
    assert [(w["name"], w["nuyen"], w["included"]) for w in again.derived["weapons"]] == [("Stoner-Ares M202", 0, True)]
    (mount,) = again.derived["drones"][0]["weapon_mounts"]
    assert mount["weapon_name"] == "Stoner-Ares M202"


def test_the_sex_comes_from_gender_as_a_current_chummer_saves_it() -> None:
    """A current Chummer saves the character's sex as `<gender>`, and reads it
    before `<sex>`; a file it wrote came back with no sex at all."""

    def sex(tags: str) -> str | None:
        raw = f'<?xml version="1.0" encoding="utf-8"?><character><metatype>Human</metatype>{tags}</character>'
        return chum5_to_state(raw.encode())[0].get("sex")

    assert sex("<gender>Female</gender>") == "Female"
    assert sex("<sex>Male</sex>") == "Male"
    assert sex("<gender>Female</gender><sex>Male</sex>") == "Female"
    assert sex("<gender></gender><sex>Male</sex>") == "Male"


def test_a_bought_focus_reads_back_without_a_formula() -> None:
    """`<crafted>` and `<formulabought>` are this app's; a file Chummer saved
    has neither. A focus that was bought has no formula, which is how the
    engine holds it, so a missing `<formulabought>` must not read as True —
    it flipped every bought focus on a trip through Chummer (2026-11-04)."""
    state, _ = chum5_to_state(_with_unbonded_foci())
    assert [(f["crafted"], f["formula_bought"]) for f in state["foci"]] == [(False, False)]
    assert import_character(state).foci[0].formula_bought is False

    # a crafted focus still reads its own flag, and a missing one is bought
    made = import_character(state)
    made.foci[0].bonded, made.foci[0].crafted, made.foci[0].formula_bought = True, True, False
    xml = state_to_chum5(import_character(made.model_dump()))
    assert b"<formulabought>False</formulabought>" in xml
    assert [f["formula_bought"] for f in chum5_to_state(xml)[0]["foci"]] == [False]
    missing = re.sub(rb"<formulabought>[^<]*</formulabought>", b"", xml)
    assert [(f["crafted"], f["formula_bought"]) for f in chum5_to_state(missing)[0]["foci"]] == [(True, True)]
