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
    track: '<path d="M6 19c0-3 3-4 6-4s6-1 6-4-3-4-6-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="0.1 3.6"/><circle cx="6" cy="19" r="2" fill="currentColor"/><circle cx="12" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/>',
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
  };
  const optIcon = (key, opt) => `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">${OPT_ICONS[`${key}.${opt}`] || ""}</svg>`;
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

  class MovaVacuumCard extends HTMLElement {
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
      try { this._track = localStorage.getItem("mova-vacuum-card-track") !== "off"; } catch (_) { this._track = true; }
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
      const sig = this._signature();
      if (sig !== this._sig) {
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
      const running = ["cleaning", "paused", "returning"].includes(vac.state);
      const cur = vac.attributes.current_segment;
      const lit = new Set(running ? (cur != null ? [cur] : []) : this._rooms);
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
          `<span class="rlabel ${lit.has(p.id) ? "on" : ""}" style="left:${(p.px / mask.w) * 100}%;top:${(p.py / mask.h) * 100}%">${esc(p.name)}</span>`).join("");
      }
    }

    // The robot's track (camera attribute `path`: lines of robot mm) and, away from the dock, the robot itself.
    _drawTrack(f, w, h, vac) {
      const svg = this.shadowRoot.querySelector("svg.trail");
      if (!svg) return;
      const attrs = this._st(this._id("camera", "map"))?.attributes || {};
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("preserveAspectRatio", "none");
      let out = "";
      if (this._track && Array.isArray(attrs.path)) {
        for (const ln of attrs.path) {
          if (!Array.isArray(ln) || ln.length < 4) continue;
          const pts = [];
          for (let i = 0; i + 1 < ln.length; i += 2) pts.push(f(ln[i], ln[i + 1]).map((v) => v.toFixed(1)).join(","));
          out += `<polyline points="${pts.join(" ")}"/>`;
        }
      }
      const pos = attrs.vacuum_position;
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) && vac.state !== "docked") {
        const [x, y] = f(pos.x, pos.y);
        out += `<circle class="bot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(Math.max(w, h) / 70).toFixed(1)}"/>`;
      }
      svg.innerHTML = out;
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
      const entity_id = this._config.entity;
      const known = new Set(this._mapRooms().map(([id]) => id));
      const segments = this._rooms.filter((id) => known.has(id));
      if (!segments.length) {
        this._call("vacuum", "start", { entity_id });
        return;
      }
      const params = { segments };
      if (this._repeats > 1) params.repeats = this._repeats;
      this._call("vacuum", "send_command", { entity_id, command: "clean_segment", params });
      this._rooms = [];
      this._repeats = 1;
      this._render();
    }

    _onClick(e) {
      const el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      const entity_id = this._config.entity;
      switch (el.dataset.action) {
        case "start": this._start(); break;
        case "resume": this._call("vacuum", "start", { entity_id }); break;
        case "room": {
          const id = Number(el.dataset.room);
          this._rooms = this._rooms.includes(id) ? this._rooms.filter((r) => r !== id) : [...this._rooms, id];
          this._render();
          break;
        }
        case "map": {
          const id = this._roomAt(e, el);
          const vac = this._st(this._config.entity);
          if (id == null || ["cleaning", "paused", "returning", "unavailable"].includes(vac?.state)) break;
          this._rooms = this._rooms.includes(id) ? this._rooms.filter((r) => r !== id) : [...this._rooms, id];
          this._render();
          break;
        }
        case "rooms-clear": this._rooms = []; this._render(); break;
        case "track":
          this._track = !this._track;
          try { localStorage.setItem("mova-vacuum-card-track", this._track ? "on" : "off"); } catch (_) { /* private mode */ }
          this._render();
          break;
        case "repeats": this._repeats = Math.min(3, Math.max(1, this._repeats + Number(el.dataset.step))); this._render(); break;
        case "pause": this._call("vacuum", "pause", { entity_id }); break;
        case "open": this._modal = el.dataset.modal; this._render(); break;
        case "close": this._modal = null; this._render(); break;
        case "stop-here": this._modal = null; this._render(); this._call("vacuum", "stop", { entity_id }); break;
        case "stop-dock": this._modal = null; this._render(); this._call("vacuum", "return_to_base", { entity_id }); break;
        case "genius": {
          const want = el.dataset.option;
          const cur = this._option(this._st(this._config.entity), "cleangenius");
          if (want === "off" ? cur !== "off" : cur === "off" || !cur) {
            this._call("select", "select_option", { entity_id: this._id("select", "cleangenius"), option: want });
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
          if (option !== m) this._call("select", "select_option", { entity_id: this._id("select", "cleaning_mode"), option });
          break;
        }
        case "select":
          this._call("select", "select_option", { entity_id: this._id("select", el.dataset.key), option: el.dataset.option });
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
        this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="pad">Loading…</div></ha-card>`;
        return;
      }
      const vac = this._st(this._config.entity);
      if (!vac) {
        this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="pad warn">Entity not found: ${esc(this._config.entity)}</div></ha-card>`;
        return;
      }
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>
        ${this._header(vac)}
        ${this._hero(vac)}
        ${this._actions(vac)}
      </ha-card>
      ${this._modalHtml(vac)}`;
      this._decorateMap(vac);
    }

    _header(vac) {
      const hass = this._hass;
      const name = this._config.title || vac.attributes.friendly_name || this._prefix;
      const entry = hass.entities?.[this._config.entity];
      const deviceArea = entry?.device_id && hass.devices?.[entry.device_id]?.area_id;
      const area = hass.areas?.[entry?.area_id || deviceArea]?.name || "";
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
        <div class="head">
          <button class="title" data-action="more-info">
            ${area ? `<span class="area">${esc(area)}</span>` : ""}
            <span class="name">${esc(name)}</span>
          </button>
        </div>
        <div class="status">
          <div class="big">${esc(status)}</div>
          <div class="sub">
            <span class="when">${esc([detailText, ago(vac.last_changed)].filter(Boolean).join(" · "))}</span>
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
      if (busy && usable(room)) badges.push(esc(room.state));
      const badge = badges.length ? `<div class="badge">${badges.join(" · ")}</div>` : "";
      if (this._config.show_map && usable(map) && map.attributes.entity_picture) {
        const sep = map.attributes.entity_picture.includes("?") ? "&" : "?";
        const src = `${map.attributes.entity_picture}${sep}v=${encodeURIComponent(map.attributes.updated_at || "")}`;
        const smooth = this._smooth?.src === src && this._smooth.url; // already smoothed: no flash of the square map
        const path = Array.isArray(map.attributes.path) && map.attributes.path.length;
        const running = ["cleaning", "paused", "returning"].includes(vac.state);
        const trackBtn = path ? `<button class="trackbtn ${this._track ? "on" : ""}" data-action="track" aria-pressed="${this._track}"
            title="${this._track ? "Hide" : "Show"} the track of the ${running ? "current" : "last"} clean">${icon("track", 20)}</button>` : "";
        const tools = trackBtn ? `<div class="maptools">${trackBtn}</div>` : "";
        return `<div class="hero map">${tools}<div class="map-wrap" data-action="map">
            <img id="mapimg" src="${esc(smooth || src)}" ${smooth ? `data-orig="${esc(src)}"` : ""} alt="Floor plan"><div class="hl"></div><div class="pick"></div><svg class="trail" aria-hidden="true"></svg><div class="labels"></div></div>${badge}</div>`;
      }
      return `<div class="hero">${ROBOT_SVG}${badge}</div>`;
    }

    _actions(vac) {
      const s = vac.state;
      const off = s === "unavailable";
      const running = ["cleaning", "paused"].includes(s);
      if (running) {
        const paused = s === "paused";
        return `${this._progressRooms(vac)}<div class="actions">
          <button class="big-btn" data-action="${paused ? "resume" : "pause"}">${icon(paused ? "play" : "pause")}<span>${paused ? "Resume" : "Pause"}</span></button>
          <button class="big-btn" data-action="open" data-modal="stop">${icon("stop")}<span>Stop</span></button>
        </div>`;
      }
      const all = this._mapRooms();
      const names = new Map(all);
      this._rooms = this._rooms.filter((id) => names.has(id));
      const n = this._rooms.length;
      const label = n ? `Clean ${n} room${n === 1 ? "" : "s"}` : "Clean everywhere";
      const summary = n
        ? `<div class="selection">${esc(this._rooms.map((id) => names.get(id)).join(", "))}${this._repeats > 1 ? ` · ${this._repeats}×` : ""}
            <button class="clear" data-action="rooms-clear" aria-label="Clear room selection">${icon("close", 14)}</button></div>`
        : all.length ? `<div class="selection hint">Tap rooms on the map to clean only those</div>` : "";
      return `${summary}<div class="actions">
        <button class="big-btn sq" data-action="open" data-modal="settings" ${off ? "disabled" : ""} title="Settings" aria-label="Settings">${icon("tune")}</button>
        <button class="big-btn primary" data-action="start" ${off ? "disabled" : ""}>${icon("play")}<span>${label}</span></button>
      </div>`;
    }

    _progressRooms(vac) {
      const map = this._st(this._id("camera", "map"))?.attributes || {};
      const done = new Set(map.completed_segments || vac.attributes.completed_segments || []);
      const todo = map.pending_segments || [];
      const cur = vac.attributes.current_segment;
      const names = new Map(this._mapRooms());
      const ids = [...new Set([...done, ...(cur != null ? [cur] : []), ...todo])].filter((id) => names.has(id));
      if (!ids.length) return "";
      return `<div class="pills">${ids.map((id) => `<span class="pill ${done.has(id) ? "done" : ""} ${id === cur ? "cur" : ""}">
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
      const st = this._st(this._id("select", key));
      if (usable(st)) return st.state;
      const attr = vac.attributes[key];
      return typeof attr === "string" ? attr.toLowerCase().replace(/ /g, "_") : null;
    }

    _settings(vac) {
      if (vac.state === "unavailable") return "";
      const genius = this._option(vac, "cleangenius");
      const geniusOn = !!genius && genius !== "off";
      const geniusSt = this._st(this._id("select", "cleangenius"));
      const geniusLive = usable(geniusSt);
      const mode = this._option(vac, "cleaning_mode");
      const running = ["cleaning", "paused", "returning"].includes(vac.state);
      const tabs = `<div class="seg tabs ${geniusLive ? "" : "ro"}">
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
          <div class="opts ${live ? "" : "ro"}">${items}</div></div>`;
      };
      const slider = (key) => {
        const { st, live, cur } = rowState(key);
        if (!st) return "";
        const opts = this._opts(st, key);
        const idx = Math.max(0, opts.findIndex(([o]) => o === cur));
        const pct = (idx / (opts.length - 1)) * 100;
        return `<div class="row"><div class="label">${esc(SELECTS[key].label)}${live ? "" : `<span class="why">${esc(why())}</span>`}</div>
          <div class="slider ${live ? "" : "ro"}">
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
          <div class="opts ${readOnly ? "ro" : ""}">${part("vacuum", "Vacuum", v)}${part("mop", "Mop", mo)}</div>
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
    .title { all: unset; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }
    .area { font-size: 14px; color: var(--mvc-muted); }
    .name { font-size: 20px; font-weight: 500; }
    .status { text-align: center; margin-top: 18px; position: relative; }
    .big { font-size: 44px; line-height: 1.1; font-weight: 400; letter-spacing: -.5px; }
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
    svg.trail .bot { fill: var(--primary-color, #03a9f4); stroke: var(--card-background-color, #fff); stroke-width: 2.5;
                       vector-effect: non-scaling-stroke; }
    .hero.map { flex-direction: column; align-items: center; }
    .maptools { align-self: stretch; display: flex; justify-content: flex-end; margin: -6px 0 6px; }
    .trackbtn { width: 36px; height: 36px; border-radius: 50%; border: 0; display: grid;
                place-items: center; cursor: pointer; color: var(--mvc-fg); opacity: .55; line-height: 0;
                background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent); }
    .trackbtn.on { opacity: 1; color: var(--primary-color, #03a9f4); }
    .badge { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); padding: 4px 12px; border-radius: 999px;
             background: var(--card-background-color, #fff); box-shadow: 0 1px 4px rgba(0,0,0,.15); font-size: 14px; font-weight: 500; white-space: nowrap; }
    .actions, .sheet-buttons { display: flex; gap: 12px; margin-top: 20px; }
    .big-btn { flex: 1; height: 56px; border: none; border-radius: 16px; background: var(--mvc-btn-bg); cursor: pointer;
           display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 500; transition: filter .15s; }
    .big-btn.primary { background: var(--mvc-accent); color: var(--text-primary-color, #fff); }
    .big-btn:hover:not([disabled]) { filter: brightness(.95); }
    .big-btn[disabled] { cursor: default; opacity: .45; }
    .big-btn.sq { flex: 0 0 56px; position: relative; }
    .selection { display: flex; justify-content: center; align-items: center; gap: 6px; margin-top: 14px; color: var(--mvc-muted); font-size: 14px; }
    .selection.hint { font-size: 13px; opacity: .8; }
    .clear { border: none; background: var(--mvc-btn-bg); width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: var(--mvc-muted); }
    .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 16px; }
    .pill { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; background: var(--mvc-btn-bg); font-size: 13px; color: var(--mvc-muted); }
    .pill.done { color: var(--mvc-fg); }
    .pill.cur { background: var(--mvc-accent); color: var(--text-primary-color, #fff); }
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
      const sig = this._signature();
      if (sig !== this._sig) {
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
        this._hass.callService("button", "press", { entity_id: el.dataset.entity }).catch((err) => {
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
        this.shadowRoot.innerHTML = `<style>${STYLE}${STATION_STYLE}</style><ha-card><div class="pad">Loading…</div></ha-card>`;
        return;
      }
      const vac = this._st(this._config.entity);
      if (!vac) {
        this.shadowRoot.innerHTML = `<style>${STYLE}${STATION_STYLE}</style><ha-card><div class="pad warn">Entity not found: ${esc(this._config.entity)}</div></ha-card>`;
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
        return `<button class="big-btn" data-action="press" data-entity="${esc(id)}" ${usable(st) || st.state === "unknown" ? "" : "disabled"}
            title="${usable(st) || st.state === "unknown" ? "" : "Not possible right now"}">${icon(ic)}<span>${esc(label)}</span></button>`;
      }).join("");
      const name = this._config.title || "Station";
      this.shadowRoot.innerHTML = `<style>${STYLE}${STATION_STYLE}</style><ha-card>
        <div class="head"><div class="title"><span class="area">${esc(vac.attributes.friendly_name || this._prefix)}</span>
          <span class="name">${esc(name)}</span></div></div>
        <div class="status">
          <div class="big">${esc(big)}</div>
          <div class="sub"><span class="when">${esc(detail)}</span></div>
          ${warn ? `<div class="error">${icon("alert", 18)}<span>${esc(warn)}</span></div>` : ""}
        </div>
        <div class="hero">${stationSvg(this._drawing(vac))}</div>
        ${pct === null ? "" : `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`}
        <div class="supplies">${supplies}</div>
        ${buttons ? `<div class="actions">${buttons}</div>` : ""}
      </ha-card>`;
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

  if (!customElements.get("mova-vacuum-card")) customElements.define("mova-vacuum-card", MovaVacuumCard);
  if (!customElements.get("mova-station-card")) customElements.define("mova-station-card", MovaStationCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "mova-vacuum-card")) {
    window.customCards.push({ type: "mova-vacuum-card", name: "MOVA vacuum", description: "Clean rooms, pick mode and intensities (MOVA Local)." });
  }
  if (!window.customCards.some((c) => c.type === "mova-station-card")) {
    window.customCards.push({ type: "mova-station-card", name: "MOVA station", description: "Water tanks, dust bag, detergent and the station's actions (MOVA Local)." });
  }
  console.info(`%c MOVA-VACUUM-CARD %c ${VERSION} `, "background:#222;color:#fff", "");
})();
