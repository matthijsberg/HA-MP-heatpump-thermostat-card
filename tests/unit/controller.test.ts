import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThermostatController } from '../../src/state/controller';
import { resolveTargetSpec } from '../../src/state/resolver';
import type { HassEntity, HomeAssistant } from '../../src/types';

function createHarness(initialStates: Record<string, HassEntity>, debounceMs = 700) {
  let states = { ...initialStates };
  const callService = vi.fn().mockResolvedValue(undefined);
  const onChange = vi.fn();
  const onError = vi.fn();

  const hass: HomeAssistant = {
    get states() {
      return states;
    },
    callService,
  };

  const ctrl = new ThermostatController({
    onChange,
    onError,
    getHass: () => hass,
    getDebounceMs: () => debounceMs,
    getTargetSpecForEntity: (eid) =>
      resolveTargetSpec(states[eid], { tempUnit: '°C', isDhw: eid === 'climate.dhw' }),
  });

  return {
    ctrl,
    hass,
    callService,
    onChange,
    onError,
    setStates: (next: Record<string, HassEntity>) => {
      states = next;
    },
  };
}

const ROOM_RANGE: HassEntity = {
  entity_id: 'climate.room',
  state: 'auto',
  attributes: {
    supported_features: 402,
    current_temperature: 21.5,
    target_temp_low: 20.5,
    target_temp_high: 24.5,
    min_temp: 15,
    max_temp: 30,
    target_temp_step: 0.5,
  },
};

const DHW_SINGLE: HassEntity = {
  entity_id: 'climate.dhw',
  state: 'heat',
  attributes: {
    supported_features: 1,
    current_temperature: 46,
    temperature: 50,
    min_temp: 30,
    max_temp: 60,
    target_temp_step: 1,
  },
};

describe('ThermostatController (entity isolation, P1P2 debounce, DragDraft vs PendingEdit)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('coalesces rapid low + high taps in Auto mode into ONE single climate.set_temperature call', async () => {
    const { ctrl, callService } = createHarness({ 'climate.room': ROOM_RANGE });
    const spec = resolveTargetSpec(ROOM_RANGE, { tempUnit: '°C', isDhw: false });

    ctrl.stepSetpoint('climate.room', spec, 'low', { delta: 0.5 });
    ctrl.stepSetpoint('climate.room', spec, 'low', { delta: 0.5 });
    ctrl.stepSetpoint('climate.room', spec, 'high', { delta: -0.5 });

    expect(callService).not.toHaveBeenCalled();
    vi.advanceTimersByTime(700);
    await Promise.resolve();

    expect(callService).toHaveBeenCalledTimes(1);
    expect(callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.room',
      target_temp_low: 21.5,
      target_temp_high: 24.0,
    });
  });

  it('never retargets a pending boiler edit to room when switching view before debounce fires', async () => {
    const { ctrl, callService } = createHarness({
      'climate.room': ROOM_RANGE,
      'climate.dhw': DHW_SINGLE,
    });
    const dhwSpec = resolveTargetSpec(DHW_SINGLE, { tempUnit: '°C', isDhw: true });

    ctrl.stepSetpoint('climate.dhw', dhwSpec, 'temperature', { delta: 2 });
    // User immediately toggles to room view BEFORE 700ms expires
    ctrl.setViewOverride('room');
    await Promise.resolve();

    expect(callService).toHaveBeenCalledTimes(1);
    expect(callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.dhw',
      temperature: 52,
    });
  });

  it('on pointercancel, discards DragDraft with zero writes AND re-arms pre-drag dirty tap edit', async () => {
    const { ctrl, callService } = createHarness({ 'climate.room': ROOM_RANGE });
    const spec = resolveTargetSpec(ROOM_RANGE, { tempUnit: '°C', isDhw: false });

    // Pre-drag tap (+0.5 on low -> 21.0)
    ctrl.stepSetpoint('climate.room', spec, 'low', { delta: 0.5 });
    vi.advanceTimersByTime(300);

    // Drag starts and moves to 23.0, then gets pointercancel!
    ctrl.startDrag(1, 'climate.room', spec, 'low', 21.0);
    ctrl.updateDrag(1, 23.0, spec);
    ctrl.cancelDrag(1);

    expect(callService).not.toHaveBeenCalled();
    // Re-armed debounce dispatches the pre-drag 21.0 (NOT cancelled 23.0!)
    vi.advanceTimersByTime(700);
    await Promise.resolve();

    expect(callService).toHaveBeenCalledTimes(1);
    expect(callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.room',
      target_temp_low: 21.0,
      target_temp_high: 24.5,
    });
  });

  it('on pointerup after pre-drag tap, compares FULL merged payload so pre-drag edit is never stranded', async () => {
    const { ctrl, callService } = createHarness({ 'climate.room': ROOM_RANGE });
    const spec = resolveTargetSpec(ROOM_RANGE, { tempUnit: '°C', isDhw: false });

    // Tap low (+0.5 -> 21.0), then start drag on high at 24.5 and release at 24.5 (unchanged high!)
    ctrl.stepSetpoint('climate.room', spec, 'low', { delta: 0.5 });
    ctrl.startDrag(2, 'climate.room', spec, 'high', 24.5);
    ctrl.endDrag(2);
    await Promise.resolve();

    // Full merged payload differs from authoritative (21.0 vs 20.5) -> dispatched immediately, not stranded!
    expect(callService).toHaveBeenCalledTimes(1);
    expect(callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.room',
      target_temp_low: 21.0,
      target_temp_high: 24.5,
    });
    expect(ctrl.hasActiveInteraction()).toBe(false);
  });

  it('defers 10s peek auto-return while dragging, and clears view once drag finishes', async () => {
    const { ctrl } = createHarness({
      'climate.room': ROOM_RANGE,
      'climate.dhw': DHW_SINGLE,
    });
    const dhwSpec = resolveTargetSpec(DHW_SINGLE, { tempUnit: '°C', isDhw: true });

    ctrl.setViewOverride('dhw');
    expect(ctrl.getViewOverride()).toBe('dhw');

    // Start dragging right before 10s expires (restarts timer -> advance 10s while holding drag)
    ctrl.startDrag(5, 'climate.dhw', dhwSpec, 'temperature', 50);
    vi.advanceTimersByTime(10_000);
    // Still in 'dhw' because drag is held!
    expect(ctrl.getViewOverride()).toBe('dhw');

    ctrl.endDrag(5);
    await Promise.resolve();
    expect(ctrl.getViewOverride()).toBeNull();
  });

  it('discards dirty PendingEdit cleanly if entity went off before flush', async () => {
    const { ctrl, callService, setStates } = createHarness({ 'climate.room': ROOM_RANGE });
    const spec = resolveTargetSpec(ROOM_RANGE, { tempUnit: '°C', isDhw: false });

    ctrl.stepSetpoint('climate.room', spec, 'low', { delta: 0.5 });
    setStates({ 'climate.room': { ...ROOM_RANGE, state: 'off' } });

    vi.advanceTimersByTime(700);
    await Promise.resolve();

    expect(callService).not.toHaveBeenCalled();
    expect(ctrl.hasActiveInteraction()).toBe(false);
    expect(ctrl.getWriteErrorNotice()).toBe('write_failed');
  });

  it('holds optimistic value up to 12s for slow P1P2 echo, and clears early when echo arrives', async () => {
    const { ctrl, hass, setStates } = createHarness({ 'climate.dhw': DHW_SINGLE });
    const dhwSpec = resolveTargetSpec(DHW_SINGLE, { tempUnit: '°C', isDhw: true });

    ctrl.stepSetpoint('climate.dhw', dhwSpec, 'temperature', { delta: 2 });
    vi.advanceTimersByTime(700);
    await Promise.resolve();

    // Still holds 52 while HA still reports 50
    expect(ctrl.getEffectiveSetpoints('climate.dhw', 50, null, null).temperature).toBe(52);

    // Matching echo arrives from P1P2MQTT -> clears cleanly
    setStates({
      'climate.dhw': { ...DHW_SINGLE, attributes: { ...DHW_SINGLE.attributes, temperature: 52 } },
    });
    ctrl.reconcileWithHass(hass);
    expect(ctrl.getPending('climate.dhw')).toBeUndefined();
  });

  it('flushes dirty edits on dispose() (disconnectedCallback)', async () => {
    const { ctrl, callService } = createHarness({ 'climate.dhw': DHW_SINGLE });
    const dhwSpec = resolveTargetSpec(DHW_SINGLE, { tempUnit: '°C', isDhw: true });

    ctrl.stepSetpoint('climate.dhw', dhwSpec, 'temperature', { delta: 1 });
    ctrl.dispose();
    await Promise.resolve();

    expect(callService).toHaveBeenCalledTimes(1);
    expect(callService).toHaveBeenCalledWith('climate', 'set_temperature', {
      entity_id: 'climate.dhw',
      temperature: 51,
    });
  });
});
