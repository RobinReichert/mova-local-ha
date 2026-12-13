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
