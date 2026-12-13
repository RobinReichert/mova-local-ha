"""Saved map -> rooms, calibration and an indexed PNG; live frame header/tail -> pose and segments (ENTITIES §6).

Pure: no I/O, no logging of map values. Layout tables follow Tasshack dreame-vacuum v2.0.3 dreame/map.py
(`decode_map_data_from_partial`, `get_segments`); room type names from dreame/types.py (MIT).
"""
import base64
import binascii
import json
import re
import struct
import zlib
from dataclasses import dataclass

LAYOUTS = ("A", "B", "C")
OUTSIDE, FLOOR, WALL = 0, 254, 255
NO_POSE = 32767
SCALE_MAX_PIXELS = 4_000_000

ROOM_TYPE_NAMES = {
    0: "Room", 1: "Living Room", 2: "Primary Bedroom", 3: "Study", 4: "Kitchen", 5: "Dining Hall",
    6: "Bathroom", 7: "Balcony", 8: "Corridor", 9: "Utility Room", 10: "Closet", 11: "Meeting Room",
    12: "Office", 13: "Fitness Area", 14: "Recreation Area", 15: "Secondary Bedroom",
}

# Palette (§6.6): 0 outside (alpha 0), 1 wall, 2 floor without a room, 3..6 room colours for color_index 0..3.
PALETTE = [(0, 0, 0), (128, 128, 128), (212, 212, 212),
           (110, 165, 235), (240, 165, 100), (115, 200, 130), (200, 130, 215)]


def _cell(p, layout):
    """One pixel byte -> (room grid value with borders as their room, image value with borders as wall)."""
    if layout == "A":
        rid = p & 0x3F
        if p & 0x80:
            return (rid, WALL) if rid else (WALL, WALL)
        return (rid, rid)  # bit 6 = carpet, ignored
    if layout == "B":
        rid = p >> 2
        if rid == 63:
            return WALL, WALL
        if rid == 62:
            return FLOOR, FLOOR
        if rid == 61:
            return OUTSIDE, OUTSIDE  # unknown: not drawn (the spec gives it no grid value)
        if rid:
            return rid, rid
        return ((WALL, WALL) if p == 2 else (FLOOR, FLOOR)) if p else (OUTSIDE, OUTSIDE)
    rid, wall = p & 0x1F, (p >> 5) & 3  # C; bit 7 = carpet
    if rid == 0:
        return OUTSIDE, OUTSIDE
    if wall == 3:
        return WALL, WALL  # hidden: excluded from rooms, as get_segments does
    if rid == 31:
        return (WALL, WALL) if wall else (FLOOR, FLOOR)
    return (rid, WALL) if wall else (rid, rid)


_TABLES = {lay: tuple(bytes(_cell(p, lay)[i] for p in range(256)) for i in (0, 1)) for lay in LAYOUTS}


def decode_cells(pixels, layout):
    """(room, image): bytes per cell, index width*y+x. room: 0 outside, 1..63 room (border included), 254 floor,
    255 wall. image: the same with a room's border as wall."""
    room_t, image_t = _TABLES[layout]
    return pixels.translate(room_t), pixels.translate(image_t)


def tail_json(frame):
    try:
        tail = json.loads(frame.tail.decode("utf-8").strip(" \t\r\n\x00"))
    except (ValueError, UnicodeDecodeError):
        return {}
    return tail if isinstance(tail, dict) else {}


def layout_for(tail):
    """The layout the integration would pick for an I frame (§6.3)."""
    if tail.get("fsm") == 1:
        return "B"
    if any(k in tail for k in ("saveMapId", "cover", "diff", "curtain")):
        return "C"
    return "A"


def _int(v):
    return type(v) is int


def origin(frame, tail):
    """(left, top): the tail's `origin` overrides the header (§6.2)."""
    o = tail.get("origin")
    if isinstance(o, list) and len(o) > 1 and _int(o[0]) and _int(o[1]):
        return o[0], o[1]
    return frame.left, frame.top


def bounds(room, width, height):
    """{id: [minx, miny, maxx, maxy]} for every room id 1..63 with at least one cell."""
    out = {}
    for y in range(height):
        row = room[y * width:(y + 1) * width]
        for rid in set(row):
            if not 1 <= rid <= 63:
                continue
            x0, x1 = row.find(rid), row.rfind(rid)
            b = out.get(rid)
            if b is None:
                out[rid] = [x0, y, x1, y]
            else:
                b[0], b[2], b[3] = min(b[0], x0), max(b[2], x1), y
    return out


def _label(room, width, rid, b):
    """Cell of the middle of the longest run of the room on the box's middle row (§6.5)."""
    y = (b[1] + b[3]) // 2
    row = room[y * width:(y + 1) * width]
    best, x, start = (0, (b[0] + b[2]) // 2), b[0], None
    while x <= b[2] + 1:
        inside = x <= b[2] and row[x] == rid
        if inside and start is None:
            start = x
        elif not inside and start is not None:
            if x - start > best[0]:
                best = (x - start, start + (x - start - 1) // 2)
            start = None
        x += 1
    return best[1], y


def _pixel_neighbours(room, width, height):
    """Room pairs touching directly or across one cell (a thin wall), along rows and columns."""
    pairs = set()
    rows = [room[y * width:(y + 1) * width] for y in range(height)]
    for y, row in enumerate(rows):
        others = [row[1:], row[2:]] + [rows[y + d] for d in (1, 2) if y + d < height]
        for other in others:
            pairs.update((a, b) for a, b in zip(row, other) if a != b and 1 <= a <= 63 and 1 <= b <= 63)
    out = {}
    for a, b in pairs:
        out.setdefault(a, set()).add(b)
        out.setdefault(b, set()).add(a)
    return out


def _colours(ids, seg_inf, room, width, height):
    """Ascending id, lowest index no already-coloured neighbour has (§6.5). Neighbours from nei_id when the tail
    has it for a room, else from pixels; made symmetric."""
    nei = {rid: set() for rid in ids}
    pix = None
    for rid in ids:
        listed = (seg_inf.get(str(rid)) or {}).get("nei_id") if isinstance(seg_inf.get(str(rid)), dict) else None
        if isinstance(listed, list):
            found = {n for n in listed if _int(n)}
        else:
            if pix is None:
                pix = _pixel_neighbours(room, width, height)
            found = pix.get(rid, set())
        for n in found:
            if n in nei and n != rid:
                nei[rid].add(n)
                nei[n].add(rid)
    colour = {}
    for rid in sorted(ids):
        used = {colour[n] for n in nei[rid] if n in colour}
        # shortcut: a fifth colour is needed when four coloured neighbours surround a room; reuse id % 4 then
        colour[rid] = next((i for i in range(4) if i not in used), rid % 4)
    return colour


def _name(info, rid):
    """(name, custom name or None, type, index) as Tasshack `Segment.set_name`."""
    rtype = info.get("type") if _int(info.get("type")) else 0
    index = info.get("index") if _int(info.get("index")) else 0
    custom = None
    raw = info.get("name")
    if isinstance(raw, str) and raw:
        try:
            custom = base64.b64decode(raw, validate=True).decode("utf-8") or None
        except (binascii.Error, ValueError):
            custom = None
    if custom:
        name = custom
    elif rtype != 0 and rtype in ROOM_TYPE_NAMES:
        name = ROOM_TYPE_NAMES[rtype] + (f" {index + 1}" if index > 0 else "")
    else:
        name = f"Room {rid}"
    return name, custom, rtype, index


def rooms(frame, layout):
    """(rooms attribute keyed by str id, room grid, (left, top)) for a saved map frame (§6.5)."""
    tail = tail_json(frame)
    left, top = origin(frame, tail)
    g, w, h = frame.grid_size, frame.width, frame.height
    room, _ = decode_cells(frame.pixels, layout)
    boxes = bounds(room, w, h)
    seg_inf = tail.get("seg_inf") if isinstance(tail.get("seg_inf"), dict) else {}
    colour = _colours(boxes, seg_inf, room, w, h)
    delsr = tail.get("delsr")
    hidden = {i for i in delsr if type(i) is int} if isinstance(delsr, list) else set()  # hidden in the app
    out = {}
    for rid in sorted(boxes):
        b = boxes[rid]
        info = seg_inf.get(str(rid)) if isinstance(seg_inf.get(str(rid)), dict) else {}
        name, custom, rtype, index = _name(info, rid)
        lx, ly = _label(room, w, rid, b)
        r = {"room_id": rid, "name": name, "type": rtype, "index": index, "color_index": colour[rid],
             "x0": left + b[0] * g, "y0": top + b[1] * g, "x1": left + b[2] * g + g, "y1": top + b[3] * g + g,
             "x": left + lx * g + g // 2, "y": top + ly * g + g // 2}
        if custom:
            r["custom_name"] = custom
        if rid in hidden:
            r["hidden"] = True
        out[str(rid)] = r
    return out, room, (left, top)


# ---------- image ----------

def scale_for(width, height):
    s = 4
    while s > 1 and width * height * s * s > SCALE_MAX_PIXELS:
        s //= 2
    return s


def _chunk(kind, body):
    return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)


def png(index_rows, width, palette, opaque_from=1):
    """Indexed 8-bit PNG; entries below `opaque_from` are fully transparent."""
    raw = b"".join(b"\x00" + bytes(r) for r in index_rows)
    height = len(raw) // (width + 1)
    return (b"\x89PNG\r\n\x1a\n"
            + _chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 3, 0, 0, 0))
            + _chunk(b"PLTE", b"".join(bytes(c) for c in palette))
            + _chunk(b"tRNS", bytes(opaque_from))
            + _chunk(b"IDAT", zlib.compress(raw, 9))
            + _chunk(b"IEND", b""))


def render(image_cells, width, height, colour, scale):
    """PNG of the image grid: rows flipped (row 0 = highest y), each cell `scale` x `scale` pixels (§6.6)."""
    lut = bytearray(256)
    lut[WALL], lut[FLOOR] = 1, 2
    for rid, ci in colour.items():
        lut[rid] = 3 + ci
    idx = image_cells.translate(bytes(lut))
    rows = []
    for y in range(height - 1, -1, -1):
        row = idx[y * width:(y + 1) * width]
        wide = bytearray(width * scale)
        for i in range(scale):
            wide[i::scale] = row
        rows.extend([wide] * scale)
    return png(rows, width * scale, PALETTE)


def without_hidden(image, room, width, height, hidden):
    """The image grid with hidden rooms left out: their cells (border included) become outside, and so do walls that
    touch them (8 neighbours) but touch no shown room and no floor. A wall shared with a shown room stays. Two passes,
    so a wall two cells thick goes too. Works on cells, so it follows any room shape."""
    if not hidden:
        return image
    out = bytearray(image)
    gone = bytearray(width * height)
    for i, r in enumerate(room):
        if r in hidden:
            out[i], gone[i] = OUTSIDE, 1
    for _ in range(2):
        drop = []
        for i in range(width * height):
            if out[i] != WALL or gone[i] or (0 < room[i] < FLOOR and room[i] not in hidden):
                continue
            x, y, near_gone, near_kept = i % width, i // width, False, False
            for ny in range(max(0, y - 1), min(height, y + 2)):
                for nx in range(max(0, x - 1), min(width, x + 2)):
                    j = ny * width + nx
                    if gone[j]:
                        near_gone = True
                    elif room[j] == FLOOR or (0 < room[j] < FLOOR and room[j] not in hidden):
                        near_kept = True
            if near_gone and not near_kept:
                drop.append(i)
        if not drop:
            break
        for i in drop:
            out[i], gone[i] = OUTSIDE, 1
    return bytes(out)


def calibration(left, top, grid, height, scale):
    """Three robot points -> image pixels, as the page's affine() reads them (§6.6)."""
    return [{"vacuum": {"x": vx, "y": vy},
             "map": {"x": int((vx - left) / grid * scale), "y": int((top + height * grid - vy) / grid * scale)}}
            for vx, vy in ((0, 0), (1000, 0), (0, 1000))]


# ---------- model ----------

@dataclass(frozen=True)
class SavedMap:
    map_id: int
    layout: str
    left: int
    top: int
    grid: int
    width: int
    height: int
    room: bytes  # room grid, borders as their room
    rooms: dict  # the camera's `rooms` attribute
    charger: object  # {"x","y","a"} or None
    png: bytes
    scale: int
    calibration: list
    updated_at: object  # ISO text given by the caller; only an image change sets it


def build(frame, layout=None, updated_at=None, drop_hidden=False):
    """SavedMap from a decoded saved-map frame, or None when it has no cells. `layout` defaults to `layout_for`.
    drop_hidden: leave rooms hidden in the app (and their outer walls) out of the picture, as the camera does; the map
    page keeps them, so they can be shown again there."""
    if frame.width * frame.height == 0 or frame.grid_size <= 0:
        return None
    tail = tail_json(frame)
    layout = layout or layout_for(tail)
    attr, room, (left, top) = rooms(frame, layout)
    _, image = decode_cells(frame.pixels, layout)
    if drop_hidden:
        image = without_hidden(image, room, frame.width, frame.height,
                               {int(k) for k, r in attr.items() if r.get("hidden")})
    s = scale_for(frame.width, frame.height)
    colour = {int(k): r["color_index"] for k, r in attr.items()}
    charger = _pose(frame.charger_x, frame.charger_y, frame.charger_angle, tail.get("nc"))
    return SavedMap(frame.map_id, layout, left, top, frame.grid_size, frame.width, frame.height, room, attr,
                    charger, render(image, frame.width, frame.height, colour, s), s,
                    calibration(left, top, frame.grid_size, frame.height, s), updated_at)


def _pose(x, y, a, off=None):
    if off or a == NO_POSE or (x == NO_POSE and y == NO_POSE):
        return None
    return {"x": x, "y": y, "a": a}


def vacuum_position(saved, live, on_dock):
    """Charger position while on the dock, else the newest live frame's robot pose; None when unknown."""
    if on_dock:
        return saved.charger
    if live is None:
        return None
    return _pose(live.robot_x, live.robot_y, live.robot_angle, tail_json(live).get("nr"))


def segments(live, task_open):
    """(completed, pending) room ids from the newest live frame's tail; None when no task is open or a key is
    missing."""
    if not task_open or live is None:
        return None, None
    tail = tail_json(live)

    def ids(key):
        v = tail.get(key)
        if not isinstance(v, list):
            return None
        return [i[0] for i in v if isinstance(i, list) and len(i) == 1 and _int(i[0])]

    return ids("combinecleanedarea"), ids("combinenotcleanedarea")


def current_room(saved, pos):
    """Room id under the pose; else the smallest room box containing it; else None (§6.5)."""
    if not pos:
        return None
    x, y = pos["x"], pos["y"]
    cx, cy = (x - saved.left) // saved.grid, (y - saved.top) // saved.grid
    if 0 <= cx < saved.width and 0 <= cy < saved.height:
        rid = saved.room[cy * saved.width + cx]
        if 1 <= rid <= 63:
            return rid
    inside = [((r["x1"] - r["x0"]) * (r["y1"] - r["y0"]), r["room_id"]) for r in saved.rooms.values()
              if r["x0"] <= x < r["x1"] and r["y0"] <= y < r["y1"]]
    return min(inside)[1] if inside else None


# ---------- path ----------

PATH_TEXT = 1500  # characters of the raw path in the temporary `path_text` attribute
PATH_POINTS = 1500  # at most this many points in the `path` attribute (about 20 kB of JSON)
_PATH_CMD = re.compile(r"([A-Za-z])(-?\d+),(-?\d+)")


def parse_path(text):
    """The robot's path string from the live frames' `tr` (`M1,2L3,4l5,6`) as lines: [[(x, y), ...], ...].
    M starts a new line (the robot moved without cleaning), any other upper-case letter draws to the point, a
    lower-case one draws relative to the last point. Units as sent (see path_scale)."""
    lines, x, y = [], 0, 0
    for op, a, b in _PATH_CMD.findall(text or ""):
        a, b = int(a), int(b)
        if op.islower():
            x, y = x + a, y + b
        else:
            x, y = a, b
        if op in "Mm" or not lines:
            lines.append([(x, y)])
        else:
            lines[-1].append((x, y))
    return [ln for ln in lines if len(ln) > 1]


def path_scale(saved, lines):
    """1 or 10: the robot's path units against the map (mm). inferred: other integrations read them as cm;
    the scale that puts more points inside the map wins, so either unit draws in the right place."""
    x0, y0 = saved.left, saved.top
    x1, y1 = x0 + saved.width * saved.grid, y0 + saved.height * saved.grid
    pts = [p for ln in lines for p in ln[:: max(1, sum(map(len, lines)) // 400)]]

    def inside(k):
        return sum(x0 <= x * k <= x1 and y0 <= y * k <= y1 for x, y in pts)
    return 10 if inside(10) > inside(1) else 1


def _simplify(points, tol):
    """Ramer-Douglas-Peucker: drop points closer than tol to the line between their neighbours."""
    if len(points) < 3:
        return list(points)
    keep, stack = {0, len(points) - 1}, [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        (ax, ay), (bx, by) = points[i], points[j]
        dx, dy, far, at = bx - ax, by - ay, -1.0, None
        norm = (dx * dx + dy * dy) ** 0.5
        for k in range(i + 1, j):
            px, py = points[k]
            d = abs(dy * (px - ax) - dx * (py - ay)) / norm if norm else ((px - ax) ** 2 + (py - ay) ** 2) ** 0.5
            if d > far:
                far, at = d, k
        if at is not None and far > tol:
            keep.add(at)
            stack += [(i, at), (at, j)]
    return [points[k] for k in sorted(keep)]


def path_attribute(saved, text):
    """The `path` attribute: lines of robot millimetres, flat [x0, y0, x1, y1, ...] each, thinned to PATH_POINTS."""
    lines = parse_path(text)
    if not lines:
        return []
    k = path_scale(saved, lines)
    lines = [[(x * k, y * k) for x, y in ln] for ln in lines]
    tol = saved.grid / 2
    while True:
        out = [p for p in (_simplify(ln, tol) for ln in lines) if len(p) > 1]
        if sum(map(len, out)) <= PATH_POINTS or tol > 100 * saved.grid:
            return [[c for pt in ln for c in pt] for ln in out]
        tol *= 2


def camera_attributes(saved, live, on_dock, task_open, path=""):
    completed, pending = segments(live, task_open)
    return {"rooms": saved.rooms, "calibration_points": saved.calibration,
            "vacuum_position": vacuum_position(saved, live, on_dock), "charger_position": saved.charger,
            "completed_segments": completed, "pending_segments": pending,
            "updated_at": saved.updated_at, "map_id": saved.map_id, "path": _path_cached(saved, path),
            # temporary, to learn the path format from a real robot (the letters' meaning is not known yet)
            "path_text": (path or "")[:PATH_TEXT]}


_path_memo = [None, None]


def _path_cached(saved, text):
    """path_attribute, worked out again only when the path text or the map changes (it is published often)."""
    key = (saved.map_id, saved.left, saved.top, saved.grid, saved.width, saved.height, text)
    if _path_memo[0] != key:
        _path_memo[:] = [key, path_attribute(saved, text)]
    return _path_memo[1]


def vacuum_attributes(saved, live, on_dock, task_open):
    return {"completed_segments": segments(live, task_open)[0],
            "current_segment": current_room(saved, vacuum_position(saved, live, on_dock))}


def current_room_sensor(saved, live, on_dock):
    """(state, attributes) of sensor.<P>_current_room, or (None, None) when no room is known."""
    rid = current_room(saved, vacuum_position(saved, live, on_dock))
    if rid is None:
        return None, None
    name = saved.rooms[str(rid)]["name"]
    return name, {"room_id": rid, "room_name": name, "room_icon": "mdi:home-outline"}
