# PRD — Heatpump Thermostat Card (`heatpump-thermostat-card`)

**Version:** `0.1.0`  
**Status:** Architecture & Plan Review (Revision 3 — Council Hardened)  
**Target Platform:** Home Assistant Lovelace / HACS (Marketplace) Custom Card  
**Local Path:** `/config/projects/HomeAssistant-Marketplace/cards/HA-MP-heatpump-thermostat-card`  
**Target Repository:** `matthijsberg/HA-MP-heatpump-thermostat-card` (Public, Open Source, MIT)

---

## 1. Problem & Goal

Home Assistant's built-in `thermostat` card (`hui-thermostat-card`) has three key limitations for residential air-to-water heat pumps (such as Daikin Altherma via P1P2MQTT):

1. **No Heat Pump Operating States or Sub-States:** It cannot distinguish Domestic Hot Water (DHW) production from space heating (forcing workarounds such as mapping DHW to `fan`), and has no concept of transient sub-states such as **Defrost**, **Backup Heater (BUH)**, or **Low Water Pressure**.
2. **No Hardware Error Decoding:** Heat pump error codes (e.g., Daikin P1P2 hex bytes `0xCB` + `0x20` → `7H-08`) are invisible on the primary thermostat card.
3. **Accidental Mode Switching on Mobile:** Exposed single-tap `climate-hvac-modes` buttons directly below the card cause accidental switches (e.g., tapping `Cool` while scrolling in winter, halting space heating overnight).

**Goal:** Build a zero-runtime-dependency, HACS-ready custom Lovelace card (`custom:heatpump-thermostat-card`) with a Nest-inspired segmented precision dial, a generic open-source core, a built-in `daikin_p1p2` profile, a standalone reusable multilingual Daikin P1P2 error-code library, native Light/Dark theme support, full keyboard/screen-reader accessibility, and a native Home Assistant Visual Card Editor.

---

## 2. Core Design Principles & Visual Contract

### 2.1 Color Grammar: Ring = Mode, Center Temperature = Action

| State | Mode (Segmented Ring) | Action (Center Temp & Status) | Footer / Notes |
|---|---|---|---|
| **Heating (Active)** | Orange active delta (`current -> target_low`) + orange target dot | Orange temp (`18,6°`), `VERWARMEN` | `Outside · Power · Boiler` |
| **Heating (Standby)** | Muted orange mode ring + bright orange target marker | Neutral temp (white on Dark, charcoal on Light), `STAND-BY` | Clearly ON & armed |
| **Cooling (Active)** | Blue active delta (`target_high -> current`) + blue target dot | Blue temp (`25,4°`), `KOELEN` | `Outside · Power · Boiler` |
| **Cooling (Standby)** | Muted blue mode ring + bright blue target marker | Neutral temp, `STAND-BY` | Clearly ON & armed |
| **Range Auto / `heat_cool` (Heating)** | Dual-color ring: orange `<= low`, blue `>= high`, neutral deadband (NO green) | Orange temp (`19,8°`), `VERWARMEN` | Sub-line: `20,5° — 24,5°` (orange/blue) |
| **Range Auto / `heat_cool` (Cooling)** | Dual-color ring: orange `<= low`, blue `>= high`, neutral deadband | Blue temp (`25,4°`), `KOELEN` | Sub-line: `20,5° — 24,5°` |
| **Range Auto / `heat_cool` (Standby)** | Dual-color ring: orange `<= low`, blue `>= high`, neutral deadband | Neutral temp (`21,8°`), `STAND-BY` | No green anywhere |
| **Single-target `auto`** | Neutral-accent mode ring + single setpoint marker | Action color (`orange`/`blue`/`neutral`) | Supports single-setpoint `auto` entities |
| **DHW (Hot Water Active)** | Purple ring on boiler scale (from `dhw_climate` min/max, default `30–60 °C`) | Purple boiler temp (`46,5°`), `HEET WATER`, `Doel 50°` | Footer swaps to `Room 18,6° / 20,5° · Outside · Power` |
| **Off (Space OFF, DHW ON — Summer)** | Fully desaturated grey ring, no setpoint dot | Muted grey temp (`18,6°`), `CV UIT`, subtle purple `Alleen heet water` | Footer keeps clickable `Boiler 51°`; switches to purple DHW dial during boiler runs |
| **Off (All Off — Space OFF, DHW OFF)** | Fully desaturated grey ring, no setpoint dot | Muted grey temp (`18,6°`), `UIT`, `Alles uit` | Footer shows muted `Boiler 51° (uit)` |
| **Space ON, DHW OFF** | Normal Space mode ring | Normal Space action temp | Footer shows muted `Boiler 51° (uit)`; tapping boiler peek shows grey `BOILER UIT` |
| **Defrost (Sub-State)** | **Frost-tipped ticks (Optie A):** primary mode inner base freezing radially to sky-ice/white tips + micro crystal glints + subtle CSS shimmer (disabled under `prefers-reduced-motion`); lighter glacier blue on Light mode | Preserves primary action temp color + icy `DEFROST` pill (snowflake + melt-drop icon) | Layered onto active heating/DHW |
| **Error `[E]`** | Red segmented ring | Red temp + `CODE 7H-08` pill + translated short description | Tap badge opens diagnostic popover (cause, pressure, flow) |
| **Warning `[W]` / Protection `[P]`** | Preserves normal mode ring | Preserves normal action temp + amber `[W]` or icy-amber `[P]` sub-badge (`CODE U4-00`) | Non-blocking alert badge; tap opens diagnostic popover |
| **Unavailable / Unknown** | Desaturated dashed/dim ring | Neutral `—°`, localized `Unavailable` | All write controls disabled; zero console errors |

### 2.2 Deterministic State & Action Resolution Contract

**Action Resolution Order (Single Source of Truth in `src/state/resolver.ts`):**
1. At `setConfig()` time, user-supplied `action_map` merges per canonical key over defaults `{ heating: ['heating'], cooling: ['cooling'], dhw: ['dhw', 'hot_water', 'water_heating'], standby: ['standby', 'idle'], off: ['off'] }`, normalizes YAML 1.1 booleans (`false -> 'off'`, `true -> 'on'`) in both keys and alias lists, trims & lowercases every alias, and compiles a reverse `Map<string, CanonicalAction>` (`alias -> canonicalAction`).
2. If `action_entity` is configured AND its state is not `unknown`/`unavailable`: normalize `state.trim().toLowerCase()` and look up in the reverse alias `Map`. If matched, that value is `resolvedAction`. If unmapped, fall back to step 3.
3. Inspect `climate.attributes.hvac_action`:
   - `'heating'` / `'preheating'` → `'heating'`
   - `'cooling'` → `'cooling'`
   - `'defrosting'` → `'heating'` AND activates `defrost` sub-status automatically
   - `'idle'` / `'drying'` / `'fan'` → `'standby'`
   - `'off'` → `'off'`
4. If neither yields a known action: `'off'` when `climate.state === 'off'`, otherwise `'standby'`.
5. **Enabled-Mode Coercion (Total Precedence Guarantee):** If `resolvedAction === 'off'` while `climate.state !== 'off'`, coerce `resolvedAction` to `'standby'` so the Off visual state is driven **exclusively** by `climate.state === 'off'` (keeping the mode ring armed and controls writable per `TargetSpec`).

**Independent DHW Detection:**
- DHW is active when `resolvedAction === 'dhw'` (even if room `climate.state === 'off'`, because Daikin Altherma can heat the DHW tank while space heating is disabled).

**Visual Precedence Order (100% Total & Exhaustive):**
1. **Unavailable** (primary `climate` entity missing or `unavailable`/`unknown`) → Degraded view (`—°`), controls disabled.
2. **Error `[E]`** (`error.severity === 'error'`) → Red alert ring + error badge + translated short description. (Note: `Warning [W]` and `Protection [P]` do NOT override the mode ring; they render as high-priority sub-status badges.)
3. **DHW Active** (`resolvedAction === 'dhw'`) → Boiler view unless user tapped `Room` in footer to inspect/edit Room (10s override timer).
4. **Off** (`climate.state === 'off'` and DHW not active) → Grey Off view; setpoint wings and ring drag are disabled/inert.
5. **Active Heating / Cooling** (`resolvedAction === 'heating' | 'cooling'`) → Colored mode ring + colored action temp.
6. **Standby** (all remaining enabled-mode states, i.e. `resolvedAction === 'standby'`) → Colored mode ring + neutral center temp.

**Active-Only Sub-Statuses (Rendered only when active; max 2 badges shown in priority order: Error/Warn/Prot > Defrost > BUH > Low Pressure):**
- `defrost`: `defrost_entity` state is `'on'`/`'true'`/`'1'` OR `hvac_action === 'defrosting'`.
- `buh`: `buh_entity` state is `'on'`/`'true'` OR finite numeric `> 0`.
- `low_water_pressure`: `water_pressure_entity` is finite numeric AND normalized pressure in bar `< water_pressure_min` (default `0.8 bar`). Unit normalization: `bar` (×1), `kPa` (÷100), `MPa` (×10), `psi` (×0.0689476). Unknown pressure units skip threshold comparison rather than triggering false alarms.

### 2.3 Target Shape & Climate Capability Resolution (HA Protocol Contract)

Home Assistant separates `TARGET_TEMPERATURE` (bit `1`) and `TARGET_TEMPERATURE_RANGE` (bit `2`), and distinguishes `heat_cool` from `auto`. The resolver computes a single unified `TargetSpec = { writable: boolean; uiKind: 'none' | 'single' | 'single_low' | 'single_high' | 'dual'; servicePayloadKind: 'none' | 'single' | 'range' }` consumed identically by the dial, wing dock, keyboard sliders, and service dispatcher:

- **Feature bits:** `supportsSingle = (features & 1) !== 0`, `supportsRange = (features & 2) !== 0`.
- **Finite attributes:** `hasTemp = Number.isFinite(attr.temperature)`, `hasLow = Number.isFinite(attr.target_temp_low)`, `hasHigh = Number.isFinite(attr.target_temp_high)`.
- **Resolution for controlled entity (`entity` or `dhw_climate`):**
  1. If entity is `unavailable`/`unknown` or `state === 'off'`, OR `(!supportsSingle && !supportsRange)`:
     - `{ writable: false, uiKind: 'none', servicePayloadKind: 'none' }`. Wings and drag are disabled.
  2. If `supportsRange && hasLow && hasHigh && (!supportsSingle || mode === 'heat_cool' || mode === 'auto' || !hasTemp)`:
     - If `mode` is NOT one of `'heat_cool' | 'auto' | 'heat' | 'cool'` (e.g., `'dry'`, `'fan_only'`): `{ writable: false, uiKind: 'none', servicePayloadKind: 'none' }`.
     - Otherwise `writable: true, servicePayloadKind: 'range'` (ALWAYS sends BOTH `target_temp_low` and `target_temp_high` in `climate.set_temperature`, never `temperature`), with `uiKind`:
       - `'dual'` (two orange/blue split wings + two ring handles) when `mode === 'heat_cool' || mode === 'auto'`.
       - `'single_low'` (single orange wing + single handle editing `target_temp_low`, preserving `target_temp_high`) when `mode === 'heat'`.
       - `'single_high'` (single blue wing + single handle editing `target_temp_high`, preserving `target_temp_low`) when `mode === 'cool'`.
  3. Else if `supportsSingle && hasTemp && !(supportsRange && (mode === 'heat_cool' || (mode === 'auto' && (hasLow || hasHigh))))`:
     - `{ writable: true, uiKind: 'single', servicePayloadKind: 'single' }` (sends `{ temperature }` ONLY — never `target_temp_low`/`high`, preventing `ServiceValidationError` in HA Core, and prevents sending `{ temperature }` on a mixed `1|2` entity in `heat_cool`/range-`auto` when range attributes are momentarily null).
  4. Else: `{ writable: false, uiKind: 'none', servicePayloadKind: 'none' }`.

**DHW Control Matrix (`dhw_control: 'toggle' | 'boiler' | 'room'`):**
- `'toggle'` (default): During DHW active, dial shows boiler scale and controls `dhw_climate` (if configured & writable); tapping `Room` in footer toggles dial + controls to Room for 10s (and tapping `Boiler` during CV/Standby peeks `dhw_climate` for 10s). If `dhw_climate` is NOT configured (only `dhw_temp_entity`), boiler view is **strictly read-only** (wings/drag disabled — NEVER writes boiler temperatures to the room entity!).
- `'boiler'`: Always shows/controls `dhw_climate` during DHW (read-only if no `dhw_climate`), no footer room-toggle.
- `'room'`: During DHW active, shows purple DHW status badge & boiler info in footer, while dial and wings remain strictly bound to the Room entity (room scale & room setpoints).

### 2.4 Geometry, Units, Symmetry, Controls & Accessibility

- **Units & Locale Formatting:**
  - `hass.config.unit_system.temperature` (`°C` / `°F`) is the single authoritative unit source for climate bounds, display, step, and service payloads (HA Core normalizes all climate temperatures to `unit_system.temperature`).
  - `min_deadband` is specified in the active system temperature unit (default `1.0` for °C, `2.0` for °F if omitted).
  - Numbers format via `Intl.NumberFormat(resolvedLocale)` (or HA `hass.locale.number_format`), respecting comma vs. dot decimals cleanly.
  - `compressor_entity` (accepting `compressor_rpm_entity` alias) displays its actual `unit_of_measurement` attribute verbatim (never hardcoding `Hz`).
- **Grid & Tick Math (Validated Bounds & Range Constraints):**
  - Reads `min_temp`, `max_temp`, `target_temp_step` from controlled entity attributes (with optional config overrides); defaults to `min: 15, max: 30, step: 0.5` (°C) or `min: 59, max: 86, step: 1` (°F) when absent.
  - Validates `Number.isFinite(min) && Number.isFinite(max) && max > min && step > 0`. Invalid bounds resolve to `writable: false`.
  - Writable values snap strictly to the grid `min + round((v - min) / step) * step`, clamped to `[min, max]`.
  - **Dual-Range Deadband Enforcement (All Range Edits):** `effectiveDeadband = Math.ceil(minDeadband / step - 1e-9) * step`. If `max - min < effectiveDeadband`, range writes are disabled (`writable: false`). Otherwise, EVERY range edit — drag, wing button, keyboard Arrow/Home/End, AND `single_low` / `single_high` edits on range-only entities — preserves the unedited endpoint and derives its feasible grid interval:
    - Editing `low`: `[min, Math.min(max, existingHigh - effectiveDeadband)]`
    - Editing `high`: `[Math.max(min, existingLow + effectiveDeadband), max]`
    - If a derived endpoint's upper bound is less than its lower bound (no feasible grid value exists because the device's current separation is narrower than `effectiveDeadband` near a scale edge), disable writes for **that endpoint only** while keeping the opposite endpoint editable so the user can restore a valid separation.
  - **Visual Tick Decimation:** If `totalSteps = Math.round((max - min) / step) <= 45`, every tick equals 1 writable step (`0.5 °C` → 30 steps / 31 ticks on `15–30 °C`). If `totalSteps > 45` (e.g., HA default `7–35 °C` at `0.5 °C` = 56 steps / 57 ticks), render `drawEvery = Math.ceil(totalSteps / 36)` visually spaced ticks while ALWAYS projecting exact current-temp and setpoint markers at their true angular positions and ALWAYS snapping writes to the real `step`.
- **Exact Vertical Symmetry:** Center temp (`50px`) dead-center at `(cx, cy)`. Status label above and Target line below sit at identical `16px` visual gaps from cap-line and baseline.
- **Sculpted Wing-Pill Dock & Accessibility:**
  - Built with native `<button type="button">` elements with minimum `44×44 px` touch hit areas (via hit-padding without inflating visual chrome) and localized `aria-label`s distinguishing Room vs. Boiler and Heating Low vs. Cooling High (`Verwarm-doel lager`, `Koel-doel hoger`, etc.).
  - Dial exposes accessible `role="slider"` element(s) (`aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `tabindex="0"`) supporting `ArrowUp`/`ArrowRight` (+step), `ArrowDown`/`ArrowLeft` (-step), `Home`/`End` — two sliders in dual-range mode so full operation works without dragging.
  - Mode orb exposes `aria-haspopup="menu"`, `aria-expanded`; foldable popup uses `role="menu"` / `role="menuitemradio"`, traps focus while open, closes via `Escape` (restoring focus to the orb) or outside click checked via `event.composedPath()` (Shadow DOM safe).
  - `confirm_modes` prompt lasts `5000 ms` (and does NOT auto-expire while keyboard-focused), preventing timing traps for assistive-tech users.
  - `aria-live="polite"` visually-hidden region announces state, pending target, confirmation prompts, and hardware errors.
  - `@media (prefers-reduced-motion: reduce)` disables frost shimmer and glow transitions.

---

## 3. Interaction, Gesture Policy & P1P2 Write-Budget Controller

### 3.1 Deterministic Mobile Scroll vs. Ring Drag Policy
- Card root and SVG dial body use `touch-action: pan-y` so vertical mobile scrolling works uninterrupted everywhere on the card.
- `touch-action: none` is restricted **strictly** to the circular grab handle target(s) (`~22px` hit radius centered on each setpoint dot/marker).
- On **touch** (`pointerType === 'touch'`): dragging activates ONLY from a setpoint grab handle (with `setPointerCapture(pointerId)`); tapping random points on the ring does NOT write (eliminating accidental scroll-tap writes — use handle drag or `44px` wing buttons).
- On **mouse/pen** (`pointerType !== 'touch'`): pointerdown anywhere on the ring annulus snaps/drags the nearest handle directly.
- Multi-touch safety: track active `pointerId` and ignore secondary pointers; `pointercancel` discards uncommitted drag state with **zero** service writes.

### 3.2 Optimistic Controller, Entity Ownership, Drag Draft Isolation & P1P2 Debounce
- **Separate Transient `DragDraft` vs. Owned `PendingEdit` (per `entityId`):**
  ```ts
  interface DragDraft {
    pointerId: number;
    entityId: string;
    payloadKind: 'single' | 'range';
    handle: 'temperature' | 'low' | 'high';
    scaleMin: number;
    scaleMax: number;
    step: number;
    draftValue: number;      // Transient only; never mutates PendingEdit until pointerup!
  }

  interface PendingEdit {
    entityId: string;
    payloadKind: 'single' | 'range';
    generation: number;
    temperature?: number;
    targetTempLow?: number;
    targetTempHigh?: number;
    dirty: boolean;          // true until dispatched
    dispatchedAt?: number;   // held up to 12_000ms awaiting slow MQTT/P1P2 echo
  }
  ```
- **Commit, Cancellation & Coalescing Policy (Deterministic):**
  1. **Drag vs. Pre-Existing Tap Edit:** Starting a drag captures `{ pointerId, entityId, scaleMin, scaleMax, step }` into `DragDraft` and pauses (clears timer of) any pending tap debounce for `entityId` WITHOUT overwriting `PendingEdit`.
     - On `pointerup`: merges `DragDraft.draftValue` into `PendingEdit` (for `DragDraft.entityId`), clears `DragDraft`, and compares the **full merged `PendingEdit` payload** (including any pre-drag tap changes) against the last authoritative/dispatched payload: if different, dispatches **one** `climate.set_temperature` immediately; if identical, clears `dirty = false` (a pre-drag dirty edit is never stranded without dispatch or timer).
     - On `pointercancel` (or forced abort): discards ONLY `DragDraft` (zero drag writes) and **restores/re-arms** the debounce timer if a pre-drag `PendingEdit` is still `dirty`!
  2. **Taps & Keyboard:** Clicking `−`/`+` (or arrow keys) computes from the current `PendingEdit` value (if present for that `entityId`, else authoritative HA attribute), updates optimistic UI + Nest 1500ms focus zoom immediately, restarts any active 10s peek/override timer, and resets a single `debounce_ms` (default `700 ms`) timer. Rapid low + high edits in dual-range mode coalesce into **one** single dual-range call.
  3. **Strict Entity Isolation & Deferred Automatic View Switches:**
     - While `DragDraft` is active OR a `PendingEdit` is `dirty`, **automatic** view switches (HA entering/leaving DHW or 10s peek timer expiry) are **deferred** until drag release / flush completes — never swapping the dial scale out from under an active finger!
     - Any explicit user Room↔DHW footer toggle, peek timer expiry (once idle), `setConfig()` replacing `entity` or `dhw_climate`, or `disconnectedCallback()` immediately **aborts** any active `DragDraft` (no write) and **flushes** any dirty `PendingEdit` to its **original bound `entityId`** before switching views — never retargeting an edit to another entity! If flush re-validation fails (e.g., entity went `off` or `unavailable`), **discard** `PendingEdit` (`dirty = false`, clear optimistic state, show brief inline notice) so deferred view switches always proceed cleanly.
  4. **Slow Echo & Stale Promise Handling:** After dispatch, the optimistic value stays held for up to `12_000 ms` (or until `hass.states[entityId]` echoes the matching value) so slow MQTT/P1P2 echoes don't cause jump-backs. Promise resolutions/rejections compare `generation`; stale completions are ignored. A matching rejection clears optimistic state and exposes a brief inline error notice.

---

## 4. Architecture, HA Lovelace Contract & Standalone Libraries

### 4.1 Home Assistant Lovelace & HACS Lifecycle Contract
- **Registration:** Registers `<heatpump-thermostat-card>` and `<heatpump-thermostat-card-editor>` (guarded with `customElements.get(...)` to prevent double-define crashes), and appends metadata to `window.customCards`.
- **Required Card Methods:**
  - `setConfig(config)`: deep-clones frozen HA config, validates required `entity` string, normalizes YAML 1.1 booleans in mode lists and `action_map` (`false -> 'off'`, `true -> 'on'`), applies profile defaults without clobbering explicit user keys, flushes any dirty edit if `entity` or `dhw_climate` changed.
  - `set hass(hass)`: always stores latest `this._hass = hass`, then checks render-dirty conditions: (a) any watched entity state object reference changed (`!==`), OR (b) `hass.themes?.darkMode`, `hass.locale?.language`, `hass.locale?.number_format`, or `hass.config?.unit_system?.temperature` changed, OR (c) config/internal UI state changed. Skips DOM work otherwise.
  - `getCardSize()`: returns `5`.
  - `getGridOptions()`: returns `{ columns: 6, rows: 5, min_columns: 4, min_rows: 4 }` for HA Sections dashboards.
  - `static getConfigElement()`: returns `document.createElement('heatpump-thermostat-card-editor')`.
  - `static getStubConfig(hass)`: picks first available `climate.*` entity (fallback `climate.thermostat`), `profile: 'generic'`, `background_style: 'soft_fade'`.
  - `connectedCallback()`: idempotently re-registers global `document`/`window` listeners (outside-click via `composedPath()` and `Escape`) and triggers a fresh render from stored `_hass`/`_config` (handles HA edit-mode & view-cache detach/re-attach cleanly).
  - `disconnectedCallback()`: aborts any active `DragDraft` without writing, flushes any dirty debounced `PendingEdit` safely to its bound entity, clears ALL active timers (`debounce`, `focusZoom`, `peekReturn`, `confirmMode`, `echoHold`), and removes all `window`/`document` listeners.
- **Visual Editor (`src/card/editor.ts`):**
  - Uses HA's `ha-form` when defined (`customElements.whenDefined('ha-form')` with clean fallback inputs if unavailable in standalone harness).
  - Preserves ALL unedited & nested YAML-only keys (`action_map`, `confirm_modes`, `hvac_modes`, etc.) by merging edited fields onto a shallow clone of `this._config` before firing `new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true })`.
- **HACS Packaging (`hacs.json`):**
  - `{ "name": "Heatpump Thermostat Card", "filename": "heatpump-thermostat-card.js", "render_readme": true }`.
  - `esbuild.config.mjs` injects `__CARD_VERSION__` at build time directly from `package.json` (`0.1.0`) and logs the standard HA card banner on load.

### 4.2 `profile: daikin_p1p2` & Generic Profile Defaults
- `profile: 'generic'` (default): `dhw_control: 'toggle'`, `water_pressure_min: 0.8`. If `error_entity` is configured under `generic`, displays a raw error code badge (using the inactive sentinel denylist below) without Daikin code-table lookup; raw P1P2 `error_code*` byte entities require `profile: 'daikin_p1p2'`.
- `profile: 'daikin_p1p2'`: applies `error_code_format: 'hex'`, `dhw_control: 'toggle'`, `water_pressure_min: 0.8`, and activates the full `daikin-p1p2-errors` hex decoder + multilingual Daikin lookup table for both raw `error_code*` entities and pre-decoded `error_entity`.

### 4.3 Standalone `daikin-p1p2-errors` Library Contract
Located at `src/daikin-p1p2-errors/` with **zero DOM or Home Assistant dependencies**:
- **Primary Source Citation:** Based on Arnold Niessen's `P1P2MQTT` Daikin Altherma P1/P2 bus protocol mapping (`sensor.hc_mode_errorcode1`, `sensor.hc_mode_errorcode2`, `sensor.hc_mode_errorsubcode`), verified live against HA P1P2MQTT sensor outputs (`0x00` nominal, `0xCB` + `0x20` → `7H-08`).
- **Explicit Radix Contract (Zero Guessing on Bare Digits):**
  - `parseP1P2Byte(input: number | string | null | undefined, radix: 'hex' | 'dec'): number | null`:
    - Integer `0..255` → valid byte.
    - String with `0x` / `0X` prefix → ALWAYS parsed as hex (`0..255`).
    - Bare string without prefix → parsed strictly using the explicit `radix` argument (`'hex'` or `'dec'`), validated to integer `0..255`. Malformed/out-of-range/unknown/unavailable strings return `null` (distinct from explicit `0x00` OK!).
  - `decodeP1P2Error({ code1, code2, subcode, radix, locale })`:
    - If `code1` is `null` (unavailable) → returns `null` (no error UI).
    - If `code1 === 0` → returns `{ active: false }`.
    - Severity map for `code1`: `0x01 -> 'error'`, `0x02 -> 'warning'`, `0x08 -> 'protection'`, other non-zero -> `'error'`.
    - **Incomplete-Byte Handling (Never Coerce `null` to `0`):**
      - If `code2` is `null`: return `{ active: true, severity, code: 'UNKNOWN', known: false, title: localizedUnknownTitle, cause: localizedUnknownCause }` without performing nibble extraction.
      - Primary code byte (`code2` valid): High nibble `{1:'A', 2:'C', 3:'E', 4:'H', 5:'F', 6:'J', 7:'L', 8:'P', 9:'U', 10:'9', 11:'8', 12:'7'}`; Low nibble `{0..9:'0'..'9', 10:'A', 11:'H', 12:'C', 13:'J', 14:'E', 15:'F'}`. Unmapped nibbles (0, 13–15) gracefully format as raw hex (`0xNN`) with `known: false`.
      - If `subcode` is `null`: omit the `-NN` suffix (display primary code only, e.g. `"7H"`) and resolve via family wildcard (`7H-*`) or unknown fallback — never fabricate `"-00"`.
      - If `subcode` is valid: `subcode >> 2` zero-padded to 2 digits (`0x20 >> 2 = 8 -> "08"`).
  - **Pre-Decoded `error_entity` & Source Precedence:**
    - `parsePreDecodedError(rawState: string | null | undefined, locale: Locale)`: normalize `normalized = (rawState ?? '').trim().toUpperCase()`. Explicitly reject inactive sentinels (`''`, `'OK'`, `'ON'`, `'OFF'`, `'NO'`, `'NA'`, `'NONE'`, `'0'`, `'00'`, `'00-00'`, `'UNKNOWN'`, `'UNAVAILABLE'`) → `{ active: false }`. Under `daikin_p1p2`, active ONLY when `normalized` matches the Daikin MMI alphabet `/^[ACEHFJLPU987][0-9AHCJEF](-\d{2})?$/` (deriving severity from the locale entry if known, else `'error'`). Under `generic`, any non-sentinel non-empty token renders a raw code badge with severity `'error'`.
    - Precedence when both raw `error_code*` and `error_entity` are configured: raw `error_code1_entity` wins whenever `code1 !== null`; if `code1` is unavailable/unconfigured, falls back to `error_entity`.
- **Locales:** `nl.json`, `en.json`, `de.json`, `fr.json` covering all standard Daikin Altherma codes (`7H-01/04/05/06/08`, `U0/U2/U4/U5`, `80-01`, `81-00`, `89-01..03`, `8F-00`, `A5-00`, `AH-00`, `AJ-03`, `C0-00`, `C4-00`, `C5-00`, `E1-00`, `E3-00`, `E5-00`, `E6-00`, `E7-00`, `FA-00`, `HC-00`, `HJ-10`).

---

## 5. Configuration Schema (YAML + Visual Editor)

```yaml
type: custom:heatpump-thermostat-card
entity: climate.heatpump_living_room           # Required
name: Living Room                              # Optional (defaults to friendly_name)
profile: daikin_p1p2                           # 'generic' (default) | 'daikin_p1p2'
language: auto                                 # 'auto' | 'nl' | 'en' | 'de' | 'fr'
background_style: soft_fade                    # 'soft_fade' (default) | 'neutral'
debounce_ms: 700                               # Optional (200..2000, default 700)
min_deadband: 1.0                              # Optional dual-range deadband (system temperature unit)
confirm_modes:                                 # Always quote 'off' in YAML 1.1!
  - cool
  - 'off'
hvac_modes:                                    # Optional subset filter
  - 'off'
  - heat
  - cool
  - auto

# Action & Sub-status entities (all optional)
action_entity: select.heatpump_operating_mode
action_map:
  heating: [heating]
  cooling: [cooling]
  dhw: [dhw, hot_water]
  standby: [standby, idle]
defrost_entity: binary_sensor.hc_mode_defrost_active
buh_entity: binary_sensor.hc_mode_buh

# DHW / Boiler
dhw_climate: climate.hc_dhw_dhw_setpoint
dhw_temp_entity: sensor.hc_dhw_temperature_r5t_dhw_tank
dhw_control: toggle                            # 'toggle' (default) | 'boiler' | 'room'

# Daikin P1P2 Raw Errors OR Generic Pre-decoded Error String
error_code_format: hex                         # 'hex' (daikin_p1p2 default) | 'dec'
error_code1_entity: sensor.hc_mode_errorcode1
error_code2_entity: sensor.hc_mode_errorcode2
error_subcode_entity: sensor.hc_mode_errorsubcode
# error_entity: sensor.heatpump_error_code     # Optional pre-decoded MMI string (e.g. '7H-08')

# Footer & Telemetry Peek sensors (all optional)
outside_temp_entity: sensor.hc_sensors_temperature_outside
power_entity: sensor.heatpump_power
flow_entity: sensor.hc_sensors_flow
water_pressure_entity: sensor.hc_sensors_water_pressure
water_pressure_min: 0.8                        # Bar threshold (kPa/psi auto-normalized)
leaving_water_entity: sensor.hc_sensors_temperature_r2t_leaving_water
return_water_entity: sensor.hc_sensors_temperature_r4t_return_water
compressor_entity: sensor.hc_mode_compressor_rpm
```

---

## 6. Security, Privacy & Performance Invariants

1. **Strict Zero-XSS DOM Rule:** `innerHTML` is allowed **exclusively** for compile-time constant static templates/SVG icons with ZERO interpolated variables. Every dynamic string (entity states, `friendly_name`, config `name`, error descriptions, units) is written strictly via `textContent` or `setAttribute` on created DOM/SVG nodes. All map lookups (`action_map`, locales, error codes) use `Map` or `Object.hasOwn`, and CSS classes derived from modes/actions pass through strict compile-time allowlists.
2. **Zero External Network Requests:** No CDN fonts, no remote icons, no telemetry. Single self-contained ES module bundle.
3. **Zero PII or Site Secrets in Repo:** All README/PRD/test fixtures use generic anonymized entity names.
4. **Render Efficiency & Clean Teardown:** `set hass()` skips DOM updates unless a watched entity reference, theme (`darkMode`), locale (`language`, `number_format`), or temperature unit changed. `disconnectedCallback()` flushes dirty pending writes and clears all timers and listeners.

---

## 7. Verification & Go-Live Plan

- **Phase 3 (TDD + Headless Chromium E2E):**
  - **Vitest unit suite:** P1P2 hex/dec byte parsing (including `'20'`/`'32'`/`'0x20'`/`'0xCB'`/`'203'`/malformed/unmapped nibbles), all 4 locales, resolver precedence (action_entity vs `hvac_action` vs mode, `defrosting`, `[E]`/`[W]`/`[P]`), capability matrix (single-only, range-only `402`, mixed `1|2`, `heat_cool`, single-target `auto`, non-writable, `off`), YAML 1.1 `false -> 'off'` normalization, Fahrenheit & kPa/psi unit normalization, dense tick decimation (`7–35 °C`), optimistic edit ownership across Room↔DHW transitions & slow MQTT echo & `disconnectedCallback()` flush, debounce & drag commit ordering with fake timers.
  - **Headless Chromium E2E & Visual QA:** Load compiled `dist/heatpump-thermostat-card.js` in a standalone sandbox harness exercising: all visual states in Dark & Light mode (verified via `vision_analyze`), live theme/locale switching without entity changes, vertical touch swipes across the ring (asserting zero accidental setpoint writes), handle drag + `pointercancel` rollback, keyboard-only slider + menu + `Escape` focus restoration + ARIA attributes, hostile XSS `friendly_name`/`state` payload injection (asserting zero script execution / literal text), and editor `config-changed` preservation of nested `action_map`.
- **Phase 5 (Pre-Release Security Audit):**
  - Secret/PII scan (`gitleaks` / git log grep), `npm audit`, `tsc --noEmit`, zero console errors in Chromium.
- **Phase 6 (Gated Production Go-Live — requires explicit user approval):**
  - Pre-release smoke test on real HA frontend (editor discovery, YAML round-trip, live card render).
  - Create public GitHub repo `matthijsberg/HA-MP-heatpump-thermostat-card`, tag `v0.1.0` + GitHub Release with `heatpump-thermostat-card.js` asset for HACS.
  - Install via HACS Custom Repository and configure on target HA dashboard (with backup saved first), adding native `off` support to the target MQTT HVAC entity if absent.
