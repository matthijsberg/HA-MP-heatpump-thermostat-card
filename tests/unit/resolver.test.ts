import { describe, expect, it, vi } from 'vitest';
import {
  clampToGrid,
  normalizeConfig,
  normalizePressureToBar,
  resolveCardState,
  resolveTargetSpec,
} from '../../src/state/resolver';
import type { CardConfig, HassEntity, HomeAssistant } from '../../src/types';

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

describe('normalizeConfig (YAML 1.1 safety & immutable clone)', () => {
  it('normalizes YAML 1.1 boolean false to off in confirm_modes, hvac_modes and action_map', () => {
    const frozen = Object.freeze({
      entity: 'climate.heatpump_living_room',
      confirm_modes: ['cool', false],
      hvac_modes: [false, 'heat', 'cool', 'auto'],
      action_map: {
        heating: ['Heat_Active'],
        dhw: ['Hot_Water'],
      },
    }) as unknown as CardConfig;

    const cfg = normalizeConfig(frozen);
    expect(cfg.confirmModes.has('off')).toBe(true);
    expect(cfg.confirmModes.has('cool')).toBe(true);
    expect(cfg.hvacModesFilter).toEqual(['off', 'heat', 'cool', 'auto']);
    // Per-key merge preserves defaults for unmentioned keys while lowercasing user aliases
    expect(cfg.actionAliasMap.get('heat_active')).toBe('heating');
    expect(cfg.actionAliasMap.get('hot_water')).toBe('dhw');
    expect(cfg.actionAliasMap.get('idle')).toBe('standby');
    expect(cfg.actionAliasMap.get('off')).toBe('off');
  });

  it('throws when entity is missing', () => {
    expect(() => normalizeConfig({ entity: '' })).toThrow();
  });
});

describe('resolveTargetSpec (HA climate capability matrix)', () => {
  it('handles range-only Daikin MQTT HVAC (supported_features: 402) in heat, cool, and auto', () => {
    const baseAttrs = {
      supported_features: 402, // bit 2 (range) set, bit 1 (single) NOT set
      min_temp: 15,
      max_temp: 30,
      target_temp_step: 0.5,
      target_temp_low: 20.5,
      target_temp_high: 24.5,
    };

    const heatSpec = resolveTargetSpec(
      { entity_id: 'climate.hp', state: 'heat', attributes: baseAttrs },
      { tempUnit: '°C', isDhw: false },
    );
    expect(heatSpec).toMatchObject({
      writable: true,
      uiKind: 'single_low',
      servicePayloadKind: 'range',
      canEditLow: true,
      canEditHigh: false,
    });

    const coolSpec = resolveTargetSpec(
      { entity_id: 'climate.hp', state: 'cool', attributes: baseAttrs },
      { tempUnit: '°C', isDhw: false },
    );
    expect(coolSpec).toMatchObject({
      writable: true,
      uiKind: 'single_high',
      servicePayloadKind: 'range',
      canEditLow: false,
      canEditHigh: true,
    });

    const autoSpec = resolveTargetSpec(
      { entity_id: 'climate.hp', state: 'auto', attributes: baseAttrs },
      { tempUnit: '°C', isDhw: false },
    );
    expect(autoSpec).toMatchObject({
      writable: true,
      uiKind: 'dual',
      servicePayloadKind: 'range',
      canEditLow: true,
      canEditHigh: true,
    });
  });

  it('handles mixed 1|2 entity: single payload in heat/cool, range payload in heat_cool, non-writable if heat_cool range attrs null', () => {
    const heat = resolveTargetSpec(
      {
        entity_id: 'climate.mixed',
        state: 'heat',
        attributes: {
          supported_features: 3,
          temperature: 21,
          target_temp_low: null,
          target_temp_high: null,
          min_temp: 10,
          max_temp: 30,
          target_temp_step: 0.5,
        },
      },
      { tempUnit: '°C', isDhw: false },
    );
    expect(heat).toMatchObject({ writable: true, uiKind: 'single', servicePayloadKind: 'single' });

    const heatCoolReady = resolveTargetSpec(
      {
        entity_id: 'climate.mixed',
        state: 'heat_cool',
        attributes: {
          supported_features: 3,
          temperature: null,
          target_temp_low: 20,
          target_temp_high: 24,
        },
      },
      { tempUnit: '°C', isDhw: false },
    );
    expect(heatCoolReady).toMatchObject({ writable: true, uiKind: 'dual', servicePayloadKind: 'range' });

    // Momentarily null range attributes in heat_cool MUST NOT fall through to single { temperature }!
    const heatCoolNullRange = resolveTargetSpec(
      {
        entity_id: 'climate.mixed',
        state: 'heat_cool',
        attributes: {
          supported_features: 3,
          temperature: 21,
          target_temp_low: null,
          target_temp_high: null,
        },
      },
      { tempUnit: '°C', isDhw: false },
    );
    expect(heatCoolNullRange).toMatchObject({ writable: false, uiKind: 'none', servicePayloadKind: 'none' });
  });

  it('supports single-target auto entity cleanly', () => {
    const singleAuto = resolveTargetSpec(
      {
        entity_id: 'climate.single_auto',
        state: 'auto',
        attributes: { supported_features: 1, temperature: 20.5 },
      },
      { tempUnit: '°C', isDhw: false },
    );
    expect(singleAuto).toMatchObject({ writable: true, uiKind: 'single', servicePayloadKind: 'single' });
  });

  it('disables single-target entity when temperature is null, when off, or on non-thermal range mode dry', () => {
    expect(
      resolveTargetSpec(
        { entity_id: 'climate.a', state: 'heat', attributes: { supported_features: 1, temperature: null } },
        { tempUnit: '°C', isDhw: false },
      ).writable,
    ).toBe(false);

    expect(
      resolveTargetSpec(
        { entity_id: 'climate.a', state: 'off', attributes: { supported_features: 1, temperature: 20 } },
        { tempUnit: '°C', isDhw: false },
      ).writable,
    ).toBe(false);

    expect(
      resolveTargetSpec(
        {
          entity_id: 'climate.a',
          state: 'dry',
          attributes: { supported_features: 2, target_temp_low: 20, target_temp_high: 24 },
        },
        { tempUnit: '°C', isDhw: false },
      ).writable,
    ).toBe(false);
  });

  it('disables only the infeasible endpoint when current separation near edge is narrower than deadband', () => {
    const spec = resolveTargetSpec(
      {
        entity_id: 'climate.edge',
        state: 'heat_cool',
        attributes: {
          supported_features: 2,
          min_temp: 15,
          max_temp: 30,
          target_temp_step: 0.5,
          target_temp_low: 15,
          target_temp_high: 16,
        },
      },
      { tempUnit: '°C', isDhw: false, minDeadbandConfig: 2.0 },
    );
    // Low feasible interval is [15, 14] -> empty! High feasible interval is [17, 30] -> valid!
    expect(spec.writable).toBe(true);
    expect(spec.canEditLow).toBe(false);
    expect(spec.canEditHigh).toBe(true);
  });
});

describe('units & grid math', () => {
  it('normalizes bar, kPa, MPa, and psi pressure units cleanly', () => {
    expect(normalizePressureToBar(1.4, 'bar')).toBeCloseTo(1.4, 3);
    expect(normalizePressureToBar(140, 'kPa')).toBeCloseTo(1.4, 3);
    expect(normalizePressureToBar(0.14, 'MPa')).toBeCloseTo(1.4, 3);
    expect(normalizePressureToBar(10, 'psi')).toBeCloseTo(0.6895, 3);
    expect(normalizePressureToBar(10, 'unknown_unit')).toBeNull();
  });

  it('snaps and clamps strictly on writable grid', () => {
    expect(clampToGrid(20.74, 15, 0.5, 15, 23.5)).toBe(20.5);
    expect(clampToGrid(25.0, 15, 0.5, 15, 23.5)).toBe(23.5);
    expect(clampToGrid(15, 15, 0.5, 15, 14)).toBeNull();
  });
});

describe('resolveCardState (precedence, DHW, Standby vs Off, Defrost, Errors, Units)', () => {
  const baseConfig = normalizeConfig({
    entity: 'climate.hp_room',
    profile: 'daikin_p1p2',
    action_entity: 'select.hp_action',
    defrost_entity: 'binary_sensor.hp_defrost',
    buh_entity: 'binary_sensor.hp_buh',
    dhw_climate: 'climate.hp_dhw',
    dhw_temp_entity: 'sensor.hp_boiler_temp',
    error_code1_entity: 'sensor.hp_err1',
    error_code2_entity: 'sensor.hp_err2',
    error_subcode_entity: 'sensor.hp_errsub',
    outside_temp_entity: 'sensor.hp_outside',
    power_entity: 'sensor.hp_power',
    water_pressure_entity: 'sensor.hp_pressure',
    flow_entity: 'sensor.hp_flow',
    compressor_entity: 'sensor.hp_comp',
  });

  const baseStates: Record<string, HassEntity> = {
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
        current_temperature: 46.5,
        temperature: 50,
        min_temp: 30,
        max_temp: 60,
        target_temp_step: 1,
      },
    },
    'sensor.hp_boiler_temp': { entity_id: 'sensor.hp_boiler_temp', state: '51.0', attributes: {} },
    'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x00', attributes: {} },
    'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0x00', attributes: {} },
    'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x00', attributes: {} },
    'sensor.hp_outside': { entity_id: 'sensor.hp_outside', state: '7.9', attributes: {} },
    'sensor.hp_power': { entity_id: 'sensor.hp_power', state: '2628', attributes: { unit_of_measurement: 'W' } },
    'sensor.hp_pressure': { entity_id: 'sensor.hp_pressure', state: '1.4', attributes: { unit_of_measurement: 'bar' } },
    'sensor.hp_flow': { entity_id: 'sensor.hp_flow', state: '18.2', attributes: {} },
    'sensor.hp_comp': { entity_id: 'sensor.hp_comp', state: '42', attributes: { unit_of_measurement: 'Hz' } },
  };

  it('resolves active Heating with Outside, Power (kW), and Boiler in footer', () => {
    const st = resolveCardState(makeHass(baseStates), baseConfig);
    expect(st.ringMode).toBe('heat');
    expect(st.actionKind).toBe('heating');
    expect(st.activeView).toBe('room');
    expect(st.footerItems.map((i) => i.key)).toEqual(['outside', 'power', 'boiler']);
    expect(st.footerItems[1]?.value).toBe('2,6 kW');
  });

  it('distinguishes Standby (armed orange ring + standby action) from Off (grey ring + disabled controls)', () => {
    const standby = resolveCardState(
      makeHass({
        ...baseStates,
        'select.hp_action': { entity_id: 'select.hp_action', state: 'off', attributes: {} }, // coerced to standby because mode=heat!
      }),
      baseConfig,
    );
    expect(standby.ringMode).toBe('heat');
    expect(standby.actionKind).toBe('standby');
    expect(standby.targetSpec.writable).toBe(true);

    const off = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_room': { ...baseStates['climate.hp_room']!, state: 'off' },
        'select.hp_action': { entity_id: 'select.hp_action', state: 'off', attributes: {} },
      }),
      baseConfig,
    );
    expect(off.ringMode).toBe('off');
    expect(off.actionKind).toBe('off');
    expect(off.targetSpec.writable).toBe(false);
  });

  it('switches to DHW boiler dial even when room climate is off, and swaps room to footer', () => {
    const dhw = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_room': { ...baseStates['climate.hp_room']!, state: 'off' },
        'select.hp_action': { entity_id: 'select.hp_action', state: 'hot_water', attributes: {} },
      }),
      baseConfig,
    );
    expect(dhw.activeView).toBe('dhw');
    expect(dhw.ringMode).toBe('dhw');
    expect(dhw.actionKind).toBe('dhw');
    expect(dhw.controlledEntityId).toBe('climate.hp_dhw');
    expect(dhw.footerItems[0]).toMatchObject({ key: 'room', interactive: 'toggle_room' });
  });

  it('keeps DHW boiler dial strictly read-only when dhw_climate is not configured', () => {
    const noDhwClimateCfg = normalizeConfig({
      entity: 'climate.hp_room',
      action_entity: 'select.hp_action',
      dhw_temp_entity: 'sensor.hp_boiler_temp',
    });
    const st = resolveCardState(
      makeHass({
        ...baseStates,
        'select.hp_action': { entity_id: 'select.hp_action', state: 'dhw', attributes: {} },
      }),
      noDhwClimateCfg,
    );
    expect(st.activeView).toBe('dhw');
    expect(st.targetSpec.writable).toBe(false);
    expect(st.controlledEntityId).toBeUndefined();
  });

  it('triggers Error [E] ring takeover and non-blocking Warning [W] badge + low pressure kPa check', () => {
    const err = resolveCardState(
      makeHass({
        ...baseStates,
        'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x01', attributes: {} },
        'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0xCB', attributes: {} },
        'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x20', attributes: {} },
      }),
      baseConfig,
    );
    expect(err.ringMode).toBe('error');
    expect(err.error?.code).toBe('7H-08');
    expect(err.subBadges[0]?.kind).toBe('error');

    const warnAndLowP = resolveCardState(
      makeHass({
        ...baseStates,
        'sensor.hp_err1': { entity_id: 'sensor.hp_err1', state: '0x02', attributes: {} },
        'sensor.hp_err2': { entity_id: 'sensor.hp_err2', state: '0x94', attributes: {} },
        'sensor.hp_errsub': { entity_id: 'sensor.hp_errsub', state: '0x00', attributes: {} },
        'sensor.hp_pressure': { entity_id: 'sensor.hp_pressure', state: '65', attributes: { unit_of_measurement: 'kPa' } },
      }),
      baseConfig,
    );
    expect(warnAndLowP.ringMode).toBe('heat'); // Warning does NOT lock heating ring
    expect(warnAndLowP.subBadges.map((b) => b.kind)).toEqual(['warning', 'low_pressure']);
  });

  it('maps hvac_action defrosting automatically when action_entity is omitted', () => {
    const genericCfg = normalizeConfig({ entity: 'climate.hp_room' });
    const st = resolveCardState(
      makeHass({
        'climate.hp_room': {
          ...baseStates['climate.hp_room']!,
          attributes: { ...baseStates['climate.hp_room']!.attributes, hvac_action: 'defrosting' },
        },
      }),
      genericCfg,
    );
    expect(st.actionKind).toBe('heating');
    expect(st.defrostActive).toBe(true);
  });

  it('resolves all 4 independent Space / DHW off combinations cleanly', () => {
    const dhwWithOff: HassEntity = {
      ...baseStates['climate.hp_dhw']!,
      attributes: {
        ...baseStates['climate.hp_dhw']!.attributes,
        hvac_modes: ['off', 'heat'],
      },
    };

    // 1. Space ON + DHW ON
    const bothOn = resolveCardState(makeHass({ ...baseStates, 'climate.hp_dhw': dhwWithOff }), baseConfig);
    expect(bothOn.offCombination).toBe('none');
    expect(bothOn.dhwEnabled).toBe(true);
    expect(bothOn.dhwSupportsOff).toBe(true);

    // 2. Space OFF + DHW ON (Summer mode: CV UIT / Alleen heet water)
    const summer = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_room': { ...baseStates['climate.hp_room']!, state: 'off' },
        'select.hp_action': { entity_id: 'select.hp_action', state: 'standby', attributes: {} },
        'climate.hp_dhw': dhwWithOff,
      }),
      baseConfig,
    );
    expect(summer.ringMode).toBe('off');
    expect(summer.offCombination).toBe('space_only');
    expect(summer.dhwEnabled).toBe(true);

    // 3. Space ON + DHW OFF (footer marks Boiler as "(uit)" and boiler peek shows BOILER UIT)
    const dhwOff = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_dhw': { ...dhwWithOff, state: 'off' },
      }),
      baseConfig,
    );
    expect(dhwOff.ringMode).toBe('heat');
    expect(dhwOff.offCombination).toBe('dhw_only');
    expect(dhwOff.dhwEnabled).toBe(false);
    expect(dhwOff.footerItems.find((i) => i.key === 'boiler')?.value).toContain('(uit)');

    const dhwOffPeek = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_dhw': { ...dhwWithOff, state: 'off' },
      }),
      baseConfig,
      { viewOverride: 'dhw' },
    );
    expect(dhwOffPeek.activeView).toBe('dhw');
    expect(dhwOffPeek.ringMode).toBe('off');
    expect(dhwOffPeek.actionKind).toBe('off');

    // 4. Space OFF + DHW OFF (Alles uit)
    const allOff = resolveCardState(
      makeHass({
        ...baseStates,
        'climate.hp_room': { ...baseStates['climate.hp_room']!, state: 'off' },
        'select.hp_action': { entity_id: 'select.hp_action', state: 'off', attributes: {} },
        'climate.hp_dhw': { ...dhwWithOff, state: 'off' },
      }),
      baseConfig,
    );
    expect(allOff.ringMode).toBe('off');
    expect(allOff.offCombination).toBe('all_off');
    expect(allOff.dhwEnabled).toBe(false);
  });

  it('respects Fahrenheit unit_system cleanly', () => {
    const st = resolveCardState(
      makeHass(
        {
          'climate.hp_room': {
            entity_id: 'climate.hp_room',
            state: 'heat',
            attributes: { supported_features: 1, current_temperature: 68, temperature: 72 },
          },
        },
        { config: { unit_system: { temperature: '°F' } }, locale: { language: 'en' } },
      ),
      normalizeConfig({ entity: 'climate.hp_room' }),
    );
    expect(st.tempUnit).toBe('°F');
    expect(st.targetSpec.min).toBe(59);
    expect(st.targetSpec.max).toBe(86);
    expect(st.targetSpec.step).toBe(1);
  });
});
