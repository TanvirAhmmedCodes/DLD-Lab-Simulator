/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Complete Datasheet-Accurate 74xx IC Library (22 ICs)
 * Author: MD Tanvir Ahmmed (CSE Department, BUBT)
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
      equation: 'Y = (A · B)̄',
      summary: 'Four independent 2-input NAND gates. Universal gate capable of implementing any Boolean function.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '1'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A·1B)̄'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A·2B)̄'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A·3B)̄'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A·4B)̄'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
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
      equation: 'Y = (A + B)̄',
      summary: 'Four independent 2-input NOR gates. Note: outputs are on pins 1, 4, 10, 13 (reversed from 7400/7408).',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '1'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '0']] },
      pins: makePins([
        ['1Y', 'OUT', 'Gate 1 Output (1A+1B)̄'], ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'],
        ['2Y', 'OUT', 'Gate 2 Output (2A+2B)̄'], ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'], ['3Y', 'OUT', 'Gate 3 Output (3A+3B)̄'],
        ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'], ['4Y', 'OUT', 'Gate 4 Output (4A+4B)̄'],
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
      equation: 'Y = Ā',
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
      equation: 'Y = A · B',
      summary: 'Four independent 2-input AND gates. Output is HIGH only when both inputs are HIGH.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '0'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '1']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A·1B)'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A·2B)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A·3B)'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A·4B)'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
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
      equation: 'Y = Ḡ · D[C·4 + B·2 + A], W = Ȳ',
      summary: 'Selects 1 of 8 data inputs (D0–D7) using 3 select lines (C, B, A). Active-LOW Strobe (Ḡ) must be connected to GND to enable.',
      truthTable: {
        headers: ['Ḡ', 'C B A', 'Y', 'W'],
        rows: [
          ['1', 'X X X', '0', '1'], ['0', '0 0 0', 'D0', 'D0̄'], ['0', '0 0 1', 'D1', 'D1̄'],
          ['0', '0 1 0', 'D2', 'D2̄'], ['0', '0 1 1', 'D3', 'D3̄'], ['0', '1 0 0', 'D4', 'D4̄'],
          ['0', '1 0 1', 'D5', 'D5̄'], ['0', '1 1 0', 'D6', 'D6̄'], ['0', '1 1 1', 'D7', 'D7̄']
        ]
      },
      pins: makePins([
        ['D3', 'IN', 'Data Input 3'], ['D2', 'IN', 'Data Input 2'], ['D1', 'IN', 'Data Input 1'], ['D0', 'IN', 'Data Input 0'],
        ['Y', 'OUT', 'Multiplexer Output'], ['W (Ȳ)', 'OUT', 'Complementary Output'],
        ['Ḡ', 'EN', 'Active-LOW Strobe/Enable (Connect to GND)'], ['GND', 'GND', 'Ground (0V)'],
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
      equation: '1Y = 1Ḡ·1C[B·2+A], 2Y = 2Ḡ·2C[B·2+A]',
      summary: 'Two independent 4-to-1 multiplexers sharing select lines B (MSB) and A (LSB), with separate Active-LOW enables (1Ḡ, 2Ḡ).',
      truthTable: { headers: ['Ḡ', 'B A', 'Y'], rows: [['1', 'X X', '0'], ['0', '0 0', 'C0'], ['0', '0 1', 'C1'], ['0', '1 0', 'C2'], ['0', '1 1', 'C3']] },
      pins: makePins([
        ['1Ḡ', 'EN', 'MUX 1 Active-LOW Enable (GND)'], ['B (S1)', 'IN', 'Shared Select B (MSB)'],
        ['1C3', 'IN', 'MUX 1 Data 3'], ['1C2', 'IN', 'MUX 1 Data 2'], ['1C1', 'IN', 'MUX 1 Data 1'], ['1C0', 'IN', 'MUX 1 Data 0'],
        ['1Y', 'OUT', 'MUX 1 Output'], ['GND', 'GND', 'Ground (0V)'],
        ['2Y', 'OUT', 'MUX 2 Output'],
        ['2C0', 'IN', 'MUX 2 Data 0'], ['2C1', 'IN', 'MUX 2 Data 1'], ['2C2', 'IN', 'MUX 2 Data 2'], ['2C3', 'IN', 'MUX 2 Data 3'],
        ['A (S0)', 'IN', 'Shared Select A (LSB)'], ['2Ḡ', 'EN', 'MUX 2 Active-LOW Enable (GND)'],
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

    '74138': {
      id: '74138', fullName: 'SN74LS138N', title: '3-to-8 Line Decoder / Demux', short: '3:8 DECODER',
      pinsCount: 16, core: true, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Yk̄ = 0 iff (G1=1, G2Ā=0, G2B̄=0, CBA=k)',
      summary: 'Decodes 3-bit input (C,B,A) into 8 Active-LOW outputs (Y0̄–Y7̄). Requires G1=+5V and G2Ā=G2B̄=GND to enable.',
      truthTable: {
        headers: ['G1 G2Ā G2B̄', 'C B A', 'Active LOW'],
        rows: [
          ['0 X X', 'X X X', 'None (All 1)'], ['1 0 0', '0 0 0', 'Y0̄ = 0'], ['1 0 0', '0 0 1', 'Y1̄ = 0'],
          ['1 0 0', '0 1 0', 'Y2̄ = 0'], ['1 0 0', '0 1 1', 'Y3̄ = 0'], ['1 0 0', '1 0 0', 'Y4̄ = 0'],
          ['1 0 0', '1 0 1', 'Y5̄ = 0'], ['1 0 0', '1 1 0', 'Y6̄ = 0'], ['1 0 0', '1 1 1', 'Y7̄ = 0']
        ]
      },
      pins: makePins([
        ['A (S0)', 'IN', 'Select Input A (LSB)'], ['B (S1)', 'IN', 'Select Input B'], ['C (S2)', 'IN', 'Select Input C (MSB)'],
        ['G2Ā', 'EN', 'Active-LOW Enable 2A (GND)'], ['G2B̄', 'EN', 'Active-LOW Enable 2B (GND)'], ['G1', 'EN', 'Active-HIGH Enable 1 (+5V)'],
        ['Y7̄', 'OUT', 'Output 7 (Active-LOW)'], ['GND', 'GND', 'Ground (0V)'],
        ['Y6̄', 'OUT', 'Output 6 (Active-LOW)'], ['Y5̄', 'OUT', 'Output 5 (Active-LOW)'], ['Y4̄', 'OUT', 'Output 4 (Active-LOW)'],
        ['Y3̄', 'OUT', 'Output 3 (Active-LOW)'], ['Y2̄', 'OUT', 'Output 2 (Active-LOW)'], ['Y1̄', 'OUT', 'Output 1 (Active-LOW)'],
        ['Y0̄', 'OUT', 'Output 0 (Active-LOW)'], ['VCC', 'VCC', '+5V Power Supply']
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

    '7486': {
      id: '7486', fullName: 'SN74LS86N', title: 'Quad 2-Input XOR Gate', short: 'QUAD XOR',
      pinsCount: 14, core: false, category: 'gates', vccPin: 14, gndPin: 7,
      equation: 'Y = A ⊕ B',
      summary: 'Four independent 2-input Exclusive-OR gates. Essential for Half Adders, Full Adders, and Parity Checkers.',
      truthTable: { headers: ['A', 'B', 'Y'], rows: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']] },
      pins: makePins([
        ['1A', 'IN', 'Gate 1 Input A'], ['1B', 'IN', 'Gate 1 Input B'], ['1Y', 'OUT', 'Gate 1 Output (1A⊕1B)'],
        ['2A', 'IN', 'Gate 2 Input A'], ['2B', 'IN', 'Gate 2 Input B'], ['2Y', 'OUT', 'Gate 2 Output (2A⊕2B)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['3Y', 'OUT', 'Gate 3 Output (3A⊕3B)'], ['3A', 'IN', 'Gate 3 Input A'], ['3B', 'IN', 'Gate 3 Input B'],
        ['4Y', 'OUT', 'Gate 4 Output (4A⊕4B)'], ['4A', 'IN', 'Gate 4 Input A'], ['4B', 'IN', 'Gate 4 Input B'],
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
      equation: 'Y = (A ⊕ B)̄',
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
      equation: 'Y = (A · B · C)̄',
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
      equation: 'Y = A · B · C',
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
      equation: 'Y = (A · B · C · D)̄',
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
      equation: 'Y = (A + B + C)̄',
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

    '74139': {
      id: '74139', fullName: 'SN74LS139N', title: 'Dual 2-to-4 Line Decoder', short: 'DUAL 2:4 DEC',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Yk̄ = 0 iff (Ḡ=0 and BA=k)',
      summary: 'Two independent 2-to-4 decoders with Active-LOW enables (1Ḡ, 2Ḡ) and Active-LOW outputs.',
      truthTable: { headers: ['Ḡ', 'B A', 'Active LOW'], rows: [['1', 'X X', 'None'], ['0', '0 0', 'Y0̄ = 0'], ['0', '0 1', 'Y1̄ = 0'], ['0', '1 0', 'Y2̄ = 0'], ['0', '1 1', 'Y3̄ = 0']] },
      pins: makePins([
        ['1Ḡ', 'EN', 'Decoder 1 Active-LOW Enable'], ['1A', 'IN', 'Decoder 1 Select A (LSB)'], ['1B', 'IN', 'Decoder 1 Select B (MSB)'],
        ['1Y0̄', 'OUT', 'Dec 1 Output 0 (Low)'], ['1Y1̄', 'OUT', 'Dec 1 Output 1 (Low)'], ['1Y2̄', 'OUT', 'Dec 1 Output 2 (Low)'], ['1Y3̄', 'OUT', 'Dec 1 Output 3 (Low)'],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Y3̄', 'OUT', 'Dec 2 Output 3 (Low)'], ['2Y2̄', 'OUT', 'Dec 2 Output 2 (Low)'], ['2Y1̄', 'OUT', 'Dec 2 Output 1 (Low)'], ['2Y0̄', 'OUT', 'Dec 2 Output 0 (Low)'],
        ['2B', 'IN', 'Decoder 2 Select B (MSB)'], ['2A', 'IN', 'Decoder 2 Select A (LSB)'], ['2Ḡ', 'EN', 'Decoder 2 Active-LOW Enable'],
        ['VCC', 'VCC', '+5V Power Supply']
      ]),
      eval(r) {
        const res = { 4: 1, 5: 1, 6: 1, 7: 1, 9: 1, 10: 1, 11: 1, 12: 1 };
        if (r(1) === 0) { const i1 = (r(3) << 1) | r(2); res[[4, 5, 6, 7][i1]] = 0; }
        if (r(15) === 0) { const i2 = (r(13) << 1) | r(14); res[[12, 11, 10, 9][i2]] = 0; }
        return res;
      }
    },

    '7447': {
      id: '7447', fullName: 'SN74LS47N', title: 'BCD-to-7-Segment Decoder', short: 'BCD 7-SEG',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'BCD(D,C,B,A) → Active-LOW a–g',
      summary: 'Converts 4-bit BCD (D,C,B,A) to 7-segment display lines (a–g, Active-LOW). Keep LT̄ & BĪ HIGH (or open) for normal decode.',
      truthTable: { headers: ['Digit', 'D C B A', 'a b c d e f g (0=ON)'], rows: [['0', '0 0 0 0', '0 0 0 0 0 0 1'], ['1', '0 0 0 1', '1 0 0 1 1 1 1'], ['2', '0 0 1 0', '0 0 1 0 0 1 0'], ['3', '0 0 1 1', '0 0 0 0 1 1 0'], ['8', '1 0 0 0', '0 0 0 0 0 0 0']] },
      pins: makePins([
        ['B', 'IN', 'BCD Bit 1 (2¹)'], ['C', 'IN', 'BCD Bit 2 (2²)'], ['LT̄', 'EN', 'Lamp Test (Active-LOW)'],
        ['BI/RBŌ', 'EN', 'Blanking Input (Active-LOW)'], ['RBĪ', 'EN', 'Ripple Blanking Input'],
        ['D', 'IN', 'BCD Bit 3 (2³, MSB)'], ['A', 'IN', 'BCD Bit 0 (2⁰, LSB)'], ['GND', 'GND', 'Ground (0V)'],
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

    '7474': {
      id: '7474', fullName: 'SN74LS74AN', title: 'Dual D-Type Flip-Flop', short: 'DUAL D-FF',
      pinsCount: 14, core: false, category: 'arith', vccPin: 14, gndPin: 7, sequential: true,
      equation: 'Q(next) = D on ↑CLK',
      summary: 'Two positive-edge-triggered D flip-flops with Active-LOW Preset (PRĒ) and Clear (CLR̄). Connect CLK to Positive Pulse switch.',
      truthTable: { headers: ['PRĒ CLR̄', 'CLK', 'D', 'Q'], rows: [['0 1', 'X', 'X', '1 (Set)'], ['1 0', 'X', 'X', '0 (Reset)'], ['1 1', '↑', '0', '0'], ['1 1', '↑', '1', '1']] },
      pins: makePins([
        ['1CLR̄', 'EN', 'FF1 Active-LOW Clear (+5V normal)'], ['1D', 'IN', 'FF1 Data Input'], ['1CLK', 'CLK', 'FF1 Clock (↑ Rising Edge)'],
        ['1PRĒ', 'EN', 'FF1 Active-LOW Preset (+5V normal)'], ['1Q', 'OUT', 'FF1 Output Q'], ['1Q̄', 'OUT', 'FF1 Output Q̄'],
        ['GND', 'GND', 'Ground (0V)'],
        ['2Q̄', 'OUT', 'FF2 Output Q̄'], ['2Q', 'OUT', 'FF2 Output Q'], ['2PRĒ', 'EN', 'FF2 Active-LOW Preset'],
        ['2CLK', 'CLK', 'FF2 Clock (↑ Rising Edge)'], ['2D', 'IN', 'FF2 Data Input'], ['2CLR̄', 'EN', 'FF2 Active-LOW Clear'],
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

    '7476': {
      id: '7476', fullName: 'SN74LS76AN', title: 'Dual J-K Flip-Flop', short: 'DUAL JK-FF',
      pinsCount: 16, core: false, category: 'arith', vccPin: 5, gndPin: 13, sequential: true,
      equation: '00:Hold, 01:0, 10:1, 11:Toggle (↓CLK)',
      summary: 'Two negative-edge-triggered J-K flip-flops with Active-LOW Preset & Clear. Note: Pin 5 = VCC, Pin 13 = GND!',
      truthTable: { headers: ['J K', '↓CLK', 'Q(next)'], rows: [['0 0', '↓', 'Q (Hold)'], ['0 1', '↓', '0 (Reset)'], ['1 0', '↓', '1 (Set)'], ['1 1', '↓', 'Q̄ (Toggle)']] },
      pins: makePins([
        ['1CLK', 'CLK', 'FF1 Clock (↓ Falling Edge)'], ['1PRĒ', 'EN', 'FF1 Active-LOW Preset'], ['1CLR̄', 'EN', 'FF1 Active-LOW Clear'],
        ['1J', 'IN', 'FF1 J Input'], ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'],
        ['2CLK', 'CLK', 'FF2 Clock (↓ Falling Edge)'], ['2PRĒ', 'EN', 'FF2 Active-LOW Preset'], ['2CLR̄', 'EN', 'FF2 Active-LOW Clear'],
        ['2J', 'IN', 'FF2 J Input'], ['2Q̄', 'OUT', 'FF2 Output Q̄'], ['2Q', 'OUT', 'FF2 Output Q'], ['2K', 'IN', 'FF2 K Input'],
        ['GND', 'GND', 'Ground (0V, Pin 13!)'], ['1Q̄', 'OUT', 'FF1 Output Q̄'], ['1Q', 'OUT', 'FF1 Output Q'], ['1K', 'IN', 'FF1 K Input']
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

    '7490': {
      id: '7490', fullName: 'SN74LS90N', title: 'Decade Counter (Mod-10)', short: 'DECADE CNT',
      pinsCount: 14, core: false, category: 'arith', vccPin: 5, gndPin: 10, sequential: true,
      equation: 'Counts 0–9 (Wire QA→CKB for BCD)',
      summary: '4-bit asynchronous decade counter (Mod-2 + Mod-5). Wire QA (Pin 12) to CKB (Pin 1) and clock CKA (Pin 14) with Negative Pulse. Pin 5=VCC, Pin 10=GND!',
      truthTable: { headers: ['R0(1) R0(2)', 'R9(1) R9(2)', 'Count'], rows: [['1 1', '0 X', 'Reset 0000'], ['X X', '1 1', 'Set 1001 (9)'], ['0 X', '0 X', 'Count on ↓CK']] },
      pins: makePins([
        ['CKB', 'CLK', 'Mod-5 Clock (↓ Falling Edge)'], ['R0(1)', 'IN', 'Reset-to-0 Input 1'], ['R0(2)', 'IN', 'Reset-to-0 Input 2'],
        ['NC', 'NC', 'No Connection'], ['VCC', 'VCC', '+5V Power Supply (Pin 5!)'],
        ['R9(1)', 'IN', 'Set-to-9 Input 1'], ['R9(2)', 'IN', 'Set-to-9 Input 2'],
        ['QC', 'OUT', 'Bit 2 Output (4)'], ['QB', 'OUT', 'Bit 1 Output (2)'], ['GND', 'GND', 'Ground (0V, Pin 10!)'],
        ['QD', 'OUT', 'Bit 3 Output (8, MSB)'], ['QA', 'OUT', 'Bit 0 Output (1, LSB)'],
        ['NC', 'NC', 'No Connection'], ['CKA', 'CLK', 'Mod-2 Clock (↓ Falling Edge)']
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

    '74148': {
      id: '74148', fullName: 'SN74LS148N', title: '8-to-3 Line Priority Encoder', short: '8:3 ENCODER',
      pinsCount: 16, core: false, category: 'msi', vccPin: 16, gndPin: 8,
      equation: 'Active-LOW 8 inputs (0̄–7̄) → 3-bit A2̄ A1̄ A0̄',
      summary: '8-to-3 Octal-to-Binary Priority Encoder. Active-LOW inputs (0̄–7̄), Active-LOW Enable EĪ (connect to GND), and Active-LOW binary outputs (A2̄, A1̄, A0̄).',
      truthTable: { headers: ['EĪ', 'Highest LOW In', 'A2̄ A1̄ A0̄'], rows: [['1', 'X', '1 1 1'], ['0', '7̄=0', '0 0 0'], ['0', '6̄=0', '0 0 1'], ['0', '5̄=0', '0 1 0'], ['0', '4̄=0', '0 1 1'], ['0', '0̄=0', '1 1 1']] },
      pins: makePins([
        ['4̄', 'IN', 'Input 4 (Active-LOW)'], ['5̄', 'IN', 'Input 5 (Active-LOW)'], ['6̄', 'IN', 'Input 6 (Active-LOW)'], ['7̄', 'IN', 'Input 7 (Active-LOW, Highest)'],
        ['EĪ', 'EN', 'Enable Input (Active-LOW, GND)'], ['A2̄', 'OUT', 'Binary Output Bit 2 (Active-LOW)'], ['A1̄', 'OUT', 'Binary Output Bit 1 (Active-LOW)'], ['GND', 'GND', 'Ground (0V)'],
        ['A0̄', 'OUT', 'Binary Output Bit 0 (Active-LOW)'], ['0̄', 'IN', 'Input 0 (Active-LOW)'], ['1̄', 'IN', 'Input 1 (Active-LOW)'], ['2̄', 'IN', 'Input 2 (Active-LOW)'],
        ['3̄', 'IN', 'Input 3 (Active-LOW)'], ['GS̄', 'OUT', 'Group Signal (Active-LOW)'], ['EŌ', 'OUT', 'Enable Output (Active-LOW)'], ['VCC', 'VCC', '+5V Power Supply']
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
    }
  };

  const IC_ORDER = [
    '7400', '7402', '7404', '7408', '7432', '74151', '74153', '74138',
    '7486', '74266', '7410', '7411', '7420', '7427', '74139', '74148', '7447', '7483', '7485', '7474', '7476', '7490'
  ];

  DLD.IC_LIBRARY = IC_LIBRARY;
  DLD.IC_ORDER = IC_ORDER;
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
