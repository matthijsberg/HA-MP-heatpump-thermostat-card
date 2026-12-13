import type { ResolvedCardState } from '../types';

const SVG_NS = 'http://www.w3.org/2000/svg';

export const DIAL_CX = 160;
export const DIAL_CY = 152;
export const DIAL_START_DEG = 135;
export const DIAL_SWEEP_DEG = 270;

function svgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

export function valueToDeg(val: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return DIAL_START_DEG;
  const frac = Math.max(0, Math.min(1, (val - min) / span));
  return DIAL_START_DEG + frac * DIAL_SWEEP_DEG;
}

/** Convert pointer coordinates in SVG viewBox (320x310) into raw dial value */
export function pointToDialValue(
  x: number,
  y: number,
  min: number,
  max: number,
): { value: number; radius: number; angleDeg: number } {
  const dx = x - DIAL_CX;
  const dy = y - DIAL_CY;
  const radius = Math.hypot(dx, dy);
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg < 0) deg += 360;

  // Map angle relative to DIAL_START_DEG (135° bottom-left clockwise to 405° = 45° bottom-right)
  let rel = deg - DIAL_START_DEG;
  if (rel < 0) rel += 360;

  // Dead zone at bottom (270°..360° relative -> clamp to nearer endpoint)
  let clampedRel = rel;
  if (rel > DIAL_SWEEP_DEG) {
    const gapMid = DIAL_SWEEP_DEG + (360 - DIAL_SWEEP_DEG) / 2; // 315° relative (straight down)
    clampedRel = rel >= gapMid ? 0 : DIAL_SWEEP_DEG;
  }

  const frac = Math.max(0, Math.min(1, clampedRel / DIAL_SWEEP_DEG));
  return { value: min + frac * (max - min), radius, angleDeg: deg };
}

function createIceCrystal(x: number, y: number, size: number, color: string, opacity: number): SVGElement {
  const s = size;
  const s2 = size * 0.28;
  const d =
    `M ${x.toFixed(2)} ${(y - s).toFixed(2)} ` +
    `L ${(x + s2).toFixed(2)} ${(y - s2).toFixed(2)} ` +
    `L ${(x + s).toFixed(2)} ${y.toFixed(2)} ` +
    `L ${(x + s2).toFixed(2)} ${(y + s2).toFixed(2)} ` +
    `L ${x.toFixed(2)} ${(y + s).toFixed(2)} ` +
    `L ${(x - s2).toFixed(2)} ${(y + s2).toFixed(2)} ` +
    `L ${(x - s).toFixed(2)} ${y.toFixed(2)} ` +
    `L ${(x - s2).toFixed(2)} ${(y - s2).toFixed(2)} Z`;
  return svgEl('path', { d, fill: color, opacity: opacity.toFixed(2), class: 'frost-glint' });
}

export interface DialRenderParams {
  uid: string;
  state: ResolvedCardState;
  effTemp: number | null;
  effLow: number | null;
  effHigh: number | null;
  centerDisplay: string;
  centerColor: string;
  isZoomingTarget: boolean;
}

/**
 * Pure DOM SVG builder for the segmented precision ring, frost-tipped Defrost ticks (Optie A),
 * dual-range markers, outer setpoint grab handles, and dead-center temperature text.
 */
export function buildDialSvg(params: DialRenderParams): SVGSVGElement {
  const { uid, state, effTemp, effLow, effHigh, centerDisplay, centerColor, isZoomingTarget } = params;
  const isLight = !state.isDark;
  const { min, max, step, uiKind } = state.targetSpec;

  const cHeat = isLight ? '#EA580C' : '#FB923C';
  const cCool = isLight ? '#0284C7' : '#38BDF8';
  const cDhw = isLight ? '#7C3AED' : '#C084FC';
  const cErr = isLight ? '#DC2626' : '#EF4444';
  const cOff = isLight ? '#94A3B8' : '#6B7280';
  const cCur = isLight ? '#0F172A' : '#FFFFFF';
  const cIdleBase = isLight ? '#0F172A' : '#FFFFFF';

  const svg = svgEl('svg', {
    viewBox: '0 0 320 310',
    class: `dial-svg${state.defrostActive ? ' is-defrost' : ''}`,
  }) as SVGSVGElement;

  const mode = state.ringMode;
  const action = state.actionKind;
  const frosted = state.defrostActive && mode !== 'error' && mode !== 'off' && mode !== 'unavailable';

  // Build radial frost gradients & glow filter when Defrost is active (Approved Option A)
  if (frosted) {
    const defs = svgEl('defs', {});
    const baseInner = mode === 'dhw' ? cDhw : isLight ? '#F97316' : '#FB923C';

    const gActive = svgEl('radialGradient', {
      id: `${uid}-fa`,
      gradientUnits: 'userSpaceOnUse',
      cx: String(DIAL_CX),
      cy: String(DIAL_CY),
      r: '130',
    });
    if (isLight) {
      // Lighter glacier sky-blue tuned for Light Mode
      gActive.appendChild(svgEl('stop', { offset: '72%', 'stop-color': baseInner }));
      gActive.appendChild(svgEl('stop', { offset: '83%', 'stop-color': '#38BDF8' }));
      gActive.appendChild(svgEl('stop', { offset: '93%', 'stop-color': '#7DD3FC' }));
      gActive.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#BAE6FD' }));
    } else {
      gActive.appendChild(svgEl('stop', { offset: '73%', 'stop-color': baseInner }));
      gActive.appendChild(svgEl('stop', { offset: '84%', 'stop-color': '#38BDF8' }));
      gActive.appendChild(svgEl('stop', { offset: '93%', 'stop-color': '#BAE6FD' }));
      gActive.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#FFFFFF' }));
    }

    const gInact = svgEl('radialGradient', {
      id: `${uid}-fi`,
      gradientUnits: 'userSpaceOnUse',
      cx: String(DIAL_CX),
      cy: String(DIAL_CY),
      r: '126',
    });
    if (isLight) {
      gInact.appendChild(svgEl('stop', { offset: '76%', 'stop-color': '#7DD3FC', 'stop-opacity': '0.22' }));
      gInact.appendChild(svgEl('stop', { offset: '91%', 'stop-color': '#38BDF8', 'stop-opacity': '0.36' }));
      gInact.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#7DD3FC', 'stop-opacity': '0.55' }));
    } else {
      gInact.appendChild(svgEl('stop', { offset: '78%', 'stop-color': '#38BDF8', 'stop-opacity': '0.16' }));
      gInact.appendChild(svgEl('stop', { offset: '92%', 'stop-color': '#BAE6FD', 'stop-opacity': '0.34' }));
      gInact.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.55' }));
    }

    const flt = svgEl('filter', {
      id: `${uid}-fg`,
      x: '-25%',
      y: '-25%',
      width: '150%',
      height: '150%',
    });
    flt.appendChild(
      svgEl('feGaussianBlur', { stdDeviation: isLight ? '2.2' : '3.2', result: 'b' }),
    );
    const merge = svgEl('feMerge', {});
    merge.appendChild(svgEl('feMergeNode', { in: 'b' }));
    merge.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    flt.appendChild(merge);

    defs.appendChild(gActive);
    defs.appendChild(gInact);
    defs.appendChild(flt);
    svg.appendChild(defs);
  }

  // Visual tick decimation (> 45 steps renders visually spaced ticks without altering write step)
  const totalSteps = Math.max(1, Math.round((max - min) / step));
  const drawEvery = totalSteps > 45 ? Math.ceil(totalSteps / 36) : 1;

  // Resolve primary displayed targets for ring highlighting
  const singleTarget =
    uiKind === 'single'
      ? effTemp
      : uiKind === 'single_low'
        ? effLow
        : uiKind === 'single_high'
          ? effHigh
          : effTemp ?? effLow;
  const dualLow = uiKind === 'dual' ? effLow : null;
  const dualHigh = uiKind === 'dual' ? effHigh : null;
  const curTemp = state.currentTemp;

  // Single nearest tick index for current temp (prevents 2-bar tie glitch)
  const curStepIdx =
    curTemp !== null ? Math.max(0, Math.min(totalSteps, Math.round((curTemp - min) / step))) : -1;

  const baseGroup = svgEl('g', { class: 'ticks-base' });
  const activeGroup = svgEl('g', {
    class: frosted ? 'ticks-active frost-shimmer' : 'ticks-active',
    ...(frosted ? { filter: `url(#${uid}-fg)` } : {}),
  });
  const detailGroup = svgEl('g', { class: 'ticks-detail' });

  for (let i = 0; i <= totalSteps; i += drawEvery) {
    const t = min + i * step;
    const a = valueToDeg(t, min, max);
    const isWhole = Math.abs(t - Math.round(t)) < 0.01;
    const isCur = curStepIdx >= 0 && Math.abs(i - curStepIdx) < drawEvery / 2 + 0.01 && drawEvery === 1 && i === curStepIdx;
    const isSingleTgt = singleTarget !== null && uiKind !== 'dual' && Math.abs(t - singleTarget) < step * 0.45;
    const isLowTgt = dualLow !== null && Math.abs(t - dualLow) < step * 0.45;
    const isHighTgt = dualHigh !== null && Math.abs(t - dualHigh) < step * 0.45;

    let rOut = isWhole ? 123 : 120;
    let rIn = isWhole ? 101 : 104;
    let w = isWhole ? 6.2 : 5.0;
    let stroke = cIdleBase;
    let op = isLight ? 0.16 : 0.18;
    let isActiveTick = false;

    if (mode === 'off' || mode === 'unavailable') {
      stroke = cOff;
      op = isWhole ? 0.24 : 0.16;
      if (isCur) {
        rIn = 98;
        rOut = 125;
        w = 6.8;
        op = 0.58;
      }
    } else if (mode === 'error') {
      stroke = cErr;
      op = isWhole ? 0.8 : 0.45;
      if (isCur) {
        rIn = 96;
        rOut = 126;
        w = 7.2;
        stroke = cCur;
        op = 0.95;
      }
    } else if (mode === 'auto' && dualLow !== null && dualHigh !== null) {
      if (isLowTgt) {
        rIn = 95;
        rOut = 127;
        w = 7.6;
        stroke = frosted ? `url(#${uid}-fa)` : cHeat;
        op = 1;
        isActiveTick = true;
      } else if (isHighTgt) {
        rIn = 95;
        rOut = 127;
        w = 7.6;
        stroke = cCool;
        op = 1;
        isActiveTick = true;
      } else if (isCur) {
        rIn = 97;
        rOut = 125;
        w = 7.0;
        stroke = cCur;
        op = 0.96;
        isActiveTick = true;
      } else if (action === 'heating' && curTemp !== null && curTemp <= t && t <= dualLow) {
        rIn = 99;
        rOut = 124;
        w = 6.8;
        stroke = frosted ? `url(#${uid}-fa)` : cHeat;
        op = 0.95;
        isActiveTick = true;
      } else if (action === 'cooling' && curTemp !== null && dualHigh <= t && t <= curTemp) {
        rIn = 99;
        rOut = 124;
        w = 6.8;
        stroke = cCool;
        op = 0.95;
        isActiveTick = true;
      } else if (t < dualLow) {
        stroke = frosted ? `url(#${uid}-fi)` : cHeat;
        op = frosted ? 1 : action === 'standby' ? 0.46 : 0.35;
      } else if (t > dualHigh) {
        stroke = cCool;
        op = action === 'standby' ? 0.46 : 0.35;
      } else {
        stroke = cIdleBase;
        op = isLight ? 0.16 : 0.19;
      }
    } else {
      // Single-mode ring: heat (orange), cool (blue), dhw (purple), single-target auto
      const modeCol = mode === 'cool' ? cCool : mode === 'dhw' ? cDhw : cHeat;
      const inDelta =
        curTemp !== null &&
        singleTarget !== null &&
        t >= Math.min(curTemp, singleTarget) - 0.05 &&
        t <= Math.max(curTemp, singleTarget) + 0.05;

      if (isSingleTgt) {
        rIn = 95;
        rOut = 127;
        w = 7.8;
        stroke = frosted ? `url(#${uid}-fa)` : modeCol;
        op = 1;
        isActiveTick = true;
      } else if (isCur) {
        rIn = 97;
        rOut = 125;
        w = 7.0;
        stroke = cCur;
        op = 0.95;
        isActiveTick = true;
      } else if ((action === 'heating' || action === 'cooling' || action === 'dhw') && inDelta) {
        rIn = 99;
        rOut = 124;
        w = 6.8;
        stroke = frosted ? `url(#${uid}-fa)` : modeCol;
        op = 0.95;
        isActiveTick = true;
      } else if (frosted) {
        stroke = `url(#${uid}-fi)`;
        op = 1;
      } else if (action === 'standby') {
        stroke = modeCol;
        if (singleTarget !== null && t <= singleTarget) {
          op = isWhole ? 0.44 : 0.32;
        } else {
          op = isWhole ? 0.16 : 0.11;
        }
      } else {
        stroke = modeCol;
        op = isWhole ? 0.24 : 0.15;
      }
    }

    const [x1, y1] = polar(DIAL_CX, DIAL_CY, rIn, a);
    const [x2, y2] = polar(DIAL_CX, DIAL_CY, rOut, a);
    const line = svgEl('line', {
      x1: x1.toFixed(2),
      y1: y1.toFixed(2),
      x2: x2.toFixed(2),
      y2: y2.toFixed(2),
      stroke,
      'stroke-width': w.toFixed(1),
      'stroke-linecap': 'round',
      opacity: op.toFixed(2),
    });

    if (isActiveTick) {
      activeGroup.appendChild(line);
      if (frosted && !isCur) {
        const [hx1, hy1] = polar(DIAL_CX, DIAL_CY, rIn + 10, a);
        const [hx2, hy2] = polar(DIAL_CX, DIAL_CY, rOut - 1, a);
        detailGroup.appendChild(
          svgEl('line', {
            x1: hx1.toFixed(2),
            y1: hy1.toFixed(2),
            x2: hx2.toFixed(2),
            y2: hy2.toFixed(2),
            stroke: '#FFFFFF',
            'stroke-width': '1.5',
            'stroke-linecap': 'round',
            opacity: isLight ? '0.68' : '0.74',
          }),
        );
      }
    } else {
      baseGroup.appendChild(line);
      if (frosted && isWhole) {
        const [tx1, ty1] = polar(DIAL_CX, DIAL_CY, rOut - 4.5, a);
        const [tx2, ty2] = polar(DIAL_CX, DIAL_CY, rOut + 0.5, a);
        detailGroup.appendChild(
          svgEl('line', {
            x1: tx1.toFixed(2),
            y1: ty1.toFixed(2),
            x2: tx2.toFixed(2),
            y2: ty2.toFixed(2),
            stroke: isLight ? '#7DD3FC' : '#E0F2FE',
            'stroke-width': '2.0',
            'stroke-linecap': 'round',
            opacity: isLight ? '0.62' : '0.55',
          }),
        );
      }
    }
  }

  // If ticks were decimated (> 45 steps), project exact current-temp marker at true angle
  if (drawEvery > 1 && curTemp !== null && mode !== 'unavailable') {
    const a = valueToDeg(curTemp, min, max);
    const [x1, y1] = polar(DIAL_CX, DIAL_CY, 97, a);
    const [x2, y2] = polar(DIAL_CX, DIAL_CY, 125, a);
    activeGroup.appendChild(
      svgEl('line', {
        x1: x1.toFixed(2),
        y1: y1.toFixed(2),
        x2: x2.toFixed(2),
        y2: y2.toFixed(2),
        stroke: mode === 'off' ? cOff : cCur,
        'stroke-width': '7.0',
        'stroke-linecap': 'round',
        opacity: mode === 'off' ? '0.58' : '0.96',
      }),
    );
  }

  // Subtle frost crystal glints on Defrost
  if (frosted) {
    const glintCol = isLight ? '#38BDF8' : '#E0F2FE';
    const glints: Array<[number, number, number]> = [
      [0.23, 130, 4.2],
      [0.3, 133, 5.0],
      [0.37, 131, 3.8],
      [0.53, 129, 3.2],
      [0.08, 129, 3.0],
      [0.83, 129, 3.0],
    ];
    for (const [frac, rad, sz] of glints) {
      const [sx, sy] = polar(DIAL_CX, DIAL_CY, rad, DIAL_START_DEG + frac * DIAL_SWEEP_DEG);
      detailGroup.appendChild(createIceCrystal(sx, sy, sz, glintCol, isLight ? 0.72 : 0.82));
    }
  }

  svg.appendChild(baseGroup);
  svg.appendChild(activeGroup);
  svg.appendChild(detailGroup);

  // Outer setpoint dots & touch-action:none grab handles (ONLY on setpoint handles!)
  const handlesGroup = svgEl('g', { class: 'dial-handles' });
  const addHandle = (val: number, col: string, handleName: 'temperature' | 'low' | 'high', enabled: boolean) => {
    const a = valueToDeg(val, min, max);
    const [dx, dy] = polar(DIAL_CX, DIAL_CY, 136, a);
    // If decimated, also draw exact setpoint bar
    if (drawEvery > 1) {
      const [bx1, by1] = polar(DIAL_CX, DIAL_CY, 95, a);
      const [bx2, by2] = polar(DIAL_CX, DIAL_CY, 127, a);
      handlesGroup.appendChild(
        svgEl('line', {
          x1: bx1.toFixed(2),
          y1: by1.toFixed(2),
          x2: bx2.toFixed(2),
          y2: by2.toFixed(2),
          stroke: col,
          'stroke-width': '7.6',
          'stroke-linecap': 'round',
        }),
      );
    }
    handlesGroup.appendChild(
      svgEl('circle', {
        cx: dx.toFixed(2),
        cy: dy.toFixed(2),
        r: '4.4',
        fill: col,
        class: 'setpoint-dot',
      }),
    );
    if (enabled) {
      // Dedicated grab handle zone (~22px radius) with touch-action: none so mobile vertical scrolling stays free elsewhere
      const [gx, gy] = polar(DIAL_CX, DIAL_CY, 118, a);
      handlesGroup.appendChild(
        svgEl('circle', {
          cx: gx.toFixed(2),
          cy: gy.toFixed(2),
          r: '22',
          fill: 'transparent',
          class: 'grab-handle',
          'data-handle': handleName,
        }),
      );
    }
  };

  if (mode !== 'off' && mode !== 'error' && mode !== 'unavailable') {
    if (uiKind === 'dual' && dualLow !== null && dualHigh !== null) {
      addHandle(dualLow, cHeat, 'low', state.targetSpec.canEditLow);
      addHandle(dualHigh, cCool, 'high', state.targetSpec.canEditHigh);
    } else if (singleTarget !== null) {
      const col =
        uiKind === 'single_high' || mode === 'cool'
          ? cCool
          : mode === 'dhw'
            ? cDhw
            : cHeat;
      const hName =
        uiKind === 'single_low'
          ? 'low'
          : uiKind === 'single_high'
            ? 'high'
            : 'temperature';
      addHandle(singleTarget, col, hName, state.targetSpec.writable);
    }
  }
  svg.appendChild(handlesGroup);

  // Subtle scale endpoint labels (min° / max°)
  const [lx1, ly1] = polar(DIAL_CX, DIAL_CY, 136, 132);
  const [lx2, ly2] = polar(DIAL_CX, DIAL_CY, 136, 48);
  const ec = isLight ? '#94A3B8' : '#6B7280';

  const minLbl = svgEl('text', {
    x: (lx1 - 2).toFixed(1),
    y: (ly1 + 10).toFixed(1),
    'text-anchor': 'middle',
    'font-size': '10',
    'font-weight': '600',
    fill: ec,
  });
  minLbl.textContent = `${Math.round(min)}°`;
  svg.appendChild(minLbl);

  const maxLbl = svgEl('text', {
    x: (lx2 + 2).toFixed(1),
    y: (ly2 + 10).toFixed(1),
    'text-anchor': 'middle',
    'font-size': '10',
    'font-weight': '600',
    fill: ec,
  });
  maxLbl.textContent = `${Math.round(max)}°`;
  svg.appendChild(maxLbl);

  // Dead-center temperature (visual center = DIAL_CY = 152, cap-top = 134, baseline = 170)
  const tempText = svgEl('text', {
    x: String(DIAL_CX),
    y: String(DIAL_CY + 18),
    'text-anchor': 'middle',
    'font-size': isZoomingTarget ? '52' : '50',
    'font-weight': '700',
    'letter-spacing': '-1.5',
    fill: centerColor,
    class: isZoomingTarget ? 'center-temp is-zoom' : 'center-temp',
  });
  tempText.textContent = centerDisplay;
  const degSpan = svgEl('tspan', {
    'font-size': '27',
    'font-weight': '400',
    dy: '-17',
  });
  degSpan.textContent = '°';
  tempText.appendChild(degSpan);
  svg.appendChild(tempText);

  return svg;
}
