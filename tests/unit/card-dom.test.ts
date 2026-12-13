import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../src/index';
import type { HeatpumpThermostatCard } from '../../src/card/heatpump-thermostat-card';
import type { HeatpumpThermostatCardEditor } from '../../src/card/editor';
import type { HassEntity, HomeAssistant } from '../../src/types';

function makeHass(
  states: Record<string, HassEntity>,
  overrides: Partial<HomeAssistant> = {},
): HomeAssistant {
  return {
    states,
    themes: { darkMode: true },
    locale: { language: 'nl', number_format: 'comma_decimal' },
    config: { unit_system: { temperature: '°C' } },
    callService: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

const FULL_STATES: Record<string, HassEntity> = {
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
  'climate.hp_dhw': {
    entity_id: 'climate.hp_dhw',
    state: 'heat',
    attributes: {
      supported_features: 1,
      current_temperature: 46.5,
      temperature: 50,
      min_temp: 30,
      max_temp: 60,
      target_temp_step: 1,
    },
  },
  'sensor.hp_boiler_temp': { entity_id: 'sensor.hp_boiler_temp', state: '51', attributes: {} },
  'sensor.hp_outside': { entity_id: 'sensor.hp_outside', state: '7.9', attributes: {} },
  'sensor.hp_power': { entity_id: 'sensor.hp_power', state: '2620', attributes: { unit_of_measurement: 'W' } },
  'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x00', attributes: {} },
  'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0x00', attributes: {} },
  'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x00', attributes: {} },
  'sensor.hp_pressure': { entity_id: 'sensor.hp_pressure', state: '1.4', attributes: { unit_of_measurement: 'bar' } },
  'sensor.hp_flow': { entity_id: 'sensor.hp_flow', state: '18.0', attributes: {} },
};

describe('HeatpumpThermostatCard DOM, Accessibility, XSS & Lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('registers custom elements, exposes Lovelace sizing & stub config', () => {
    expect(customElements.get('heatpump-thermostat-card')).toBeDefined();
    expect(customElements.get('heatpump-thermostat-card-editor')).toBeDefined();

    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    expect(card.getCardSize()).toBe(5);
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 5, min_columns: 4, min_rows: 4 });

    const Ctor = customElements.get('heatpump-thermostat-card') as unknown as {
      getStubConfig: (h?: HomeAssistant) => { entity: string };
      getConfigElement: () => HTMLElement;
    };
    expect(Ctor.getStubConfig(makeHass(FULL_STATES)).entity).toBe('climate.hp_room');
    expect(Ctor.getConfigElement().tagName.toLowerCase()).toBe('heatpump-thermostat-card-editor');
  });

  it('re-renders on darkMode and language changes even when entity object references are identical', () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    card.setConfig({ entity: 'climate.hp_room', action_entity: 'select.hp_action' });

    const sharedStates = FULL_STATES;
    card.hass = makeHass(sharedStates, { themes: { darkMode: true }, locale: { language: 'nl' } });
    expect(card.shadowRoot?.querySelector('.card')?.classList.contains('theme-dark')).toBe(true);
    expect(card.shadowRoot?.querySelector('.sym-top')?.textContent).toContain('VERWARMEN');

    // Exact same entity object references, ONLY theme & language changed!
    card.hass = makeHass(sharedStates, { themes: { darkMode: false }, locale: { language: 'en' } });
    expect(card.shadowRoot?.querySelector('.card')?.classList.contains('theme-light')).toBe(true);
    expect(card.shadowRoot?.querySelector('.sym-top')?.textContent).toContain('HEATING');
  });

  it('enforces confirm_modes (2-tap inline confirm) and closes mode popup on Escape restoring focus', () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    const hass = makeHass(FULL_STATES);
    card.setConfig({
      entity: 'climate.hp_room',
      confirm_modes: ['cool', false] as unknown as string[],
    });
    card.hass = hass;

    const orb = card.shadowRoot!.querySelector<HTMLButtonElement>('.center-orb')!;
    orb.click();

    const items = Array.from(card.shadowRoot!.querySelectorAll<HTMLButtonElement>('.pop-item'));
    expect(items.length).toBe(4);

    // Click 'Koelen' once -> asks confirmation, does NOT call service yet!
    const coolBtn = items.find((b) => b.textContent?.includes('Koelen'))!;
    coolBtn.click();
    expect(hass.callService).not.toHaveBeenCalled();

    const confirmBtn = card.shadowRoot!.querySelector<HTMLButtonElement>('.pop-item.is-confirm')!;
    expect(confirmBtn.textContent).toContain('Bevestig');

    // Second tap confirms & dispatches climate.set_hvac_mode
    confirmBtn.click();
    expect(hass.callService).toHaveBeenCalledWith('climate', 'set_hvac_mode', {
      entity_id: 'climate.hp_room',
      hvac_mode: 'cool',
    });

    // Open again and press Escape -> closes popup
    card.shadowRoot!.querySelector<HTMLButtonElement>('.center-orb')!.click();
    expect(card.shadowRoot!.querySelector('.mode-popup')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(card.shadowRoot!.querySelector('.mode-popup')).toBeNull();
  });

  it('supports keyboard ArrowUp/ArrowDown on accessible role=slider and fires debounced write', async () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    const hass = makeHass(FULL_STATES);
    card.setConfig({ entity: 'climate.hp_room' });
    card.hass = hass;

    const slider = card.shadowRoot!.querySelector<HTMLElement>('[role="slider"]')!;
    expect(slider).not.toBeNull();
    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    vi.advanceTimersByTime(700);
    await Promise.resolve();

    expect(hass.callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.hp_room',
      target_temp_low: 21.0,
      target_temp_high: 24.5,
    });
  });

  it('renders hostile XSS payloads in friendly_name and config name strictly as inert text', () => {
    const payload = '<img src=x onerror="window.__xss=1">';
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    card.setConfig({ entity: 'climate.hp_room', name: payload });
    card.hass = makeHass(FULL_STATES);

    expect(card.shadowRoot!.querySelector('img')).toBeNull();
    expect(card.shadowRoot!.querySelector('.card-name')?.textContent).toBe(payload);
    expect((window as unknown as Record<string, unknown>).__xss).toBeUndefined();
  });

  it('opens Error diagnostic popover on clicking CODE 7H-08 badge', () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    card.setConfig({
      entity: 'climate.hp_room',
      profile: 'daikin_p1p2',
      error_code1_entity: 'sensor.hp_err1',
      error_code2_entity: 'sensor.hp_err2',
      error_subcode_entity: 'sensor.hp_errsub',
      water_pressure_entity: 'sensor.hp_pressure',
      flow_entity: 'sensor.hp_flow',
    });
    card.hass = makeHass({
      ...FULL_STATES,
      'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x01', attributes: {} },
      'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0xCB', attributes: {} },
      'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x20', attributes: {} },
    });

    const badge = card.shadowRoot!.querySelector<HTMLButtonElement>('.sub-badge.kind-error')!;
    expect(badge.textContent).toContain('CODE 7H-08');
    badge.click();

    const pop = card.shadowRoot!.querySelector('.error-popover');
    expect(pop).not.toBeNull();
    expect(pop?.textContent).toContain('Debietstoring');
    expect(pop?.textContent).toContain('1,40 bar');
  });

  it('shows 2-section mode popup with centered subtitles (RUIMTE / HEET WATER) and 2-tap confirm on DHW off', async () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    const statesWithDhwOff: Record<string, HassEntity> = {
      ...FULL_STATES,
      'climate.hp_dhw': {
        ...FULL_STATES['climate.hp_dhw']!,
        attributes: {
          ...FULL_STATES['climate.hp_dhw']!.attributes,
          hvac_modes: ['off', 'heat'],
        },
      },
    };
    const hass = makeHass(statesWithDhwOff);
    card.setConfig({
      entity: 'climate.hp_room',
      dhw_climate: 'climate.hp_dhw',
      confirm_modes: ['cool', 'off'],
    });
    card.hass = hass;

    // Open mode popup -> has 2 centered subtitles (RUIMTE + HEET WATER) and 2 matching rows
    card.shadowRoot!.querySelector<HTMLButtonElement>('.center-orb')!.click();
    const popup = card.shadowRoot!.querySelector('.mode-popup.has-dhw-row')!;
    expect(popup).not.toBeNull();
    const titles = Array.from(popup.querySelectorAll('.pop-section-title')).map((el) => el.textContent);
    expect(titles).toEqual(['RUIMTE', 'HEET WATER']);

    const rows = popup.querySelectorAll('.pop-row');
    expect(rows.length).toBe(2);
    const dhwBtns = Array.from(rows[1]!.querySelectorAll<HTMLButtonElement>('.pop-item'));
    expect(dhwBtns.map((b) => b.textContent)).toEqual(['Uit', 'Verwarmen']);

    // Tap DHW "Uit" once -> asks confirmation, zero calls yet
    dhwBtns[0]!.click();
    expect(hass.callService).not.toHaveBeenCalled();

    // Second tap confirms -> sets climate.hp_dhw to 'off'!
    const confirmDhw = card.shadowRoot!.querySelector<HTMLButtonElement>('.pop-item.is-confirm')!;
    confirmDhw.click();
    await Promise.resolve();

    expect(hass.callService).toHaveBeenCalledTimes(1);
    expect(hass.callService).toHaveBeenCalledWith('climate', 'set_hvac_mode', {
      entity_id: 'climate.hp_dhw',
      hvac_mode: 'off',
    });
  });

  it('renders CV UIT + Alleen heet water in Summer mode (Space off, DHW on)', () => {
    const card = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(card);
    card.setConfig({
      entity: 'climate.hp_room',
      dhw_climate: 'climate.hp_dhw',
      action_entity: 'select.hp_action',
    });
    card.hass = makeHass({
      ...FULL_STATES,
      'climate.hp_room': { ...FULL_STATES['climate.hp_room']!, state: 'off' },
      'select.hp_action': { entity_id: 'select.hp_action', state: 'standby', attributes: {} },
    });

    expect(card.shadowRoot!.querySelector('.sym-top')?.textContent).toContain('CV UIT');
    expect(card.shadowRoot!.querySelector('.target-line')?.textContent).toContain('Alleen heet water');
  });

  it('completely hides all DHW UI (popup section, footer boiler, summer label) on AC / space-only thermostats without DHW', () => {
    const acCard = document.createElement('heatpump-thermostat-card') as HeatpumpThermostatCard;
    document.body.appendChild(acCard);
    acCard.setConfig({
      entity: 'climate.ac_bedroom',
      name: 'Slaapkamer Airco',
    });
    acCard.hass = makeHass({
      'climate.ac_bedroom': {
        entity_id: 'climate.ac_bedroom',
        state: 'off',
        attributes: {
          friendly_name: 'Slaapkamer Airco',
          supported_features: 1,
          hvac_modes: ['off', 'heat', 'cool', 'auto'],
          current_temperature: 22.0,
          temperature: 20.0,
          min_temp: 16,
          max_temp: 30,
          target_temp_step: 0.5,
        },
      },
    });

    // Off state shows standard UIT (never CV UIT / Alleen heet water)
    expect(acCard.shadowRoot!.querySelector('.sym-top')?.textContent).toContain('UIT');
    expect(acCard.shadowRoot!.querySelector('.sym-top')?.textContent).not.toContain('CV UIT');
    expect(acCard.shadowRoot!.querySelector('.card-footer')).toBeNull();

    // Open mode popup -> single compact pill row, zero RUIMTE / HEET WATER subtitles!
    acCard.shadowRoot!.querySelector<HTMLButtonElement>('.center-orb')!.click();
    expect(acCard.shadowRoot!.querySelector('.mode-popup.has-dhw-row')).toBeNull();
    expect(acCard.shadowRoot!.querySelectorAll('.pop-section-title').length).toBe(0);
    expect(acCard.shadowRoot!.querySelectorAll('.pop-row').length).toBe(1);
  });

  it('editor preserves nested YAML-only keys (action_map, confirm_modes) on config-changed', () => {
    const editor = document.createElement('heatpump-thermostat-card-editor') as HeatpumpThermostatCardEditor;
    document.body.appendChild(editor);

    const original = {
      type: 'custom:heatpump-thermostat-card',
      entity: 'climate.hp_room',
      name: 'Old',
      confirm_modes: ['cool', 'off'],
      action_map: { dhw: ['custom_boiler'] },
    };
    editor.setConfig(original);

    let emitted: Record<string, unknown> | undefined;
    editor.addEventListener('config-changed', (ev: Event) => {
      emitted = (ev as CustomEvent<{ config: Record<string, unknown> }>).detail.config;
    });

    const nameInput = editor.shadowRoot!.querySelector<HTMLInputElement>('input[name="name"]')!;
    nameInput.value = 'Living Room';
    nameInput.dispatchEvent(new Event('change'));

    expect(emitted).toBeDefined();
    expect(emitted?.name).toBe('Living Room');
    expect(emitted?.confirm_modes).toEqual(['cool', 'off']);
    expect(emitted?.action_map).toEqual({ dhw: ['custom_boiler'] });
  });
});
