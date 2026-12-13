import { formatDecimal, getTranslations } from '../i18n';
import { ThermostatController } from '../state/controller';
import {
  normalizeConfig,
  resolveCardState,
  resolveTargetSpec,
} from '../state/resolver';
import type {
  CardConfig,
  HassEntity,
  HomeAssistant,
  NormalizedConfig,
  ResolvedCardState,
} from '../types';
import { buildDialSvg, pointToDialValue } from './dial-svg';
import { createIcon, type IconName } from './icons';
import { CARD_STYLES } from './styles';

let cardInstanceCounter = 0;
const CONFIRM_TIMEOUT_MS = 5_000;

const ALLOWLIST_RING_CLASS = new Set([
  'heat',
  'cool',
  'auto',
  'dhw',
  'off',
  'error',
  'unavailable',
]);

function safeModeClass(val: string): string {
  return ALLOWLIST_RING_CLASS.has(val) ? val : 'off';
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class HeatpumpThermostatCard extends HTMLElement {
  private readonly root: ShadowRoot;
  private readonly styleEl: HTMLStyleElement;
  private readonly container: HTMLDivElement;
  private readonly liveRegion: HTMLDivElement;
  private readonly uid: string;

  private _hass?: HomeAssistant;
  private _config?: NormalizedConfig;
  private _lastResolved?: ResolvedCardState;

  // Render-dirty snapshot
  private _lastEntityRefs = new Map<string, HassEntity | undefined>();
  private _lastThemeDark?: boolean;
  private _lastLang?: string;
  private _lastNumFmt?: string;
  private _lastTempUnit?: string;

  // Ephemeral UI state
  private _menuOpen = false;
  private _confirmMode: string | null = null;
  private _confirmTimer: ReturnType<typeof setTimeout> | null = null;
  private _confirmFocused = false;
  private _errorPopoverOpen = false;
  private _peekOpen = false;
  private _lastLiveAnnouncement = '';

  // Bound global listeners (idempotently attached in connectedCallback, removed in disconnectedCallback)
  private _listenersBound = false;
  private readonly _onDocPointerDown = (ev: Event): void => {
    if (!this._menuOpen && !this._errorPopoverOpen) return;
    const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
    if (!path.includes(this.container)) {
      this.closeOverlays(false);
    }
  };
  private readonly _onDocKeyDown = (ev: KeyboardEvent): void => {
    if (ev.key === 'Escape' && (this._menuOpen || this._errorPopoverOpen)) {
      ev.preventDefault();
      this.closeOverlays(true);
    }
  };

  private readonly controller: ThermostatController;

  constructor() {
    super();
    this.uid = `htc${++cardInstanceCounter}`;
    this.root = this.attachShadow({ mode: 'open' });

    this.styleEl = document.createElement('style');
    this.styleEl.textContent = CARD_STYLES;
    this.root.appendChild(this.styleEl);

    this.container = el('div', 'card theme-dark bg-soft_fade');
    this.root.appendChild(this.container);

    this.liveRegion = el('div', 'sr-only');
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');
    this.root.appendChild(this.liveRegion);

    this.controller = new ThermostatController({
      onChange: () => this.render(),
      onError: () => this.render(),
      getHass: () => this._hass,
      getDebounceMs: () => this._config?.debounceMs ?? 700,
      getTargetSpecForEntity: (eid) => {
        if (!this._hass || !this._config) return undefined;
        const tempUnit = this._hass.config?.unit_system?.temperature === '°F' ? '°F' : '°C';
        const isDhw = eid === this._config.dhwClimate;
        return resolveTargetSpec(this._hass.states[eid], {
          tempUnit,
          isDhw,
          minOverride: isDhw ? undefined : this._config.minTempOverride,
          maxOverride: isDhw ? undefined : this._config.maxTempOverride,
          stepOverride: isDhw ? undefined : this._config.stepOverride,
          minDeadbandConfig: isDhw ? undefined : this._config.minDeadband,
        });
      },
    });
  }

  static getConfigElement(): HTMLElement {
    return document.createElement('heatpump-thermostat-card-editor');
  }

  static getStubConfig(hass?: HomeAssistant): CardConfig {
    const firstClimate = hass?.states
      ? Object.keys(hass.states).find((id) => id.startsWith('climate.'))
      : undefined;
    return {
      type: 'custom:heatpump-thermostat-card',
      entity: firstClimate ?? 'climate.thermostat',
      profile: 'generic',
      background_style: 'soft_fade',
    };
  }

  getCardSize(): number {
    return 5;
  }

  getGridOptions(): { columns: number; rows: number; min_columns: number; min_rows: number } {
    return {
      columns: 6,
      rows: 5,
      min_columns: 4,
      min_rows: 4,
    };
  }

  setConfig(config: CardConfig): void {
    const prevEntity = this._config?.entity;
    const prevDhw = this._config?.dhwClimate;
    const next = normalizeConfig(config);

    // Flush dirty edits on entity or dhw_climate replacement before switching
    if (prevEntity && prevEntity !== next.entity) {
      this.controller.flushEntity(prevEntity);
    }
    if (prevDhw && prevDhw !== next.dhwClimate) {
      this.controller.flushEntity(prevDhw);
    }

    this._config = next;
    this._lastEntityRefs.clear();
    this.render();
  }

  set hass(hass: HomeAssistant) {
    this._hass = hass;
    if (!this._config) return;

    this.controller.reconcileWithHass(hass);

    if (this.shouldRenderForHass(hass)) {
      this.render();
    }
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  connectedCallback(): void {
    if (!this._listenersBound) {
      document.addEventListener('pointerdown', this._onDocPointerDown);
      document.addEventListener('keydown', this._onDocKeyDown);
      this._listenersBound = true;
    }
    if (this._config && this._hass) {
      this.render();
    }
  }

  disconnectedCallback(): void {
    if (this._listenersBound) {
      document.removeEventListener('pointerdown', this._onDocPointerDown);
      document.removeEventListener('keydown', this._onDocKeyDown);
      this._listenersBound = false;
    }
    this.clearConfirmTimer();
    this.controller.dispose();
  }

  private shouldRenderForHass(hass: HomeAssistant): boolean {
    if (!this._config) return false;
    let dirty = false;

    const themeDark = hass.themes?.darkMode;
    const lang = hass.locale?.language;
    const numFmt = hass.locale?.number_format;
    const tempUnit = hass.config?.unit_system?.temperature;

    if (
      themeDark !== this._lastThemeDark ||
      lang !== this._lastLang ||
      numFmt !== this._lastNumFmt ||
      tempUnit !== this._lastTempUnit
    ) {
      this._lastThemeDark = themeDark;
      this._lastLang = lang;
      this._lastNumFmt = numFmt;
      this._lastTempUnit = tempUnit;
      dirty = true;
    }

    for (const eid of this._config.watchedEntities) {
      const curRef = hass.states[eid];
      if (!this._lastEntityRefs.has(eid) || this._lastEntityRefs.get(eid) !== curRef) {
        this._lastEntityRefs.set(eid, curRef);
        dirty = true;
      }
    }

    return dirty;
  }

  private clearConfirmTimer(): void {
    if (this._confirmTimer !== null) {
      clearTimeout(this._confirmTimer);
      this._confirmTimer = null;
    }
  }

  private armConfirmTimer(): void {
    this.clearConfirmTimer();
    this._confirmTimer = setTimeout(() => {
      this._confirmTimer = null;
      if (this._confirmFocused) return; // never expire while keyboard-focused
      this._confirmMode = null;
      this.render();
    }, CONFIRM_TIMEOUT_MS);
  }

  private closeOverlays(restoreFocusToOrb: boolean): void {
    const wasMenu = this._menuOpen;
    this._menuOpen = false;
    this._confirmMode = null;
    this._confirmFocused = false;
    this.clearConfirmTimer();
    this._errorPopoverOpen = false;
    this.render();
    if (restoreFocusToOrb && wasMenu) {
      const orb = this.container.querySelector<HTMLButtonElement>('.center-orb');
      orb?.focus();
    }
  }

  private announce(msg: string): void {
    if (msg && msg !== this._lastLiveAnnouncement) {
      this._lastLiveAnnouncement = msg;
      this.liveRegion.textContent = msg;
    }
  }

  private openMoreInfo(entityId: string): void {
    this.dispatchEvent(
      new CustomEvent('hass-more-info', {
        bubbles: true,
        composed: true,
        detail: { entityId },
      }),
    );
  }

  private selectHvacMode(mode: string): void {
    if (!this._hass || !this._config) return;
    if (this._lastResolved?.roomHvacMode === mode) {
      this.closeOverlays(true);
      return;
    }

    if (this._config.confirmModes.has(mode) && this._confirmMode !== mode) {
      this._confirmMode = mode;
      this.armConfirmTimer();
      const tr = getTranslations(this._lastResolved?.locale ?? 'en');
      const mLbl = this.modeLabel(mode, tr);
      this.announce(`${tr.labels.confirm_prompt} ${mLbl}?`);
      this.render();
      return;
    }

    this._confirmMode = null;
    this._confirmFocused = false;
    this.clearConfirmTimer();
    this._menuOpen = false;

    void this._hass
      .callService('climate', 'set_hvac_mode', {
        entity_id: this._config.entity,
        hvac_mode: mode,
      })
      .catch(() => {
        this.render();
      });

    this.render();
  }

  private toggleDhwPower(): void {
    if (!this._hass || !this._config?.dhwClimate || !this._lastResolved) return;
    const isCurrentlyOn = this._lastResolved.dhwEnabled === true;
    const targetMode = isCurrentlyOn ? 'off' : 'heat';
    const confirmKey = 'dhw_off';

    if (targetMode === 'off' && this._config.confirmModes.has('off') && this._confirmMode !== confirmKey) {
      this._confirmMode = confirmKey;
      this.armConfirmTimer();
      const tr = getTranslations(this._lastResolved.locale);
      this.announce(`${tr.labels.confirm_prompt} ${tr.labels.dhw_toggle_off}?`);
      this.render();
      return;
    }

    this._confirmMode = null;
    this._confirmFocused = false;
    this.clearConfirmTimer();
    this._menuOpen = false;

    void this._hass
      .callService('climate', 'set_hvac_mode', {
        entity_id: this._config.dhwClimate,
        hvac_mode: targetMode,
      })
      .catch(() => this.render());
    this.render();
  }

  private turnAllOff(): void {
    if (!this._hass || !this._config || !this._lastResolved) return;
    const confirmKey = 'all_off';

    // Always require 2-tap confirmation for "All Off" (both Space + DHW)
    if (this._confirmMode !== confirmKey) {
      this._confirmMode = confirmKey;
      this.armConfirmTimer();
      const tr = getTranslations(this._lastResolved.locale);
      this.announce(`${tr.labels.confirm_prompt} ${tr.labels.all_off_action}?`);
      this.render();
      return;
    }

    this._confirmMode = null;
    this._confirmFocused = false;
    this.clearConfirmTimer();
    this._menuOpen = false;

    const calls: Promise<unknown>[] = [];
    if (this._lastResolved.availableModes.includes('off') && this._lastResolved.roomHvacMode !== 'off') {
      calls.push(
        this._hass.callService('climate', 'set_hvac_mode', {
          entity_id: this._config.entity,
          hvac_mode: 'off',
        }),
      );
    }
    if (this._config.dhwClimate && this._lastResolved.dhwSupportsOff && this._lastResolved.dhwEnabled !== false) {
      calls.push(
        this._hass.callService('climate', 'set_hvac_mode', {
          entity_id: this._config.dhwClimate,
          hvac_mode: 'off',
        }),
      );
    }
    void Promise.allSettled(calls).then(() => this.render());
    this.render();
  }

  private modeLabel(mode: string, tr: ReturnType<typeof getTranslations>): string {
    const map = tr.modes as Record<string, string>;
    return Object.prototype.hasOwnProperty.call(map, mode) ? map[mode]! : mode;
  }

  private modeIcon(mode: string, isLight: boolean): { icon: IconName; color: string } {
    const cHeat = isLight ? '#EA580C' : '#FB923C';
    const cCool = isLight ? '#0284C7' : '#38BDF8';
    const cOff = isLight ? '#64748B' : '#9CA3AF';
    switch (mode) {
      case 'heat':
        return { icon: 'flame', color: cHeat };
      case 'cool':
        return { icon: 'snow', color: cCool };
      case 'auto':
      case 'heat_cool':
        return { icon: 'auto_split', color: cHeat };
      case 'off':
        return { icon: 'power', color: cOff };
      case 'dry':
        return { icon: 'dry', color: cCool };
      case 'fan_only':
        return { icon: 'fan', color: cOff };
      default:
        return { icon: 'flame', color: cHeat };
    }
  }

  private computeColors(st: ResolvedCardState): {
    tempColor: string;
    statusColor: string;
    subColor: string;
    statusIcon: IconName;
    statusText: string;
    fadeClass: string;
  } {
    const isLight = !st.isDark;
    const tr = getTranslations(st.locale);
    const cHeat = isLight ? '#EA580C' : '#FB923C';
    const cHeatSub = isLight ? '#C2410C' : 'rgba(251, 146, 60, 0.86)';
    const cCool = isLight ? '#0284C7' : '#38BDF8';
    const cCoolSub = isLight ? '#0369A1' : 'rgba(56, 189, 248, 0.86)';
    const cDhw = isLight ? '#7C3AED' : '#C084FC';
    const cDhwSub = isLight ? '#6D28D9' : 'rgba(216, 180, 254, 0.88)';
    const cErr = isLight ? '#DC2626' : '#F87171';
    const cOff = isLight ? '#94A3B8' : '#6B7280';
    const cNeutral = isLight ? '#0F172A' : '#E5E7EB';
    const cMuted = isLight ? '#64748B' : '#9CA3AF';

    if (!st.available) {
      return {
        tempColor: cOff,
        statusColor: cMuted,
        subColor: cMuted,
        statusIcon: 'power',
        statusText: tr.status.unavailable,
        fadeClass: 'fade-none',
      };
    }

    if (st.ringMode === 'error') {
      return {
        tempColor: cErr,
        statusColor: cErr,
        subColor: cErr,
        statusIcon: 'alert',
        statusText: tr.status.error,
        fadeClass: 'fade-error',
      };
    }

    if (st.activeView === 'dhw') {
      if (st.dhwEnabled === false && st.actionKind === 'off') {
        return {
          tempColor: cOff,
          statusColor: cOff,
          subColor: cMuted,
          statusIcon: 'power',
          statusText: tr.status.boiler_off,
          fadeClass: 'fade-none',
        };
      }
      const active = st.actionKind === 'dhw';
      return {
        tempColor: active ? cDhw : cNeutral,
        statusColor: active ? (isLight ? '#6D28D9' : cDhw) : cMuted,
        subColor: cDhwSub,
        statusIcon: 'drop',
        statusText: active ? tr.status.dhw : tr.labels.boiler.toUpperCase(),
        fadeClass: active ? 'fade-dhw' : 'fade-none',
      };
    }

    if (st.ringMode === 'off') {
      const isSummerDhwOnly = st.offCombination === 'space_only';
      return {
        tempColor: cOff,
        statusColor: cOff,
        subColor: isSummerDhwOnly ? cDhwSub : cMuted,
        statusIcon: 'power',
        statusText: isSummerDhwOnly ? tr.status.space_off : tr.status.off,
        fadeClass: 'fade-none',
      };
    }

    // Ring = Mode, Temp = Action
    const fadeClass = st.defrostActive
      ? 'fade-defrost'
      : st.actionKind === 'heating'
        ? 'fade-heating'
        : st.actionKind === 'cooling'
          ? 'fade-cooling'
          : st.actionKind === 'dhw'
            ? 'fade-dhw'
            : 'fade-none';

    if (st.actionKind === 'heating') {
      return {
        tempColor: cHeat,
        statusColor: isLight ? '#C2410C' : cHeat,
        subColor: cHeatSub,
        statusIcon: 'flame',
        statusText: tr.status.heating,
        fadeClass,
      };
    }
    if (st.actionKind === 'cooling') {
      return {
        tempColor: cCool,
        statusColor: cCool,
        subColor: cCoolSub,
        statusIcon: 'snow',
        statusText: tr.status.cooling,
        fadeClass,
      };
    }
    if (st.actionKind === 'dhw') {
      return {
        tempColor: cDhw,
        statusColor: isLight ? '#6D28D9' : cDhw,
        subColor: cDhwSub,
        statusIcon: 'drop',
        statusText: tr.status.dhw,
        fadeClass,
      };
    }

    // Standby (Ring keeps mode color, center temp is neutral!)
    const modeSubCol =
      st.ringMode === 'cool' ? cCoolSub : st.ringMode === 'auto' ? cMuted : cHeatSub;
    const modeIc: IconName =
      st.ringMode === 'cool' ? 'snow' : st.ringMode === 'auto' ? 'auto_split' : 'flame';

    return {
      tempColor: cNeutral,
      statusColor: cMuted,
      subColor: modeSubCol,
      statusIcon: modeIc,
      statusText: tr.status.standby,
      fadeClass,
    };
  }

  private render(): void {
    if (!this._config || !this._hass) return;

    // Defer automatic view switches while dragging or holding a dirty tap edit
    const viewOverride = this.controller.getViewOverride();
    let effectiveOverride = viewOverride;
    if (this.controller.hasActiveInteraction() && this._lastResolved) {
      effectiveOverride = this._lastResolved.activeView;
    }

    const st = resolveCardState(this._hass, this._config, { viewOverride: effectiveOverride });
    this._lastResolved = st;

    const isLight = !st.isDark;
    const tr = getTranslations(st.locale);
    const numFmt = this._hass.locale?.number_format;

    const eff = this.controller.getEffectiveSetpoints(
      st.controlledEntityId,
      st.targetTemp,
      st.targetLow,
      st.targetHigh,
    );

    const zoomVal = this.controller.getFocusZoom(st.controlledEntityId);
    const isZoomingTarget = zoomVal !== null;
    const displayNum = isZoomingTarget ? zoomVal : st.currentTemp;
    const centerDisplay =
      displayNum !== null
        ? formatDecimal(displayNum, st.locale, st.activeView === 'dhw' && isZoomingTarget ? 0 : 1, numFmt)
        : '—';

    const colors = this.computeColors(st);

    // Update container classes via strict allowlist
    this.container.className = [
      'card',
      st.isDark ? 'theme-dark' : 'theme-light',
      `bg-${this._config.backgroundStyle}`,
      colors.fadeClass,
    ].join(' ');

    // Clear and rebuild DOM safely via DOM APIs (zero dynamic innerHTML!)
    this.container.replaceChildren();

    // 1. Header (Clean: title left, ⋯ more-info right)
    const header = el('div', 'card-top');
    const titleEl = el('div', 'card-name', st.title);
    const moreBtn = el('button', 'more-btn');
    moreBtn.type = 'button';
    moreBtn.setAttribute('aria-label', tr.aria.more_info);
    moreBtn.appendChild(createIcon('dots', 17, 'currentColor'));
    moreBtn.addEventListener('click', () => {
      if (this._config) this.openMoreInfo(this._config.entity);
    });
    header.append(titleEl, moreBtn);
    this.container.appendChild(header);

    // 2. Dial Stage
    const stage = el('div', 'dial-stage');
    const dialSvg = buildDialSvg({
      uid: this.uid,
      state: st,
      effTemp: eff.temperature,
      effLow: eff.low,
      effHigh: eff.high,
      centerDisplay,
      centerColor: colors.tempColor,
      isZoomingTarget,
    });
    this.attachDialPointerHandlers(dialSvg, st, eff);
    stage.appendChild(dialSvg);

    // Symmetrical top status
    const symTop = el('div', 'sym-top');
    symTop.style.color = colors.statusColor;
    symTop.appendChild(
      createIcon(colors.statusIcon, 12, colors.statusColor, {
        uid: `${this.uid}-st`,
        isLight,
      }),
    );
    symTop.appendChild(el('span', undefined, colors.statusText));
    stage.appendChild(symTop);

    // Symmetrical bottom target + sub-status badges
    const symBot = el('div', 'sym-bot');
    const tgtLine = el('div', 'target-line');
    tgtLine.style.color = colors.subColor;

    if (!st.available) {
      tgtLine.textContent = '';
    } else if (st.ringMode === 'error') {
      tgtLine.textContent = '';
    } else if (st.ringMode === 'off') {
      if (st.activeView === 'dhw') {
        tgtLine.textContent = tr.labels.dhw_toggle_off;
      } else if (st.offCombination === 'space_only') {
        tgtLine.textContent = tr.labels.dhw_only_sub;
      } else if (st.dhwEnabled !== null) {
        tgtLine.textContent = tr.labels.all_off_sub;
      } else {
        tgtLine.textContent = tr.labels.off_sub;
      }
    } else if (st.targetSpec.uiKind === 'dual' && eff.low !== null && eff.high !== null) {
      const cHeat = isLight ? '#EA580C' : '#FB923C';
      const cCool = isLight ? '#0284C7' : '#38BDF8';
      const sLo = el('span', undefined, `${formatDecimal(eff.low, st.locale, 1, numFmt)}°`);
      sLo.style.color = cHeat;
      const sDash = el('span', undefined, ' — ');
      const sHi = el('span', undefined, `${formatDecimal(eff.high, st.locale, 1, numFmt)}°`);
      sHi.style.color = cCool;
      tgtLine.append(sLo, sDash, sHi);
    } else {
      const val =
        st.targetSpec.uiKind === 'single_low'
          ? eff.low
          : st.targetSpec.uiKind === 'single_high'
            ? eff.high
            : eff.temperature ?? eff.low;
      if (val !== null) {
        const digits = st.activeView === 'dhw' && Number.isInteger(val) ? 0 : 1;
        tgtLine.textContent = `${tr.labels.target} ${formatDecimal(val, st.locale, digits, numFmt)}°`;
      }
    }
    if (tgtLine.childNodes.length > 0 || tgtLine.textContent) {
      symBot.appendChild(tgtLine);
    }

    if (st.subBadges.length > 0) {
      const badgeRow = el('div', 'badge-row');
      for (const b of st.subBadges) {
        const isErrBadge = b.kind === 'error' || b.kind === 'warning' || b.kind === 'protection';
        const badgeEl = isErrBadge
          ? el('button', `sub-badge kind-${b.kind} is-clickable`)
          : el('span', `sub-badge kind-${b.kind}`);
        if (badgeEl instanceof HTMLButtonElement) {
          badgeEl.type = 'button';
          badgeEl.setAttribute('aria-expanded', String(this._errorPopoverOpen));
          badgeEl.addEventListener('click', (ev) => {
            ev.stopPropagation();
            this._menuOpen = false;
            this._errorPopoverOpen = !this._errorPopoverOpen;
            this.render();
          });
        }
        const icName: IconName =
          b.kind === 'defrost' ? 'defrost' : 'alert';
        badgeEl.appendChild(createIcon(icName, 11, 'currentColor'));
        badgeEl.appendChild(el('span', undefined, b.label));
        badgeRow.appendChild(badgeEl);
      }
      symBot.appendChild(badgeRow);
    }

    if (st.ringMode === 'error' && st.error?.title) {
      symBot.appendChild(el('div', 'err-desc', st.error.title));
    }

    if (this.controller.getWriteErrorNotice()) {
      symBot.appendChild(el('div', 'write-notice', tr.labels.write_failed));
    }
    stage.appendChild(symBot);

    // Accessible keyboard sliders (1 or 2 sliders depending on targetSpec)
    stage.appendChild(this.buildAccessibleSliders(st, eff, tr, numFmt));

    // Foldable mode popup (if open)
    if (this._menuOpen && st.availableModes.length > 0) {
      stage.appendChild(this.buildModePopup(st, tr, isLight));
    }

    // Error diagnostic popover (if open)
    if (this._errorPopoverOpen && st.error) {
      stage.appendChild(this.buildErrorPopover(st, tr, numFmt));
    }

    // Sculpted Wing-Pill Control Dock
    stage.appendChild(this.buildControlDock(st, tr, isLight));
    this.container.appendChild(stage);

    // 3. Consolidated Bottom Telemetry Footer
    if (st.footerItems.length > 0 || st.peekItems.length > 0) {
      const footer = el('div', 'card-footer');
      footer.addEventListener('click', () => {
        if (st.peekItems.length > 0) {
          this._peekOpen = !this._peekOpen;
          this.render();
        }
      });

      st.footerItems.forEach((item, idx) => {
        if (idx > 0) {
          footer.appendChild(el('span', 'f-sep', '·'));
        }
        if (item.interactive) {
          const btn = el('button', 'footer-btn');
          btn.type = 'button';
          btn.title =
            item.interactive === 'toggle_room'
              ? tr.labels.peek_room_hint
              : tr.labels.peek_boiler_hint;
          if (item.label) {
            btn.appendChild(el('span', undefined, item.label));
          }
          btn.appendChild(el('span', 'f-strong', item.value));
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (item.interactive === 'toggle_room') {
              this.controller.setViewOverride('room');
            } else if (item.interactive === 'toggle_boiler') {
              this.controller.setViewOverride('dhw');
            }
          });
          footer.appendChild(btn);
        } else {
          const chip = el('span', 'footer-chip');
          if (item.label) {
            chip.appendChild(el('span', undefined, item.label));
            chip.appendChild(el('span', 'f-strong', item.value));
          } else {
            chip.appendChild(el('span', undefined, item.value));
          }
          footer.appendChild(chip);
        }
      });

      this.container.appendChild(footer);

      if (this._peekOpen && st.peekItems.length > 0) {
        const peek = el('div', 'peek-panel');
        for (const p of st.peekItems) {
          const cell = el('div', 'peek-cell');
          cell.appendChild(el('span', 'peek-lbl', p.label));
          cell.appendChild(el('span', 'peek-val', p.value));
          peek.appendChild(cell);
        }
        this.container.appendChild(peek);
      }
    }

    // Polite screen-reader summary
    if (st.error) {
      this.announce(`${st.title}: ${tr.badges.code_prefix} ${st.error.code} ${st.error.title}`);
    }
  }

  private buildAccessibleSliders(
    st: ResolvedCardState,
    eff: { temperature: number | null; low: number | null; high: number | null },
    tr: ReturnType<typeof getTranslations>,
    numFmt?: string,
  ): HTMLElement {
    const wrap = el('div', 'sr-sliders');
    const entityId = st.controlledEntityId;
    if (!entityId || !st.targetSpec.writable) return wrap;

    const addSlider = (
      handle: 'temperature' | 'low' | 'high',
      label: string,
      val: number | null,
      min: number,
      max: number,
      enabled: boolean,
    ) => {
      if (!enabled || val === null) return;
      const slider = el('div');
      slider.setAttribute('role', 'slider');
      slider.setAttribute('tabindex', '0');
      slider.setAttribute('aria-label', label);
      slider.setAttribute('aria-valuemin', String(min));
      slider.setAttribute('aria-valuemax', String(max));
      slider.setAttribute('aria-valuenow', String(val));
      slider.setAttribute(
        'aria-valuetext',
        `${formatDecimal(val, st.locale, 1, numFmt)} ${st.tempUnit}`,
      );
      slider.addEventListener('keydown', (ev: KeyboardEvent) => {
        let handled = true;
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, {
            delta: st.targetSpec.step,
          });
        } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, {
            delta: -st.targetSpec.step,
          });
        } else if (ev.key === 'Home') {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, { absolute: min });
        } else if (ev.key === 'End') {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, { absolute: max });
        } else {
          handled = false;
        }
        if (handled) ev.preventDefault();
      });
      wrap.appendChild(slider);
    };

    if (st.targetSpec.uiKind === 'dual') {
      addSlider(
        'low',
        tr.aria.slider_heat,
        eff.low,
        st.targetSpec.lowBounds?.[0] ?? st.targetSpec.min,
        st.targetSpec.lowBounds?.[1] ?? st.targetSpec.max,
        st.targetSpec.canEditLow,
      );
      addSlider(
        'high',
        tr.aria.slider_cool,
        eff.high,
        st.targetSpec.highBounds?.[0] ?? st.targetSpec.min,
        st.targetSpec.highBounds?.[1] ?? st.targetSpec.max,
        st.targetSpec.canEditHigh,
      );
    } else if (st.targetSpec.uiKind === 'single_low') {
      addSlider(
        'low',
        tr.aria.slider_heat,
        eff.low,
        st.targetSpec.lowBounds?.[0] ?? st.targetSpec.min,
        st.targetSpec.lowBounds?.[1] ?? st.targetSpec.max,
        st.targetSpec.canEditLow,
      );
    } else if (st.targetSpec.uiKind === 'single_high') {
      addSlider(
        'high',
        tr.aria.slider_cool,
        eff.high,
        st.targetSpec.highBounds?.[0] ?? st.targetSpec.min,
        st.targetSpec.highBounds?.[1] ?? st.targetSpec.max,
        st.targetSpec.canEditHigh,
      );
    } else if (st.targetSpec.uiKind === 'single') {
      addSlider(
        'temperature',
        st.activeView === 'dhw' ? tr.aria.slider_boiler : tr.aria.slider_temp,
        eff.temperature,
        st.targetSpec.min,
        st.targetSpec.max,
        true,
      );
    }

    return wrap;
  }

  private buildControlDock(
    st: ResolvedCardState,
    tr: ReturnType<typeof getTranslations>,
    isLight: boolean,
  ): HTMLElement {
    const row = el('div', 'ctrl-row');
    const dock = el('div', 'dock');
    const entityId = st.controlledEntityId;
    const tone = safeModeClass(st.ringMode);

    // Center mode orb (always opens foldable room HVAC mode menu, or toggles back from DHW peek)
    const orbClass = safeModeClass(st.ringMode === 'dhw' ? 'dhw' : st.ringMode);
    const orb = el('button', `center-orb orb-${orbClass}`);
    orb.type = 'button';
    orb.setAttribute('aria-label', tr.aria.mode_menu);
    orb.setAttribute('aria-haspopup', 'menu');
    orb.setAttribute('aria-expanded', String(this._menuOpen));

    const orbInner = el('span', 'orb-inner');
    const orbMeta =
      st.ringMode === 'error'
        ? { icon: 'alert' as IconName, color: isLight ? '#DC2626' : '#F87171' }
        : st.activeView === 'dhw'
          ? { icon: 'drop' as IconName, color: isLight ? '#7C3AED' : '#C084FC' }
          : this.modeIcon(st.roomHvacMode, isLight);
    orbInner.appendChild(
      createIcon(orbMeta.icon, 21, orbMeta.color, { uid: `${this.uid}-orb`, isLight }),
    );
    orb.appendChild(orbInner);

    orb.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (st.availableModes.length === 0) return;
      this._errorPopoverOpen = false;
      this._menuOpen = !this._menuOpen;
      if (!this._menuOpen) {
        this._confirmMode = null;
        this.clearConfirmTimer();
      }
      this.render();
    });

    if (st.targetSpec.uiKind === 'dual') {
      // Auto / heat_cool: Left orange split wing (- | +) | Auto orb | Right blue split wing (- | +)
      const leftWing = el('div', 'wing-split wing-left tone-heat');
      const loMinus = el('button', 'split-half');
      loMinus.type = 'button';
      loMinus.disabled = !entityId || !st.targetSpec.canEditLow;
      loMinus.setAttribute('aria-label', tr.aria.decrease_heat);
      loMinus.appendChild(createIcon('minus', 15, 'currentColor'));
      loMinus.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, 'low', {
            delta: -st.targetSpec.step,
          });
        }
      });

      const loDiv = el('div', 'split-div');
      loDiv.style.background = isLight ? 'rgba(234, 88, 12, 0.25)' : 'rgba(251, 146, 60, 0.28)';

      const loPlus = el('button', 'split-half');
      loPlus.type = 'button';
      loPlus.disabled = !entityId || !st.targetSpec.canEditLow;
      loPlus.setAttribute('aria-label', tr.aria.increase_heat);
      loPlus.appendChild(createIcon('plus', 15, 'currentColor'));
      loPlus.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, 'low', {
            delta: st.targetSpec.step,
          });
        }
      });
      leftWing.append(loMinus, loDiv, loPlus);

      const rightWing = el('div', 'wing-split wing-right tone-cool');
      const hiMinus = el('button', 'split-half');
      hiMinus.type = 'button';
      hiMinus.disabled = !entityId || !st.targetSpec.canEditHigh;
      hiMinus.setAttribute('aria-label', tr.aria.decrease_cool);
      hiMinus.appendChild(createIcon('minus', 15, 'currentColor'));
      hiMinus.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, 'high', {
            delta: -st.targetSpec.step,
          });
        }
      });

      const hiDiv = el('div', 'split-div');
      hiDiv.style.background = isLight ? 'rgba(2, 132, 199, 0.25)' : 'rgba(56, 189, 248, 0.28)';

      const hiPlus = el('button', 'split-half');
      hiPlus.type = 'button';
      hiPlus.disabled = !entityId || !st.targetSpec.canEditHigh;
      hiPlus.setAttribute('aria-label', tr.aria.increase_cool);
      hiPlus.appendChild(createIcon('plus', 15, 'currentColor'));
      hiPlus.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, 'high', {
            delta: st.targetSpec.step,
          });
        }
      });
      rightWing.append(hiMinus, hiDiv, hiPlus);

      dock.append(leftWing, orb, rightWing);
    } else {
      // Single-setpoint wing dock: [ - ] ( orb ) [ + ]
      const handle: 'temperature' | 'low' | 'high' =
        st.targetSpec.uiKind === 'single_low'
          ? 'low'
          : st.targetSpec.uiKind === 'single_high'
            ? 'high'
            : 'temperature';
      const writable = Boolean(entityId && st.targetSpec.writable);

      const decLabel =
        st.activeView === 'dhw'
          ? tr.aria.decrease_boiler
          : handle === 'low'
            ? tr.aria.decrease_heat
            : handle === 'high'
              ? tr.aria.decrease_cool
              : tr.aria.decrease_temp;
      const incLabel =
        st.activeView === 'dhw'
          ? tr.aria.increase_boiler
          : handle === 'low'
            ? tr.aria.increase_heat
            : handle === 'high'
              ? tr.aria.increase_cool
              : tr.aria.increase_temp;

      const leftBtn = el('button', `wing wing-left tone-${tone}`);
      leftBtn.type = 'button';
      leftBtn.disabled = !writable;
      leftBtn.setAttribute('aria-label', decLabel);
      leftBtn.appendChild(createIcon('minus', 17, 'currentColor'));
      leftBtn.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, {
            delta: -st.targetSpec.step,
          });
        }
      });

      const rightBtn = el('button', `wing wing-right tone-${tone}`);
      rightBtn.type = 'button';
      rightBtn.disabled = !writable;
      rightBtn.setAttribute('aria-label', incLabel);
      rightBtn.appendChild(createIcon('plus', 17, 'currentColor'));
      rightBtn.addEventListener('click', () => {
        if (entityId) {
          this.controller.stepSetpoint(entityId, st.targetSpec, handle, {
            delta: st.targetSpec.step,
          });
        }
      });

      dock.append(leftBtn, orb, rightBtn);
    }

    row.appendChild(dock);
    return row;
  }

  private buildModePopup(
    st: ResolvedCardState,
    tr: ReturnType<typeof getTranslations>,
    isLight: boolean,
  ): HTMLElement {
    const showDhwRow = st.dhwSupportsOff && Boolean(this._config?.dhwClimate);
    const popup = el('div', `mode-popup${showDhwRow ? ' has-dhw-row' : ''}`);
    popup.setAttribute('role', 'menu');

    const row1 = el('div', 'pop-row');
    st.availableModes.forEach((mode, idx) => {
      const isActive = st.roomHvacMode === mode;
      const isConfirm = this._confirmMode === mode;
      const item = el(
        'button',
        `pop-item${isActive ? ' is-active' : ''}${isConfirm ? ' is-confirm' : ''}`,
      );
      item.type = 'button';
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(isActive));

      const meta = this.modeIcon(mode, isLight);
      item.appendChild(
        createIcon(meta.icon, 14, meta.color, { uid: `${this.uid}-m${idx}`, isLight }),
      );
      const label = this.modeLabel(mode, tr);
      item.appendChild(
        el('span', undefined, isConfirm ? `${tr.labels.confirm_prompt} ${label}?` : label),
      );

      item.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.selectHvacMode(mode);
      });
      item.addEventListener('focus', () => {
        if (this._confirmMode === mode) this._confirmFocused = true;
      });
      item.addEventListener('blur', () => {
        if (this._confirmMode === mode) {
          this._confirmFocused = false;
          this.armConfirmTimer();
        }
      });

      row1.appendChild(item);
    });
    popup.appendChild(row1);

    if (showDhwRow) {
      popup.appendChild(el('div', 'pop-divider'));
      const row2 = el('div', 'pop-row');

      // DHW independent On/Off toggle
      const dhwOn = st.dhwEnabled === true;
      const isDhwConfirm = this._confirmMode === 'dhw_off';
      const dhwBtn = el(
        'button',
        `pop-item${dhwOn && !isDhwConfirm ? ' is-dhw-on' : ''}${isDhwConfirm ? ' is-confirm' : ''}`,
      );
      dhwBtn.type = 'button';
      dhwBtn.setAttribute('role', 'menuitemcheckbox');
      dhwBtn.setAttribute('aria-checked', String(dhwOn));
      const cDhw = isLight ? '#7C3AED' : '#C084FC';
      const cMuted = isLight ? '#64748B' : '#9CA3AF';
      dhwBtn.appendChild(createIcon('drop', 14, dhwOn ? cDhw : cMuted));
      const dhwTxt = isDhwConfirm
        ? `${tr.labels.confirm_prompt} ${tr.labels.dhw_toggle_off}?`
        : dhwOn
          ? tr.labels.dhw_toggle_on
          : tr.labels.dhw_toggle_off;
      dhwBtn.appendChild(el('span', undefined, dhwTxt));
      dhwBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.toggleDhwPower();
      });
      dhwBtn.addEventListener('focus', () => {
        if (this._confirmMode === 'dhw_off') this._confirmFocused = true;
      });
      dhwBtn.addEventListener('blur', () => {
        if (this._confirmMode === 'dhw_off') {
          this._confirmFocused = false;
          this.armConfirmTimer();
        }
      });
      row2.appendChild(dhwBtn);

      // Quick "All Off" button (always 2-tap confirmed)
      if (st.availableModes.includes('off')) {
        const isAllConfirm = this._confirmMode === 'all_off';
        const allBtn = el(
          'button',
          `pop-item is-all-off${isAllConfirm ? ' is-confirm' : ''}`,
        );
        allBtn.type = 'button';
        allBtn.setAttribute('role', 'menuitem');
        allBtn.appendChild(createIcon('power', 14, isAllConfirm ? 'currentColor' : cMuted));
        allBtn.appendChild(
          el(
            'span',
            undefined,
            isAllConfirm
              ? `${tr.labels.confirm_prompt} ${tr.labels.all_off_action}?`
              : tr.labels.all_off_action,
          ),
        );
        allBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.turnAllOff();
        });
        allBtn.addEventListener('focus', () => {
          if (this._confirmMode === 'all_off') this._confirmFocused = true;
        });
        allBtn.addEventListener('blur', () => {
          if (this._confirmMode === 'all_off') {
            this._confirmFocused = false;
            this.armConfirmTimer();
          }
        });
        row2.appendChild(allBtn);
      }

      popup.appendChild(row2);
    }

    return popup;
  }

  private buildErrorPopover(
    st: ResolvedCardState,
    tr: ReturnType<typeof getTranslations>,
    numFmt?: string,
  ): HTMLElement {
    const pop = el('div', 'error-popover');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', tr.labels.error_details);

    const head = el('div', 'err-pop-head');
    head.appendChild(
      el('div', 'err-pop-title', `${tr.badges.code_prefix} ${st.error!.code} — ${st.error!.title}`),
    );
    const closeBtn = el('button', 'err-pop-close', tr.labels.close);
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.closeOverlays(false);
    });
    head.appendChild(closeBtn);
    pop.appendChild(head);

    if (st.error!.cause) {
      pop.appendChild(el('div', 'err-pop-body', st.error!.cause));
    }

    const parts: string[] = [];
    if (st.waterPressureBar !== null) {
      parts.push(
        `${tr.labels.pressure}: ${formatDecimal(st.waterPressureBar, st.locale, 2, numFmt)} bar`,
      );
    }
    if (st.flowRate !== null) {
      parts.push(`${tr.labels.flow}: ${formatDecimal(st.flowRate, st.locale, 1, numFmt)} L/min`);
    }
    if (parts.length > 0) {
      pop.appendChild(el('div', 'err-pop-meta', parts.join(' · ')));
    }

    return pop;
  }

  private attachDialPointerHandlers(
    svg: SVGSVGElement,
    st: ResolvedCardState,
    eff: { temperature: number | null; low: number | null; high: number | null },
  ): void {
    const entityId = st.controlledEntityId;
    if (!entityId || !st.targetSpec.writable) return;

    const toSvgPoint = (ev: PointerEvent): { x: number; y: number } | null => {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: ((ev.clientX - rect.left) / rect.width) * 320,
        y: ((ev.clientY - rect.top) / rect.height) * 310,
      };
    };

    svg.addEventListener('pointerdown', (ev: PointerEvent) => {
      const targetEl = ev.target as Element | null;
      const grabAttr = targetEl?.getAttribute?.('data-handle') as
        | 'temperature'
        | 'low'
        | 'high'
        | null;

      // On touch: ONLY allow drag from dedicated grab handles (never hijack vertical scrolling!)
      if (ev.pointerType === 'touch' && !grabAttr) {
        return;
      }

      const pt = toSvgPoint(ev);
      if (!pt) return;

      const { value, radius } = pointToDialValue(pt.x, pt.y, st.targetSpec.min, st.targetSpec.max);

      // For mouse/pen clicks outside a handle, require pointer within ring annulus (84..144)
      if (!grabAttr && (radius < 84 || radius > 144)) {
        return;
      }

      let handle: 'temperature' | 'low' | 'high' | null = grabAttr;
      if (!handle) {
        if (st.targetSpec.uiKind === 'dual' && eff.low !== null && eff.high !== null) {
          const dLow = Math.abs(value - eff.low);
          const dHigh = Math.abs(value - eff.high);
          if (dLow <= dHigh && st.targetSpec.canEditLow) handle = 'low';
          else if (st.targetSpec.canEditHigh) handle = 'high';
          else if (st.targetSpec.canEditLow) handle = 'low';
        } else if (st.targetSpec.uiKind === 'single_low') {
          handle = 'low';
        } else if (st.targetSpec.uiKind === 'single_high') {
          handle = 'high';
        } else if (st.targetSpec.uiKind === 'single') {
          handle = 'temperature';
        }
      }
      if (!handle) return;

      const initialVal =
        handle === 'low'
          ? eff.low
          : handle === 'high'
            ? eff.high
            : eff.temperature;
      if (initialVal === null) return;

      if (!this.controller.startDrag(ev.pointerId, entityId, st.targetSpec, handle, initialVal)) {
        return;
      }

      if (typeof svg.setPointerCapture === 'function') {
        try {
          svg.setPointerCapture(ev.pointerId);
        } catch {
          // Synthetic pointer events in JSDOM/tests may not register active pointer IDs
        }
      }

      if (!grabAttr) {
        this.controller.updateDrag(ev.pointerId, value, st.targetSpec);
      }
      ev.preventDefault();
    });

    svg.addEventListener('pointermove', (ev: PointerEvent) => {
      const draft = this.controller.getDragDraft();
      if (!draft || draft.pointerId !== ev.pointerId) return;
      const pt = toSvgPoint(ev);
      if (!pt) return;
      const { value } = pointToDialValue(pt.x, pt.y, draft.scaleMin, draft.scaleMax);
      this.controller.updateDrag(ev.pointerId, value, st.targetSpec);
    });

    svg.addEventListener('pointerup', (ev: PointerEvent) => {
      const draft = this.controller.getDragDraft();
      if (!draft || draft.pointerId !== ev.pointerId) return;
      if (typeof svg.releasePointerCapture === 'function') {
        try {
          svg.releasePointerCapture(ev.pointerId);
        } catch {
          // ignore
        }
      }
      this.controller.endDrag(ev.pointerId);
    });

    svg.addEventListener('pointercancel', (ev: PointerEvent) => {
      const draft = this.controller.getDragDraft();
      if (!draft || draft.pointerId !== ev.pointerId) return;
      this.controller.cancelDrag(ev.pointerId);
    });
  }
}
