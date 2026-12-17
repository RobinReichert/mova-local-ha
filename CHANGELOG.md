# Changelog

Earlier versions, from 0.1.6 (public on 5 December 2026), are in the git history.

## 0.3.26

Remote control: letting go twice within a second now stops the robot both times. Before, the second stop was dropped as a repeat of the first, and the safety stop after 2.5 seconds was cancelled with it.

New control card, `custom:mova-control-card`, in the same file as the other cards: live video straight from the add-on, without the seconds of delay of Home Assistant's camera, a joystick, stop, return to dock, find, and the camera light. The swipe card has it as a fifth page.

## 0.3.25

The add-on keeps the track of every clean. When the robot reports a clean, the path collected so far is stored with it (the newest 20) and published as `path` and `map_id` in that clean's record of `sensor.<P>_cleaning_history`. The history card draws it on the map when you tap a clean. The settings the clean ran with (mode, suction, mop wetness and temperature, route, or the CleanGenius level) are kept too, as `settings`. Cleans from before this version have neither.

New station card, `custom:mova-station-card`, in the same file as the cleaning card ([docs/DASHBOARD.md](docs/DASHBOARD.md)): what the station is doing (washing, drying with progress, emptying, draining), the clean and dirty water tanks, dust bag and detergent, and buttons for self clean, drying and emptying the bin. A test checks it names only sensors, states and buttons the add-on publishes.

New history card, `custom:mova-history-card`, also in the same file: the newest 20 cleans by day with area, duration, result and skipped rooms, a bar chart of the last 7 days, and the robot's totals.

The cleaning card shows the track only while a job runs, so its button to hide the track is gone; past tracks are in the history card.

The cards no longer show the robot's name and area at the top. Set `title` on the cleaning card to show a name there; tapping the status opens the vacuum's dialog, as the name did.

New overview card, `custom:mova-overview-card`: cleaning above station with the history beside them at the same height, stacked on a phone. On its own, the history card takes the height of its neighbour with `fill: true`.

The cards react at once to a press: the button spins and the status says "Starting…" until the robot confirms, and settings show the new choice right away.

The settings card has an "Edit the map" button that opens the add-on's map editor over the dashboard (admin users).

During a job the cleaning card highlights the rooms of the job until it is done, not the room the robot is in, and no longer names rooms the robot only crosses. The robot stays on the map while docked.

The cleaning card no longer offers a new clean while the robot drives home; on a return in the middle of a job it keeps Pause and Stop.

New swipe card, `custom:mova-swipe-card`: cleaning, station, history and settings in one frame, switched by swiping or with buttons. `cards` sets which ones and in what order.

New settings card, `custom:mova-settings-card`: add, edit, switch and delete scheduled cleans, each room with its own or the schedule's default settings (admin users), and change the robot's settings, such as do not disturb, carpets, mop washing, drying and volume.

## 0.3.24

The track on the map shows only the current clean, or the last one. The add-on cleared the collected path only when a clean was started with the robot's plain start command, so room cleans and starts from Home Assistant added to the old track. Now it starts again whenever a new task begins, however it was started. Right after an add-on restart in the middle of a task, the track is kept.

## 0.3.23

The track on the map is drawn right. A real path showed the letters' meaning: `S` starts a line, a lower-case letter is a point on the map (the long lanes), any other upper-case letter a short step from the last point (the turns); the values are millimetres. Before, the steps were read as points, which drew lines to the dock and off the map. The temporary `path_text` attribute of 0.3.22 is gone.

## 0.3.22

The track drawn from 0.3.21 is wrong on a real robot: the letters in the robot's path string do not mean what was assumed. For now the map camera also has a temporary `path_text` attribute with the first 1,500 characters of the raw path, to learn the format; removed again in 0.3.23.

## 0.3.21

The map camera has a `path` attribute: the robot's track of the current clean, or of the last one, in robot millimetres, thinned to at most 1,500 points. The add-on already collected this path from the live map frames; now Home Assistant gets it too. The dashboard card draws it over the map, with a dot where the robot is, and a button on the map hides or shows it. The unit of the robot's path is not documented; the add-on reads it as millimetres or centimetres, whichever puts the path inside the map.

## 0.3.20

The map camera's image leaves out rooms hidden in the app (or on the map page), with their own walls, whatever the room's shape; a wall shared with a shown room stays. The map page still shows hidden rooms, so they can be shown again there. The dashboard card no longer draws hidden rooms itself.

## 0.3.19

The map camera's `rooms` attribute marks rooms hidden in the app (or on the map page) with `"hidden": true`. The dashboard card leaves those rooms out: no name on the map, and they can't be picked for cleaning.

## 0.3.18

Merge and split on the map page no longer act on another room when the picked room is hidden. Before, picking a hidden room left the forms set to the first shown room, so the typed name was refused. Now the page says the room is hidden and to show it first.

## 0.3.17

The map page is laid out again. The map stays in view (beside the controls on a wide screen, on top on a phone) and the sections are tabs: Rooms, Zones, Carpets, Maps and Schedules. Tap a room on the map, or its chip, to pick it: it is highlighted along its outline and the Rooms tab shows only its settings (name, type, shown or hidden, cleaning order, cleaning, floor). Merge and split act on the picked room: merge lists the rooms next to it first, and "Draw the split line on the map" starts the line. They keep their safety rules: off unless `map_destructive` is on, a backup first, and the room's name typed in. Dark mode keeps the room names on the map readable. No route or check changed.

New dashboard card, `dashboard/mova-vacuum-card.js` ([docs/DASHBOARD.md](docs/DASHBOARD.md)): one JavaScript file, no build step, copied to `/config/www` by hand. It shows the robot's state and the floor plan with room names. Tap rooms on the map to clean only those. Start, pause and stop the robot (stop asks whether to stay or return to the dock). A settings dialog has CleanGenius, vacuum/mop mode, suction, mop temperature, mop wetness, route and passes. A test checks that the card uses only entities, options and commands the add-on publishes. The add-on itself is unchanged.

## 0.3.16

A camera that was never activated in the vendor app can get a first PIN on the setup page without editing `setup.json`. Reading the PIN state now records that the robot has no PIN when it answers `no_pin` and the add-on has no PIN of its own. As two users found, the robot takes a first PIN only after the button step: switch the button reset on, press Dock 3 times, wait for the voice prompt, then set the PIN. Once the robot takes the PIN, the add-on switches the button reset off again. Reported in [#15](https://github.com/JustAnotherPU/mova-local-ha/issues/15) and [#2](https://github.com/JustAnotherPU/mova-local-ha/issues/2).

When the licence backup refuses the robot's reply, the error now names the check that failed (for example `R4: deviceSecret is not strict base64 of at least 16 bytes`), never a value from the licence. Reported in #15.

## 0.3.15

The near-live playlist no longer serves old clips. When the robot stops recording (for example after a reboot, before its camera is ready again), the add-on used to keep answering the playlist with the last clips it had, so the camera showed an old picture as live. It now drops them, and the camera shows an error until new clips come in. Reported in [#14](https://github.com/JustAnotherPU/mova-local-ha/issues/14).

## 0.3.14

New option `hub_gateway`: the hub answers the robot's Tencent gateway calls itself, so a robot that won't start video without `ap-singapore.gateway.iotvideo.tencentcs.com` (the Dreame X50 Ultra EU, [PR #13](https://github.com/JustAnotherPU/mova-local-ha/pull/13)) no longer needs internet access for it. The hub switches the robot's video SDK to its plain-HTTP gateway mode over MQTT and answers on port 80. `reset` switches it back before you return the robot to the vendor cloud. Off by default; the V50 doesn't need it. The robot saves the setting, so set `reset` (or `off`) and let it connect once before you uninstall, change the hub's IP or go back to the cloud. Run on a MOVA V50: with `on` the robot took the setting and real-time video played, and `off` then put it back on the Tencent gateway. Also run against the V50's video SDK in an emulator. Not yet run on an X50 ([docs/VIDEO.md §5.8](docs/VIDEO.md)).

## 0.3.13

Plain Docker without the Supervisor ([docs/DOCKER.md](docs/DOCKER.md)): a `Dockerfile` at the repository root, `docker/compose.yaml` and example options for MOVA and Dreame. Without the Supervisor's token, the page no longer trusts `172.30.32.x`: on a plain Docker host those addresses can belong to any container. The Docker image sets `MOVA_LOCAL_STANDALONE=1`, which opens the setup page to loopback, and then only for requests that name a loopback host and come from the page itself (no DNS rebinding, no cross-site requests). A missing token alone never opens it. New option `entity_id_check` (default on) to publish entities where Home Assistant can't be asked first. When a Dreame robot does not connect, the robot check now names port 19973 if `broker_port` is set to something else. Thanks to the users who ran Dreame robots on mova-local and wrote down what they needed.

Without the Supervisor, two new options give the add-on Home Assistant's API: `ha_url` (a loopback address such as `http://127.0.0.1:8123`) and `ha_token` (a long-lived access token). With them the entity id check, the time zone sync, say and the assistant work in plain Docker too ([#11](https://github.com/JustAnotherPU/mova-local-ha/issues/11)). The add-on ignores both under the Supervisor.

Robots with more maintenance counters get their own percent and hours sensors for them: the fluffing roller, the roller mop filter, the onboard dirty water tank, track cleaning and the other parts the station table knows. Each appears once the robot has counted it above zero, so a counter the model doesn't keep stays hidden ([#12](https://github.com/JustAnotherPU/mova-local-ha/issues/12)).

Each entity's attributes now go out before its state. A state trigger in Home Assistant used to see the previous attributes, for example `current_room` changing to Kitchen while `room_name` still said Corridor ([#12](https://github.com/JustAnotherPU/mova-local-ha/issues/12)).

The add-on now logs the key names (never the values) of each new kind of live map frame, to find out why `completed_segments` stays empty on some robots ([#12](https://github.com/JustAnotherPU/mova-local-ha/issues/12)).

With several saved maps, the map camera, the room list and the current room now follow the map the robot is on (`curr_id`), not the first map in its upload. A robot whose first saved map was another floor showed that floor and its rooms during every clean ([#10](https://github.com/JustAnotherPU/mova-local-ha/issues/10), found and traced by PTDXL). Live frames passed to the Tasshack integration now carry the current map's id too.

Mop Temperature is now unavailable on robots that never send its value, instead of showing unknown ([#3](https://github.com/JustAnotherPU/mova-local-ha/issues/3)).

Several robots on one add-on: option `extra_robots` ([#4](https://github.com/JustAnotherPU/mova-local-ha/pull/4), [docs/MULTI-ROBOT.md](docs/MULTI-ROBOT.md)). Every robot of a region dials the same cloud name and port, so a second add-on or a second DNS answer can't serve a second robot; the add-on now keeps one robot per DID behind its one MQTT and upload port. Each extra robot gets its own entities (from its `device_name`), its own data folder (`/data/robots/<name>/`) and its own photo folder. The hub, the album export, speech and the add-on's pages stay with the first robot. With `extra_robots` empty nothing changes.

Run on two V50 Ultra Complete robots (`mova.vacuum.r2582c`, firmware 4.3.9) on one add-on: both connected, each robot's entities, map and commands stayed its own, and the first robot behaved as on 0.3.12.

With `extra_robots` set, the first robot needs `device_ip` too, and two robots on one address in different notations (`::ffff:192.168.1.5`, `192.168.1.5`) are refused. Extra robots' uploads are routed to them from the moment the upload port opens.

Two options for setups where the robot reaches the add-on through a port forward ([#5](https://github.com/JustAnotherPU/mova-local-ha/pull/5)): `bind_host` (the address the uploads, API and DNS listeners bind, usually `0.0.0.0`) and `integration_host` (the broker host Home Assistant gets, also the built-in DNS answer for the API name). Both are empty by default.

## 0.3.12

The Maintenance sensor no longer reports a part that the robot shows as 0 % and 0 h but never counts. A MOVA P10 Pro Ultra does this for the wheel ([#3](https://github.com/JustAnotherPU/mova-local-ha/issues/3)). The add-on now remembers, across restarts, which parts it has seen above 0, and leaves the others out of the alert. The part's own sensors still show what the robot sends. A part that already read 0 % and 0 h before the add-on first saw it, also when upgrading from an earlier version, stays out of the alert until it is reset.

Talk and listen in live video (0.3.10, 0.3.11) were run on the robot. Recordings from Chrome and from Safari on an iPhone played on its speaker while the video kept playing. A talk recording is now refused when its converted sound is bigger than 15 s of speech, even if its timestamps claim it is shorter ([docs/TESTED.md](docs/TESTED.md)).

## 0.3.11

Talk during live video now goes over the video's own connection to the robot. On the robot, 0.3.10's talk was not played while the video ran: the hub opened a second connection for it, and the robot seems to answer only one at a time. The hub's video client now carries the talk as well (`python -m mova_local.hub.xnet live`), as the vendor's client does. Say and the assistant are unchanged. Not run on a robot yet.

## 0.3.10

Talk and listen while live video is open ([docs/EXTRAS.md §6.8](docs/EXTRAS.md)): `POST /api/listen` sends the robot's microphone into the live stream, and `POST /api/talk` plays one browser recording (15 s at most) on the robot's speaker. Both work only inside the session the open video already holds, and never start the camera. A Home Assistant package with the two `rest_command`s is in [docs/ha/mova_drive_audio.yaml](docs/ha/mova_drive_audio.yaml). Not run on a robot yet.

## 0.3.9

Robots whose DID is negative can connect. They log in as `device_-<digits>`, and the add-on refused them with "CONNECT refused (device client id does not match the DID)" ([#1](https://github.com/JustAnotherPU/mova-local-ha/issues/1)). The `device_id` option accepts a negative DID too.

## 0.3.8

Album export ([docs/PHOTOS.md](docs/PHOTOS.md#album-export-option-album_export)): the robot's own album (cruise photos, "Take photo" shots, pet GIFs) copied to the same folder, and a "Take photo" button.

The device album (photos the robot takes on cruises and with "take photo", and pet GIFs) can be exported: option `album_export`, see [docs/PHOTOS.md](docs/PHOTOS.md). It was run on the test robot on 08/12: two "Take photo" shots were fetched, decrypted and saved as JPEGs. The vendor app's own album route can't work locally on stock firmware (the robot sends the list and each file by HTTPS to a vendor hostname and checks that server's certificate against the public certificate authorities), so the add-on uses the local photo upload instead. The automation page is not built either: the vendor app opens it only from a debug page, or for accounts on a vendor list, so it is not a feature of this robot. The vendor app's pet monitoring cruise is the cruise schedule feature above; the robot has no separate setting for it.

## 0.3.7

Photo export ([docs/PHOTOS.md](docs/PHOTOS.md)). New obstacle and pet photos from each clean are saved to a folder under `/media`, with a "Last photo" image entity and a "Photo" event entity.

## 0.3.6

The assistant asks the speech engine for a language only when the request names one, and two read-only album calls on the debug route (the storage figure and the list request).

## 0.3.5

Mop again falls back to the map the robot sent last.

## 0.3.4

A control on the map page to select one of the saved maps. A map can only be edited or deleted while it is the selected one.

## 0.3.3

The wall editor's reset (every moved wall back where the robot drew it), and carpet settings now work while the robot is docked.

## 0.3.2

Moving walls on the map page, as the vendor app's wall editor does (the app has no separate door edit: a door moves with its wall), and camera PIN removal with a first PIN set on the setup page, behind `camera_pin_remove`.

## 0.3.0

Map page: no-go zones, no-mop zones and virtual walls, thresholds and ramps, curtains, low-lying areas, carpets, furniture, room type and floor material, per-room settings and cleaning order, merge of up to 20 rooms, and the multi-floor setting (6.7). Remapping needs multi-floor on while a saved map exists, so a new map cannot replace the saved one.

Cleaning: shortcuts (create, edit, rename, pin, run, delete; delete answers only through Home Assistant ingress, asks for the shortcut's name and saves its tasks first), schedules that run a shortcut or a CleanGenius clean, and cruise schedules (timed camera patrols through up to 20 points).

Settings and camera: extra Do Not Disturb periods, high-frequency auto-empty with its area, detergent settings, obstacle crossing mode, video prompt level, voice language from the robot's list, the robot's time zone set to Home Assistant's, video fill light (only while a viewer is open), five sounds to tease a pet, and the camera PIN change on the setup page behind the `camera_pin_change` option (off by default).
