/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Complete Datasheet-Accurate 74xx IC Library (34 ICs)
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  function makePins(arr) {
    const map = {};
    arr.forEach((p, idx) => {
      map[idx + 1] = { num: idx + 1, name: p[0], role: p[1], desc: p[2] };
    });
    return map;
  }

  const IC_LIBRARY = {
    '7400': {
      id: '7400', fullName: 'SN74LS00N', title: 'Quad 2-Input NAND Gate', short: 'QUAD NAND',
      pinsCount: 14, core: true, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A . B)\'',
      summary: 'Four independent 2-input NAND gates. Universal gate capable of implementing any Boolean function.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '1'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A.1B)\''],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A.2B)\''],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A.3B)\''], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A.4B)\''], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          3: (r(1) & r(2)) ? 0 : 1,
          6: (r(4) & r(5)) ? 0 : 1,
          8: (r(9) & r(10)) ? 0 : 1,
          11: (r(12) & r(13)) ? 0 : 1
        };
      }
    },

    '7402': {
      id: '7402', fullName: 'SN74LS02N', title: 'Quad 2-Input NOR Gate', short: 'QUAD NOR',
      pinsCount: 14, core: true, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A + B)\'',
      summary: 'Four independent 2-input NOR gates. Note: outputs are on pins 1, 4, 10, 13 (reversed from 7400/7408).',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '1'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '0']] },
      pins: makePins([
        ['1Y', 'OUT', 'Gate 1 Output (1A+1B)\''], ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'],
        ['2Y', 'OUT', 'Gate 2 Output (2A+2B)\''], ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3Y', 'OUT', 'Gate 3 Output (3A+3B)\''],
        ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'], ['4Y', 'OUT', 'Gate 4 Output (4A+4B)\''],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          1: (r(2) | r(3)) ? 0 : 1,
          4: (r(5) | r(6)) ? 0 : 1,
          10: (r(8) | r(9)) ? 0 : 1,
          13: (r(11) | r(12)) ? 0 : 1
        };
      }
    },

    '7404': {
      id: '7404', fullName: 'SN74LS04N', title: 'Hex Inverter (NOT Gate)', short: 'HEX NOT',
      pinsCount: 14, core: true, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A\'',
      summary: 'Six independent logic inverters (NOT gates). Output is always the complement of input.',
      truthTable: { headers: ['A', 'Y'], rows: [['0', '1'], ['1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Inverter 1 Input'], ['1Y', 'OUT', 'Inverter 1 Output'],
        ['2A', 'IN', 'Inverter 2 Input'], ['2Y', 'OUT', 'Inverter 2 Output'],
        ['3A', 'IN', 'Inverter 3 Input'], ['3Y', 'OUT', 'Inverter 3 Output'],
        ['GND', 'GND', 'Ground (0V)'],
        ['4Y', 'OUT', 'Inverter 4 Output'], ['4A', 'IN', 'Inverter 4 Input'],
        ['5Y', 'OUT', 'Inverter 5 Output'], ['5A', 'IN', 'Inverter 5 Input'],
        ['6Y', 'OUT', 'Inverter 6 Output'], ['6A', 'IN', 'Inverter 6 Input'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          2: r(1) ? 0 : 1, 4: r(3) ? 0 : 1, 6: r(5) ? 0 : 1,
          8: r(9) ? 0 : 1, 10: r(11) ? 0 : 1, 12: r(13) ? 0 : 1
        };
      }
    },

    '7408': {
      id: '7408', fullName: 'SN74LS08N', title: 'Quad 2-Input AND Gate', short: 'QUAD AND',
      pinsCount: 14, core: true, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A . B',
      summary: 'Four independent 2-input AND gates. Output is HIGH only when both inputs are HIGH.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '0'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '1']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A.1B)'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A.2B)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A.3B)'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A.4B)'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          3: (r(1) & r(2)) ? 1 : 0,
          6: (r(4) & r(5)) ? 1 : 0,
          8: (r(9) & r(10)) ? 1 : 0,
          11: (r(12) & r(13)) ? 1 : 0
        };
      }
    },

    '7432': {
      id: '7432', fullName: 'SN74LS32N', title: 'Quad 2-Input OR Gate', short: 'QUAD OR',
      pinsCount: 14, core: true, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A + B',
      summary: 'Four independent 2-input OR gates. Output is HIGH if at least one input is HIGH.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '1']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A+1B)'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A+2B)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A+3B)'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A+4B)'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          3: (r(1) | r(2)) ? 1 : 0,
          6: (r(4) | r(5)) ? 1 : 0,
          8: (r(9) | r(10)) ? 1 : 0,
          11: (r(12) | r(13)) ? 1 : 0
        };
      }
    },

    '74151': {
      id: '74151', fullName: 'SN74LS151N', title: '8-to-1 Line Multiplexer (MUX)', short: '8:1 MUX',
      pinsCount: 16, core: true, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Y = G\' . D[C.4 + B.2 + A], W = Y\'',
      summary: 'Selects 1 of 8 data inputs (D0-D7) using 3 select lines (C, B, A). Active-LOW Strobe (G\') must be connected to GND to enable.',
      truthTable: {
        headers: ['G\'', 'C B A', 'Y', 'W'],
        rows: [
          ['1', 'X X X', '0', '1'], ['0', '0 0 0', 'D0', 'D0\''], ['0', '0 0 1', 'D1', 'D1\''],
          ['0', '0 1 0', 'D2', 'D2\''], ['0', '0 1 1', 'D3', 'D3\''], ['0', '1 0 0', 'D4', 'D4\''],
          ['0', '1 0 1', 'D5', 'D5\''], ['0', '1 1 0', 'D6', 'D6\''], ['0', '1 1 1', 'D7', 'D7\'']
        ]
      },
      pins: makePins([
        ['D3', 'IN', 'Data Input 3'], ['D2', 'IN', 'Data Input 2'], ['D1', 'IN', 'Data Input 1'], ['D0', 'IN', 'Data Input 0'],
        ['Y', 'OUT', 'Multiplexer Output'], ['W (Y\')', 'OUT', 'Complementary Output'],
        ['G\'', 'EN', 'Active-LOW Strobe/Enable (Connect to GND)'], ['GND', 'GND', 'Ground (0V)'],
        ['C (S2)', 'IN', 'Select Line C (MSB)'], ['B (S1)', 'IN', 'Select Line B'], ['A (S0)', 'IN', 'Select Line A (LSB)'],
        ['D7', 'IN', 'Data Input 7'], ['D6', 'IN', 'Data Input 6'], ['D5', 'IN', 'Data Input 5'], ['D4', 'IN', 'Data Input 4'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        if (r(7) === 1) return { 5: 0, 6: 1 };
        const sel = (r(9) << 2) | (r(10) << 1) | r(11);
        const dataPins = [4, 3, 2, 1, 15, 14, 13, 12];
        const y = r(dataPins[sel]) ? 1 : 0;
        return { 5: y, 6: y ? 0 : 1 };
      }
    },

    '74153': {
      id: '74153', fullName: 'SN74LS153N', title: 'Dual 4-to-1 Line Multiplexer', short: 'DUAL 4:1 MUX',
      pinsCount: 16, core: true, category: 'msi', vccPin: 16, gndPin: 8,
      equation: '1Y = 1G\'.1C[B.2+A], 2Y = 2G\'.2C[B.2+A]',
      summary: 'Two independent 4-to-1 multiplexers sharing select lines B (MSB) and A (LSB), with separate Active-LOW enables (1G\', 2G\').',
      truthTable: { headers: ['G\'', 'B A', 'Y'], rows: [['1', 'X X', '0'], ['0', '0 0', 'C0'], ['0', '0 1', 'C1'], ['0', '1 0', 'C2'], ['0', '1 1', 'C3']] },
      pins: makePins([
        ['1G\'', 'EN', 'MUX 1 Active-LOW Enable (GND)'], ['B (S1)', 'IN', 'Shared Select B (MSB)'],
        ['1C3', 'IN', 'MUX 1 Data 3'], ['1C2', 'IN', 'MUX 1 Data 2'], ['1C1', 'IN', 'MUX 1 Data 1'], ['1C0', 'IN', 'MUX 1 Data 0'],
        ['1Y', 'OUT', 'MUX 1 Output'], ['GND', 'GND', 'Ground (0V)'],
        ['2Y', 'OUT', 'MUX 2 Output'],
        ['2C0', 'IN', 'MUX 2 Data 0'], ['2C1', 'IN', 'MUX 2 Data 1'], ['2C2', 'IN', 'MUX 2 Data 2'], ['2C3', 'IN', 'MUX 2 Data 3'],
        ['A (S0)', 'IN', 'Shared Select A (LSB)'], ['2G\'', 'EN', 'MUX 2 Active-LOW Enable (GND)'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const sel = (r(2) << 1) | r(14);
        const m1Pins = [6, 5, 4, 3];
        const m2Pins = [10, 11, 12, 13];
        const y1 = r(1) === 1 ? 0 : (r(m1Pins[sel]) ? 1 : 0);
        const y2 = r(15) === 1 ? 0 : (r(m2Pins[sel]) ? 1 : 0);
        return { 7: y1, 9: y2 };
      }
    },

    '74157': {
      id: '74157', fullName: 'SN74LS157N', title: 'Quad 2-to-1 Line Multiplexer', short: 'QUAD 2:1 MUX',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'nY = G\' . (S\' . nA + S . nB)',
      summary: 'Four 2-to-1 multiplexers with common Select (S) and Active-LOW Strobe (G\'). S=0 selects A inputs; S=1 selects B inputs.',
      truthTable: { headers: ['G\'', 'S (A\'/B)', 'nA', 'nB', 'nY'], rows: [['1', 'X', 'X', 'X', '0'], ['0', '0', 'A', 'X', 'A'], ['0', '1', 'X', 'B', 'B']] },
      pins: makePins([
        ['S (A\'/B)', 'IN', 'Common Select (0=A, 1=B)'], ['1A', 'IN', 'MUX 1 Input A'], ['1B', 'IN', 'MUX 1 Input B'], ['1Y', 'OUT', 'MUX 1 Output'],
        ['2A', 'IN', 'MUX 2 Input A'], ['2B', 'IN', 'MUX 2 Input B'], ['2Y', 'OUT', 'MUX 2 Output'], ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'MUX 3 Output'], ['3B', 'IN', 'MUX 3 Input B'], ['3A', 'IN', 'MUX 3 Input A'],
        ['4Y', 'OUT', 'MUX 4 Output'], ['4B', 'IN', 'MUX 4 Input B'], ['4A', 'IN', 'MUX 4 Input A'],
        ['G\'', 'EN', 'Active-LOW Strobe/Enable (GND)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        if (r(15) === 1) return { 4: 0, 7: 0, 9: 0, 12: 0 };
        const s = r(1);
        return {
          4: s ? r(3) : r(2),
          7: s ? r(6) : r(5),
          9: s ? r(10) : r(11),
          12: s ? r(13) : r(14)
        };
      }
    },

    '74138': {
      id: '74138', fullName: 'SN74LS138N', title: '3-to-8 Line Decoder / Demux', short: '3:8 DECODER',
      pinsCount: 16, core: true, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Yk\' = 0 iff (G1=1, G2A\'=0, G2B\'=0, CBA=k)',
      summary: 'Decodes 3-bit input (C,B,A) into 8 Active-LOW outputs (Y0\'-Y7\'). Requires G1=+5V and G2A\'=G2B\'=GND to enable.',
      truthTable: {
        headers: ['G1 G2A\' G2B\'', 'C B A', 'Active LOW'],
        rows: [
          ['0 X X', 'X X X', 'None (All 1)'], ['1 0 0', '0 0 0', 'Y0\' = 0'], ['1 0 0', '0 0 1', 'Y1\' = 0'],
          ['1 0 0', '0 1 0', 'Y2\' = 0'], ['1 0 0', '0 1 1', 'Y3\' = 0'], ['1 0 0', '1 0 0', 'Y4\' = 0'],
          ['1 0 0', '1 0 1', 'Y5\' = 0'], ['1 0 0', '1 1 0', 'Y6\' = 0'], ['1 0 0', '1 1 1', 'Y7\' = 0']
        ]
      },
      pins: makePins([
        ['A (S0)', 'IN', 'Select Input A (LSB)'], ['B (S1)', 'IN', 'Select Input B'], ['C (S2)', 'IN', 'Select Input C (MSB)'],
        ['G2A\'', 'EN', 'Active-LOW Enable 2A (GND)'], ['G2B\'', 'EN', 'Active-LOW Enable 2B (GND)'], ['G1', 'EN', 'Active-HIGH Enable 1 (+5V)'],
        ['Y7\'', 'OUT', 'Output 7 (Active-LOW)'], ['GND', 'GND', 'Ground (0V)'],
        ['Y6\'', 'OUT', 'Output 6 (Active-LOW)'], ['Y5\'', 'OUT', 'Output 5 (Active-LOW)'], ['Y4\'', 'OUT', 'Output 4 (Active-LOW)'],
        ['Y3\'', 'OUT', 'Output 3 (Active-LOW)'], ['Y2\'', 'OUT', 'Output 2 (Active-LOW)'], ['Y1\'', 'OUT', 'Output 1 (Active-LOW)'],
        ['Y0\'', 'OUT', 'Output 0 (Active-LOW)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const outPins = [15, 14, 13, 12, 11, 10, 9, 7];
        const res = {};
        outPins.forEach(p => { res[p] = 1; });
        const enabled = (r(6) === 1) && (r(4) === 0) && (r(5) === 0);
        if (enabled) {
          const idx = (r(3) << 2) | (r(2) << 1) | r(1);
          res[outPins[idx]] = 0;
        }
        return res;
      }
    },

    '74139': {
      id: '74139', fullName: 'SN74LS139N', title: 'Dual 2-to-4 Line Decoder', short: 'DUAL 2:4 DEC',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Yk\' = 0 iff (G\'=0 and BA=k)',
      summary: 'Two independent 2-to-4 decoders with Active-LOW enables (1G\', 2G\') and Active-LOW outputs.',
      truthTable: { headers: ['G\'', 'B A', 'Active LOW'], rows: [['1', 'X X', 'None'], ['0', '0 0', 'Y0\' = 0'], ['0', '0 1', 'Y1\' = 0'], ['0', '1 0', 'Y2\' = 0'], ['0', '1 1', 'Y3\' = 0']] },
      pins: makePins([
        ['1G\'', 'EN', 'Decoder 1 Active-LOW Enable'], ['1A', 'IN', 'Decoder 1 Select A (LSB)'], ['1B', 'IN', 'Decoder 1 Select B (MSB)'],
        ['1Y0\'', 'OUT', 'Dec 1 Output 0 (Low)'], ['1Y1\'', 'OUT', 'Dec 1 Output 1 (Low)'], ['1Y2\'', 'OUT', 'Dec 1 Output 2 (Low)'], ['1Y3\'', 'OUT', 'Dec 1 Output 3 (Low)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Y3\'', 'OUT', 'Dec 2 Output 3 (Low)'], ['2Y2\'', 'OUT', 'Dec 2 Output 2 (Low)'], ['2Y1\'', 'OUT', 'Dec 2 Output 1 (Low)'], ['2Y0\'', 'OUT', 'Dec 2 Output 0 (Low)'],
        ['2B', 'IN', 'Decoder 2 Select B (MSB)'], ['2A', 'IN', 'Decoder 2 Select A (LSB)'], ['2G\'', 'EN', 'Decoder 2 Active-LOW Enable'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const res = { 4: 1, 5: 1, 6: 1, 7: 1, 9: 1, 10: 1, 11: 1, 12: 1 };
        if (r(1) === 0) { const i1 = (r(3) << 1) | r(2); res[[4, 5, 6, 7][i1]] = 0; }
        if (r(15) === 0) { const i2 = (r(13) << 1) | r(14); res[[12, 11, 10, 9][i2]] = 0; }
        return res;
      }
    },

    '74155': {
      id: '74155', fullName: 'SN74LS155N', title: 'Dual 1-to-4 Demultiplexer / Decoder', short: 'DUAL 1:4 DMUX',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: '1Yk\' = 0 iff (1C=1, 1G\'=0, BA=k); 2Yk\' = 0 iff (2C\'=0, 2G\'=0, BA=k)',
      summary: 'Dual 1-to-4 line demultiplexer with shared select lines (B, A). Channel 1 has Active-HIGH data (1C); Channel 2 has Active-LOW data (2C\').',
      truthTable: { headers: ['1C 1G\'', 'B A', '1Y0\'-1Y3\''], rows: [['0 X', 'X X', '1 1 1 1'], ['1 0', '0 0', '0 1 1 1'], ['1 0', '0 1', '1 0 1 1'], ['1 0', '1 0', '1 1 0 1'], ['1 0', '1 1', '1 1 1 0']] },
      pins: makePins([
        ['1C', 'IN', 'Demux 1 Data Input (Active-HIGH)'], ['1G\'', 'EN', 'Demux 1 Strobe (Active-LOW, GND)'], ['B', 'IN', 'Shared Select B (MSB)'],
        ['1Y3\'', 'OUT', 'Demux 1 Output 3 (Low)'], ['1Y2\'', 'OUT', 'Demux 1 Output 2 (Low)'], ['1Y1\'', 'OUT', 'Demux 1 Output 1 (Low)'], ['1Y0\'', 'OUT', 'Demux 1 Output 0 (Low)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Y0\'', 'OUT', 'Demux 2 Output 0 (Low)'], ['2Y1\'', 'OUT', 'Demux 2 Output 1 (Low)'], ['2Y2\'', 'OUT', 'Demux 2 Output 2 (Low)'], ['2Y3\'', 'OUT', 'Demux 2 Output 3 (Low)'],
        ['A', 'IN', 'Shared Select A (LSB)'], ['2G\'', 'EN', 'Demux 2 Strobe (Active-LOW, GND)'], ['2C\'', 'IN', 'Demux 2 Data Input (Active-LOW)'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const res = { 7: 1, 6: 1, 5: 1, 4: 1, 9: 1, 10: 1, 11: 1, 12: 1 };
        const sel = (r(3) << 1) | r(13);
        if (r(1) === 1 && r(2) === 0) res[[7, 6, 5, 4][sel]] = 0;
        if (r(15) === 0 && r(14) === 0) res[[9, 10, 11, 12][sel]] = 0;
        return res;
      }
    },

    '7442': {
      id: '7442', fullName: 'SN74LS42N', title: 'BCD-to-Decimal Decoder (4-to-10)', short: 'BCD DECODER',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Yk\' = 0 iff BCD(D,C,B,A) == k (0 <= k <= 9)',
      summary: 'Decodes 4-bit BCD (D,C,B,A) into 10 Active-LOW decimal outputs (0\'-9\'). Invalid BCD codes (10-15) keep all outputs HIGH.',
      truthTable: { headers: ['D C B A', 'Decimal', 'Active LOW Pin'], rows: [['0 0 0 0', '0', 'Y0\' (P1)'], ['0 0 0 1', '1', 'Y1\' (P2)'], ['0 1 0 1', '5', 'Y5\' (P6)'], ['1 0 0 1', '9', 'Y9\' (P11)'], ['1010-1111', 'Invalid', 'None (All 1)']] },
      pins: makePins([
        ['Y0\'', 'OUT', 'Decimal 0 (Active-LOW)'], ['Y1\'', 'OUT', 'Decimal 1 (Active-LOW)'], ['Y2\'', 'OUT', 'Decimal 2 (Active-LOW)'],
        ['Y3\'', 'OUT', 'Decimal 3 (Active-LOW)'], ['Y4\'', 'OUT', 'Decimal 4 (Active-LOW)'], ['Y5\'', 'OUT', 'Decimal 5 (Active-LOW)'],
        ['Y6\'', 'OUT', 'Decimal 6 (Active-LOW)'], ['GND', 'GND', 'Ground (0V)'],
        ['Y7\'', 'OUT', 'Decimal 7 (Active-LOW)'], ['Y8\'', 'OUT', 'Decimal 8 (Active-LOW)'], ['Y9\'', 'OUT', 'Decimal 9 (Active-LOW)'],
        ['D (8)', 'IN', 'BCD Input D (MSB)'], ['C (4)', 'IN', 'BCD Input C'], ['B (2)', 'IN', 'BCD Input B'], ['A (1)', 'IN', 'BCD Input A (LSB)'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const outPins = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11];
        const res = {};
        outPins.forEach(p => { res[p] = 1; });
        const val = (r(12) << 3) | (r(13) << 2) | (r(14) << 1) | r(15);
        if (val <= 9) res[outPins[val]] = 0;
        return res;
      }
    },

    '7486': {
      id: '7486', fullName: 'SN74LS86N', title: 'Quad 2-Input XOR Gate', short: 'QUAD XOR',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A ^ B',
      summary: 'Four independent 2-input Exclusive-OR gates. Essential for Half Adders, Full Adders, Gray converters, and Parity Checkers.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A^1B)'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A^2B)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A^3B)'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A^4B)'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          3: (r(1) ^ r(2)) ? 1 : 0, 6: (r(4) ^ r(5)) ? 1 : 0,
          8: (r(9) ^ r(10)) ? 1 : 0, 11: (r(12) ^ r(13)) ? 1 : 0
        };
      }
    },

    '74266': {
      id: '74266', fullName: 'SN74LS266N', title: 'Quad 2-Input XNOR Gate', short: 'QUAD XNOR',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A ^ B)\'',
      summary: 'Four 2-input Exclusive-NOR (equivalence) gates. Output is HIGH when both inputs are equal.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '1'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '1']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output'],
        ['2Y', 'OUT', 'Gate 2 Output'], ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3Y', 'OUT', 'Gate 3 Output'],
        ['4Y', 'OUT', 'Gate 4 Output'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          3: (r(1) === r(2)) ? 1 : 0, 4: (r(5) === r(6)) ? 1 : 0,
          10: (r(8) === r(9)) ? 1 : 0, 11: (r(12) === r(13)) ? 1 : 0
        };
      }
    },

    '7410': {
      id: '7410', fullName: 'SN74LS10N', title: 'Triple 3-Input NAND Gate', short: 'TRIPLE NAND',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A . B . C)\'',
      summary: 'Three independent 3-input NAND gates.',
      truthTable: { headers: ['A B C', 'Y'], rows: [['0 X X', '1'], ['1 1 0', '1'], ['1 1 1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2C', 'IN', 'Gate 2 Input C'], ['2Y', 'OUT', 'Gate 2 Output'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3C', 'IN', 'Gate 3 Input C'],
        ['1Y', 'OUT', 'Gate 1 Output'], ['1C', 'IN', 'Gate 1 Input C'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          12: (r(1) & r(2) & r(13)) ? 0 : 1,
          6: (r(3) & r(4) & r(5)) ? 0 : 1,
          8: (r(9) & r(10) & r(11)) ? 0 : 1
        };
      }
    },

    '7411': {
      id: '7411', fullName: 'SN74LS11N', title: 'Triple 3-Input AND Gate', short: 'TRIPLE AND',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A . B . C',
      summary: 'Three independent 3-input AND gates.',
      truthTable: { headers: ['A B C', 'Y'], rows: [['Any 0', '0'], ['1 1 1', '1']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2C', 'IN', 'Gate 2 Input C'], ['2Y', 'OUT', 'Gate 2 Output'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3C', 'IN', 'Gate 3 Input C'],
        ['1Y', 'OUT', 'Gate 1 Output'], ['1C', 'IN', 'Gate 1 Input C'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          12: (r(1) & r(2) & r(13)) ? 1 : 0,
          6: (r(3) & r(4) & r(5)) ? 1 : 0,
          8: (r(9) & r(10) & r(11)) ? 1 : 0
        };
      }
    },

    '7420': {
      id: '7420', fullName: 'SN74LS20N', title: 'Dual 4-Input NAND Gate', short: 'DUAL 4-NAND',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A . B . C . D)\'',
      summary: 'Two independent 4-input NAND gates (Pins 3 and 11 are No Connect).',
      truthTable: { headers: ['A B C D', 'Y'], rows: [['Any 0', '1'], ['1 1 1 1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['NC', 'NC', 'No Connection'],
        ['1C', 'IN', 'Gate 1 Input C'], ['1D', 'IN', 'Gate 1 Input D'], ['1Y', 'OUT', 'Gate 1 Output'],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Y', 'OUT', 'Gate 2 Output'], ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'],
        ['NC', 'NC', 'No Connection'], ['2C', 'IN', 'Gate 2 Input C'], ['2D', 'IN', 'Gate 2 Input D'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          6: (r(1) & r(2) & r(4) & r(5)) ? 0 : 1,
          8: (r(9) & r(10) & r(12) & r(13)) ? 0 : 1
        };
      }
    },

    '7427': {
      id: '7427', fullName: 'SN74LS27N', title: 'Triple 3-Input NOR Gate', short: 'TRIPLE NOR',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = (A + B + C)\'',
      summary: 'Three independent 3-input NOR gates.',
      truthTable: { headers: ['A B C', 'Y'], rows: [['0 0 0', '1'], ['Any 1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2C', 'IN', 'Gate 2 Input C'], ['2Y', 'OUT', 'Gate 2 Output'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3C', 'IN', 'Gate 3 Input C'],
        ['1Y', 'OUT', 'Gate 1 Output'], ['1C', 'IN', 'Gate 1 Input C'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        return {
          12: (r(1) | r(2) | r(13)) ? 0 : 1,
          6: (r(3) | r(4) | r(5)) ? 0 : 1,
          8: (r(9) | r(10) | r(11)) ? 0 : 1
        };
      }
    },

    '7447': {
      id: '7447', fullName: 'SN74LS47N', title: 'BCD-to-7-Segment Decoder', short: 'BCD 7-SEG',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'BCD(D,C,B,A) -> Active-LOW a-g',
      summary: 'Converts 4-bit BCD (D,C,B,A) to 7-segment display lines (a-g, Active-LOW). Keep LT\' & BI\' HIGH (or open) for normal decode.',
      truthTable: { headers: ['Digit', 'D C B A', 'a b c d e f g (0=ON)'], rows: [['0', '0 0 0 0', '0 0 0 0 0 0 1'], ['1', '0 0 0 1', '1 0 0 1 1 1 1'], ['2', '0 0 1 0', '0 0 1 0 0 1 0'], ['3', '0 0 1 1', '0 0 0 0 1 1 0'], ['8', '1 0 0 0', '0 0 0 0 0 0 0']] },
      pins: makePins([
        ['B', 'IN', 'BCD Bit 1 (2^1)'], ['C', 'IN', 'BCD Bit 2 (2^2)'], ['LT\'', 'EN', 'Lamp Test (Active-LOW)'],
        ['BI/RBO\'', 'EN', 'Blanking Input (Active-LOW)'], ['RBI\'', 'EN', 'Ripple Blanking Input'],
        ['D', 'IN', 'BCD Bit 3 (2^3, MSB)'], ['A', 'IN', 'BCD Bit 0 (2^0, LSB)'], ['GND', 'GND', 'Ground (0V)'],
        ['e', 'OUT', 'Segment e (Active-LOW)'], ['d', 'OUT', 'Segment d (Active-LOW)'], ['c', 'OUT', 'Segment c (Active-LOW)'],
        ['b', 'OUT', 'Segment b (Active-LOW)'], ['a', 'OUT', 'Segment a (Active-LOW)'], ['g', 'OUT', 'Segment g (Active-LOW)'],
        ['f', 'OUT', 'Segment f (Active-LOW)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r, raw) {
        const segTable = [
          [0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 1, 1, 1], [0, 0, 1, 0, 0, 1, 0], [0, 0, 0, 0, 1, 1, 0],
          [1, 0, 0, 1, 1, 0, 0], [0, 1, 0, 0, 1, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 1, 1, 1],
          [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [1, 1, 1, 0, 0, 1, 0], [1, 1, 0, 0, 1, 1, 0],
          [1, 0, 1, 1, 1, 0, 0], [0, 1, 1, 0, 1, 0, 0], [1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1]
        ];
        const lt = raw(3) === null ? 1 : r(3);
        const bi = raw(4) === null ? 1 : r(4);
        const rbi = raw(5) === null ? 1 : r(5);
        const val = (r(6) << 3) | (r(2) << 2) | (r(1) << 1) | r(7);
        let segs;
        if (bi === 0) segs = [1, 1, 1, 1, 1, 1, 1];
        else if (lt === 0) segs = [0, 0, 0, 0, 0, 0, 0];
        else if (rbi === 0 && val === 0) segs = [1, 1, 1, 1, 1, 1, 1];
        else segs = segTable[val];
        return { 13: segs[0], 12: segs[1], 11: segs[2], 10: segs[3], 9: segs[4], 15: segs[5], 14: segs[6] };
      }
    },

    '74148': {
      id: '74148', fullName: 'SN74LS148N', title: '8-to-3 Line Priority Encoder', short: '8:3 ENCODER',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Active-LOW 8 inputs (0\'-7\') -> 3-bit A2\' A1\' A0\'',
      summary: '8-to-3 Octal-to-Binary Priority Encoder. Active-LOW inputs (0\'-7\'), Active-LOW Enable EI\' (connect to GND), and Active-LOW binary outputs (A2\', A1\', A0\').',
      truthTable: { headers: ['EI\'', 'Highest LOW In', 'A2\' A1\' A0\''], rows: [['1', 'X', '1 1 1'], ['0', '7\'=0', '0 0 0'], ['0', '6\'=0', '0 0 1'], ['0', '5\'=0', '0 1 0'], ['0', '4\'=0', '0 1 1'], ['0', '0\'=0', '1 1 1']] },
      pins: makePins([
        ['4\'', 'IN', 'Input 4 (Active-LOW)'], ['5\'', 'IN', 'Input 5 (Active-LOW)'], ['6\'', 'IN', 'Input 6 (Active-LOW)'], ['7\'', 'IN', 'Input 7 (Active-LOW, Highest)'],
        ['EI\'', 'EN', 'Enable Input (Active-LOW, GND)'], ['A2\'', 'OUT', 'Binary Output Bit 2 (Active-LOW)'], ['A1\'', 'OUT', 'Binary Output Bit 1 (Active-LOW)'], ['GND', 'GND', 'Ground (0V)'],
        ['A0\'', 'OUT', 'Binary Output Bit 0 (Active-LOW)'], ['0\'', 'IN', 'Input 0 (Active-LOW)'], ['1\'', 'IN', 'Input 1 (Active-LOW)'], ['2\'', 'IN', 'Input 2 (Active-LOW)'],
        ['3\'', 'IN', 'Input 3 (Active-LOW)'], ['GS\'', 'OUT', 'Group Signal (Active-LOW)'], ['EO\'', 'OUT', 'Enable Output (Active-LOW)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r, raw) {
        const ei = r(5);
        if (ei === 1) return { 6: 1, 7: 1, 9: 1, 14: 1, 15: 1 };
        const inPins = [10, 11, 12, 13, 1, 2, 3, 4];
        let active = -1;
        for (let k = 7; k >= 0; k--) {
          const val = raw(inPins[k]) === null ? 1 : r(inPins[k]);
          if (val === 0) { active = k; break; }
        }
        if (active === -1) return { 6: 1, 7: 1, 9: 1, 14: 1, 15: 0 };
        const comp = 7 - active;
        return { 6: (comp >> 2) & 1, 7: (comp >> 1) & 1, 9: comp & 1, 14: 0, 15: 1 };
      }
    },

    '7483': {
      id: '7483', fullName: 'SN74LS83AN', title: '4-Bit Binary Full Adder', short: '4-BIT ADDER',
      pinsCount: 16, core: false, category: 'arith', vccPin: 5, gndPin: 12,
      equation: '(C4, S4..S1) = A4..A1 + B4..B1 + C0',
      summary: 'Adds two 4-bit binary numbers plus carry-in (C0). Note non-standard power pins: Pin 5 = VCC, Pin 12 = GND!',
      truthTable: { headers: ['Inputs', 'Result'], rows: [['A + B + C0', 'S4 S3 S2 S1 & Carry C4']] },
      pins: makePins([
        ['A4', 'IN', 'Operand A Bit 4 (MSB)'], ['S3', 'OUT', 'Sum Bit 3'], ['A3', 'IN', 'Operand A Bit 3'], ['B3', 'IN', 'Operand B Bit 3'],
        ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'], ['S2', 'OUT', 'Sum Bit 2'], ['B2', 'IN', 'Operand B Bit 2'], ['A2', 'IN', 'Operand A Bit 2'],
        ['S1', 'OUT', 'Sum Bit 1 (LSB)'], ['A1', 'IN', 'Operand A Bit 1 (LSB)'], ['B1', 'IN', 'Operand B Bit 1 (LSB)'],
        ['GND', 'GND', 'Ground (0V, Pin 12!)'], ['C0', 'IN', 'Carry In'], ['C4', 'OUT', 'Carry Out'],
        ['S4', 'OUT', 'Sum Bit 4 (MSB)'], ['B4', 'IN', 'Operand B Bit 4 (MSB)']
      ]),
      eval(r) {
        const a = (r(1) << 3) | (r(3) << 2) | (r(8) << 1) | r(10);
        const b = (r(16) << 3) | (r(4) << 2) | (r(7) << 1) | r(11);
        const sum = a + b + r(13);
        return { 9: sum & 1, 6: (sum >> 1) & 1, 2: (sum >> 2) & 1, 15: (sum >> 3) & 1, 14: (sum >> 4) & 1 };
      }
    },

    '74283': {
      id: '74283', fullName: 'SN74LS283N', title: '4-Bit Binary Full Adder (Fast Carry)', short: '4-BIT ADD-FC',
      pinsCount: 16, core: false, category: 'arith', vccPin: 16, gndPin: 8,
      equation: '(C4, S4..S1) = A4..A1 + B4..B1 + C0',
      summary: '4-bit binary full adder with internal carry lookahead and standard corner power pins (Pin 16 = VCC, Pin 8 = GND).',
      truthTable: { headers: ['Inputs', 'Result'], rows: [['A[4:1] + B[4:1] + C0', 'S4 S3 S2 S1 & Carry C4']] },
      pins: makePins([
        ['S2', 'OUT', 'Sum Bit 2'], ['B2', 'IN', 'Operand B Bit 2'], ['A2', 'IN', 'Operand A Bit 2'], ['S1', 'OUT', 'Sum Bit 1 (LSB)'],
        ['A1', 'IN', 'Operand A Bit 1 (LSB)'], ['B1', 'IN', 'Operand B Bit 1 (LSB)'], ['C0', 'IN', 'Carry In'], ['GND', 'GND', 'Ground (0V)'],
        ['C4', 'OUT', 'Carry Out'], ['S4', 'OUT', 'Sum Bit 4 (MSB)'], ['B4', 'IN', 'Operand B Bit 4 (MSB)'], ['A4', 'IN', 'Operand A Bit 4 (MSB)'],
        ['S3', 'OUT', 'Sum Bit 3'], ['A3', 'IN', 'Operand A Bit 3'], ['B3', 'IN', 'Operand B Bit 3'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const a = (r(12) << 3) | (r(14) << 2) | (r(3) << 1) | r(5);
        const b = (r(11) << 3) | (r(15) << 2) | (r(2) << 1) | r(6);
        const sum = a + b + r(7);
        return { 4: sum & 1, 1: (sum >> 1) & 1, 13: (sum >> 2) & 1, 10: (sum >> 3) & 1, 9: (sum >> 4) & 1 };
      }
    },

    '7485': {
      id: '7485', fullName: 'SN74LS85N', title: '4-Bit Magnitude Comparator', short: '4-BIT COMP',
      pinsCount: 16, core: false, category: 'arith', vccPin: 16, gndPin: 8,
      equation: 'Compares A[3:0] vs B[3:0]',
      summary: 'Compares two 4-bit numbers A and B. Outputs HIGH on A>B, A=B, or A<B. For standalone use, tie I(A=B) to +5V.',
      truthTable: { headers: ['Condition', 'A>B', 'A=B', 'A<B'], rows: [['A > B', '1', '0', '0'], ['A < B', '0', '0', '1'], ['A == B', 'I>', 'I=', 'I<']] },
      pins: makePins([
        ['B3', 'IN', 'B Bit 3 (MSB)'], ['I(A<B)', 'IN', 'Cascade A<B'], ['I(A=B)', 'IN', 'Cascade A=B (+5V)'], ['I(A>B)', 'IN', 'Cascade A>B'],
        ['O(A>B)', 'OUT', 'Output A > B'], ['O(A=B)', 'OUT', 'Output A = B'], ['O(A<B)', 'OUT', 'Output A < B'], ['GND', 'GND', 'Ground (0V)'],
        ['B0', 'IN', 'B Bit 0 (LSB)'], ['A0', 'IN', 'A Bit 0 (LSB)'], ['B1', 'IN', 'B Bit 1'], ['A1', 'IN', 'A Bit 1'],
        ['A2', 'IN', 'A Bit 2'], ['B2', 'IN', 'B Bit 2'], ['A3', 'IN', 'A Bit 3 (MSB)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r, raw) {
        const a = (r(15) << 3) | (r(13) << 2) | (r(12) << 1) | r(10);
        const b = (r(1) << 3) | (r(14) << 2) | (r(11) << 1) | r(9);
        if (a > b) return { 5: 1, 6: 0, 7: 0 };
        if (a < b) return { 5: 0, 6: 0, 7: 1 };
        const ieq = raw(3) === null ? 1 : r(3);
        const igt = r(4), ilt = r(2);
        if (ieq) return { 5: 0, 6: 1, 7: 0 };
        if (igt && ilt) return { 5: 0, 6: 0, 7: 0 };
        if (!igt && !ilt) return { 5: 1, 6: 0, 7: 1 };
        return { 5: igt, 6: 0, 7: ilt };
      }
    },

    '7475': {
      id: '7475', fullName: 'SN74LS75N', title: '4-Bit Bistable D Latch', short: 'QUAD D-LATCH',
      pinsCount: 16, core: false, category: 'seq', vccPin: 5, gndPin: 12, sequential: true,
      equation: 'When C=1: Q=D (Transparent); When C=0: Q=Hold',
      summary: 'Four level-sensitive transparent D latches in two gated pairs (1C/2C on Pin 13, 3C/4C on Pin 4). Non-standard power: Pin 5 = VCC, Pin 12 = GND!',
      truthTable: { headers: ['Enable C', 'D', 'Q', 'Q\''], rows: [['1', '0', '0', '1'], ['1', '1', '1', '0'], ['0', 'X', 'Q0 (Hold)', 'Q0\'']] },
      pins: makePins([
        ['1Q\'', 'OUT', 'Latch 1 Output Q\''], ['1D', 'IN', 'Latch 1 Data Input'], ['2D', 'IN', 'Latch 2 Data Input'],
        ['3C,4C', 'EN', 'Enable for Latches 3 & 4 (Active-HIGH)'], ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'],
        ['3D', 'IN', 'Latch 3 Data Input'], ['4D', 'IN', 'Latch 4 Data Input'], ['4Q\'', 'OUT', 'Latch 4 Output Q\''],
        ['4Q', 'OUT', 'Latch 4 Output Q'], ['3Q', 'OUT', 'Latch 3 Output Q'], ['3Q\'', 'OUT', 'Latch 3 Output Q\''],
        ['GND', 'GND', 'Ground (0V, Pin 12!)'], ['1C,2C', 'EN', 'Enable for Latches 1 & 2 (Active-HIGH)'],
        ['2Q\'', 'OUT', 'Latch 2 Output Q\''], ['2Q', 'OUT', 'Latch 2 Output Q'], ['1Q', 'OUT', 'Latch 1 Output Q']
      ]),
      initMem() { return { q1: 0, q2: 0, q3: 0, q4: 0 }; },
      eval(r, raw, mem) {
        if (r(13) === 1) { mem.q1 = r(2); mem.q2 = r(3); }
        if (r(4) === 1) { mem.q3 = r(6); mem.q4 = r(7); }
        return {
          16: mem.q1, 1: mem.q1 ? 0 : 1,
          15: mem.q2, 14: mem.q2 ? 0 : 1,
          10: mem.q3, 11: mem.q3 ? 0 : 1,
          9: mem.q4, 8: mem.q4 ? 0 : 1
        };
      }
    },

    '7474': {
      id: '7474', fullName: 'SN74LS74AN', title: 'Dual D-Type Flip-Flop', short: 'DUAL D-FF',
      pinsCount: 14, core: false, category: 'seq', vccPin: 14, gndPin: 7, sequential: true,
      equation: 'Q(next) = D on Rising Edge CLK',
      summary: 'Two positive-edge-triggered D flip-flops with Active-LOW Preset (PRE\') and Clear (CLR\'). Connect CLK to Positive Pulse switch.',
      truthTable: { headers: ['PRE\' CLR\'', 'CLK', 'D', 'Q'], rows: [['0 1', 'X', 'X', '1 (Set)'], ['1 0', 'X', 'X', '0 (Reset)'], ['1 1', 'Rising', '0', '0'], ['1 1', 'Rising', '1', '1']] },
      pins: makePins([
        ['1CLR\'', 'EN', 'FF1 Active-LOW Clear (+5V normal)'], ['1D', 'IN', 'FF1 Data Input'], ['1CLK', 'CLK', 'FF1 Clock (Rising Edge)'],
        ['1PRE\'', 'EN', 'FF1 Active-LOW Preset (+5V normal)'], ['1Q', 'OUT', 'FF1 Output Q'], ['1Q\'', 'OUT', 'FF1 Output Q\''],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Q\'', 'OUT', 'FF2 Output Q\''], ['2Q', 'OUT', 'FF2 Output Q'], ['2PRE\'', 'EN', 'FF2 Active-LOW Preset'],
        ['2CLK', 'CLK', 'FF2 Clock (Rising Edge)'], ['2D', 'IN', 'FF2 Data Input'], ['2CLR\'', 'EN', 'FF2 Active-LOW Clear'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { q1: 0, q2: 0, prevClk1: null, prevClk2: null }; },
      eval(r, raw, mem) {
        const pre1 = raw(4) === null ? 1 : r(4), clr1 = raw(1) === null ? 1 : r(1), clk1 = r(3);
        let q1 = mem.q1, qb1 = q1 ? 0 : 1;
        if (pre1 === 0 && clr1 === 0) { q1 = 1; qb1 = 1; }
        else if (pre1 === 0) { q1 = 1; qb1 = 0; }
        else if (clr1 === 0) { q1 = 0; qb1 = 1; }
        else if (mem.prevClk1 === 0 && clk1 === 1) { q1 = r(2); qb1 = q1 ? 0 : 1; }
        mem.q1 = q1; mem.prevClk1 = clk1;

        const pre2 = raw(10) === null ? 1 : r(10), clr2 = raw(13) === null ? 1 : r(13), clk2 = r(11);
        let q2 = mem.q2, qb2 = q2 ? 0 : 1;
        if (pre2 === 0 && clr2 === 0) { q2 = 1; qb2 = 1; }
        else if (pre2 === 0) { q2 = 1; qb2 = 0; }
        else if (clr2 === 0) { q2 = 0; qb2 = 1; }
        else if (mem.prevClk2 === 0 && clk2 === 1) { q2 = r(12); qb2 = q2 ? 0 : 1; }
        mem.q2 = q2; mem.prevClk2 = clk2;
        return { 5: q1, 6: qb1, 9: q2, 8: qb2 };
      }
    },

    '7473': {
      id: '7473', fullName: 'SN74LS73AN', title: 'Dual J-K Flip-Flop with Clear', short: 'DUAL JK-CLR',
      pinsCount: 14, core: false, category: 'seq', vccPin: 4, gndPin: 11, sequential: true,
      equation: '00:Hold, 01:0, 10:1, 11:Toggle (Falling CLK)',
      summary: 'Two negative-edge-triggered J-K flip-flops with Active-LOW Clear (CLR\'). Non-standard power: Pin 4 = VCC, Pin 11 = GND!',
      truthTable: { headers: ['CLR\'', 'CLK', 'J K', 'Q(next)'], rows: [['0', 'X', 'X X', '0 (Clear)'], ['1', 'Falling', '0 0', 'Q (Hold)'], ['1', 'Falling', '0 1', '0'], ['1', 'Falling', '1 0', '1'], ['1', 'Falling', '1 1', 'Q\' (Toggle)']] },
      pins: makePins([
        ['1CLK', 'CLK', 'FF1 Clock (Falling Edge)'], ['1CLR\'', 'EN', 'FF1 Active-LOW Clear (+5V normal)'], ['1K', 'IN', 'FF1 K Input'],
        ['VCC', 'VCC', '+5V Power Supply (Pin 4!)'], ['2CLK', 'CLK', 'FF2 Clock (Falling Edge)'], ['2CLR\'', 'EN', 'FF2 Active-LOW Clear'],
        ['2J', 'IN', 'FF2 J Input'], ['2Q\'', 'OUT', 'FF2 Output Q\''], ['2Q', 'OUT', 'FF2 Output Q'], ['2K', 'IN', 'FF2 K Input'],
        ['GND', 'GND', 'Ground (0V, Pin 11!)'], ['1Q', 'OUT', 'FF1 Output Q'], ['1Q\'', 'OUT', 'FF1 Output Q\''], ['1J', 'IN', 'FF1 J Input']
      ]),
      initMem() { return { q1: 0, q2: 0, prevClk1: null, prevClk2: null }; },
      eval(r, raw, mem) {
        function stepJK(clr, clk, prevClk, j, k, q) {
          let nq = q;
          if (clr === 0) return [0, 1];
          if (prevClk === 1 && clk === 0) {
            if (j === 0 && k === 1) nq = 0;
            else if (j === 1 && k === 0) nq = 1;
            else if (j === 1 && k === 1) nq = q ? 0 : 1;
          }
          return [nq, nq ? 0 : 1];
        }
        const clr1 = raw(2) === null ? 1 : r(2), clk1 = r(1);
        const [q1, qb1] = stepJK(clr1, clk1, mem.prevClk1, r(14), r(3), mem.q1);
        mem.q1 = q1; mem.prevClk1 = clk1;

        const clr2 = raw(6) === null ? 1 : r(6), clk2 = r(5);
        const [q2, qb2] = stepJK(clr2, clk2, mem.prevClk2, r(7), r(10), mem.q2);
        mem.q2 = q2; mem.prevClk2 = clk2;
        return { 12: q1, 13: qb1, 9: q2, 8: qb2 };
      }
    },

    '7476': {
      id: '7476', fullName: 'SN74LS76AN', title: 'Dual J-K Flip-Flop', short: 'DUAL JK-FF',
      pinsCount: 16, core: false, category: 'seq', vccPin: 5, gndPin: 13, sequential: true,
      equation: '00:Hold, 01:0, 10:1, 11:Toggle (Falling CLK)',
      summary: 'Two negative-edge-triggered J-K flip-flops with Active-LOW Preset & Clear. Note: Pin 5 = VCC, Pin 13 = GND!',
      truthTable: { headers: ['J K', 'Falling CLK', 'Q(next)'], rows: [['0 0', 'Falling', 'Q (Hold)'], ['0 1', 'Falling', '0 (Reset)'], ['1 0', 'Falling', '1 (Set)'], ['1 1', 'Falling', 'Q\' (Toggle)']] },
      pins: makePins([
        ['1CLK', 'CLK', 'FF1 Clock (Falling Edge)'], ['1PRE\'', 'EN', 'FF1 Active-LOW Preset'], ['1CLR\'', 'EN', 'FF1 Active-LOW Clear'],
        ['1J', 'IN', 'FF1 J Input'], ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'],
        ['2CLK', 'CLK', 'FF2 Clock (Falling Edge)'], ['2PRE\'', 'EN', 'FF2 Active-LOW Preset'], ['2CLR\'', 'EN', 'FF2 Active-LOW Clear'],
        ['2J', 'IN', 'FF2 J Input'], ['2Q\'', 'OUT', 'FF2 Output Q\''], ['2Q', 'OUT', 'FF2 Output Q'], ['2K', 'IN', 'FF2 K Input'],
        ['GND', 'GND', 'Ground (0V, Pin 13!)'], ['1Q\'', 'OUT', 'FF1 Output Q\''], ['1Q', 'OUT', 'FF1 Output Q'], ['1K', 'IN', 'FF1 K Input']
      ]),
      initMem() { return { q1: 0, q2: 0, prevClk1: null, prevClk2: null }; },
      eval(r, raw, mem) {
        function stepJK(pre, clr, clk, prevClk, j, k, q) {
          let nq = q, nqb = q ? 0 : 1;
          if (pre === 0 && clr === 0) return [1, 1];
          if (pre === 0) return [1, 0];
          if (clr === 0) return [0, 1];
          if (prevClk === 1 && clk === 0) {
            if (j === 0 && k === 1) nq = 0;
            else if (j === 1 && k === 0) nq = 1;
            else if (j === 1 && k === 1) nq = q ? 0 : 1;
            nqb = nq ? 0 : 1;
          }
          return [nq, nqb];
        }
        const pre1 = raw(2) === null ? 1 : r(2), clr1 = raw(3) === null ? 1 : r(3), clk1 = r(1);
        const [q1, qb1] = stepJK(pre1, clr1, clk1, mem.prevClk1, r(4), r(16), mem.q1);
        mem.q1 = q1; mem.prevClk1 = clk1;

        const pre2 = raw(7) === null ? 1 : r(7), clr2 = raw(8) === null ? 1 : r(8), clk2 = r(6);
        const [q2, qb2] = stepJK(pre2, clr2, clk2, mem.prevClk2, r(9), r(12), mem.q2);
        mem.q2 = q2; mem.prevClk2 = clk2;
        return { 15: q1, 14: qb1, 11: q2, 10: qb2 };
      }
    },

    '74107': {
      id: '74107', fullName: 'SN74LS107AN', title: 'Dual J-K Flip-Flop (Std Power)', short: 'DUAL JK-107',
      pinsCount: 14, core: false, category: 'seq', vccPin: 14, gndPin: 7, sequential: true,
      equation: '00:Hold, 01:0, 10:1, 11:Toggle (Falling CLK)',
      summary: 'Two negative-edge-triggered J-K flip-flops with Active-LOW Clear and standard corner power pins (Pin 14 = VCC, Pin 7 = GND).',
      truthTable: { headers: ['CLR\'', 'CLK', 'J K', 'Q(next)'], rows: [['0', 'X', 'X X', '0'], ['1', 'Falling', '0 0', 'Q'], ['1', 'Falling', '0 1', '0'], ['1', 'Falling', '1 0', '1'], ['1', 'Falling', '1 1', 'Q\'']] },
      pins: makePins([
        ['1J', 'IN', 'FF1 J Input'], ['1Q\'', 'OUT', 'FF1 Output Q\''], ['1Q', 'OUT', 'FF1 Output Q'], ['1K', 'IN', 'FF1 K Input'],
        ['2Q', 'OUT', 'FF2 Output Q'], ['2Q\'', 'OUT', 'FF2 Output Q\''], ['GND', 'GND', 'Ground (0V)'],
        ['2J', 'IN', 'FF2 J Input'], ['2CLK', 'CLK', 'FF2 Clock (Falling Edge)'], ['2CLR\'', 'EN', 'FF2 Active-LOW Clear'],
        ['2K', 'IN', 'FF2 K Input'], ['1CLK', 'CLK', 'FF1 Clock (Falling Edge)'], ['1CLR\'', 'EN', 'FF1 Active-LOW Clear'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { q1: 0, q2: 0, prevClk1: null, prevClk2: null }; },
      eval(r, raw, mem) {
        function stepJK(clr, clk, prevClk, j, k, q) {
          let nq = q;
          if (clr === 0) return [0, 1];
          if (prevClk === 1 && clk === 0) {
            if (j === 0 && k === 1) nq = 0;
            else if (j === 1 && k === 0) nq = 1;
            else if (j === 1 && k === 1) nq = q ? 0 : 1;
          }
          return [nq, nq ? 0 : 1];
        }
        const clr1 = raw(13) === null ? 1 : r(13), clk1 = r(12);
        const [q1, qb1] = stepJK(clr1, clk1, mem.prevClk1, r(1), r(4), mem.q1);
        mem.q1 = q1; mem.prevClk1 = clk1;

        const clr2 = raw(10) === null ? 1 : r(10), clk2 = r(9);
        const [q2, qb2] = stepJK(clr2, clk2, mem.prevClk2, r(8), r(11), mem.q2);
        mem.q2 = q2; mem.prevClk2 = clk2;
        return { 3: q1, 2: qb1, 5: q2, 6: qb2 };
      }
    },

    '74112': {
      id: '74112', fullName: 'SN74LS112AN', title: 'Dual J-K Flip-Flop (PRE/CLR)', short: 'DUAL JK-112',
      pinsCount: 16, core: false, category: 'seq', vccPin: 16, gndPin: 8, sequential: true,
      equation: '00:Hold, 01:0, 10:1, 11:Toggle (Falling CLK)',
      summary: 'Two negative-edge-triggered J-K flip-flops with Preset, Clear, and standard corner power pins (Pin 16 = VCC, Pin 8 = GND).',
      truthTable: { headers: ['PRE\' CLR\'', 'CLK', 'J K', 'Q(next)'], rows: [['0 1', 'X', 'X X', '1'], ['1 0', 'X', 'X X', '0'], ['1 1', 'Falling', '1 1', 'Toggle']] },
      pins: makePins([
        ['1CLK', 'CLK', 'FF1 Clock (Falling Edge)'], ['1K', 'IN', 'FF1 K Input'], ['1J', 'IN', 'FF1 J Input'], ['1PRE\'', 'EN', 'FF1 Active-LOW Preset'],
        ['1Q', 'OUT', 'FF1 Output Q'], ['1Q\'', 'OUT', 'FF1 Output Q\''], ['2Q\'', 'OUT', 'FF2 Output Q\''], ['GND', 'GND', 'Ground (0V)'],
        ['2Q', 'OUT', 'FF2 Output Q'], ['2PRE\'', 'EN', 'FF2 Active-LOW Preset'], ['2J', 'IN', 'FF2 J Input'], ['2K', 'IN', 'FF2 K Input'],
        ['2CLK', 'CLK', 'FF2 Clock (Falling Edge)'], ['2CLR\'', 'EN', 'FF2 Active-LOW Clear'], ['1CLR\'', 'EN', 'FF1 Active-LOW Clear'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { q1: 0, q2: 0, prevClk1: null, prevClk2: null }; },
      eval(r, raw, mem) {
        function stepJK(pre, clr, clk, prevClk, j, k, q) {
          let nq = q;
          if (pre === 0 && clr === 0) return [1, 1];
          if (pre === 0) return [1, 0];
          if (clr === 0) return [0, 1];
          if (prevClk === 1 && clk === 0) {
            if (j === 0 && k === 1) nq = 0;
            else if (j === 1 && k === 0) nq = 1;
            else if (j === 1 && k === 1) nq = q ? 0 : 1;
          }
          return [nq, nq ? 0 : 1];
        }
        const pre1 = raw(4) === null ? 1 : r(4), clr1 = raw(15) === null ? 1 : r(15), clk1 = r(1);
        const [q1, qb1] = stepJK(pre1, clr1, clk1, mem.prevClk1, r(3), r(2), mem.q1);
        mem.q1 = q1; mem.prevClk1 = clk1;

        const pre2 = raw(10) === null ? 1 : r(10), clr2 = raw(14) === null ? 1 : r(14), clk2 = r(13);
        const [q2, qb2] = stepJK(pre2, clr2, clk2, mem.prevClk2, r(11), r(12), mem.q2);
        mem.q2 = q2; mem.prevClk2 = clk2;
        return { 5: q1, 6: qb1, 9: q2, 7: qb2 };
      }
    },

    '7490': {
      id: '7490', fullName: 'SN74LS90N', title: 'Decade Counter (Mod-10)', short: 'DECADE CNT',
      pinsCount: 14, core: false, category: 'seq', vccPin: 5, gndPin: 10, sequential: true,
      equation: 'Counts 0-9 (Wire QA->CKB for BCD)',
      summary: '4-bit asynchronous decade counter (Mod-2 + Mod-5). Wire QA (Pin 12) to CKB (Pin 1) and clock CKA (Pin 14) with Negative Pulse. Pin 5=VCC, Pin 10=GND!',
      truthTable: { headers: ['R0(1) R0(2)', 'R9(1) R9(2)', 'Count'], rows: [['1 1', '0 X', 'Reset 0000'], ['X X', '1 1', 'Set 1001 (9)'], ['0 X', '0 X', 'Count on Falling CK']] },
      pins: makePins([
        ['CKB', 'CLK', 'Mod-5 Clock (Falling Edge)'], ['R0(1)', 'IN', 'Reset-to-0 Input 1'], ['R0(2)', 'IN', 'Reset-to-0 Input 2'],
        ['NC', 'NC', 'No Connection'], ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'],
        ['R9(1)', 'IN', 'Set-to-9 Input 1'], ['R9(2)', 'IN', 'Set-to-9 Input 2'],
        ['QC', 'OUT', 'Bit 2 Output (4)'], ['QB', 'OUT', 'Bit 1 Output (2)'], ['GND', 'GND', 'Ground (0V, Pin 10!)'],
        ['QD', 'OUT', 'Bit 3 Output (8, MSB)'], ['QA', 'OUT', 'Bit 0 Output (1, LSB)'],
        ['NC', 'NC', 'No Connection'], ['CKA', 'CLK', 'Mod-2 Clock (Falling Edge)']
      ]),
      initMem() { return { qa: 0, mod5: 0, prevCka: null, prevCkb: null }; },
      eval(r, raw, mem) {
        const r0 = r(2) & r(3), r9 = r(6) & r(7);
        const cka = r(14), ckb = r(1);
        if (r9) { mem.qa = 1; mem.mod5 = 4; }
        else if (r0) { mem.qa = 0; mem.mod5 = 0; }
        else {
          if (mem.prevCka === 1 && cka === 0) mem.qa ^= 1;
          if (mem.prevCkb === 1 && ckb === 0) mem.mod5 = (mem.mod5 + 1) % 5;
        }
        mem.prevCka = cka; mem.prevCkb = ckb;
        return { 12: mem.qa, 9: mem.mod5 & 1, 8: (mem.mod5 >> 1) & 1, 11: (mem.mod5 >> 2) & 1 };
      }
    },

    '74161': {
      id: '74161', fullName: 'SN74LS161AN', title: '4-Bit Synchronous Binary Counter', short: 'SYNC 4B CNT',
      pinsCount: 16, core: false, category: 'seq', vccPin: 16, gndPin: 8, sequential: true,
      equation: 'Counts 0-15 synchronously on Rising CLK (RCO=1 at 15)',
      summary: '4-bit synchronous binary counter with async Active-LOW Clear (CLR\'), sync Active-LOW Load (LOAD\'), and count enables ENP & ENT.',
      truthTable: { headers: ['CLR\'', 'LOAD\'', 'ENP ENT', 'Action (Rising CLK)'], rows: [['0', 'X', 'X X', 'Async Clear 0000'], ['1', '0', 'X X', 'Sync Load D C B A'], ['1', '1', '1 1', 'Count Up (+1)'], ['1', '1', '0 X', 'Hold Count']] },
      pins: makePins([
        ['CLR\'', 'EN', 'Async Clear (Active-LOW, +5V normal)'], ['CLK', 'CLK', 'Clock (Rising Edge)'],
        ['A', 'IN', 'Parallel Data A (LSB)'], ['B', 'IN', 'Parallel Data B'], ['C', 'IN', 'Parallel Data C'], ['D', 'IN', 'Parallel Data D (MSB)'],
        ['ENP', 'EN', 'Count Enable P (+5V to count)'], ['GND', 'GND', 'Ground (0V)'],
        ['LOAD\'', 'EN', 'Sync Parallel Load (Active-LOW, +5V normal)'], ['ENT', 'EN', 'Count Enable T (+5V to count)'],
        ['QD', 'OUT', 'Count Bit 3 (MSB)'], ['QC', 'OUT', 'Count Bit 2'], ['QB', 'OUT', 'Count Bit 1'], ['QA', 'OUT', 'Count Bit 0 (LSB)'],
        ['RCO', 'OUT', 'Ripple Carry Out (HIGH at 15 & ENT=1)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { count: 0, prevClk: null }; },
      eval(r, raw, mem) {
        const clr = raw(1) === null ? 1 : r(1);
        const load = raw(9) === null ? 1 : r(9);
        const enp = raw(7) === null ? 1 : r(7);
        const ent = raw(10) === null ? 1 : r(10);
        const clk = r(2);
        if (clr === 0) {
          mem.count = 0;
        } else if (mem.prevClk === 0 && clk === 1) {
          if (load === 0) {
            mem.count = (r(6) << 3) | (r(5) << 2) | (r(4) << 1) | r(3);
          } else if (enp === 1 && ent === 1) {
            mem.count = (mem.count + 1) & 15;
          }
        }
        mem.prevClk = clk;
        const rco = (mem.count === 15 && ent === 1) ? 1 : 0;
        return {
          14: mem.count & 1, 13: (mem.count >> 1) & 1,
          12: (mem.count >> 2) & 1, 11: (mem.count >> 3) & 1,
          15: rco
        };
      }
    },

    '74193': {
      id: '74193', fullName: 'SN74LS193N', title: '4-Bit Synchronous Up/Down Counter', short: 'UP/DOWN CNT',
      pinsCount: 16, core: false, category: 'seq', vccPin: 16, gndPin: 8, sequential: true,
      equation: 'Rising UP -> Count+1; Rising DOWN -> Count-1',
      summary: '4-bit synchronous binary Up/Down counter with separate UP/DOWN clocks, async Active-HIGH Clear (Pin 14), and async Active-LOW Load (Pin 11).',
      truthTable: { headers: ['CLR', 'LOAD\'', 'UP', 'DOWN', 'Action'], rows: [['1', 'X', 'X', 'X', 'Clear 0000'], ['0', '0', 'X', 'X', 'Load D C B A'], ['0', '1', 'Rising', '1', 'Count Up (+1)'], ['0', '1', '1', 'Rising', 'Count Down (-1)']] },
      pins: makePins([
        ['B', 'IN', 'Parallel Data B'], ['QB', 'OUT', 'Count Bit 1'], ['QA', 'OUT', 'Count Bit 0 (LSB)'],
        ['DOWN', 'CLK', 'Count Down Clock (Rising Edge, hold HIGH when counting up)'], ['UP', 'CLK', 'Count Up Clock (Rising Edge, hold HIGH when counting down)'],
        ['QC', 'OUT', 'Count Bit 2'], ['QD', 'OUT', 'Count Bit 3 (MSB)'], ['GND', 'GND', 'Ground (0V)'],
        ['D', 'IN', 'Parallel Data D (MSB)'], ['C', 'IN', 'Parallel Data C'], ['LOAD\'', 'EN', 'Async Load (Active-LOW, +5V normal)'],
        ['CO\'', 'OUT', 'Carry Out (Active-LOW at 15 & UP=0)'], ['BO\'', 'OUT', 'Borrow Out (Active-LOW at 0 & DOWN=0)'],
        ['CLR', 'EN', 'Async Clear (Active-HIGH, GND normal)'], ['A', 'IN', 'Parallel Data A (LSB)'], ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { count: 0, prevUp: null, prevDown: null }; },
      eval(r, raw, mem) {
        const clr = r(14);
        const load = raw(11) === null ? 1 : r(11);
        const up = raw(5) === null ? 1 : r(5);
        const down = raw(4) === null ? 1 : r(4);
        if (clr === 1) {
          mem.count = 0;
        } else if (load === 0) {
          mem.count = (r(9) << 3) | (r(10) << 2) | (r(1) << 1) | r(15);
        } else {
          if (mem.prevUp === 0 && up === 1 && down === 1) mem.count = (mem.count + 1) & 15;
          else if (mem.prevDown === 0 && down === 1 && up === 1) mem.count = (mem.count + 15) & 15;
        }
        mem.prevUp = up;
        mem.prevDown = down;
        const co = (mem.count === 15 && up === 0) ? 0 : 1;
        const bo = (mem.count === 0 && down === 0) ? 0 : 1;
        return {
          3: mem.count & 1, 2: (mem.count >> 1) & 1,
          6: (mem.count >> 2) & 1, 7: (mem.count >> 3) & 1,
          12: co, 13: bo
        };
      }
    },

    '74164': {
      id: '74164', fullName: 'SN74LS164N', title: '8-Bit SIPO Shift Register', short: '8B SIPO REG',
      pinsCount: 14, core: false, category: 'seq', vccPin: 14, gndPin: 7, sequential: true,
      equation: 'On Rising CLK: QA = A . B, QB = QA, ..., QH = QG',
      summary: '8-bit Serial-In Parallel-Out (SIPO) shift register with gated serial inputs (A AND B) and Active-LOW async Clear (CLR\').',
      truthTable: { headers: ['CLR\'', 'CLK', 'A B', 'QA', 'QB..QH'], rows: [['0', 'X', 'X X', '0', '0..0'], ['1', 'Rising', '1 1', '1', 'Shift Right'], ['1', 'Rising', '0 X', '0', 'Shift Right']] },
      pins: makePins([
        ['A', 'IN', 'Serial Data Input A'], ['B', 'IN', 'Serial Data Input B (ANDed with A)'],
        ['QA', 'OUT', 'Parallel Out QA (Bit 0)'], ['QB', 'OUT', 'Parallel Out QB (Bit 1)'],
        ['QC', 'OUT', 'Parallel Out QC (Bit 2)'], ['QD', 'OUT', 'Parallel Out QD (Bit 3)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['CLK', 'CLK', 'Clock (Rising Edge)'], ['CLR\'', 'EN', 'Async Clear (Active-LOW, +5V normal)'],
        ['QE', 'OUT', 'Parallel Out QE (Bit 4)'], ['QF', 'OUT', 'Parallel Out QF (Bit 5)'],
        ['QG', 'OUT', 'Parallel Out QG (Bit 6)'], ['QH', 'OUT', 'Parallel Out QH (Bit 7)'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { reg: 0, prevClk: null }; },
      eval(r, raw, mem) {
        const clr = raw(9) === null ? 1 : r(9);
        const clk = r(8);
        if (clr === 0) {
          mem.reg = 0;
        } else if (mem.prevClk === 0 && clk === 1) {
          const din = (r(1) & r(2)) ? 1 : 0;
          mem.reg = ((mem.reg << 1) | din) & 0xFF;
        }
        mem.prevClk = clk;
        return {
          3: (mem.reg >> 0) & 1, 4: (mem.reg >> 1) & 1, 5: (mem.reg >> 2) & 1, 6: (mem.reg >> 3) & 1,
          10: (mem.reg >> 4) & 1, 11: (mem.reg >> 5) & 1, 12: (mem.reg >> 6) & 1, 13: (mem.reg >> 7) & 1
        };
      }
    },

    '74194': {
      id: '74194', fullName: 'SN74LS194AN', title: '4-Bit Universal Shift Register', short: 'UNIV SHIFT',
      pinsCount: 16, core: false, category: 'seq', vccPin: 16, gndPin: 8, sequential: true,
      equation: 'S1 S0: 00=Hold, 01=Shift Right, 10=Shift Left, 11=Parallel Load',
      summary: '4-bit bidirectional universal shift register supporting SISO, SIPO, PISO, and PIPO modes via S1 and S0 on Rising CLK.',
      truthTable: { headers: ['CLR\'', 'S1 S0', 'CLK', 'Mode'], rows: [['0', 'X X', 'X', 'Async Clear 0000'], ['1', '0 0', 'Rising', 'Hold'], ['1', '0 1', 'Rising', 'Shift Right (SR->QA..QD)'], ['1', '1 0', 'Rising', 'Shift Left (SL->QD..QA)'], ['1', '1 1', 'Rising', 'Parallel Load A B C D']] },
      pins: makePins([
        ['CLR\'', 'EN', 'Async Clear (Active-LOW, +5V normal)'], ['SR', 'IN', 'Shift-Right Serial Input'],
        ['A', 'IN', 'Parallel Data Input A'], ['B', 'IN', 'Parallel Data Input B'], ['C', 'IN', 'Parallel Data Input C'], ['D', 'IN', 'Parallel Data Input D'],
        ['SL', 'IN', 'Shift-Left Serial Input'], ['GND', 'GND', 'Ground (0V)'],
        ['S0', 'IN', 'Mode Select S0'], ['S1', 'IN', 'Mode Select S1'], ['CLK', 'CLK', 'Clock (Rising Edge)'],
        ['QD', 'OUT', 'Parallel Out QD'], ['QC', 'OUT', 'Parallel Out QC'], ['QB', 'OUT', 'Parallel Out QB'], ['QA', 'OUT', 'Parallel Out QA'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      initMem() { return { qa: 0, qb: 0, qc: 0, qd: 0, prevClk: null }; },
      eval(r, raw, mem) {
        const clr = raw(1) === null ? 1 : r(1);
        const clk = r(11);
        if (clr === 0) {
          mem.qa = 0; mem.qb = 0; mem.qc = 0; mem.qd = 0;
        } else if (mem.prevClk === 0 && clk === 1) {
          const mode = (r(10) << 1) | r(9);
          if (mode === 1) {
            mem.qd = mem.qc; mem.qc = mem.qb; mem.qb = mem.qa; mem.qa = r(2);
          } else if (mode === 2) {
            mem.qa = mem.qb; mem.qb = mem.qc; mem.qc = mem.qd; mem.qd = r(7);
          } else if (mode === 3) {
            mem.qa = r(3); mem.qb = r(4); mem.qc = r(5); mem.qd = r(6);
          }
        }
        mem.prevClk = clk;
        return { 15: mem.qa, 14: mem.qb, 13: mem.qc, 12: mem.qd };
      }
    }
  };

  const IC_ORDER = [
    '7400', '7402', '7404', '7408', '7432', '74151', '74153', '74138',
    '7486', '74266', '7410', '7411', '7420', '7427',
    '74157', '74139', '74155', '7442', '74148', '7447',
    '7483', '74283', '7485',
    '7475', '7474', '7473', '7476', '74107', '74112',
    '7490', '74161', '74193', '74164', '74194'
  ];

  DLD.IC_LIBRARY = IC_LIBRARY;
  DLD.IC_ORDER = IC_ORDER;
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
