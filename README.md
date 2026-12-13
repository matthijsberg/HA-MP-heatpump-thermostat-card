# Heatpump Thermostat Card (`v0.1.0`)

A zero-dependency, Nest-inspired segmented precision thermostat card for **Home Assistant** (HACS / Marketplace ready), designed for air-to-water heat pumps with a generic open-source core, a built-in **Daikin Altherma P1P2MQTT** profile, and a standalone multilingual error-code library.

## Screenshots

### Dark Mode
![Heatpump Thermostat Card — Dark Mode](docs/screenshots/showcase-dark.png)

### Light Mode (Auto Cooling, Glacier Defrost & Daikin P1P2 Fault Decoding)
![Heatpump Thermostat Card — Light Mode](docs/screenshots/showcase-light.png)

## Highlights

- **Clear Color Grammar (Ring = Mode, Temperature = Action):**
  - **Standby vs. Off** is readable at a glance: Standby keeps the armed mode ring color with a neutral temperature; Off turns fully grey and disables setpoint controls.
  - **4 Independent Space / DHW Off Combinations:** Distinguishes Space ON + DHW ON, Summer mode (`Heating Off` / `Hot water only`), Space ON + DHW OFF (`Boiler 51° (off)`), and `All off`. Automatically hides all DHW UI on devices without hot water (e.g. A/C units or radiator TRVs).
  - **Auto / `heat_cool` Dual-Range** uses orange (heating) and blue (cooling) with zero green clutter and sculpted split wings (`[ − | + ]` left orange, `[ − | + ]` right blue) around a diagonal half-flame / half-snowflake Auto orb.
- **0.5 °C Segmented Ring & Frost-Tipped Defrost:**
  - Tall segmented ticks (`0.5 °C` per tick on `15–30 °C`, auto-decimated visually on ultra-wide scales while preserving exact write steps).
  - During **Defrost**, the active ticks radially freeze into sky-ice/white frost tips with crystal glints and a subtle shimmer (respects `prefers-reduced-motion`).
- **DHW (Hot Water) Boiler View + 1-Tap Room Toggle:**
  - Switches the dial to the purple boiler scale (`30–60 °C`) during DHW runs while keeping `Room current / target` in the bottom telemetry bar.
  - Tap `Room` in the footer to adjust the room setpoint for 10s (and tap `Boiler` during heating/standby to peek boiler control).
- **Anti-Misclick Foldable Mode Menu:**
  - Circular mode orb between the wing buttons unfolds a unified mode menu (`Space` modes + optional `Hot Water` section when `dhw_climate` supports `off`) using native `climate.hvac_modes` with optional 2-tap `confirm_modes` (`'cool'`, `'off'`).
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

## Full-Feature Example Configuration (All Options)

Below is a complete Lovelace card configuration showcasing **every supported feature** (Daikin Altherma P1P2MQTT profile, dual-range Auto, DHW boiler control, Defrost, BUH, P1P2 hex error decoding, low water pressure alert, and collapsible telemetry peek):

```yaml
type: custom:heatpump-thermostat-card
entity: climate.heatpump_living_room          # Required: primary climate entity
name: Living Room                             # Optional: defaults to entity friendly_name
profile: daikin_p1p2                          # 'generic' (default) | 'daikin_p1p2'
language: auto                                # 'auto' | 'nl' | 'en' | 'de' | 'fr'
background_style: soft_fade                   # 'soft_fade' (default) | 'neutral'

# Interaction & safety
debounce_ms: 700                              # Coalescing delay (200..2000 ms, default 700)
min_deadband: 1.0                             # Minimum heat/cool gap in Auto mode (system unit)
# min_temp: 15                                # Optional scale override (defaults to entity min_temp)
# max_temp: 30                                # Optional scale override (defaults to entity max_temp)
# step: 0.5                                   # Optional step override (defaults to entity target_temp_step)
confirm_modes:                                # Require 2nd tap in mode popup (always quote 'off'!)
  - cool
  - 'off'
hvac_modes:                                   # Optional subset/order filter (defaults to entity hvac_modes)
  - 'off'
  - heat
  - cool
  - auto

# Live operating action & transient sub-statuses (all optional)
action_entity: select.heatpump_operating_mode # Overrides/augments climate.hvac_action
action_map:                                   # Custom state-to-action mapping (merged over defaults)
  heating: [heating]
  cooling: [cooling]
  dhw: [dhw, hot_water, water_heating]
  standby: [standby, idle]
  'off': ['off']
defrost_entity: binary_sensor.hc_mode_defrost_active
buh_entity: binary_sensor.hc_mode_buh         # Electric backup heater (binary_sensor or W sensor > 0)

# Domestic Hot Water (DHW) / Boiler (omit all 3 to auto-hide DHW UI)
show_dhw: auto                                # 'auto' (default) | true | false
dhw_climate: climate.hc_dhw_dhw_setpoint      # Enables boiler setpoint control, peek & DHW On/Off menu
dhw_temp_entity: sensor.hc_dhw_temperature_r5t_dhw_tank
dhw_enabled_entity: binary_sensor.hc_dhw_dhw  # Optional read-only fallback if dhw_climate has no 'off'
dhw_control: toggle                           # 'toggle' (default) | 'boiler' | 'room'

# Hardware error decoding (Daikin P1P2 raw bytes OR pre-decoded error_entity)
error_code_format: hex                        # 'hex' (default for P1P2MQTT) | 'dec'
error_code1_entity: sensor.hc_mode_errorcode1 # 0x00=OK, 0x01=Error, 0x02=Warning, 0x08=Protection
error_code2_entity: sensor.hc_mode_errorcode2 # Primary MMI byte (e.g. 0xCB -> 7H)
error_subcode_entity: sensor.hc_mode_errorsubcode # Subcode byte (e.g. 0x20 >> 2 -> 08)
# error_entity: sensor.heatpump_error_code    # Alternative pre-decoded string (e.g. '7H-08')

# Bottom telemetry footer & collapsible peek sensors (all optional)
outside_temp_entity: sensor.hc_sensors_temperature_outside
power_entity: sensor.heatpump_power           # Auto-formats W / kW
flow_entity: sensor.hc_sensors_flow           # L/min (shown on Defrost, Error & peek)
water_pressure_entity: sensor.hc_sensors_water_pressure # Auto-normalizes bar / kPa / MPa / psi
water_pressure_min: 0.8                       # Bar threshold for low-pressure badge (default 0.8)
leaving_water_entity: sensor.hc_sensors_temperature_r2t_leaving_water
return_water_entity: sensor.hc_sensors_temperature_r4t_return_water
compressor_entity: sensor.hc_mode_compressor_rpm
```

> **YAML 1.1 note:** Always quote `'off'` in YAML lists (`- 'off'`). The card also defensively normalizes unquoted YAML 1.1 booleans (`false` → `'off'`).

## Minimal Example (A/C, Radiator TRV, or Space-Only Heat Pump)

When no DHW entities are configured, all hot-water controls, popup sections, and boiler labels are automatically hidden:

```yaml
type: custom:heatpump-thermostat-card
entity: climate.bedroom_ac
name: Bedroom A/C
background_style: soft_fade
confirm_modes:
  - 'off'
outside_temp_entity: sensor.outside_temperature
```

## Daikin Altherma P1P2MQTT Reference (`mqtt.yaml` for Native `off` Mode)

If you expose your Daikin Altherma room thermostat via Home Assistant's MQTT Climate integration alongside [P1P2MQTT](https://github.com/Arnold-n/P1P2MQTT), this reference config enables native `off`, `heat`, `cool`, and `auto` (dual-range) without accidentally writing `Auto` when turning the unit off:

```yaml
mqtt:
  climate:
    - name: "Living Room"
      unique_id: heatpump_living_room
      power_command_topic: "P1P2/W/P1P2MQTT/bridge0"
      payload_on: "E35002F01 35003101 35002D01"
      payload_off: "E35002F00 35003100 35002D00"
      modes:
        - "off"
        - "heat"
        - "cool"
        - "auto"
      # Custom retained topic published by HA automation combining switch.hc_mode_altherma_on
      # and select.hc_mode_heating_cooling_auto -> 'off' | 'heat' | 'cool' | 'auto'
      mode_state_topic: "P1P2/P/P1P2MQTT/bridge0/C/9/Heating_Cooling_Auto_Off"
      mode_command_topic: "P1P2/W/P1P2MQTT/bridge0"
      mode_command_template: >-
        {%- if value == 'off' -%}
          E35002F00 35003100 35002D00
        {%- else -%}
          {%- set modes = { 'heat': '0', 'cool': '1', 'auto': '2' } -%}
          {{ 'E3A004E0%01X' | format(modes.get(value, '0') | int) }}
        {%- endif -%}
      preset_modes:
        - "eco"
        - "comfort"
      preset_mode_state_topic: "P1P2/P/P1P2MQTT/bridge0/C/9/Preset_Mode"
      preset_mode_value_template: >-
        {% set values = { "1": "eco", "2": "comfort" } %}
        {{ values.get(value, "none") }}
      preset_mode_command_topic: "P1P2/W/P1P2MQTT/bridge0"
      preset_mode_command_template: >-
        {% set modes = { 'none': '0', 'eco': '1', 'comfort': '2' } %}
        {{ 'E3A0049%01X' | format(modes.get(value, '0') | int) }}
      action_topic: "P1P2/P/P1P2MQTT/bridge0/C/9/Action_Heating_Cooling_Auto_Off"
      current_temperature_topic: "P1P2/P/P1P2MQTT/bridge0/T/0/Temperature_Room_Wall"
      temperature_high_state_topic: "P1P2/P/P1P2MQTT/bridge0/S/0/Room_Cooling_Setpoint"
      temperature_low_state_topic: "P1P2/P/P1P2MQTT/bridge0/S/0/Room_Heating_Setpoint"
      temperature_high_command_topic: "P1P2/W/P1P2MQTT/bridge0"
      temperature_high_command_template: "{{ 'E 36 1 %01X' | format(((value | float) * 10) | int) }}"
      temperature_low_command_topic: "P1P2/W/P1P2MQTT/bridge0"
      temperature_low_command_template: "{{ 'E 36 0 %01X' | format(((value | float) * 10) | int) }}"
      precision: 0.1
      temp_step: 0.5
      min_temp: 15
      max_temp: 30
```

## Development & Verification

```bash
./scripts/setup.sh     # Install deps, typecheck, build, unit tests
./scripts/demo.sh      # Build & run headless Chromium E2E + visual screenshots
npm run check          # Full typecheck + build + Vitest + Chromium E2E
```

## License

MIT
