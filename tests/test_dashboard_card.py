"""dashboard/mova-vacuum-card.js stays in step with what the add-on publishes (docs/DASHBOARD.md).

The card is plain JavaScript; these checks read its source as text and compare the entity ids, select options,
map attributes and send_command names it uses with the add-on's own tables.
"""
import asyncio
import re
import tempfile
from pathlib import Path

from mova_local import entities as ent
from mova_local import camera, discovery, extras, settings
from mova_local.commands import BUILT_IN_COMMANDS, ROTATION, STEP_PERIOD, VELOCITY, WATCHDOG

CARD = (Path(__file__).resolve().parent.parent / "dashboard" / "mova-vacuum-card.js").read_text()


def card_selects():
    """{select suffix: [option keys]} from the card's SELECTS table."""
    block = CARD[CARD.index("const SELECTS = {"):CARD.index("};", CARD.index("const SELECTS = {"))]
    return {key: re.findall(r"(\w+): \"", body)
            for key, body in re.findall(r"^\s{4}(\w+): \{ label: \"[^\"]+\", options: \{([^}]*)\}", block, re.M)}


def test_every_entity_the_card_reads_is_published():
    used = set(re.findall(r'this\._id\("(\w+)", "(\w+)"\)', CARD))
    assert used, "the card names no entities"
    published = {("sensor", s) for s in (*ent.SENSORS, *discovery.SENSORS)} | {("select", s) for s in ent.SELECTS} | {("camera", "map")} | {(d, s) for s, d in settings.ENTITIES.items()} \
        | {tuple(key.split("/")) for key in camera.FillLight(None).commands}
    assert used <= published, used - published


def test_card_selects_cover_the_published_options():
    card = card_selects()
    assert set(card) == set(ent.SELECTS)
    for suffix, (_name, options) in ent.SELECTS.items():
        assert set(options) <= set(card[suffix]), (suffix, set(options) - set(card[suffix]))


def test_send_commands_are_in_the_command_table():
    commands = set(re.findall(r'command: "(\w+)"', CARD))
    assert commands == {"clean_segment", "remote_control_move_step"}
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
    assert [key for key, _ in pages] == ["cleaning", "station", "history", "settings", "control"]
    doc = (Path(__file__).resolve().parent.parent / "docs" / "DASHBOARD.md").read_text()
    for key, tag in pages:
        assert f'customElements.define("{tag}"' in CARD, tag
        assert f"  - {key}\n" in doc, key


def test_settings_card_rows_are_published_entities():
    rows = re.findall(r'\["(switch|select|number|text)", "(\w+)", "', CARD[CARD.index("const SETTINGS = ["):CARD.index("const DAYS = ")])
    published = {**settings.ENTITIES, "auto_mount_mop": "switch", "voice_pack": "select"}  # the last two: discovery.py
    assert len(rows) == len(set(rows)) > 50
    assert [r for r in rows if published.get(r[1]) != r[0]] == []


def test_schedule_numbers_match_the_add_on():
    types = re.findall(r'(\w+): \["[^"]+", (\d), (\d)\]', CARD[CARD.index("const PLAN_TYPES = "):CARD.index("const PLAN_CHOICES")])
    assert {int(h): k for k, h, _ in types} == extras.HOUSE_TYPE and {int(r): k for k, _, r in types} == extras.ROOM_TYPE
    block = CARD[CARD.index("const PLAN_CHOICES = "):CARD.index("const PLAN_MAX")]
    choices = {k: {int(n): t for n, t in re.findall(r'(\d+): "([^"]+)"', body)}
               for k, body in re.findall(r'^\s{4}(\w+): \["[^"]+", \{([^}]*)\}', block, re.M)}
    assert choices["suction"] == extras.SUCTION and choices["route"] == extras.ROUTE
    assert set(choices["water"]) == set(ent.HUMIDITY_WRITE.values())
    assert int(re.search(r"const PLAN_MAX = (\d+)", CARD)[1]) == extras.MAX_SCHEDULES


def _answer_the_card(request, before):
    """What the add-on answers to a request of the card, with a robot that keeps what is written."""
    class Robot:
        value = before

        async def get_properties(self, keys):
            return [{"siid": 8, "piid": 2, "code": 0, "value": self.value}]

        async def call(self, method, params):
            entry = params[0]["value"]
            kept = [e for e in extras.entries(self.value) if extras.entry_id(e) != extras.entry_id(entry)]
            self.value = ";".join([*kept, entry])
            return [{"siid": 8, "piid": 2, "code": 0}]

    class Store:
        def __init__(self, root):
            self.root = root

        def write_atomic(self, name, data):
            (self.root / name).write_bytes(data)

    with tempfile.TemporaryDirectory() as root:
        robot = Robot()
        status, body, _ = asyncio.run(extras.Extras(robot, Store(Path(root)), rooms=lambda: [2, 4, 5], map_id=lambda: 1)
                                      .handle("schedule", request))
    return status, [extras.decode(e) for e in extras.entries(robot.value)], body


def test_requests_of_the_settings_card_are_accepted():
    # as the card sent them in dashboard/demo.html
    house = {"kind": "house", "time": "08:30", "days": [1, 2], "enabled": True, "clean_type": 2, "suction": 1, "water": 16, "route": 1, "times": 1}
    status, (kept,), body = _answer_the_card(house, "")
    assert status == 200, body
    assert (kept["type"], kept["days"], kept["settings"]["clean_type"], kept["settings"]["water"]) == ("whole-house", [1, 2], "vacuum_and_mop", 16)
    rooms = {"kind": "rooms", "time": "07:05", "days": [], "enabled": True,
             "rooms": [{"room": 5, "clean_type": 2, "suction": 1, "water": 16, "route": 1, "times": 1}]}
    status, plans, body = _answer_the_card(rooms, extras.encode(1, "08:30", [1], True, 1, 1, 16, 2, 1))
    assert status == 200 and [p["id"] for p in plans] == [1, 2], body
    status, (kept,), body = _answer_the_card({**house, "id": 1, "time": "09:00"}, extras.encode(1, "08:30", [1], True, 1, 1, 16, 2, 1))
    assert status == 200 and kept["time"] == "09:00", body


def test_schedules_offer_the_routes_of_the_route_select():
    order = re.search(r'^\s+route: \["Route".*\[([\d, ]+)\]\],', CARD, re.M)[1]
    assert [int(n) for n in order.split(",")] == [ent.ROUTE_WRITE[o] for o in ent.SELECTS["cleaning_route"][1]]


def test_joystick_stays_within_the_add_ons_limits():
    drive = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"const DRIVE = \{(.*?)\};", CARD)[1])}
    assert drive["velocity"] <= VELOCITY and drive["rotation"] <= ROTATION
    assert STEP_PERIOD * 1000 < drive["every"] < WATCHDOG * 1000 / 3


def test_live_video_path_is_served_by_the_add_on():
    path = re.search(r'addonFetch\(this\._hass, "([^"]+)"', CARD)[1]
    assert path == "api/live/rt.flv"
    assert any("rt.flv" in p.read_text() for p in Path(ent.__file__).parent.glob("*.py"))
