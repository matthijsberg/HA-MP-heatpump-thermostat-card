#!/usr/bin/env node
/**
 * Real Headless Chromium E2E + Visual Verification Suite
 * Loads the actual compiled dist/heatpump-thermostat-card.js bundle in Chromium,
 * executes live Shadow DOM / interaction / XSS / accessibility / scroll-guard assertions,
 * and captures 2x retina screenshots of both Dark and Light states for Visual QA.
 */
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');
const DIST_JS = resolve(ROOT, 'dist/heatpump-thermostat-card.js');
const OUT_DIR = resolve(ROOT, 'output');

if (!existsSync(DIST_JS)) {
  console.error('dist/heatpump-thermostat-card.js not found — run `npm run build` first.');
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });

const HARNESS_HTML = `<!DOCTYPE html>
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
  .hdr {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(128,128,128,0.22);
  }
  .hdr h1 { font-size: 19px; font-weight: 700; }
  .hdr span { font-size: 12px; opacity: 0.7; }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 22px;
  }
  .cell { display: flex; flex-direction: column; gap: 7px; }
  .lbl { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; opacity: 0.72; }
</style>
</head>
<body>
  <div class="hdr">
    <h1 id="page-title">Heatpump Thermostat Card — Live Compiled E2E</h1>
    <span id="page-sub">dist/heatpump-thermostat-card.js</span>
  </div>
  <div id="grid" class="grid"></div>
  <pre id="e2e-results" style="display:none"></pre>
  <script type="module">
    import '/dist/heatpump-thermostat-card.js';

    const params = new URLSearchParams(location.search);
    const mode = params.get('mode') || 'dark';
    const isDark = mode !== 'light';
    if (!isDark) document.body.classList.add('light');

    const pageErrors = [];
    window.addEventListener('error', (e) => pageErrors.push(String(e.message || e.error)));
    window.addEventListener('unhandledrejection', (e) => pageErrors.push(String(e.reason)));

    const BASE_STATES = {
      'climate.hp_room': {
        entity_id: 'climate.hp_room',
        state: 'heat',
        attributes: {
          friendly_name: 'Woonkamer',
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
      'select.hp_action': { entity_id: 'select.hp_action', state: 'heating', attributes: {} },
      'binary_sensor.hp_defrost': { entity_id: 'binary_sensor.hp_defrost', state: 'off', attributes: {} },
      'binary_sensor.hp_buh': { entity_id: 'binary_sensor.hp_buh', state: 'off', attributes: {} },
      'climate.hp_dhw': {
        entity_id: 'climate.hp_dhw',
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
      'sensor.hp_boiler': { entity_id: 'sensor.hp_boiler', state: '51', attributes: {} },
      'sensor.hp_outside': { entity_id: 'sensor.hp_outside', state: '7.9', attributes: {} },
      'sensor.hp_power': { entity_id: 'sensor.hp_power', state: '2620', attributes: { unit_of_measurement: 'W' } },
      'sensor.hp_pressure': { entity_id: 'sensor.hp_pressure', state: '1.4', attributes: { unit_of_measurement: 'bar' } },
      'sensor.hp_flow': { entity_id: 'sensor.hp_flow', state: '18.2', attributes: {} },
      'sensor.hp_lwt': { entity_id: 'sensor.hp_lwt', state: '32.4', attributes: {} },
      'sensor.hp_rwt': { entity_id: 'sensor.hp_rwt', state: '28.5', attributes: {} },
      'sensor.hp_comp': { entity_id: 'sensor.hp_comp', state: '42', attributes: { unit_of_measurement: 'Hz' } },
      'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x00', attributes: {} },
      'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0x00', attributes: {} },
      'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x00', attributes: {} },
    };

    const BASE_CFG = {
      type: 'custom:heatpump-thermostat-card',
      entity: 'climate.hp_room',
      name: 'Woonkamer',
      profile: 'daikin_p1p2',
      language: 'nl',
      background_style: 'soft_fade',
      confirm_modes: ['cool', 'off'],
      action_entity: 'select.hp_action',
      defrost_entity: 'binary_sensor.hp_defrost',
      buh_entity: 'binary_sensor.hp_buh',
      dhw_climate: 'climate.hp_dhw',
      dhw_temp_entity: 'sensor.hp_boiler',
      outside_temp_entity: 'sensor.hp_outside',
      power_entity: 'sensor.hp_power',
      water_pressure_entity: 'sensor.hp_pressure',
      flow_entity: 'sensor.hp_flow',
      leaving_water_entity: 'sensor.hp_lwt',
      return_water_entity: 'sensor.hp_rwt',
      compressor_entity: 'sensor.hp_comp',
      error_code1_entity: 'sensor.hp_err1',
      error_code2_entity: 'sensor.hp_err2',
      error_subcode_entity: 'sensor.hp_errsub',
    };

    function clone(o) { return JSON.parse(JSON.stringify(o)); }

    function makeHass(patchStates, darkFlag) {
      const states = clone(BASE_STATES);
      for (const [k, v] of Object.entries(patchStates || {})) {
        states[k] = { ...(states[k] || {}), ...v, attributes: { ...(states[k]?.attributes || {}), ...(v.attributes || {}) } };
      }
      const calls = [];
      return {
        states,
        calls,
        themes: { darkMode: darkFlag },
        locale: { language: 'nl', number_format: 'comma_decimal' },
        config: { unit_system: { temperature: '°C' } },
        callService(domain, service, data) {
          calls.push({ domain, service, data });
          return Promise.resolve();
        },
      };
    }

    const scenariosDark = [
      { label: '1. Verwarmen (Actief)', patch: {} },
      {
        label: '2. Heet water / DHW (Boiler op dial)',
        patch: {
          'select.hp_action': { state: 'dhw' },
          'sensor.hp_boiler': { state: '46.5' },
          'sensor.hp_power': { state: '2810' },
        },
      },
      {
        label: '3. Defrost (Bevroren streepjes · Optie A)',
        patch: {
          'binary_sensor.hp_defrost': { state: 'on' },
          'sensor.hp_outside': { state: '1.2' },
        },
      },
      {
        label: '4. Auto Stand-by (Dubbele vleugel + Optie A icoon)',
        patch: {
          'climate.hp_room': { state: 'auto', attributes: { current_temperature: 21.8, hvac_action: 'idle' } },
          'select.hp_action': { state: 'standby' },
          'sensor.hp_power': { state: '30' },
          'sensor.hp_outside': { state: '14.2' },
        },
      },
      {
        label: '5. Zomerstand: CV UIT (Alleen heet water aan)',
        patch: {
          'climate.hp_room': { state: 'off', attributes: { hvac_action: 'off' } },
          'select.hp_action': { state: 'standby' },
          'sensor.hp_power': { state: '12' },
          'sensor.hp_outside': { state: '21.5' },
        },
      },
      {
        label: '6. Alles UIT + 2-rijs Modus-menu (CV & DHW)',
        openMenu: true,
        patch: {
          'climate.hp_room': { state: 'off', attributes: { hvac_action: 'off' } },
          'climate.hp_dhw': { state: 'off' },
          'select.hp_action': { state: 'off' },
          'sensor.hp_power': { state: '8' },
        },
      },
    ];

    const scenariosLight = [
      {
        label: '1. Light — Auto Koelen (Blauw actief)',
        patch: {
          'climate.hp_room': { state: 'auto', attributes: { current_temperature: 25.4, hvac_action: 'cooling' } },
          'select.hp_action': { state: 'cooling' },
          'sensor.hp_outside': { state: '28.4' },
          'sensor.hp_power': { state: '1420' },
        },
      },
      {
        label: '2. Light — Defrost (Lichter gletsjer-ijsblauw)',
        patch: {
          'binary_sensor.hp_defrost': { state: 'on' },
          'sensor.hp_outside': { state: '1.2' },
        },
      },
      {
        label: '3. Light — Daikin Storing (7H-08)',
        patch: {
          'sensor.hp_err1': { state: '0x01' },
          'sensor.hp_err2': { state: '0xCB' },
          'sensor.hp_errsub': { state: '0x20' },
          'sensor.hp_flow': { state: '0.0' },
        },
      },
    ];

    const grid = document.getElementById('grid');
    const scenarios = isDark ? scenariosDark : scenariosLight;
    document.getElementById('page-title').textContent = isDark
      ? 'Heatpump Thermostat Card v0.1.0 — Live Compiled Bundle (Dark Mode)'
      : 'Heatpump Thermostat Card v0.1.0 — Live Compiled Bundle (Light Mode)';

    const mounted = [];
    for (const sc of scenarios) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const lbl = document.createElement('div');
      lbl.className = 'lbl';
      lbl.textContent = sc.label;
      const card = document.createElement('heatpump-thermostat-card');
      card.setConfig(clone(BASE_CFG));
      const hass = makeHass(sc.patch, isDark);
      card.hass = hass;
      cell.append(lbl, card);
      grid.appendChild(cell);
      if (sc.openMenu && mode !== 'assert') {
        card.shadowRoot.querySelector('.center-orb').click();
      }
      mounted.push({ sc, card, hass });
    }

    // Run live DOM & interaction assertions only in 'assert' mode so screenshots stay pristine
    if (mode === 'assert') {
      const results = [];
      const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });

      // 1. Registered & zero NaN SVG geometry
      assert('customElement_registered', Boolean(customElements.get('heatpump-thermostat-card')));
      let nanCount = 0;
      for (const { card } of mounted) {
        const html = card.shadowRoot.innerHTML;
        if (html.includes('NaN')) nanCount++;
      }
      assert('zero_svg_nan', nanCount === 0, 'nanCards=' + nanCount);

      // 2. Minimum 44px wing hit target
      const wingRect = mounted[0].card.shadowRoot.querySelector('.wing').getBoundingClientRect();
      assert('wing_hit_target_ge_44px', wingRect.height >= 44, 'h=' + wingRect.height);

      // 3. Auto dual-wing split buttons + debounce coalescing
      const autoCard = mounted[3].card;
      const autoHass = mounted[3].hass;
      const autoBtns = autoCard.shadowRoot.querySelectorAll('.split-half');
      assert('auto_has_4_split_buttons', autoBtns.length === 4, 'count=' + autoBtns.length);
      autoBtns[1].click(); // heat +0.5 -> 21.0
      autoBtns[2].click(); // cool -0.5 -> 24.0
      await new Promise((r) => setTimeout(r, 820));
      assert(
        'auto_coalesced_single_call',
        autoHass.calls.length === 1 &&
          autoHass.calls[0].data.target_temp_low === 21.0 &&
          autoHass.calls[0].data.target_temp_high === 24.0,
        JSON.stringify(autoHass.calls),
      );

      // 4. Mode popup + confirm_modes 2-tap
      const heatCard = mounted[0].card;
      const heatHass = mounted[0].hass;
      heatCard.shadowRoot.querySelector('.center-orb').click();
      const coolOpt = Array.from(heatCard.shadowRoot.querySelectorAll('.pop-item')).find((b) =>
        b.textContent.includes('Koelen'),
      );
      coolOpt.click();
      const afterFirstTap = heatHass.calls.length;
      const confirmOpt = heatCard.shadowRoot.querySelector('.pop-item.is-confirm');
      assert('confirm_modes_blocks_first_tap', afterFirstTap === 0 && Boolean(confirmOpt));
      confirmOpt.click();
      assert(
        'confirm_modes_executes_second_tap',
        heatHass.calls.length === 1 && heatHass.calls[0].data.hvac_mode === 'cool',
      );

      // 5. DHW footer Room toggle
      const dhwCard = mounted[1].card;
      const roomBtn = dhwCard.shadowRoot.querySelector('.footer-btn');
      assert('dhw_footer_room_btn_exists', Boolean(roomBtn) && roomBtn.textContent.includes('Kamer'));
      roomBtn.click();
      assert('dhw_footer_toggles_to_room_temp', dhwCard.shadowRoot.querySelector('.center-temp').textContent.includes('18,6'));

      // 6. Summer mode (CV UIT / Alleen heet water) + 2-row All Off menu
      const summerCard = mounted[4].card;
      assert(
        'summer_mode_shows_cv_uit_and_dhw_only',
        summerCard.shadowRoot.querySelector('.sym-top').textContent.includes('CV UIT') &&
          summerCard.shadowRoot.querySelector('.target-line').textContent.includes('Alleen heet water'),
      );
      const allOffCard = mounted[5].card;
      allOffCard.shadowRoot.querySelector('.center-orb').click();
      const popTitles = Array.from(allOffCard.shadowRoot.querySelectorAll('.pop-section-title')).map((e) => e.textContent);
      assert(
        'popup_has_2_titled_sections_ruimte_heet_water',
        Boolean(allOffCard.shadowRoot.querySelector('.mode-popup.has-dhw-row')) &&
          popTitles[0] === 'RUIMTE' &&
          popTitles[1] === 'HEET WATER',
      );
      assert(
        'all_off_shows_alles_uit_and_boiler_uit',
        allOffCard.shadowRoot.querySelector('.target-line').textContent.includes('Alles uit') &&
          allOffCard.shadowRoot.querySelector('.card-footer').textContent.includes('(uit)'),
      );

      // 7. Touch scroll protection: touch pointerdown on SVG body (not grab-handle) must NOT write
      const svgEl = mounted[0].card.shadowRoot.querySelector('.dial-svg');
      const callsBefore = heatHass.calls.length;
      svgEl.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 9, clientX: 50, clientY: 50, bubbles: true }));
      svgEl.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', pointerId: 9, clientX: 50, clientY: 150, bubbles: true }));
      assert('touch_scroll_no_accidental_write', heatHass.calls.length === callsBefore);

      // 8. Hostile XSS test
      const xssCard = document.createElement('heatpump-thermostat-card');
      xssCard.setConfig({ ...clone(BASE_CFG), name: '<img src=x onerror="window.__xss=true">' });
      xssCard.hass = makeHass({}, true);
      document.body.appendChild(xssCard);
      assert('xss_inert', !window.__xss && xssCard.shadowRoot.querySelector('img') === null);

      // 9. Zero page errors
      assert('zero_page_errors', pageErrors.length === 0, JSON.stringify(pageErrors));

      document.getElementById('e2e-results').textContent = JSON.stringify(results, null, 2);
      document.title = 'E2E_DONE';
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
  res.end(HARNESS_HTML);
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

try {
  // 1. Run real Chromium E2E assertions via --dump-dom with virtual-time-budget
  const { stdout: domOut } = await execFileAsync(
    '/usr/bin/chromium',
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--virtual-time-budget=3500',
      '--dump-dom',
      `${baseUrl}/?mode=assert`,
    ],
    { encoding: 'utf8', timeout: 60_000, maxBuffer: 10 * 1024 * 1024 },
  );

  const match = domOut.match(/<pre id="e2e-results"[^>]*>([\s\S]*?)<\/pre>/);
  if (!match) {
    throw new Error('E2E results block not found in Chromium DOM output');
  }
  const results = JSON.parse(match[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  let failed = 0;
  for (const r of results) {
    console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ` (${r.detail})` : ''}`);
    if (!r.pass) failed++;
  }
  if (failed > 0) {
    process.exitCode = 1;
    throw new Error(`${failed} Chromium E2E assertion(s) failed`);
  }

  // 2. Capture 2x retina visual verification screenshots of the REAL compiled card (Dark 3x2 + Light 3x1)
  const darkPng = resolve(OUT_DIR, 'e2e_compiled_dark.png');
  await execFileAsync(
    '/usr/bin/chromium',
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1280,1040',
      '--force-device-scale-factor=2',
      '--virtual-time-budget=2000',
      `--screenshot=${darkPng}`,
      `${baseUrl}/?mode=dark`,
    ],
    { timeout: 60_000 },
  );
  console.log(`Captured ${darkPng}`);

  const lightPng = resolve(OUT_DIR, 'e2e_compiled_light.png');
  await execFileAsync(
    '/usr/bin/chromium',
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1280,580',
      '--force-device-scale-factor=2',
      '--virtual-time-budget=2000',
      `--screenshot=${lightPng}`,
      `${baseUrl}/?mode=light`,
    ],
    { timeout: 60_000 },
  );
  console.log(`Captured ${lightPng}`);
} finally {
  server.close();
}
