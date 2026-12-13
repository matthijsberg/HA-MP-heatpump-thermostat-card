# Heatpump Thermostat Card (`v0.1.0`)

A zero-dependency, Nest-inspired segmented precision thermostat card for **Home Assistant** (HACS / Marketplace ready), designed for air-to-water heat pumps with a generic open-source core and a built-in **Daikin Altherma P1P2MQTT** profile + standalone multilingual error-code library.

## Highlights

- **Clear Color Grammar (Ring = Mode, Temperature = Action):**
  - **Standby vs. Off** is readable from across the room: Standby keeps the armed mode ring color with a neutral temperature; Off turns fully grey and disables setpoint controls.
  - **Auto / `heat_cool` Dual-Range** uses orange (heating) and blue (cooling) with zero green clutter and sculpted split wings (`[ − | + ]` left orange, `[ − | + ]` right blue) around a diagonal half-flame / half-snowflake Auto orb.
- **0.5 °C Segmented Ring & Frost-Tipped Defrost:**
  - Tall segmented ticks (`0.5 °C` per tick on `15–30 °C`, auto-decimated visually on ultra-wide scales while preserving exact write steps).
  - During **Defrost**, the active ticks radially freeze into sky-ice/white frost tips with crystal glints and a subtle shimmer (respects `prefers-reduced-motion`).
- **DHW (Hot Water) Boiler View + 1-Tap Room Toggle:**
  - Switches the dial to the purple boiler scale (`30–60 °C`) during DHW runs while keeping `Room current / target` in the bottom telemetry bar.
  - Tap `Room` in the footer to adjust the room setpoint for 10s (and tap `Boiler` during heating/standby to peek boiler control).
- **Anti-Misclick Foldable Mode Menu:**
  - Single circular mode orb between the wing buttons opens a floating mode menu using native `climate.hvac_modes` with optional `confirm_modes` two-tap protection (`'cool'`, `'off'`).
- **P1P2 Write-Budget Safe:**
  - Rapid wing taps coalesce via a 700 ms debounce; dual-range edits send a single `climate.set_temperature` payload with both `target_temp_low` and `target_temp_high`.
- **Standalone Multilingual Daikin P1P2 Error Library (`dist/daikin-p1p2-errors.js`):**
  - Zero-dependency decoder (`0xCB` + `0x20` → `7H-08`) with `nl`, `en`, `de`, and `fr` fault tables and click-to-inspect diagnostic popover (cause, water pressure, flow).
- **Native Visual Card Editor + Full Accessibility:**
  - Uses Home Assistant's `ha-form` while preserving nested YAML keys (`action_map`, `confirm_modes`), full Light & Dark mode support, keyboard `role="slider"`, and `>= 44px` touch hit targets.

## Installation (HACS / Marketplace)

1. Open **HACS → Frontend → Custom repositories**.
2. Add `https://github.com/matthijsberg/HA-MP-heatpump-thermostat-card` as category **Dashboard**.
3. Install **Heatpump Thermostat Card** and reload Home Assistant.

## Quick Example (YAML)

```yaml
type: custom:heatpump-thermostat-card
entity: climate.heatpump_living_room
name: Living Room
profile: daikin_p1p2
language: auto
background_style: soft_fade
confirm_modes:
  - cool
  - 'off'
action_entity: select.heatpump_operating_mode
defrost_entity: binary_sensor.hc_mode_defrost_active
buh_entity: binary_sensor.hc_mode_buh
dhw_climate: climate.hc_dhw_dhw_setpoint
dhw_temp_entity: sensor.hc_dhw_temperature_r5t_dhw_tank
outside_temp_entity: sensor.hc_sensors_temperature_outside
power_entity: sensor.heatpump_power
flow_entity: sensor.hc_sensors_flow
water_pressure_entity: sensor.hc_sensors_water_pressure
leaving_water_entity: sensor.hc_sensors_temperature_r2t_leaving_water
return_water_entity: sensor.hc_sensors_temperature_r4t_return_water
compressor_entity: sensor.hc_mode_compressor_rpm
error_code1_entity: sensor.hc_mode_errorcode1
error_code2_entity: sensor.hc_mode_errorcode2
error_subcode_entity: sensor.hc_mode_errorsubcode
```

> **YAML 1.1 tip:** Always quote `'off'` in lists (`- 'off'`), though the card also safely normalizes boolean `false` to `'off'`.

## Development & Verification

```bash
./scripts/setup.sh     # Install deps, typecheck, build, unit tests
./scripts/demo.sh      # Build & run headless Chromium E2E + visual screenshots
npm run check          # Full typecheck + build + Vitest + Chromium E2E
```

## License

MIT
