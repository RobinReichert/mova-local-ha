"""dashboard/mova-vacuum-card.js stays in step with what the add-on publishes (docs/DASHBOARD.md).

The card is plain JavaScript; these checks read its source as text and compare the entity ids, select options,
map attributes and send_command names it uses with the add-on's own tables.
"""
import re
from pathlib import Path

from mova_local import entities as ent
from mova_local.commands import BUILT_IN_COMMANDS

CARD = (Path(__file__).resolve().parent.parent / "dashboard" / "mova-vacuum-card.js").read_text()


def card_selects():
    """{select suffix: [option keys]} from the card's SELECTS table."""
    block = CARD[CARD.index("const SELECTS = {"):CARD.index("};", CARD.index("const SELECTS = {"))]
    return {key: re.findall(r"(\w+): \"", body)
            for key, body in re.findall(r"^\s{4}(\w+): \{ label: \"[^\"]+\", options: \{([^}]*)\}", block, re.M)}


def test_every_entity_the_card_reads_is_published():
    used = set(re.findall(r'this\._id\("(\w+)", "(\w+)"\)', CARD))
    assert used, "the card names no entities"
    published = {("sensor", s) for s in ent.SENSORS} | {("select", s) for s in ent.SELECTS} | {("camera", "map")}
    assert used <= published, used - published


def test_card_selects_cover_the_published_options():
    card = card_selects()
    assert set(card) == set(ent.SELECTS)
    for suffix, (_name, options) in ent.SELECTS.items():
        assert set(options) <= set(card[suffix]), (suffix, set(options) - set(card[suffix]))


def test_send_commands_are_in_the_command_table():
    commands = set(re.findall(r'command: "(\w+)"', CARD))
    assert commands == {"clean_segment"}
    assert commands <= BUILT_IN_COMMANDS


def test_map_attributes_the_card_reads_exist():
    source = (Path(ent.__file__).parent / "mapimg.py").read_text()
    for attr in ("rooms", "calibration_points", "completed_segments", "pending_segments", "updated_at", "path",
                 "vacuum_position"):
        assert f'"{attr}"' in source, attr
        assert attr in CARD, attr


def _table(name):
    start = CARD.index(f"const {name} = [")
    return CARD[start:CARD.index("];", start)]


def test_station_card_names_published_sensors_buttons_and_states():
    supplies = re.findall(r'^\s{4}\["(\w+)", "[^"]+", "\w+",\s*\{([^}]*)\}', _table("SUPPLIES"), re.M)
    assert {s for s, _ in supplies} == {"clean_water_tank_status", "dirty_water_tank_status", "dust_bag_status",
                                        "detergent_status"}
    for suffix, body in supplies:
        assert suffix in ent.SENSORS, suffix
        names = set(ent.ENUMS[suffix][1].values())  # every state the add-on can send has a text
        assert names - {"unknown"} <= set(re.findall(r"(\w+): \[", body)), (suffix, names)
    buttons = re.findall(r'\["(\w+)", "[^"]+", "\w+"\]', _table("STATION_BUTTONS"))
    assert set(buttons) == set(ent.BUTTONS)
    for suffix in ("self_wash_base_status", "auto_empty_status", "station_drainage_status", "drying_progress",
                   "drying_left", "low_water_warning"):
        assert suffix in ent.SENSORS and f'"{suffix}"' in CARD, suffix


def test_history_card_reads_published_totals_and_record_fields():
    totals = re.findall(r'\["(\w+)", "[^"]+", "\w+"\]', _table("HISTORY_TOTALS"))
    assert totals == ["cleaning_count", "total_cleaned_area", "total_cleaning_time"]
    assert set(totals) <= set(ent.SENSORS)
    arguments = [{"piid": 8, "value": 1700000000}, {"piid": 2, "value": 64}, {"piid": 3, "value": 55}, {"piid": 13, "value": 1},
                 {"piid": 10, "value": '{"cmc": 2, "multime": 2, "area_clean_detail": "[[3, 5]]"}'}]
    (record,) = ent.cleaning_history([{"arguments": arguments}])[1].values()
    used = {"timestamp", "cleaning_time", "cleaned_area", "completed", "cleanup_method", "blocked_rooms"}
    assert used <= set(record) and all(f"r.{field}" in CARD for field in used)
    assert (record["cleaning_time"], record["cleaned_area"]) == ("64 min", "55 m²")  # the card reads the leading number
    assert record["cleanup_method"] == "Cleangenius" and '"Cleangenius"' in CARD  # the card corrects its spelling


def test_swipe_card_pages_are_cards_in_the_file_and_documented():
    start = CARD.index("const PAGES = {")
    pages = re.findall(r'^\s{4}(\w+): \["([\w-]+)"', CARD[start:CARD.index("};", start)], re.M)
    assert [key for key, _ in pages] == ["cleaning", "station", "history"]
    doc = (Path(__file__).resolve().parent.parent / "docs" / "DASHBOARD.md").read_text()
    for key, tag in pages:
        assert f'customElements.define("{tag}"' in CARD, tag
        assert f"  - {key}\n" in doc, key
