export type Locale = 'nl' | 'en' | 'de' | 'fr';
export type CardProfile = 'generic' | 'daikin_p1p2';
export type BackgroundStyle = 'soft_fade' | 'neutral';
export type DhwControlMode = 'toggle' | 'boiler' | 'room';
export type ErrorCodeFormat = 'hex' | 'dec';
export type ErrorSeverity = 'error' | 'warning' | 'protection';

export type CanonicalAction = 'heating' | 'cooling' | 'dhw' | 'standby' | 'off';
export type HvacMode = 'off' | 'heat' | 'cool' | 'auto' | 'heat_cool' | 'dry' | 'fan_only';

export type UiTargetKind = 'none' | 'single' | 'single_low' | 'single_high' | 'dual';
export type ServicePayloadKind = 'none' | 'single' | 'range';

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity | undefined>;
  themes?: {
    darkMode?: boolean;
  };
  locale?: {
    language?: string;
    number_format?: string;
  };
  config?: {
    unit_system?: {
      temperature?: string;
    };
  };
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
}

export interface ActionMapConfig {
  heating?: Array<string | boolean>;
  cooling?: Array<string | boolean>;
  dhw?: Array<string | boolean>;
  standby?: Array<string | boolean>;
  off?: Array<string | boolean>;
  [key: string]: Array<string | boolean> | undefined;
}

export interface CardConfig {
  type?: string;
  entity: string;
  name?: string;
  profile?: CardProfile;
  language?: 'auto' | Locale;
  background_style?: BackgroundStyle;
  debounce_ms?: number;
  min_deadband?: number;
  min_temp?: number;
  max_temp?: number;
  step?: number;
  confirm_modes?: Array<string | boolean>;
  hvac_modes?: Array<string | boolean>;

  action_entity?: string;
  action_map?: ActionMapConfig;
  defrost_entity?: string;
  buh_entity?: string;

  dhw_climate?: string;
  dhw_temp_entity?: string;
  dhw_enabled_entity?: string;
  dhw_control?: DhwControlMode;
  show_dhw?: 'auto' | boolean;

  error_code_format?: ErrorCodeFormat;
  error_code1_entity?: string;
  error_code2_entity?: string;
  error_subcode_entity?: string;
  error_entity?: string;

  outside_temp_entity?: string;
  power_entity?: string;
  flow_entity?: string;
  water_pressure_entity?: string;
  water_pressure_min?: number;
  leaving_water_entity?: string;
  return_water_entity?: string;
  compressor_entity?: string;
  compressor_rpm_entity?: string; // alias for compressor_entity
  [key: string]: unknown;
}

export interface NormalizedConfig {
  raw: CardConfig;
  entity: string;
  name?: string;
  profile: CardProfile;
  language: 'auto' | Locale;
  backgroundStyle: BackgroundStyle;
  debounceMs: number;
  minDeadband?: number;
  minTempOverride?: number;
  maxTempOverride?: number;
  stepOverride?: number;
  confirmModes: Set<string>;
  hvacModesFilter?: string[];

  actionEntity?: string;
  actionAliasMap: Map<string, CanonicalAction>;
  defrostEntity?: string;
  buhEntity?: string;

  dhwClimate?: string;
  dhwTempEntity?: string;
  dhwEnabledEntity?: string;
  dhwControl: DhwControlMode;
  showDhw: 'auto' | boolean;

  errorCodeFormat: ErrorCodeFormat;
  errorCode1Entity?: string;
  errorCode2Entity?: string;
  errorSubcodeEntity?: string;
  errorEntity?: string;

  outsideTempEntity?: string;
  powerEntity?: string;
  flowEntity?: string;
  waterPressureEntity?: string;
  waterPressureMin: number;
  leavingWaterEntity?: string;
  returnWaterEntity?: string;
  compressorEntity?: string;

  watchedEntities: string[];
}

export interface TargetSpec {
  writable: boolean;
  uiKind: UiTargetKind;
  servicePayloadKind: ServicePayloadKind;
  min: number;
  max: number;
  step: number;
  effectiveDeadband: number;
  canEditLow: boolean;
  canEditHigh: boolean;
  lowBounds?: [number, number];
  highBounds?: [number, number];
}

export interface ErrorInfo {
  active: true;
  severity: ErrorSeverity;
  code: string;
  title: string;
  cause: string;
  known: boolean;
}

export interface SubStatusBadge {
  kind: 'error' | 'warning' | 'protection' | 'defrost' | 'buh' | 'low_pressure';
  label: string;
  detail?: string;
}

export interface TelemetryItem {
  key: 'outside' | 'power' | 'boiler' | 'room' | 'flow' | 'pressure' | 'lwt' | 'rwt' | 'delta_t' | 'compressor';
  label: string;
  value: string;
  interactive?: 'toggle_room' | 'toggle_boiler';
}

export interface ResolvedCardState {
  available: boolean;
  title: string;
  tempUnit: string;
  locale: Locale;
  isDark: boolean;

  /** Which view is currently shown on the dial */
  activeView: 'room' | 'dhw';
  /** Entity currently controlled by wings/dial (undefined if read-only) */
  controlledEntityId?: string;
  targetSpec: TargetSpec;

  /** Visual mode for the segmented ring */
  ringMode: 'heat' | 'cool' | 'auto' | 'dhw' | 'off' | 'error' | 'unavailable';
  /** Live action for center temperature color */
  actionKind: 'heating' | 'cooling' | 'dhw' | 'standby' | 'off' | 'error' | 'unavailable';

  /** Actual climate hvac_mode of primary room entity */
  roomHvacMode: string;
  availableModes: string[];

  /** Live values on the active dial */
  currentTemp: number | null;
  targetTemp: number | null;
  targetLow: number | null;
  targetHigh: number | null;

  /** Room summary (useful during DHW view) */
  roomCurrentTemp: number | null;
  roomTargetLabel: string | null;

  /** Boiler summary */
  boilerTemp: number | null;
  boilerTarget: number | null;
  dhwEnabled: boolean | null;
  dhwSupportsOff: boolean;
  offCombination: 'none' | 'space_only' | 'dhw_only' | 'all_off';
  canPeekBoiler: boolean;
  canPeekRoom: boolean;

  /** Defrost frost-tipped ring flag */
  defrostActive: boolean;
  buhActive: boolean;
  lowPressureActive: boolean;
  waterPressureBar: number | null;
  flowRate: number | null;

  /** Active hardware error if any */
  error: ErrorInfo | null;

  /** Ordered top-2 sub-status badges */
  subBadges: SubStatusBadge[];

  /** Consolidated bottom footer & collapsible peek */
  footerItems: TelemetryItem[];
  peekItems: TelemetryItem[];
}

export interface DragDraft {
  pointerId: number;
  entityId: string;
  payloadKind: 'single' | 'range';
  handle: 'temperature' | 'low' | 'high';
  scaleMin: number;
  scaleMax: number;
  step: number;
  draftValue: number;
}

export interface PendingEdit {
  entityId: string;
  payloadKind: 'single' | 'range';
  generation: number;
  temperature?: number;
  targetTempLow?: number;
  targetTempHigh?: number;
  dirty: boolean;
  dispatchedAt?: number;
}
