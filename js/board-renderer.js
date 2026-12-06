/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Photorealistic 3D SVG Board, Components & Jumper Wire Renderer
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (text !== null) el.textContent = text;
    return el;
  }

  function getSvgPoint(e) {
    const svg = document.getElementById('trainer-svg');
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const res = pt.matrixTransform(ctm.inverse());
    return { x: res.x, y: res.y };
  }

  function wirePath(x1, y1, x2, y2, sagOffset = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const sag = Math.min(90, Math.max(24, dist * 0.22)) + sagOffset;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + sag;
    return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  }

  function draw3DToggleSwitch(parent, x, y, isUp, scale = 1) {
    const g = svgEl('g', { transform: `translate(${x}, ${y}) scale(${scale})` });
    g.appendChild(svgEl('circle', { cx: 1.5, cy: 3.5, r: 13.5, fill: 'rgba(0,0,0,0.65)' }));
    g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 13, fill: '#94a3b8', stroke: '#475569', 'stroke-width': 1 }));

    const hexPts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      hexPts.push(`${(Math.cos(a) * 10.5).toFixed(1)},${(Math.sin(a) * 10.5).toFixed(1)}`);
    }
    g.appendChild(svgEl('polygon', { class: 'sw-nut', points: hexPts.join(' '), fill: 'url(#hexNutGrad)', stroke: '#334155', 'stroke-width': 1 }));
    g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 5.5, fill: '#0b0e14', stroke: '#64748b', 'stroke-width': 1.2 }));

    const tipY = isUp ? -18 : 18;
    const shadowX = 5;
    const shadowY = isUp ? -13 : 22;
    g.appendChild(svgEl('line', { x1: 2, y1: 2, x2: shadowX, y2: shadowY, stroke: 'rgba(0,0,0,0.65)', 'stroke-width': 7.5, 'stroke-linecap': 'round' }));

    const batPath = isUp
      ? `M -2.6 0 L -4.2 ${tipY} A 4.2 4.2 0 0 1 4.2 ${tipY} L 2.6 0 Z`
      : `M -2.6 0 L -4.2 ${tipY} A 4.2 4.2 0 0 0 4.2 ${tipY} L 2.6 0 Z`;
    g.appendChild(svgEl('path', { d: batPath, fill: 'url(#chromeBat)', stroke: '#475569', 'stroke-width': 0.7 }));
    g.appendChild(svgEl('circle', { cx: -1.1, cy: tipY + (isUp ? 0.5 : -0.5), r: 1.8, fill: '#ffffff', opacity: 0.85 }));
    parent.appendChild(g);
  }

  function draw3DResistor(parent, x, y, horizontal = false) {
    const g = svgEl('g', { transform: `translate(${x}, ${y}) ${horizontal ? 'rotate(90)' : ''}` });
    g.appendChild(svgEl('line', { x1: 0, y1: -13, x2: 0, y2: 13, stroke: '#cbd5e1', 'stroke-width': 1.7 }));
    g.appendChild(svgEl('rect', { x: -3.2, y: -6.5, width: 8.5, height: 15, rx: 3, fill: 'rgba(0,0,0,0.55)' }));
    g.appendChild(svgEl('rect', { x: -4.2, y: -7.5, width: 8.4, height: 15, rx: 3, fill: 'url(#resistorBody)', stroke: '#5c4327', 'stroke-width': 0.7 }));
    g.appendChild(svgEl('rect', { x: -4.1, y: -5.2, width: 8.2, height: 2, fill: '#dc2626' }));
    g.appendChild(svgEl('rect', { x: -4.1, y: -1.8, width: 8.2, height: 2, fill: '#dc2626' }));
    g.appendChild(svgEl('rect', { x: -4.1, y: 1.6, width: 8.2, height: 2, fill: '#78350f' }));
    g.appendChild(svgEl('rect', { x: -4.1, y: 4.8, width: 8.2, height: 1.4, fill: '#eab308' }));
    g.appendChild(svgEl('rect', { x: -2.2, y: -6.5, width: 1.4, height: 13, rx: 0.7, fill: '#ffffff', opacity: 0.32 }));
    parent.appendChild(g);
  }

  function draw3DLed(parent, x, y, isOn, radius = 9.5) {
    const g = svgEl('g', { transform: `translate(${x}, ${y})` });
    if (isOn) {
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: radius * 2.1, fill: '#ff2020', opacity: 0.28, filter: 'url(#ledGlow)' }));
    }
    g.appendChild(svgEl('circle', { cx: 1.2, cy: 2.2, r: radius + 1.8, fill: 'rgba(0,0,0,0.65)' }));
    g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: radius + 1.5, fill: '#1e222b', stroke: '#475569', 'stroke-width': 1 }));

    const domeAttrs = {
      cx: 0, cy: 0, r: radius,
      fill: isOn ? 'url(#ledOnGrad)' : 'url(#ledOffGrad)',
      stroke: isOn ? '#fca5a5' : '#4a1818', 'stroke-width': 1
    };
    if (isOn) domeAttrs.filter = 'url(#ledGlow)';
    g.appendChild(svgEl('circle', domeAttrs));
    g.appendChild(svgEl('ellipse', {
      cx: -radius * 0.32, cy: -radius * 0.32, rx: radius * 0.28, ry: radius * 0.18,
      transform: 'rotate(-30)', fill: '#ffffff', opacity: isOn ? 0.9 : 0.38
    }));
    parent.appendChild(g);
  }

  function renderStaticChassis() {
    const g = document.getElementById('layer-chassis');
    if (!g) return;
    g.innerHTML = '';

    // 3D Extruded Bottom Metal Case Wall
    g.appendChild(svgEl('rect', { x: 8, y: 26, width: 1264, height: 754, rx: 16, fill: 'url(#chassisSideGrad)', stroke: '#0f172a', 'stroke-width': 2 }));
    g.appendChild(svgEl('path', { d: 'M 14 758 Q 640 766 1266 758', stroke: '#3b82f6', 'stroke-width': 1.2, fill: 'none', opacity: 0.45 }));

    // Top Cobalt-Blue Metal Bezel
    g.appendChild(svgEl('rect', { x: 8, y: 8, width: 1264, height: 746, rx: 14, fill: 'url(#chassisTopGrad)', stroke: '#60a5fa', 'stroke-width': 1.5 }));
    g.appendChild(svgEl('rect', { x: 10, y: 10, width: 1260, height: 742, rx: 13, fill: 'none', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 1 }));

    // Matte Black Anodized Faceplate
    g.appendChild(svgEl('rect', { x: 24, y: 22, width: 1232, height: 718, rx: 8, fill: 'url(#panelGrad)', stroke: '#0b0d12', 'stroke-width': 2.2 }));
    g.appendChild(svgEl('rect', { x: 26, y: 24, width: 1228, height: 714, rx: 7, fill: 'none', stroke: 'rgba(255,255,255,0.06)', 'stroke-width': 1 }));

    // Recessed Slotted Mounting Screws
    [[38, 36], [1242, 36], [38, 726], [1242, 726], [640, 32], [640, 730], [36, 380], [1244, 380]].forEach(([sx, sy]) => {
      g.appendChild(svgEl('circle', { cx: sx + 0.8, cy: sy + 1.2, r: 6.2, fill: 'rgba(0,0,0,0.7)' }));
      g.appendChild(svgEl('circle', { cx: sx, cy: sy, r: 5.8, fill: 'url(#hexNutGrad)', stroke: '#334155', 'stroke-width': 1 }));
      g.appendChild(svgEl('line', { x1: sx - 3.6, y1: sy - 2.4, x2: sx + 3.6, y2: sy + 2.4, stroke: '#1e293b', 'stroke-width': 1.6 }));
    });

    // Top Left: 8-BIT LED OUTPUT
    g.appendChild(svgEl('rect', { x: 44, y: 40, width: 520, height: 108, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('rect', { x: 224, y: 31, width: 160, height: 18, fill: '#191c22' }));
    g.appendChild(svgEl('text', { x: 304, y: 44, 'text-anchor': 'middle', fill: '#f8fafc', 'font-size': 12, 'font-weight': 700, 'letter-spacing': '1.2' }, '8-BIT LED OUTPUT'));

    // Top Right: 5 VOLT & GND
    g.appendChild(svgEl('rect', { x: 584, y: 40, width: 292, height: 108, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('rect', { x: 684, y: 31, width: 92, height: 18, fill: '#191c22' }));
    g.appendChild(svgEl('text', { x: 730, y: 44, 'text-anchor': 'middle', fill: '#f87171', 'font-size': 12, 'font-weight': 800, 'letter-spacing': '1.3' }, '5 VOLT'));

    g.appendChild(svgEl('rect', { x: 888, y: 40, width: 348, height: 108, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('rect', { x: 1028, y: 31, width: 68, height: 18, fill: '#191c22' }));
    g.appendChild(svgEl('text', { x: 1062, y: 44, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 12, 'font-weight': 800, 'letter-spacing': '1.3' }, 'GND'));

    // Center Grid: 6 IC Socket Bays
    g.appendChild(svgEl('rect', { x: 44, y: 162, width: 1192, height: 394, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.72 }));
    g.appendChild(svgEl('line', { x1: 442, y1: 162, x2: 442, y2: 556, stroke: '#e2e8f0', 'stroke-width': 1.4, opacity: 0.6 }));
    g.appendChild(svgEl('line', { x1: 838, y1: 162, x2: 838, y2: 556, stroke: '#e2e8f0', 'stroke-width': 1.4, opacity: 0.6 }));
    g.appendChild(svgEl('line', { x1: 44, y1: 358, x2: 1236, y2: 358, stroke: '#e2e8f0', 'stroke-width': 1.4, opacity: 0.6 }));

    // Bottom Strip
    g.appendChild(svgEl('rect', { x: 44, y: 570, width: 96, height: 154, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('text', { x: 92, y: 588, 'text-anchor': 'middle', fill: '#f8fafc', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '1' }, 'POWER'));

    g.appendChild(svgEl('rect', { x: 148, y: 570, width: 138, height: 154, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('text', { x: 217, y: 588, 'text-anchor': 'middle', fill: '#f8fafc', 'font-size': 10.5, 'font-weight': 700, 'letter-spacing': '0.8' }, 'PULSE SWITCHES'));

    g.appendChild(svgEl('rect', { x: 294, y: 570, width: 136, height: 154, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('text', { x: 362, y: 588, 'text-anchor': 'middle', fill: '#f8fafc', 'font-size': 10.5, 'font-weight': 700, 'letter-spacing': '0.8' }, 'FIXED VOLTAGE'));

    g.appendChild(svgEl('rect', { x: 438, y: 570, width: 518, height: 154, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
    g.appendChild(svgEl('rect', { x: 522, y: 577, width: 350, height: 22, rx: 11, fill: '#0b0d12', stroke: '#f1f5f9', 'stroke-width': 1.6 }));
    g.appendChild(svgEl('text', { x: 697, y: 592, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11, 'font-weight': 800, 'letter-spacing': '1.2' }, 'ISET MODEL 800A LOGIC GATE TRAINER KIT'));
    g.appendChild(svgEl('text', { x: 697, y: 718, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': 10.5, 'font-weight': 700, 'letter-spacing': '1.2' }, '8-BIT DATA SWITCH'));

    // 7th IC Socket Box
    g.appendChild(svgEl('rect', { x: 964, y: 570, width: 272, height: 154, rx: 4, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5, opacity: 0.8 }));
  }

  function renderControls(state, simResult, handlers) {
    const g = document.getElementById('layer-controls');
    if (!g) return;
    g.innerHTML = '';

    // 1. 8-Bit LEDs + Axial Resistors
    for (let i = 0; i < 8; i++) {
      const x = 86 + i * 62;
      const isOn = simResult.ledStates[i] === 1 && state.powerOn;
      g.appendChild(svgEl('text', { x: x - 16, y: 71, 'text-anchor': 'end', fill: '#94a3b8', 'font-size': 9.5, 'font-family': 'JetBrains Mono', 'font-weight': 700 }, `L${i}`));
      g.appendChild(svgEl('line', { x1: x, y1: 77, x2: x, y2: 138, stroke: '#334155', 'stroke-width': 1.4 }));
      draw3DLed(g, x, 98, isOn, 8.8);
      draw3DResistor(g, x, 127, false);
    }

    // 2. POWER Section
    const pwrG = svgEl('g', { class: 'switch-btn' });
    pwrG.addEventListener('click', handlers.onTogglePower);
    draw3DLed(pwrG, 74, 616, state.powerOn, 7);
    draw3DResistor(pwrG, 108, 616, true);
    draw3DToggleSwitch(pwrG, 92, 668, state.powerOn, 1.05);
    pwrG.appendChild(svgEl('text', {
      x: 92, y: 712, 'text-anchor': 'middle',
      fill: state.powerOn ? '#4ade80' : '#f87171',
      'font-size': 11, 'font-weight': 800, 'font-family': 'JetBrains Mono'
    }, state.powerOn ? 'ON' : 'OFF'));
    g.appendChild(pwrG);

    // 3. PULSE SWITCHES
    const pulses = [
      { id: 'pos', x: 186, label: '+PULSE', active: state.pulsePos === 1 },
      { id: 'neg', x: 248, label: '-PULSE', active: state.pulseNeg === 0 }
    ];
    pulses.forEach(p => {
      const pg = svgEl('g', { class: 'pulse-btn' });
      pg.addEventListener('click', () => handlers.onTriggerPulse(p.id));
      draw3DToggleSwitch(pg, p.x, 666, p.active, 0.92);
      if (p.id === 'pos') {
        pg.appendChild(svgEl('path', { d: `M ${p.x - 10} 702 L ${p.x - 5} 702 L ${p.x - 5} 693 L ${p.x + 5} 693 L ${p.x + 5} 702 L ${p.x + 10} 702`, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.6 }));
      } else {
        pg.appendChild(svgEl('path', { d: `M ${p.x - 10} 693 L ${p.x - 5} 693 L ${p.x - 5} 702 L ${p.x + 5} 702 L ${p.x + 5} 693 L ${p.x + 10} 693`, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.6 }));
      }
      pg.appendChild(svgEl('text', {
        x: p.x, y: 716, 'text-anchor': 'middle',
        fill: p.active ? '#60a5fa' : '#94a3b8',
        'font-size': 8.5, 'font-family': 'JetBrains Mono', 'font-weight': 700
      }, p.label));
      g.appendChild(pg);
    });

    // 4. FIXED VOLTAGE SWITCHES
    [0, 1].forEach(idx => {
      const x = idx === 0 ? 332 : 392;
      const isOn = state.fixedVolt[idx] === 1;
      const fg = svgEl('g', { class: 'switch-btn' });
      fg.addEventListener('click', () => handlers.onToggleFixedVolt(idx));
      draw3DToggleSwitch(fg, x, 666, isOn, 0.92);
      fg.appendChild(svgEl('text', {
        x, y: 712, 'text-anchor': 'middle',
        fill: isOn ? '#f87171' : '#64748b',
        'font-size': 10, 'font-weight': 700, 'font-family': 'JetBrains Mono'
      }, isOn ? '+5V' : '0V'));
      g.appendChild(fg);
    });

    // 5. 8-BIT DATA SWITCHES
    for (let i = 0; i < 8; i++) {
      const x = 474 + i * 62;
      const isOn = state.switches[i] === 1;
      const sg = svgEl('g', { class: 'switch-btn' });
      sg.addEventListener('click', () => handlers.onToggleDataSwitch(i));
      sg.appendChild(svgEl('rect', {
        x: x - 18, y: 640, width: 36, height: 50, rx: 6,
        fill: 'rgba(0,0,0,0.28)',
        stroke: isOn ? 'rgba(34,197,94,0.45)' : 'rgba(148,163,184,0.18)',
        'stroke-width': 1.2
      }));
      draw3DToggleSwitch(sg, x, 665, isOn, 0.9);
      sg.appendChild(svgEl('text', {
        x, y: 704, 'text-anchor': 'middle',
        fill: isOn ? '#4ade80' : '#94a3b8',
        'font-size': 10.5, 'font-weight': 800, 'font-family': 'JetBrains Mono'
      }, `${i}:${isOn ? '1' : '0'}`));
      g.appendChild(sg);
    }
  }

  function renderICs(state, simResult, handlers) {
    const { SOCKET_DEFS, IC_LIBRARY } = DLD;
    const g = document.getElementById('layer-ics');
    if (!g) return;
    g.innerHTML = '';

    SOCKET_DEFS.forEach(s => {
      const icId = state.sockets[s.id];
      const ic = icId ? IC_LIBRARY[icId] : null;
      const pinCount = ic ? ic.pinsCount : s.defaultPins;
      const half = pinCount / 2;
      const span = s.compact ? 210 : (pinCount === 16 ? 308 : 282);
      const startX = s.cx - span / 2;
      const step = span / (half - 1);
      const topY = s.cy - (s.compact ? 48 : 58);
      const botY = s.cy + (s.compact ? 48 : 58);

      g.appendChild(svgEl('text', {
        x: s.cx - s.w / 2 + (s.compact ? 8 : 12), y: s.cy + 3,
        fill: '#64748b', 'font-size': s.compact ? 9 : 10, 'font-weight': 700, 'font-family': 'JetBrains Mono'
      }, s.id));

      const chipW = s.compact ? 172 : (pinCount === 16 ? 218 : 196);
      const chipH = s.compact ? 44 : 52;
      const chipX = s.cx - chipW / 2;
      const chipY = s.cy - chipH / 2;

      for (let i = 0; i < half; i++) {
        const jx = startX + i * step;
        const pBot = i + 1;
        const pTop = pinCount - i;
        const legX = chipX + 16 + i * ((chipW - 32) / (half - 1));

        g.appendChild(svgEl('path', {
          d: `M ${jx} ${botY - 10} L ${legX} ${chipY + chipH + 6}`,
          stroke: '#334155', 'stroke-width': 1.3, fill: 'none'
        }));
        g.appendChild(svgEl('path', {
          d: `M ${jx} ${topY + 10} L ${legX} ${chipY - 6}`,
          stroke: '#334155', 'stroke-width': 1.3, fill: 'none'
        }));

        g.appendChild(svgEl('text', {
          x: jx, y: botY + (s.compact ? 21 : 23), 'text-anchor': 'middle',
          fill: '#cbd5e1', 'font-size': 9.5, 'font-family': 'JetBrains Mono', 'font-weight': 700
        }, String(pBot)));
        g.appendChild(svgEl('text', {
          x: jx, y: topY - (s.compact ? 14 : 15), 'text-anchor': 'middle',
          fill: '#cbd5e1', 'font-size': 9.5, 'font-family': 'JetBrains Mono', 'font-weight': 700
        }, String(pTop)));
      }

      const sockBase = svgEl('g', { filter: 'url(#chipShadow)' });
      sockBase.appendChild(svgEl('rect', {
        x: chipX - 6, y: chipY - 6, width: chipW + 12, height: chipH + 12, rx: 3,
        fill: '#14171d', stroke: '#334155', 'stroke-width': 1.4
      }));
      sockBase.appendChild(svgEl('rect', {
        x: chipX + 4, y: s.cy - 9, width: chipW - 8, height: 18, rx: 2,
        fill: '#0b0d12', stroke: '#1e293b', 'stroke-width': 1
      }));
      for (let i = 0; i < half; i++) {
        const legX = chipX + 16 + i * ((chipW - 32) / (half - 1));
        sockBase.appendChild(svgEl('rect', { x: legX - 3, y: chipY - 4, width: 6, height: 6, fill: '#475569', rx: 1 }));
        sockBase.appendChild(svgEl('rect', { x: legX - 3, y: chipY + chipH - 2, width: 6, height: 6, fill: '#475569', rx: 1 }));
      }
      g.appendChild(sockBase);

      if (!ic) {
        const emptyG = svgEl('g', { class: 'empty-socket-btn' });
        emptyG.addEventListener('click', () => handlers.onEmptySocketClick(s.id));
        emptyG.appendChild(svgEl('rect', {
          class: 'socket-frame',
          x: chipX, y: chipY, width: chipW, height: chipH, rx: 3,
          fill: 'rgba(15,23,42,0.45)', stroke: '#475569', 'stroke-width': 1.2, 'stroke-dasharray': '4 3'
        }));
        emptyG.appendChild(svgEl('text', {
          x: s.cx, y: s.cy + 4, 'text-anchor': 'middle',
          fill: '#94a3b8', 'font-size': 10.5, 'font-weight': 600
        }, '+ Insert IC'));
        g.appendChild(emptyG);
      } else {
        const pwr = simResult.icPowered[s.id] || { powered: false, hasVcc: false, hasGnd: false, reversed: false };
        const isSelected = state.selectedSocketId === s.id;
        const icG = svgEl('g', { class: `ic-body-group ${isSelected ? 'ic-selected' : ''}`, filter: 'url(#chipShadow)' });
        icG.addEventListener('click', () => handlers.onICClick(s.id));

        for (let i = 0; i < half; i++) {
          const legX = chipX + 16 + i * ((chipW - 32) / (half - 1));
          icG.appendChild(svgEl('rect', { x: legX - 2.6, y: chipY - 8, width: 5.2, height: 9, fill: 'url(#icLegGrad)', stroke: '#475569', 'stroke-width': 0.5, rx: 0.8 }));
          icG.appendChild(svgEl('rect', { x: legX - 2.6, y: chipY + chipH - 1, width: 5.2, height: 10, fill: 'url(#icLegGrad)', stroke: '#475569', 'stroke-width': 0.5, rx: 0.8 }));
        }

        icG.appendChild(svgEl('rect', {
          x: chipX, y: chipY + 4, width: chipW, height: chipH, rx: 4,
          fill: '#0a0c10', stroke: '#050608', 'stroke-width': 1
        }));
        icG.appendChild(svgEl('rect', {
          class: 'ic-casing',
          x: chipX, y: chipY - 2, width: chipW, height: chipH, rx: 4,
          fill: 'url(#icTopGrad)', stroke: isSelected ? '#38bdf8' : '#4b5563', 'stroke-width': 1.4
        }));
        icG.appendChild(svgEl('line', { x1: chipX + 6, y1: chipY, x2: chipX + chipW - 6, y2: chipY, stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 1 }));

        icG.appendChild(svgEl('path', {
          d: `M ${chipX} ${s.cy - 10} A 8.5 8.5 0 0 1 ${chipX} ${s.cy + 6} Z`,
          fill: '#0b0d12', stroke: '#475569', 'stroke-width': 1
        }));
        icG.appendChild(svgEl('circle', { cx: chipX + 15, cy: chipY + chipH - 12, r: 3.2, fill: '#111318', stroke: '#475569', 'stroke-width': 0.8 }));

        icG.appendChild(svgEl('text', {
          x: s.cx + 4, y: s.cy - 4, 'text-anchor': 'middle',
          fill: '#e2e8f0', 'font-size': s.compact ? 11.5 : 13.5, 'font-weight': 800, 'font-family': 'JetBrains Mono', 'letter-spacing': '0.8'
        }, ic.fullName));
        icG.appendChild(svgEl('text', {
          x: s.cx + 4, y: s.cy + 11, 'text-anchor': 'middle',
          fill: '#94a3b8', 'font-size': s.compact ? 8 : 9, 'font-weight': 600, 'font-family': 'Inter', 'letter-spacing': '0.5'
        }, ic.short));

        const statusColor = !state.powerOn ? '#475569' : (pwr.reversed ? '#ef4444' : (pwr.powered ? '#22c55e' : '#f59e0b'));
        icG.appendChild(svgEl('circle', {
          cx: chipX + chipW - 10, cy: chipY + 8, r: 3.8,
          fill: statusColor, stroke: '#0f172a', 'stroke-width': 1
        }));

        g.appendChild(icG);
      }
    });
  }

  function renderJacks(state, jacksRegistry, simResult, activeWireStart, handlers) {
    const { IC_LIBRARY } = DLD;
    const g = document.getElementById('layer-jacks');
    if (!g) return;
    g.innerHTML = '';

    Object.values(jacksRegistry).forEach(j => {
      const val = simResult.jackValues[j.id];
      const conflict = !!simResult.jackConflicts[j.id];
      const unknown = !!(simResult.jackUnknown && simResult.jackUnknown[j.id]);
      const isStart = activeWireStart === j.id;

      const jg = svgEl('g', {
        class: `jack-group ${isStart ? 'jack-active' : ''} ${activeWireStart && !isStart ? 'jack-compat' : ''}`,
        'data-jack-id': j.id
      });

      // Touch-friendly enlarged hit target
      jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 19, fill: 'transparent' }));
      jg.appendChild(svgEl('circle', { cx: j.x + 1.2, cy: j.y + 2.2, r: 10.6, fill: 'rgba(0,0,0,0.68)' }));

      let outerFill = 'url(#socketChrome)';
      let ringStroke = '#64748b';
      let rOuter = 9.8;
      if (j.type === 'VCC') { outerFill = 'url(#socketRed)'; ringStroke = '#fca5a5'; rOuter = 11.2; }
      else if (j.type === 'GND') { outerFill = 'url(#socketBlack)'; ringStroke = '#94a3b8'; rOuter = 11.2; }
      else if (j.type === 'IC_PIN' && state.sockets[j.socketId]) {
        const ic = IC_LIBRARY[state.sockets[j.socketId]];
        const role = ic.pins[j.pinNum] ? ic.pins[j.pinNum].role : 'NC';
        if (role === 'VCC') ringStroke = '#f87171';
        else if (role === 'GND') ringStroke = '#94a3b8';
        else if (role === 'OUT') ringStroke = '#38bdf8';
        else if (role === 'CLK') ringStroke = '#fbbf24';
      }

      jg.appendChild(svgEl('circle', {
        class: 'jack-ring',
        cx: j.x, cy: j.y, r: rOuter,
        fill: outerFill, stroke: conflict ? '#ef4444' : (unknown ? '#a855f7' : ringStroke), 'stroke-width': conflict ? 2.6 : 1.5
      }));

      jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 6.2, fill: '#0b0d12', stroke: '#cbd5e1', 'stroke-width': 1 }));
      jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 4.5, fill: '#040507' }));

      if (state.powerOn) {
        if (conflict) {
          jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 3.6, fill: '#ef4444', class: 'short-blink' }));
        } else if (unknown || val === 'X') {
          jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 3.2, fill: '#c084fc', class: 'short-blink' }));
        } else if (val === 1) {
          jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 2.8, fill: '#22c55e' }));
        } else if (val === 0) {
          jg.appendChild(svgEl('circle', { cx: j.x, cy: j.y, r: 2.2, fill: '#64748b' }));
        }
      }

      jg.addEventListener('pointerenter', (e) => handlers.onJackEnter(j, e));
      jg.addEventListener('pointermove', (e) => handlers.onJackMove(e));
      jg.addEventListener('pointerleave', handlers.onJackLeave);
      jg.addEventListener('pointerdown', (e) => handlers.onJackPointerDown(j.id, e));

      g.appendChild(jg);
    });
  }

  function renderWires(state, jacksRegistry, simResult, handlers) {
    const g = document.getElementById('layer-wires');
    if (!g) return;
    g.innerHTML = '';

    state.wires.forEach((w, idx) => {
      const j1 = jacksRegistry[w.from];
      const j2 = jacksRegistry[w.to];
      if (!j1 || !j2) return;

      const sagOffset = ((idx % 3) - 1) * 5;
      const d = wirePath(j1.x, j1.y, j2.x, j2.y, sagOffset);
      const isSel = state.selectedWireId === w.id;
      const isConflict = simResult.jackConflicts[w.from] || simResult.jackConflicts[w.to];
      const isHigh = state.powerOn && !isConflict && (simResult.jackValues[w.from] === 1 || simResult.jackValues[w.to] === 1);

      const wg = svgEl('g', { class: `wire-group ${isSel ? 'wire-selected' : ''}` });

      const hit = svgEl('path', {
        class: 'wire-hit', d, fill: 'none', stroke: 'transparent', 'stroke-width': 18, 'stroke-linecap': 'round'
      });

      wg.appendChild(svgEl('path', {
        d, fill: 'none', stroke: 'rgba(0,0,0,0.6)', 'stroke-width': 6.8, 'stroke-linecap': 'round', transform: 'translate(2, 7)'
      }));

      if (state.signalGlow && isHigh) {
        wg.appendChild(svgEl('path', {
          d, fill: 'none', stroke: w.color, 'stroke-width': 8.5, 'stroke-linecap': 'round', opacity: 0.32, filter: 'url(#wireHighGlow)'
        }));
      }

      wg.appendChild(svgEl('path', {
        d, fill: 'none', stroke: '#090d14', 'stroke-width': isSel ? 7.2 : 5.8, 'stroke-linecap': 'round'
      }));

      wg.appendChild(svgEl('path', {
        class: `wire-main ${isConflict ? 'short-blink' : ''}`,
        d, fill: 'none',
        stroke: isConflict ? '#ef4444' : w.color,
        'stroke-width': isSel ? 5.2 : 4.1,
        'stroke-linecap': 'round'
      }));

      wg.appendChild(svgEl('path', {
        d, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.42, transform: 'translate(0, -1.1)'
      }));

      [j1, j2].forEach(pt => {
        wg.appendChild(svgEl('circle', { cx: pt.x + 1, cy: pt.y + 2.5, r: 6.4, fill: 'rgba(0,0,0,0.65)' }));
        wg.appendChild(svgEl('circle', { cx: pt.x, cy: pt.y, r: 6.2, fill: w.color, stroke: '#0f172a', 'stroke-width': 1.5 }));
        wg.appendChild(svgEl('circle', { cx: pt.x, cy: pt.y, r: 3.1, fill: '#1e293b', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 0.8 }));
        wg.appendChild(svgEl('circle', { cx: pt.x - 1.5, cy: pt.y - 1.5, r: 1.5, fill: '#ffffff', opacity: 0.78 }));
      });

      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        handlers.onWireClick(w.id);
      });
      hit.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handlers.onWireContextDelete(w.id);
      });

      wg.appendChild(hit);
      g.appendChild(wg);
    });
  }

  function renderPreviewWire(activeWireStart, jacksRegistry, pointerPosSvg, color) {
    const g = document.getElementById('layer-preview');
    if (!g) return;
    g.innerHTML = '';
    if (!activeWireStart || !jacksRegistry[activeWireStart]) return;
    const j1 = jacksRegistry[activeWireStart];
    const d = wirePath(j1.x, j1.y, pointerPosSvg.x, pointerPosSvg.y);

    g.appendChild(svgEl('path', {
      d, fill: 'none', stroke: 'rgba(0,0,0,0.45)', 'stroke-width': 5.5, 'stroke-linecap': 'round', transform: 'translate(2, 6)', 'pointer-events': 'none'
    }));
    g.appendChild(svgEl('path', {
      d, fill: 'none', stroke: color,
      'stroke-width': 4, 'stroke-dasharray': '8 5', 'stroke-linecap': 'round', opacity: 0.95, 'pointer-events': 'none'
    }));
  }

  DLD.BoardRenderer = {
    getSvgPoint,
    wirePath,
    renderStaticChassis,
    renderControls,
    renderICs,
    renderJacks,
    renderWires,
    renderPreviewWire
  };
})(window.DLDLab = window.DLDLab || {});
