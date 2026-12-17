/* MOVA Local vacuum card: a self-contained Lovelace card for the entities this add-on publishes (docs/ENTITIES.md).
 * No build step, no dependencies. Install: docs/DASHBOARD.md.
 *
 *   type: custom:mova-vacuum-card
 *   entity: vacuum.mova_v50_ultra      # required
 *   prefix: mova_v50_ultra             # optional, default: the vacuum's object id
 *   show_map: true                     # optional, default true
 *
 * The same file has a station card to place next to it (supplies, what the station does, its buttons):
 *
 *   type: custom:mova-station-card
 *   entity: vacuum.mova_v50_ultra      # required, the same vacuum
 *
 * And a history card (the last cleans and the totals):
 *
 *   type: custom:mova-history-card
 *   entity: vacuum.mova_v50_ultra      # required, the same vacuum
 *   fill: true                         # optional: as tall as its neighbour in a horizontal stack, the list scrolls
 *
 * All three in one: cleaning above station, the history beside them at the same height (below them when narrow):
 *
 *   type: custom:mova-overview-card
 *   entity: vacuum.mova_v50_ultra      # required
 */
(() => {
  const VERSION = "0.1.0";

  // Simple 24x24 line icons drawn for this card (no icon font needed).
  const ICONS = {
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    pause: '<rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
    dock: '<path d="M4 11 12 4l8 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9h12v-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 15h6m-2.5-2.5L15 15l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    tune: '<path d="M4 7h9m4 0h3M4 17h3m4 0h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="7" r="2.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="17" r="2.3" fill="none" stroke="currentColor" stroke-width="2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    battery: '<rect x="8" y="4" width="8" height="17" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10" y="2.5" width="4" height="2" rx=".5" fill="currentColor"/>',
    chevron: '<path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    moon: '<path d="M15.5 16.5A6 6 0 0 1 10 6.2a6.5 6.5 0 1 0 7.8 7.8 6 6 0 0 1-2.3 2.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    speaker: '<path d="M4.5 9.5h3.5L12.5 6v12L8 14.5H4.5zM15.5 9.5a3.5 3.5 0 0 1 0 5M17.8 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    carpet: '<path d="M6 5h12v14H6zM9 8.5h6v7H9zM8 5V3M12 5V3M16 5V3M8 21v-2M12 21v-2M16 21v-2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    trash: '<path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 12.5h8L17 7M10.5 10.5v5.5M13.5 10.5v5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    joystick: '<circle cx="12" cy="7" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10.2V15M5 19.5v-2A2.5 2.5 0 0 1 7.5 15h9a2.5 2.5 0 0 1 2.5 2.5v2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    editmap: '<path d="M11 18.2 9 17.5l-5 2v-13l5-2 6 2 5-2V10M9 4.5v13M15 6.5V11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="m13.5 20 .6-2.8 4.6-4.6 2.2 2.2-4.6 4.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    robot: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13.5" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.6 8.2h12.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    sparkle: '<path d="M10.5 5c.8 4.2 2.3 5.7 6.5 6.5-4.2.8-5.7 2.3-6.5 6.5-.8-4.2-2.3-5.7-6.5-6.5 4.2-.8 5.7-2.3 6.5-6.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M18 4v4M16 6h4M18.5 16.5v3M17 18h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    area: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    clock: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    water: '<path d="M12 3.5c3 4 5.5 6.9 5.5 10a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6 5.5-10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    dirty: '<path d="M12 3.5c3 4 5.5 6.9 5.5 10a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6 5.5-10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.2 14.5c1.2-.8 2.4.8 3.8 0s2.6-.8 3.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    bag: '<path d="M7 7h10l1.5 13h-13z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 7V5.5a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    detergent: '<path d="M9 8h6v12H9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" rx="1"/><path d="M10.5 8V5h3v3M13.5 5h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    wash: '<path d="M4 15c2-1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8 5v5M12 4v6M16 5v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    dry: '<path d="M5 9c2-2 4 2 6 0s4-2 6 0M5 14c2-2 4 2 6 0s4-2 6 0M5 19c2-2 4 2 6 0s4-2 6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    empty: '<path d="M12 4v10M8 10l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 17v2.5h14V17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    alert: '<path d="M12 3 2 20h20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.2" fill="currentColor"/>',
  };
  // Option labels for the selects (ENTITIES §5.4); keys are the select options.
  const SELECTS = {
    cleaning_mode: { label: "Mode", options: { sweeping: "Vacuum", mopping: "Mop", sweeping_and_mopping: "Vacuum & mop", mopping_after_sweeping: "Mop after vacuum" } },
    cleangenius: { label: "CleanGenius", options: { off: "Off", routine_cleaning: "Routine", deep_cleaning: "Deep" } },
    suction_level: { label: "Suction", options: { quiet: "Quiet", standard: "Standard", strong: "Turbo", turbo: "Max" } },
    mop_pad_humidity: { label: "Mop wetness", options: { slightly_dry: "Slightly dry", moist: "Moist", wet: "Wet" } },
    mop_temperature: { label: "Mop temperature", options: { normal: "Normal", warm: "Warm" } },
    cleaning_route: { label: "Route", options: { quick: "Quick", standard: "Standard", intensive: "Intensive", deep: "Deep" } },
  };
  const L = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const fan = (r, blades = 3) => Array.from({ length: blades }, (_, i) => {
    const a = (i * 360) / blades;
    return `<path d="M12 12c0-${r} ${r * 0.9}-${r} ${r * 0.9}-${r * 0.3}" ${L} transform="rotate(${a} 12 12)"/>`;
  }).join("") + `<circle cx="12" cy="12" r="1.3" fill="currentColor"/>`;
  const drop = (x, y, k = 1) => `<path d="M${x} ${y - 6 * k}c${2.6 * k} ${3 * k} ${4 * k} ${5 * k} ${4 * k} ${6.6 * k}a${4 * k} ${4 * k} 0 0 1-${8 * k} 0c0-${1.6 * k} ${1.4 * k}-${3.6 * k} ${4 * k}-${6.6 * k}z" ${L}/>`;
  const thermo = (fill) => `<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z" ${L}/><path d="M12 ${fill}v7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.6" fill="currentColor"/>`;
  const OPT_ICONS = {
    "suction_level.quiet": '<path d="M15.5 16.5A6 6 0 0 1 10 6.2a6.5 6.5 0 1 0 7.8 7.8 6 6 0 0 1-2.3 2.5z" ' + L + '/>',
    "suction_level.standard": fan(5, 3),
    "suction_level.strong": fan(6.5, 4),
    "suction_level.turbo": fan(8, 5),
    "mop_temperature.normal": thermo(13),
    "mop_temperature.warm": thermo(7),
    "cleaning_route.quick": '<path d="M7 18V8a2.5 2.5 0 0 1 5 0v8a2.5 2.5 0 0 0 5 0V6" ' + L + '/>',
    "cleaning_route.standard": '<rect x="4.5" y="4.5" width="15" height="15" rx="2" ' + L + '/><path d="M8 16V8h8v8h-5v-5h2" ' + L + '/>',
    "cleaning_route.intensive": '<path d="M6 18V6m4 12V6m4 12V6m4 12V6" ' + L + '/>',
    "cleaning_route.deep": '<path d="M6 18V6m4 12V6m4 12V6m4 12V6M6 8h12M6 12h12M6 16h12" ' + L + '/>',
    "part.vacuum": fan(6.5, 4),
    "part.mop": drop(12, 13, 1.3),
    // the history card's
    "cleaning_mode.sweeping": fan(7.5, 4),
    "cleaning_mode.mopping": drop(12, 13, 1.5),
    "cleaning_mode.sweeping_and_mopping": `<g transform="translate(-2.5 -2.5) scale(.9)">${fan(6.5, 4)}</g>` + drop(18, 17.5, 0.75),
    "cleaning_mode.mopping_after_sweeping": `<g transform="translate(-2.5 -2.5) scale(.9)">${fan(6.5, 4)}</g>` + drop(18, 17.5, 0.75),
    "mop_pad_humidity.slightly_dry": drop(12, 13, 1),
    "mop_pad_humidity.moist": drop(8, 14, 0.9) + drop(17, 11, 0.7),
    "mop_pad_humidity.wet": drop(7, 11, 0.8) + drop(16.5, 10, 0.8) + drop(12, 18.5, 0.8),
  };
  const optIcon = (key, opt, size = 30) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${OPT_ICONS[`${key}.${opt}`] || ""}</svg>`;
  const icon = (name, size = 24) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  // Rounder floor plan: the add-on's map is one flat colour per cell, drawn as squares. Each colour's area is blurred
  // (three box blurs, close to a Gaussian) and every pixel takes the colour that is strongest there. Corners and
  // stair steps turn into curves, and no gap opens between neighbouring colours. Returns null for an image that is
  // not a flat-colour map (more than 12 colours), which is then shown as it is.
  function smoothMap(data, w, h, r) {
    const n = w * h, labels = new Map(), lab = new Uint8Array(n), colours = [[0, 0, 0, 0]];
    for (let i = 0; i < n; i++) {
      const k = i * 4;
      if (data[k + 3] < 128) continue; // outside: label 0, stays see-through
      const key = (data[k] << 16) | (data[k + 1] << 8) | data[k + 2];
      let l = labels.get(key);
      if (l === undefined) {
        if (colours.length > 12) return null;
        l = colours.length;
        labels.set(key, l);
        colours.push([data[k], data[k + 1], data[k + 2], 255]);
      }
      lab[i] = l;
    }
    const best = new Float32Array(n).fill(-1), out = new Uint8ClampedArray(n * 4), win = new Uint8Array(n);
    let a = new Float32Array(n), b = new Float32Array(n);
    const pass = (src, dst, len, count, step, stride) => { // box blur of radius r along one axis
      for (let line = 0; line < count; line++) {
        const o = line * stride;
        let sum = 0;
        for (let j = -r; j <= r; j++) sum += src[o + Math.min(len - 1, Math.max(0, j)) * step];
        for (let j = 0; j < len; j++) {
          dst[o + j * step] = sum / (2 * r + 1);
          sum += src[o + Math.min(len - 1, j + r + 1) * step] - src[o + Math.max(0, j - r) * step];
        }
      }
    };
    for (let l = 0; l < colours.length; l++) {
      for (let i = 0; i < n; i++) a[i] = lab[i] === l ? 1 : 0;
      for (let t = 0; t < 3; t++) {
        pass(a, b, w, h, 1, w);
        pass(b, a, h, w, w, 1);
      }
      for (let i = 0; i < n; i++) if (a[i] > best[i]) { best[i] = a[i]; win[i] = l; }
    }
    for (let i = 0; i < n; i++) out.set(colours[win[i]], i * 4);
    return out;
  }

  // Calm colours for the card's map: each room keeps its hue as a light see-through tint over the card background
  // (pastel in a light theme, a soft tint in a dark one); walls are thin slate lines, floor without a room a faint grey.
  function toneMap(data) {
    const out = new Uint8ClampedArray(data.length);
    for (let k = 0; k < data.length; k += 4) {
      if (data[k + 3] < 128) continue;
      const r = data[k], g = data[k + 1], b = data[k + 2], spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (spread < 25) out.set(r + g + b < 510 ? [112, 122, 138, 140] : [128, 128, 128, 26], k); // wall, plain floor
      else {
        const m = (r + g + b) / 3; // a third of the way to grey: the hue stays, the shout goes
        out.set([r + (m - r) / 3, g + (m - g) / 3, b + (m - b) / 3, 82], k);
      }
    }
    return out;
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pretty = (key) => {
    const s = String(key ?? "").replace(/_/g, " ").trim();
    return s ? s[0].toUpperCase() + s.slice(1) : "";
  };
  const usable = (st) => st && st.state !== "unavailable" && st.state !== "unknown";

  function ago(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return "";
    const s = Math.max(0, (Date.now() - t) / 1000);
    const units = [[86400 * 30, "month"], [86400, "day"], [3600, "hour"], [60, "minute"]];
    for (const [n, u] of units) {
      if (s >= n) {
        const v = Math.floor(s / n);
        return `${v} ${u}${v === 1 ? "" : "s"} ago`;
      }
    }
    return "just now";
  }

  // Robot sitting on its dock, in the spirit of Home Assistant's own vacuum dialog.
  const ROBOT_SVG = `
    <svg class="robot" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="100" class="robot-halo"/>
      <circle cx="100" cy="98" r="66" class="robot-body"/>
      <circle cx="100" cy="98" r="60" class="robot-top"/>
      <path d="M57 76a52 52 0 0 1 86 0" class="robot-bumper"/>
      <path d="M77 54l4 8M100 48v9M123 54l-4 8" class="robot-tick"/>
      <circle cx="100" cy="88" r="11" class="robot-lidar"/>
      <circle cx="100" cy="88" r="7" class="robot-lidar-in"/>
      <circle cx="100" cy="114" r="4" class="robot-dot"/>
      <rect x="72" y="156" width="56" height="18" rx="5" class="robot-dock"/>
    </svg>`;

  // A track (lines of robot mm, flat [x0, y0, x1, y1, ...]) as SVG polylines; f: robot mm -> image px.
  function trackLines(path, f) {
    let out = "";
    for (const ln of Array.isArray(path) ? path : []) {
      if (!Array.isArray(ln) || ln.length < 4) continue;
      const pts = [];
      for (let i = 0; i + 1 < ln.length; i += 2) pts.push(f(ln[i], ln[i + 1]).map((v) => v.toFixed(1)).join(","));
      out += `<polyline points="${pts.join(" ")}"/>`;
    }
    return out;
  }

  // Address of the map image; it changes with the map, so the browser loads a new one.
  const mapSrc = (map) => `${map.attributes.entity_picture}${map.attributes.entity_picture.includes("?") ? "&" : "?"}v=${
    encodeURIComponent(map.attributes.updated_at || "")}`;

  // What a card has asked for and the robot has not confirmed yet: key -> {done, value, label, …}. The robot takes a few
  // seconds; meanwhile the card shows the request. An entry ends when done() says so, or after its time is up.
  class Waiting {
    constructor(render) { this._render = render; this._items = new Map(); }
    get(key) { return this._items.get(key); }
    add(key, item, ms, late) {
      this.drop(key);
      item.timer = setTimeout(() => { this._items.delete(key); late?.(); this._render(); }, ms);
      this._items.set(key, item);
      this._render();
    }
    drop(key) {
      clearTimeout(this._items.get(key)?.timer);
      return this._items.delete(key);
    }
    // After new states: end what is confirmed. True when something ended, so the card draws again.
    settle() {
      let ended = false;
      for (const [key, item] of [...this._items]) {
        if (!item.done()) continue;
        ended = this.drop(key);
        item.then?.();
      }
      return ended;
    }
  }
  const SPINNER = '<i class="spinner" aria-hidden="true"></i>';
  const JOB_WAIT = 30000, SELECT_WAIT = 10000, STATION_WAIT = 20000; // ms

  // The add-on's map editor. Home Assistant opens an add-on only at its start page, whatever the address says, so the
  // card opens the editor itself, in a window over the dashboard, with the same ingress session HA's add-on page uses.
  // Supervisor calls are for admins only.
  const supervisor = (hass, endpoint, method = "get", data) =>
    hass.callWS({ type: "supervisor/api", endpoint, method, ...(data ? { data } : {}) });

  // Slug of the installed add-on ("<repository id>_mova_local"), or null. Asked once per page.
  let editorSlug;
  const findEditor = (hass) => (editorSlug ??= supervisor(hass, "/addons").then((res) => {
    const ours = (res?.addons || []).filter((a) => /(^|_)mova_local$/.test(a.slug));
    return (ours.find((a) => a.state === "started") || ours[0])?.slug || null;
  }).catch(() => null));

  async function openEditor(hass) {
    const slug = await findEditor(hass);
    const [info, { session }] = await Promise.all([supervisor(hass, `/addons/${slug}/info`), supervisor(hass, "/ingress/session", "post")]);
    if (!info.ingress_url || info.state !== "started") throw new Error("the add-on is not running");
    document.cookie = `ingress_session=${session};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === "https:" ? ";Secure" : ""}`;
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Map editor");
    dialog.innerHTML = `<style>
        .mova-editor { position: fixed; inset: 0; box-sizing: border-box; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0;
          border: 0; background: var(--primary-background-color, #fafafa); color: var(--primary-text-color, #1c1c1c); }
        .mova-editor > div { display: flex; flex-direction: column; height: 100%; box-sizing: border-box;
          padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
        .mova-editor header { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 8px 8px 8px 20px; font-size: 18px; font-weight: 500; }
        .mova-editor button { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
        .mova-editor iframe { flex: 1; min-height: 0; width: 100%; border: 0; }
      </style><div><header><span>Map editor</span><button type="button" aria-label="Close">${icon("close")}</button></header>
      <iframe title="Map editor" src="${esc(`${info.ingress_url.replace(/\/?$/, "/")}map`)}"></iframe></div>`;
    dialog.className = "mova-editor";
    const alive = setInterval(() => supervisor(hass, "/ingress/validate_session", "post", { session }).catch(() => {}), 60000);
    const close = () => dialog.close();
    dialog.addEventListener("close", () => {
      clearInterval(alive);
      window.removeEventListener("location-changed", close);
      window.removeEventListener("popstate", close);
      dialog.remove();
    });
    dialog.querySelector("button").addEventListener("click", close);
    window.addEventListener("location-changed", close); // HA went to another page, or the phone's back button
    window.addEventListener("popstate", close);
    document.body.append(dialog);
    dialog.showModal();
  }

  // Redraws a card but keeps its <ha-card>: a new one shows its content only a moment later, so until then nothing has
  // a height, and scroll positions (the card's and the page's) would be lost.
  function paint(root, html) {
    const next = document.createElement("template");
    next.innerHTML = html;
    const frame = [...root.children].find((el) => el.localName === "ha-card"), fresh = next.content.querySelector("ha-card");
    if (!frame) { root.replaceChildren(next.content); return; }
    const nodes = [...next.content.childNodes], at = nodes.indexOf(fresh);
    for (const node of [...root.childNodes]) if (node !== frame) node.remove();
    frame.replaceChildren(...fresh.childNodes);
    frame.before(...nodes.slice(0, at));
    frame.after(...nodes.slice(at + 1));
  }

  class MovaVacuumCard extends HTMLElement {
    _wait = new Waiting(() => this._render());

    static getStubConfig(hass) {
      const vac = Object.keys(hass.states).find((id) => id.startsWith("vacuum.")
        && hass.states[`select.${id.slice(7)}_cleaning_mode`]);
      return { entity: vac || Object.keys(hass.states).find((id) => id.startsWith("vacuum.")) || "vacuum.mova_v50_ultra" };
    }

    setConfig(config) {
      if (!config || typeof config.entity !== "string" || !config.entity.startsWith("vacuum.")) {
        throw new Error("Set 'entity' to your MOVA vacuum, e.g. vacuum.mova_v50_ultra");
      }
      this._config = { show_map: true, ...config };
      this._prefix = config.prefix || config.entity.slice("vacuum.".length);
      this._sig = null;
      this._rooms = this._rooms || [];
      this._repeats = this._repeats || 1;
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      }
      this._render();
    }

    connectedCallback() {
      this._esc = (e) => { if (e.key === "Escape" && this._modal) { this._modal = null; this._render(); } };
      window.addEventListener("keydown", this._esc);
    }
    disconnectedCallback() { window.removeEventListener("keydown", this._esc); }

    getCardSize() { return 6; }

    set hass(hass) {
      this._hass = hass;
      const sig = this._signature(), ended = this._wait.settle();
      if (sig !== this._sig || ended) {
        this._sig = sig;
        this._render();
      }
    }

    // --- entity helpers ---------------------------------------------------------------------------------------------
    _id(domain, suffix) { return `${domain}.${this._prefix}_${suffix}`; }
    _st(id) { return this._hass?.states?.[id]; }
    _ids() {
      return [this._config.entity, this._id("sensor", "state"), this._id("sensor", "battery_level"),
        this._id("sensor", "error"), this._id("sensor", "cleaning_progress"), this._id("sensor", "current_room"),
        this._id("camera", "map"), ...Object.keys(SELECTS).map((k) => this._id("select", k))];
    }
    _signature() {
      if (!this._hass || !this._config) return null;
      // Minute bucket so the "x minutes ago" text refreshes.
      return JSON.stringify([Math.floor(Date.now() / 60000), ...this._ids().map((id) => {
        const s = this._st(id);
        return s ? [s.state, s.last_changed, s.attributes] : null;
      })]);
    }

    _call(domain, service, data) {
      return this._hass.callService(domain, service, data).catch((err) => {
        this.dispatchEvent(new CustomEvent("hass-notification", {
          bubbles: true, composed: true, detail: { message: `${domain}.${service} failed: ${err?.message || err}` },
        }));
        return false;
      });
    }

    // A job command: the card shows `label` until the vacuum reaches one of `states` (an error or going offline ends it).
    _job(button, label, states, service, data, then) {
      const state = () => this._st(this._config.entity)?.state;
      this._wait.add("job", { button, label, then, done: () => [...states, "error", "unavailable"].includes(state()) }, JOB_WAIT,
        () => this.dispatchEvent(new CustomEvent("hass-notification", {
          bubbles: true, composed: true, detail: { message: "The vacuum has not reacted. Try again." },
        })));
      this._call("vacuum", service, { entity_id: this._config.entity, ...data }).then((ok) => {
        if (ok === false && this._wait.drop("job")) this._render();
      });
    }

    // A setting: shown as chosen at once, marked until the robot reports it.
    _select(key, option) {
      const id = this._id("select", key);
      this._wait.add(`select.${key}`, { value: option, done: () => this._st(id)?.state === option || !usable(this._st(id)) }, SELECT_WAIT);
      this._call("select", "select_option", { entity_id: id, option }).then((ok) => {
        if (ok === false && this._wait.drop(`select.${key}`)) this._render();
      });
    }

    // Rooms of the current map: [[id, name], ...] sorted by name.
    _mapRooms() {
      const rooms = this._st(this._id("camera", "map"))?.attributes?.rooms;
      if (!rooms || typeof rooms !== "object") return [];
      return Object.values(rooms).filter((r) => Number.isInteger(r?.room_id) && !r.hidden)
        .map((r) => [r.room_id, r.name || `Room ${r.room_id}`])
        .sort((a, b) => a[1].localeCompare(b[1]));
    }

    // --- map overlay: room names and highlighted rooms -------------------------------------------------------------
    // Affine transform robot mm -> image px from the camera's three calibration points.
    _affine() {
      const cal = this._st(this._id("camera", "map"))?.attributes?.calibration_points;
      if (!Array.isArray(cal) || cal.length < 3) return null;
      const [a, b, c] = cal.map((p) => [p.vacuum.x, p.vacuum.y, p.map.x, p.map.y]);
      const det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (!det) return null;
      const solve = (i) => {
        const m1 = ((b[i] - a[i]) * (c[1] - a[1]) - (c[i] - a[i]) * (b[1] - a[1])) / det;
        const m2 = ((c[i] - a[i]) * (b[0] - a[0]) - (b[i] - a[i]) * (c[0] - a[0])) / det;
        return [m1, m2, a[i] - m1 * a[0] - m2 * a[1]];
      };
      const X = solve(2), Y = solve(3);
      return (x, y) => [X[0] * x + X[1] * y + X[2], Y[0] * x + Y[1] * y + Y[2]];
    }

    _roomPoints(f) {
      const rooms = this._st(this._id("camera", "map"))?.attributes?.rooms || {};
      return Object.values(rooms).filter((r) => Number.isInteger(r?.room_id)).map((r) => {
        const x = Number.isFinite(r.x) ? r.x : (r.x0 + r.x1) / 2;
        const y = Number.isFinite(r.y) ? r.y : (r.y0 + r.y1) / 2;
        const [px, py] = f(x, y);
        // hidden in the app: add-on 0.3.19 leaves them out of the image; an older one still draws them, so skip them
        return { id: r.room_id, name: r.name || `Room ${r.room_id}`, px, py, hidden: !!r.hidden };
      });
    }

    // Room id per image pixel, by flood-filling each room's flat colour from its label point. Cached per image.
    _roomMask(img, points) {
      const key = `${img.dataset.orig || img.src}|${points.map((p) => `${p.id}:${p.px | 0},${p.py | 0}`).join(";")}`;
      if (this._mask?.key === key) return this._mask;
      const w = img.naturalWidth, h = img.naturalHeight, sm = this._smooth;
      let data = sm?.flat && sm.src === img.dataset.orig && sm.w === w && sm.h === h ? sm.flat : null;
      if (!data) try {
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        data = ctx.getImageData(0, 0, w, h).data;
      } catch (_) {
        this._mask = { key, w, h, ids: null };
        return this._mask;
      }
      const ids = new Uint8Array(w * h);
      for (const p of points) {
        const sx = Math.round(p.px), sy = Math.round(p.py);
        if (sx < 0 || sy < 0 || sx >= w || sy >= h || p.id > 255) continue;
        const s0 = (sy * w + sx) * 4;
        if (data[s0 + 3] < 200 || ids[sy * w + sx]) continue;
        const [r, g, b] = [data[s0], data[s0 + 1], data[s0 + 2]];
        if (Math.max(r, g, b) - Math.min(r, g, b) < 25) continue; // wall or floor grey, not a room colour
        const stack = [sy * w + sx];
        ids[sy * w + sx] = p.id;
        while (stack.length) {
          const i = stack.pop();
          const x = i % w, y = (i / w) | 0;
          for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
            if (j < 0 || ids[j]) continue;
            const k = j * 4;
            if (data[k + 3] < 200 || Math.abs(data[k] - r) + Math.abs(data[k + 1] - g) + Math.abs(data[k + 2] - b) > 30) continue;
            ids[j] = p.id;
            stack.push(j);
          }
        }
      }
      const hidden = new Set(points.filter((p) => p.hidden).map((p) => p.id));
      this._mask = { key, w, h, ids, hidden };
      return this._mask;
    }

    // Smoothed copy of the map image as a data URL, cached per image address. Blur radius: about one map cell, from the
    // calibration (px per mm) and the robot's 50 mm cells.
    _smoothed(img, f) {
      const src = img.getAttribute("src");
      if (this._smooth?.src === src) return this._smooth.url;
      let url = null;
      try {
        const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const [x0, y0] = f(0, 0), [x1, y1] = f(1000, 0);
        const cell = Math.hypot(x1 - x0, y1 - y0) / 20;
        const r = Math.max(1, Math.min(12, Math.round(cell * 0.5)));
        const flat = smoothMap(ctx.getImageData(0, 0, w, h).data, w, h, r);
        if (flat) {
          ctx.putImageData(new ImageData(toneMap(flat), w, h), 0, 0);
          url = c.toDataURL();
          this._smooth = { src, url, flat, w, h }; // flat: the rounded map in its own colours, for finding rooms
          return url;
        }
      } catch (_) { /* a cross-origin image can't be read: show it as it is */ }
      this._smooth = { src, url };
      return url;
    }

    _decorateMap(vac) {
      const img = this.shadowRoot.getElementById("mapimg");
      if (!img) return;
      if (!img.complete || !img.naturalWidth) {
        img.addEventListener("load", () => this._decorateMap(vac), { once: true });
        return;
      }
      const f = this._affine();
      if (!f) return;
      if (!img.dataset.orig) { // first look at this image: show the smoothed one, then come back here when it loads
        const url = this._smoothed(img, f);
        img.dataset.orig = img.getAttribute("src");
        if (url) {
          img.addEventListener("load", () => this._decorateMap(vac), { once: true });
          img.src = url;
          return;
        }
      }
      const points = this._roomPoints(f);
      const mask = this._roomMask(img, points);
      // The rooms of the job until it is done, not the one the robot happens to cross; without a job the picked ones.
      const lit = this._jobRooms(vac) || new Set(this._rooms);
      // Fade every room that is not picked: a layer in the card colour, masked to those rooms (follows the theme).
      const fade = this.shadowRoot.querySelector(".hl");
      if (fade && mask.ids && lit.size) {
        const c = document.createElement("canvas");
        c.width = mask.w; c.height = mask.h;
        const ctx = c.getContext("2d");
        const out = ctx.createImageData(mask.w, mask.h);
        for (let i = 0; i < mask.ids.length; i++) {
          if (mask.ids[i] && !lit.has(mask.ids[i]) && !mask.hidden.has(mask.ids[i])) out.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        const url = `url(${c.toDataURL()})`;
        fade.style.maskImage = fade.style.webkitMaskImage = url;
        fade.style.display = "block";
        // the picked rooms: a tint in the theme's accent colour
        const pick = this.shadowRoot.querySelector(".pick");
        if (pick) {
          for (let i = 0; i < mask.ids.length; i++) out.data[i * 4 + 3] = lit.has(mask.ids[i]) ? 255 : 0;
          ctx.putImageData(out, 0, 0);
          const purl = `url(${c.toDataURL()})`;
          pick.style.maskImage = pick.style.webkitMaskImage = purl;
          pick.style.display = "block";
        }
      }
      this._drawTrack(f, mask.w, mask.h, vac);
      const labels = this.shadowRoot.querySelector(".labels");
      if (labels) {
        labels.innerHTML = points.filter((p) => !p.hidden && p.px >= 0 && p.py >= 0 && p.px <= mask.w && p.py <= mask.h).map((p) =>
          `<span class="rlabel ${lit.has(p.id) ? "on" : ""}" style="left:${(p.px / mask.w) * 100}%;top:${(p.py / mask.h) * 100}%">${esc(p.name)}</span>`).join("") + this._robotDot(f, mask.w, mask.h);
      }
    }

    // A job is open. The add-on lists rooms only while one is, also when the robot charges or washes in between.
    _inJob(vac) {
      return ["cleaning", "paused", "returning"].includes(vac.state) || this._taskOpen();
    }
    _taskOpen() {
      const attrs = this._st(this._id("camera", "map"))?.attributes || {};
      return Array.isArray(attrs.completed_segments) || Array.isArray(attrs.pending_segments);
    }

    // Room ids the open job cleans, done ones included; null without a job. The rooms sent from this card count first;
    // else the robot's lists, the last ones it gave.
    _jobRooms(vac) {
      if (!this._inJob(vac)) {
        this._sent = this._listed = null;
        return null;
      }
      const attrs = this._st(this._id("camera", "map"))?.attributes || {};
      const ids = [...(attrs.completed_segments || []), ...(attrs.pending_segments || [])];
      if (ids.length) this._listed = ids;
      return new Set(this._sent || this._listed || []);
    }

    // The robot's track (camera attribute `path`: lines of robot mm).
    _drawTrack(f, w, h, vac) {
      const svg = this.shadowRoot.querySelector("svg.trail");
      if (!svg) return;
      const attrs = this._st(this._id("camera", "map"))?.attributes || {};
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("preserveAspectRatio", "none");
      // The track shows until the job is done; the history card has those of past cleans.
      svg.innerHTML = this._inJob(vac) ? trackLines(attrs.path, f) : "";
    }

    // The robot, above the room names so none covers it. Without a position (a job has just started and the robot has
    // not sent one yet) it stays where it was last on this map, else on its dock.
    _robotDot(f, w, h) {
      const attrs = this._st(this._id("camera", "map"))?.attributes || {};
      if (attrs.vacuum_position) this._lastPos = { map: attrs.map_id, pos: attrs.vacuum_position };
      const pos = this._lastPos?.map === attrs.map_id ? this._lastPos.pos : attrs.charger_position;
      if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return "";
      const [x, y] = f(pos.x, pos.y);
      return `<span class="bot" style="left:${(x / w) * 100}%;top:${(y / h) * 100}%"></span>`;
    }

    _roomAt(e, el) {
      const img = el.querySelector("img");
      const m = this._mask;
      if (!img || !m?.ids) return null;
      const r = img.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * m.w);
      const y = Math.floor(((e.clientY - r.top) / r.height) * m.h);
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null;
      const id = m.ids[y * m.w + x];
      return id && !m.hidden.has(id) ? id : null;
    }

    _start() {
      const known = new Set(this._mapRooms().map(([id]) => id));
      const segments = this._rooms.filter((id) => known.has(id));
      if (!segments.length) {
        this._job("start", "Starting…", ["cleaning"], "start");
        return;
      }
      const params = { segments };
      if (this._repeats > 1) params.repeats = this._repeats;
      // The rooms stay picked until the clean runs, so they are still there for another try.
      this._job("start", "Starting…", ["cleaning"], "send_command", { command: "clean_segment", params }, () => {
        this._sent = segments;
        this._rooms = [];
        this._repeats = 1;
      });
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      const entity_id = this._config.entity;
      switch (el.dataset.action) {
        case "start": this._start(); break;
        case "resume": this._job("pause", "Resuming…", ["cleaning"], "start"); break;
        case "room": {
          const id = Number(el.dataset.room);
          this._rooms = this._rooms.includes(id) ? this._rooms.filter((r) => r !== id) : [...this._rooms, id];
          this._render();
          break;
        }
        case "map": {
          const id = this._roomAt(e, el);
          const vac = this._st(this._config.entity);
          if (id == null || this._wait.get("job") || ["cleaning", "paused", "returning", "unavailable"].includes(vac?.state)) break;
          this._rooms = this._rooms.includes(id) ? this._rooms.filter((r) => r !== id) : [...this._rooms, id];
          this._render();
          break;
        }
        case "rooms-clear": this._rooms = []; this._render(); break;
        case "repeats": this._repeats = Math.min(3, Math.max(1, this._repeats + Number(el.dataset.step))); this._render(); break;
        case "pause": this._job("pause", "Pausing…", ["paused", "idle", "docked"], "pause"); break;
        case "open": this._modal = el.dataset.modal; this._render(); break;
        case "close": this._modal = null; this._render(); break;
        case "stop-here": this._modal = null; this._job("stop", "Stopping…", ["idle", "docked"], "stop"); break;
        case "stop-dock": this._modal = null; this._job("stop", "Sending home…", ["returning", "docked"], "return_to_base"); break;
        case "genius": {
          const want = el.dataset.option;
          const cur = this._option(this._st(this._config.entity), "cleangenius");
          if (want === "off" ? cur !== "off" : cur === "off" || !cur) {
            this._select("cleangenius", want);
          }
          break;
        }
        case "part": {
          const vac = this._st(this._config.entity);
          const m = this._option(vac, "cleaning_mode");
          let v = m !== "mopping", mo = m !== "sweeping";
          if (el.dataset.part === "vacuum") v = !v; else mo = !mo;
          if (!v && !mo) break; // one of the two must stay on
          const after = m === "mopping_after_sweeping";
          const option = v && mo ? (after ? "mopping_after_sweeping" : "sweeping_and_mopping") : v ? "sweeping" : "mopping";
          if (option !== m) this._select("cleaning_mode", option);
          break;
        }
        case "select":
          this._select(el.dataset.key, el.dataset.option);
          break;
        case "more-info":
          this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: entity_id } }));
          break;
        default: break;
      }
    }

    // --- rendering --------------------------------------------------------------------------------------------------
    _render() {
      if (!this.shadowRoot || !this._config) return;
      const hass = this._hass;
      if (!hass) {
        paint(this.shadowRoot, `<style>${STYLE}</style><ha-card><div class="pad">Loading…</div></ha-card>`);
        return;
      }
      const vac = this._st(this._config.entity);
      if (!vac) {
        paint(this.shadowRoot, `<style>${STYLE}</style><ha-card><div class="pad warn">Entity not found: ${esc(this._config.entity)}</div></ha-card>`);
        return;
      }
      paint(this.shadowRoot, `<style>${STYLE}</style><ha-card>
        ${this._header(vac)}
        ${this._hero(vac)}
        ${this._actions(vac)}
      </ha-card>
      ${this._modalHtml(vac)}`);
      this._decorateMap(vac);
    }

    _header(vac) {
      const job = this._wait.get("job");
      const battery = this._st(this._id("sensor", "battery_level"));
      const detail = this._st(this._id("sensor", "state"));
      const err = this._st(this._id("sensor", "error"));
      const status = vac.state === "unavailable" ? "Offline" : pretty(vac.state);
      const detailText = usable(detail) && pretty(detail.state).toLowerCase() !== status.toLowerCase()
        ? pretty(detail.state) : "";
      const errText = usable(err) && err.state !== "no_error"
        ? (err.attributes.description || pretty(err.state)) : "";
      const pct = usable(battery) ? Number(battery.state) : null;
      return `
        ${this._config.title ? `<div class="head"><div class="title"><span class="name">${esc(this._config.title)}</span></div></div>` : ""}
        <div class="status">
          <button class="big ${job ? "wait" : ""}" data-action="more-info">${esc(job ? job.label : status)}</button>
          <div class="sub">
            <span class="when">${job ? "Waiting for the vacuum" : esc([detailText, ago(vac.last_changed)].filter(Boolean).join(" · "))}</span>
            ${pct === null ? "" : `<span class="battery" title="Battery">${pct}% ${this._battery(pct)}</span>`}
          </div>
          ${errText ? `<div class="error">${icon("alert", 18)}<span>${esc(errText)}</span></div>` : ""}
        </div>`;
    }

    _battery(pct) {
      const h = Math.max(1, Math.round(13 * Math.min(100, Math.max(0, pct)) / 100));
      return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="8" y="4.5" width="8" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/>
        <rect x="10" y="2.5" width="4" height="2" rx=".5" fill="currentColor"/>
        <rect x="9.5" y="${19 - h}" width="5" height="${h}" rx=".5" fill="currentColor"/></svg>`;
    }

    _hero(vac) {
      const map = this._st(this._id("camera", "map"));
      const progress = this._st(this._id("sensor", "cleaning_progress"));
      const room = this._st(this._id("sensor", "current_room"));
      const busy = ["cleaning", "returning", "paused"].includes(vac.state);
      const badges = [];
      if (busy && usable(progress)) badges.push(`${esc(progress.state)}%`);
      const crossing = !this._jobRooms(vac)?.has(room?.attributes?.room_id); // on its way through another room
      if (busy && usable(room) && !crossing) badges.push(esc(room.state));
      const badge = badges.length ? `<div class="badge">${badges.join(" · ")}</div>` : "";
      if (this._config.show_map && usable(map) && map.attributes.entity_picture) {
        const src = mapSrc(map);
        const smooth = this._smooth?.src === src && this._smooth.url; // already smoothed: no flash of the square map
        return `<div class="hero map"><div class="map-wrap" data-action="map">
            <img id="mapimg" src="${esc(smooth || src)}" ${smooth ? `data-orig="${esc(src)}"` : ""} alt="Floor plan"><div class="hl"></div><div class="pick"></div><svg class="trail" aria-hidden="true"></svg><div class="labels"></div></div>${badge}</div>`;
      }
      return `<div class="hero">${ROBOT_SVG}${badge}</div>`;
    }

    _actions(vac) {
      const s = vac.state, job = this._wait.get("job");
      const busy = (button) => (job?.button === button ? "busy" : ""); // the pressed one spins, the others wait
      const face = (button, ic, label) => (busy(button) ? `${SPINNER}<span>${esc(job.label)}</span>` : `${icon(ic)}<span>${esc(label)}</span>`);
      const off = s === "unavailable";
      if (s === "returning" && !this._taskOpen()) { // the job is over: no new one until the robot is home
        return `<div class="selection hint">On its way to the dock. You can start a new clean once it is there.</div><div class="actions">
          <button class="big-btn ${busy("stop")}" data-action="stop-here" ${job ? "disabled" : ""}>${face("stop", "stop", "Stop")}</button>
        </div>`;
      }
      if (["cleaning", "paused", "returning"].includes(s)) { // returning in the middle of a job: to wash the mop, empty, …
        const paused = s === "paused";
        return `${this._progressRooms(vac)}<div class="actions">
          <button class="big-btn ${busy("pause")}" data-action="${paused ? "resume" : "pause"}" ${job ? "disabled" : ""}>${face("pause", paused ? "play" : "pause", paused ? "Resume" : "Pause")}</button>
          <button class="big-btn ${busy("stop")}" data-action="open" data-modal="stop" ${job ? "disabled" : ""}>${face("stop", "stop", "Stop")}</button>
        </div>`;
      }
      const all = this._mapRooms();
      const names = new Map(all);
      this._rooms = this._rooms.filter((id) => names.has(id));
      const n = this._rooms.length;
      const label = n ? `Clean ${n} room${n === 1 ? "" : "s"}` : "Clean everywhere";
      const summary = n
        ? `<div class="selection">${esc(this._rooms.map((id) => names.get(id)).join(", "))}${this._repeats > 1 ? ` · ${this._repeats}×` : ""}
            ${job ? "" : `<button class="clear" data-action="rooms-clear" aria-label="Clear room selection">${icon("close", 14)}</button>`}</div>`
        : all.length ? `<div class="selection hint">Tap rooms on the map to clean only those</div>` : "";
      return `${summary}<div class="actions">
        <button class="big-btn sq" data-action="open" data-modal="settings" ${off || job ? "disabled" : ""} title="Settings" aria-label="Settings">${icon("tune")}</button>
        <button class="big-btn primary ${busy("start")}" data-action="start" ${off || job ? "disabled" : ""}>${face("start", "play", label)}</button>
      </div>`;
    }

    _progressRooms(vac) {
      const map = this._st(this._id("camera", "map"))?.attributes || {};
      const done = new Set(map.completed_segments || vac.attributes.completed_segments || []);
      const names = new Map(this._mapRooms());
      const ids = [...(this._jobRooms(vac) || [])].filter((id) => names.has(id));
      if (!ids.length) return "";
      return `<div class="pills">${ids.map((id) => `<span class="pill ${done.has(id) ? "done" : ""}">
        ${done.has(id) ? icon("check", 14) : ""}${esc(names.get(id))}</span>`).join("")}</div>`;
    }

    _modalHtml(vac) {
      if (this._modal === "stop" && ["cleaning", "paused", "returning"].includes(vac.state)) {
        return `<div class="overlay" data-action="close"></div>
          <div class="sheet small" role="dialog" aria-label="Stop cleaning">
            <div class="sheet-title">Stop cleaning?</div>
            <p class="sheet-text">The robot can stay where it is or drive back to its dock.</p>
            <div class="sheet-buttons">
              <button class="big-btn" data-action="stop-here">${icon("stop")}<span>Stop here</span></button>
              <button class="big-btn primary" data-action="stop-dock">${icon("dock")}<span>Return to dock</span></button>
            </div>
            <button class="link" data-action="close">Cancel</button>
          </div>`;
      }
      if (this._modal === "settings" && vac.state !== "unavailable") {
        return `<div class="overlay" data-action="close"></div>
          <div class="sheet" role="dialog" aria-label="Cleaning settings">
            <div class="sheet-head"><div class="sheet-title">Cleaning settings</div>
              <button class="icon-btn" data-action="close" aria-label="Close">${icon("close")}</button></div>
            ${this._settings(vac)}
          </div>`;
      }
      this._modal = null;
      return "";
    }

    // Options the add-on publishes for a select, in our label order; unknown ones get a prettified label.
    _opts(st, key) {
      const known = SELECTS[key].options;
      const list = Array.isArray(st?.attributes?.options) ? st.attributes.options : Object.keys(known);
      const order = Object.keys(known);
      return [...list].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
        .map((o) => [o, known[o] || pretty(o)]);
    }

    // Current option of a select; while it is unavailable the vacuum attribute still carries it ("Deep cleaning").
    _option(vac, key) {
      const asked = this._wait.get(`select.${key}`);
      if (asked) return asked.value;
      const st = this._st(this._id("select", key));
      if (usable(st)) return st.state;
      const attr = vac.attributes[key];
      return typeof attr === "string" ? attr.toLowerCase().replace(/ /g, "_") : null;
    }

    _settings(vac) {
      if (vac.state === "unavailable") return "";
      const genius = this._option(vac, "cleangenius");
      const geniusOn = !!genius && genius !== "off";
      const wait = (key) => (this._wait.get(`select.${key}`) ? "wait" : "");
      const geniusSt = this._st(this._id("select", "cleangenius"));
      const geniusLive = usable(geniusSt);
      const mode = this._option(vac, "cleaning_mode");
      const running = ["cleaning", "paused", "returning"].includes(vac.state);
      const tabs = `<div class="seg tabs ${geniusLive ? "" : "ro"} ${wait("cleangenius")}">
          <button class="chip ${geniusOn ? "on" : ""}" data-action="genius" data-option="routine_cleaning" ${geniusLive ? "" : "disabled"}>CleanGenius</button>
          <button class="chip ${geniusOn ? "" : "on"}" data-action="genius" data-option="off" ${geniusLive ? "" : "disabled"}>Custom</button>
        </div>
        ${!geniusLive && running ? `<div class="note">Settings can't be changed while cleaning.</div>` : ""}`;

      const rowState = (key) => {
        const st = this._st(this._id("select", key));
        return { st, live: usable(st), cur: this._option(vac, key) };
      };
      const why = () => running ? "Not while cleaning" : "Set per room in the app (custom room cleaning)";
      const iconRow = (key) => {
        const { st, live, cur } = rowState(key);
        if (!st) return "";
        const items = this._opts(st, key).map(([opt, label]) =>
          `<button class="opt ${opt === cur ? "on" : ""}" data-action="select" data-key="${key}" data-option="${opt}" ${live ? "" : "disabled"}>
             <span class="opt-ic">${optIcon(key, opt)}</span><span class="opt-label">${esc(label)}</span></button>`).join("");
        return `<div class="row"><div class="label">${esc(SELECTS[key].label)}${live ? "" : `<span class="why">${esc(why())}</span>`}</div>
          <div class="opts ${live ? "" : "ro"} ${wait(key)}">${items}</div></div>`;
      };
      const slider = (key) => {
        const { st, live, cur } = rowState(key);
        if (!st) return "";
        const opts = this._opts(st, key);
        const idx = Math.max(0, opts.findIndex(([o]) => o === cur));
        const pct = (idx / (opts.length - 1)) * 100;
        return `<div class="row"><div class="label">${esc(SELECTS[key].label)}${live ? "" : `<span class="why">${esc(why())}</span>`}</div>
          <div class="slider ${live ? "" : "ro"} ${wait(key)}">
            <div class="track"><div class="fill" style="width:${pct}%"></div><div class="knob" style="left:${pct}%"></div></div>
            <div class="stops">${opts.map(([o, label]) =>
              `<button class="stop ${o === cur ? "on" : ""}" data-action="select" data-key="${key}" data-option="${o}" ${live ? "" : "disabled"}>${esc(label)}</button>`).join("")}</div>
          </div></div>`;
      };

      const modeSt = this._st(this._id("select", "cleaning_mode"));
      const modeLive = usable(modeSt);
      const v = mode !== "mopping", mo = mode !== "sweeping";
      const part = (name, label, on) => `<button class="opt ${on ? "on" : ""}" data-action="part" data-part="${name}" ${modeLive ? "" : "disabled"}>
          <span class="opt-ic">${optIcon("part", name)}</span><span class="opt-label">${label}</span></button>`;
      const modeBlock = (readOnly) => `<div class="row">
          <div class="label">Clean with${readOnly ? `<span class="why">${geniusOn ? "Change in Custom" : esc(why())}</span>` : ""}</div>
          <div class="opts ${readOnly ? "ro" : ""} ${wait("cleaning_mode")}">${part("vacuum", "Vacuum", v)}${part("mop", "Mop", mo)}</div>
          ${v && mo ? `<div class="toggle-row sub-toggle"><span>Mop after vacuuming</span>
            <button class="switch ${mode === "mopping_after_sweeping" ? "on" : ""}" data-action="select" data-key="cleaning_mode"
              data-option="${mode === "mopping_after_sweeping" ? "sweeping_and_mopping" : "mopping_after_sweeping"}" ${readOnly ? "disabled" : ""} aria-label="Mop after vacuuming"><span></span></button></div>` : ""}
        </div>`;

      const passes = `<div class="panel toggle-row">
          <div><div class="panel-title">Passes</div><div class="note">How often each picked room is cleaned</div></div>
          <div class="stepper">
            <button class="icon-btn" data-action="repeats" data-step="-1" ${this._repeats <= 1 ? "disabled" : ""} aria-label="Fewer">−</button>
            <span>${this._repeats}×</span>
            <button class="icon-btn" data-action="repeats" data-step="1" ${this._repeats >= 3 ? "disabled" : ""} aria-label="More">+</button>
          </div>
        </div>`;

      if (geniusOn) {
        const deep = genius === "deep_cleaning";
        return `<div class="settings">${tabs}
          <div class="panel">${modeBlock(!modeLive)}</div>
          <div class="panel toggle-row">
            <div><div class="panel-title">Deep cleaning</div><div class="note warn-text">Uses noticeably more water and time.</div></div>
            <button class="switch ${deep ? "on" : ""}" data-action="select" data-key="cleangenius" data-option="${deep ? "routine_cleaning" : "deep_cleaning"}" ${geniusLive ? "" : "disabled"} aria-label="Deep cleaning"><span></span></button>
          </div>
          ${passes}
        </div>`;
      }
      const vacuums = mode !== "mopping";
      const mops = mode !== "sweeping";
      return `<div class="settings">${tabs}
        <div class="panel">
          ${modeBlock(!modeLive)}
          ${vacuums ? iconRow("suction_level") : ""}
          ${mops ? iconRow("mop_temperature") : ""}
          ${mops ? slider("mop_pad_humidity") : ""}
          ${iconRow("cleaning_route")}
        </div>
        ${passes}
      </div>`;
    }
  }

  const STYLE = `
    :host {
      --mvc-fg: var(--primary-text-color, #1c1c1c);
      --mvc-muted: var(--secondary-text-color, #6b6b6b);
      --mvc-btn-bg: var(--secondary-background-color, #f1f1f1);
      --mvc-accent: var(--primary-color, #03a9f4);
      --mvc-error: var(--error-color, #db4437);
      display: block;
    }
    ha-card { padding: 20px 20px 24px; color: var(--mvc-fg); overflow: hidden; }
    .pad { padding: 8px 0; }
    .warn { color: var(--mvc-error); }
    button { font: inherit; color: inherit; }
    .head { display: flex; align-items: center; }
    .name { font-size: 20px; font-weight: 500; }
    .status { text-align: center; margin-top: 18px; position: relative; }
    .status:first-child { margin-top: 0; }
    button.big { all: unset; cursor: pointer; border-radius: 8px; }
    button.big:focus-visible { outline: 2px solid var(--mvc-accent); }
    .big, button.big { font-size: 44px; line-height: 1.1; font-weight: 400; letter-spacing: -.5px; }
    .sub { display: flex; justify-content: center; align-items: center; margin-top: 8px; min-height: 24px; position: relative; }
    .when { font-weight: 500; font-size: 16px; }
    .battery { position: absolute; right: 0; display: inline-flex; align-items: center; gap: 2px; color: var(--mvc-muted); font-size: 15px; }
    .battery svg { color: var(--mvc-fg); }
    .error { display: inline-flex; gap: 6px; align-items: center; margin-top: 10px; padding: 6px 12px; border-radius: 999px;
             color: var(--mvc-error); background: color-mix(in srgb, var(--mvc-error) 12%, transparent); font-size: 14px; }
    .hero { position: relative; display: flex; justify-content: center; margin: 22px auto 8px; }
    .robot { width: min(240px, 62%); height: auto; }
    .robot-halo { fill: var(--mvc-btn-bg); }
    .robot-body { fill: var(--card-background-color, #fff); stroke: var(--mvc-muted); stroke-opacity: .55; stroke-width: 2; }
    .robot-top { fill: none; stroke: var(--mvc-muted); stroke-opacity: .25; stroke-width: 1.5; }
    .robot-bumper { fill: none; stroke: var(--mvc-muted); stroke-opacity: .6; stroke-width: 4; stroke-linecap: round; }
    .robot-tick { stroke: var(--mvc-muted); stroke-opacity: .35; stroke-width: 1.5; stroke-linecap: round; }
    .robot-lidar { fill: none; stroke: var(--mvc-muted); stroke-opacity: .6; stroke-width: 2; }
    .robot-lidar-in { fill: none; stroke: var(--mvc-muted); stroke-opacity: .25; stroke-width: 1.5; }
    .robot-dot { fill: var(--mvc-muted); fill-opacity: .35; }
    .robot-dock { fill: var(--card-background-color, #fff); stroke: var(--mvc-muted); stroke-opacity: .6; stroke-width: 2; }
    .map-wrap { position: relative; display: inline-block; max-width: 100%; cursor: pointer; line-height: 0; }
    .hero.map img { display: block; max-width: 100%; max-height: 340px; border-radius: 16px; }
    .pick { display: none; position: absolute; inset: 0; opacity: .28; pointer-events: none; background: var(--primary-color, #03a9f4);
            mask-size: 100% 100%; -webkit-mask-size: 100% 100%; }
    .hl { display: none; position: absolute; inset: 0; opacity: .6; pointer-events: none; background: var(--card-background-color, #fff);
          mask-size: 100% 100%; -webkit-mask-size: 100% 100%; }
    .labels { position: absolute; inset: 0; pointer-events: none; line-height: normal; }
    .rlabel { position: absolute; transform: translate(-50%, -50%); padding: 2px 8px; border-radius: 999px; font-size: 12px; white-space: nowrap;
              background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent); color: var(--mvc-fg); }
    .rlabel.on { background: var(--mvc-accent); color: var(--text-primary-color, #fff); font-weight: 500; }
    svg.trail { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
    svg.trail polyline { fill: none; stroke: var(--mvc-fg); stroke-opacity: .45; stroke-width: 1.4; stroke-linejoin: round;
                         stroke-linecap: round; vector-effect: non-scaling-stroke; }
    .labels .bot { position: absolute; box-sizing: border-box; width: 14px; height: 14px; border-radius: 50%; transform: translate(-50%, -50%);
                   background: var(--primary-color, #03a9f4); border: 2.5px solid var(--card-background-color, #fff); box-shadow: 0 1px 3px rgba(0,0,0,.35); }
    .hero.map { flex-direction: column; align-items: center; }
    .badge { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); padding: 4px 12px; border-radius: 999px;
             background: var(--card-background-color, #fff); box-shadow: 0 1px 4px rgba(0,0,0,.15); font-size: 14px; font-weight: 500; white-space: nowrap; }
    .actions, .sheet-buttons { display: flex; gap: 12px; margin-top: 20px; }
    .big-btn { flex: 1; height: 56px; border: none; border-radius: 16px; background: var(--mvc-btn-bg); cursor: pointer;
           display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 500; transition: filter .15s; }
    .big-btn.primary { background: var(--mvc-accent); color: var(--text-primary-color, #fff); }
    .big-btn:hover:not([disabled]) { filter: brightness(.95); }
    .big-btn[disabled] { cursor: default; opacity: .45; }
    .big-btn.busy[disabled] { opacity: 1; }
    .spinner { box-sizing: border-box; width: 22px; height: 22px; margin: 1px; flex: none; border-radius: 50%; border: 2.5px solid currentColor;
               border-right-color: transparent; animation: mvc-spin .8s linear infinite; }
    @keyframes mvc-spin { to { transform: rotate(360deg); } }
    @keyframes mvc-pulse { 50% { opacity: .45; } }
    button.big.wait, .opts.wait .opt.on .opt-ic, .slider.wait .knob, .tabs.wait .chip.on { animation: mvc-pulse 1.2s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 2.4s; } .wait, .wait * { animation: none !important; } }
    .big-btn.sq { flex: 0 0 56px; position: relative; }
    .selection { display: flex; justify-content: center; align-items: center; gap: 6px; margin-top: 14px; color: var(--mvc-muted); font-size: 14px; }
    .selection.hint { font-size: 13px; opacity: .8; }
    .clear { border: none; background: var(--mvc-btn-bg); width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: var(--mvc-muted); }
    .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 16px; }
    .pill { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; background: var(--mvc-btn-bg); font-size: 13px; color: var(--mvc-muted); }
    .pill.done { color: var(--mvc-fg); }
    .stepper { display: flex; align-items: center; gap: 12px; font-size: 17px; font-weight: 500; }
    .stepper .icon-btn { font-size: 20px; background: var(--card-background-color, #fff); }
    .icon-btn[disabled] { opacity: .4; cursor: default; }
    .big-btn span { white-space: nowrap; }
    .overlay { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 10; }
    .sheet { position: fixed; z-index: 11; left: 50%; bottom: 0; transform: translateX(-50%); width: min(520px, 100%); box-sizing: border-box;
             max-height: 85vh; overflow: auto; padding: 20px 20px 28px; border-radius: 24px 24px 0 0;
             background: var(--card-background-color, #fff); color: var(--mvc-fg); box-shadow: 0 -4px 24px rgba(0,0,0,.2); }
    @media (min-width: 600px) { .sheet { bottom: auto; top: 50%; transform: translate(-50%, -50%); border-radius: 24px; } }
    .sheet-head { display: flex; justify-content: space-between; align-items: center; }
    .sheet-title { font-size: 20px; font-weight: 500; }
    .sheet-text { color: var(--mvc-muted); margin: 8px 0 0; }
    .sheet .settings { margin-top: 16px; }
    .icon-btn { border: none; background: var(--mvc-btn-bg); width: 36px; height: 36px; border-radius: 50%; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .link { display: block; margin: 14px auto 0; border: none; background: none; color: var(--mvc-muted); cursor: pointer; font-size: 15px; }
    .settings { margin-top: 26px; display: flex; flex-direction: column; gap: 16px; }
    .label { font-size: 14px; font-weight: 500; margin-bottom: 8px; display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
    .why { font-weight: 400; font-size: 12px; color: var(--mvc-muted); }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .tabs .chip { font-size: 16px; padding: 12px 6px; }
    .panel { background: var(--mvc-panel, color-mix(in srgb, var(--mvc-btn-bg) 55%, transparent)); border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 18px; }
    .panel-title { font-size: 17px; font-weight: 500; }
    .panel-text { margin: 0; color: var(--mvc-muted); font-size: 14px; }
    .note { font-size: 13px; color: var(--mvc-muted); }
    .warn-text { color: var(--mvc-error); }
    .toggle-row { flex-direction: row; align-items: center; justify-content: space-between; }
    .opts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 4px; }
    .opt { all: unset; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; text-align: center; }
    .opt.static { cursor: default; }
    .opt-ic { width: 60px; height: 60px; border-radius: 50%; background: var(--card-background-color, #fff); display: flex; align-items: center; justify-content: center;
              box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--mvc-muted) 18%, transparent); transition: background .15s; }
    .opt-label { font-size: 13px; line-height: 1.25; }
    .opt.on .opt-ic { background: color-mix(in srgb, var(--mvc-accent) 22%, var(--card-background-color, #fff)); box-shadow: none; color: var(--mvc-accent); }
    .opt.on .opt-label { color: var(--mvc-accent); font-weight: 500; }
    .opts.ro .opt { cursor: default; opacity: .5; }
    .opts.ro .opt.on { opacity: .8; }
    .slider { padding: 6px 4px 0; }
    .track { position: relative; height: 4px; border-radius: 2px; background: color-mix(in srgb, var(--mvc-muted) 25%, transparent); margin: 8px 16.6%; }
    .fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; background: var(--mvc-accent); }
    .knob { position: absolute; top: 50%; width: 22px; height: 22px; border-radius: 50%; background: var(--mvc-accent); transform: translate(-50%, -50%); box-shadow: 0 1px 4px rgba(0,0,0,.25); }
    .stops { display: flex; margin-top: 10px; }
    .stop { flex: 1; border: none; background: none; cursor: pointer; font-size: 14px; color: var(--mvc-muted); padding: 4px 0; }
    .stop.on { color: var(--mvc-accent); font-weight: 500; }
    .slider.ro { opacity: .55; } .slider.ro .stop { cursor: default; }
    .sub-toggle { display: flex; margin-top: 12px; font-size: 14px; }
    .switch { width: 52px; height: 30px; border-radius: 15px; border: none; background: color-mix(in srgb, var(--mvc-muted) 35%, transparent); position: relative; cursor: pointer; flex: none; }
    .switch span { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: left .15s; box-shadow: 0 1px 3px rgba(0,0,0,.25); }
    .switch.on { background: var(--mvc-accent); } .switch.on span { left: 25px; }
    .chip { border: none; border-radius: 999px; padding: 8px 16px; background: var(--mvc-btn-bg); cursor: pointer; font-size: 14px; }
    .chip.on { background: var(--mvc-accent); color: var(--text-primary-color, #fff); }
    .seg { display: flex; background: var(--mvc-btn-bg); border-radius: 14px; padding: 4px; gap: 4px; }
    .seg .chip { flex: 1; border-radius: 10px; padding: 10px 6px; background: transparent; }
    .seg .chip.on { background: var(--card-background-color, #fff); color: var(--mvc-fg); box-shadow: 0 1px 3px rgba(0,0,0,.15); font-weight: 500; }
    .ro .chip { cursor: default; }
    .ro .chip:not(.on) { opacity: .45; }
    .ro .chip.on { opacity: .7; }
    @media (max-width: 420px) {
      ha-card { padding: 16px 14px 20px; }
      .big { font-size: 38px; }
      .sub { flex-wrap: wrap; gap: 4px 10px; }
      .battery { position: static; }
    }
  `;


  // ------------------------------------------------------------------------------------------------- station card
  // Supplies: [sensor suffix, label, icon, {state: [text, ok]}]; a state not listed shows as it is, needing a look.
  const SUPPLIES = [
    ["clean_water_tank_status", "Clean water", "water",
      { installed: ["OK", true], low_water: ["Low", false], not_installed: ["Not inserted", false] }],
    ["dirty_water_tank_status", "Dirty water", "dirty",
      { installed: ["OK", true], not_installed_or_full: ["Full or missing", false] }],
    ["dust_bag_status", "Dust bag", "bag",
      { installed: ["OK", true], check: ["Check", false], not_installed: ["Not inserted", false] }],
    ["detergent_status", "Detergent", "detergent",
      { installed: ["OK", true], low_detergent: ["Low", false], disabled: ["Off", true] }],
  ];
  // Station buttons: [button suffix, label, icon].
  const STATION_BUTTONS = [["self_clean", "Self clean", "wash"], ["manual_drying", "Dry mop", "dry"],
    ["start_auto_empty", "Empty bin", "empty"]];
  const LOW_WATER = { no_water_left: "The clean water tank is empty", no_water_left_after_clean: "Refill the clean water tank",
    no_water_for_clean: "Not enough water to clean", low_water: "Clean water is low", tank_not_installed: "Clean water tank not inserted" };

  // The station drawing shows its state: water in the two tanks, the robot in its bay when docked, and what the
  // station is doing (waves while drying, bubbles while washing, dust going up while emptying).
  // tanks: {clean: "ok" | "low" | "missing", dirty: "ok" | "full"}; act: "drying" | "washing" | "emptying" | "".
  function stationSvg({ clean, dirty, docked, act }) {
    const tank = (x, level, cls) => { // a tank 42 wide, 56 high; level 0..1 of water
      const h = Math.round(48 * level);
      return `<rect class="st-tank ${level === null ? "missing" : ""}" x="${x}" y="18" width="42" height="56" rx="8"/>` +
        (h ? `<rect class="${cls}" x="${x + 4}" y="${70 - h}" width="34" height="${h}" rx="5"/>` : "");
    };
    const cleanLevel = clean === "missing" ? null : clean === "low" ? 0.18 : 0.8;
    const dirtyLevel = dirty === "full" ? 0.92 : 0.28;
    const fx = act === "drying"
      ? [0, 1, 2].map((i) => `<path class="st-fx dry" style="animation-delay:${i * 0.5}s"
          d="M${80 + i * 20} 128c-4-5 4-8 0-13s4-8 0-13"/>`).join("")
      : act === "washing"
        ? [0, 1, 2, 3].map((i) => `<circle class="st-fx bubble" style="animation-delay:${i * 0.35}s"
            cx="${74 + i * 17}" cy="140" r="${2.5 + (i % 2)}"/>`).join("")
        : act === "emptying"
          ? [0, 1, 2].map((i) => `<circle class="st-fx dust" style="animation-delay:${i * 0.4}s" cx="100" cy="120" r="2.5"/>`).join("")
          : "";
    return `
    <svg class="station" viewBox="0 0 200 170" aria-hidden="true">
      <ellipse class="robot-halo" cx="100" cy="158" rx="88" ry="10"/>
      <rect class="st-body" x="46" y="8" width="108" height="150" rx="16"/>
      ${tank(56, cleanLevel, "st-water")}
      ${tank(102, dirtyLevel, dirty === "full" ? "st-dirty full" : "st-dirty")}
      <rect class="st-slot" x="56" y="96" width="88" height="54" rx="10"/>
      ${docked ? `<ellipse class="st-bot" cx="100" cy="138" rx="36" ry="9"/>` : ""}
      ${fx}
    </svg>`;
  }

  class MovaStationCard extends HTMLElement {
    _wait = new Waiting(() => this._render());

    static getStubConfig(hass) { return MovaVacuumCard.getStubConfig(hass); }

    setConfig(config) {
      if (!config || typeof config.entity !== "string" || !config.entity.startsWith("vacuum.")) {
        throw new Error("Set 'entity' to your MOVA vacuum, e.g. vacuum.mova_v50_ultra");
      }
      this._config = { ...config };
      this._prefix = config.prefix || config.entity.slice("vacuum.".length);
      this._sig = null;
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      }
      this._render();
    }

    getCardSize() { return 5; }

    set hass(hass) {
      this._hass = hass;
      const sig = this._signature(), ended = this._wait.settle();
      if (sig !== this._sig || ended) {
        this._sig = sig;
        this._render();
      }
    }

    _id(domain, suffix) { return `${domain}.${this._prefix}_${suffix}`; }
    _st(id) { return this._hass?.states?.[id]; }
    _ids() {
      return [this._config.entity, ...["self_wash_base_status", "auto_empty_status", "station_drainage_status", "drying_progress",
        "drying_left", "low_water_warning", ...SUPPLIES.map((x) => x[0])].map((k) => this._id("sensor", k)),
        ...STATION_BUTTONS.map((b) => this._id("button", b[0]))];
    }
    _signature() {
      if (!this._hass || !this._config) return null;
      return JSON.stringify([Math.floor(Date.now() / 60000), ...this._ids().map((id) => {
        const s = this._st(id);
        return s ? [s.state, s.last_changed] : null;
      })]);
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      if (el.dataset.action === "press") {
        // The button spins until the station reports something else than now.
        const doing = () => JSON.stringify(["self_wash_base_status", "auto_empty_status", "station_drainage_status"]
          .map((k) => this._st(this._id("sensor", k))?.state));
        const before = doing();
        this._wait.add("press", { entity: el.dataset.entity, done: () => doing() !== before }, STATION_WAIT);
        this._hass.callService("button", "press", { entity_id: el.dataset.entity }).catch((err) => {
          if (this._wait.drop("press")) this._render();
          this.dispatchEvent(new CustomEvent("hass-notification", {
            bubbles: true, composed: true, detail: { message: `button.press failed: ${err?.message || err}` },
          }));
        });
      } else if (el.dataset.action === "more-info") {
        this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: el.dataset.entity } }));
      }
    }

    _drawing(vac) {
      const val = (k) => { const s = this._st(this._id("sensor", k)); return usable(s) ? s.state : null; };
      const clean = val("clean_water_tank_status"), dirty = val("dirty_water_tank_status");
      const wash = val("self_wash_base_status");
      return {
        clean: clean === "not_installed" ? "missing" : clean === "low_water" ? "low" : "ok",
        dirty: dirty === "not_installed_or_full" ? "full" : "ok",
        docked: vac.state === "docked" || ["washing", "drying", "paused", "clean_add_water"].includes(wash),
        act: wash === "drying" ? "drying" : wash === "washing" || wash === "clean_add_water" ? "washing"
          : val("auto_empty_status") === "active" ? "emptying" : "",
      };
    }

    // What the station is doing: [big text, detail text, progress 0..100 or null].
    _activity() {
      const val = (k) => { const s = this._st(this._id("sensor", k)); return usable(s) ? s.state : null; };
      const wash = val("self_wash_base_status"), empty = val("auto_empty_status"), drain = val("station_drainage_status");
      if (wash === "drying") {
        const pct = Number(val("drying_progress")), left = Number(val("drying_left"));
        const parts = [Number.isFinite(pct) ? `${pct}%` : "", Number.isFinite(left) ? `${left} min left` : ""].filter(Boolean);
        return ["Drying", parts.join(" · "), Number.isFinite(pct) ? pct : null];
      }
      if (wash === "washing" || wash === "clean_add_water") return ["Washing mop", wash === "clean_add_water" ? "Adding water" : "", null];
      if (wash === "paused") return ["Washing paused", "", null];
      if (wash === "returning" || wash === "returning_for_dry_mop") return ["Robot returning", "To wash or dry the mop", null];
      if (wash === "returning_to_drain") return ["Robot returning", "To drain", null];
      if (empty === "active") return ["Emptying", "Dust bin into the bag", null];
      if (drain === "draining") return ["Draining", "", null];
      const vac = this._st(this._config.entity);
      if (!vac || vac.state === "unavailable") return ["Offline", "", null];
      return ["Ready", vac.state === "docked" ? "Robot on the station" : "Robot away", null];
    }

    _render() {
      if (!this.shadowRoot || !this._config) return;
      if (!this._hass) {
        paint(this.shadowRoot, `<style>${STYLE}${STATION_STYLE}</style><ha-card><div class="pad">Loading…</div></ha-card>`);
        return;
      }
      const vac = this._st(this._config.entity);
      if (!vac) {
        paint(this.shadowRoot, `<style>${STYLE}${STATION_STYLE}</style><ha-card><div class="pad warn">Entity not found: ${esc(this._config.entity)}</div></ha-card>`);
        return;
      }
      const [big, detail, pct] = this._activity();
      const low = this._st(this._id("sensor", "low_water_warning"));
      const warn = usable(low) && LOW_WATER[low.state];
      const supplies = SUPPLIES.map(([key, label, ic, map]) => {
        const st = this._st(this._id("sensor", key));
        const known = usable(st) ? map[st.state] : null;
        const [text, ok] = known || [usable(st) ? pretty(st.state) : "Unknown", !usable(st)];
        return `<button class="supply ${ok ? "" : "bad"}" data-action="more-info" data-entity="${esc(this._id("sensor", key))}">
            <span class="sicon">${icon(ic, 22)}</span><span class="slabel">${esc(label)}</span><span class="sstate">${esc(text)}</span></button>`;
      }).join("");
      const buttons = STATION_BUTTONS.map(([key, label, ic]) => {
        const id = this._id("button", key), st = this._st(id);
        if (!st) return "";
        const press = this._wait.get("press"), spin = press?.entity === id;
        return `<button class="big-btn ${spin ? "busy" : ""}" data-action="press" data-entity="${esc(id)}" ${!press && (usable(st) || st.state === "unknown") ? "" : "disabled"}
            title="${usable(st) || st.state === "unknown" ? "" : "Not possible right now"}">${spin ? SPINNER : icon(ic)}<span>${esc(label)}</span></button>`;
      }).join("");
      const name = this._config.title ?? "Station";
      paint(this.shadowRoot, `<style>${STYLE}${STATION_STYLE}</style><ha-card>
        ${name && `<div class="head"><div class="title"><span class="name">${esc(name)}</span></div></div>`}
        <div class="status">
          <div class="big">${esc(big)}</div>
          <div class="sub"><span class="when">${esc(detail)}</span></div>
          ${warn ? `<div class="error">${icon("alert", 18)}<span>${esc(warn)}</span></div>` : ""}
        </div>
        <div class="hero">${stationSvg(this._drawing(vac))}</div>
        ${pct === null ? "" : `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`}
        <div class="supplies">${supplies}</div>
        ${buttons ? `<div class="actions">${buttons}</div>` : ""}
      </ha-card>`);
    }
  }

  const STATION_STYLE = `
    .station { width: min(170px, 46%); height: auto; }
    .st-body { fill: var(--card-background-color, #fff); stroke: var(--mvc-muted); stroke-opacity: .55; stroke-width: 2; }
    .st-tank { fill: none; stroke: var(--mvc-muted); stroke-opacity: .35; stroke-width: 1.5; }
    .st-tank.missing { stroke-dasharray: 4 4; stroke-opacity: .6; }
    .st-water { fill: var(--mvc-accent); fill-opacity: .35; }
    .st-dirty { fill: #8d7b62; fill-opacity: .35; }
    .st-dirty.full { fill: var(--mvc-error); fill-opacity: .4; }
    .st-fx { fill: none; stroke: var(--mvc-accent); stroke-width: 2; stroke-linecap: round; }
    .st-fx.dry { stroke: var(--mvc-muted); animation: st-rise 1.5s ease-in-out infinite; }
    .st-fx.bubble { fill: var(--mvc-accent); fill-opacity: .5; stroke: none; animation: st-rise 1.4s ease-in infinite; }
    .st-fx.dust { fill: var(--mvc-muted); stroke: none; animation: st-up 1.2s ease-in infinite; }
    @keyframes st-rise { 0% { opacity: 0; transform: translateY(4px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-10px); } }
    @keyframes st-up { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-70px); } }
    @media (prefers-reduced-motion: reduce) { .st-fx { animation: none; } }
    .st-slot { fill: var(--mvc-btn-bg); }
    .st-bot { fill: var(--card-background-color, #fff); stroke: var(--mvc-muted); stroke-opacity: .5; stroke-width: 2; }
    .bar { height: 6px; border-radius: 3px; margin: 4px 15% 0; background: var(--mvc-btn-bg); overflow: hidden; }
    .bar span { display: block; height: 100%; background: var(--mvc-accent); border-radius: 3px; }
    .supplies { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
    .supply { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto;
              column-gap: 10px; align-items: center; padding: 12px 14px; border-radius: 16px; background: var(--mvc-btn-bg); }
    .sicon { grid-row: span 2; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%;
             background: var(--card-background-color, #fff); color: var(--mvc-muted); line-height: 0; }
    .slabel { font-size: 13px; color: var(--mvc-muted); }
    .sstate { font-size: 15px; font-weight: 500; }
    .supply.bad .sicon { color: var(--mvc-error); }
    .supply.bad .sstate { color: var(--mvc-error); }
    .actions .big-btn { min-width: 0; padding: 0 8px; }
    .actions .big-btn span { overflow: hidden; text-overflow: ellipsis; }
    @media (max-width: 420px) { .actions .big-btn { flex-direction: column; gap: 2px; height: 64px; font-size: 13px; } }
  `;

  // ------------------------------------------------------------------------------------------------- history card
  const HISTORY_SHORT = 5; // cleans listed before "Show all"
  const HISTORY_TOTALS = [["cleaning_count", "Cleans", "robot"], ["total_cleaned_area", "Area", "area"], ["total_cleaning_time", "Time", "clock"]];

  const minutes = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}`);

  // The newest cleans and the robot's totals. Config, entity ids and redrawing work as in the station card.
  class MovaHistoryCard extends MovaStationCard {
    getCardSize() { return 6; }

    // fill: the card takes the height it is given, adds none of its own, and scrolls all its cleans.
    static get observedAttributes() { return ["fill"]; }
    attributeChangedCallback() { this._render(); }

    _ids() {
      return [this._config.entity, this._id("sensor", "cleaning_history"), this._id("camera", "map"),
        ...HISTORY_TOTALS.map((x) => this._id("sensor", x[0]))];
    }
    // The records are attributes, so last_updated counts; of the map its image, calibration and room names do.
    _signature() {
      if (!this._hass || !this._config) return null;
      return JSON.stringify([new Date().toDateString(), this._rooms(), ...this._ids().map((id) => {
        const s = this._st(id);
        return !s ? null : id.startsWith("sensor.") ? [s.state, s.last_updated]
          : [s.state === "unavailable", s.attributes.updated_at, s.attributes.map_id, s.attributes.calibration_points];
      })]);
    }

    _rooms() {
      const rooms = this._st(this._id("camera", "map"))?.attributes?.rooms || {};
      return Object.fromEntries(Object.entries(rooms).map(([id, r]) => [id, r?.name]));
    }

    // Records of sensor.<P>_cleaning_history, newest first. Its other attributes (friendly_name, …) are no records.
    _records() {
      const st = this._st(this._id("sensor", "cleaning_history"));
      if (!usable(st)) return [];
      return Object.values(st.attributes).filter((r) => r && typeof r === "object" && typeof r.timestamp === "number")
        .map((r) => ({ ...r, min: parseInt(r.cleaning_time, 10) || 0, area: parseInt(r.cleaned_area, 10) || 0 }))
        .sort((a, b) => b.timestamp - a.timestamp);
    }

    _day(ts) {
      const d = new Date(ts * 1000), now = new Date();
      const midnight = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const days = Math.round((midnight(now) - midnight(d)) / 86400000); // rounded: a day can have 23 or 25 hours
      if (days === 0) return "Today";
      if (days === 1) return "Yesterday";
      return d.toLocaleDateString(this._hass.locale?.language, { weekday: "short", day: "numeric", month: "short",
        ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
    }
    _time(ts) {
      const format = this._hass.locale?.time_format;
      return new Date(ts * 1000).toLocaleTimeString(this._hass.locale?.language, { hour: "2-digit", minute: "2-digit",
        ...(format === "24" ? { hourCycle: "h23" } : format === "12" ? { hour12: true } : {}) });
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (el?.dataset.action === "record") {
        this._open = this._open === el.dataset.ts ? null : el.dataset.ts;
        this._render();
      } else if (el?.dataset.action === "all") {
        // With all cleans listed, the content scrolls in the room it had with the short list, so the card keeps its size.
        if (!this._all) this._shortHeight = Math.max(320, this.shadowRoot.querySelector(".h-scroll").offsetHeight);
        this._all = !this._all;
        this._render();
      } else super._onClick(e);
    }

    // The map with the track of one clean. The add-on (0.3.25 and later) stores a track with each new clean.
    _trackMap(r) {
      const map = this._st(this._id("camera", "map"));
      if (!Array.isArray(r.path) || !r.path.length) return `<div class="rec-none">No track was saved for this clean</div>`;
      if (!usable(map) || !map.attributes.entity_picture) return `<div class="rec-none">The map is not available</div>`;
      if (r.map_id !== map.attributes.map_id) return `<div class="rec-none">This clean was on another map</div>`;
      const src = mapSrc(map), smooth = this._smooth?.src === src && this._smooth.url;
      return `<div class="hero map rec-map"><div class="map-wrap"><img id="recmap" src="${esc(smooth || src)}"
        ${smooth ? `data-orig="${esc(src)}"` : ""} alt="Track of this clean"><svg class="trail" aria-hidden="true"></svg>
        <div class="labels"></div></div></div>`;
    }

    _drawRecord(r) {
      const img = this.shadowRoot.getElementById("recmap"), f = this._affine();
      if (!img || !f) return;
      const again = () => { if (img.isConnected) this._drawRecord(r); };
      if (!img.complete || !img.naturalWidth) {
        img.addEventListener("load", again, { once: true });
        return;
      }
      if (!img.dataset.orig) { // smooth the map first, as the cleaning card does
        const url = this._smoothed(img, f);
        img.dataset.orig = img.getAttribute("src");
        if (url) {
          img.addEventListener("load", again, { once: true });
          img.src = url;
          return;
        }
      }
      const w = img.naturalWidth, h = img.naturalHeight, svg = this.shadowRoot.querySelector("svg.trail");
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = trackLines(r.path, f);
      this.shadowRoot.querySelector(".labels").innerHTML = this._roomPoints(f).filter((p) => !p.hidden).map((p) =>
        `<span class="rlabel" style="left:${(p.px / w) * 100}%;top:${(p.py / h) * 100}%">${esc(p.name)}</span>`).join("");
    }

    _total(key) {
      const st = this._st(this._id("sensor", key));
      if (!usable(st)) return "–";
      const n = Number(st.state), unit = st.attributes.unit_of_measurement;
      if (!Number.isFinite(n)) return "–";
      if (key === "cleaning_count") return n.toLocaleString(this._hass.locale?.language);
      const [value, u] = key === "total_cleaning_time" && unit === "min" ? [n / 60, "h"] : [n, unit || ""];
      return `${Math.round(value).toLocaleString(this._hass.locale?.language)} ${u}`.trim();
    }

    // Area per day of the last 7 days, oldest first: [{ day, letter, area, min, n }].
    _week(records) {
      const now = new Date(), out = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const of = records.filter((r) => new Date(r.timestamp * 1000).toDateString() === d.toDateString());
        out.push({ day: this._day(d.getTime() / 1000), letter: d.toLocaleDateString(this._hass.locale?.language, { weekday: "short" }).slice(0, 2),
          area: of.reduce((sum, r) => sum + r.area, 0), min: of.reduce((sum, r) => sum + r.min, 0), n: of.length });
      }
      return out;
    }
    _weekHtml(records) {
      const week = this._week(records), max = Math.max(...week.map((d) => d.area));
      if (!max) return "";
      const n = week.reduce((sum, d) => sum + d.n, 0), area = week.reduce((sum, d) => sum + d.area, 0);
      const all = `${area} m² · ${n} clean${n === 1 ? "" : "s"}`;
      const text = (d) => (d.n ? `${d.day} · ${d.area} m² · ${minutes(d.min)}` : `${d.day} · no clean`);
      return `<div class="week"><div class="week-head"><span class="slabel">Last 7 days</span>
          <span class="week-now" data-all="${esc(all)}" aria-live="polite">${esc(all)}</span></div>
        <div class="bars">${week.map((d, i) => `<button class="col ${i === 6 ? "today" : ""}" data-action="day" data-text="${esc(text(d))}" aria-label="${esc(text(d))}">
          <span class="col-plot">${d.area ? `<span class="col-bar" style="height:${Math.max(6, (d.area / max) * 100)}%"></span>` : ""}</span>
          <span class="col-day">${esc(d.letter)}</span></button>`).join("")}</div></div>`;
    }
    // The bar under the mouse, or the focused or tapped one, names its day above the chart.
    _point(e) {
      const now = this.shadowRoot.querySelector(".week-now");
      if (now) now.textContent = e.target.closest?.(".col")?.dataset.text || now.dataset.all;
    }
    setConfig(config) {
      const first = !this.shadowRoot;
      this.toggleAttribute("fill", !!config?.fill);
      super.setConfig(config);
      if (first) for (const on of ["mouseover", "focusin", "click"]) this.shadowRoot.addEventListener(on, (e) => this._point(e));
      if (first) this.addEventListener("mouseleave", (e) => this._point(e));
    }

    // Icon of a clean: what it did, when known.
    _modeIcon(r, size) {
      if (r.settings?.cleangenius || (!r.settings && r.cleanup_method === "Cleangenius")) return icon("sparkle", size);
      const mode = r.settings?.cleaning_mode;
      return OPT_ICONS[`cleaning_mode.${mode}`] ? optIcon("cleaning_mode", mode, size) : icon("robot", size);
    }

    // The settings a clean ran with (add-on 0.3.25 and later), as [label, text, icon] in the words of the cleaning card.
    _settings(r) {
      const set = r.settings && typeof r.settings === "object" ? r.settings : {};
      const rows = Object.entries(SELECTS).filter(([k]) => set[k]).map(([k, s]) => [k === "mop_temperature" ? "Temperature" : s.label, s.options[set[k]] || pretty(set[k]),
        k === "cleangenius" ? icon("sparkle", 22) : optIcon(k, set[k], 22)]);
      return set.custom_rooms ? [...rows, ["Intensity", "Set per room", icon("tune", 22)]] : rows;
    }
    // One short line for the list: "Vacuum & mop · Turbo", or "CleanGenius · Deep".
    _summary(set) {
      const text = (k) => (set[k] ? SELECTS[k].options[set[k]] || pretty(set[k]) : "");
      if (set.cleangenius) return `CleanGenius · ${text("cleangenius")}`;
      return [text("cleaning_mode"), set.custom_rooms ? "per room" : text("suction_level") || text("mop_pad_humidity")].filter(Boolean).join(" · ");
    }

    _record(r, rooms) {
      const ts = String(r.timestamp), open = this._open === ts;
      const blocked = Object.entries(r.blocked_rooms || {});
      const note = r.completed === false ? "Not finished"
        : blocked.length ? `${blocked.length} room${blocked.length === 1 ? "" : "s"} skipped` : "";
      const how = this._settings(r);
      const method = r.cleanup_method === "Cleangenius" ? "CleanGenius" : r.cleanup_method === "Other" ? "" : r.cleanup_method;
      const facts = [
        ["Result", r.completed === undefined ? "" : r.completed ? "Finished" : "Not finished", icon(r.completed ? "check" : "alert", 22), r.completed === false],
        ...(how.length ? how : [["Method", method, this._modeIcon(r, 22)]]),
        ...blocked.map(([id, why]) => [rooms[id] || `Room ${id}`, why, icon("alert", 22), true]),
      ].filter((f) => f[1]);
      const state = note ? "alert" : r.completed ? "check" : "";
      return `<li class="rec ${note ? "bad" : ""}">
        <button class="rec-row" data-action="record" data-ts="${esc(ts)}" aria-expanded="${open}">
          <span class="rec-icon">${this._modeIcon(r, 26)}${state ? `<span class="rec-state">${icon(state, 12)}</span>` : ""}</span>
          <span class="rec-main"><span class="rec-time">${esc(this._time(r.timestamp))}</span>
            ${how.length ? `<span class="rec-how">${esc(this._summary(r.settings))}</span>` : ""}
            ${note ? `<span class="rec-note">${esc(note)}</span>` : ""}</span>
          <span class="rec-num">${esc(`${r.area} m²`)}<span>${esc(minutes(r.min))}</span></span>
          <span class="rec-chev">${icon("chevron", 20)}</span>
        </button>
        ${open ? `${this._trackMap(r)}<div class="facts">${facts.map(([k, v, ic, bad]) => `<div class="fact ${bad ? "bad" : ""}">
          <span class="fact-icon">${ic}</span><span class="slabel">${esc(k)}</span><span class="fact-text">${esc(v)}</span></div>`).join("")}</div>` : ""}
      </li>`;
    }

    _render() {
      if (!this.shadowRoot || !this._config) return;
      const style = `<style>${STYLE}${STATION_STYLE}${HISTORY_STYLE}</style>`;
      const vac = this._hass && this._st(this._config.entity);
      if (!vac) {
        paint(this.shadowRoot, `${style}<ha-card>${this._hass
          ? `<div class="pad warn">Entity not found: ${esc(this._config.entity)}</div>` : `<div class="pad">Loading…</div>`}</ha-card>`);
        return;
      }
      const sensor = this._st(this._id("sensor", "cleaning_history"));
      const records = this._records(), rooms = this._rooms(), last = records[0];
      const fill = this.hasAttribute("fill"), scrolled = this.shadowRoot.querySelector(".h-scroll")?.scrollTop || 0;
      const shown = this._all || fill ? records : records.slice(0, HISTORY_SHORT);
      const days = [];
      for (const r of shown) {
        const day = this._day(r.timestamp);
        if (days[days.length - 1]?.[0] !== day) days.push([day, []]);
        days[days.length - 1][1].push(r);
      }
      const big = last ? this._day(last.timestamp) : vac.state === "unavailable" ? "Offline" : "No cleans yet";
      const sub = last ? `Last clean · ${last.area} m² in ${minutes(last.min)}`
        : sensor ? "Cleans appear here once the robot reports one" : "The add-on's cleaning history sensor is missing";
      paint(this.shadowRoot, `${style}<ha-card>
        <div class="h-scroll ${this._all && !fill ? "all" : ""}" ${this._all && !fill ? `style="height:${this._shortHeight}px"` : ""}>
        ${(this._config.title ?? "History") && `<div class="head"><div class="title"><span class="name">${esc(this._config.title ?? "History")}</span></div></div>`}
        <div class="status"><div class="big">${esc(big)}</div><div class="sub"><span class="when">${esc(sub)}</span></div></div>
        ${this._weekHtml(records)}
        <div class="totals">${HISTORY_TOTALS.map(([key, label, ic]) => `<button class="total" data-action="more-info"
          data-entity="${esc(this._id("sensor", key))}"><span class="total-icon">${icon(ic, 22)}</span><span class="slabel">Total ${esc(label.toLowerCase())}</span>
          <span class="total-num">${esc(this._total(key))}</span></button>`).join("")}</div>
        <div class="list">${days.map(([day, list]) => `<div class="day">${esc(day)}</div>
          <ul class="recs">${list.map((r) => this._record(r, rooms)).join("")}</ul>`).join("")}</div>
        </div>
        ${records.length > HISTORY_SHORT && !fill ? `<button class="link more" data-action="all">${
          this._all ? "Show fewer" : `Show all ${records.length}`}</button>` : ""}
      </ha-card>`);
      this.shadowRoot.querySelector(".h-scroll").scrollTop = scrolled; // a redraw keeps the place
      const open = shown.find((r) => String(r.timestamp) === this._open);
      if (open) this._drawRecord(open);
    }
  }
  // Map drawing shared with the cleaning card; these read only the camera's attributes.
  for (const k of ["_affine", "_smoothed", "_roomPoints"]) MovaHistoryCard.prototype[k] = MovaVacuumCard.prototype[k];

  const HISTORY_STYLE = `
    :host([fill]) { position: relative; min-height: 560px; }
    :host([fill]) ha-card { position: absolute; inset: 0; box-sizing: border-box; display: flex; flex-direction: column; padding-bottom: 0; }
    :host([fill]) ha-card > * { flex: none; }
    .h-scroll { display: flow-root; margin: 0 -10px; padding: 0 10px; } /* the same box in every state, so nothing jumps */
    :host([fill]) .h-scroll, .h-scroll.all { overflow-y: auto; scrollbar-width: thin; box-sizing: border-box; }
    :host([fill]) .h-scroll { flex: 1; min-height: 0; padding-bottom: 20px; }
    .list { display: flow-root; margin-top: 12px; }
    .list .day:first-child { margin-top: 8px; }
    .totals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 20px; }
    .total { all: unset; box-sizing: border-box; cursor: pointer; padding: 12px 14px; border-radius: 16px; background: var(--mvc-btn-bg);
             display: flex; flex-direction: column; gap: 2px; }
    .total-num { font-size: 18px; font-weight: 500; white-space: nowrap; }
    .day { margin: 20px 0 8px; font-size: 14px; color: var(--mvc-muted); }
    .recs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .rec { border-radius: 16px; background: var(--mvc-btn-bg); }
    .rec-row { all: unset; box-sizing: border-box; width: 100%; cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 14px; border-radius: 16px; }
    .rec-icon { position: relative; flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; line-height: 0;
                color: var(--mvc-accent); background: color-mix(in srgb, var(--mvc-accent) 14%, transparent); }
    .rec-state { position: absolute; right: -4px; bottom: -4px; display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%;
                 color: #fff; background: var(--success-color, #43a047); box-shadow: 0 0 0 2px var(--mvc-btn-bg); }
    .rec.bad .rec-state { background: var(--mvc-error); }
    .rec-note { color: var(--mvc-error); }
    .rec-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .rec-time { font-size: 15px; font-weight: 500; }
    .rec-note, .rec-how { font-size: 13px; }
    .rec-how { color: var(--mvc-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .rec-num { text-align: right; font-size: 15px; font-weight: 500; display: flex; flex-direction: column; white-space: nowrap; }
    .rec-num span { font-size: 13px; font-weight: 400; color: var(--mvc-muted); }
    .rec-chev { color: var(--mvc-muted); line-height: 0; transition: transform .15s; }
    .rec-row[aria-expanded="true"] .rec-chev { transform: rotate(180deg); }
    .facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 2px 14px 14px; }
    .fact { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 10px; align-items: center; padding: 10px 12px; border-radius: 12px;
            background: var(--card-background-color, #fff); }
    .fact-icon { grid-row: span 2; color: var(--mvc-accent); line-height: 0; }
    .fact-text { font-size: 14px; font-weight: 500; overflow-wrap: anywhere; }
    .fact.bad .fact-icon, .fact.bad .fact-text { color: var(--mvc-error); }
    .total-icon { color: var(--mvc-accent); line-height: 0; margin-bottom: 6px; }
    .week { margin-top: 20px; padding: 14px 16px 10px; border-radius: 16px; background: var(--mvc-btn-bg); }
    .week-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .week-now { font-size: 14px; font-weight: 500; white-space: nowrap; }
    .bars { display: flex; margin-top: 10px; }
    .col { all: unset; box-sizing: border-box; flex: 1; min-width: 0; cursor: pointer; border-radius: 8px; }
    .col-plot { display: flex; height: 72px; align-items: flex-end; justify-content: center; border-bottom: 1px solid color-mix(in srgb, var(--mvc-muted) 30%, transparent); }
    .col-bar { width: min(24px, 60%); border-radius: 4px 4px 0 0; background: var(--mvc-accent); transition: opacity .15s; }
    .bars:hover .col:not(:hover) .col-bar { opacity: .45; }
    .col-day { display: block; margin-top: 6px; text-align: center; font-size: 12px; color: var(--mvc-muted); }
    .col.today .col-day { color: var(--mvc-fg); font-weight: 500; }
    .col:focus-visible { outline: 2px solid var(--mvc-accent); }
    .total:focus-visible, .rec-row:focus-visible { outline: 2px solid var(--mvc-accent); outline-offset: 2px; }
    .more { margin-top: 12px; }
    .rec-map { margin: 4px 14px 12px; }
    .rec-map .map-wrap { cursor: default; }
    .rec-none { padding: 0 14px 12px 70px; font-size: 14px; color: var(--mvc-muted); }
  `;

  // ------------------------------------------------------------------------------------------------ settings card
  // The robot's settings: [title, icon, [[domain, entity suffix, label], ...]]. A row shows only while its entity is
  // there and usable, so each robot gets the settings it has.
  const SETTINGS = [
    ["Do not disturb", "moon", [
      ["switch", "dnd", "Do not disturb"], ["text", "dnd_start", "From"], ["text", "dnd_end", "Until"],
      ["switch", "dnd_disable_resume_cleaning", "Don't resume cleaning"], ["switch", "dnd_disable_auto_empty", "Don't empty the bin"],
      ["switch", "dnd_reduce_volume", "Lower the volume"]]],
    ["Cleaning", "robot", [
      ["switch", "resume_cleaning", "Resume after charging"], ["switch", "customized_cleaning", "Use the rooms' settings from the map editor"],
      ["select", "cleangenius_mode", "CleanGenius cleans with"], ["switch", "max_suction_power", "Maximum suction boost"],
      ["switch", "large_particles_boost", "Boost for large particles"], ["switch", "floor_direction_cleaning", "Follow the floor direction"],
      ["switch", "side_reach", "Side brush reaches out"], ["switch", "mop_extend", "Mop reaches out"],
      ["select", "mop_extend_frequency", "How often the mop reaches out"], ["switch", "gap_cleaning_extension", "Mop into gaps"],
      ["switch", "mopping_under_furnitures", "Mop under furniture"], ["switch", "tight_mopping", "Tight mopping"],
      ["switch", "pressurized_cleaning", "Pressurized mopping"]]],
    ["Carpets", "carpet", [
      ["select", "carpet_cleaning", "On carpets"], ["switch", "carpet_boost", "More suction on carpets"],
      ["switch", "clean_carpets_first", "Clean carpets first"], ["switch", "intensive_carpet_cleaning", "Intensive carpet cleaning"],
      ["switch", "side_brush_carpet_rotate", "Side brush turns on carpets"], ["switch", "lift_chassis_on_carpet", "Lift the chassis on carpets"],
      ["switch", "close_roller_cover_on_carpet", "Close the roller cover on carpets"]]],
    ["Obstacles", "alert", [
      ["switch", "obstacle_avoidance", "Avoid obstacles"], ["switch", "ai_obstacle_detection", "Recognize obstacles with the camera"],
      ["switch", "ai_furniture_detection", "Recognize furniture"], ["switch", "fuzzy_obstacle_detection", "Avoid unclear obstacles"],
      ["switch", "collision_avoidance", "Avoid bumping into things"], ["switch", "dynamic_obstacle_cleaning", "Clean where obstacles moved away"],
      ["switch", "ai_fluid_detection", "Recognize liquids"], ["switch", "stain_avoidance", "Avoid stains"],
      ["switch", "intelligent_stain_cleaning", "Clean stains more thoroughly"], ["select", "obstacle_crossing_mode", "Crossing thresholds"],
      ["switch", "active_suspension_crossing", "Raise the suspension at thresholds"], ["select", "auto_lds_coverage", "Reach under low furniture"],
      ["select", "low_lying_area_frequency", "Clean low areas"]]],
    ["Mop washing", "wash", [
      ["switch", "self_clean_enabled", "Wash the mop while cleaning"], ["select", "self_clean_frequency", "When to wash"],
      ["number", "self_clean_area", "Wash after"], ["number", "self_clean_time", "Wash after"], ["select", "washing_mode", "Washing intensity"],
      ["select", "water_temperature", "Water temperature"], ["switch", "smart_mop_washing", "Adjust washing to the dirt"],
      ["switch", "hot_washing", "Wash with hot water"], ["switch", "mopping_with_detergent", "Mop with detergent"],
      ["switch", "auto_add_detergent", "Add detergent automatically"], ["switch", "detergent_a", "Tank A detergent"],
      ["select", "detergent_b", "Tank B detergent"], ["select", "detergent_c", "Fluid C detergent"],
      ["switch", "auto_water_refilling", "Refill water automatically"], ["switch", "water_electrolysis", "Water electrolysis"],
      ["switch", "uv_sterilization", "UV sterilization"], ["switch", "auto_mount_mop", "Attach the mop automatically"],
      ["switch", "auto_change_mop", "Change the mop automatically"]]],
    ["Drying", "dry", [
      ["switch", "auto_drying", "Dry the mop after cleaning"], ["select", "drying_time", "Drying time"], ["switch", "silent_drying", "Quiet drying"],
      ["switch", "smart_drying", "Adjust drying time"], ["switch", "dust_bag_drying", "Dry the dust bag"]]],
    ["Bin emptying", "empty", [
      ["select", "auto_empty_mode", "Empty automatically"], ["number", "auto_empty_area", "Empty after"], ["switch", "hair_compression", "Compress hair"]]],
    ["Charging", "battery", [
      ["select", "battery_charge_level", "Charge up to"], ["switch", "auto_charging", "Smart charging"],
      ["switch", "off_peak_charging", "Charge off-peak"], ["text", "off_peak_charging_start", "From"], ["text", "off_peak_charging_end", "Until"]]],
    ["Sound and lights", "speaker", [
      ["number", "volume", "Volume"], ["select", "voice_pack", "Voice"], ["switch", "voice_assistant", "Voice assistant"],
      ["select", "voice_assistant_language", "Assistant language"], ["select", "video_prompt_level", "Announce camera viewing"],
      ["switch", "ring_light_always_on", "Ring light always on"], ["switch", "fill_light", "Light in the dark"], ["switch", "child_lock", "Child lock"]]],
  ];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]; // as the add-on counts them
  const WEEK = [1, 2, 3, 4, 5, 6, 0]; // shown from Monday
  // Values of a schedule: our key -> [label, number for the whole home, number in a room]; the key is the add-on's own name.
  const PLAN_TYPES = { vacuum: ["Vacuum", 1, 0], mop: ["Mop", 3, 1], vacuum_and_mop: ["Vacuum & mop", 2, 2], mop_after_vacuum: ["Mop after vacuum", 4, 3] };
  const PLAN_CHOICES = { // [label, {number: text}, key of the icons, icon option by number, order]
    suction: ["Suction", { 0: "Quiet", 1: "Standard", 2: "Turbo", 3: "Max" }, "suction_level", ["quiet", "standard", "strong", "turbo"], [0, 1, 2, 3]],
    water: ["Mop wetness", { 5: "Slightly dry", 16: "Moist", 27: "Wet" }],
    route: ["Route", { 4: "Quick", 1: "Standard", 2: "Intensive", 3: "Deep" }, "cleaning_route", ["", "standard", "intensive", "deep", "quick"], [4, 1]], // offered: those of the Route select; 2 and 3 only where a schedule already has them
  };
  const PLAN_MAX = 10; // the robot's schedules, as the add-on limits them

  // Calls to the add-on through Home Assistant's ingress, as its own pages do. Admins only, like every add-on page.
  let addon = null; // {url, until}
  async function addonFetch(hass, path, init) {
    for (let again = false; ; again = true) {
      if (!addon || addon.until < Date.now()) {
        const slug = await findEditor(hass);
        if (!slug) throw new Error("the MOVA Local add-on was not found");
        const [info, { session }] = await Promise.all([supervisor(hass, `/addons/${slug}/info`), supervisor(hass, "/ingress/session", "post")]);
        if (!info.ingress_url || info.state !== "started") throw new Error("the add-on is not running");
        document.cookie = `ingress_session=${session};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === "https:" ? ";Secure" : ""}`;
        addon = { url: info.ingress_url.replace(/\/?$/, "/"), until: Date.now() + 600000 };
      }
      const res = await fetch(`${addon.url}${path}`, init);
      if (res.status === 401 && !again) { addon = null; continue; } // the session has ended: once more with a new one
      return res;
    }
  }
  async function addonPost(hass, path, body) {
    const res = await addonFetch(hass, path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const answer = await res.json().catch(() => ({}));
    if (!res.ok || answer.ok === false) throw new Error(answer.error || `HTTP ${res.status}`);
    return answer;
  }

  class MovaSettingsCard extends MovaStationCard {
    setConfig(config) {
      const first = !this.shadowRoot;
      this.toggleAttribute("fill", !!config?.fill);
      super.setConfig(config);
      if (!first) return;
      const root = this.shadowRoot;
      root.addEventListener("input", (e) => this._onInput(e));
      root.addEventListener("change", (e) => this._onChange(e));
      root.addEventListener("focusout", (e) => {
        if (e.target.matches?.("input[type=time][data-suffix]")) setTimeout(() => this._sendTime(e.target));
        setTimeout(() => { if (this._stale && !this._editing()) this._render(); });
      });
      root.addEventListener("keydown", (e) => { if (e.key === "Escape" && this._draft && !this._busy) { this._draft = null; this._render(); } });
    }

    getCardSize() { return 8; }

    // New states do not redraw a field the user is in, which would close its picker; they show when the user leaves it.
    set hass(hass) {
      this._hass = hass;
      this.style.colorScheme = hass?.themes?.darkMode ? "dark" : "light"; // of the browser's own time and list pickers
      if (this._admin === undefined && hass) {
        this._admin = null; // asking
        if (hass.user?.is_admin && hass.callWS) findEditor(hass).then((slug) => { this._admin = !!slug; if (!this._editing()) this._render(); });
        else this._admin = false;
      }
      const sig = this._signature(), ended = this._wait.settle();
      if (sig === this._sig && !ended) return;
      this._sig = sig;
      if (this._editing()) this._stale = true; else this._render();
    }
    _editing() { return !!this._draft || !!this.shadowRoot?.activeElement?.matches("input, select"); }

    _ids() {
      return [this._config.entity, this._id("sensor", "schedules"), this._id("camera", "map"),
        ...SETTINGS.flatMap((g) => g[2]).map(([domain, suffix]) => this._id(domain, suffix))];
    }
    _signature() {
      if (!this._hass || !this._config) return null;
      const st = (id) => this._st(id);
      return JSON.stringify([Math.floor(Date.now() / 60000), st(this._id("sensor", "schedules"))?.attributes.schedules,
        st(this._id("camera", "map"))?.attributes.rooms, ...this._ids().map((id) => [st(id)?.state, st(id)?.attributes.options])]);
    }

    _toast(message) { this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message } })); }

    // --- robot settings
    _value(domain, suffix) { return this._wait.get(suffix)?.value ?? this._st(this._id(domain, suffix))?.state; }

    _set(domain, suffix, value) {
      const id = this._id(domain, suffix), st = this._st(id);
      if (!usable(st) || String(st.state) === String(value)) return;
      const [service, data] = { switch: [`turn_${value}`, {}], select: ["select_option", { option: value }],
        number: ["set_value", { value: Number(value) }], text: ["set_value", { value }] }[domain];
      const same = (s) => (domain === "number" ? Number(s) === Number(value) : s === value);
      this._wait.add(suffix, { value, done: () => !usable(this._st(id)) || same(this._st(id).state) }, SELECT_WAIT,
        () => this._toast("The robot did not take the setting."));
      this._hass.callService(domain, service, { entity_id: id, ...data }).catch((err) => {
        if (this._wait.drop(suffix)) this._render();
        this._toast(`${domain}.${service} failed: ${err?.message || err}`);
      });
    }

    // A time is sent when the user leaves the field, or a moment after the last change (pickers keep the focus).
    _sendTime(el) {
      clearTimeout(this._timer);
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(el.value)) this._set("text", el.dataset.suffix, el.value);
    }

    _onInput(e) {
      const el = e.target;
      if (el.type === "range") this.shadowRoot.querySelector(`[data-value="${el.dataset.suffix}"]`).textContent = `${el.value} ${el.dataset.unit}`.trim();
      if (el.dataset.draft === "time") this._draft.time = el.value;
    }

    _onChange(e) {
      const el = e.target;
      if (el.type === "time" && el.dataset.suffix) {
        clearTimeout(this._timer);
        this._timer = setTimeout(() => this._sendTime(el), 1500);
      } else if (el.dataset.suffix) {
        el.blur();
        this._set(el.dataset.domain, el.dataset.suffix, el.value);
      }
    }

    _row([domain, suffix, label]) {
      const st = this._st(this._id(domain, suffix));
      if (!usable(st)) return "";
      const value = this._value(domain, suffix), wait = this._wait.get(suffix) ? "wait" : "";
      const attrs = `data-domain="${domain}" data-suffix="${suffix}" aria-label="${esc(label)}"`;
      if (domain === "switch") {
        return `<div class="s-row ${wait}"><span>${esc(label)}</span><button class="switch ${value === "on" ? "on" : ""}" role="switch"
          aria-checked="${value === "on"}" data-action="switch" ${attrs}><span></span></button></div>`;
      }
      if (domain === "select") {
        const options = st.attributes.options || [st.state];
        return `<div class="s-row ${wait}"><span>${esc(label)}</span><select class="s-field" ${attrs}>${options.map((o) =>
          `<option value="${esc(o)}" ${o === value ? "selected" : ""}>${esc(suffix === "voice_pack" ? o : pretty(o))}</option>`).join("")}</select></div>`;
      }
      if (domain === "text") {
        return `<div class="s-row ${wait}"><span>${esc(label)}</span><input class="s-field" type="time" value="${esc(value)}" ${attrs}></div>`;
      }
      const { min = 0, max = 100, step = 1, unit_of_measurement: unit = "" } = st.attributes;
      return `<div class="s-row s-range ${wait}"><span>${esc(label)}</span><span class="s-num" data-value="${suffix}">${esc(`${Number(value)} ${unit}`.trim())}</span>
        <input type="range" min="${esc(min)}" max="${esc(max)}" step="${esc(step)}" value="${esc(value)}" data-unit="${esc(unit)}" ${attrs}></div>`;
    }

    _group([title, ic, rows], i) {
      const body = rows.map((r) => this._row(r)).join("");
      if (!body) return "";
      const open = this._open === i;
      let hint = "";
      if (title === "Do not disturb") {
        hint = this._value("switch", "dnd") === "on" ? `${this._value("text", "dnd_start")} – ${this._value("text", "dnd_end")}` : "Off";
      }
      return `<div class="s-group"><button class="s-head" data-action="group" data-i="${i}" aria-expanded="${open}">
          <span class="s-icon">${icon(ic, 22)}</span><span class="s-title">${esc(title)}</span><span class="s-hint">${esc(hint)}</span>
          <span class="s-chev ${open ? "open" : ""}">${icon("chevron", 20)}</span></button>${open ? `<div class="s-body">${body}</div>` : ""}</div>`;
    }

    // --- schedules
    // The robot's schedules, or null while it has not reported them.
    _plans() {
      const st = this._st(this._id("sensor", "schedules"));
      const list = usable(st) && Array.isArray(st.attributes.schedules) ? st.attributes.schedules : null;
      return list && list.filter((p) => !this._wait.get(`gone.${p.id}`)).sort((a, b) => String(a.time).localeCompare(String(b.time)));
    }
    _planOn(p) { return this._wait.get(`plan.${p.id}`)?.value ?? p.enabled; }
    _mapRooms() { return MovaVacuumCard.prototype._mapRooms.call(this); }

    _days(days) {
      const set = new Set(days || []);
      if (!set.size) return "Once";
      if (set.size === 7) return "Every day";
      if (set.size === 5 && !set.has(0) && !set.has(6)) return "Weekdays";
      if (set.size === 2 && set.has(0) && set.has(6)) return "Weekends";
      return WEEK.filter((d) => set.has(d)).map((d) => DAYS[d].slice(0, 3)).join(", ");
    }

    _what(p) {
      const s = p.settings || {}, names = new Map(this._mapRooms());
      const rooms = (ids) => ids.map((id) => names.get(id) || `Room ${id}`).join(", ");
      const type = (t) => PLAN_TYPES[t]?.[0] || "";
      switch (p.type) {
        case "whole-house": return ["Whole home", type(s.clean_type)].filter(Boolean).join(" · ");
        case "rooms": {
          const sets = new Set(s.rooms.map(({ room, ...set }) => JSON.stringify(set)));
          return [rooms(s.rooms.map((r) => r.room)), sets.size === 1 ? type(s.rooms[0].clean_type) : "Different settings"].filter(Boolean).join(" · ");
        }
        case "cleangenius": return ["CleanGenius", s.rooms?.length ? rooms(s.rooms) : "Whole home"].join(" · ");
        case "zones": return `${s.zones.length} zone${s.zones.length === 1 ? "" : "s"}`;
        case "quick": return "Shortcut";
        default: return "Unknown schedule";
      }
    }

    // [time, "Today" | "Tomorrow" | day name] of the next clean, or null.
    _next(plans) {
      const now = new Date();
      let best = null;
      for (const p of plans) {
        if (!this._planOn(p) || p.enable === 3 || !p.time) continue;
        const [h, m] = p.time.split(":").map(Number);
        for (let d = 0; d <= 7; d++) {
          const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, h, m);
          if (at <= now || (p.days?.length && !p.days.includes(at.getDay()))) continue;
          if (!best || at < best[0]) best = [at, p.time, d === 0 ? "Today" : d === 1 ? "Tomorrow" : DAYS[at.getDay()]];
          break;
        }
      }
      return best && best.slice(1);
    }

    _plan(p) {
      const on = this._planOn(p), ok = Number.isInteger(p.id) && p.enable !== 3;
      const wait = this._wait.get(`plan.${p.id}`);
      return `<div class="s-plan ${on ? "" : "off"}">
        <button class="s-edit" data-action="edit" data-id="${esc(p.id)}" ${this._admin && Number.isInteger(p.id) ? "" : "disabled"}>
          <span class="s-time">${esc(p.time || "–")}</span><span class="s-what"><span>${esc(this._days(p.days))}</span>
          <span class="s-sub">${esc(p.enable === 3 ? "No longer valid" : this._what(p))}</span></span></button>
        <button class="switch ${on ? "on" : ""} ${wait ? "wait" : ""}" role="switch" aria-checked="${!!on}" data-action="plan-switch" data-id="${esc(p.id)}"
          aria-label="Schedule at ${esc(p.time)}" ${this._admin && ok && !wait ? "" : "disabled"}><span></span></button></div>`;
    }

    // What the dialog edits. `def` are the default settings; a room has its own (`own`) or uses the default (null). The
    // robot knows no default: it keeps settings for each room, so on reading, the most common ones become the default.
    _draftOf(p) {
      const def = { clean_type: "vacuum_and_mop", suction: 1, water: 16, route: 1, times: 1 };
      const base = { id: null, kind: "rooms", time: "09:00", days: [1, 2, 3, 4, 5], enabled: true, def, rooms: [], open: null, adding: false, editable: true };
      if (!p) return base;
      const num = (key, v) => (typeof v === "number" ? v : Number(Object.entries(PLAN_CHOICES[key][1]).find(([, t]) => t === v)?.[0] ?? def[key]));
      const kind = { "whole-house": "house", rooms: "rooms" }[p.type];
      const head = { ...base, id: p.id, time: p.time, days: [...(p.days || [])], enabled: p.enabled, editable: !!kind && p.enable !== 3, what: this._what(p) };
      if (!head.editable) return head;
      const read = (x) => ({ clean_type: PLAN_TYPES[x.clean_type] ? x.clean_type : def.clean_type, suction: num("suction", x.suction),
        water: Math.min(32, Math.max(1, x.water || def.water)), route: num("route", x.route), times: Math.min(3, Math.max(1, x.times || 1)) });
      if (kind === "house") return { ...head, kind, def: read(p.settings) };
      const sets = p.settings.rooms.map((r) => [r.room, read(r)]), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      const uses = (x) => sets.filter(([, y]) => same(x, y)).length;
      const common = sets.reduce((best, [, x]) => (uses(x) > uses(best) ? x : best), sets[0][1]);
      return { ...head, kind, def: { ...common }, rooms: sets.map(([id, x]) => ({ id, own: same(x, common) ? null : x })) };
    }

    // The request for the add-on (docs/EXTRAS.md §3.6).
    _request(d) {
      const set = ({ clean_type, ...rest }, i) => ({ clean_type: PLAN_TYPES[clean_type][i], ...rest });
      const body = { kind: d.kind, time: d.time, days: [...d.days].sort(), enabled: d.enabled, ...(d.id === null ? {} : { id: d.id }) };
      return d.kind === "house" ? { ...body, ...set(d.def, 1) } : { ...body, rooms: d.rooms.map((r) => ({ room: r.id, ...set(r.own || d.def, 2) })) };
    }

    // Sends `body`; the dialog stays open with the reason when the add-on or the robot refuses.
    async _send(button, path, body) {
      this._busy = button;
      this._draft.error = "";
      this._render();
      try {
        await addonPost(this._hass, path, body);
        if (button === "delete") this._wait.add(`gone.${body.id}`, { done: () => !(this._st(this._id("sensor", "schedules"))?.attributes.schedules || []).some((p) => p.id === body.id) }, SELECT_WAIT);
        this._draft = null;
      } catch (err) {
        this._draft.error = `Not ${button === "delete" ? "deleted" : "saved"}: ${err?.message || err}`;
      }
      this._busy = null;
      this._render();
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      const d = this._draft, { action, id, key, value } = el.dataset;
      if (d && this._busy) return;
      const plan = () => this._plans()?.find((p) => String(p.id) === id);
      switch (action) {
        case "switch": this._set("switch", el.dataset.suffix, el.classList.contains("on") ? "off" : "on"); return;
        case "editor":
          if (this._opening) return;
          this._opening = true;
          openEditor(this._hass).catch((err) => this._toast(`The map editor did not open: ${err?.message || err}`))
            .finally(() => { this._opening = false; if (this._editing()) this._stale = true; else this._render(); });
          break;
        case "group": this._open = this._open === Number(el.dataset.i) ? null : Number(el.dataset.i); break;
        case "plan-switch": {
          const p = plan(), want = !p.enabled, waiting = `plan.${p.id}`;
          this._wait.add(waiting, { value: want, done: () => plan()?.enabled === want }, STATION_WAIT);
          addonPost(this._hass, "api/extras/schedule_enable", { id: p.id, enabled: want }).catch((err) => {
            if (this._wait.drop(waiting)) this._render();
            this._toast(`The schedule was not changed: ${err?.message || err}`);
          });
          return;
        }
        case "add": this._draft = this._draftOf(null); break;
        case "edit": this._draft = this._draftOf(plan()); break;
        case "close": this._draft = null; break;
        case "day": d.days = d.days.includes(Number(value)) ? d.days.filter((x) => x !== Number(value)) : [...d.days, Number(value)]; break;
        case "kind": d.kind = value; break;
        case "adding": d.adding = !d.adding; break;
        case "room-add": d.rooms.push({ id: Number(value), own: null }); break;
        case "room-remove": d.rooms = d.rooms.filter((r) => r.id !== Number(value)); break;
        case "unfold": d.open = d.open === value ? null : value; break;
        case "own": {
          const r = d.rooms.find((x) => x.id === Number(value));
          r.own = r.own ? null : { ...d.def };
          break;
        }
        case "pick": case "part": case "after": {
          const set = el.dataset.for === "def" ? d.def : d.rooms.find((r) => String(r.id) === el.dataset.for).own;
          if (action === "pick") set[key] = Number(value);
          else if (action === "after") set.clean_type = set.clean_type === "mop_after_vacuum" ? "vacuum_and_mop" : "mop_after_vacuum";
          else {
            const on = { vacuum: set.clean_type !== "mop", mop: set.clean_type !== "vacuum" };
            on[value] = !on[value];
            if (on.vacuum || on.mop) set.clean_type = on.vacuum && on.mop ? "vacuum_and_mop" : on.vacuum ? "vacuum" : "mop"; // one must stay on
          }
          break;
        }
        case "delete": d.sure = true; break;
        case "keep": d.sure = false; break;
        case "delete-now": this._send("delete", "api/extras/schedule_delete", { id: d.id }); return;
        case "save": this._send("save", "api/extras/schedule", this._request(d)); return;
        default: super._onClick(e); return;
      }
      this._render();
    }

    // The controls of the cleaning settings, for one set of a schedule: the default ("def") or a room's own (its id).
    _controls(set, name) {
      const to = `data-for="${name}"`, both = set.clean_type === "vacuum_and_mop" || set.clean_type === "mop_after_vacuum";
      const opt = (attrs, on, ic, text) => `<button class="opt ${on ? "on" : ""}" aria-pressed="${on}" ${attrs} ${to}><span class="opt-ic">${ic}</span><span class="opt-label">${esc(text)}</span></button>`;
      const row = (label, html) => `<div class="row"><div class="label">${label}</div>${html}</div>`;
      const icons = (key) => {
        const [label, texts, ic, names, order] = PLAN_CHOICES[key];
        return row(label, `<div class="opts">${[...order, ...(order.includes(set[key]) ? [] : [set[key]])].map((n) => opt(`data-action="pick" data-key="${key}" data-value="${n}"`, set[key] === n, optIcon(ic, names[n]), texts[n])).join("")}</div>`);
      };
      const stops = Object.entries(PLAN_CHOICES.water[1]).map(([n, text]) => [Number(n), text]);
      const at = stops.reduce((best, [n], i) => (Math.abs(n - set.water) < Math.abs(stops[best][0] - set.water) ? i : best), 0);
      return row("Clean with", `<div class="opts">${opt('data-action="part" data-value="vacuum"', set.clean_type !== "mop", optIcon("part", "vacuum"), "Vacuum")}${
          opt('data-action="part" data-value="mop"', set.clean_type !== "vacuum", optIcon("part", "mop"), "Mop")}</div>
          ${both ? `<div class="toggle-row sub-toggle"><span>Mop after vacuuming</span><button class="switch ${set.clean_type === "mop_after_vacuum" ? "on" : ""}" role="switch"
            aria-checked="${set.clean_type === "mop_after_vacuum"}" data-action="after" ${to} aria-label="Mop after vacuuming"><span></span></button></div>` : ""}`)
        + (set.clean_type === "mop" ? "" : icons("suction"))
        + (set.clean_type === "vacuum" ? "" : row(PLAN_CHOICES.water[0], `<div class="slider"><div class="track"><div class="fill" style="width:${at * 50}%"></div><div class="knob" style="left:${at * 50}%"></div></div>
          <div class="stops">${stops.map(([n, text], i) => `<button class="stop ${i === at ? "on" : ""}" aria-pressed="${i === at}" data-action="pick" data-key="water" data-value="${n}" ${to}>${esc(text)}</button>`).join("")}</div></div>`))
        + icons("route")
        + `<div class="toggle-row sub-toggle s-passes"><span class="label">Passes</span><div class="stepper">
          <button class="icon-btn" data-action="pick" data-key="times" data-value="${set.times - 1}" ${to} ${set.times <= 1 ? "disabled" : ""} aria-label="Fewer passes">−</button>
          <span>${set.times}×</span>
          <button class="icon-btn" data-action="pick" data-key="times" data-value="${set.times + 1}" ${to} ${set.times >= 3 ? "disabled" : ""} aria-label="More passes">+</button></div></div>`;
    }

    _dialog() {
      const d = this._draft;
      if (!d) return "";
      const field = (label, html) => `<div><div class="label">${label}</div>${html}</div>`;
      const names = new Map(this._mapRooms()), left = [...names].filter(([id]) => !d.rooms.some((r) => r.id === id));
      const line = (x) => [PLAN_TYPES[x.clean_type][0], x.clean_type === "mop" ? "" : PLAN_CHOICES.suction[1][x.suction],
        PLAN_CHOICES.route[1][x.route] && `${PLAN_CHOICES.route[1][x.route]} route`, x.times > 1 ? `${x.times}×` : ""].filter(Boolean).join(" · ");
      const fold = (key, title, sub, body, extra = "") => `<div class="panel s-fold ${d.open === key ? "open" : ""}"><div class="s-foldhead">
          <button class="s-foldbtn" data-action="unfold" data-value="${key}" aria-expanded="${d.open === key}"><span class="s-foldtext"><span class="panel-title">${esc(title)}</span><span class="note">${esc(sub)}</span></span>
            <span class="s-chev ${d.open === key ? "open" : ""}">${icon("chevron", 20)}</span></button>${extra}</div>${d.open === key ? body : ""}</div>`;
      const room = (r) => {
        const name = names.get(r.id) || `Room ${r.id}`;
        return fold(String(r.id), name, r.own ? line(r.own) : "Default",
          `<div class="toggle-row sub-toggle"><span>Use the default</span><button class="switch ${r.own ? "" : "on"}" role="switch" aria-checked="${!r.own}" data-action="own" data-value="${r.id}"
            aria-label="Use the default for ${esc(name)}"><span></span></button></div>${r.own ? this._controls(r.own, r.id) : ""}`,
          `<button class="icon-btn" data-action="room-remove" data-value="${r.id}" aria-label="Remove ${esc(name)}">${icon("close", 18)}</button>`);
      };
      const list = () => `<div class="s-list">
          ${d.rooms.length ? d.rooms.map(room).join("") : `<div class="note">No rooms yet. Only the rooms you add are cleaned.</div>`}
          ${d.adding && left.length ? `<div class="chips s-pick">${left.map(([id, name]) => `<button class="chip" data-action="room-add" data-value="${id}">${icon("plus", 16)}${esc(name)}</button>`).join("")}</div>` : ""}
          ${left.length ? `<button class="s-add" data-action="adding">${d.adding ? "<span>Done</span>" : `${icon("plus", 20)}<span>Add room</span>`}</button>`
            : names.size ? "" : `<div class="note">The map has no rooms yet.</div>`}</div>`;
      const ready = /^\d\d:\d\d$/.test(d.time) && (d.kind === "house" || d.rooms.length) && !this._busy;
      const face = (key, text, ic) => (this._busy === key ? `${SPINNER}<span>${text}</span>` : `${ic ? icon(ic) : ""}<span>${text}</span>`);
      const form = !d.editable ? `<p class="sheet-text">${esc(d.what)}. This schedule can be switched on and off or deleted here, but not edited.</p>` : `
        <div class="settings">
          <input class="s-clock" type="time" data-draft="time" value="${esc(d.time)}" aria-label="Start time">
          ${field(`Days<span class="why">${esc(d.days.length ? this._days(d.days) : "None: runs once")}</span>`, `<div class="s-days">${WEEK.map((n) =>
            `<button class="chip ${d.days.includes(n) ? "on" : ""}" aria-pressed="${d.days.includes(n)}" aria-label="${DAYS[n]}" data-action="day" data-value="${n}">${DAYS[n].slice(0, 2)}</button>`).join("")}</div>`)}
          ${d.id === null ? `<div class="seg">${[["rooms", "Rooms"], ["house", "Whole home"]].map(([k, t]) =>
            `<button class="chip ${d.kind === k ? "on" : ""}" aria-pressed="${d.kind === k}" data-action="kind" data-value="${k}">${t}</button>`).join("")}</div>` : ""}
          ${d.kind === "house" ? `<div class="panel">${this._controls(d.def, "def")}</div>`
            : `${field("Rooms to clean", list())}${field("Default settings", fold("def", "Default", line(d.def), this._controls(d.def, "def")))}`}
        </div>`;
      return `<div class="overlay" data-action="close"></div>
        <div class="sheet" role="dialog" aria-label="Schedule">
          <div class="sheet-head"><div class="sheet-title">${d.id === null ? "New schedule" : "Schedule"}</div>
            <button class="icon-btn" data-action="close" aria-label="Close">${icon("close")}</button></div>
          ${form}
          ${d.error ? `<p class="sheet-text warn-text" role="alert">${esc(d.error)}</p>` : ""}
          ${d.sure ? `<p class="sheet-text">Delete this schedule?</p><div class="sheet-buttons">
              <button class="big-btn" data-action="keep"><span>Keep</span></button>
              <button class="big-btn danger" data-action="delete-now">${face("delete", "Delete")}</button></div>`
            : `<div class="sheet-buttons">${d.id === null ? "" : `<button class="big-btn" data-action="delete">${icon("trash")}<span>Delete</span></button>`}
              ${d.editable ? `<button class="big-btn primary" data-action="save" ${ready ? "" : "disabled"}>${face("save", "Save")}</button>` : ""}</div>`}
        </div>`;
    }

    _render() {
      if (!this.shadowRoot || !this._config) return;
      this._stale = false;
      const root = this.shadowRoot, style = `<style>${STYLE}${SETTINGS_STYLE}</style>`;
      const vac = this._hass && this._st(this._config.entity);
      if (!vac) {
        paint(root, `${style}<ha-card>${this._hass
          ? `<div class="pad warn">Entity not found: ${esc(this._config.entity)}</div>` : `<div class="pad">Loading…</div>`}</ha-card>`);
        return;
      }
      const name = this._config.title ?? "Settings";
      const plans = this._plans(), next = plans && this._next(plans);
      const groups = SETTINGS.map((g, i) => this._group(g, i)).join("");
      const tops = [".s-scroll", ".sheet"].map((q) => root.querySelector(q)?.scrollTop || 0);
      const hold = root.activeElement?.matches("button") ? { ...root.activeElement.dataset } : null;
      paint(root, `${style}<ha-card>
        ${name && `<div class="head"><div class="title"><span class="name">${esc(name)}</span></div></div>`}
        <div class="s-scroll">
          <div class="status"><div class="big">${next ? esc(next[0]) : "No clean planned"}</div>
            <div class="sub"><span class="when">${next ? `Next clean · ${esc(next[1])}` : plans?.length ? "All schedules are off" : ""}</span></div></div>
          <div class="s-cap">Schedules</div>
          ${plans === null ? `<div class="note">The robot has not reported its schedules yet.</div>` : plans.map((p) => this._plan(p)).join("")}
          ${this._admin && plans && plans.length < PLAN_MAX ? `<button class="s-add" data-action="add">${icon("plus", 20)}<span>Add schedule</span></button>` : ""}
          ${this._admin === false ? `<div class="note">Schedules can be changed by Home Assistant admins, with MOVA Local running as an add-on.</div>` : ""}
          ${this._admin ? `<div class="s-cap">Map</div><div class="s-group"><button class="s-head" data-action="editor">
            <span class="s-icon">${this._opening ? SPINNER : icon("editmap", 22)}</span><span class="s-title">Edit the map</span><span class="s-chev go">${icon("chevron", 20)}</span></button></div>` : ""}
          <div class="s-cap">Robot</div>
          ${groups || `<div class="note">The robot is offline, or it has not reported its settings yet.</div>`}
        </div></ha-card>${this._dialog()}`);
      [".s-scroll", ".sheet"].forEach((q, i) => { const el = root.querySelector(q); if (el && tops[i]) el.scrollTop = tops[i]; });
      if (hold) [...root.querySelectorAll("button")].find((b) => JSON.stringify({ ...b.dataset }) === JSON.stringify(hold))?.focus({ preventScroll: true });
    }
  }

  const SETTINGS_STYLE = `
    :host([fill]) { position: relative; min-height: 560px; }
    :host([fill]) ha-card { position: absolute; inset: 0; box-sizing: border-box; display: flex; flex-direction: column; padding-bottom: 0; }
    :host([fill]) .s-scroll { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; margin: 0 -10px; padding: 0 10px 20px; }
    .s-cap { margin: 22px 0 8px; font-size: 14px; color: var(--mvc-muted); }
    .s-plan { display: flex; align-items: center; gap: 12px; padding-right: 14px; margin-bottom: 8px; border-radius: 16px; background: var(--mvc-btn-bg); }
    .s-edit { all: unset; box-sizing: border-box; flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; padding: 12px 0 12px 16px; cursor: pointer; border-radius: 16px; }
    .s-edit:disabled { cursor: default; }
    .s-time { flex: none; font-size: 24px; font-variant-numeric: tabular-nums; }
    .s-what { min-width: 0; display: flex; flex-direction: column; font-weight: 500; font-size: 15px; }
    .s-sub { font-weight: 400; font-size: 13px; color: var(--mvc-muted); }
    .s-plan.off .s-time, .s-plan.off .s-what { opacity: .5; }
    .switch:disabled { cursor: default; opacity: .5; }
    .switch.wait, .s-row.wait .switch, .s-row.wait .s-field, .s-row.wait .s-num { animation: mvc-pulse 1.2s ease-in-out infinite; }
    .s-add { all: unset; box-sizing: border-box; width: 100%; min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer;
             border-radius: 16px; color: var(--mvc-accent); font-weight: 500; font-size: 15px; background: color-mix(in srgb, var(--mvc-accent) 12%, transparent); }
    .s-group { margin-bottom: 8px; border-radius: 16px; background: var(--mvc-btn-bg); }
    .s-head { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; cursor: pointer; border-radius: 16px; }
    .s-icon { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 12px; line-height: 0; background: var(--card-background-color, #fff); }
    .s-title { flex: 1; font-size: 15px; font-weight: 500; }
    .s-hint { font-size: 14px; color: var(--mvc-muted); }
    .s-chev { line-height: 0; color: var(--mvc-muted); transition: transform .15s; } .s-chev.open { transform: rotate(180deg); } .s-chev.go { transform: rotate(-90deg); }
    .s-body { padding: 0 14px 8px; }
    .s-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; font-size: 15px; }
    .s-range { flex-wrap: wrap; padding: 10px 0 4px; min-height: 0; }
    .s-range input { width: 100%; margin: 4px 0 8px; accent-color: var(--mvc-accent); }
    .s-num { color: var(--mvc-muted); font-variant-numeric: tabular-nums; }
    .s-field { font: inherit; font-size: 16px; color: inherit; max-width: 55%; box-sizing: border-box; min-height: 38px; padding: 6px 10px; border: none; border-radius: 10px;
               background: var(--card-background-color, #fff); }
    .s-clock { font: inherit; font-size: 40px; color: inherit; align-self: center; padding: 4px 14px; border: none; border-radius: 16px; background: var(--mvc-btn-bg); }
    .s-list { display: flex; flex-direction: column; gap: 8px; }
    .s-fold { padding: 0 16px; gap: 18px; } .s-fold.open { padding-bottom: 16px; }
    .s-foldhead { display: flex; align-items: center; gap: 10px; }
    .s-foldbtn { all: unset; box-sizing: border-box; flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 12px 0; cursor: pointer; }
    .s-foldtext { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .s-foldbtn:focus-visible { outline: 2px solid var(--mvc-accent); border-radius: 8px; }
    .s-fold .sub-toggle { margin-top: 0; } .s-fold .row .sub-toggle { margin-top: 12px; }
    .s-passes { align-items: center; justify-content: space-between; margin-top: 0; } .s-passes .label { margin: 0; }
    .s-pick { padding: 4px 0; } .s-pick .chip { display: inline-flex; align-items: center; gap: 4px; }
    .s-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
    .s-days .chip { padding: 10px 0; text-align: center; }
    .big-btn.danger { background: var(--mvc-error); color: #fff; }
    .big-btn:disabled { opacity: .5; cursor: default; }
    .s-edit:focus-visible, .s-head:focus-visible, .s-add:focus-visible, .switch:focus-visible, .s-field:focus-visible, .s-clock:focus-visible { outline: 2px solid var(--mvc-accent); }
  `;

  // ------------------------------------------------------------------------------------------------ overview card
  const OVERVIEW_WIDE = 700; // px from which the history stands beside the other two

  // The three cards as one: the two left ones set the height, the history fills it.
  class MovaOverviewCard extends HTMLElement {
    static getStubConfig(hass) { return MovaVacuumCard.getStubConfig(hass); }

    setConfig(config) {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" }).innerHTML = `<style>
          :host { display: block; }
          .grid, .left { display: grid; gap: var(--ha-section-grid-row-gap, 8px); grid-template-columns: minmax(0, 1fr); align-content: start; }
          .grid.wide { grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: stretch; }
        </style><div class="grid"><div class="left"></div></div>`;
        const [grid, left] = [".grid", ".left"].map((q) => this.shadowRoot.querySelector(q));
        this._cards = ["mova-vacuum-card", "mova-station-card", "mova-history-card"].map((tag) => document.createElement(tag));
        left.append(this._cards[0], this._cards[1]);
        grid.append(this._cards[2]);
        new ResizeObserver(([e]) => {
          const wide = e.contentRect.width >= OVERVIEW_WIDE;
          grid.classList.toggle("wide", wide);
          if (this._cards[2].hasAttribute("fill") !== wide) this._cards[2].toggleAttribute("fill", wide);
        }).observe(this);
      }
      const { title, type, ...rest } = config || {};
      const wide = this._cards[2].hasAttribute("fill");
      for (const card of this._cards) card.setConfig({ ...rest, fill: wide });
    }

    set hass(hass) { for (const card of this._cards || []) card.hass = hass; }
    getCardSize() { return 12; }
    getGridOptions() { return { columns: "full" }; }
  }

  // --------------------------------------------------------------------------------------------------- swipe card
  // ------------------------------------------------------------------------------------------------- control card
  // --- live video without Home Assistant's detour: its generic camera goes through ffmpeg, which stays seconds behind.
  // The add-on's FLV stream is read here and handed to the browser frame by frame, as fragmented MP4.
  const bytes = (...parts) => {
    const all = parts.map((p) => (typeof p === "string" ? Uint8Array.from(p, (c) => c.charCodeAt(0)) : p));
    const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
    all.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
    return out;
  };
  const u32 = (...n) => { const v = new DataView(new ArrayBuffer(n.length * 4)); n.forEach((x, i) => v.setUint32(i * 4, x)); return new Uint8Array(v.buffer); };
  const u16 = (...n) => Uint8Array.from(n.flatMap((x) => [x >> 8 & 255, x & 255]));
  const box = (type, ...parts) => { const body = bytes(...parts); return bytes(u32(body.length + 8), type, body); };
  const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

  // The MP4 header for one H.264 track in milliseconds. avcC: the decoder setup, as it stands in the FLV.
  function mp4Head(avcC, width = 864, height = 480) {
    const avc1 = box("avc1", u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(width, height), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), box("avcC", avcC));
    const stbl = box("stbl", box("stsd", u32(0, 1), avc1), box("stts", u32(0, 0)), box("stsc", u32(0, 0)), box("stsz", u32(0, 0, 0)), box("stco", u32(0, 0)));
    const minf = box("minf", box("vmhd", u32(1, 0, 0)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))), stbl);
    const mdia = box("mdia", box("mdhd", u32(0, 0, 0, 1000, 0), u16(0x55c4, 0)), box("hdlr", u32(0, 0), "vide", u32(0, 0, 0), "v\0"), minf);
    const trak = box("trak", box("tkhd", u32(3, 0, 0, 1, 0, 0, 0, 0, 0, 0), MATRIX, u32(width * 65536, height * 65536)), mdia);
    return bytes(box("ftyp", "isom", u32(512), "isomiso5avc1mp41"),
      box("moov", box("mvhd", u32(0, 0, 0, 1000, 0, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 2)), trak, box("mvex", box("trex", u32(0, 1, 1, 0, 0, 0)))));
  }
  function mp4Frame(n, { time, duration, key, shift, data }) {
    const moof = (offset) => box("moof", box("mfhd", u32(0, n)), box("traf", box("tfhd", u32(0x20000, 1)), box("tfdt", u32(0x1000000, 0, time)),
      box("trun", u32(0x1000f01, 1, offset, duration, data.length, key ? 0x2000000 : 0x1010000, shift))));
    return bytes(moof(moof(0).length + 8), box("mdat", data));
  }

  // Reads FLV as it arrives; onSetup(avcC) and onFrame(frame) for its H.264 track. Sound is left out.
  function flvReader(onSetup, onFrame) {
    let buf = new Uint8Array(0), started = false, last = null, time = 0, held = null;
    return (piece) => {
      buf = buf.length ? bytes(buf, piece) : piece;
      let at = 0;
      if (!started) {
        if (buf.length < 13) return;
        if (buf[0] !== 70 || buf[1] !== 76 || buf[2] !== 86) throw new Error("the add-on sent no video");
        started = true;
        at = 13;
      }
      while (buf.length - at >= 11) {
        const size = buf[at + 1] << 16 | buf[at + 2] << 8 | buf[at + 3];
        if (buf.length - at < size + 15) break;
        const stamp = (buf[at + 7] << 24 | buf[at + 4] << 16 | buf[at + 5] << 8 | buf[at + 6]) >>> 0;
        const tag = buf.subarray(at + 11, at + 11 + size), video = buf[at] === 9;
        if (video && (tag[0] & 15) !== 7) throw new Error("the robot's video is not H.264");
        at += size + 15;
        if (video && tag[1] === 0) onSetup(tag.slice(5));
        if (!video || tag[1] !== 1) continue;
        const step = last === null ? 0 : stamp - last;
        last = stamp;
        // A frame goes out when the next one tells how long it lasts. Stamps that jump count as one frame.
        if (held) {
          held.duration = step > 0 && step < 2000 ? step : 66;
          time += held.duration;
          onFrame(held);
        }
        held = { time, duration: 66, key: tag[0] >> 4 === 1, stamp, shift: (tag[2] << 16 | tag[3] << 8 | tag[4]) << 8 >> 8, data: tag.slice(5) };
      }
      buf = buf.slice(at);
    };
  }

  const MediaSourceKind = window.ManagedMediaSource || window.MediaSource; // iPhones have only the managed one
  const LIVE_LAG = 0.5; // seconds of unplayed video at which the picture jumps to the newest frame
  const LIVE_SILENCE = 25000; // ms without data: the add-on itself gives up after 20 s

  // Plays the stream of `response` in `video` until `signal` aborts; resolves at its end, rejects on an error.
  async function playLive(video, response, signal, stats = {}) {
    const source = new MediaSourceKind(), url = URL.createObjectURL(source), queue = [];
    let track = null, setup = "", n = 0, keyed = false, failed = null, timer;
    const reader = response.body.getReader(), stop = () => reader.cancel().catch(() => {});
    const fail = (err) => { failed ||= err; stop(); };
    signal.addEventListener("abort", stop);
    video.disableRemotePlayback = true;
    video.muted = true;
    video.src = url;
    const onError = () => fail(new Error("the browser cannot play this video"));
    video.addEventListener("error", onError);
    const pump = () => {
      if (failed || signal.aborted || !track || track.updating || source.readyState !== "open") return;
      const ranges = track.buffered;
      if (ranges.length) {
        const end = ranges.end(ranges.length - 1), begin = ranges.start(ranges.length - 1), lag = end - video.currentTime;
        if (lag > LIVE_LAG || video.currentTime < begin) video.currentTime = Math.max(begin, end - 0.1);
        video.playbackRate = lag > 0.25 ? 1.15 : 1;
        if (video.paused) video.play().catch(() => {});
        if (!queue.length && video.currentTime - ranges.start(0) > 20) { track.remove(0, video.currentTime - 5); return; }
      }
      if (queue.length) track.appendBuffer(bytes(...queue.splice(0)));
    };
    try {
      await new Promise((resolve, reject) => {
        source.addEventListener("sourceopen", resolve, { once: true });
        signal.addEventListener("abort", () => reject(new Error("closed")), { once: true });
        video.addEventListener("error", () => reject(new Error("the browser cannot play this video")), { once: true });
      });
      const feed = flvReader((avcC) => {
        if (setup === String(avcC)) return;
        setup = String(avcC);
        const type = `video/mp4; codecs="avc1.${[...avcC.subarray(1, 4)].map((b) => b.toString(16).padStart(2, "0")).join("")}"`;
        if (!track) {
          if (!MediaSourceKind.isTypeSupported(type)) throw new Error("the browser cannot play this video");
          track = source.addSourceBuffer(type);
          track.addEventListener("updateend", () => { try { pump(); } catch (err) { fail(err); } });
        }
        keyed = false;
        queue.push(mp4Head(avcC));
      }, (frame) => {
        // How far the pictures received are ahead of the clock since the first one, in ms: it falls when they come late.
        const now = performance.now(), lead = frame.time - (now - (stats.begun ??= now));
        stats.first ??= frame.stamp;
        stats.stamp = frame.stamp;
        stats.frames = (stats.frames || 0) + 1;
        stats.lead = lead;
        stats.best = Math.max(stats.best ?? lead, lead);
        keyed ||= frame.key && !!track;
        if (keyed) queue.push(mp4Frame(n += 1, frame));
      });
      for (;;) {
        timer = setTimeout(() => fail(new Error("the robot sends no video")), LIVE_SILENCE);
        const { done, value } = await reader.read();
        clearTimeout(timer);
        if (failed) throw failed;
        if (done || signal.aborted) return;
        stats.bytes = (stats.bytes || 0) + value.length;
        feed(value);
        pump();
      }
    } finally {
      clearTimeout(timer);
      stop();
      video.removeEventListener("error", onError);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    }
  }

  // Full deflection: mm/s and degrees/s. Below what the add-on allows (300 and 180), since the video lags.
  const DRIVE = { velocity: 250, rotation: 60, dead: 0.15, every: 300 };

  // Live video and a joystick. Unlike the other cards it is drawn once and then updated in place: a redraw would restart
  // the video and take the joystick out of the user's hand.
  class MovaControlCard extends MovaStationCard {
    _want = null; // {velocity, rotation} while the robot is asked to move
    _keys = new Set();

    static getConfigForm() {
      return {
        schema: [{ name: "entity", required: true, selector: { entity: { domain: "vacuum" } } }, { name: "camera", selector: { entity: { domain: "camera" } } }],
        computeLabel: (s) => ({ entity: "Vacuum", camera: "Live camera" })[s.name],
      };
    }

    setConfig(config) {
      if (config?.camera !== undefined && !/^camera\./.test(config.camera)) throw new Error("'camera' is the entity of the robot's live video, e.g. camera.mova_camera");
      super.setConfig(config);
    }

    getCardSize() { return 9; }

    set hass(hass) {
      super.hass = hass;
      if (this._video && this._video.localName !== "video") this._video.hass = hass;
    }

    connectedCallback() {
      this._away = () => { if (document.hidden) this._leave(); };
      this._blur = () => this._release();
      document.addEventListener("visibilitychange", this._away);
      window.addEventListener("blur", this._blur);
      this._watch();
    }
    disconnectedCallback() {
      document.removeEventListener("visibilitychange", this._away);
      window.removeEventListener("blur", this._blur);
      this._seen?.disconnect();
      this._leave();
    }
    // Scrolled or swiped away: no video and no driving unseen.
    _watch() {
      this._seen?.disconnect();
      const box = this.shadowRoot?.querySelector(".c-video");
      if (!box || !this.isConnected) return;
      this._seen = new IntersectionObserver((e) => { if (!e[e.length - 1].isIntersecting) this._leave(); });
      this._seen.observe(box);
    }
    _leave() { this._release(); this._videoOff(); }

    _ids() {
      return [this._config.entity, this._id("sensor", "state"), this._id("sensor", "battery_level"), this._id("sensor", "self_wash_base_status"),
        this._id("switch", "video_fill_light_auto"), this._id("number", "video_fill_light"), this._camera()].filter(Boolean);
    }

    // The `camera` option, else the generic camera the user made for the robot (docs/DASHBOARD.md).
    _camera() {
      if (this._config.camera) return this._config.camera;
      const all = Object.values(this._hass?.entities || {}).filter((e) => e.platform === "generic" && e.entity_id?.startsWith("camera."));
      const mova = all.filter((e) => /mova/i.test(`${e.entity_id} ${this._st(e.entity_id)?.attributes.friendly_name}`));
      return (mova.length ? mova : all).length === 1 ? (mova[0] || all[0]).entity_id : null;
    }

    // Why the robot cannot be driven now, or "". The add-on refuses the same cases.
    _blocked() {
      const vac = this._st(this._config.entity), state = this._st(this._id("sensor", "state"))?.state;
      const wash = this._st(this._id("sensor", "self_wash_base_status"))?.state;
      if (vac.state === "unavailable") return "The robot is offline";
      if (vac.state === "error") return "The robot reports an error";
      if (wash === "drying") return "The station is drying the mop";
      if (wash === "washing" || wash === "clean_add_water") return "The station is washing the mop";
      const driving = Date.now() - (this._moved || 0) < 8000; // the robot's states follow a drive one by one, so "cleaning" may come first
      if (vac.state === "cleaning" && state !== "remote_control" && !driving) return "Pause or stop the clean to drive";
      if (vac.state === "returning") return "Stop the robot to drive";
      return "";
    }

    _toast(message) { this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message } })); }
    _service(domain, service, data) {
      return Promise.resolve(this._hass.callService(domain, service, data)).catch((err) => this._toast(`${domain}.${service} failed: ${err?.message || err}`));
    }

    // --- driving
    _step(velocity, rotation) {
      if (velocity || rotation) this._moved = Date.now();
      return this._service("vacuum", "send_command", { entity_id: this._config.entity, command: "remote_control_move_step", params: { rotation, velocity } });
    }

    // x to the right and y forward, -1..1. The robot needs the command again and again; silence stops it (add-on: 2.5 s).
    _drive(x, y) {
      const axis = (n) => (Math.abs(n) < DRIVE.dead ? 0 : Math.max(-1, Math.min(1, n)));
      const velocity = Math.round(axis(y) * DRIVE.velocity), rotation = Math.round(-axis(x) * DRIVE.rotation) || 0; // positive turns left
      if (this._blocked() || (!velocity && !rotation)) { this._halt(); return; }
      const first = !this._want;
      this._want = { velocity, rotation };
      if (!first) return;
      clearTimeout(this._again);
      let open = 0; // calls Home Assistant has not answered: on a slow link, skip rather than queue old moves
      const tick = () => {
        if (open > 1) return;
        open += 1;
        this._step(this._want.velocity, this._want.rotation).finally(() => { open -= 1; });
      };
      tick();
      this._timer = setInterval(tick, DRIVE.every);
    }

    _halt() {
      if (!this._want) return;
      this._want = null;
      clearInterval(this._timer);
      this._step(0, 0);
      // Once more: the add-on before 0.3.26 drops a stop within a second of the last one.
      this._again = setTimeout(() => { if (!this._want) this._step(0, 0); }, 1100);
    }

    _knob(x, y) {
      const knob = this.shadowRoot.querySelector(".c-knob");
      if (knob) knob.style.transform = `translate(${x * 100}%, ${-y * 100}%)`;
    }
    _release() {
      this._pointer = null;
      this._keys.clear();
      this._halt();
      if (this.shadowRoot) this._knob(0, 0);
    }

    _pad(pad) {
      const move = (e) => {
        const r = pad.getBoundingClientRect(), reach = r.width / 2 * 0.62;
        let x = (e.clientX - r.left - r.width / 2) / reach, y = -(e.clientY - r.top - r.height / 2) / reach;
        const far = Math.hypot(x, y);
        if (far > 1) { x /= far; y /= far; }
        this._knob(x, y);
        this._drive(x, y);
      };
      pad.addEventListener("pointerdown", (e) => {
        if (this._pointer != null || e.button || pad.getAttribute("aria-disabled") === "true") return;
        this._pointer = e.pointerId;
        pad.setPointerCapture(e.pointerId);
        pad.focus({ preventScroll: true });
        move(e);
      });
      pad.addEventListener("pointermove", (e) => { if (e.pointerId === this._pointer) move(e); });
      for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) {
        pad.addEventListener(end, (e) => { if (e.pointerId === this._pointer) this._release(); });
      }
      pad.addEventListener("contextmenu", (e) => e.preventDefault());
      const keys = () => {
        const on = (k) => (this._keys.has(k) ? 1 : 0), x = on("ArrowRight") - on("ArrowLeft"), y = on("ArrowUp") - on("ArrowDown");
        this._knob(x * 0.7, y * 0.7);
        this._drive(x * 0.7, y * 0.7);
      };
      pad.addEventListener("keydown", (e) => {
        if (!/^Arrow/.test(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat || pad.getAttribute("aria-disabled") === "true") return;
        this._keys.add(e.key);
        keys();
      });
      pad.addEventListener("keyup", (e) => { if (this._keys.delete(e.key)) keys(); });
      pad.addEventListener("blur", () => this._release());
    }

    // --- video: straight from the add-on where that is possible, else Home Assistant's own (seconds behind)
    _direct() { return !!(MediaSourceKind && this._hass?.user?.is_admin && this._hass.callWS); }

    async _videoOn() {
      if (this._video || this._loading) return;
      const mine = this._loading = new AbortController(), now = () => this._loading === mine || this._live === mine;
      this._render();
      let video = null, message = "";
      if (this._direct() && await findEditor(this._hass)) {
        if (!now()) return;
        video = document.createElement("video");
        video.playsInline = video.autoplay = video.muted = true;
        video.addEventListener("loadeddata", () => { if (now()) { this._loading = null; this._live = mine; this._render(); } });
        this._show(video);
        const asked = performance.now();
        try {
          const res = await addonFetch(this._hass, "api/live/rt.flv", { signal: mine.signal });
          if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);
          await playLive(video, res, mine.signal, this._stats = { asked });
          message = "The video ended. Start it again.";
        } catch (err) {
          message = `No live video: ${err?.message || err}`;
        }
        if (!now()) return; // closed by the user
        this._videoOff();
        this._toast(message);
        return;
      }
      try {
        const camera = this._camera(), helpers = camera && await window.loadCardHelpers();
        if (!now()) return;
        if (!camera) throw new Error("set the live camera in this card's options");
        video = helpers.createCardElement({ type: "picture-entity", entity: camera, camera_view: "live", aspect_ratio: "9:5",
          show_name: false, show_state: false, tap_action: { action: "none" }, hold_action: { action: "none" } });
        video.hass = this._hass;
        this._show(video);
        this._live = mine;
      } catch (err) {
        this._toast(`No live video: ${err?.message || err}`);
      }
      this._loading = null;
      this._render();
    }
    _show(video) {
      this._video = video;
      this.shadowRoot.querySelector(".c-live").replaceChildren(video);
    }
    // A tap on the picture shows where its delay comes from.
    _measure() {
      const out = this.shadowRoot.querySelector(".c-stats");
      clearInterval(this._measuring);
      out.hidden = !out.hidden || !this._live;
      if (out.hidden) return;
      const s = (ms) => `${(ms / 1000).toFixed(1)} s`;
      const draw = () => {
        const video = this._video, x = this._stats;
        if (video?.localName !== "video" || !x?.begun) { out.textContent = "Route: Home Assistant's camera (slow)"; return; }
        const ranges = video.buffered, time = performance.now() - x.begun;
        out.textContent = ["Route: direct from the add-on",
          `Waiting in the card: ${ranges.length ? s((ranges.end(ranges.length - 1) - video.currentTime) * 1000) : "?"}`,
          `Late on the way: ${s(x.best - x.lead)}`, `Backlog at the start: ${s(x.best)}`, `First picture after: ${s(x.begun - x.asked)}`,
          `${(x.frames * 1000 / time).toFixed(1)} pictures/s, ${Math.round(x.bytes * 8 / time)} kbit/s`,
          `Robot clock: ${x.first} → ${x.stamp} (${s(x.stamp - x.first)} in ${s(time)})`].join("\n");
      };
      draw();
      this._measuring = setInterval(draw, 500);
    }
    _videoOff() {
      clearInterval(this._measuring);
      const stats = this.shadowRoot?.querySelector(".c-stats");
      if (stats) stats.hidden = true;
      const open = this._live || this._loading;
      this._live = this._loading = null;
      open?.abort();
      if (!open && !this._video) return;
      this._video?.remove();
      this._video = null;
      this._render();
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      const entity_id = this._config.entity, auto = this._id("switch", "video_fill_light_auto");
      switch (el.dataset.action) {
        case "video": if (this._video || this._loading) this._videoOff(); else this._videoOn(); break;
        case "measure": this._measure(); break;
        case "stop": this._release(); this._service("vacuum", "stop", { entity_id }); break;
        case "dock": this._release(); this._service("vacuum", "return_to_base", { entity_id }); break;
        case "find": this._service("vacuum", "locate", { entity_id }); break;
        case "light": this._service("switch", el.classList.contains("on") ? "turn_off" : "turn_on", { entity_id: auto }); break;
        default: super._onClick(e);
      }
    }

    _render() {
      const root = this.shadowRoot;
      if (!root || !this._config) return;
      const vac = this._hass && this._st(this._config.entity), style = `<style>${STYLE}${CONTROL_STYLE}</style>`;
      if (!vac) {
        this._release();
        this._built = false;
        paint(root, `${style}<ha-card>${this._hass ? `<div class="pad warn">Entity not found: ${esc(this._config.entity)}</div>` : `<div class="pad">Loading…</div>`}</ha-card>`);
        return;
      }
      const name = this._config.title ?? "Control";
      if (!this._built) {
        this._built = true;
        paint(root, `${style}<ha-card>
          <div class="head"><div class="title"><span class="name"></span></div></div>
          <div class="status"><div class="big"></div><div class="sub"><span class="when"></span></div></div>
          <div class="c-video"><div class="c-live" data-action="measure"></div><div class="c-stats" hidden></div><button class="c-start" data-action="video"></button>
            <button class="c-end" data-action="video" aria-label="Stop the video" title="Stop the video">${icon("close", 20)}</button></div>
          <div class="c-pad" tabindex="0" role="application" aria-label="Joystick: drag, or hold the arrow keys, to drive">
            ${["up", "right", "down", "left"].map((d) => `<span class="c-dir ${d}">${icon("chevron", 24)}</span>`).join("")}<span class="c-knob"></span></div>
          <div class="actions">
            <button class="big-btn" data-action="stop">${icon("stop")}<span>Stop</span></button>
            <button class="big-btn" data-action="dock">${icon("dock")}<span>Dock</span></button>
            <button class="big-btn" data-action="find">${icon("speaker")}<span>Find</span></button></div>
          <div class="c-light"><div class="toggle-row"><span>Automatic camera light</span><button class="switch" role="switch" data-action="light" aria-label="Automatic camera light"><span></span></button></div>
            <label class="toggle-row"><span>Brightness</span><input type="range" min="40" max="100" aria-label="Camera light brightness"></label></div>
        </ha-card>`);
        this._pad(root.querySelector(".c-pad"));
        root.querySelector(".c-light input").addEventListener("change", (e) =>
          this._service("number", "set_value", { entity_id: this._id("number", "video_fill_light"), value: Number(e.target.value) }));
        this._watch();
      }
      const q = (s) => root.querySelector(s), blocked = this._blocked(), camera = this._camera(), cam = camera && this._st(camera);
      if (blocked) this._release();
      const battery = this._st(this._id("sensor", "battery_level"));
      q(".head").hidden = !name;
      q(".name").textContent = name;
      q(".big").textContent = blocked ? pretty(vac.state) : "Ready to drive";
      q(".when").textContent = [blocked || "Let go of the joystick to stop", usable(battery) ? `${battery.state}%` : ""].filter(Boolean).join(" · ");
      q(".c-pad").setAttribute("aria-disabled", String(!!blocked));
      const why = this._direct() ? "" : !camera ? "Set the live camera in this card's options" : !cam ? `Camera not found: ${camera}` : "";
      const start = q(".c-start"), text = why || (this._loading ? "Opening…" : "Start video");
      start.hidden = !!this._live;
      start.disabled = !!why || !!this._loading;
      if (start.dataset.text !== text) {
        start.dataset.text = text;
        start.innerHTML = `${this._loading ? SPINNER : icon(why ? "alert" : "play", 28)}<span>${esc(text)}</span>`;
      }
      q(".c-end").hidden = !this._live && !this._loading;
      q('[data-action="stop"]').disabled = q('[data-action="find"]').disabled = vac.state === "unavailable";
      q('[data-action="dock"]').disabled = ["docked", "returning", "unavailable"].includes(vac.state);
      const auto = this._st(this._id("switch", "video_fill_light_auto")), level = this._st(this._id("number", "video_fill_light"));
      q(".c-light").hidden = !this._live || !usable(auto); // the robot has the light only during live video
      q(".c-light .switch").classList.toggle("on", auto?.state === "on");
      q(".c-light .switch").setAttribute("aria-checked", String(auto?.state === "on"));
      q(".c-light label").hidden = !usable(level);
      const range = q(".c-light input");
      if (usable(level) && root.activeElement !== range) range.value = level.state;
    }
  }

  const CONTROL_STYLE = `
    [hidden] { display: none !important; }
    .c-video { position: relative; margin-top: 18px; aspect-ratio: 9 / 5; border-radius: 16px; overflow: hidden; background: #16181b; color: #fff; }
    .c-live { position: absolute; inset: 0; --ha-card-border-radius: 0; --ha-card-border-width: 0; --ha-card-box-shadow: none; --ha-card-background: transparent; }
    .c-live video { display: block; width: 100%; height: 100%; object-fit: contain; }
    .c-stats { position: absolute; left: 8px; top: 8px; padding: 8px 10px; border-radius: 10px; white-space: pre-line; font-size: 12px; line-height: 1.45;
               color: #fff; background: rgba(0,0,0,.65); pointer-events: none; font-variant-numeric: tabular-nums; }
    .c-start { all: unset; box-sizing: border-box; position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
               padding: 16px; text-align: center; cursor: pointer; font-size: 15px; font-weight: 500; }
    .c-start:disabled { cursor: default; opacity: .75; }
    .c-start:focus-visible { outline: 2px solid var(--mvc-accent); outline-offset: -4px; border-radius: 16px; }
    .c-end { all: unset; position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; cursor: pointer;
             line-height: 0; color: #fff; background: rgba(0,0,0,.5); }
    .c-end:focus-visible { outline: 2px solid #fff; }
    .c-pad { position: relative; width: 190px; height: 190px; margin: 20px auto 0; border-radius: 50%; background: var(--mvc-btn-bg); cursor: grab;
             touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .c-pad:active { cursor: grabbing; }
    .c-pad:focus-visible { outline: 2px solid var(--mvc-accent); outline-offset: 3px; }
    .c-pad[aria-disabled="true"] { opacity: .45; cursor: default; }
    .c-knob { position: absolute; left: 50%; top: 50%; width: 60px; height: 60px; margin: -30px; border-radius: 50%; background: var(--mvc-accent); box-shadow: 0 2px 8px rgba(0,0,0,.25); pointer-events: none; }
    .c-dir { position: absolute; line-height: 0; color: var(--mvc-muted); pointer-events: none; }
    .c-dir.up { top: 10px; left: 83px; transform: rotate(180deg); } .c-dir.down { bottom: 10px; left: 83px; }
    .c-dir.left { left: 10px; top: 83px; transform: rotate(90deg); } .c-dir.right { right: 10px; top: 83px; transform: rotate(-90deg); }
    .c-light { display: flex; flex-direction: column; gap: 14px; margin-top: 18px; padding: 14px 16px; border-radius: 16px; background: var(--mvc-btn-bg); }
    .c-light .toggle-row { display: flex; gap: 16px; } .c-light input { flex: 1; min-width: 0; max-width: 60%; accent-color: var(--mvc-accent); }
    .actions .big-btn { min-width: 0; padding: 0 8px; } .actions .big-btn:disabled { opacity: .45; cursor: default; }
  `;

  const PAGES = { // `cards` option: [element, button text, icon]
    cleaning: ["mova-vacuum-card", "Cleaning", "robot"],
    station: ["mova-station-card", "Station", "dock"],
    history: ["mova-history-card", "History", "clock"],
    settings: ["mova-settings-card", "Settings", "tune"],
    control: ["mova-control-card", "Control", "joystick"],
  };

  // The cards one at a time in one frame: swipe sideways or press a button. All pages are as tall as the tallest, so
  // the dashboard below does not jump; the history fills that height and scrolls.
  class MovaSwipeCard extends HTMLElement {
    static getStubConfig(hass) { return { ...MovaVacuumCard.getStubConfig(hass), cards: Object.keys(PAGES) }; }

    static getConfigForm() {
      return {
        schema: [
          { name: "entity", required: true, selector: { entity: { domain: "vacuum" } } },
          { name: "cards", selector: { select: { multiple: true, reorder: true, mode: "dropdown",
            options: Object.entries(PAGES).map(([value, [, label]]) => ({ value, label })) } } },
          { name: "camera", selector: { entity: { domain: "camera" } } },
        ],
        computeLabel: (s) => ({ entity: "Vacuum", cards: "Cards, in this order", camera: "Live camera, for the control page" })[s.name],
      };
    }

    setConfig(config) {
      const { title, type, cards, ...rest } = config || {};
      const keys = cards === undefined || (Array.isArray(cards) && !cards.length) ? Object.keys(PAGES) : cards;
      if (!Array.isArray(keys) || keys.some((k) => !Object.hasOwn(PAGES, k)) || new Set(keys).size !== keys.length) {
        throw new Error(`'cards' is a list of ${Object.keys(PAGES).join(", ")}, each at most once`);
      }
      if (!this.shadowRoot) this._build();
      if (this._keys?.join() !== keys.join()) this._fill(keys);
      for (const card of this._cards) card.setConfig({ ...rest, title: "", fill: true });
    }

    _build() {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${SWIPE_STYLE}</style>
        <ha-card><div class="bar" role="tablist"></div><div class="track"></div></ha-card>`;
      this._bar = this.shadowRoot.querySelector(".bar");
      this._track = this.shadowRoot.querySelector(".track");
      this._bar.addEventListener("click", (e) => {
        const tab = e.target.closest("button");
        if (tab) this._go([...this._bar.children].indexOf(tab));
      });
      this._bar.addEventListener("keydown", (e) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        const tab = step && this._bar.children[this._page + step];
        if (!tab) return;
        e.preventDefault();
        this._go(this._page + step);
        tab.focus();
      });
      this._track.addEventListener("scroll", () => {
        clearTimeout(this._settle);
        this._settle = setTimeout(() => { this._going = false; this._follow(); }, 150);
        if (!this._going) this._follow();
      }, { passive: true });
      new ResizeObserver(() => this._stay()).observe(this._track);
    }

    _fill(keys) {
      const current = this._keys?.[this._page];
      this._keys = keys;
      this._cards = keys.map((k) => document.createElement(PAGES[k][0]));
      this._bar.hidden = keys.length < 2;
      this._bar.innerHTML = keys.map((k) => `<button type="button" role="tab">${icon(PAGES[k][2], 20)}<span>${PAGES[k][1]}</span></button>`).join("");
      this._track.replaceChildren(...this._cards.map((card, i) => {
        const page = document.createElement("div");
        page.className = "page";
        page.setAttribute("role", "tabpanel");
        page.setAttribute("aria-label", PAGES[keys[i]][1]);
        card.toggleAttribute("fill", true);
        if (this._hass) card.hass = this._hass;
        page.append(card);
        return page;
      }));
      this._show(Math.max(0, keys.indexOf(current)));
      this._stay();
    }

    // Marks page `i` as the current one; the others cannot be reached by keyboard or screen reader.
    _show(i) {
      this._page = i;
      [...this._bar.children].forEach((tab, n) => { tab.setAttribute("aria-selected", n === i); tab.tabIndex = n === i ? 0 : -1; });
      [...this._track.children].forEach((page, n) => { page.inert = n !== i; });
    }

    _go(i) {
      if (i === this._page) return;
      this._going = true; // the buttons do not light up for the pages in between
      this._show(i);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this._track.scrollTo({ left: i * this._track.clientWidth, behavior: calm ? "instant" : "smooth" });
    }

    // After a swipe: the page that is mostly in view.
    _follow() {
      const w = this._track.clientWidth;
      if (!w || w !== this._width) return; // resized: _stay() puts the page back
      const i = Math.min(this._keys.length - 1, Math.max(0, Math.round(this._track.scrollLeft / w)));
      if (i !== this._page) this._show(i);
    }

    // Keeps the page when the width changes or HA moves the card.
    _stay() {
      this._width = this._track.clientWidth;
      if (this._width) this._track.scrollTo({ left: this._page * this._width, behavior: "instant" });
    }

    connectedCallback() { if (this._track) requestAnimationFrame(() => this._stay()); }
    set hass(hass) { this._hass = hass; for (const card of this._cards || []) card.hass = hass; }
    getCardSize() { return 10; }
  }

  const SWIPE_STYLE = `
    :host { display: block; }
    ha-card { overflow: hidden; color: var(--primary-text-color, #1c1c1c); }
    .bar { display: flex; gap: 4px; margin: 12px 12px 0; padding: 4px; border-radius: 14px; background: var(--secondary-background-color, #f1f1f1); }
    .bar[hidden] { display: none; }
    .bar { container-type: inline-size; }
    .bar button { all: unset; box-sizing: border-box; flex: 1 1 0; min-width: 0; min-height: 40px; display: flex; align-items: center; justify-content: center; gap: 6px;
                  padding: 4px 6px; border-radius: 10px; cursor: pointer; font-size: 15px; color: var(--secondary-text-color, #6b6b6b); transition: background .2s, color .2s; }
    .bar svg { flex: none; }
    .bar span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .bar button[aria-selected="true"] { background: var(--card-background-color, #fff); color: var(--primary-text-color, #1c1c1c); font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,.15); }
    @container (max-width: 440px) { .bar button:first-child:nth-last-child(n + 4), .bar button:first-child:nth-last-child(n + 4) ~ button { flex-direction: column; gap: 2px; font-size: 12px; padding: 6px 2px; } }
    .bar button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); }
    .track { display: flex; direction: ltr; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none; }
    .track::-webkit-scrollbar { display: none; }
    .page { flex: 0 0 100%; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); scroll-snap-align: start; scroll-snap-stop: always;
            --ha-card-background: none; --ha-card-box-shadow: none; --ha-card-border-width: 0; --ha-card-border-radius: 0; }
  `;

  if (!customElements.get("mova-overview-card")) customElements.define("mova-overview-card", MovaOverviewCard);
  if (!customElements.get("mova-vacuum-card")) customElements.define("mova-vacuum-card", MovaVacuumCard);
  if (!customElements.get("mova-station-card")) customElements.define("mova-station-card", MovaStationCard);
  if (!customElements.get("mova-history-card")) customElements.define("mova-history-card", MovaHistoryCard);
  if (!customElements.get("mova-swipe-card")) customElements.define("mova-swipe-card", MovaSwipeCard);
  if (!customElements.get("mova-settings-card")) customElements.define("mova-settings-card", MovaSettingsCard);
  if (!customElements.get("mova-control-card")) customElements.define("mova-control-card", MovaControlCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "mova-control-card")) {
    window.customCards.push({ type: "mova-control-card", name: "MOVA control", description: "Live video and a joystick to drive the robot (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-vacuum-card")) {
    window.customCards.push({ type: "mova-vacuum-card", name: "MOVA vacuum", description: "Clean rooms, pick mode and intensities (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-station-card")) {
    window.customCards.push({ type: "mova-station-card", name: "MOVA station", description: "Water tanks, dust bag, detergent and the station's actions (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-history-card")) {
    window.customCards.push({ type: "mova-history-card", name: "MOVA history", description: "The last cleans and the robot's totals (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-overview-card")) {
    window.customCards.push({ type: "mova-overview-card", name: "MOVA overview", description: "Cleaning and station with the history beside them (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-settings-card")) {
    window.customCards.push({ type: "mova-settings-card", name: "MOVA settings", description: "Scheduled cleans and the robot's settings (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-swipe-card")) {
    window.customCards.push({ type: "mova-swipe-card", name: "MOVA swipe", description: "Cleaning, station, history, settings and control in one card, to swipe or switch by button (MOVA Local)." });
  }
  console.info(`%c MOVA-VACUUM-CARD %c ${VERSION} `, "background:#222;color:#fff", "");
})();
