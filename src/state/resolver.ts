import {
  decodeP1P2Error,
  parsePreDecodedError,
} from '../daikin-p1p2-errors';
import { formatDecimal, getTranslations, resolveLocale } from '../i18n';
import type {
  ActionMapConfig,
  BackgroundStyle,
  CanonicalAction,
  CardConfig,
  CardProfile,
  DhwControlMode,
  ErrorCodeFormat,
  ErrorInfo,
  HassEntity,
  HomeAssistant,
  Locale,
  NormalizedConfig,
  ResolvedCardState,
  SubStatusBadge,
  TargetSpec,
  TelemetryItem,
} from '../types';

const DEFAULT_ACTION_MAP: Readonly<Record<CanonicalAction, readonly string[]>> = {
  heating: ['heating'],
  cooling: ['cooling'],
  dhw: ['dhw', 'hot_water', 'water_heating'],
  standby: ['standby', 'idle'],
  off: ['off'],
};

const CANONICAL_ACTIONS: readonly CanonicalAction[] = [
  'heating',
  'cooling',
  'dhw',
  'standby',
  'off',
];

const RANGE_THERMAL_MODES = new Set(['heat_cool', 'auto', 'heat', 'cool']);

export function normalizeYamlToken(val: unknown): string | null {
  if (val === false) return 'off';
  if (val === true) return 'on';
  if (typeof val === 'string') {
    const trimmed = val.trim().toLowerCase();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

export function normalizeConfig(rawInput: CardConfig): NormalizedConfig {
  if (!rawInput || typeof rawInput !== 'object') {
    throw new Error('Invalid card configuration');
  }
  if (typeof rawInput.entity !== 'string' || !rawInput.entity.trim()) {
    throw new Error('Configuration requires a valid "entity" (climate.*)');
  }

  // Deep-clone frozen HA config objects safely
  const raw: CardConfig = structuredClone(rawInput);

  const profile: CardProfile = raw.profile === 'daikin_p1p2' ? 'daikin_p1p2' : 'generic';
  const language: 'auto' | Locale =
    raw.language && ['auto', 'nl', 'en', 'de', 'fr'].includes(raw.language)
      ? raw.language
      : 'auto';
  const backgroundStyle: BackgroundStyle =
    raw.background_style === 'neutral' ? 'neutral' : 'soft_fade';

  const rawDebounce = Number(raw.debounce_ms);
  const debounceMs = Number.isFinite(rawDebounce)
    ? Math.max(200, Math.min(2000, Math.round(rawDebounce)))
    : 700;

  const dhwControl: DhwControlMode =
    raw.dhw_control === 'boiler' || raw.dhw_control === 'room' ? raw.dhw_control : 'toggle';
  const showDhw: 'auto' | boolean =
    typeof raw.show_dhw === 'boolean' ? raw.show_dhw : 'auto';

  const errorCodeFormat: ErrorCodeFormat = raw.error_code_format === 'dec' ? 'dec' : 'hex';

  const waterPressureMin =
    typeof raw.water_pressure_min === 'number' && Number.isFinite(raw.water_pressure_min)
      ? raw.water_pressure_min
      : 0.8;

  const confirmModes = new Set<string>();
  if (Array.isArray(raw.confirm_modes)) {
    for (const item of raw.confirm_modes) {
      const tok = normalizeYamlToken(item);
      if (tok) confirmModes.add(tok);
    }
  }

  let hvacModesFilter: string[] | undefined;
  if (Array.isArray(raw.hvac_modes)) {
    const normalized: string[] = [];
    for (const item of raw.hvac_modes) {
      const tok = normalizeYamlToken(item);
      if (tok && !normalized.includes(tok)) normalized.push(tok);
    }
    if (normalized.length > 0) hvacModesFilter = normalized;
  }

  // Build reverse alias -> CanonicalAction Map (per-key merge over defaults, YAML 1.1 safe)
  const mergedBuckets = new Map<CanonicalAction, string[]>();
  for (const action of CANONICAL_ACTIONS) {
    mergedBuckets.set(action, [...DEFAULT_ACTION_MAP[action]]);
  }

  if (raw.action_map && typeof raw.action_map === 'object') {
    const userMap = raw.action_map as ActionMapConfig;
    for (const rawKey of Object.keys(userMap)) {
      const normKey = normalizeYamlToken(rawKey);
      if (!normKey || !(CANONICAL_ACTIONS as readonly string[]).includes(normKey)) continue;
      const canon = normKey as CanonicalAction;
      const list = userMap[rawKey];
      if (!Array.isArray(list)) continue;
      const cleaned: string[] = [];
      for (const alias of list) {
        const tok = normalizeYamlToken(alias);
        if (tok) cleaned.push(tok);
      }
      mergedBuckets.set(canon, cleaned);
    }
  }

  const actionAliasMap = new Map<string, CanonicalAction>();
  for (const [canon, aliases] of mergedBuckets.entries()) {
    for (const alias of aliases) {
      actionAliasMap.set(alias, canon);
    }
  }

  const optEntity = (v: unknown): string | undefined =>
    typeof v === 'string' && v.trim().length > 0 ? v.trim() : undefined;

  const entity = raw.entity.trim();
  const actionEntity = optEntity(raw.action_entity);
  const defrostEntity = optEntity(raw.defrost_entity);
  const buhEntity = optEntity(raw.buh_entity);
  const dhwClimate = optEntity(raw.dhw_climate);
  const dhwTempEntity = optEntity(raw.dhw_temp_entity);
  const dhwEnabledEntity = optEntity(raw.dhw_enabled_entity);
  const errorCode1Entity = optEntity(raw.error_code1_entity);
  const errorCode2Entity = optEntity(raw.error_code2_entity);
  const errorSubcodeEntity = optEntity(raw.error_subcode_entity);
  const errorEntity = optEntity(raw.error_entity);
  const outsideTempEntity = optEntity(raw.outside_temp_entity);
  const powerEntity = optEntity(raw.power_entity);
  const flowEntity = optEntity(raw.flow_entity);
  const waterPressureEntity = optEntity(raw.water_pressure_entity);
  const leavingWaterEntity = optEntity(raw.leaving_water_entity);
  const returnWaterEntity = optEntity(raw.return_water_entity);
  const compressorEntity = optEntity(raw.compressor_entity ?? raw.compressor_rpm_entity);

  const watchedSet = new Set<string>([entity]);
  for (const eid of [
    actionEntity,
    defrostEntity,
    buhEntity,
    dhwClimate,
    dhwTempEntity,
    dhwEnabledEntity,
    errorCode1Entity,
    errorCode2Entity,
    errorSubcodeEntity,
    errorEntity,
    outsideTempEntity,
    powerEntity,
    flowEntity,
    waterPressureEntity,
    leavingWaterEntity,
    returnWaterEntity,
    compressorEntity,
  ]) {
    if (eid) watchedSet.add(eid);
  }

  return {
    raw,
    entity,
    name: optEntity(raw.name),
    profile,
    language,
    backgroundStyle,
    debounceMs,
    minDeadband:
      typeof raw.min_deadband === 'number' && Number.isFinite(raw.min_deadband) && raw.min_deadband >= 0
        ? raw.min_deadband
        : undefined,
    minTempOverride:
      typeof raw.min_temp === 'number' && Number.isFinite(raw.min_temp) ? raw.min_temp : undefined,
    maxTempOverride:
      typeof raw.max_temp === 'number' && Number.isFinite(raw.max_temp) ? raw.max_temp : undefined,
    stepOverride:
      typeof raw.step === 'number' && Number.isFinite(raw.step) && raw.step > 0 ? raw.step : undefined,
    confirmModes,
    hvacModesFilter,
    actionEntity,
    actionAliasMap,
    defrostEntity,
    buhEntity,
    dhwClimate,
    dhwTempEntity,
    dhwEnabledEntity,
    dhwControl,
    showDhw,
    errorCodeFormat,
    errorCode1Entity,
    errorCode2Entity,
    errorSubcodeEntity,
    errorEntity,
    outsideTempEntity,
    powerEntity,
    flowEntity,
    waterPressureEntity,
    waterPressureMin,
    leavingWaterEntity,
    returnWaterEntity,
    compressorEntity,
    watchedEntities: Array.from(watchedSet),
  };
}

export function isEntityAvailable(entity: HassEntity | undefined): entity is HassEntity {
  if (!entity) return false;
  const s = (entity.state ?? '').trim().toLowerCase();
  return s !== '' && s !== 'unavailable' && s !== 'unknown';
}

export function toFiniteNumber(val: unknown): number | null {
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function normalizePressureToBar(value: number, unitRaw: unknown): number | null {
  const unit = typeof unitRaw === 'string' ? unitRaw.trim().toLowerCase() : 'bar';
  if (unit === '' || unit === 'bar') return value;
  if (unit === 'kpa') return value / 100;
  if (unit === 'mpa') return value * 10;
  if (unit === 'psi') return value * 0.0689476;
  return null;
}

/** Round to clean floating precision matching step */
export function roundToStep(value: number, min: number, step: number): number {
  const k = Math.round((value - min) / step);
  const snapped = min + k * step;
  return Math.round(snapped * 1000) / 1000;
}

/** Snap to grid and clamp strictly within [lower, upper] on the writable grid */
export function clampToGrid(
  candidate: number,
  gridMin: number,
  step: number,
  lowerBound: number,
  upperBound: number,
): number | null {
  const kMin = Math.ceil((lowerBound - gridMin) / step - 1e-9);
  const kMax = Math.floor((upperBound - gridMin) / step + 1e-9);
  if (kMax < kMin) return null;
  const kCand = Math.round((candidate - gridMin) / step);
  const kClamped = Math.max(kMin, Math.min(kMax, kCand));
  return Math.round((gridMin + kClamped * step) * 1000) / 1000;
}

export function resolveTargetSpec(
  entity: HassEntity | undefined,
  opts: {
    tempUnit: string;
    isDhw: boolean;
    minOverride?: number;
    maxOverride?: number;
    stepOverride?: number;
    minDeadbandConfig?: number;
  },
): TargetSpec {
  const isF = opts.tempUnit === '°F';
  const defaultMin = opts.isDhw ? (isF ? 86 : 30) : (isF ? 59 : 15);
  const defaultMax = opts.isDhw ? (isF ? 140 : 60) : (isF ? 86 : 30);
  const defaultStep = opts.isDhw ? 1 : (isF ? 1 : 0.5);

  const attrs = entity?.attributes ?? {};
  const min = opts.minOverride ?? toFiniteNumber(attrs.min_temp) ?? defaultMin;
  const max = opts.maxOverride ?? toFiniteNumber(attrs.max_temp) ?? defaultMax;
  const step = opts.stepOverride ?? toFiniteNumber(attrs.target_temp_step) ?? defaultStep;

  const rawDeadband = opts.minDeadbandConfig ?? (isF ? 2.0 : 1.0);
  const validGrid = Number.isFinite(min) && Number.isFinite(max) && max > min && Number.isFinite(step) && step > 0;
  const effectiveDeadband = validGrid
    ? Math.round(Math.max(0, Math.ceil(rawDeadband / step - 1e-9)) * step * 1000) / 1000
    : 0;

  const nonWritable: TargetSpec = {
    writable: false,
    uiKind: 'none',
    servicePayloadKind: 'none',
    min: validGrid ? min : defaultMin,
    max: validGrid ? max : defaultMax,
    step: validGrid ? step : defaultStep,
    effectiveDeadband,
    canEditLow: false,
    canEditHigh: false,
  };

  if (!isEntityAvailable(entity) || !validGrid) {
    return nonWritable;
  }

  const mode = (entity.state ?? '').trim().toLowerCase();
  const features = toFiniteNumber(attrs.supported_features) ?? 0;
  const supportsSingle = (features & 1) !== 0;
  const supportsRange = (features & 2) !== 0;

  if (mode === 'off' || (!supportsSingle && !supportsRange)) {
    return nonWritable;
  }

  const tempVal = toFiniteNumber(attrs.temperature);
  const lowVal = toFiniteNumber(attrs.target_temp_low);
  const highVal = toFiniteNumber(attrs.target_temp_high);
  const hasTemp = tempVal !== null;
  const hasLow = lowVal !== null;
  const hasHigh = highVal !== null;

  // Rule 2: Range payload branch
  if (
    supportsRange &&
    hasLow &&
    hasHigh &&
    (!supportsSingle || mode === 'heat_cool' || mode === 'auto' || !hasTemp)
  ) {
    if (!RANGE_THERMAL_MODES.has(mode)) {
      return nonWritable;
    }

    if (max - min + 1e-9 < effectiveDeadband) {
      return nonWritable;
    }

    // Derive feasible grid intervals per endpoint preserving opposite endpoint
    const lowUpper = Math.min(max, highVal - effectiveDeadband);
    const highLower = Math.max(min, lowVal + effectiveDeadband);
    const lowFeasible = clampToGrid(lowVal, min, step, min, lowUpper) !== null;
    const highFeasible = clampToGrid(highVal, min, step, highLower, max) !== null;

    let uiKind: TargetSpec['uiKind'] = 'none';
    let canEditLow = false;
    let canEditHigh = false;

    if (mode === 'heat_cool' || mode === 'auto') {
      uiKind = 'dual';
      canEditLow = lowFeasible;
      canEditHigh = highFeasible;
    } else if (mode === 'heat') {
      uiKind = 'single_low';
      canEditLow = lowFeasible;
    } else if (mode === 'cool') {
      uiKind = 'single_high';
      canEditHigh = highFeasible;
    }

    const writable = canEditLow || canEditHigh;
    return {
      writable,
      uiKind,
      servicePayloadKind: writable ? 'range' : 'none',
      min,
      max,
      step,
      effectiveDeadband,
      canEditLow,
      canEditHigh,
      lowBounds: lowFeasible ? [min, lowUpper] : undefined,
      highBounds: highFeasible ? [highLower, max] : undefined,
    };
  }

  // Rule 3: Single target branch (strictly guarded against mixed 1|2 range modes with null range attrs)
  const blockedByRangeMode =
    supportsRange && (mode === 'heat_cool' || (mode === 'auto' && (hasLow || hasHigh)));

  if (supportsSingle && hasTemp && !blockedByRangeMode) {
    return {
      writable: true,
      uiKind: 'single',
      servicePayloadKind: 'single',
      min,
      max,
      step,
      effectiveDeadband,
      canEditLow: false,
      canEditHigh: false,
    };
  }

  return nonWritable;
}

function isBinaryOn(entity: HassEntity | undefined): boolean {
  if (!isEntityAvailable(entity)) return false;
  const s = entity.state.trim().toLowerCase();
  if (s === 'on' || s === 'true' || s === '1') return true;
  const n = toFiniteNumber(s);
  return n !== null && n > 0;
}

function resolveHardwareError(
  hass: HomeAssistant,
  config: NormalizedConfig,
  locale: Locale,
): ErrorInfo | null {
  // Raw P1P2 error bytes (only active under daikin_p1p2 profile)
  if (config.profile === 'daikin_p1p2' && config.errorCode1Entity) {
    const e1 = hass.states[config.errorCode1Entity];
    const e2 = config.errorCode2Entity ? hass.states[config.errorCode2Entity] : undefined;
    const eSub = config.errorSubcodeEntity ? hass.states[config.errorSubcodeEntity] : undefined;
    const decoded = decodeP1P2Error({
      code1: e1?.state,
      code2: e2?.state,
      subcode: eSub?.state,
      radix: config.errorCodeFormat,
      locale,
    });
    if (decoded !== null) {
      return decoded.active ? decoded : null;
    }
  }

  // Pre-decoded error_entity fallback
  if (config.errorEntity) {
    const e = hass.states[config.errorEntity];
    const parsed = parsePreDecodedError(e?.state, locale, config.profile);
    return parsed.active ? parsed : null;
  }

  return null;
}

function formatPower(wattsRaw: number, unitRaw: unknown, locale: Locale, numFmt?: string): string {
  const unit = typeof unitRaw === 'string' ? unitRaw.trim() : 'W';
  const lower = unit.toLowerCase();
  if (lower === 'kw') {
    return `${formatDecimal(wattsRaw, locale, 1, numFmt)} kW`;
  }
  if (lower === 'w' || lower === '') {
    if (Math.abs(wattsRaw) >= 1000) {
      return `${formatDecimal(wattsRaw / 1000, locale, 1, numFmt)} kW`;
    }
    return `${Math.round(wattsRaw)} W`;
  }
  return `${formatDecimal(wattsRaw, locale, 1, numFmt)} ${unit}`;
}

export interface ResolveStateOptions {
  /** User-forced view override ('room' during DHW, or 'dhw' peek during CV) */
  viewOverride?: 'room' | 'dhw' | null;
}

export function resolveCardState(
  hass: HomeAssistant,
  config: NormalizedConfig,
  opts: ResolveStateOptions = {},
): ResolvedCardState {
  const locale = resolveLocale(config.language, hass.locale?.language);
  const tr = getTranslations(locale);
  const numFmt = hass.locale?.number_format;
  const isDark = hass.themes?.darkMode ?? true;
  const tempUnit = hass.config?.unit_system?.temperature === '°F' ? '°F' : '°C';

  const roomEntity = hass.states[config.entity];
  const dhwClimateEntity = config.dhwClimate ? hass.states[config.dhwClimate] : undefined;
  const dhwTempSensor = config.dhwTempEntity ? hass.states[config.dhwTempEntity] : undefined;

  const title =
    config.name ??
    (typeof roomEntity?.attributes?.friendly_name === 'string' && roomEntity.attributes.friendly_name.trim()
      ? roomEntity.attributes.friendly_name.trim()
      : config.entity);

  const error = resolveHardwareError(hass, config, locale);

  // Water pressure & flow (for sub-status, footer, error diagnostics & peek)
  const pressureEntity = config.waterPressureEntity
    ? hass.states[config.waterPressureEntity]
    : undefined;
  const pressureRaw = isEntityAvailable(pressureEntity) ? toFiniteNumber(pressureEntity.state) : null;
  const waterPressureBar =
    pressureRaw !== null
      ? normalizePressureToBar(pressureRaw, pressureEntity?.attributes?.unit_of_measurement)
      : null;
  const lowPressureActive =
    waterPressureBar !== null && waterPressureBar < config.waterPressureMin;

  const flowEntity = config.flowEntity ? hass.states[config.flowEntity] : undefined;
  const flowRate = isEntityAvailable(flowEntity) ? toFiniteNumber(flowEntity.state) : null;

  const buhActive = config.buhEntity ? isBinaryOn(hass.states[config.buhEntity]) : false;

  const dhwConfigured = Boolean(config.dhwClimate || config.dhwTempEntity || config.dhwEnabledEntity);
  const dhwFeatureEnabled = config.showDhw === false ? false : config.showDhw === true ? true : dhwConfigured;

  // Boiler readings & independent DHW enabled/disabled state (omitted completely when device has no DHW)
  const boilerTemp = dhwFeatureEnabled
    ? (isEntityAvailable(dhwTempSensor) ? toFiniteNumber(dhwTempSensor.state) : null) ??
      (isEntityAvailable(dhwClimateEntity)
        ? toFiniteNumber(dhwClimateEntity.attributes?.current_temperature)
        : null)
    : null;
  const boilerTarget =
    dhwFeatureEnabled && isEntityAvailable(dhwClimateEntity)
      ? toFiniteNumber(dhwClimateEntity.attributes?.temperature)
      : null;

  const dhwEnabledEnt = config.dhwEnabledEntity ? hass.states[config.dhwEnabledEntity] : undefined;
  let dhwEnabled: boolean | null = null;
  if (dhwFeatureEnabled) {
    if (isEntityAvailable(dhwClimateEntity)) {
      dhwEnabled = dhwClimateEntity.state.trim().toLowerCase() !== 'off';
    } else if (isEntityAvailable(dhwEnabledEnt)) {
      dhwEnabled = isBinaryOn(dhwEnabledEnt);
    }
  }

  const dhwModes =
    dhwFeatureEnabled &&
    isEntityAvailable(dhwClimateEntity) &&
    Array.isArray(dhwClimateEntity.attributes?.hvac_modes)
      ? dhwClimateEntity.attributes.hvac_modes
          .map((m) => normalizeYamlToken(m))
          .filter((m): m is string => m !== null)
      : [];
  const dhwSupportsOff = dhwFeatureEnabled && dhwModes.includes('off') && dhwModes.some((m) => m !== 'off');

  // Degraded unavailable primary climate entity
  if (!isEntityAvailable(roomEntity)) {
    const emptySpec = resolveTargetSpec(undefined, { tempUnit, isDhw: false });
    return {
      available: false,
      title,
      tempUnit,
      locale,
      isDark,
      activeView: 'room',
      controlledEntityId: undefined,
      targetSpec: emptySpec,
      ringMode: 'unavailable',
      actionKind: 'unavailable',
      roomHvacMode: 'unavailable',
      availableModes: [],
      currentTemp: null,
      targetTemp: null,
      targetLow: null,
      targetHigh: null,
      roomCurrentTemp: null,
      roomTargetLabel: null,
      boilerTemp,
      boilerTarget,
      dhwEnabled,
      dhwSupportsOff,
      offCombination: 'none',
      canPeekBoiler: false,
      canPeekRoom: false,
      defrostActive: false,
      buhActive,
      lowPressureActive,
      waterPressureBar,
      flowRate,
      error,
      subBadges: [],
      footerItems: [],
      peekItems: [],
    };
  }

  const roomMode = roomEntity.state.trim().toLowerCase();
  const roomAttrs = roomEntity.attributes ?? {};
  const rawModes = Array.isArray(roomAttrs.hvac_modes)
    ? roomAttrs.hvac_modes
        .map((m) => normalizeYamlToken(m))
        .filter((m): m is string => m !== null)
    : [];
  const availableModes = config.hvacModesFilter
    ? config.hvacModesFilter.filter((m) => rawModes.includes(m))
    : rawModes;

  // Step 1-4: Deterministic Action Resolution
  const hvacActionRaw =
    typeof roomAttrs.hvac_action === 'string'
      ? roomAttrs.hvac_action.trim().toLowerCase()
      : '';
  let resolvedAction: CanonicalAction | null = null;
  let defrostFromHvacAction = false;

  if (config.actionEntity) {
    const actEnt = hass.states[config.actionEntity];
    if (isEntityAvailable(actEnt)) {
      const mapped = config.actionAliasMap.get(actEnt.state.trim().toLowerCase());
      if (mapped) resolvedAction = mapped;
    }
  }

  if (resolvedAction === null && hvacActionRaw) {
    if (hvacActionRaw === 'heating' || hvacActionRaw === 'preheating') {
      resolvedAction = 'heating';
    } else if (hvacActionRaw === 'cooling') {
      resolvedAction = 'cooling';
    } else if (hvacActionRaw === 'defrosting') {
      resolvedAction = 'heating';
      defrostFromHvacAction = true;
    } else if (hvacActionRaw === 'idle' || hvacActionRaw === 'drying' || hvacActionRaw === 'fan') {
      resolvedAction = 'standby';
    } else if (hvacActionRaw === 'off') {
      resolvedAction = 'off';
    }
  }

  if (resolvedAction === null) {
    resolvedAction = roomMode === 'off' ? 'off' : 'standby';
  }

  // Step 5: Enabled-Mode Coercion (Off view is driven exclusively by climate.state === 'off')
  if (resolvedAction === 'off' && roomMode !== 'off') {
    resolvedAction = 'standby';
  }

  const defrostActive =
    defrostFromHvacAction ||
    (config.defrostEntity ? isBinaryOn(hass.states[config.defrostEntity]) : false);

  const dhwActive = dhwFeatureEnabled && resolvedAction === 'dhw';

  // Determine activeView (room vs dhw)
  let activeView: 'room' | 'dhw' = 'room';
  if (dhwActive) {
    if (config.dhwControl === 'room') {
      activeView = 'room';
    } else if (config.dhwControl === 'toggle' && opts.viewOverride === 'room') {
      activeView = 'room';
    } else {
      activeView = 'dhw';
    }
  } else if (dhwFeatureEnabled && opts.viewOverride === 'dhw' && (dhwClimateEntity || dhwTempSensor)) {
    activeView = 'dhw';
  }

  // Resolve TargetSpec for the currently shown dial
  const roomSpec = resolveTargetSpec(roomEntity, {
    tempUnit,
    isDhw: false,
    minOverride: config.minTempOverride,
    maxOverride: config.maxTempOverride,
    stepOverride: config.stepOverride,
    minDeadbandConfig: config.minDeadband,
  });

  const dhwSpec = resolveTargetSpec(dhwClimateEntity, {
    tempUnit,
    isDhw: true,
  });

  const targetSpec = activeView === 'dhw' ? dhwSpec : roomSpec;
  const controlledEntityId =
    activeView === 'dhw'
      ? dhwSpec.writable
        ? config.dhwClimate
        : undefined
      : roomSpec.writable
        ? config.entity
        : undefined;

  const roomCurrentTemp = toFiniteNumber(roomAttrs.current_temperature);
  const roomTemp = toFiniteNumber(roomAttrs.temperature);
  const roomLow = toFiniteNumber(roomAttrs.target_temp_low);
  const roomHigh = toFiniteNumber(roomAttrs.target_temp_high);

  let roomTargetLabel: string | null = null;
  if (roomSpec.uiKind === 'dual' && roomLow !== null && roomHigh !== null) {
    roomTargetLabel = `${formatDecimal(roomLow, locale, 1, numFmt)}°–${formatDecimal(roomHigh, locale, 1, numFmt)}°`;
  } else if (roomSpec.uiKind === 'single_low' && roomLow !== null) {
    roomTargetLabel = `${formatDecimal(roomLow, locale, 1, numFmt)}°`;
  } else if (roomSpec.uiKind === 'single_high' && roomHigh !== null) {
    roomTargetLabel = `${formatDecimal(roomHigh, locale, 1, numFmt)}°`;
  } else if (roomTemp !== null) {
    roomTargetLabel = `${formatDecimal(roomTemp, locale, 1, numFmt)}°`;
  } else if (roomLow !== null) {
    roomTargetLabel = `${formatDecimal(roomLow, locale, 1, numFmt)}°`;
  }

  // 4 independent Space / DHW off combinations:
  // - space_only: Room OFF, DHW ON (Summer mode!)
  // - dhw_only: Room ON, DHW OFF
  // - all_off: Room OFF, DHW OFF (or no DHW configured and Room OFF)
  // - none: Both ON
  let offCombination: ResolvedCardState['offCombination'] = 'none';
  if (roomMode === 'off') {
    offCombination = dhwEnabled === true ? 'space_only' : 'all_off';
  } else if (dhwEnabled === false) {
    offCombination = 'dhw_only';
  }

  // Visual Precedence (100% Total):
  // Error [E] > DHW view > Off (climate.state === 'off') > Active Heating/Cooling > Standby
  let ringMode: ResolvedCardState['ringMode'];
  let actionKind: ResolvedCardState['actionKind'];

  const modeToRing = (m: string): ResolvedCardState['ringMode'] => {
    if (m === 'heat') return 'heat';
    if (m === 'cool') return 'cool';
    if (m === 'auto' || m === 'heat_cool') return 'auto';
    if (m === 'off') return 'off';
    return 'heat';
  };

  if (error && error.severity === 'error') {
    ringMode = 'error';
    actionKind = 'error';
  } else if (activeView === 'dhw') {
    if (dhwEnabled === false && !dhwActive) {
      ringMode = 'off';
      actionKind = 'off';
    } else {
      ringMode = 'dhw';
      actionKind = dhwActive ? 'dhw' : 'standby';
    }
  } else if (roomMode === 'off') {
    ringMode = 'off';
    actionKind = 'off';
  } else {
    ringMode = modeToRing(roomMode);
    if (resolvedAction === 'heating') {
      actionKind = 'heating';
    } else if (resolvedAction === 'cooling') {
      actionKind = 'cooling';
    } else if (resolvedAction === 'dhw') {
      // User toggled to Room view while DHW is running (or dhw_control: 'room')
      actionKind = 'dhw';
    } else {
      actionKind = 'standby';
    }
  }

  // Sub-status badges (max 2, priority: Error/Warn/Prot > Defrost > BUH > Low Pressure)
  const subBadges: SubStatusBadge[] = [];
  if (error) {
    subBadges.push({
      kind: error.severity,
      label: `${tr.badges.code_prefix} ${error.code}`,
      detail: error.title,
    });
  }
  if (defrostActive && subBadges.length < 2) {
    subBadges.push({ kind: 'defrost', label: tr.badges.defrost });
  }
  if (buhActive && subBadges.length < 2) {
    subBadges.push({ kind: 'buh', label: tr.badges.buh });
  }
  if (lowPressureActive && subBadges.length < 2) {
    subBadges.push({
      kind: 'low_pressure',
      label: `${tr.badges.low_pressure} (${formatDecimal(waterPressureBar!, locale, 1, numFmt)} bar)`,
    });
  }

  // Footer items (consolidated at bottom)
  const footerItems: TelemetryItem[] = [];
  const outsideEntity = config.outsideTempEntity ? hass.states[config.outsideTempEntity] : undefined;
  const outsideVal = isEntityAvailable(outsideEntity) ? toFiniteNumber(outsideEntity.state) : null;

  const powerEntity = config.powerEntity ? hass.states[config.powerEntity] : undefined;
  const powerVal = isEntityAvailable(powerEntity) ? toFiniteNumber(powerEntity.state) : null;

  const canPeekRoom = activeView === 'dhw' && (config.dhwControl === 'toggle' || !dhwActive);
  const canPeekBoiler =
    activeView === 'room' &&
    config.dhwControl === 'toggle' &&
    Boolean(dhwClimateEntity || dhwTempSensor);

  if (activeView === 'dhw') {
    if (roomCurrentTemp !== null) {
      const roomVal = roomTargetLabel
        ? `${formatDecimal(roomCurrentTemp, locale, 1, numFmt)}° / ${roomTargetLabel}`
        : `${formatDecimal(roomCurrentTemp, locale, 1, numFmt)}°`;
      footerItems.push({
        key: 'room',
        label: tr.labels.room,
        value: roomVal,
        interactive: canPeekRoom ? 'toggle_room' : undefined,
      });
    }
    if (outsideVal !== null) {
      footerItems.push({
        key: 'outside',
        label: tr.labels.outside,
        value: `${formatDecimal(outsideVal, locale, 1, numFmt)}°`,
      });
    }
    if (powerVal !== null) {
      footerItems.push({
        key: 'power',
        label: '',
        value: formatPower(powerVal, powerEntity?.attributes?.unit_of_measurement, locale, numFmt),
      });
    }
  } else {
    if (outsideVal !== null) {
      footerItems.push({
        key: 'outside',
        label: tr.labels.outside,
        value: `${formatDecimal(outsideVal, locale, 1, numFmt)}°`,
      });
    }
    if (error && waterPressureBar !== null) {
      footerItems.push({
        key: 'pressure',
        label: '',
        value: `${formatDecimal(waterPressureBar, locale, 1, numFmt)} bar`,
      });
      if (flowRate !== null) {
        footerItems.push({
          key: 'flow',
          label: '',
          value: `${formatDecimal(flowRate, locale, 1, numFmt)} L/min`,
        });
      }
    } else if (defrostActive && flowRate !== null) {
      if (boilerTemp !== null) {
        const bVal = `${formatDecimal(boilerTemp, locale, 0, numFmt)}°${dhwEnabled === false ? ` (${tr.labels.boiler_off_tag})` : ''}`;
        footerItems.push({
          key: 'boiler',
          label: tr.labels.boiler,
          value: bVal,
          interactive: canPeekBoiler ? 'toggle_boiler' : undefined,
        });
      }
      footerItems.push({
        key: 'flow',
        label: '',
        value: `${formatDecimal(flowRate, locale, 0, numFmt)} L/min`,
      });
    } else {
      if (powerVal !== null) {
        footerItems.push({
          key: 'power',
          label: '',
          value: formatPower(powerVal, powerEntity?.attributes?.unit_of_measurement, locale, numFmt),
        });
      }
      if (boilerTemp !== null) {
        const bVal = `${formatDecimal(boilerTemp, locale, 0, numFmt)}°${dhwEnabled === false ? ` (${tr.labels.boiler_off_tag})` : ''}`;
        footerItems.push({
          key: 'boiler',
          label: tr.labels.boiler,
          value: bVal,
          interactive: canPeekBoiler ? 'toggle_boiler' : undefined,
        });
      }
    }
  }

  // Collapsible Telemetry Peek items (configured sensors only)
  const peekItems: TelemetryItem[] = [];
  const lwtEntity = config.leavingWaterEntity ? hass.states[config.leavingWaterEntity] : undefined;
  const rwtEntity = config.returnWaterEntity ? hass.states[config.returnWaterEntity] : undefined;
  const lwtVal = isEntityAvailable(lwtEntity) ? toFiniteNumber(lwtEntity.state) : null;
  const rwtVal = isEntityAvailable(rwtEntity) ? toFiniteNumber(rwtEntity.state) : null;
  if (lwtVal !== null) {
    peekItems.push({
      key: 'lwt',
      label: tr.labels.lwt,
      value: `${formatDecimal(lwtVal, locale, 1, numFmt)}°`,
    });
  }
  if (rwtVal !== null) {
    peekItems.push({
      key: 'rwt',
      label: tr.labels.rwt,
      value: `${formatDecimal(rwtVal, locale, 1, numFmt)}°`,
    });
  }
  if (lwtVal !== null && rwtVal !== null) {
    peekItems.push({
      key: 'delta_t',
      label: tr.labels.delta_t,
      value: `${formatDecimal(lwtVal - rwtVal, locale, 1, numFmt)}°`,
    });
  }
  if (flowRate !== null) {
    peekItems.push({
      key: 'flow',
      label: tr.labels.flow,
      value: `${formatDecimal(flowRate, locale, 1, numFmt)} L/min`,
    });
  }
  if (waterPressureBar !== null) {
    peekItems.push({
      key: 'pressure',
      label: tr.labels.pressure,
      value: `${formatDecimal(waterPressureBar, locale, 2, numFmt)} bar`,
    });
  }
  const compEntity = config.compressorEntity ? hass.states[config.compressorEntity] : undefined;
  if (isEntityAvailable(compEntity)) {
    const compVal = toFiniteNumber(compEntity.state);
    if (compVal !== null) {
      const compUnit =
        typeof compEntity.attributes?.unit_of_measurement === 'string' &&
        compEntity.attributes.unit_of_measurement.trim()
          ? ` ${compEntity.attributes.unit_of_measurement.trim()}`
          : '';
      peekItems.push({
        key: 'compressor',
        label: tr.labels.compressor,
        value: `${formatDecimal(compVal, locale, 0, numFmt)}${compUnit}`,
      });
    }
  }

  return {
    available: true,
    title,
    tempUnit,
    locale,
    isDark,
    activeView,
    controlledEntityId,
    targetSpec,
    ringMode,
    actionKind,
    roomHvacMode: roomMode,
    availableModes,
    currentTemp: activeView === 'dhw' ? boilerTemp : roomCurrentTemp,
    targetTemp: activeView === 'dhw' ? boilerTarget : roomTemp,
    targetLow: activeView === 'dhw' ? null : roomLow,
    targetHigh: activeView === 'dhw' ? null : roomHigh,
    roomCurrentTemp,
    roomTargetLabel,
    boilerTemp,
    boilerTarget,
    dhwEnabled,
    dhwSupportsOff,
    offCombination,
    canPeekBoiler,
    canPeekRoom,
    defrostActive,
    buhActive,
    lowPressureActive,
    waterPressureBar,
    flowRate,
    error,
    subBadges,
    footerItems,
    peekItems,
  };
}
