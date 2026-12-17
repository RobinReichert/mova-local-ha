# Dashboard card

`dashboard/mova-vacuum-card.js` is a Lovelace card for the entities this add-on publishes. It is one plain JavaScript file with no build step and no HACS dependencies.

It shows:

- **Status:** the robot's state, how long it has been in it, the battery and any error.
- **Map:** the floor plan with room names. Tap rooms on the map to pick them; the other rooms fade.
- **Start:** "Clean everywhere", or "Clean N rooms" when rooms are picked. While cleaning, Pause/Resume and Stop. Stop asks whether to stop where the robot is or to return to the dock.
- **Settings dialog:**
  - **CleanGenius tab:** the Deep cleaning switch.
  - **Custom tab:** Vacuum/Mop, mop after vacuuming, suction, mop temperature, mop wetness and route.
  - **Passes:** how often each picked room is cleaned (1–3), on both tabs.

## Install

1. Copy `dashboard/mova-vacuum-card.js` to `/config/www/mova-local/mova-vacuum-card.js` on your Home Assistant host, for example with the Samba or File editor add-on.
2. Add it as a resource: Settings → Dashboards → ⋮ → Resources → Add resource.
   - URL: `/local/mova-local/mova-vacuum-card.js`
   - Type: JavaScript module

   If you don't see Resources, turn on Advanced mode in your user profile.
3. Edit a dashboard, add a card, choose "Manual" and enter:

```yaml
type: custom:mova-vacuum-card
entity: vacuum.mova_v50_ultra
```

After updating the file, reload the browser. If the old card still shows, add `?v=2` (any new number) to the resource URL.

The add-on doesn't install the card itself: that would need write access to Home Assistant's whole config folder, which this add-on doesn't ask for.

## Options

| Option | Default | |
|---|---|---|
| `entity` | required | The add-on's vacuum entity. |
| `prefix` | the vacuum's object id | Prefix of the other entities, for example `mova_v50_ultra` for `select.mova_v50_ultra_cleaning_mode`. Only needed if you renamed entities. |
| `show_map` | `true` | `false` shows the robot graphic instead of the floor plan. |
| `title` | none | Name shown at the top. |

## Entities used

All of them come from `discovery_set: all` ([ENTITIES.md](ENTITIES.md)); `<P>` is the prefix.

- `vacuum.<P>`:
  - commands: start, pause, stop, return to base, and `send_command` `clean_segment` for room cleaning;
  - attributes: `current_segment`, `completed_segments`, and the select values the card shows while those selects are unavailable.
- `select.<P>_cleaning_mode`, `_cleangenius`, `_suction_level`, `_mop_pad_humidity`, `_mop_temperature`, `_cleaning_route`.
- `sensor.<P>_state`, `_battery_level`, `_error`, `_cleaning_progress`, `_current_room`.
- `camera.<P>_map`:
  - the image;
  - attributes: `rooms`, `calibration_points`, `completed_segments`, `pending_segments`, `updated_at`, `path`, `vacuum_position`.

A select the add-on marks unavailable shows read-only with the reason: CleanGenius on, cleaning in progress, or customized room cleaning set in the app.

`tests/test_dashboard_card.py` checks that every entity, select option, map attribute and command the card uses is one the add-on publishes.

## Rooms on the map

The card finds each room on the map image by its flat colour, starting at the room's label point. Highlighting therefore follows the room's real outline, rectangular or not. The add-on draws walls and floor that belongs to no room in grey, and the card ignores grey, so walls and unassigned floor can't be picked. If a wall cuts a room into separate pieces, only the piece with the room's label point highlights.

Rooms hidden in the app or on the add-on's map page are left out: no name on the map, and they can't be picked. This needs add-on 0.3.19 or later, which marks them `hidden` in the camera's `rooms` attribute. From 0.3.20 the add-on also leaves them and their own walls out of the map image (a wall shared with a shown room stays).

The card draws the map a little rounder than the add-on's image: each colour is softened by about half a map cell, so corners and stair steps on diagonal walls become smooth. Picking rooms works on the rounded picture.

Rooms keep the add-on's colours, toned down to light see-through tints over the card background, so the map looks calm in light and dark themes alike. Walls are thin slate lines. Picked rooms are tinted in the theme's accent colour, and the other rooms fade.

## Track

While a job runs, the card draws the robot's track over the map and highlights the rooms of the job, done ones included, until it is finished; rooms the robot only crosses are not highlighted. A dot shows where the robot is, also on its dock. The track goes away when the job is done; the history card has the tracks of past cleans. The track needs add-on 0.3.21 or later.

## On the way back

While the robot drives home after a job, the card offers only Stop; a new clean can be started once it is on the dock. When it returns in the middle of a job, for example to wash the mop, Pause and Stop stay.

## While the robot answers

The robot takes a few seconds to confirm a command. Until then the pressed button spins and the status says what was asked for ("Starting…"); a changed setting shows at once and pulses. Without an answer, a job command ends after 30 seconds with a message and your picked rooms are kept; a setting goes back to what the robot reports after 10 seconds.

## Station card

The same file has a second card for the station, to place next to the cleaning card. It needs no extra resource:

```yaml
type: custom:mova-station-card
entity: vacuum.mova_v50_ultra
```

- **Status:** what the station is doing: Ready, Washing mop, Drying (with progress and minutes left), Emptying, Draining, or Robot returning. A low-water warning shows below it.
- **Drawing:** the station shows its state: the clean water tank full, low or missing; the dirty water tank filling up and turning red when full; the robot in its bay while docked; and waves while drying, bubbles while washing, dust rising while emptying.
- **Supplies:** clean water, dirty water, dust bag and detergent, each as a tile with its state; a problem turns the tile red. Tap a tile for its history.
- **Buttons:** Self clean, Dry mop and Empty bin. They are greyed out when the add-on says the robot can't do it right now.

Options: `entity` (required), `prefix` and `title` (default "Station"), as for the cleaning card. Entities used: `sensor.<P>_clean_water_tank_status`, `_dirty_water_tank_status`, `_dust_bag_status`, `_detergent_status`, `_self_wash_base_status`, `_auto_empty_status`, `_station_drainage_status`, `_drying_progress`, `_drying_left`, `_low_water_warning`, and `button.<P>_self_clean`, `_manual_drying`, `_start_auto_empty`.

## History card

A third card in the same file lists the past cleans. It needs no extra resource either:

```yaml
type: custom:mova-history-card
entity: vacuum.mova_v50_ultra
```

- **Last clean:** its day, area and duration.
- **Last 7 days:** a bar per day for the cleaned area; point at or tap a bar for that day's area and time. It is built from the newest 20 cleans, so with more than that in a week the oldest days read too low.
- **Totals:** number of cleans, area and time over the robot's life, as the robot counts them. Tap one for its graph.
- **Cleans:** grouped by day, with an icon for what was done, start time, mode and intensity, area and duration. A clean that was not finished, or that skipped rooms, is marked red. Tap a clean for its track on the map, the result, all its settings (mode, suction, mop wetness, mop temperature, route, or the CleanGenius level) and the skipped rooms with the reason. The newest 5 are listed; "Show all" lists the rest in the same space, and the list scrolls.

The add-on publishes the newest 20 cleans it has received from the robot, so cleans from before the add-on was installed are only in the totals. Tracks and settings need add-on 0.3.25 or later and are kept for cleans that end after that update. They are drawn on the current map; a clean on another map shows no track.

Options: `entity` (required), `prefix`, `title` (default "History") and `fill` (default `false`; `true` makes the card as tall as its neighbour in a horizontal stack, with all cleans listed and the whole content scrolling). Entities used: `sensor.<P>_cleaning_history`, `_cleaning_count`, `_total_cleaned_area`, `_total_cleaning_time`, and `camera.<P>_map` for the room names.

## Settings card

A card in the same file for the scheduled cleans and the robot's own settings:

```yaml
type: custom:mova-settings-card
entity: vacuum.mova_v50_ultra
```

- **Next clean:** time and day of the next schedule that is on.
- **Schedules:** each with its time, days and what it cleans, and a switch. Tap one to edit or delete it, or add a new one: start time, days (none: it runs once), and rooms or the whole home. The room list starts empty and only the rooms you add are cleaned. Each uses the schedule's default settings or its own: vacuum/mop, suction, mop wetness, route and passes. The robot stores settings for every room and no default, so when you open a schedule again, the settings most of its rooms share show as the default. CleanGenius, zone and shortcut schedules can be switched and deleted, but not edited. The robot holds up to 10.
- **Robot:** do not disturb, cleaning, carpets, obstacles, mop washing, drying, bin emptying, charging, and sound and lights. Only settings your robot has, and that can be changed right now, are listed.

The card reads the schedules from `sensor.<P>_schedules` and changes them through the add-on (`/api/extras/schedule`, `schedule_enable`, `schedule_delete`), over Home Assistant's ingress. That works for admin users only, with MOVA Local running as an add-on; everyone else sees the schedules without being able to change them. The robot's settings are normal entities (`switch`, `select`, `number`, `text`) and work for every user. Cruise schedules are on the add-on's map page.

Options: `entity` (required), `prefix`, `title` (default "Settings") and `fill`, as for the history card.

**Edit the map** opens the add-on's map editor over the dashboard, without going through the setup page. It shows for admin users only, because Home Assistant gives only them access to add-ons.

## Control card

Live video and a joystick, in the same file:

```yaml
type: custom:mova-control-card
entity: vacuum.mova_v50_ultra
camera: camera.mova_camera
```

- **Video:** press "Start video"; the robot films only while the video is open. It closes when you switch to another page, scroll the video out of view, or leave the browser tab. For administrators the card takes the video straight from the add-on, through Home Assistant's own access to add-ons, and plays each frame as it arrives; after a stall it jumps to the newest one. Other users get Home Assistant's camera picture, which runs some seconds behind: too late to steer by. The same goes for a browser that cannot play the direct video. Tap the picture to see which way it comes and where its delay arises.
- **Joystick:** drag to drive, or hold the arrow keys when it has the focus. The further you drag, the faster it goes, up to 250 mm/s and 60°/s. Letting go stops the robot. When the card falls silent, for example because the connection is lost, the add-on stops the robot after 2.5 seconds.
- **Stop, Dock, Find:** stop the robot (this also ends a paused clean), send it to the dock, or let it say where it is.
- **Camera light:** automatic, or a brightness; shown only while the video runs.

Driving is off while the robot cleans, returns, reports an error or is offline, and while the station washes or dries the mop. The card says why.

`camera` is needed only for users who are not administrators. It is a Generic Camera with the stream source `http://127.0.0.1:8099/api/live/rt.flv` (real-time video must be set up, see [VIDEO.md](VIDEO.md)). Without the option the card takes your generic camera if there is only one, or only one with "mova" in its name. Other options: `entity` (required), `prefix` and `title` (default "Control"). Use add-on 0.3.26 or later: earlier versions could drop a stop that came within a second of the last one, so the card sends it again after 1.1 seconds.

## Overview card

The three cards as one, for a wide place on the dashboard:

```yaml
type: custom:mova-overview-card
entity: vacuum.mova_v50_ultra
```

Cleaning stands above station on the left; the history is on the right, exactly as tall as the two together, and its content scrolls. Below 700 px, as on a phone, all three stack. In a sections dashboard give the section a width of two or more columns, since a normal section is narrower than 700 px. Options: `entity` (required), `prefix` and `show_map`.

## Swipe card

The cards in one frame, one at a time. Swipe sideways or press a button at the top to switch:

```yaml
type: custom:mova-swipe-card
entity: vacuum.mova_v50_ultra
cards:
  - cleaning
  - station
  - history
  - settings
  - control
```

`cards` picks which cards are in it and their order; without it, all five. The first one shows when the dashboard opens. With a single card there are no buttons. All pages are as tall as the tallest, so the dashboard does not jump when you switch, and the history scrolls. Other options: `entity` (required), `prefix`, `camera` (for the control page) and `show_map`. The entity and the cards can also be set in Home Assistant's visual card editor.

## Demo

`dashboard/demo.html` runs the card with made-up states: docked, cleaning, paused, CleanGenius on, error, offline, and light or dark. Service calls are listed next to the card instead of being sent. Open it through any local web server from the `dashboard` folder (for example `python3 -m http.server --directory dashboard`), because browsers don't load the card script from a `file://` page.
