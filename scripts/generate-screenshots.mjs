#!/usr/bin/env node
/**
 * Generate crisp English README showcase screenshots (Dark 3x2 & Light 3x1)
 * directly from the compiled dist/heatpump-thermostat-card.js bundle.
 */
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DIST_JS = resolve(ROOT, 'dist/heatpump-thermostat-card.js');
const OUT_DIR = resolve(ROOT, 'docs/screenshots');

if (!existsSync(DIST_JS)) {
  console.error('dist/heatpump-thermostat-card.js not found — run `npm run build` first.');
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });

const HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Nimbus Sans', 'DejaVu Sans', sans-serif;
    padding: 24px 28px;
    background: #0E1014;
    color: #F3F4F6;
  }
  body.light {
    background: #ECEFF4;
    color: #0F172A;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 22px;
  }
  .cell { display: flex; flex-direction: column; gap: 7px; }
  .lbl {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    opacity: 0.68;
    padding-left: 4px;
  }
</style>
</head>
<body>
  <div id="grid" class="grid"></div>
  <script type="module">
    import '/dist/heatpump-thermostat-card.js';
    const isDark = new URLSearchParams(location.search).get('theme') !== 'light';
    if (!isDark) document.body.classList.add('light');

    const BASE_STATES = {
      'climate.heatpump_living_room': {
        entity_id: 'climate.heatpump_living_room',
        state: 'heat',
        attributes: {
          friendly_name: 'Living Room',
          supported_features: 402,
          hvac_modes: ['off', 'heat', 'cool', 'auto'],
          hvac_action: 'heating',
          current_temperature: 18.6,
          target_temp_low: 20.5,
          target_temp_high: 24.5,
          min_temp: 15,
          max_temp: 30,
          target_temp_step: 0.5,
        },
      },
      'select.heatpump_operating_mode': { entity_id: 'select.heatpump_operating_mode', state: 'heating', attributes: {} },
      'binary_sensor.hc_mode_defrost_active': { entity_id: 'binary_sensor.hc_mode_defrost_active', state: 'off', attributes: {} },
      'binary_sensor.hc_mode_buh': { entity_id: 'binary_sensor.hc_mode_buh', state: 'off', attributes: {} },
      'climate.hc_dhw_dhw_setpoint': {
        entity_id: 'climate.hc_dhw_dhw_setpoint',
        state: 'heat',
        attributes: {
          supported_features: 1,
          hvac_modes: ['off', 'heat'],
          current_temperature: 46.5,
          temperature: 50,
          min_temp: 30,
          max_temp: 60,
          target_temp_step: 1,
        },
      },
      'sensor.hc_dhw_temperature_r5t_dhw_tank': { entity_id: 'sensor.hc_dhw_temperature_r5t_dhw_tank', state: '51', attributes: {} },
      'sensor.hc_sensors_temperature_outside': { entity_id: 'sensor.hc_sensors_temperature_outside', state: '7.9', attributes: {} },
      'sensor.heatpump_power': { entity_id: 'sensor.heatpump_power', state: '2620', attributes: { unit_of_measurement: 'W' } },
      'sensor.hc_sensors_water_pressure': { entity_id: 'sensor.hc_sensors_water_pressure', state: '1.4', attributes: { unit_of_measurement: 'bar' } },
      'sensor.hc_sensors_flow': { entity_id: 'sensor.hc_sensors_flow', state: '18.2', attributes: {} },
      'sensor.hc_mode_errorcode1': { entity_id: 'sensor.hc_mode_errorcode1', state: '0x00', attributes: {} },
      'sensor.hc_mode_errorcode2': { entity_id: 'sensor.hc_mode_errorcode2', state: '0x00', attributes: {} },
      'sensor.hc_mode_errorsubcode': { entity_id: 'sensor.hc_mode_errorsubcode', state: '0x00', attributes: {} },
    };

    const BASE_CFG = {
      type: 'custom:heatpump-thermostat-card',
      entity: 'climate.heatpump_living_room',
      name: 'Living Room',
      profile: 'daikin_p1p2',
      language: 'en',
      background_style: 'soft_fade',
      confirm_modes: ['cool', 'off'],
      action_entity: 'select.heatpump_operating_mode',
      defrost_entity: 'binary_sensor.hc_mode_defrost_active',
      buh_entity: 'binary_sensor.hc_mode_buh',
      dhw_climate: 'climate.hc_dhw_dhw_setpoint',
      dhw_temp_entity: 'sensor.hc_dhw_temperature_r5t_dhw_tank',
      outside_temp_entity: 'sensor.hc_sensors_temperature_outside',
      power_entity: 'sensor.heatpump_power',
      water_pressure_entity: 'sensor.hc_sensors_water_pressure',
      flow_entity: 'sensor.hc_sensors_flow',
      error_code1_entity: 'sensor.hc_mode_errorcode1',
      error_code2_entity: 'sensor.hc_mode_errorcode2',
      error_subcode_entity: 'sensor.hc_mode_errorsubcode',
    };

    const clone = (o) => JSON.parse(JSON.stringify(o));
    const makeHass = (patch) => {
      const states = clone(BASE_STATES);
      for (const [k, v] of Object.entries(patch || {})) {
        states[k] = { ...(states[k] || {}), ...v, attributes: { ...(states[k]?.attributes || {}), ...(v.attributes || {}) } };
      }
      return {
        states,
        themes: { darkMode: isDark },
        locale: { language: 'en', number_format: 'decimal_comma' },
        config: { unit_system: { temperature: '°C' } },
        callService: () => Promise.resolve(),
      };
    };

    const darkScenarios = [
      { label: 'Heating (Active)', patch: {} },
      {
        label: 'Hot Water / DHW (Boiler Dial)',
        patch: {
          'select.heatpump_operating_mode': { state: 'dhw' },
          'sensor.hc_dhw_temperature_r5t_dhw_tank': { state: '46.5' },
          'sensor.heatpump_power': { state: '2810' },
        },
      },
      {
        label: 'Defrost (Frosted Ticks)',
        patch: {
          'binary_sensor.hc_mode_defrost_active': { state: 'on' },
          'sensor.hc_sensors_temperature_outside': { state: '1.2' },
        },
      },
      {
        label: 'Auto Dual-Range (Standby)',
        patch: {
          'climate.heatpump_living_room': { state: 'auto', attributes: { current_temperature: 21.8, hvac_action: 'idle' } },
          'select.heatpump_operating_mode': { state: 'standby' },
          'sensor.heatpump_power': { state: '30' },
          'sensor.hc_sensors_temperature_outside': { state: '14.2' },
        },
      },
      {
        label: 'Summer Mode (Heating Off · DHW On)',
        patch: {
          'climate.heatpump_living_room': { state: 'off', attributes: { hvac_action: 'off' } },
          'select.heatpump_operating_mode': { state: 'standby' },
          'sensor.heatpump_power': { state: '12' },
          'sensor.hc_sensors_temperature_outside': { state: '21.5' },
        },
      },
      {
        label: 'All Off + Foldable Mode Menu',
        openMenu: true,
        patch: {
          'climate.heatpump_living_room': { state: 'off', attributes: { hvac_action: 'off' } },
          'climate.hc_dhw_dhw_setpoint': { state: 'off' },
          'select.heatpump_operating_mode': { state: 'off' },
          'sensor.heatpump_power': { state: '8' },
        },
      },
    ];

    const lightScenarios = [
      {
        label: 'Light — Auto Cooling (Active)',
        patch: {
          'climate.heatpump_living_room': { state: 'auto', attributes: { current_temperature: 25.4, hvac_action: 'cooling' } },
          'select.heatpump_operating_mode': { state: 'cooling' },
          'sensor.hc_sensors_temperature_outside': { state: '28.4' },
          'sensor.heatpump_power': { state: '1420' },
        },
      },
      {
        label: 'Light — Defrost (Glacier Frost)',
        patch: {
          'binary_sensor.hc_mode_defrost_active': { state: 'on' },
          'sensor.hc_sensors_temperature_outside': { state: '1.2' },
        },
      },
      {
        label: 'Light — Daikin P1P2 Fault (7H-08)',
        patch: {
          'sensor.hc_mode_errorcode1': { state: '0x01' },
          'sensor.hc_mode_errorcode2': { state: '0xCB' },
          'sensor.hc_mode_errorsubcode': { state: '0x20' },
          'sensor.hc_sensors_flow': { state: '0.0' },
        },
      },
    ];

    const grid = document.getElementById('grid');
    for (const sc of isDark ? darkScenarios : lightScenarios) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const lbl = document.createElement('div');
      lbl.className = 'lbl';
      lbl.textContent = sc.label;
      const card = document.createElement('heatpump-thermostat-card');
      card.setConfig(clone(BASE_CFG));
      card.hass = makeHass(sc.patch);
      cell.append(lbl, card);
      grid.appendChild(cell);
      if (sc.openMenu) {
        card.shadowRoot.querySelector('.center-orb').click();
      }
    }
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/dist/heatpump-thermostat-card.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
    res.end(readFileSync(DIST_JS));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(HTML);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

try {
  const darkOut = resolve(OUT_DIR, 'showcase-dark.png');
  await execFileAsync('/usr/bin/chromium', [
    '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1240,960', '--force-device-scale-factor=2',
    '--virtual-time-budget=2000', `--screenshot=${darkOut}`,
    `http://127.0.0.1:${port}/?theme=dark`,
  ], { timeout: 60_000 });
  console.log('Generated', darkOut);

  const lightOut = resolve(OUT_DIR, 'showcase-light.png');
  await execFileAsync('/usr/bin/chromium', [
    '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1240,505', '--force-device-scale-factor=2',
    '--virtual-time-budget=2000', `--screenshot=${lightOut}`,
    `http://127.0.0.1:${port}/?theme=light`,
  ], { timeout: 60_000 });
  console.log('Generated', lightOut);
} finally {
  server.close();
}
