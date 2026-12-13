import type {
  DragDraft,
  HomeAssistant,
  PendingEdit,
  TargetSpec,
} from '../types';
import { clampToGrid, toFiniteNumber } from './resolver';

export interface ControllerCallbacks {
  onChange: () => void;
  onError: (entityId: string, err: unknown) => void;
  getHass: () => HomeAssistant | undefined;
  getTargetSpecForEntity: (entityId: string) => TargetSpec | undefined;
  getDebounceMs: () => number;
}

const ECHO_HOLD_MS = 12_000;
const FOCUS_ZOOM_MS = 1_500;
const PEEK_RETURN_MS = 10_000;

export class ThermostatController {
  private readonly cb: ControllerCallbacks;
  private generationSeq = 0;

  /** Owned pending edits keyed strictly by entityId (never retargeted!) */
  private pendingByEntity = new Map<string, PendingEdit>();
  private debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private echoTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /** Separate transient drag draft (never overwrites PendingEdit until pointerup!) */
  private dragDraft: DragDraft | null = null;

  /** Nest dial-focus zoom state */
  private focusZoomValue: number | null = null;
  private focusZoomEntityId: string | null = null;
  private focusZoomTimer: ReturnType<typeof setTimeout> | null = null;

  /** Temporary Room <-> Boiler view override */
  private viewOverride: 'room' | 'dhw' | null = null;
  private peekTimer: ReturnType<typeof setTimeout> | null = null;
  private deferredPeekClear = false;

  /** Last inline write error notice */
  private writeErrorNotice: string | null = null;
  private writeErrorTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(callbacks: ControllerCallbacks) {
    this.cb = callbacks;
  }

  getViewOverride(): 'room' | 'dhw' | null {
    return this.viewOverride;
  }

  getDragDraft(): DragDraft | null {
    return this.dragDraft;
  }

  getFocusZoom(entityId?: string): number | null {
    if (!entityId || this.focusZoomEntityId !== entityId) return null;
    return this.focusZoomValue;
  }

  getWriteErrorNotice(): string | null {
    return this.writeErrorNotice;
  }

  hasActiveInteraction(): boolean {
    if (this.dragDraft !== null) return true;
    for (const p of this.pendingByEntity.values()) {
      if (p.dirty) return true;
    }
    return false;
  }

  getPending(entityId?: string): PendingEdit | undefined {
    if (!entityId) return undefined;
    return this.pendingByEntity.get(entityId);
  }

  /** Effective displayed setpoints combining DragDraft > PendingEdit > HA state */
  getEffectiveSetpoints(
    entityId: string | undefined,
    haTemp: number | null,
    haLow: number | null,
    haHigh: number | null,
  ): { temperature: number | null; low: number | null; high: number | null } {
    if (!entityId) return { temperature: haTemp, low: haLow, high: haHigh };
    const pending = this.pendingByEntity.get(entityId);
    let temperature = pending?.temperature ?? haTemp;
    let low = pending?.targetTempLow ?? haLow;
    let high = pending?.targetTempHigh ?? haHigh;

    if (this.dragDraft && this.dragDraft.entityId === entityId) {
      if (this.dragDraft.handle === 'temperature') temperature = this.dragDraft.draftValue;
      if (this.dragDraft.handle === 'low') low = this.dragDraft.draftValue;
      if (this.dragDraft.handle === 'high') high = this.dragDraft.draftValue;
    }

    return { temperature, low, high };
  }

  /** Reconcile slow MQTT/P1P2 echoes when fresh hass arrives */
  reconcileWithHass(hass: HomeAssistant): void {
    for (const [entityId, pending] of this.pendingByEntity.entries()) {
      if (pending.dirty) continue;
      const ent = hass.states[entityId];
      if (!ent) continue;

      if (pending.payloadKind === 'single' && pending.temperature !== undefined) {
        const cur = toFiniteNumber(ent.attributes?.temperature);
        if (cur !== null && Math.abs(cur - pending.temperature) < 0.01) {
          this.clearPendingRecord(entityId);
        }
      } else if (
        pending.payloadKind === 'range' &&
        pending.targetTempLow !== undefined &&
        pending.targetTempHigh !== undefined
      ) {
        const curLo = toFiniteNumber(ent.attributes?.target_temp_low);
        const curHi = toFiniteNumber(ent.attributes?.target_temp_high);
        if (
          curLo !== null &&
          curHi !== null &&
          Math.abs(curLo - pending.targetTempLow) < 0.01 &&
          Math.abs(curHi - pending.targetTempHigh) < 0.01
        ) {
          this.clearPendingRecord(entityId);
        }
      }
    }
  }

  /** Toggle temporary Room <-> Boiler override (flushes dirty writes first, never retargets!) */
  setViewOverride(targetView: 'room' | 'dhw' | null): void {
    this.abortDragWithoutWrite();
    this.flushAllDirty();
    this.clearPeekTimer();
    this.deferredPeekClear = false;
    this.viewOverride = targetView;
    if (targetView !== null) {
      this.armPeekTimer();
    }
    this.cb.onChange();
  }

  private armPeekTimer(): void {
    this.clearPeekTimer();
    this.peekTimer = setTimeout(() => {
      this.peekTimer = null;
      if (this.hasActiveInteraction()) {
        // Defer view return until active drag or dirty edit finishes
        this.deferredPeekClear = true;
        return;
      }
      this.viewOverride = null;
      this.deferredPeekClear = false;
      this.cb.onChange();
    }, PEEK_RETURN_MS);
  }

  private restartPeekTimerIfActive(): void {
    if (this.viewOverride !== null) {
      this.deferredPeekClear = false;
      this.armPeekTimer();
    }
  }

  private clearPeekTimer(): void {
    if (this.peekTimer !== null) {
      clearTimeout(this.peekTimer);
      this.peekTimer = null;
    }
  }

  private triggerFocusZoom(entityId: string, value: number, keepOpen = false): void {
    this.focusZoomEntityId = entityId;
    this.focusZoomValue = value;
    if (this.focusZoomTimer !== null) {
      clearTimeout(this.focusZoomTimer);
      this.focusZoomTimer = null;
    }
    if (!keepOpen) {
      this.focusZoomTimer = setTimeout(() => {
        this.focusZoomTimer = null;
        this.focusZoomValue = null;
        this.focusZoomEntityId = null;
        this.cb.onChange();
      }, FOCUS_ZOOM_MS);
    }
  }

  /** Step a setpoint via wing button or keyboard arrow/Home/End */
  stepSetpoint(
    entityId: string,
    spec: TargetSpec,
    handle: 'temperature' | 'low' | 'high',
    deltaOrAbsolute: { delta?: number; absolute?: number },
  ): boolean {
    if (!spec.writable || spec.servicePayloadKind === 'none') return false;
    const hass = this.cb.getHass();
    const ent = hass?.states[entityId];
    if (!ent) return false;

    const current = this.getEffectiveSetpoints(
      entityId,
      toFiniteNumber(ent.attributes?.temperature),
      toFiniteNumber(ent.attributes?.target_temp_low),
      toFiniteNumber(ent.attributes?.target_temp_high),
    );

    if (spec.servicePayloadKind === 'single') {
      if (handle !== 'temperature' || current.temperature === null) return false;
      const candidate =
        deltaOrAbsolute.absolute !== undefined
          ? deltaOrAbsolute.absolute
          : current.temperature + (deltaOrAbsolute.delta ?? 0);
      const next = clampToGrid(candidate, spec.min, spec.step, spec.min, spec.max);
      if (next === null || Math.abs(next - current.temperature) < 1e-6) return false;

      const existing = this.pendingByEntity.get(entityId);
      const nextGen = ++this.generationSeq;
      this.pendingByEntity.set(entityId, {
        entityId,
        payloadKind: 'single',
        generation: nextGen,
        temperature: next,
        dirty: true,
        dispatchedAt: existing?.dispatchedAt,
      });

      this.restartPeekTimerIfActive();
      this.triggerFocusZoom(entityId, next, false);
      this.armDebounce(entityId);
      this.cb.onChange();
      return true;
    }

    // Range payload
    if (current.low === null || current.high === null) return false;
    let nextLow = current.low;
    let nextHigh = current.high;

    if (handle === 'low') {
      if (!spec.canEditLow) return false;
      const upper = Math.min(spec.max, nextHigh - spec.effectiveDeadband);
      const candidate =
        deltaOrAbsolute.absolute !== undefined
          ? deltaOrAbsolute.absolute
          : nextLow + (deltaOrAbsolute.delta ?? 0);
      const clamped = clampToGrid(candidate, spec.min, spec.step, spec.min, upper);
      if (clamped === null || Math.abs(clamped - nextLow) < 1e-6) return false;
      nextLow = clamped;
    } else if (handle === 'high') {
      if (!spec.canEditHigh) return false;
      const lower = Math.max(spec.min, nextLow + spec.effectiveDeadband);
      const candidate =
        deltaOrAbsolute.absolute !== undefined
          ? deltaOrAbsolute.absolute
          : nextHigh + (deltaOrAbsolute.delta ?? 0);
      const clamped = clampToGrid(candidate, spec.min, spec.step, lower, spec.max);
      if (clamped === null || Math.abs(clamped - nextHigh) < 1e-6) return false;
      nextHigh = clamped;
    } else {
      return false;
    }

    const existing = this.pendingByEntity.get(entityId);
    const nextGen = ++this.generationSeq;
    this.pendingByEntity.set(entityId, {
      entityId,
      payloadKind: 'range',
      generation: nextGen,
      targetTempLow: nextLow,
      targetTempHigh: nextHigh,
      dirty: true,
      dispatchedAt: existing?.dispatchedAt,
    });

    this.restartPeekTimerIfActive();
    this.triggerFocusZoom(entityId, handle === 'low' ? nextLow : nextHigh, false);
    this.armDebounce(entityId);
    this.cb.onChange();
    return true;
  }

  /** Begin pointer drag — pauses any pending tap timer WITHOUT mutating PendingEdit */
  startDrag(
    pointerId: number,
    entityId: string,
    spec: TargetSpec,
    handle: 'temperature' | 'low' | 'high',
    initialValue: number,
  ): boolean {
    if (this.dragDraft !== null) return false; // ignore secondary pointers
    if (!spec.writable || spec.servicePayloadKind === 'none') return false;
    if (handle === 'low' && !spec.canEditLow) return false;
    if (handle === 'high' && !spec.canEditHigh) return false;

    this.clearDebounceTimer(entityId);
    this.dragDraft = {
      pointerId,
      entityId,
      payloadKind: spec.servicePayloadKind,
      handle,
      scaleMin: spec.min,
      scaleMax: spec.max,
      step: spec.step,
      draftValue: initialValue,
    };
    this.restartPeekTimerIfActive();
    this.triggerFocusZoom(entityId, initialValue, true);
    this.cb.onChange();
    return true;
  }

  /** Update transient DragDraft constrained to grid + deadband */
  updateDrag(pointerId: number, rawValue: number, spec: TargetSpec): void {
    const draft = this.dragDraft;
    if (!draft || draft.pointerId !== pointerId) return;

    const hass = this.cb.getHass();
    const ent = hass?.states[draft.entityId];
    const eff = this.getEffectiveSetpoints(
      draft.entityId,
      toFiniteNumber(ent?.attributes?.temperature),
      toFiniteNumber(ent?.attributes?.target_temp_low),
      toFiniteNumber(ent?.attributes?.target_temp_high),
    );

    let lower = draft.scaleMin;
    let upper = draft.scaleMax;
    if (draft.payloadKind === 'range') {
      if (draft.handle === 'low' && eff.high !== null) {
        upper = Math.min(draft.scaleMax, eff.high - spec.effectiveDeadband);
      } else if (draft.handle === 'high' && eff.low !== null) {
        lower = Math.max(draft.scaleMin, eff.low + spec.effectiveDeadband);
      }
    }

    const snapped = clampToGrid(rawValue, draft.scaleMin, draft.step, lower, upper);
    if (snapped === null) return;
    if (Math.abs(snapped - draft.draftValue) < 1e-6) return;

    draft.draftValue = snapped;
    this.triggerFocusZoom(draft.entityId, snapped, true);
    this.cb.onChange();
  }

  /** Commit drag on pointerup — merges DragDraft into PendingEdit and compares full payload */
  endDrag(pointerId: number): void {
    const draft = this.dragDraft;
    if (!draft || draft.pointerId !== pointerId) return;
    this.dragDraft = null;

    const hass = this.cb.getHass();
    const ent = hass?.states[draft.entityId];
    const existing = this.pendingByEntity.get(draft.entityId);

    const authTemp = toFiniteNumber(ent?.attributes?.temperature);
    const authLow = toFiniteNumber(ent?.attributes?.target_temp_low);
    const authHigh = toFiniteNumber(ent?.attributes?.target_temp_high);

    const nextGen = ++this.generationSeq;

    if (draft.payloadKind === 'single') {
      const mergedTemp = draft.draftValue;
      const changed = authTemp === null || Math.abs(mergedTemp - authTemp) >= 1e-6;
      if (changed) {
        this.pendingByEntity.set(draft.entityId, {
          entityId: draft.entityId,
          payloadKind: 'single',
          generation: nextGen,
          temperature: mergedTemp,
          dirty: true,
        });
        this.triggerFocusZoom(draft.entityId, mergedTemp, false);
        this.dispatchPending(draft.entityId);
      } else {
        this.clearPendingRecord(draft.entityId);
        this.triggerFocusZoom(draft.entityId, mergedTemp, false);
      }
    } else {
      const baseLow = existing?.targetTempLow ?? authLow;
      const baseHigh = existing?.targetTempHigh ?? authHigh;
      const mergedLow = draft.handle === 'low' ? draft.draftValue : baseLow;
      const mergedHigh = draft.handle === 'high' ? draft.draftValue : baseHigh;

      if (mergedLow !== null && mergedHigh !== null) {
        const changed =
          authLow === null ||
          authHigh === null ||
          Math.abs(mergedLow - authLow) >= 1e-6 ||
          Math.abs(mergedHigh - authHigh) >= 1e-6;

        if (changed) {
          this.pendingByEntity.set(draft.entityId, {
            entityId: draft.entityId,
            payloadKind: 'range',
            generation: nextGen,
            targetTempLow: mergedLow,
            targetTempHigh: mergedHigh,
            dirty: true,
          });
          this.triggerFocusZoom(draft.entityId, draft.draftValue, false);
          this.dispatchPending(draft.entityId);
        } else {
          this.clearPendingRecord(draft.entityId);
          this.triggerFocusZoom(draft.entityId, draft.draftValue, false);
        }
      }
    }

    this.maybeRunDeferredPeekClear();
    this.cb.onChange();
  }

  /** Cancel drag on pointercancel — discards ONLY DragDraft and re-arms pre-drag dirty tap edit */
  cancelDrag(pointerId?: number): void {
    const draft = this.dragDraft;
    if (!draft) return;
    if (pointerId !== undefined && draft.pointerId !== pointerId) return;

    const entityId = draft.entityId;
    this.dragDraft = null;

    // Restore focus zoom release
    if (this.focusZoomTimer !== null) {
      clearTimeout(this.focusZoomTimer);
      this.focusZoomTimer = null;
    }
    this.focusZoomValue = null;
    this.focusZoomEntityId = null;

    // Re-arm debounce if a pre-drag dirty tap edit still exists
    const existing = this.pendingByEntity.get(entityId);
    if (existing && existing.dirty) {
      this.armDebounce(entityId);
    } else {
      this.maybeRunDeferredPeekClear();
    }

    this.cb.onChange();
  }

  private abortDragWithoutWrite(): void {
    if (this.dragDraft) {
      this.cancelDrag(this.dragDraft.pointerId);
    }
  }

  private armDebounce(entityId: string): void {
    this.clearDebounceTimer(entityId);
    const delay = this.cb.getDebounceMs();
    const timer = setTimeout(() => {
      this.debounceTimers.delete(entityId);
      this.dispatchPending(entityId);
    }, delay);
    this.debounceTimers.set(entityId, timer);
  }

  private clearDebounceTimer(entityId: string): void {
    const t = this.debounceTimers.get(entityId);
    if (t !== undefined) {
      clearTimeout(t);
      this.debounceTimers.delete(entityId);
    }
  }

  private clearEchoTimer(entityId: string): void {
    const t = this.echoTimers.get(entityId);
    if (t !== undefined) {
      clearTimeout(t);
      this.echoTimers.delete(entityId);
    }
  }

  private clearPendingRecord(entityId: string): void {
    this.clearDebounceTimer(entityId);
    this.clearEchoTimer(entityId);
    this.pendingByEntity.delete(entityId);
  }

  private maybeRunDeferredPeekClear(): void {
    if (this.deferredPeekClear && !this.hasActiveInteraction()) {
      this.deferredPeekClear = false;
      this.viewOverride = null;
    }
  }

  private showWriteError(message: string): void {
    this.writeErrorNotice = message;
    if (this.writeErrorTimer !== null) clearTimeout(this.writeErrorTimer);
    this.writeErrorTimer = setTimeout(() => {
      this.writeErrorTimer = null;
      this.writeErrorNotice = null;
      this.cb.onChange();
    }, 4000);
  }

  /** Flush all dirty pending edits to their original bound entityIds */
  flushAllDirty(): void {
    const dirtyIds: string[] = [];
    for (const [eid, p] of this.pendingByEntity.entries()) {
      if (p.dirty) dirtyIds.push(eid);
    }
    for (const eid of dirtyIds) {
      this.clearDebounceTimer(eid);
      this.dispatchPending(eid);
    }
  }

  /** Flush only a specific entityId (e.g. when setConfig changes entity or dhw_climate) */
  flushEntity(entityId: string): void {
    if (this.dragDraft?.entityId === entityId) {
      this.cancelDrag(this.dragDraft.pointerId);
    }
    const p = this.pendingByEntity.get(entityId);
    if (p && p.dirty) {
      this.clearDebounceTimer(entityId);
      this.dispatchPending(entityId);
    }
  }

  private dispatchPending(entityId: string): void {
    const pending = this.pendingByEntity.get(entityId);
    if (!pending || !pending.dirty) return;

    const hass = this.cb.getHass();
    const spec = this.cb.getTargetSpecForEntity(entityId);

    // Re-validate entity is still writable with matching payload kind
    if (!hass || !spec || !spec.writable || spec.servicePayloadKind !== pending.payloadKind) {
      this.clearPendingRecord(entityId);
      this.showWriteError('write_failed');
      this.maybeRunDeferredPeekClear();
      this.cb.onChange();
      return;
    }

    const serviceData: Record<string, unknown> = { entity_id: entityId };
    if (pending.payloadKind === 'single') {
      if (pending.temperature === undefined) {
        this.clearPendingRecord(entityId);
        return;
      }
      serviceData.temperature = pending.temperature;
    } else {
      if (pending.targetTempLow === undefined || pending.targetTempHigh === undefined) {
        this.clearPendingRecord(entityId);
        return;
      }
      serviceData.target_temp_low = pending.targetTempLow;
      serviceData.target_temp_high = pending.targetTempHigh;
    }

    pending.dirty = false;
    pending.dispatchedAt = Date.now();
    const gen = pending.generation;

    // Hold optimistic value up to 12s awaiting slow MQTT/P1P2 echo
    this.clearEchoTimer(entityId);
    const echoTimer = setTimeout(() => {
      this.echoTimers.delete(entityId);
      const cur = this.pendingByEntity.get(entityId);
      if (cur && cur.generation === gen && !cur.dirty) {
        this.pendingByEntity.delete(entityId);
        this.cb.onChange();
      }
    }, ECHO_HOLD_MS);
    this.echoTimers.set(entityId, echoTimer);

    Promise.resolve()
      .then(() => hass.callService('climate', 'set_temperature', serviceData))
      .then(() => {
        this.maybeRunDeferredPeekClear();
        this.cb.onChange();
      })
      .catch((err) => {
        const cur = this.pendingByEntity.get(entityId);
        if (cur && cur.generation === gen) {
          this.clearPendingRecord(entityId);
          this.showWriteError('write_failed');
          this.cb.onError(entityId, err);
          this.maybeRunDeferredPeekClear();
          this.cb.onChange();
        }
      });
  }

  /** Cleanup on disconnectedCallback(): abort active drag, flush dirty edits, clear all timers */
  dispose(): void {
    this.abortDragWithoutWrite();
    this.flushAllDirty();
    for (const t of this.debounceTimers.values()) clearTimeout(t);
    for (const t of this.echoTimers.values()) clearTimeout(t);
    this.debounceTimers.clear();
    this.echoTimers.clear();
    this.clearPeekTimer();
    if (this.focusZoomTimer !== null) {
      clearTimeout(this.focusZoomTimer);
      this.focusZoomTimer = null;
    }
    if (this.writeErrorTimer !== null) {
      clearTimeout(this.writeErrorTimer);
      this.writeErrorTimer = null;
    }
  }
}
