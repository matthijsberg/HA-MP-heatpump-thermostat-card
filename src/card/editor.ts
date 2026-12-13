import type { CardConfig, HomeAssistant } from '../types';

interface HaFormElement extends HTMLElement {
  hass?: HomeAssistant;
  data?: Record<string, unknown>;
  schema?: unknown[];
  computeLabel?: (schema: { name: string }) => string;
}

const EDITOR_SCHEMA = [
  { name: 'entity', required: true, selector: { entity: { domain: 'climate' } } },
  { name: 'name', selector: { text: {} } },
  {
    name: 'profile',
    selector: {
      select: {
        mode: 'dropdown',
        options: [
          { value: 'generic', label: 'Generic Heat Pump' },
          { value: 'daikin_p1p2', label: 'Daikin Altherma (P1P2MQTT)' },
        ],
      },
    },
  },
  {
    name: 'background_style',
    selector: {
      select: {
        mode: 'dropdown',
        options: [
          { value: 'soft_fade', label: 'Soft Fade (Default)' },
          { value: 'neutral', label: 'Neutral Flat' },
        ],
      },
    },
  },
  {
    name: 'language',
    selector: {
      select: {
        mode: 'dropdown',
        options: [
          { value: 'auto', label: 'Auto (Home Assistant)' },
          { value: 'nl', label: 'Nederlands' },
          { value: 'en', label: 'English' },
          { value: 'de', label: 'Deutsch' },
          { value: 'fr', label: 'Français' },
        ],
      },
    },
  },
  {
    name: 'dhw_control',
    selector: {
      select: {
        mode: 'dropdown',
        options: [
          { value: 'toggle', label: 'Boiler + Footer Room Toggle (Default)' },
          { value: 'boiler', label: 'Boiler Only' },
          { value: 'room', label: 'Room Only' },
        ],
      },
    },
  },
  { name: 'action_entity', selector: { entity: { domain: ['select', 'sensor'] } } },
  { name: 'defrost_entity', selector: { entity: { domain: ['binary_sensor', 'sensor'] } } },
  { name: 'buh_entity', selector: { entity: { domain: ['binary_sensor', 'sensor'] } } },
  { name: 'dhw_climate', selector: { entity: { domain: 'climate' } } },
  { name: 'dhw_temp_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'dhw_enabled_entity', selector: { entity: { domain: ['binary_sensor', 'switch'] } } },
  { name: 'outside_temp_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'power_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'flow_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'water_pressure_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'error_code1_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'error_code2_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'error_subcode_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'error_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'leaving_water_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'return_water_entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'compressor_entity', selector: { entity: { domain: 'sensor' } } },
];

const LABELS: ReadonlyMap<string, string> = new Map([
  ['entity', 'Climate Entity'],
  ['name', 'Card Name'],
  ['profile', 'Profile'],
  ['background_style', 'Background Style'],
  ['language', 'Language'],
  ['dhw_control', 'DHW Control Mode'],
  ['action_entity', 'Operating Action Entity (Optional)'],
  ['defrost_entity', 'Defrost Entity (Optional)'],
  ['buh_entity', 'Backup Heater (BUH) Entity (Optional)'],
  ['dhw_climate', 'DHW Boiler Climate Entity (Optional)'],
  ['dhw_temp_entity', 'DHW Boiler Temperature Sensor (Optional)'],
  ['dhw_enabled_entity', 'DHW Enabled Sensor (Optional)'],
  ['outside_temp_entity', 'Outside Temperature Sensor (Optional)'],
  ['power_entity', 'Power Consumption Sensor (Optional)'],
  ['flow_entity', 'Water Flow Sensor (Optional)'],
  ['water_pressure_entity', 'Water Pressure Sensor (Optional)'],
  ['error_code1_entity', 'Daikin ErrorCode1 Entity (Optional)'],
  ['error_code2_entity', 'Daikin ErrorCode2 Entity (Optional)'],
  ['error_subcode_entity', 'Daikin ErrorSubCode Entity (Optional)'],
  ['error_entity', 'Pre-decoded Error Code Entity (Optional)'],
  ['leaving_water_entity', 'Leaving Water Temp (R2T) (Optional)'],
  ['return_water_entity', 'Return Water Temp (R4T) (Optional)'],
  ['compressor_entity', 'Compressor Sensor (Optional)'],
]);

const EDITOR_CSS = `
:host {
  display: block;
  padding: 4px 0;
  font-family: var(--paper-font-body1_-_font-family, sans-serif);
}
.fallback-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
label {
  font-size: 12px;
  font-weight: 600;
  color: var(--secondary-text-color, #64748B);
}
input, select {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(128,128,128,0.35));
  background: var(--card-background-color, transparent);
  color: var(--primary-text-color, inherit);
  font-size: 14px;
}
`;

/**
 * Native Home Assistant Visual Card Editor.
 * Uses `ha-form` when registered in HA Frontend, with a clean zero-dependency fallback.
 * Preserves ALL unedited & nested YAML-only keys (e.g. `action_map`, `confirm_modes`, `hvac_modes`).
 */
export class HeatpumpThermostatCardEditor extends HTMLElement {
  private readonly root: ShadowRoot;
  private readonly hostDiv: HTMLDivElement;
  private _config: CardConfig = { entity: '' };
  private _hass?: HomeAssistant;
  private _haForm?: HaFormElement;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = EDITOR_CSS;
    this.root.appendChild(style);
    this.hostDiv = document.createElement('div');
    this.root.appendChild(this.hostDiv);
  }

  setConfig(config: CardConfig): void {
    this._config = structuredClone(config);
    this.render();
  }

  set hass(hass: HomeAssistant) {
    this._hass = hass;
    if (this._haForm) {
      this._haForm.hass = hass;
    }
  }

  connectedCallback(): void {
    this.render();
    if (!customElements.get('ha-form')) {
      void customElements.whenDefined('ha-form').then(() => {
        if (this.isConnected) this.render();
      });
    }
  }

  private emitChange(patch: Record<string, unknown>): void {
    // Merge onto a clone of the FULL original config so nested YAML keys (action_map, confirm_modes, etc.) survive untouched!
    const next: CardConfig = {
      ...structuredClone(this._config),
      ...patch,
    } as CardConfig;

    for (const [k, v] of Object.entries(patch)) {
      if (v === '' || v === undefined) {
        delete next[k];
      }
    }

    this._config = next;
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private render(): void {
    if (customElements.get('ha-form')) {
      if (!this._haForm) {
        const form = document.createElement('ha-form') as HaFormElement;
        form.schema = EDITOR_SCHEMA;
        form.computeLabel = (s) => LABELS.get(s.name) ?? s.name;
        form.addEventListener('value-changed', (ev: Event) => {
          const detail = (ev as CustomEvent<{ value?: Record<string, unknown> }>).detail;
          if (detail?.value) {
            this.emitChange(detail.value);
          }
        });
        this._haForm = form;
        this.hostDiv.replaceChildren(form);
      }
      this._haForm.hass = this._hass;
      this._haForm.data = {
        profile: 'generic',
        background_style: 'soft_fade',
        language: 'auto',
        dhw_control: 'toggle',
        ...this._config,
      };
      return;
    }

    // Fallback native controls (used in standalone harness / unit tests when ha-form is absent)
    this._haForm = undefined;
    const form = document.createElement('div');
    form.className = 'fallback-form';

    const addText = (key: string, value: string) => {
      const wrap = document.createElement('div');
      wrap.className = 'field';
      const lbl = document.createElement('label');
      lbl.textContent = LABELS.get(key) ?? key;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.name = key;
      inp.value = value;
      inp.addEventListener('change', () => this.emitChange({ [key]: inp.value.trim() }));
      wrap.append(lbl, inp);
      form.appendChild(wrap);
    };

    const addSelect = (key: string, current: string, options: Array<[string, string]>) => {
      const wrap = document.createElement('div');
      wrap.className = 'field';
      const lbl = document.createElement('label');
      lbl.textContent = LABELS.get(key) ?? key;
      const sel = document.createElement('select');
      sel.name = key;
      for (const [val, text] of options) {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = text;
        if (val === current) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener('change', () => this.emitChange({ [key]: sel.value }));
      wrap.append(lbl, sel);
      form.appendChild(wrap);
    };

    addText('entity', String(this._config.entity ?? ''));
    addText('name', String(this._config.name ?? ''));
    addSelect('profile', String(this._config.profile ?? 'generic'), [
      ['generic', 'Generic Heat Pump'],
      ['daikin_p1p2', 'Daikin Altherma (P1P2MQTT)'],
    ]);
    addSelect('background_style', String(this._config.background_style ?? 'soft_fade'), [
      ['soft_fade', 'Soft Fade'],
      ['neutral', 'Neutral Flat'],
    ]);
    addSelect('language', String(this._config.language ?? 'auto'), [
      ['auto', 'Auto'],
      ['nl', 'Nederlands'],
      ['en', 'English'],
      ['de', 'Deutsch'],
      ['fr', 'Français'],
    ]);

    this.hostDiv.replaceChildren(form);
  }
}
