import { HeatpumpThermostatCardEditor } from './card/editor';
import { HeatpumpThermostatCard } from './card/heatpump-thermostat-card';

declare const __CARD_VERSION__: string;

const CARD_TAG = 'heatpump-thermostat-card';
const EDITOR_TAG = 'heatpump-thermostat-card-editor';

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, HeatpumpThermostatCard);
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, HeatpumpThermostatCardEditor);
}

interface CustomCardRegistration {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
}

declare global {
  interface Window {
    customCards?: CustomCardRegistration[];
  }
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: 'Heatpump Thermostat Card',
    description:
      'Nest-inspired segmented precision thermostat card for heat pumps with DHW, frosted Defrost, Auto dual-range, and Daikin P1P2 error decoding.',
    preview: true,
  });
}

const version = typeof __CARD_VERSION__ === 'string' ? __CARD_VERSION__ : '0.1.0';
console.info(
  `%c HEATPUMP-THERMOSTAT-CARD %c v${version} `,
  'color:#fff;background:#EA580C;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px',
  'color:#F3F4F6;background:#1C1D21;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0',
);

export { HeatpumpThermostatCard, HeatpumpThermostatCardEditor };
export * from './daikin-p1p2-errors';
