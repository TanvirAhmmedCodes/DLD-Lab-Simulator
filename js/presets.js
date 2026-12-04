/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Built-In Lab Experiment Presets
 * Author: MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const LAB_PRESETS = [
    {
      id: 'starter_gates',
      name: 'Starter: 7408 AND + 7400 NAND',
      desc: 'Flip SW0 & SW1 to test AND (LED 0) and NAND (LED 1) side-by-side.',
      build() {
        return {
          powerOn: true,
          switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7408', S3: '7400', S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0', to: 'S2_P7',  color: '#334155' },
            { from: 'VCC_1', to: 'S3_P14', color: '#ef4444' },
            { from: 'GND_1', to: 'S3_P7',  color: '#334155' },
            { from: 'SW_0',  to: 'S2_P1',  color: '#facc15' },
            { from: 'SW_1',  to: 'S2_P2',  color: '#38bdf8' },
            { from: 'S2_P1', to: 'S3_P1',  color: '#facc15' },
            { from: 'S2_P2', to: 'S3_P2',  color: '#38bdf8' },
            { from: 'S2_P3', to: 'LED_0',  color: '#22c55e' },
            { from: 'S3_P3', to: 'LED_1',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'decoder_2x4',
      name: '2×4 Line Decoder (74139)',
      desc: 'SW0 (A) & SW1 (B) select active-LOW output Y0̄–Y3̄ on LEDs 0–3.',
      build() {
        return {
          powerOn: true,
          switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: { S1: '74139', S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0', to: 'S1_P8',  color: '#334155' },
            { from: 'GND_1', to: 'S1_P1',  color: '#334155' },
            { from: 'SW_0',  to: 'S1_P2',  color: '#facc15' },
            { from: 'SW_1',  to: 'S1_P3',  color: '#38bdf8' },
            { from: 'S1_P4', to: 'LED_0',  color: '#22c55e' },
            { from: 'S1_P5', to: 'LED_1',  color: '#22c55e' },
            { from: 'S1_P6', to: 'LED_2',  color: '#22c55e' },
            { from: 'S1_P7', to: 'LED_3',  color: '#22c55e' }
          ]
        };
      }
    },
    {
      id: 'decoder_74138',
      name: '3×8 Line Decoder (74138)',
      desc: 'SW0–SW2 select A,B,C. Watch Active-LOW Y0̄–Y7̄ on LEDs 0–7!',
      build() {
        return {
          powerOn: true,
          switches: [1, 0, 1, 0, 0, 0, 0, 0],
          sockets: { S1: '74138', S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',  to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0',  to: 'S1_P8',  color: '#334155' },
            { from: 'VCC_1',  to: 'S1_P6',  color: '#ef4444' },
            { from: 'GND_1',  to: 'S1_P4',  color: '#334155' },
            { from: 'GND_2',  to: 'S1_P5',  color: '#334155' },
            { from: 'SW_0',   to: 'S1_P1',  color: '#facc15' },
            { from: 'SW_1',   to: 'S1_P2',  color: '#38bdf8' },
            { from: 'SW_2',   to: 'S1_P3',  color: '#c084fc' },
            { from: 'S1_P15', to: 'LED_0',  color: '#22c55e' },
            { from: 'S1_P14', to: 'LED_1',  color: '#22c55e' },
            { from: 'S1_P13', to: 'LED_2',  color: '#22c55e' },
            { from: 'S1_P12', to: 'LED_3',  color: '#22c55e' },
            { from: 'S1_P11', to: 'LED_4',  color: '#fb923c' },
            { from: 'S1_P10', to: 'LED_5',  color: '#fb923c' },
            { from: 'S1_P9',  to: 'LED_6',  color: '#fb923c' },
            { from: 'S1_P7',  to: 'LED_7',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'octal_binary_encoder',
      name: 'Octal-to-Binary Encoder (8×3 using 2× 7432)',
      desc: 'Turn ON any switch SW0–SW7 (D0–D7) → 3-bit binary A0,A1,A2 on LEDs 0–2!',
      build() {
        return {
          powerOn: true,
          switches: [0, 0, 0, 0, 0, 1, 0, 0],
          sockets: { S1: null, S2: '7432', S3: '7432', S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',  to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0',  to: 'S2_P7',  color: '#334155' },
            { from: 'VCC_1',  to: 'S3_P14', color: '#ef4444' },
            { from: 'GND_1',  to: 'S3_P7',  color: '#334155' },
            { from: 'SW_1',   to: 'S2_P1',  color: '#facc15' },
            { from: 'SW_3',   to: 'S2_P2',  color: '#facc15' },
            { from: 'SW_5',   to: 'S2_P4',  color: '#fb923c' },
            { from: 'SW_7',   to: 'S2_P5',  color: '#fb923c' },
            { from: 'S2_P3',  to: 'S2_P9',  color: '#facc15' },
            { from: 'S2_P6',  to: 'S2_P10', color: '#fb923c' },
            { from: 'S2_P8',  to: 'LED_0',  color: '#22c55e' },
            { from: 'SW_6',   to: 'S2_P12', color: '#c084fc' },
            { from: 'S2_P5',  to: 'S2_P13', color: '#c084fc' },
            { from: 'SW_2',   to: 'S3_P1',  color: '#38bdf8' },
            { from: 'S2_P2',  to: 'S3_P2',  color: '#38bdf8' },
            { from: 'S3_P3',  to: 'S3_P4',  color: '#38bdf8' },
            { from: 'S2_P11', to: 'S3_P5',  color: '#c084fc' },
            { from: 'S3_P6',  to: 'LED_1',  color: '#22c55e' },
            { from: 'SW_4',   to: 'S3_P9',  color: '#e2e8f0' },
            { from: 'S2_P4',  to: 'S3_P10', color: '#e2e8f0' },
            { from: 'S3_P8',  to: 'S3_P12', color: '#e2e8f0' },
            { from: 'S2_P11', to: 'S3_P13', color: '#c084fc' },
            { from: 'S3_P11', to: 'LED_2',  color: '#22c55e' }
          ]
        };
      }
    },
    {
      id: 'decoder_full_adder',
      name: '3×8 Decoder Full Adder (74138 + 7420)',
      desc: 'SW2(A), SW1(B), SW0(Cin) → LED0 = Sum Σm(1,2,4,7), LED1 = Carry Σm(3,5,6,7).',
      build() {
        return {
          powerOn: true,
          switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: { S1: '74138', S2: '7420', S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',  to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0',  to: 'S1_P8',  color: '#334155' },
            { from: 'VCC_1',  to: 'S1_P6',  color: '#ef4444' },
            { from: 'GND_1',  to: 'S1_P4',  color: '#334155' },
            { from: 'GND_2',  to: 'S1_P5',  color: '#334155' },
            { from: 'VCC_2',  to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_3',  to: 'S2_P7',  color: '#334155' },
            { from: 'SW_0',   to: 'S1_P1',  color: '#facc15' },
            { from: 'SW_1',   to: 'S1_P2',  color: '#38bdf8' },
            { from: 'SW_2',   to: 'S1_P3',  color: '#c084fc' },
            { from: 'S1_P14', to: 'S2_P1',  color: '#22c55e' },
            { from: 'S1_P13', to: 'S2_P2',  color: '#22c55e' },
            { from: 'S1_P11', to: 'S2_P4',  color: '#22c55e' },
            { from: 'S1_P7',  to: 'S2_P5',  color: '#22c55e' },
            { from: 'S2_P6',  to: 'LED_0',  color: '#22c55e' },
            { from: 'S1_P12', to: 'S2_P9',  color: '#fb923c' },
            { from: 'S1_P10', to: 'S2_P10', color: '#fb923c' },
            { from: 'S1_P9',  to: 'S2_P12', color: '#fb923c' },
            { from: 'S2_P5',  to: 'S2_P13', color: '#fb923c' },
            { from: 'S2_P8',  to: 'LED_1',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'decoder_full_subtractor',
      name: '3×8 Decoder Full Subtractor (74138 + 7420)',
      desc: 'SW2(X) − SW1(Y) − SW0(Bin) → LED0 = Diff Σm(1,2,4,7), LED1 = Bout Σm(1,2,3,7).',
      build() {
        return {
          powerOn: true,
          switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: { S1: '74138', S2: '7420', S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',  to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0',  to: 'S1_P8',  color: '#334155' },
            { from: 'VCC_1',  to: 'S1_P6',  color: '#ef4444' },
            { from: 'GND_1',  to: 'S1_P4',  color: '#334155' },
            { from: 'GND_2',  to: 'S1_P5',  color: '#334155' },
            { from: 'VCC_2',  to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_3',  to: 'S2_P7',  color: '#334155' },
            { from: 'SW_0',   to: 'S1_P1',  color: '#facc15' },
            { from: 'SW_1',   to: 'S1_P2',  color: '#38bdf8' },
            { from: 'SW_2',   to: 'S1_P3',  color: '#c084fc' },
            { from: 'S1_P14', to: 'S2_P1',  color: '#22c55e' },
            { from: 'S1_P13', to: 'S2_P2',  color: '#22c55e' },
            { from: 'S1_P11', to: 'S2_P4',  color: '#22c55e' },
            { from: 'S1_P7',  to: 'S2_P5',  color: '#22c55e' },
            { from: 'S2_P6',  to: 'LED_0',  color: '#22c55e' },
            { from: 'S2_P1',  to: 'S2_P9',  color: '#fb923c' },
            { from: 'S2_P2',  to: 'S2_P10', color: '#fb923c' },
            { from: 'S1_P12', to: 'S2_P12', color: '#fb923c' },
            { from: 'S2_P5',  to: 'S2_P13', color: '#fb923c' },
            { from: 'S2_P8',  to: 'LED_1',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'mux_74153',
      name: '4×1 Multiplexer (74153)',
      desc: 'SW0–SW1 select channel (A,B). SW2–SW5 drive 1C0–1C3 → Output 1Y on LED 0.',
      build() {
        return {
          powerOn: true,
          switches: [1, 0, 0, 1, 0, 0, 0, 0],
          sockets: { S1: '74153', S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0', to: 'S1_P8',  color: '#334155' },
            { from: 'GND_1', to: 'S1_P1',  color: '#334155' },
            { from: 'SW_0',  to: 'S1_P14', color: '#facc15' },
            { from: 'SW_1',  to: 'S1_P2',  color: '#38bdf8' },
            { from: 'SW_2',  to: 'S1_P6',  color: '#22c55e' },
            { from: 'SW_3',  to: 'S1_P5',  color: '#22c55e' },
            { from: 'SW_4',  to: 'S1_P4',  color: '#22c55e' },
            { from: 'SW_5',  to: 'S1_P3',  color: '#22c55e' },
            { from: 'S1_P7', to: 'LED_0',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'mux_74151',
      name: '8×1 Multiplexer (74151)',
      desc: 'SW0–SW2 select channel (A,B,C); SW3–SW6 drive D0–D3. LED0=Y, LED1=W(Ȳ).',
      build() {
        return {
          powerOn: true,
          switches: [0, 1, 0, 0, 0, 1, 0, 0],
          sockets: { S1: '74151', S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S1_P16', color: '#ef4444' },
            { from: 'GND_0', to: 'S1_P8',  color: '#334155' },
            { from: 'GND_1', to: 'S1_P7',  color: '#334155' },
            { from: 'SW_0',  to: 'S1_P11', color: '#facc15' },
            { from: 'SW_1',  to: 'S1_P10', color: '#38bdf8' },
            { from: 'SW_2',  to: 'S1_P9',  color: '#c084fc' },
            { from: 'SW_3',  to: 'S1_P4',  color: '#22c55e' },
            { from: 'SW_4',  to: 'S1_P3',  color: '#22c55e' },
            { from: 'SW_5',  to: 'S1_P2',  color: '#22c55e' },
            { from: 'SW_6',  to: 'S1_P1',  color: '#22c55e' },
            { from: 'S1_P5', to: 'LED_0',  color: '#fb923c' },
            { from: 'S1_P6', to: 'LED_1',  color: '#e2e8f0' }
          ]
        };
      }
    },
    {
      id: 'nor_sr_flipflop',
      name: 'NOR SR Flip-Flop / Latch (7402)',
      desc: 'SW0=R (Reset), SW1=S (Set) → LED0=Q, LED1=Q̄. Return both to 0 to hold memory!',
      build() {
        return {
          powerOn: true,
          switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7402', S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0', to: 'S2_P7',  color: '#334155' },
            { from: 'SW_0',  to: 'S2_P2',  color: '#facc15' },
            { from: 'SW_1',  to: 'S2_P6',  color: '#38bdf8' },
            { from: 'S2_P4', to: 'S2_P3',  color: '#c084fc' },
            { from: 'S2_P1', to: 'S2_P5',  color: '#fb923c' },
            { from: 'S2_P1', to: 'LED_0',  color: '#22c55e' },
            { from: 'S2_P4', to: 'LED_1',  color: '#e2e8f0' }
          ]
        };
      }
    },
    {
      id: 'nand_sr_flipflop',
      name: 'Clocked NAND SR Flip-Flop (7400)',
      desc: 'SW0=R, SW1=S, SW2=CLK → LED0=Q, LED1=Q̄. Set CLK=0 to lock & hold state!',
      build() {
        return {
          powerOn: true,
          switches: [0, 1, 1, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7400', S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',  to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0',  to: 'S2_P7',  color: '#334155' },
            { from: 'SW_1',   to: 'S2_P1',  color: '#38bdf8' },
            { from: 'SW_2',   to: 'S2_P2',  color: '#c084fc' },
            { from: 'SW_0',   to: 'S2_P4',  color: '#facc15' },
            { from: 'S2_P2',  to: 'S2_P5',  color: '#c084fc' },
            { from: 'S2_P3',  to: 'S2_P9',  color: '#38bdf8' },
            { from: 'S2_P6',  to: 'S2_P12', color: '#facc15' },
            { from: 'S2_P11', to: 'S2_P10', color: '#e2e8f0' },
            { from: 'S2_P8',  to: 'S2_P13', color: '#fb923c' },
            { from: 'S2_P8',  to: 'LED_0',  color: '#22c55e' },
            { from: 'S2_P11', to: 'LED_1',  color: '#e2e8f0' }
          ]
        };
      }
    },
    {
      id: 'half_adder',
      name: 'Half Adder (7486 XOR + 7408 AND)',
      desc: 'SW0 (A) + SW1 (B) → LED0 = Sum (A⊕B), LED1 = Carry (A·B).',
      build() {
        return {
          powerOn: true,
          switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7486', S3: '7408', S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0', to: 'S2_P7',  color: '#334155' },
            { from: 'VCC_1', to: 'S3_P14', color: '#ef4444' },
            { from: 'GND_1', to: 'S3_P7',  color: '#334155' },
            { from: 'SW_0',  to: 'S2_P1',  color: '#facc15' },
            { from: 'SW_1',  to: 'S2_P2',  color: '#38bdf8' },
            { from: 'S2_P1', to: 'S3_P1',  color: '#facc15' },
            { from: 'S2_P2', to: 'S3_P2',  color: '#38bdf8' },
            { from: 'S2_P3', to: 'LED_0',  color: '#22c55e' },
            { from: 'S3_P3', to: 'LED_1',  color: '#fb923c' }
          ]
        };
      }
    },
    {
      id: 'nor_not_or',
      name: 'Basic Gates (7402 NOR + 7432 OR + 7404 NOT)',
      desc: 'Compare NOR (LED0), OR (LED1), and NOT of SW0 (LED2).',
      build() {
        return {
          powerOn: true,
          switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7402', S3: '7432', S4: null, S5: '7404', S6: null, S7: null },
          wires: [
            { from: 'VCC_0', to: 'S2_P14', color: '#ef4444' },
            { from: 'GND_0', to: 'S2_P7',  color: '#334155' },
            { from: 'VCC_1', to: 'S3_P14', color: '#ef4444' },
            { from: 'GND_1', to: 'S3_P7',  color: '#334155' },
            { from: 'VCC_2', to: 'S5_P14', color: '#ef4444' },
            { from: 'GND_2', to: 'S5_P7',  color: '#334155' },
            { from: 'SW_0',  to: 'S2_P2',  color: '#facc15' },
            { from: 'SW_1',  to: 'S2_P3',  color: '#38bdf8' },
            { from: 'S2_P2', to: 'S3_P1',  color: '#facc15' },
            { from: 'S2_P3', to: 'S3_P2',  color: '#38bdf8' },
            { from: 'S2_P2', to: 'S5_P1',  color: '#facc15' },
            { from: 'S2_P1', to: 'LED_0',  color: '#22c55e' },
            { from: 'S3_P3', to: 'LED_1',  color: '#fb923c' },
            { from: 'S5_P2', to: 'LED_2',  color: '#c084fc' }
          ]
        };
      }
    },
    {
      id: 'decade_counter',
      name: 'BCD Decade Counter (7490 + Pulse Clock)',
      desc: 'Click the Negative Pulse (⊔) switch to count 0 → 9 in binary on LEDs 0–3!',
      build() {
        return {
          powerOn: true,
          switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: '7490', S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: [
            { from: 'VCC_0',     to: 'S2_P5',  color: '#ef4444' },
            { from: 'GND_0',     to: 'S2_P10', color: '#334155' },
            { from: 'GND_1',     to: 'S2_P2',  color: '#334155' },
            { from: 'GND_2',     to: 'S2_P6',  color: '#334155' },
            { from: 'PULSE_NEG', to: 'S2_P14', color: '#c084fc' },
            { from: 'S2_P12',    to: 'S2_P1',  color: '#facc15' },
            { from: 'S2_P12',    to: 'LED_0',  color: '#22c55e' },
            { from: 'S2_P9',     to: 'LED_1',  color: '#22c55e' },
            { from: 'S2_P8',     to: 'LED_2',  color: '#22c55e' },
            { from: 'S2_P11',    to: 'LED_3',  color: '#22c55e' }
          ]
        };
      }
    },
    {
      id: 'blank',
      name: 'Blank Trainer Board',
      desc: 'Empty ISET 800A board ready for your own circuit from scratch.',
      build() {
        return {
          powerOn: true,
          switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: { S1: null, S2: null, S3: null, S4: null, S5: null, S6: null, S7: null },
          wires: []
        };
      }
    }
  ];

  DLD.LAB_PRESETS = LAB_PRESETS;
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
