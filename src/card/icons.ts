const SVG_NS = 'http://www.w3.org/2000/svg';

export type IconName =
  | 'flame'
  | 'snow'
  | 'drop'
  | 'defrost'
  | 'power'
  | 'alert'
  | 'minus'
  | 'plus'
  | 'dots'
  | 'auto_split'
  | 'dry'
  | 'fan';

function svgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

const FLAME_PATH =
  'M12.9 2.3c.3 2.5-1.1 4.4-2.4 5.9-1.1 1.2-2.2 2.4-2.2 4.3 0 1.4.8 2.6 1.9 3.2' +
  '-.4-.8-.5-1.7-.1-2.6.4-.9 1.2-1.5 1.8-2.2.3 1.4 1.3 2.3 1.9 3.3.5.9.6 2 .2 3' +
  ' 1.9-1.1 3.1-3.1 3.1-5.5 0-3.4-2.1-6.9-4.2-9.4z' +
  'M12 22c-4.1 0-7.5-3.2-7.5-7.4 0-3.1 1.8-5.7 3.6-7.7 1.4-1.6 2.8-3.1 3.1-5.4' +
  '.1-.5.7-.7 1.1-.4 3.4 2.6 7.2 7.5 7.2 13.5 0 4.2-3.4 7.4-7.5 7.4z';

function appendSnowflake(parent: SVGElement, strokeColor: string, strokeWidth = '2'): void {
  const g = svgEl('g', {
    fill: 'none',
    stroke: strokeColor,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  const lines: Array<[string, string, string, string]> = [
    ['12', '2.2', '12', '21.8'],
    ['3.5', '7.1', '20.5', '16.9'],
    ['20.5', '7.1', '3.5', '16.9'],
  ];
  for (const [x1, y1, x2, y2] of lines) {
    g.appendChild(svgEl('line', { x1, y1, x2, y2 }));
  }
  const polys = [
    '9.3 4.7 12 7.2 14.7 4.7',
    '14.7 19.3 12 16.8 9.3 19.3',
    '5.0 10.8 8.3 9.9 7.5 6.5',
    '19.0 13.2 15.7 14.1 16.5 17.5',
    '16.5 6.5 15.7 9.9 19.0 10.8',
    '7.5 17.5 8.3 14.1 5.0 13.2',
  ];
  for (const points of polys) {
    g.appendChild(svgEl('polyline', { points }));
  }
  parent.appendChild(g);
}

/**
 * Create a pure DOM SVG icon node (zero innerHTML interpolation).
 * Includes Option A diagonal half-flame / half-snowflake Auto icon with unique clipPath IDs.
 */
export function createIcon(
  name: IconName,
  size: number,
  color = 'currentColor',
  opts: { uid?: string; isLight?: boolean } = {},
): SVGSVGElement {
  const svg = svgEl('svg', {
    viewBox: '0 0 24 24',
    width: String(size),
    height: String(size),
    'aria-hidden': 'true',
    focusable: 'false',
  }) as SVGSVGElement;

  switch (name) {
    case 'flame':
      svg.appendChild(svgEl('path', { d: FLAME_PATH, fill: color }));
      break;

    case 'snow':
      appendSnowflake(svg, color, '2');
      break;

    case 'drop':
      svg.appendChild(
        svgEl('path', {
          d: 'M12 2.4C12 2.4 5.5 9.6 5.5 14.5A6.5 6.5 0 0 0 12 21a6.5 6.5 0 0 0 6.5-6.5C18.5 9.6 12 2.4 12 2.4zm-2.3 13.8a3.2 3.2 0 0 1-1.9-2.9c0-.4.3-.7.7-.7s.7.3.7.7c0 .8.5 1.5 1.2 1.8.4.2.5.6.3 1-.2.3-.6.4-1 .1z',
          fill: color,
        }),
      );
      break;

    case 'defrost': {
      const g = svgEl('g', {
        fill: 'none',
        stroke: color,
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      g.appendChild(svgEl('line', { x1: '9.5', y1: '3', x2: '9.5', y2: '18.5' }));
      g.appendChild(svgEl('line', { x1: '3', y1: '6.8', x2: '15.5', y2: '14' }));
      g.appendChild(svgEl('line', { x1: '15.5', y1: '6.8', x2: '3', y2: '14' }));
      g.appendChild(svgEl('polyline', { points: '7.4 5 9.5 7 11.6 5' }));
      g.appendChild(svgEl('polyline', { points: '4.3 9.7 7 9.1 6.3 6.5' }));
      svg.appendChild(g);
      svg.appendChild(
        svgEl('path', {
          d: 'M18.2 12.2c0 0-3.3 3.7-3.3 6a3.3 3.3 0 0 0 6.6 0c0-2.3-3.3-6-3.3-6z',
          fill: color,
        }),
      );
      break;
    }

    case 'power': {
      const g = svgEl('g', {
        fill: 'none',
        stroke: color,
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
      });
      g.appendChild(svgEl('path', { d: 'M18.36 6.64a9 9 0 1 1-12.73 0' }));
      g.appendChild(svgEl('line', { x1: '12', y1: '2', x2: '12', y2: '12' }));
      svg.appendChild(g);
      break;
    }

    case 'alert': {
      const g = svgEl('g', {
        fill: 'none',
        stroke: color,
        'stroke-width': '2.1',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      g.appendChild(
        svgEl('path', {
          d: 'M10.3 3.9 1.8 18.5A2 2 0 0 0 3.5 21.5h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
        }),
      );
      g.appendChild(svgEl('line', { x1: '12', y1: '9.5', x2: '12', y2: '14' }));
      g.appendChild(svgEl('circle', { cx: '12', cy: '17.5', r: '0.9', fill: color }));
      svg.appendChild(g);
      break;
    }

    case 'minus':
      svg.appendChild(
        svgEl('line', {
          x1: '6',
          y1: '12',
          x2: '18',
          y2: '12',
          stroke: color,
          'stroke-width': '2.5',
          'stroke-linecap': 'round',
        }),
      );
      break;

    case 'plus': {
      const g = svgEl('g', {
        stroke: color,
        'stroke-width': '2.5',
        'stroke-linecap': 'round',
      });
      g.appendChild(svgEl('line', { x1: '12', y1: '6', x2: '12', y2: '18' }));
      g.appendChild(svgEl('line', { x1: '6', y1: '12', x2: '18', y2: '12' }));
      svg.appendChild(g);
      break;
    }

    case 'dots':
      for (const cy of ['5', '12', '19']) {
        svg.appendChild(svgEl('circle', { cx: '12', cy, r: '1.7', fill: color }));
      }
      break;

    case 'dry':
      svg.appendChild(
        svgEl('path', {
          d: 'M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z',
          fill: 'none',
          stroke: color,
          'stroke-width': '2',
        }),
      );
      break;

    case 'fan': {
      const g = svgEl('g', { fill: 'none', stroke: color, 'stroke-width': '2', 'stroke-linecap': 'round' });
      g.appendChild(svgEl('circle', { cx: '12', cy: '12', r: '2.2' }));
      g.appendChild(svgEl('path', { d: 'M12 9.8C12 6 15.5 4 17 6.5S15 11.5 14.2 12' }));
      g.appendChild(svgEl('path', { d: 'M14.2 12c3.8 0 5.8 3.5 3.3 5s-5-2-5.5-2.8' }));
      g.appendChild(svgEl('path', { d: 'M12 14.2c0 3.8-3.5 5.8-5 3.3s2-5 2.8-5.5' }));
      g.appendChild(svgEl('path', { d: 'M9.8 12C6 12 4 8.5 6.5 7s5 2 5.5 2.8' }));
      svg.appendChild(g);
      break;
    }

    case 'auto_split': {
      // Approved Option A: diagonal '/' half-flame (orange top-left) / half-snowflake (blue bottom-right)
      const uid = opts.uid ?? 'a0';
      const isLight = Boolean(opts.isLight);
      const cHeat = isLight ? '#EA580C' : '#FB923C';
      const cCool = isLight ? '#0284C7' : '#38BDF8';
      const cMid = isLight ? '#334155' : '#E5E7EB';

      const defs = svgEl('defs', {});
      const clipA = svgEl('clipPath', { id: `${uid}-ca` });
      clipA.appendChild(svgEl('polygon', { points: '0,0 21.6,0 0,21.6' }));
      const clipB = svgEl('clipPath', { id: `${uid}-cb` });
      clipB.appendChild(svgEl('polygon', { points: '24,2.4 24,24 2.4,24' }));

      const grad = svgEl('linearGradient', {
        id: `${uid}-sl`,
        x1: '0%',
        y1: '100%',
        x2: '100%',
        y2: '0%',
      });
      grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': cHeat, 'stop-opacity': '0.8' }));
      grad.appendChild(svgEl('stop', { offset: '50%', 'stop-color': cMid, 'stop-opacity': '0.8' }));
      grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': cCool, 'stop-opacity': '0.8' }));

      defs.appendChild(clipA);
      defs.appendChild(clipB);
      defs.appendChild(grad);
      svg.appendChild(defs);

      const gFlame = svgEl('g', { 'clip-path': `url(#${uid}-ca)` });
      gFlame.appendChild(
        svgEl('path', { d: FLAME_PATH, fill: cHeat, transform: 'translate(-1.6, -0.7)' }),
      );
      svg.appendChild(gFlame);

      const gSnowWrap = svgEl('g', { 'clip-path': `url(#${uid}-cb)` });
      const gSnowShift = svgEl('g', { transform: 'translate(1.4, 0.9)' });
      appendSnowflake(gSnowShift, cCool, '2.05');
      gSnowWrap.appendChild(gSnowShift);
      svg.appendChild(gSnowWrap);

      svg.appendChild(
        svgEl('line', {
          x1: '3.4',
          y1: '20.6',
          x2: '20.6',
          y2: '3.4',
          stroke: `url(#${uid}-sl)`,
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
        }),
      );
      break;
    }
  }

  return svg;
}
