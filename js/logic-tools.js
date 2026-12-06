/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Digital Logic Lab Tools: Boolean Evaluator, SOP/POS Generator,
 * 2/3/4-Variable K-Map Minimizer, Automated Circuit Verifier & PNG Export
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  // =========================================================================
  // 1. BOOLEAN EXPRESSION PARSER & TRUTH TABLE GENERATOR
  // Supports: A..F (up to 4 vars), ! ~ ' (NOT), & * . (AND), | + (OR), ^ (XOR), parentheses, implicit AND (AB)
  // =========================================================================
  function tokenizeBoolean(expr) {
    const clean = String(expr || '').trim();
    if (!clean) throw new Error('Enter a Boolean expression, e.g., A*B + !C or A\'B + AB\'');
    const tokens = [];
    let i = 0;
    while (i < clean.length) {
      const ch = clean[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[A-Za-z]/.test(ch)) {
        // Check keywords AND, OR, NOT, XOR, NAND, NOR
        const rest = clean.slice(i);
        const kw = rest.match(/^(AND|OR|NOT|XOR|NAND|NOR)\b/i);
        if (kw) {
          const word = kw[1].toUpperCase();
          if (word === 'NOT') tokens.push({ type: 'NOT' });
          else if (word === 'AND') tokens.push({ type: 'AND' });
          else if (word === 'OR') tokens.push({ type: 'OR' });
          else if (word === 'XOR') tokens.push({ type: 'XOR' });
          else if (word === 'NAND') tokens.push({ type: 'NAND' });
          else if (word === 'NOR') tokens.push({ type: 'NOR' });
          i += kw[1].length;
          continue;
        }
        tokens.push({ type: 'VAR', value: ch.toUpperCase() });
        i++;
      } else if (ch === '0' || ch === '1') {
        tokens.push({ type: 'CONST', value: parseInt(ch, 10) });
        i++;
      } else if (ch === '!' || ch === '~') {
        tokens.push({ type: 'NOT' });
        i++;
      } else if (ch === '\'') {
        tokens.push({ type: 'POST_NOT' });
        i++;
      } else if (ch === '&' || ch === '*' || ch === '.') {
        tokens.push({ type: 'AND' });
        i++;
      } else if (ch === '|' || ch === '+') {
        tokens.push({ type: 'OR' });
        i++;
      } else if (ch === '^') {
        tokens.push({ type: 'XOR' });
        i++;
      } else if (ch === '(') {
        tokens.push({ type: 'LP' });
        i++;
      } else if (ch === ')') {
        tokens.push({ type: 'RP' });
        i++;
      } else {
        throw new Error(`Unexpected symbol "${ch}" in expression`);
      }
    }

    // Insert implicit AND between (VAR|CONST|RP|POST_NOT) and (VAR|CONST|LP|NOT)
    const out = [];
    for (let k = 0; k < tokens.length; k++) {
      out.push(tokens[k]);
      if (k + 1 < tokens.length) {
        const a = tokens[k].type;
        const b = tokens[k + 1].type;
        const leftVal = (a === 'VAR' || a === 'CONST' || a === 'RP' || a === 'POST_NOT');
        const rightVal = (b === 'VAR' || b === 'CONST' || b === 'LP' || b === 'NOT');
        if (leftVal && rightVal) out.push({ type: 'AND' });
      }
    }
    return out;
  }

  function parseBooleanAST(tokens) {
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseOr() {
      let left = parseXor();
      while (peek() && (peek().type === 'OR' || peek().type === 'NOR')) {
        const op = consume().type;
        const right = parseXor();
        left = { type: op, left, right };
      }
      return left;
    }

    function parseXor() {
      let left = parseAnd();
      while (peek() && peek().type === 'XOR') {
        consume();
        const right = parseAnd();
        left = { type: 'XOR', left, right };
      }
      return left;
    }

    function parseAnd() {
      let left = parseUnary();
      while (peek() && (peek().type === 'AND' || peek().type === 'NAND')) {
        const op = consume().type;
        const right = parseUnary();
        left = { type: op, left, right };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'NOT') {
        consume();
        return { type: 'NOT', child: parseUnary() };
      }
      let node = parsePrimary();
      while (peek() && peek().type === 'POST_NOT') {
        consume();
        node = { type: 'NOT', child: node };
      }
      return node;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('Unexpected end of expression');
      if (t.type === 'VAR' || t.type === 'CONST') {
        consume();
        return t;
      }
      if (t.type === 'LP') {
        consume();
        const inner = parseOr();
        if (!peek() || peek().type !== 'RP') throw new Error('Missing closing parenthesis ")"');
        consume();
        return inner;
      }
      throw new Error(`Unexpected token "${t.type}"`);
    }

    const ast = parseOr();
    if (pos < tokens.length) throw new Error('Extra unexpected tokens at end of expression');
    return ast;
  }

  function evalAST(node, env) {
    switch (node.type) {
      case 'CONST': return node.value ? 1 : 0;
      case 'VAR': return env[node.value] ? 1 : 0;
      case 'NOT': return evalAST(node.child, env) ? 0 : 1;
      case 'AND': return (evalAST(node.left, env) & evalAST(node.right, env)) ? 1 : 0;
      case 'NAND': return (evalAST(node.left, env) & evalAST(node.right, env)) ? 0 : 1;
      case 'OR': return (evalAST(node.left, env) | evalAST(node.right, env)) ? 1 : 0;
      case 'NOR': return (evalAST(node.left, env) | evalAST(node.right, env)) ? 0 : 1;
      case 'XOR': return (evalAST(node.left, env) ^ evalAST(node.right, env)) ? 1 : 0;
      default: return 0;
    }
  }

  function analyzeBooleanExpression(expr) {
    const tokens = tokenizeBoolean(expr);
    const varsSet = new Set();
    tokens.forEach(t => { if (t.type === 'VAR') varsSet.add(t.value); });
    const vars = Array.from(varsSet).sort();
    if (vars.length > 5) throw new Error('Maximum 5 variables supported (e.g. A, B, C, D, E)');
    const ast = parseBooleanAST(tokens);

    const n = vars.length;
    const total = 1 << n;
    const rows = [];
    const minterms = [];
    const maxterms = [];

    for (let m = 0; m < total; m++) {
      const env = {};
      const bits = [];
      for (let b = 0; b < n; b++) {
        const bit = (m >> (n - 1 - b)) & 1;
        env[vars[b]] = bit;
        bits.push(bit);
      }
      const out = evalAST(ast, env);
      rows.push({ index: m, bits, out });
      if (out === 1) minterms.push(m);
      else maxterms.push(m);
    }

    const sopTerms = minterms.map(m => {
      if (n === 0) return '1';
      return vars.map((v, idx) => ((m >> (n - 1 - idx)) & 1) ? v : `${v}'`).join('');
    });
    const posTerms = maxterms.map(m => {
      if (n === 0) return '0';
      return '(' + vars.map((v, idx) => ((m >> (n - 1 - idx)) & 1) ? `${v}'` : v).join(' + ') + ')';
    });

    const canonicalSOP = sopTerms.length ? sopTerms.join(' + ') : '0';
    const canonicalPOS = posTerms.length ? posTerms.join(' . ') : '1';
    const simplified = (n >= 2 && n <= 4) ? solveKMap(n, rows.map(r => r.out), vars).expression : canonicalSOP;

    return {
      vars,
      rows,
      minterms,
      maxterms,
      canonicalSOP,
      canonicalPOS,
      simplified
    };
  }

  // =========================================================================
  // 2. QUINE-McCLUSKEY / K-MAP EXACT SOP MINIMIZER (2, 3, OR 4 VARIABLES)
  // cells: array of length 2^n with values 0, 1, or 'X' (don't care)
  // =========================================================================
  function solveKMap(numVars, cells, varNames) {
    const vars = varNames || ['A', 'B', 'C', 'D'].slice(0, numVars);
    const total = 1 << numVars;
    const ones = [];
    const dontCares = [];

    for (let i = 0; i < total; i++) {
      if (cells[i] === 1 || cells[i] === '1') ones.push(i);
      else if (cells[i] === 'X' || cells[i] === 'x') dontCares.push(i);
    }

    if (ones.length === 0) return { expression: '0', implicants: [], minterms: [] };
    if (ones.length + dontCares.length === total) return { expression: '1', implicants: [{ bits: '-'.repeat(numVars), covers: ones }], minterms: ones };

    const toBin = (num) => num.toString(2).padStart(numVars, '0');
    const allMinterms = [...ones, ...dontCares];

    let current = allMinterms.map(m => ({ bits: toBin(m), covers: new Set([m]), combined: false }));
    const primeMap = new Map();

    while (current.length > 0) {
      const nextMap = new Map();
      for (let i = 0; i < current.length; i++) {
        for (let j = i + 1; j < current.length; j++) {
          const a = current[i].bits;
          const b = current[j].bits;
          let diffs = 0, diffPos = -1;
          for (let k = 0; k < numVars; k++) {
            if (a[k] !== b[k]) { diffs++; diffPos = k; }
          }
          if (diffs === 1) {
            current[i].combined = true;
            current[j].combined = true;
            const merged = a.slice(0, diffPos) + '-' + a.slice(diffPos + 1);
            if (!nextMap.has(merged)) {
              const cov = new Set([...current[i].covers, ...current[j].covers]);
              nextMap.set(merged, { bits: merged, covers: cov, combined: false });
            }
          }
        }
      }
      current.forEach(item => {
        if (!item.combined && !primeMap.has(item.bits)) {
          primeMap.set(item.bits, { bits: item.bits, covers: Array.from(item.covers).filter(m => ones.includes(m)) });
        }
      });
      current = Array.from(nextMap.values());
    }

    const primes = Array.from(primeMap.values()).filter(p => p.covers.length > 0);

    // Essential Prime Implicants + greedy cover for remaining ones
    const selected = [];
    const uncovered = new Set(ones);

    // Essential pass
    ones.forEach(m => {
      const covering = primes.filter(p => p.covers.includes(m));
      if (covering.length === 1 && !selected.includes(covering[0])) {
        selected.push(covering[0]);
        covering[0].covers.forEach(c => uncovered.delete(c));
      }
    });

    // Greedy pass (prefer implicant covering most uncovered ones, then fewest literals)
    while (uncovered.size > 0) {
      let best = null;
      let bestScore = -1;
      primes.forEach(p => {
        if (selected.includes(p)) return;
        const count = p.covers.filter(c => uncovered.has(c)).length;
        if (count === 0) return;
        const literals = p.bits.split('').filter(ch => ch !== '-').length;
        const score = count * 100 - literals;
        if (score > bestScore) { bestScore = score; best = p; }
      });
      if (!best) break;
      selected.push(best);
      best.covers.forEach(c => uncovered.delete(c));
    }

    const terms = selected.map(p => {
      const lits = [];
      for (let k = 0; k < numVars; k++) {
        if (p.bits[k] === '1') lits.push(vars[k]);
        else if (p.bits[k] === '0') lits.push(`${vars[k]}'`);
      }
      return lits.length ? lits.join('') : '1';
    });

    return {
      expression: terms.join(' + '),
      implicants: selected,
      minterms: ones
    };
  }

  // =========================================================================
  // 3. AUTOMATED EXPERIMENT VERIFIER (COMBINATIONAL & SEQUENTIAL)
  // =========================================================================
  function verifyExperimentCircuit(state, experiment) {
    if (!experiment || !experiment.verify) {
      return { supported: false, passed: true, summary: 'Free design mode - no fixed truth table.', rows: [] };
    }
    const v = experiment.verify;
    const { buildJackRegistry, runSimulation, sweepCombinationalTruthTable } = DLD;

    if (v.type === 'truth_table') {
      const actualRows = sweepCombinationalTruthTable(state, v.inputSwitches, v.outputLeds);
      let passCount = 0;
      const rows = actualRows.map(r => {
        const exp = v.expected(r.inputs);
        const match = !r.hasShort && exp.every((val, idx) => val === r.outputs[idx]);
        if (match) passCount++;
        return {
          inputs: r.inputs,
          expected: exp,
          actual: r.outputs,
          hasShort: r.hasShort,
          passed: match
        };
      });
      return {
        supported: true,
        type: 'truth_table',
        inputLabels: v.inputLabels,
        outputLabels: v.outputLabels,
        passed: passCount === rows.length,
        passCount,
        totalCount: rows.length,
        rows
      };
    }

    if (v.type === 'sequential') {
      const clone = {
        ...state,
        powerOn: true,
        switches: [...state.switches],
        fixedVolt: [...state.fixedVolt],
        pulsePos: 0,
        pulseNeg: 1,
        sockets: { ...state.sockets },
        icMemory: {},
        wires: state.wires.map(w => ({ ...w }))
      };
      const jacks = buildJackRegistry(clone);
      let drivers = {};
      // Initial settle tick
      let res = runSimulation(clone, jacks, drivers);
      drivers = res.nextDrivers;

      let passCount = 0;
      const rows = [];

      v.steps.forEach(step => {
        if (step.switches) {
          Object.keys(step.switches).forEach(k => {
            clone.switches[parseInt(k, 10)] = step.switches[k];
          });
        }
        // Settle inputs before pulse
        res = runSimulation(clone, jacks, drivers);
        drivers = res.nextDrivers;

        if (step.pulse === 'pos') {
          clone.pulsePos = 1;
          res = runSimulation(clone, jacks, drivers);
          drivers = res.nextDrivers;
          clone.pulsePos = 0;
          res = runSimulation(clone, jacks, drivers);
          drivers = res.nextDrivers;
        } else if (step.pulse === 'neg') {
          clone.pulseNeg = 0;
          res = runSimulation(clone, jacks, drivers);
          drivers = res.nextDrivers;
          clone.pulseNeg = 1;
          res = runSimulation(clone, jacks, drivers);
          drivers = res.nextDrivers;
        }

        const expectedEntries = Object.entries(step.expectLeds);
        const actualObj = {};
        let match = res.simResult.shortCircuits.length === 0;
        expectedEntries.forEach(([ledStr, expVal]) => {
          const ledIdx = parseInt(ledStr, 10);
          const actVal = res.simResult.ledStates[ledIdx];
          actualObj[ledIdx] = actVal;
          if (actVal !== expVal) match = false;
        });
        if (match) passCount++;
        rows.push({
          label: step.label,
          expected: step.expectLeds,
          actual: actualObj,
          hasShort: res.simResult.shortCircuits.length > 0,
          passed: match
        });
      });

      return {
        supported: true,
        type: 'sequential',
        passed: passCount === rows.length,
        passCount,
        totalCount: rows.length,
        rows
      };
    }

    return { supported: false, passed: true, summary: 'Unsupported verification type', rows: [] };
  }

  // =========================================================================
  // 4. SVG BOARD SCREENSHOT EXPORT (PNG)
  // =========================================================================
  function exportBoardScreenshot(filename = 'dld-lab-circuit.png') {
    return new Promise((resolve, reject) => {
      const svg = document.getElementById('trainer-svg');
      if (!svg) return reject(new Error('Trainer SVG not found'));
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svg);
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 990;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#2b1d14';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return reject(new Error('PNG export failed'));
          const dlUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = dlUrl;
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
          resolve(true);
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to render board SVG to image'));
      };
      img.src = url;
    });
  }

  // =========================================================================
  // 5. NUMBER SYSTEM & CODE CONVERTER (DEC / BIN / OCT / HEX / GRAY / BCD)
  // =========================================================================
  function convertNumberSystem(rawInput, fromBase) {
    const clean = String(rawInput || '').trim().toUpperCase().replace(/^0[BXO]/, '').replace(/\s+/g, '');
    if (!clean) throw new Error('Enter a value to convert');
    const validators = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-F]+$/ };
    if (!validators[fromBase] || !validators[fromBase].test(clean)) {
      throw new Error(`Invalid base-${fromBase} number "${rawInput}"`);
    }
    const dec = parseInt(clean, fromBase);
    if (!Number.isFinite(dec) || dec > 65535) throw new Error('Value must be between 0 and 65535');

    const bin = dec.toString(2);
    const bin8 = (dec & 0xFF).toString(2).padStart(8, '0');
    const grayNum = dec ^ (dec >> 1);
    const gray = grayNum.toString(2).padStart(bin.length, '0');
    const signed8 = (dec & 0x80) ? ((dec & 0xFF) - 256) : (dec & 0xFF);
    const bcd = String(dec).split('').map(d => parseInt(d, 10).toString(2).padStart(4, '0')).join(' ');
    const onesComp8 = ((~dec) & 0xFF).toString(2).padStart(8, '0');
    const twosComp8 = (((~dec) + 1) & 0xFF).toString(2).padStart(8, '0');

    return {
      dec,
      bin,
      bin8,
      oct: dec.toString(8),
      hex: dec.toString(16).toUpperCase(),
      gray,
      bcd,
      signed8,
      onesComp8,
      twosComp8
    };
  }

  // =========================================================================
  // 6. DIGITAL TIMING WAVEFORM SVG RENDERER
  // history: array of { clkPos, clkNeg, sw: [8], led: [8] }
  // =========================================================================
  function renderWaveformSvg(history, channels) {
    const stepW = 24;
    const labelW = 64;
    const rowH = 30;
    const padY = 10;
    const samples = Math.max(history.length, 16);
    const width = labelW + samples * stepW + 16;
    const height = padY * 2 + channels.length * rowH;

    let gridLines = '';
    for (let i = 0; i <= samples; i++) {
      const x = labelW + i * stepW;
      gridLines += `<line x1="${x}" y1="${padY}" x2="${x}" y2="${height - padY}" stroke="#1e293b" stroke-width="1" stroke-dasharray="2 3"/>`;
    }

    let rowsSvg = '';
    channels.forEach((ch, rIdx) => {
      const yTop = padY + rIdx * rowH + 6;
      const yBot = padY + rIdx * rowH + rowH - 6;
      const yMid = padY + rIdx * rowH + rowH / 2 + 4;

      rowsSvg += `<text x="${labelW - 8}" y="${yMid}" text-anchor="end" fill="${ch.color}" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">${ch.label}</text>`;
      if (history.length === 0) return;

      let d = '';
      for (let i = 0; i < history.length; i++) {
        const val = ch.get(history[i]) ? 1 : 0;
        const x1 = labelW + i * stepW;
        const x2 = x1 + stepW;
        const y = val ? yTop : yBot;
        if (i === 0) {
          d += `M ${x1} ${y} L ${x2} ${y}`;
        } else {
          const prevVal = ch.get(history[i - 1]) ? 1 : 0;
          if (prevVal !== val) d += ` L ${x1} ${y}`;
          d += ` L ${x2} ${y}`;
        }
      }
      rowsSvg += `<path d="${d}" fill="none" stroke="${ch.color}" stroke-width="2" stroke-linejoin="miter"/>`;
    });

    return `<svg viewBox="0 0 ${width} ${height}" class="w-full h-auto block bg-[#070b12] rounded-xl border border-slate-800">${gridLines}${rowsSvg}</svg>`;
  }

  DLD.LogicTools = {
    analyzeBooleanExpression,
    solveKMap,
    verifyExperimentCircuit,
    exportBoardScreenshot,
    convertNumberSystem,
    renderWaveformSvg
  };
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
