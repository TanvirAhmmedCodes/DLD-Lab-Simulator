/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Board Geometry, Jack Registry & Upgraded Union-Find Logic Simulation Engine
 * Supports: HIGH (1), LOW (0), FLOATING (Z), UNKNOWN (X), SHORT CIRCUIT
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const WIRE_COLORS = [
    { name: 'Yellow', hex: '#facc15' },
    { name: 'Green',  hex: '#22c55e' },
    { name: 'Blue',   hex: '#38bdf8' },
    { name: 'Orange', hex: '#fb923c' },
    { name: 'Purple', hex: '#c084fc' },
    { name: 'Red',    hex: '#ef4444' },
    { name: 'Black',  hex: '#334155' },
    { name: 'White',  hex: '#e2e8f0' }
  ];

  // Exact ISET 800A physical socket geometry
  const SOCKET_DEFS = [
    { id: 'S1', label: 'IC 1', defaultPins: 16, cx: 245,  cy: 260, w: 365, h: 174 },
    { id: 'S2', label: 'IC 2', defaultPins: 14, cx: 640,  cy: 260, w: 365, h: 174 },
    { id: 'S3', label: 'IC 3', defaultPins: 14, cx: 1035, cy: 260, w: 365, h: 174 },
    { id: 'S4', label: 'IC 4', defaultPins: 16, cx: 245,  cy: 454, w: 365, h: 174 },
    { id: 'S5', label: 'IC 5', defaultPins: 14, cx: 640,  cy: 454, w: 365, h: 174 },
    { id: 'S6', label: 'IC 6', defaultPins: 14, cx: 1035, cy: 454, w: 365, h: 174 },
    { id: 'S7', label: 'IC 7', defaultPins: 14, cx: 1104, cy: 650, w: 268, h: 144, compact: true }
  ];

  function createInitialState() {
    return {
      powerOn: true,
      switches: [0, 0, 0, 0, 0, 0, 0, 0],
      fixedVolt: [1, 1],
      pulsePos: 0,
      pulseNeg: 1,
      sockets: { S1: null, S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
      icMemory: {},
      wires: [],
      selectedWireId: null,
      selectedSocketId: null,
      activeExperimentId: 'starter_gates',
      mode: 'wire',
      wireColor: '#facc15',
      view3d: true,
      signalGlow: true,
      soundOn: true,
      clockRunning: false,
      clockHz: 1,
      zoom: 1,
      history: [],
      future: []
    };
  }

  function buildJackRegistry(state) {
    const IC_LIBRARY = DLD.IC_LIBRARY;
    const jacksRegistry = {};

    // 8-Bit LED Output jacks
    for (let i = 0; i < 8; i++) {
      const x = 86 + i * 62;
      jacksRegistry['LED_' + i] = {
        id: 'LED_' + i, x, y: 68, type: 'LED', label: `LED ${i} Input`, role: 'IN',
        desc: `8-Bit LED Output ${i} (Lights RED on HIGH / +5V)`
      };
    }

    // 5 VOLT Rail (5 Red 3D Banana Binding Posts)
    for (let i = 0; i < 5; i++) {
      jacksRegistry['VCC_' + i] = {
        id: 'VCC_' + i, x: 626 + i * 52, y: 98, type: 'VCC', label: `+5V Rail #${i + 1}`, role: 'VCC',
        desc: 'Regulated +5V DC Supply (Connect to IC VCC pin)'
      };
    }

    // GND Rail (5 Black 3D Banana Binding Posts)
    for (let i = 0; i < 5; i++) {
      jacksRegistry['GND_' + i] = {
        id: 'GND_' + i, x: 928 + i * 52, y: 98, type: 'GND', label: `GND Rail #${i + 1}`, role: 'GND',
        desc: 'Ground 0V Reference (Connect to IC GND pin)'
      };
    }

    // Pulse Switches jacks
    jacksRegistry['PULSE_POS'] = {
      id: 'PULSE_POS', x: 186, y: 618, type: 'PULSE', label: 'Positive Pulse (+CLK)', role: 'OUT',
      desc: 'Normally LOW (0). Generates a clean HIGH (1) rising-edge pulse when triggered.'
    };
    jacksRegistry['PULSE_NEG'] = {
      id: 'PULSE_NEG', x: 248, y: 618, type: 'PULSE', label: 'Negative Pulse (-CLK)', role: 'OUT',
      desc: 'Normally HIGH (1). Generates a clean LOW (0) falling-edge pulse when triggered.'
    };

    // Fixed Voltage jacks
    jacksRegistry['FV_0'] = {
      id: 'FV_0', x: 332, y: 618, type: 'FV', label: 'Fixed Voltage +5V #1', role: 'OUT',
      desc: 'Toggleable +5V / 0V fixed voltage source'
    };
    jacksRegistry['FV_1'] = {
      id: 'FV_1', x: 392, y: 618, type: 'FV', label: 'Fixed Voltage +5V #2', role: 'OUT',
      desc: 'Toggleable +5V / 0V fixed voltage source'
    };

    // 8-Bit Data Switch jacks (SW_0..SW_7)
    for (let i = 0; i < 8; i++) {
      jacksRegistry['SW_' + i] = {
        id: 'SW_' + i, x: 474 + i * 62, y: 618, type: 'SW', swIndex: i, label: `Data Switch ${i}`, role: 'OUT',
        desc: `Logic Input Switch ${i} (Toggle between LOW 0V and HIGH +5V)`
      };
    }

    // IC Socket Pin Jacks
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

      for (let i = 0; i < half; i++) {
        const pNum = i + 1;
        const pInfo = ic ? ic.pins[pNum] : null;
        const jId = `${s.id}_P${pNum}`;
        jacksRegistry[jId] = {
          id: jId, x: startX + i * step, y: botY, type: 'IC_PIN',
          socketId: s.id, pinNum: pNum,
          label: ic ? `${ic.id} (${s.id}) Pin ${pNum}: ${pInfo.name}` : `${s.id} Pin ${pNum}`,
          role: pInfo ? pInfo.role : 'NC',
          desc: pInfo ? pInfo.desc : 'Empty socket pin'
        };
      }
      for (let i = 0; i < half; i++) {
        const pNum = pinCount - i;
        const pInfo = ic ? ic.pins[pNum] : null;
        const jId = `${s.id}_P${pNum}`;
        jacksRegistry[jId] = {
          id: jId, x: startX + i * step, y: topY, type: 'IC_PIN',
          socketId: s.id, pinNum: pNum,
          label: ic ? `${ic.id} (${s.id}) Pin ${pNum}: ${pInfo.name}` : `${s.id} Pin ${pNum}`,
          role: pInfo ? pInfo.role : 'NC',
          desc: pInfo ? pInfo.desc : 'Empty socket pin'
        };
      }
    });

    return jacksRegistry;
  }

  function runSimulation(state, jacksRegistry, lastIcOutDrivers) {
    const IC_LIBRARY = DLD.IC_LIBRARY;
    const jackValues = {};
    const jackConflicts = {};
    const jackUnknown = {};
    const icPowered = {};
    const shortCircuits = [];
    const diagnostics = [];

    const parent = {};
    const find = (x) => {
      if (!(x in parent)) parent[x] = x;
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[ra] = rb;
    };

    Object.keys(jacksRegistry).forEach(id => find(id));
    for (let i = 1; i < 5; i++) {
      union('VCC_0', 'VCC_' + i);
      union('GND_0', 'GND_' + i);
    }
    state.wires.forEach(w => {
      if (jacksRegistry[w.from] && jacksRegistry[w.to]) union(w.from, w.to);
    });

    const nets = {};
    Object.keys(jacksRegistry).forEach(id => {
      const root = find(id);
      if (!nets[root]) nets[root] = [];
      nets[root].push(id);
    });

    if (!state.powerOn) {
      Object.keys(jacksRegistry).forEach(id => { jackValues[id] = null; });
      SOCKET_DEFS.forEach(s => { icPowered[s.id] = { powered: false, hasVcc: false, hasGnd: false, reversed: false }; });
      return {
        simResult: {
          jackValues, jackConflicts, jackUnknown,
          ledStates: [0, 0, 0, 0, 0, 0, 0, 0],
          icPowered, shortCircuits, diagnostics, converged: true
        },
        nextDrivers: {}
      };
    }

    const fixedDrivers = {};
    for (let i = 0; i < 5; i++) {
      fixedDrivers['VCC_' + i] = 1;
      fixedDrivers['GND_' + i] = 0;
    }
    for (let i = 0; i < 8; i++) fixedDrivers['SW_' + i] = state.switches[i];
    fixedDrivers['FV_0'] = state.fixedVolt[0];
    fixedDrivers['FV_1'] = state.fixedVolt[1];
    fixedDrivers['PULSE_POS'] = state.pulsePos;
    fixedDrivers['PULSE_NEG'] = state.pulseNeg;

    // Seed from previous tick so bistable NOR/NAND SR latches hold their Q/Q' state
    let icOutDrivers = { ...(lastIcOutDrivers || {}) };
    let netVal = {};
    let netConflict = {};

    SOCKET_DEFS.forEach(s => {
      const icId = state.sockets[s.id];
      if (icId && IC_LIBRARY[icId] && IC_LIBRARY[icId].sequential) {
        if (!state.icMemory[s.id] || state.icMemory[s.id]._icId !== icId) {
          state.icMemory[s.id] = { _icId: icId, ...IC_LIBRARY[icId].initMem() };
        }
      }
    });

    const workMem = {};
    Object.keys(state.icMemory).forEach(k => { workMem[k] = { ...state.icMemory[k] }; });

    const MAX_ITERS = 16;
    let converged = false;
    const oscillatingJacks = new Set();

    for (let iter = 0; iter < MAX_ITERS; iter++) {
      netVal = {};
      netConflict = {};

      Object.keys(nets).forEach(root => {
        let saw0 = false, saw1 = false;
        const members = nets[root];
        for (let i = 0; i < members.length; i++) {
          const id = members[i];
          if (id in fixedDrivers) { if (fixedDrivers[id] === 1) saw1 = true; else saw0 = true; }
          if (id in icOutDrivers) { if (icOutDrivers[id] === 1) saw1 = true; else saw0 = true; }
        }
        if (saw0 && saw1) { netConflict[root] = true; netVal[root] = null; }
        else if (saw1) netVal[root] = 1;
        else if (saw0) netVal[root] = 0;
        else netVal[root] = null;
      });

      const nextIcOut = {};
      let changed = false;

      SOCKET_DEFS.forEach(s => {
        const icId = state.sockets[s.id];
        if (!icId || !IC_LIBRARY[icId]) {
          icPowered[s.id] = { powered: false, hasVcc: false, hasGnd: false, reversed: false };
          return;
        }
        const ic = IC_LIBRARY[icId];
        const vccVal = netVal[find(`${s.id}_P${ic.vccPin}`)];
        const gndVal = netVal[find(`${s.id}_P${ic.gndPin}`)];
        const hasVcc = (vccVal === 1);
        const hasGnd = (gndVal === 0);
        const reversed = (vccVal === 0 || gndVal === 1);
        const powered = hasVcc && hasGnd;
        icPowered[s.id] = { powered, hasVcc, hasGnd, reversed };
        if (!powered) return;

        const readPin = (pNum) => (netVal[find(`${s.id}_P${pNum}`)] === 1 ? 1 : 0);
        const readRaw = (pNum) => netVal[find(`${s.id}_P${pNum}`)];

        const memRef = ic.sequential ? workMem[s.id] : null;
        const outs = ic.eval(readPin, readRaw, memRef);

        Object.keys(outs).forEach(pStr => {
          const jId = `${s.id}_P${pStr}`;
          nextIcOut[jId] = outs[pStr];
          if (icOutDrivers[jId] !== outs[pStr]) {
            changed = true;
            if (iter >= MAX_ITERS - 4) oscillatingJacks.add(jId);
          }
        });
      });

      if (!changed && iter > 0) {
        converged = true;
        icOutDrivers = nextIcOut;
        break;
      }
      icOutDrivers = nextIcOut;
    }

    // Commit updated sequential memory for all powered sequential ICs
    SOCKET_DEFS.forEach(s => {
      const icId = state.sockets[s.id];
      if (icId && IC_LIBRARY[icId] && IC_LIBRARY[icId].sequential && icPowered[s.id] && icPowered[s.id].powered && workMem[s.id]) {
        state.icMemory[s.id] = workMem[s.id];
      }
    });

    // Build final jack states and diagnostics
    Object.keys(nets).forEach(root => {
      let saw0 = false, saw1 = false;
      let hasOsc = false;
      const members = nets[root];
      members.forEach(id => {
        if (id in fixedDrivers) { if (fixedDrivers[id] === 1) saw1 = true; else saw0 = true; }
        if (id in icOutDrivers) { if (icOutDrivers[id] === 1) saw1 = true; else saw0 = true; }
        if (!converged && oscillatingJacks.has(id)) hasOsc = true;
      });
      const conflict = saw0 && saw1;
      const val = conflict ? null : (hasOsc ? 'X' : (saw1 ? 1 : (saw0 ? 0 : null)));
      if (conflict) {
        const msg = `Short circuit / bus contention on net (${members.slice(0, 2).join(' <-> ')})`;
        shortCircuits.push(msg);
        diagnostics.push({ level: 'error', code: 'SHORT', message: msg });
      }
      if (hasOsc) {
        diagnostics.push({
          level: 'warning',
          code: 'OSCILLATION',
          message: `Unstable feedback oscillation (UNKNOWN X) detected on ${members[0]}`
        });
      }
      members.forEach(id => {
        jackValues[id] = val;
        if (conflict) jackConflicts[id] = true;
        if (hasOsc) jackUnknown[id] = true;
      });
    });

    // Power & floating-input diagnostics for installed ICs
    SOCKET_DEFS.forEach(s => {
      const icId = state.sockets[s.id];
      if (!icId || !IC_LIBRARY[icId]) return;
      const ic = IC_LIBRARY[icId];
      const pwr = icPowered[s.id];
      if (pwr.reversed) {
        diagnostics.push({
          level: 'error',
          code: 'POLARITY',
          message: `${ic.id} in ${s.id}: Reversed power polarity detected on VCC (Pin ${ic.vccPin}) or GND (Pin ${ic.gndPin})`
        });
      } else if (!pwr.powered) {
        const missing = [];
        if (!pwr.hasVcc) missing.push(`VCC Pin ${ic.vccPin}`);
        if (!pwr.hasGnd) missing.push(`GND Pin ${ic.gndPin}`);
        diagnostics.push({
          level: 'warning',
          code: 'UNPOWERED',
          message: `${ic.id} in ${s.id} is unpowered - connect ${missing.join(' and ')}`
        });
      }
    });

    const ledStates = [];
    for (let i = 0; i < 8; i++) ledStates[i] = jackValues['LED_' + i] === 1 ? 1 : 0;

    return {
      simResult: {
        jackValues, jackConflicts, jackUnknown, ledStates,
        icPowered, shortCircuits, diagnostics, converged
      },
      nextDrivers: { ...icOutDrivers }
    };
  }

  /**
   * Pure combinational truth-table sweep on a cloned state without mutating live UI state.
   * inputSwitches: array of switch indices e.g. [0, 1] (MSB first or LSB first as specified)
   * outputLeds: array of LED indices e.g. [0, 1]
   */
  function sweepCombinationalTruthTable(baseState, inputSwitches, outputLeds) {
    const clone = {
      ...baseState,
      powerOn: true,
      switches: [...baseState.switches],
      fixedVolt: [...baseState.fixedVolt],
      pulsePos: 0,
      pulseNeg: 1,
      sockets: { ...baseState.sockets },
      icMemory: {},
      wires: baseState.wires.map(w => ({ ...w }))
    };
    const jacks = buildJackRegistry(clone);
    const n = inputSwitches.length;
    const totalRows = 1 << n;
    const rows = [];
    let drivers = {};

    for (let mask = 0; mask < totalRows; mask++) {
      const inBits = [];
      for (let b = 0; b < n; b++) {
        const bit = (mask >> (n - 1 - b)) & 1;
        inBits.push(bit);
        clone.switches[inputSwitches[b]] = bit;
      }
      const res = runSimulation(clone, jacks, drivers);
      drivers = res.nextDrivers;
      const outBits = outputLeds.map(ledIdx => res.simResult.ledStates[ledIdx]);
      rows.push({ inputs: inBits, outputs: outBits, hasShort: res.simResult.shortCircuits.length > 0 });
    }
    return rows;
  }

  DLD.WIRE_COLORS = WIRE_COLORS;
  DLD.SOCKET_DEFS = SOCKET_DEFS;
  DLD.createInitialState = createInitialState;
  DLD.buildJackRegistry = buildJackRegistry;
  DLD.runSimulation = runSimulation;
  DLD.sweepCombinationalTruthTable = sweepCombinationalTruthTable;
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
