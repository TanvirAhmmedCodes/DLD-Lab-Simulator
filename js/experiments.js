/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Complete Undergraduate DLD Laboratory Experiment Library (59 Experiments)
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const EXPERIMENT_CATEGORIES = [
    { id: 'all',        label: 'All Labs' },
    { id: 'gates',      label: 'Logic Gates' },
    { id: 'latches',    label: 'Latches & FFs' },
    { id: 'mux',        label: 'MUX & DEMUX' },
    { id: 'decoders',   label: 'Decoders & Encoders' },
    { id: 'arithmetic', label: 'Arithmetic & ALU' },
    { id: 'counters',   label: 'Counters & Shift Regs' },
    { id: 'converters', label: 'Parity & Converters' },
    { id: 'sandbox',    label: 'Free Design' }
  ];

  const EMPTY_SOCKETS = { S1: null, S2: null, S3: null, S4: null, S5: null, S6: null, S7: null };

  function mkSockets(map) {
    return { ...EMPTY_SOCKETS, ...map };
  }

  function w(from, to, color) {
    return { from, to, color };
  }

  const C = {
    R: '#ef4444', // VCC / Red
    K: '#334155', // GND / Black
    Y: '#facc15', // Input A / Yellow
    B: '#38bdf8', // Input B / Blue
    P: '#c084fc', // Clock or C / Purple
    G: '#22c55e', // Output / Green
    O: '#fb923c', // Output 2 / Orange
    W: '#e2e8f0'  // Aux / White
  };

  const EXPERIMENTS = [
    // =========================================================================
    // CATEGORY 1: BASIC & UNIVERSAL LOGIC GATES
    // =========================================================================
    {
      id: 'starter_gates', number: 'EXP-01', category: 'gates',
      name: 'Basic Gates: AND (7408) + NAND (7400)',
      desc: 'Flip SW0 & SW1 to test AND (LED 0) and NAND (LED 1) side-by-side.',
      ics: ['7408', '7400'],
      objective: 'Verify the truth tables and complementary output behavior of 2-input AND (7408) and NAND (7400) TTL gates.',
      theory: 'An AND gate outputs HIGH (1) only when all inputs are HIGH. A NAND gate is the logical complement of AND: its output is LOW (0) only when all inputs are HIGH. NAND is a universal gate.',
      equations: ['Y_AND = A . B', 'Y_NAND = (A . B)\''],
      procedure: [
        'Ensure POWER switch is ON (+5.0V) and verify both 7408 (S2) and 7400 (S3) have green power indicators.',
        'Toggle SW0 (A) and SW1 (B) through all 4 binary states: 00, 01, 10, 11.',
        'Observe LED 0 (AND) and LED 1 (NAND) - they are always exact complements.',
        'Click Run Auto-Verify in the Lab Guide to verify all 4 truth table rows automatically.'
      ],
      wiringNotes: [
        'Pin 14 connects to +5V (VCC) and Pin 7 connects to GND on both 7408 and 7400.',
        'SW0 and SW1 feed Gate 1 inputs (Pins 1 and 2) on both ICs in parallel.'
      ],
      commonMistakes: [
        'Forgetting VCC (Pin 14) or GND (Pin 7) leaves the IC unpowered and outputs floating.',
        'Connecting two IC outputs together causes bus contention (short circuit).'
      ],
      applications: 'Address decoding, enable gating, arithmetic carry generation, and universal logic synthesis.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7408', S3: '7400' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            w('S2_P1', 'S3_P1', C.Y), w('S2_P2', 'S3_P2', C.B),
            w('S2_P3', 'LED_0', C.G), w('S3_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A (SW0)', 'B (SW1)'],
        outputLeds: [0, 1], outputLabels: ['AND (L0)', 'NAND (L1)'],
        expected: ([a, b]) => [a & b, (a & b) ? 0 : 1]
      }
    },

    {
      id: 'nor_not_or', number: 'EXP-02', category: 'gates',
      name: 'Basic Gates: NOR (7402) + OR (7432) + NOT (7404)',
      desc: 'Compare NOR (LED 0), OR (LED 1), and NOT of SW0 (LED 2) simultaneously.',
      ics: ['7402', '7432', '7404'],
      objective: 'Verify the logic operations of 2-input NOR (7402), 2-input OR (7432), and NOT inverter (7404).',
      theory: 'An OR gate outputs HIGH when at least one input is HIGH. A NOR gate outputs HIGH only when all inputs are LOW. A NOT gate inverts its single input. Note that 7402 has its output on Pin 1 rather than Pin 3.',
      equations: ['Y_NOR = (A + B)\'', 'Y_OR = A + B', 'Y_NOT = A\''],
      procedure: [
        'Toggle SW0 (A) and SW1 (B) across 00, 01, 10, 11.',
        'Verify LED 0 (NOR) is ON only for 00, while LED 1 (OR) is ON for 01, 10, 11.',
        'Verify LED 2 (NOT) is always the inverse of SW0.'
      ],
      wiringNotes: [
        '7402 pinout is reversed: Pin 1 is 1Y (Output), Pins 2 and 3 are 1A and 1B (Inputs).',
        '7404 Pin 1 is 1A (Input) and Pin 2 is 1Y (Output).'
      ],
      commonMistakes: [
        'Wiring 7402 like a 7400/7408 (putting input on Pin 1) causes a short circuit against the output driver.'
      ],
      applications: 'Signal inversion, active-LOW control logic, and combinational OR/NOR gating.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7402', S3: '7432', S5: '7404' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            w('SW_0', 'S2_P2', C.Y), w('SW_1', 'S2_P3', C.B),
            w('S2_P2', 'S3_P1', C.Y), w('S2_P3', 'S3_P2', C.B),
            w('S2_P2', 'S5_P1', C.Y),
            w('S2_P1', 'LED_0', C.G), w('S3_P3', 'LED_1', C.O), w('S5_P2', 'LED_2', C.P)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A (SW0)', 'B (SW1)'],
        outputLeds: [0, 1, 2], outputLabels: ['NOR (L0)', 'OR (L1)', 'NOT A (L2)'],
        expected: ([a, b]) => [(a | b) ? 0 : 1, a | b, a ? 0 : 1]
      }
    },

    {
      id: 'xor_xnor_gates', number: 'EXP-03', category: 'gates',
      name: 'Exclusive Gates: XOR (7486) & XNOR (74266)',
      desc: 'Test inequality detector XOR (LED 0) and equality detector XNOR (LED 1).',
      ics: ['7486', '74266'],
      objective: 'Verify Exclusive-OR (7486) and Exclusive-NOR (74266) truth tables and observe their complementary nature.',
      theory: 'XOR outputs HIGH when inputs differ (odd number of 1s). XNOR (Equivalence gate) outputs HIGH when both inputs are identical (00 or 11).',
      equations: ['Y_XOR = A ^ B = A\'B + AB\'', 'Y_XNOR = (A ^ B)\' = AB + A\'B\''],
      procedure: [
        'Test all 4 combinations of SW0 (A) and SW1 (B).',
        'Observe LED 0 (XOR) lights for 01 and 10; LED 1 (XNOR) lights for 00 and 11.'
      ],
      wiringNotes: [
        '7486 Gate 1: Pins 1,2 IN -> Pin 3 OUT. 74266 Gate 1: Pins 1,2 IN -> Pin 3 OUT.'
      ],
      commonMistakes: [
        'Note 74266 Gate 2 output is on Pin 4 (not Pin 6) when using multiple gates.'
      ],
      applications: 'Binary addition (Sum bit), parity generation/checking, bit-level equality comparators, Gray code conversion.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '74266' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            w('S2_P1', 'S3_P1', C.Y), w('S2_P2', 'S3_P2', C.B),
            w('S2_P3', 'LED_0', C.G), w('S3_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A (SW0)', 'B (SW1)'],
        outputLeds: [0, 1], outputLabels: ['XOR (L0)', 'XNOR (L1)'],
        expected: ([a, b]) => [a ^ b, (a === b) ? 1 : 0]
      }
    },

    {
      id: 'universal_nand', number: 'EXP-04', category: 'gates',
      name: 'Universal Gate: NOT, AND & OR Using NAND Only (7400)',
      desc: 'Build NOT (LED 0), AND (LED 1), and OR (LED 2) using only 7400 NAND ICs.',
      ics: ['7400'],
      objective: 'Demonstrate functional completeness of the NAND gate by constructing NOT, AND, and OR gates exclusively with 7400 ICs.',
      theory: 'By De Morgan\'s laws: A\' = (A.A)\'; A.B = ((A.B)\')\' ; A+B = (A\'.B\')\'. Thus any Boolean circuit can be synthesized using only NAND gates.',
      equations: ['NOT(A) = (A . A)\'', 'AND(A,B) = ((A . B)\' . (A . B)\')\'', 'OR(A,B) = (A\' . B\')\''],
      procedure: [
        'Toggle SW0 (A) and SW1 (B) across 00, 01, 10, 11.',
        'Verify LED 0 = NOT A, LED 1 = A AND B, LED 2 = A OR B - all built solely from 7400 NAND gates!'
      ],
      wiringNotes: [
        'S2 Gate 1 creates A\' (Pin 3), Gate 2 creates B\' (Pin 6), Gate 3 combines A\' and B\' into A+B (Pin 8).',
        'S3 Gate 1 creates (A.B)\' (Pin 3) and Gate 2 inverts it to A.B (Pin 6).'
      ],
      commonMistakes: [
        'Leaving the second input of a NAND inverter floating instead of tying both inputs together.'
      ],
      applications: 'ASIC standard-cell synthesis and gate-array optimization where only NAND primitives are fabricated.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400', S3: '7400' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            // S2 G1: NOT A (P1=A, P2=A -> P3=A')
            w('SW_0', 'S2_P1', C.Y), w('S2_P1', 'S2_P2', C.Y), w('S2_P3', 'LED_0', C.P),
            // S2 G2: NOT B (P4=B, P5=B -> P6=B')
            w('SW_1', 'S2_P4', C.B), w('S2_P4', 'S2_P5', C.B),
            // S2 G3: OR (P9=A', P10=B' -> P8=A+B)
            w('S2_P3', 'S2_P9', C.W), w('S2_P6', 'S2_P10', C.W), w('S2_P8', 'LED_2', C.O),
            // S3 G1+G2: AND (P1=A, P2=B -> P3 -> P4,P5 -> P6=A.B)
            w('SW_0', 'S3_P1', C.Y), w('SW_1', 'S3_P2', C.B),
            w('S3_P3', 'S3_P4', C.G), w('S3_P4', 'S3_P5', C.G), w('S3_P6', 'LED_1', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A (SW0)', 'B (SW1)'],
        outputLeds: [0, 1, 2], outputLabels: ['NOT A (L0)', 'AND (L1)', 'OR (L2)'],
        expected: ([a, b]) => [a ? 0 : 1, a & b, a | b]
      }
    },

    {
      id: 'universal_nor', number: 'EXP-05', category: 'gates',
      name: 'Universal Gate: NOT, OR & AND Using NOR Only (7402)',
      desc: 'Build NOT (LED 0), OR (LED 1), and AND (LED 2) using only 7402 NOR ICs.',
      ics: ['7402'],
      objective: 'Demonstrate functional completeness of the NOR gate by implementing NOT, OR, and AND exclusively with 7402 ICs.',
      theory: 'By De Morgan\'s laws: A\' = (A+A)\'; A+B = ((A+B)\')\' ; A.B = (A\'+B\')\'.',
      equations: ['NOT(A) = (A + A)\'', 'OR(A,B) = ((A + B)\')\'', 'AND(A,B) = (A\' + B\')\''],
      procedure: [
        'Toggle SW0 (A) and SW1 (B) across 00, 01, 10, 11.',
        'Verify LED 0 = NOT A, LED 1 = A OR B, LED 2 = A AND B.'
      ],
      wiringNotes: [
        'Remember 7402 outputs are Pins 1, 4, 10, 13 (inputs on 2-3, 5-6, 8-9, 11-12).'
      ],
      commonMistakes: [
        'Confusing 7402 pin numbering with 7400.'
      ],
      applications: 'NOR-only CMOS/ECL logic synthesis and Apollo Guidance Computer style minimal-primitive architectures.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7402', S3: '7402' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            // S2 G1: NOT A (P2=A, P3=A -> P1=A')
            w('SW_0', 'S2_P2', C.Y), w('S2_P2', 'S2_P3', C.Y), w('S2_P1', 'LED_0', C.P),
            // S2 G2: NOT B (P5=B, P6=B -> P4=B')
            w('SW_1', 'S2_P5', C.B), w('S2_P5', 'S2_P6', C.B),
            // S2 G3: AND (P8=A', P9=B' -> P10=A.B)
            w('S2_P1', 'S2_P8', C.W), w('S2_P4', 'S2_P9', C.W), w('S2_P10', 'LED_2', C.G),
            // S3 G1+G2: OR (P2=A, P3=B -> P1 -> P5,P6 -> P4=A+B)
            w('SW_0', 'S3_P2', C.Y), w('SW_1', 'S3_P3', C.B),
            w('S3_P1', 'S3_P5', C.O), w('S3_P5', 'S3_P6', C.O), w('S3_P4', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A (SW0)', 'B (SW1)'],
        outputLeds: [0, 1, 2], outputLabels: ['NOT A (L0)', 'OR (L1)', 'AND (L2)'],
        expected: ([a, b]) => [a ? 0 : 1, a | b, a & b]
      }
    },

    {
      id: 'majority_3var_7410', number: 'EXP-06', category: 'gates',
      name: '3-Input Majority Voter Using NAND Only (7400 + 7410)',
      desc: 'SW0(A), SW1(B), SW2(C) -> LED 0 = 1 whenever 2 or more inputs are HIGH! Uses 7400 + 7410 NAND-NAND.',
      ics: ['7400', '7410'],
      objective: 'Implement the 3-variable Majority Voting function F = AB + BC + AC using 2-level NAND-NAND synthesis (7400 + 7410).',
      theory: 'By De Morgan\'s law, any 2-level Sum-of-Products (SOP) circuit converts directly into NAND-NAND form. Three 2-input NAND gates (7400) compute (AB)\', (BC)\', (AC)\', and one 3-input NAND gate (7410) combines them into F = AB + BC + AC.',
      equations: ['F(A,B,C) = A.B + B.C + A.C = ((A.B)\' . (B.C)\' . (A.C)\')\''],
      procedure: [
        'Test all 8 combinations of SW2 (C), SW1 (B), SW0 (A).',
        'Verify LED 0 lights HIGH whenever at least 2 of the 3 switches are ON (minterms 3, 5, 6, 7).'
      ],
      wiringNotes: [
        '7400 Gates 1, 2, 3 feed 7410 Gate 1 (Pins 1, 2, 13 -> Output Pin 12).'
      ],
      commonMistakes: [
        'Using Pin 3 instead of Pin 13 for the 3rd input (1C) of 7410 Gate 1.'
      ],
      applications: 'Triple Modular Redundancy (TMR) aerospace fault-tolerant voting and Full Adder Carry-Out logic.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400', S3: '7410' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            w('SW_1', 'S2_P4', C.B), w('SW_2', 'S2_P5', C.P),
            w('SW_0', 'S2_P9', C.Y), w('SW_2', 'S2_P10', C.P),
            w('S2_P3', 'S3_P1', C.W), w('S2_P6', 'S3_P2', C.W), w('S2_P8', 'S3_P13', C.W),
            w('S3_P12', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['C(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0], outputLabels: ['Maj (L0)'],
        expected: ([c, b, a]) => [(a + b + c) >= 2 ? 1 : 0]
      }
    },

    // =========================================================================
    // CATEGORY 2: LATCHES & FLIP-FLOPS (MANDATORY FOCUS)
    // =========================================================================
    {
      id: 'nor_sr_flipflop', number: 'EXP-07', category: 'latches',
      name: 'SR Latch Using NOR Gates (7402)',
      desc: 'SW0=R (Reset), SW1=S (Set) -> LED 0=Q, LED 1=Q\'. Return both to 0 to hold memory!',
      ics: ['7402'],
      objective: 'Build and analyze an active-HIGH cross-coupled NOR SR latch and verify Set, Reset, Hold, and Invalid states.',
      theory: 'Two cross-coupled NOR gates form a bistable memory element. S=1, R=0 sets Q=1. S=0, R=1 resets Q=0. S=0, R=0 holds the previous state via positive feedback. S=1, R=1 forces Q=Q\'=0 (invalid).',
      equations: ['Q = (R + Q\')\'', 'Q\' = (S + Q)\''],
      procedure: [
        'Set SW1 (S)=1, SW0 (R)=0 -> verify Q (LED 0)=1, Q\' (LED 1)=0.',
        'Return SW1 (S)=0, SW0 (R)=0 -> verify Q remains latched at 1 (Hold state).',
        'Set SW0 (R)=1, SW1 (S)=0 -> verify Q=0, Q\'=1 (Reset state).',
        'Return both to 0 -> verify Q stays latched at 0.'
      ],
      wiringNotes: [
        'Cross-coupling wires: Pin 4 (Q\') feeds Pin 3 (Gate 1), and Pin 1 (Q) feeds Pin 5 (Gate 2).'
      ],
      commonMistakes: [
        'Leaving S=1 and R=1 simultaneously produces Q=Q\'=0 (violates complement rule).'
      ],
      applications: 'Switch debouncing circuits, basic 1-bit SRAM memory cells, alarm latching.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7402' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_0', 'S2_P2', C.Y), w('SW_1', 'S2_P6', C.B),
            w('S2_P4', 'S2_P3', C.P), w('S2_P1', 'S2_P5', C.O),
            w('S2_P1', 'LED_0', C.G), w('S2_P4', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Set (S=1, R=0)', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold 1 (S=0, R=0)', switches: { 0: 0, 1: 0 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Reset (S=0, R=1)', switches: { 0: 1, 1: 0 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Hold 0 (S=0, R=0)', switches: { 0: 0, 1: 0 }, expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'nand_sr_latch', number: 'EXP-08', category: 'latches',
      name: 'SR Latch Using NAND Gates (Active-LOW, 7400)',
      desc: 'SW0=R\', SW1=S\' (Active-LOW) -> LED 0=Q, LED 1=Q\'. Keep both at 1 to hold memory!',
      ics: ['7400'],
      objective: 'Verify the active-LOW Set (S\') and Reset (R\') operation of a cross-coupled NAND SR latch.',
      theory: 'In a basic NAND SR latch, inputs are Active-LOW: S\'=0, R\'=1 sets Q=1; S\'=1, R\'=0 resets Q=0; S\'=1, R\'=1 holds the stored bit; S\'=0, R\'=0 is the forbidden state (Q=Q\'=1).',
      equations: ['Q = (S\' . Q\')\'', 'Q\' = (R\' . Q)\''],
      procedure: [
        'Start with SW1 (S\')=0, SW0 (R\')=1 -> Q (LED 0)=1, Q\' (LED 1)=0.',
        'Set both SW1=1, SW0=1 -> Q holds at 1.',
        'Set SW0 (R\')=0, SW1 (S\')=1 -> Q resets to 0, Q\'=1.',
        'Return both to 1 -> Q holds at 0.'
      ],
      wiringNotes: [
        'Gate 1 (P1=S\', P2=Q\' -> P3=Q) cross-coupled with Gate 2 (P4=Q, P5=R\' -> P6=Q\').'
      ],
      commonMistakes: [
        'Expecting 00 to be Hold: for a bare NAND latch, 11 is Hold and 00 is Invalid.'
      ],
      applications: 'SPDT mechanical switch debouncers and asynchronous active-LOW set/reset latches.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_1', 'S2_P1', C.B), w('SW_0', 'S2_P5', C.Y),
            w('S2_P6', 'S2_P2', C.P), w('S2_P3', 'S2_P4', C.O),
            w('S2_P3', 'LED_0', C.G), w('S2_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Active-LOW Set (S\'=0, R\'=1)', switches: { 0: 1, 1: 0 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold 1 (S\'=1, R\'=1)', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Active-LOW Reset (S\'=1, R\'=0)', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Hold 0 (S\'=1, R\'=1)', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'nand_sr_flipflop', number: 'EXP-09', category: 'latches',
      name: 'Clocked (Gated) SR Latch (7400)',
      desc: 'SW0=R, SW1=S, SW2=CLK/EN -> LED 0=Q, LED 1=Q\'. Set CLK=0 to lock & hold state!',
      ics: ['7400'],
      objective: 'Add an Enable/Clock steering stage to a NAND SR latch so outputs only change when Enable (CLK) is HIGH.',
      theory: 'Two input NAND gates steer S and R only when CLK=1. When CLK=0, both steering outputs stay HIGH (1, 1), placing the output NAND latch into permanent Hold mode regardless of S and R.',
      equations: ['S* = (S . CLK)\'', 'R* = (R . CLK)\'', 'Q = (S* . Q\')\'', 'Q\' = (R* . Q)\''],
      procedure: [
        'Set SW2 (CLK)=1, SW1 (S)=1, SW0 (R)=0 -> Q becomes 1.',
        'Set SW2 (CLK)=0 -> change SW0 and SW1 freely; Q stays locked at 1.',
        'Set SW2 (CLK)=1, SW0 (R)=1, SW1 (S)=0 -> Q resets to 0.'
      ],
      wiringNotes: [
        'Uses all 4 NAND gates inside a single 7400 IC: Gates 1-2 steer inputs, Gates 3-4 form the memory latch.'
      ],
      commonMistakes: [
        'Applying S=1, R=1 while CLK=1 causes the invalid Q=Q\'=1 state.'
      ],
      applications: 'Gated control registers and the building block of gated D latches.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_1', 'S2_P1', C.B), w('SW_2', 'S2_P2', C.P),
            w('SW_0', 'S2_P4', C.Y), w('S2_P2', 'S2_P5', C.P),
            w('S2_P3', 'S2_P9', C.B), w('S2_P6', 'S2_P12', C.Y),
            w('S2_P11', 'S2_P10', C.W), w('S2_P8', 'S2_P13', C.O),
            w('S2_P8', 'LED_0', C.G), w('S2_P11', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Enable Set (CLK=1, S=1, R=0)', switches: { 0: 0, 1: 1, 2: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Lock with CLK=0, R=1', switches: { 0: 1, 1: 0, 2: 0 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Enable Reset (CLK=1, S=0, R=1)', switches: { 0: 1, 1: 0, 2: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Lock with CLK=0, S=1', switches: { 0: 0, 1: 1, 2: 0 }, expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'd_latch_nand', number: 'EXP-10', category: 'latches',
      name: 'Gated D Latch Using Logic Gates (7400 + 7404)',
      desc: 'SW0=D (Data), SW1=EN (Enable) -> LED 0=Q, LED 1=Q\'. Transparent when EN=1, latches when EN=0!',
      ics: ['7400', '7404'],
      objective: 'Construct a real gate-level transparent D Latch from a 7400 (Quad NAND) and 7404 (Inverter) to eliminate the invalid SR state.',
      theory: 'By driving R = D\' via an inverter (7404), S and R can never be 1 simultaneously. When EN=1, Q follows D transparently. When EN=0, Q freezes and retains the last value of D.',
      equations: ['S = D, R = D\'', 'When EN=1: Q = D', 'When EN=0: Q(next) = Q (Hold)'],
      procedure: [
        'Set SW1 (EN)=1 and toggle SW0 (D) between 1 and 0: watch LED 0 (Q) follow D immediately.',
        'With D=1 and EN=1 (so Q=1), drop SW1 (EN)=0.',
        'Now toggle SW0 (D) to 0: verify LED 0 (Q) stays latched at 1!',
        'Raise SW1 (EN)=1 while D=0: watch Q update to 0.'
      ],
      wiringNotes: [
        '7404 Pin 1 receives D (SW0) and Pin 2 outputs D\' to 7400 Gate 2 (Pin 4).',
        '7400 Gates 1-2 gate D and D\' with EN (SW1); Gates 3-4 form the output latch.'
      ],
      commonMistakes: [
        'Forgetting to wire EN to both steering gates (Pins 2 and 5 of 7400).'
      ],
      applications: 'Address bus latching (e.g., 8085 ALE), transparent data buffers, building block of D Flip-Flops.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400', S3: '7404' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_0', 'S3_P1', C.Y),
            w('S3_P2', 'S2_P4', C.B),
            w('SW_1', 'S2_P2', C.P), w('S2_P2', 'S2_P5', C.P),
            w('S2_P3', 'S2_P9', C.Y), w('S2_P6', 'S2_P12', C.B),
            w('S2_P11', 'S2_P10', C.W), w('S2_P8', 'S2_P13', C.O),
            w('S2_P8', 'LED_0', C.G), w('S2_P11', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Transparent D=1 (EN=1)', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Latch 1 (EN=0, D=0)', switches: { 0: 0, 1: 0 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Transparent D=0 (EN=1)', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Latch 0 (EN=0, D=1)', switches: { 0: 1, 1: 0 }, expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'd_latch_7475', number: 'EXP-11', category: 'latches',
      name: 'Quad Bistable D Latch IC (7475)',
      desc: 'SW0=1D, SW1=2D, SW2=Enable (1C/2C) -> LED 0=1Q, LED 1=1Q\', LED 2=2Q, LED 3=2Q\'.',
      ics: ['7475'],
      objective: 'Operate the 7475 Quad Bistable D Latch IC and verify 2-bit parallel data latching.',
      theory: 'The SN74LS75 houses 4 transparent D latches grouped in two pairs with shared Active-HIGH Enable inputs (Pin 13 for Latches 1-2, Pin 4 for Latches 3-4). Note non-standard power pins: Pin 5=VCC, Pin 12=GND.',
      equations: ['1Q = 1D (when 1C=1)', '2Q = 2D (when 2C=1)', 'Hold when C=0'],
      procedure: [
        'Set SW2 (Enable)=1 and set 2-bit data on SW0 (1D) and SW1 (2D).',
        'Verify LED 0 (1Q) and LED 2 (2Q) follow SW0 and SW1 immediately.',
        'Turn SW2 (Enable)=0 and change SW0/SW1: verify the stored 2-bit word remains latched.'
      ],
      wiringNotes: [
        'CRITICAL: 7475 uses Pin 5 for VCC (+5V) and Pin 12 for GND (0V)!'
      ],
      commonMistakes: [
        'Wiring Pin 16 to VCC and Pin 8 to GND will leave the 7475 unpowered (Pin 16 is actually 1Q!).'
      ],
      applications: 'Temporary data storage between binary counters and BCD-to-7-segment display decoders.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7475' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P12', C.K),
            w('SW_0', 'S1_P2', C.Y), w('SW_1', 'S1_P3', C.B),
            w('SW_2', 'S1_P13', C.P),
            w('S1_P16', 'LED_0', C.G), w('S1_P1', 'LED_1', C.W),
            w('S1_P15', 'LED_2', C.O), w('S1_P14', 'LED_3', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Capture 10 (EN=1, D1=1, D2=0)', switches: { 0: 1, 1: 0, 2: 1 }, expectLeds: { 0: 1, 1: 0, 2: 0, 3: 1 } },
          { label: 'Hold 10 (EN=0, D1=0, D2=1)', switches: { 0: 0, 1: 1, 2: 0 }, expectLeds: { 0: 1, 1: 0, 2: 0, 3: 1 } },
          { label: 'Capture 01 (EN=1, D1=0, D2=1)', switches: { 0: 0, 1: 1, 2: 1 }, expectLeds: { 0: 0, 1: 1, 2: 1, 3: 0 } }
        ]
      }
    },

    {
      id: 't_latch', number: 'EXP-12', category: 'latches',
      name: 'T Latch / Pulse-Triggered Toggle Element (7473)',
      desc: 'SW0=T (Toggle Enable), SW1=CLR\' (+5V normal), Negative Pulse (-CLK) -> LED 0=Q, LED 1=Q\'.',
      ics: ['7473'],
      objective: 'Implement a Toggle (T) memory element using 7473 (with J=K=T) and understand why toggling requires pulse/edge control to prevent race-around oscillation.',
      theory: 'A T (Toggle) element holds its state when T=0 and complements Q (Q -> Q\') when T=1 on each trigger pulse. A purely level-sensitive T latch would oscillate continuously while T=1 and EN=1 (race-around condition); using the 7473 falling-edge trigger ensures exactly one clean toggle per clock pulse.',
      equations: ['Q(next) = T ^ Q = T\'Q + TQ\''],
      procedure: [
        'Ensure SW1 (CLR\')=1 (normal operation) and SW0 (T)=1 (Toggle mode).',
        'Click the Negative Pulse (-PULSE) button repeatedly and watch LED 0 (Q) toggle 0 -> 1 -> 0 -> 1.',
        'Set SW0 (T)=0 and pulse again: verify Q holds its state without toggling.',
        'Flip SW1 (CLR\')=0 to verify asynchronous Clear forces Q=0 immediately.'
      ],
      wiringNotes: [
        'CRITICAL: 7473 has non-standard power pins: Pin 4 = VCC (+5V), Pin 11 = GND (0V)!',
        'SW0 connects to both 1J (Pin 14) and 1K (Pin 3) to form the T input.'
      ],
      commonMistakes: [
        'Leaving CLR\' (Pin 2) at 0 locks Q permanently at 0 regardless of pulses.'
      ],
      applications: 'Frequency division (divide-by-2), binary ripple counters, push-button ON/OFF toggle switches.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7473' }),
          wires: [
            w('VCC_0', 'S2_P4', C.R), w('GND_0', 'S2_P11', C.K),
            w('SW_0', 'S2_P14', C.Y), w('S2_P14', 'S2_P3', C.Y),
            w('SW_1', 'S2_P2', C.B),
            w('PULSE_NEG', 'S2_P1', C.P),
            w('S2_P12', 'LED_0', C.G), w('S2_P13', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Clear (CLR\'=0)', switches: { 0: 1, 1: 0 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Toggle ON (T=1, -Pulse)', switches: { 0: 1, 1: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold 1 (T=0, -Pulse)', switches: { 0: 0, 1: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Toggle OFF (T=1, -Pulse)', switches: { 0: 1, 1: 1 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'd_flipflop_7474', number: 'EXP-13', category: 'latches',
      name: 'Positive Edge-Triggered D Flip-Flop (7474)',
      desc: 'SW0=D, SW1=PRE\', SW2=CLR\', Positive Pulse (+CLK) -> LED 0=Q, LED 1=Q\'.',
      ics: ['7474'],
      objective: 'Verify positive-edge-triggered D Flip-Flop clocking and asynchronous Active-LOW Preset (PRE\') and Clear (CLR\') overrides.',
      theory: 'Unlike a level-sensitive D latch, the 7474 D Flip-Flop samples D ONLY at the rising edge (0 -> 1) of CLK. Asynchronous PRE\'=0 sets Q=1 and CLR\'=0 resets Q=0 immediately regardless of CLK.',
      equations: ['Q(next) = D on Rising Edge CLK (when PRE\'=CLR\'=1)'],
      procedure: [
        'Keep SW1 (PRE\')=1 and SW2 (CLR\')=1 for normal clocked operation.',
        'Set SW0 (D)=1: notice LED 0 (Q) does NOT change yet (unlike a D latch!).',
        'Click Positive Pulse (+PULSE): Q captures 1 on the rising edge.',
        'Set SW0 (D)=0 and click +PULSE: Q captures 0.',
        'Test Async Preset (SW1=0) and Async Clear (SW2=0) without pulsing CLK.'
      ],
      wiringNotes: [
        'Pin 14 = VCC, Pin 7 = GND. Pin 3 = 1CLK wired to PULSE_POS (+PULSE).'
      ],
      commonMistakes: [
        'Setting both PRE\'=0 and CLR\'=0 forces both Q and Q\' HIGH (ambiguous asynchronous state).'
      ],
      applications: 'CPU pipeline registers, data synchronizers, shift registers, and finite state machines.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_0', 'S2_P2', C.Y), w('SW_1', 'S2_P4', C.B), w('SW_2', 'S2_P1', C.O),
            w('PULSE_POS', 'S2_P3', C.P),
            w('S2_P5', 'LED_0', C.G), w('S2_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Async Clear (CLR\'=0)', switches: { 0: 1, 1: 1, 2: 0 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Clock D=1 (+Pulse)', switches: { 0: 1, 1: 1, 2: 1 }, pulse: 'pos', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Change D=0 (No Clock -> Hold)', switches: { 0: 0, 1: 1, 2: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Clock D=0 (+Pulse)', switches: { 0: 0, 1: 1, 2: 1 }, pulse: 'pos', expectLeds: { 0: 0, 1: 1 } },
          { label: 'Async Preset (PRE\'=0)', switches: { 0: 0, 1: 0, 2: 1 }, expectLeds: { 0: 1, 1: 0 } }
        ]
      }
    },

    {
      id: 'neg_edge_d_flipflop', number: 'EXP-14', category: 'latches',
      name: 'Negative Edge-Triggered D Flip-Flop (7474 + 7404)',
      desc: 'SW0=D, SW1=PRE\', SW2=CLR\', Negative Pulse (-CLK) -> LED 0=Q, LED 1=Q\'. Captures D on falling clock edge!',
      ics: ['7474', '7404'],
      objective: 'Convert a positive-edge-triggered 7474 D Flip-Flop into a negative-edge-triggered D Flip-Flop by inverting the clock with a 7404 NOT gate.',
      theory: 'Placing a 7404 inverter ahead of the 7474 CLK pin turns a falling clock edge (1 -> 0) into an internal rising edge (0 -> 1), causing the flip-flop to sample D strictly on the negative (falling) edge of the external clock.',
      equations: ['CLK_int = (CLK_ext)\'', 'Q(next) = D on Falling Edge CLK_ext (when PRE\'=CLR\'=1)'],
      procedure: [
        'Keep SW1 (PRE\')=1 and SW2 (CLR\')=1 for normal clocked operation.',
        'Set SW0 (D)=1 and notice LED 0 (Q) holds its previous state until a falling edge arrives.',
        'Click Negative Pulse (-PULSE): Q captures 1 on the falling clock edge.',
        'Set SW0 (D)=0 and click -PULSE: Q captures 0 immediately on the falling edge.'
      ],
      wiringNotes: [
        'PULSE_NEG connects to 7404 Pin 1 (1A), and inverted clock Pin 2 (1Y) drives 7474 Pin 3 (1CLK).'
      ],
      commonMistakes: [
        'Using Positive Pulse instead of Negative Pulse (falling edge of -PULSE triggers the capture).'
      ],
      applications: 'Dual-edge/falling-edge clock-domain interfacing, SPI mode 1/3 data capture, and timing-skew adjustment.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474', S3: '7404' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P2', C.Y), w('SW_1', 'S2_P4', C.B), w('SW_2', 'S2_P1', C.O),
            w('PULSE_NEG', 'S3_P1', C.P), w('S3_P2', 'S2_P3', C.P),
            w('S2_P5', 'LED_0', C.G), w('S2_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Async Clear (CLR\'=0)', switches: { 0: 1, 1: 1, 2: 0 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Clock D=1 (-Pulse)', switches: { 0: 1, 1: 1, 2: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Change D=0 (No Clock -> Hold)', switches: { 0: 0, 1: 1, 2: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Clock D=0 (-Pulse)', switches: { 0: 0, 1: 1, 2: 1 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } },
          { label: 'Async Preset (PRE\'=0)', switches: { 0: 0, 1: 0, 2: 1 }, expectLeds: { 0: 1, 1: 0 } }
        ]
      }
    },

    {
      id: 'd_ff_gate_7400_7410', number: 'EXP-15', category: 'latches',
      name: 'Gate-Level Edge-Triggered D Flip-Flop (7400 + 7410)',
      desc: 'Classic 6-NAND internal architecture of the 7474! SW0=D, SW1=CLK (0->1 rising edge) -> LED 0=Q, LED 1=Q\'.',
      ics: ['7400', '7410'],
      objective: 'Build a true positive-edge-triggered D Flip-Flop from scratch using 2-input NAND (7400) and 3-input NAND (7410) gates.',
      theory: 'This is the exact 6-NAND internal silicon schematic of the SN74LS74! Three cross-coupled NAND latches (two input steering latches using 7400 + 3-input 7410, plus one output SR latch) lock the input stage the instant CLK rises 0 -> 1, making Q ignore any changes to D while CLK stays HIGH.',
      equations: ['S\' = (G1 . CLK)\'', 'R\' = (S\' . CLK . G4)\'', 'G4 = (R\' . D)\'', 'Q(next) = D on Rising Edge CLK'],
      procedure: [
        'Start with SW1 (CLK)=0 and set SW0 (D)=1. Observe LED 0 (Q) does NOT change yet.',
        'Flip SW1 (CLK) from 0 -> 1: LED 0 (Q) captures 1 on the rising edge!',
        'While SW1 (CLK) is STILL 1, flip SW0 (D) to 0: verify LED 0 (Q) stays LOCKED at 1 (proving true edge-triggering, not a level latch!).',
        'Return SW1 (CLK)=0, then flip SW1 (CLK)=1 while D=0 -> LED 0 (Q) updates to 0.'
      ],
      wiringNotes: [
        '7410 Gate 1 (Pins 1, 2, 13 -> Pin 12) forms the critical 3-input NAND computing R\' = (S\' . CLK . G4)\'.',
        '7410 Gate 2 (Pins 3, 4, 5 -> Pin 6) acts as the second output latch gate (Q\') with Pins 4 & 5 tied to R\'.'
      ],
      commonMistakes: [
        'Forgetting that 7410 Gate 1 output is Pin 12 and its 3rd input (1C) is Pin 13.'
      ],
      applications: 'Understanding the exact internal transistor/gate architecture inside every 7474 D Flip-Flop IC.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7400', S3: '7410' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            // G1 (S2 P1,P2 -> P3): inputs G4 (S2 P11) & S' (S2 P6)
            w('S2_P11', 'S2_P1', C.W), w('S2_P6', 'S2_P2', C.O),
            // G2 (S2 P4,P5 -> P6 = S'): inputs G1 (S2 P3) & CLK (SW_1)
            w('S2_P3', 'S2_P4', C.W), w('SW_1', 'S2_P5', C.P),
            // G3 (S3 P1,P2,P13 -> P12 = R'): inputs S' (S2 P6), CLK (SW_1), G4 (S2 P11)
            w('S2_P6', 'S3_P1', C.O), w('SW_1', 'S3_P2', C.P), w('S2_P11', 'S3_P13', C.W),
            // G4 (S2 P12,P13 -> P11): inputs R' (S3 P12) & D (SW_0)
            w('S3_P12', 'S2_P12', C.B), w('SW_0', 'S2_P13', C.Y),
            // Output SR NAND Latch: G5 (S2 P9,P10 -> P8 = Q) & G6 (S3 P3,P4,P5 -> P6 = Q')
            w('S2_P6', 'S2_P9', C.O), w('S3_P6', 'S2_P10', C.W),
            w('S2_P8', 'S3_P3', C.G), w('S3_P12', 'S3_P4', C.B), w('S3_P4', 'S3_P5', C.B),
            w('S2_P8', 'LED_0', C.G), w('S3_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Prep CLK=0, D=1', switches: { 0: 1, 1: 0 }, expectLeds: {} },
          { label: 'Rising CLK=1 -> Capture Q=1', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'While CLK=1, change D=0 -> Hold Q=1!', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Falling CLK=0 -> Hold Q=1', switches: { 0: 0, 1: 0 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Rising CLK=1 with D=0 -> Capture Q=0', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'While CLK=1, change D=1 -> Hold Q=0!', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'jk_ff_gate_7400_7410', number: 'EXP-16', category: 'latches',
      name: 'Gate-Level Master-Slave JK Flip-Flop (7410 + 7400 + 7404)',
      desc: 'SW0=J, SW1=K, SW2=CLK (1 then 0), SW3=CLR\' -> LED 0=Master Qm, LED 1=Slave Q, LED 2=Q\'. True 3-input NAND JK!',
      ics: ['7410', '7400', '7404'],
      objective: 'Build a complete Master-Slave JK Flip-Flop with Asynchronous Clear from 3-input NAND gates (7410), 2-input NAND gates (7400), and a clock inverter (7404).',
      theory: 'The Master input stage uses two 3-input NAND gates (7410) combining (J, CLK, Q\') and (K, CLK, Q). When CLK=1, Master captures the JK action while Slave holds; when CLK falls 1 -> 0, Slave updates Q and Q\', eliminating the race-around condition. Active-LOW CLR\' (SW3) initializes both stages cleanly to 0.',
      equations: ['Master S\' = (J . CLK . Q\')\'', 'Master R\' = (K . CLK . Q)\'', 'Slave updates on Falling CLK'],
      procedure: [
        'Flip SW3 (CLR\') to 0 then back to 1 (with CLK=0) to clear Q=0, Q\'=1.',
        'Set J=1 (SW0), K=0 (SW1). Pulse SW2 (CLK) 1 -> 0: Slave Q (LED 1) sets to 1.',
        'Set J=1, K=1 (Toggle mode). Pulse SW2 (CLK) 1 -> 0 repeatedly: watch Slave Q toggle cleanly every cycle!',
        'Set J=0, K=1 and pulse CLK 1 -> 0: Slave Q resets to 0.'
      ],
      wiringNotes: [
        'S2 (7410) gates J/K with feedback from Slave Q\' and Q; S3 (7400) holds Master Q and Slave steering; S5 (7410) adds Active-LOW CLR\' to Master Qm\' and Slave Q/Q\'.'
      ],
      commonMistakes: [
        'Forgetting to keep SW3 (CLR\') HIGH (1) during normal clocked operation.'
      ],
      applications: 'Textbook Master-Slave JK architecture used in classic 7473/7476 TTL flip-flops.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7410', S3: '7400', S5: '7410', S6: '7404' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            w('VCC_3', 'S6_P14', C.R), w('GND_3', 'S6_P7', C.K),
            // Clock inverter: SW2 -> S6 P1 -> S6 P2 (CLK')
            w('SW_2', 'S6_P1', C.P),
            // Master input 3-input NANDs (S2 = 7410):
            // G1 (P1=J, P2=CLK, P13=Slave Q' -> P12 = MS')
            w('SW_0', 'S2_P1', C.Y), w('SW_2', 'S2_P2', C.P), w('S5_P6', 'S2_P13', C.W),
            // G2 (P3=K, P4=CLK, P5=Slave Q -> P6 = MR')
            w('SW_1', 'S2_P3', C.B), w('SW_2', 'S2_P4', C.P), w('S5_P8', 'S2_P5', C.G),
            // Master SR NAND Latch: Qm = S3 G1 (P1=MS', P2=Qm' -> P3=Qm); Qm' = S5 G1 (P1=Qm, P2=MR', P13=CLR' -> P12=Qm')
            w('S2_P12', 'S3_P1', C.Y), w('S5_P12', 'S3_P2', C.O),
            w('S3_P3', 'S5_P1', C.O), w('S2_P6', 'S5_P2', C.B), w('SW_3', 'S5_P13', C.R),
            // Slave steering NANDs (S3 = 7400 G3, G4):
            // G3 (P9=Qm, P10=CLK' -> P8=SS'), G4 (P12=Qm', P13=CLK' -> P11=SR')
            w('S3_P3', 'S3_P9', C.O), w('S6_P2', 'S3_P10', C.P),
            w('S5_P12', 'S3_P12', C.W), w('S6_P2', 'S3_P13', C.P),
            // Slave SR NAND Latch (S5 = 7410 G2=Q', G3=Q):
            // G3 (P9=SS', P10=Q', P11=Q' -> P8=Q); G2 (P3=Q, P4=SR', P5=CLR' -> P6=Q')
            w('S3_P8', 'S5_P9', C.G), w('S5_P6', 'S5_P10', C.W), w('S5_P10', 'S5_P11', C.W),
            w('S5_P8', 'S5_P3', C.G), w('S3_P11', 'S5_P4', C.B), w('SW_3', 'S5_P5', C.R),
            // Outputs
            w('S3_P3', 'LED_0', C.O), w('S5_P8', 'LED_1', C.G), w('S5_P6', 'LED_2', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Async Clear (CLR\'=0, CLK=0)', switches: { 0: 1, 1: 0, 2: 0, 3: 0 }, expectLeds: { 0: 0, 1: 0, 2: 1 } },
          { label: 'Release Clear (CLR\'=1)', switches: { 0: 1, 1: 0, 2: 0, 3: 1 }, expectLeds: { 0: 0, 1: 0, 2: 1 } },
          { label: 'Set: CLK=1 (J=1, K=0 -> Master=1)', switches: { 0: 1, 1: 0, 2: 1, 3: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Set: CLK=0 -> Slave Q=1', switches: { 0: 1, 1: 0, 2: 0, 3: 1 }, expectLeds: { 1: 1, 2: 0 } },
          { label: 'Toggle: CLK=1 (J=1, K=1 -> Master=0)', switches: { 0: 1, 1: 1, 2: 1, 3: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'Toggle: CLK=0 -> Slave Q=0', switches: { 0: 1, 1: 1, 2: 0, 3: 1 }, expectLeds: { 1: 0, 2: 1 } },
          { label: 'Toggle again: CLK=1 (Master=1)', switches: { 0: 1, 1: 1, 2: 1, 3: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'Toggle again: CLK=0 -> Slave Q=1', switches: { 0: 1, 1: 1, 2: 0, 3: 1 }, expectLeds: { 1: 1, 2: 0 } }
        ]
      }
    },

    {
      id: 'jk_flipflop_7476', number: 'EXP-17', category: 'latches',
      name: 'Negative Edge-Triggered JK Flip-Flop (7476)',
      desc: 'SW0=J, SW1=K, SW2=PRE\', SW3=CLR\', Negative Pulse (-CLK) -> LED 0=Q, LED 1=Q\'.',
      ics: ['7476'],
      objective: 'Verify all four synchronous modes (Hold, Reset, Set, Toggle) and asynchronous Preset/Clear of the 7476 JK Flip-Flop.',
      theory: 'The JK Flip-Flop resolves the SR invalid state by turning J=1, K=1 into a deterministic Toggle (Q -> Q\') on each falling clock edge.',
      equations: ['Q(next) = J.Q\' + K\'.Q (on Falling Edge CLK)'],
      procedure: [
        'Keep SW2 (PRE\')=1 and SW3 (CLR\')=1.',
        'Test J=1, K=0 + Negative Pulse -> Set (Q=1).',
        'Test J=0, K=0 + Negative Pulse -> Hold (Q stays 1).',
        'Test J=0, K=1 + Negative Pulse -> Reset (Q=0).',
        'Test J=1, K=1 + Negative Pulse repeatedly -> Toggle (0 <-> 1).'
      ],
      wiringNotes: [
        'CRITICAL: 7476 uses Pin 5 = VCC (+5V) and Pin 13 = GND (0V)!'
      ],
      commonMistakes: [
        'Using Positive Pulse instead of Negative Pulse (7476 triggers on the falling edge).'
      ],
      applications: 'Universal flip-flop for counters, frequency dividers, and synchronous state machines.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7476' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P13', C.K),
            w('SW_0', 'S1_P4', C.Y), w('SW_1', 'S1_P16', C.B),
            w('SW_2', 'S1_P2', C.O), w('SW_3', 'S1_P3', C.W),
            w('PULSE_NEG', 'S1_P1', C.P),
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Reset (J=0, K=1, -Pulse)', switches: { 0: 0, 1: 1, 2: 1, 3: 1 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } },
          { label: 'Set (J=1, K=0, -Pulse)', switches: { 0: 1, 1: 0, 2: 1, 3: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold (J=0, K=0, -Pulse)', switches: { 0: 0, 1: 0, 2: 1, 3: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Toggle (J=1, K=1, -Pulse)', switches: { 0: 1, 1: 1, 2: 1, 3: 1 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 't_flipflop_74112', number: 'EXP-18', category: 'latches',
      name: 'T Flip-Flop Using 74112 (J = K = T)',
      desc: 'SW0=T, Negative Pulse (-CLK) -> LED 0=Q, LED 1=Q\'. Standard-power 74112 JK-FF.',
      ics: ['74112'],
      objective: 'Convert a 74112 JK Flip-Flop into a negative-edge-triggered T Flip-Flop by tying J and K together.',
      theory: 'When J and K are tied together as T, T=0 gives J=K=0 (Hold) and T=1 gives J=K=1 (Toggle). The 74112 offers standard corner power pins (Pin 16=VCC, Pin 8=GND).',
      equations: ['J = K = T', 'Q(next) = T ^ Q'],
      procedure: [
        'Keep SW0 (T)=1 and click Negative Pulse (-PULSE) to observe Q toggling on every falling edge.',
        'Set SW0 (T)=0 and click -PULSE to verify Hold mode.'
      ],
      wiringNotes: [
        '1PRE\' (Pin 4) and 1CLR\' (Pin 15) are tied to +5V (VCC) for normal operation.'
      ],
      commonMistakes: [
        'Forgetting to tie both 1J (Pin 3) and 1K (Pin 2) to T.'
      ],
      applications: 'Binary counters, divide-by-2^n clock prescalers.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74112' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P4', C.R), w('VCC_2', 'S1_P15', C.R),
            w('SW_0', 'S1_P3', C.Y), w('S1_P3', 'S1_P2', C.Y),
            w('PULSE_NEG', 'S1_P1', C.P),
            w('S1_P5', 'LED_0', C.G), w('S1_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Toggle 1 (T=1, -Pulse)', switches: { 0: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold (T=0, -Pulse)', switches: { 0: 0 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Toggle 2 (T=1, -Pulse)', switches: { 0: 1 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'master_slave_d_ff', number: 'EXP-19', category: 'latches',
      name: 'Master-Slave D Flip-Flop (Cascaded 7475 + 7404)',
      desc: 'SW0=D, SW1=CLK -> LED 0=Master Qm, LED 1=Slave Qs, LED 2=Qs\'. Watch two-phase transfer!',
      ics: ['7475', '7404'],
      objective: 'Build a real Master-Slave D Flip-Flop from two cascaded D latches with inverted clocks to see how edge-triggered behavior emerges from level-sensitive latches.',
      theory: 'When CLK=1, the Master latch (Latch 1) is transparent (Qm = D) while the Slave latch (Latch 3, driven by CLK\') is locked. When CLK falls to 0, Master locks and Slave opens, transferring Qm to final output Qs!',
      equations: ['Master: Qm = D when CLK=1', 'Slave: Qs = Qm when CLK=0 (Falling-Edge Output)'],
      procedure: [
        'Start with SW1 (CLK)=0, SW0 (D)=1 -> notice neither Master nor Slave changes.',
        'Raise SW1 (CLK)=1 -> Master (LED 0) captures 1, while Slave (LED 1) STILL holds 0!',
        'Drop SW1 (CLK)=0 -> Slave (LED 1) updates to 1 on the falling edge!'
      ],
      wiringNotes: [
        '7404 inverts CLK (SW1) to drive 7475 Pin 4 (3C,4C). Master 1Q (Pin 16) drives Slave 3D (Pin 6).'
      ],
      commonMistakes: [
        'Forgetting 7475 non-standard power pins (Pin 5=VCC, Pin 12=GND).'
      ],
      applications: 'Understanding internal CMOS/TTL flip-flop architecture and two-phase clocking.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7475', S2: '7404' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P12', C.K),
            w('VCC_1', 'S2_P14', C.R), w('GND_1', 'S2_P7', C.K),
            w('SW_0', 'S1_P2', C.Y),
            w('SW_1', 'S1_P13', C.P), w('SW_1', 'S2_P1', C.P),
            w('S2_P2', 'S1_P4', C.B),
            w('S1_P16', 'S1_P6', C.O),
            w('S1_P16', 'LED_0', C.O), w('S1_P10', 'LED_1', C.G), w('S1_P11', 'LED_2', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'CLK=1, D=1 (Master=1, Slave=0)', switches: { 0: 1, 1: 1 }, expectLeds: { 0: 1, 1: 0 } },
          { label: 'CLK=0 (Slave captures 1)', switches: { 0: 1, 1: 0 }, expectLeds: { 0: 1, 1: 1 } },
          { label: 'CLK=1, D=0 (Master=0, Slave holds 1)', switches: { 0: 0, 1: 1 }, expectLeds: { 0: 0, 1: 1 } },
          { label: 'CLK=0 (Slave captures 0)', switches: { 0: 0, 1: 0 }, expectLeds: { 0: 0, 1: 0 } }
        ]
      }
    },

    {
      id: 'ff_conv_jk_to_d', number: 'EXP-20', category: 'latches',
      name: 'Flip-Flop Conversion: JK to D Flip-Flop (7476 + 7404)',
      desc: 'SW0=D, Negative Pulse (-CLK) -> LED 0=Q, LED 1=Q\'. Built by wiring J=D, K=D\'.',
      ics: ['7476', '7404'],
      objective: 'Convert a JK Flip-Flop (7476) into a D Flip-Flop using an external inverter (7404).',
      theory: 'By setting J = D and K = D\', D=1 forces J=1, K=0 (Set: Q=1) and D=0 forces J=0, K=1 (Reset: Q=0) on every falling clock edge.',
      equations: ['J = D', 'K = D\'', 'Q(next) = D'],
      procedure: [
        'Set SW0 (D)=1 and click Negative Pulse (-PULSE) -> verify LED 0 (Q)=1.',
        'Set SW0 (D)=0 and click Negative Pulse (-PULSE) -> verify LED 0 (Q)=0.'
      ],
      wiringNotes: [
        'SW0 drives 7476 Pin 4 (1J) directly and Pin 16 (1K) through 7404 Inverter 1.'
      ],
      commonMistakes: [
        'Connecting PRE\' or CLR\' to GND instead of +5V.'
      ],
      applications: 'Flip-flop excitation table design and IC reuse in lab prototyping.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7476', S2: '7404' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P13', C.K),
            w('VCC_1', 'S2_P14', C.R), w('GND_1', 'S2_P7', C.K),
            w('VCC_2', 'S1_P2', C.R), w('VCC_3', 'S1_P3', C.R),
            w('SW_0', 'S1_P4', C.Y), w('SW_0', 'S2_P1', C.Y), w('S2_P2', 'S1_P16', C.B),
            w('PULSE_NEG', 'S1_P1', C.P),
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Clock D=1', switches: { 0: 1 }, pulse: 'neg', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Clock D=0', switches: { 0: 0 }, pulse: 'neg', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'ff_conv_d_to_t', number: 'EXP-21', category: 'latches',
      name: 'Flip-Flop Conversion: D to T Flip-Flop (7474 + 7486)',
      desc: 'SW0=T, Positive Pulse (+CLK) -> LED 0=Q, LED 1=Q\'. Built with D = T ^ Q.',
      ics: ['7474', '7486'],
      objective: 'Convert a positive-edge-triggered D Flip-Flop (7474) into a T Flip-Flop using an XOR feedback gate (7486).',
      theory: 'Since a T flip-flop satisfies Q(next) = T ^ Q, feeding D = T ^ Q into a 7474 makes it hold when T=0 (D=Q) and toggle when T=1 (D=Q\').',
      equations: ['D = T ^ Q', 'Q(next) = T ^ Q'],
      procedure: [
        'Set SW0 (T)=1 and click Positive Pulse (+PULSE) repeatedly -> watch LED 0 toggle.',
        'Set SW0 (T)=0 and click +PULSE -> watch LED 0 hold its state.'
      ],
      wiringNotes: [
        '7474 Pin 5 (1Q) loops back to 7486 Pin 2; 7486 Pin 3 drives 7474 Pin 2 (1D).'
      ],
      commonMistakes: [
        'Using Negative Pulse instead of Positive Pulse (7474 triggers on rising edge).'
      ],
      applications: 'FPGA/ASIC synthesis where hardware primitives are exclusively D Flip-Flops.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474', S3: '7486' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S2_P1', C.R), w('VCC_3', 'S2_P4', C.R),
            w('SW_0', 'S3_P1', C.Y), w('S2_P5', 'S3_P2', C.O), w('S3_P3', 'S2_P2', C.B),
            w('PULSE_POS', 'S2_P3', C.P),
            w('S2_P5', 'LED_0', C.G), w('S2_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Toggle 0->1 (T=1, +Pulse)', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold 1 (T=0, +Pulse)', switches: { 0: 0 }, pulse: 'pos', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Toggle 1->0 (T=1, +Pulse)', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    {
      id: 'sr_using_d_ff', number: 'EXP-22', category: 'latches',
      name: 'SR Latch / Flip-Flop Using D Flip-Flop (7474 + Gates)',
      desc: 'SW0=R (Reset), SW1=S (Set), +PULSE -> LED 0=Q, LED 1=Q\'. Implements D = S + R\'.Q using 7474 + 7404 + 7408 + 7432.',
      ics: ['7474', '7404', '7408', '7432'],
      objective: 'Implement an SR Latch / SR Flip-Flop using a 7474 D Flip-Flop and combinational feedback logic (D = S + R\'.Q).',
      theory: 'Using the characteristic equation Q(next) = S + R\'.Q and setting D = Q(next), a D Flip-Flop behaves exactly as an SR Flip-Flop: S=1,R=0 sets Q=1; S=0,R=1 resets Q=0; S=0,R=0 holds Q via R\'.Q feedback. Note you can also use 7474 PRE\' and CLR\' directly as an asynchronous Active-LOW SR Latch.',
      equations: ['D = S + R\' . Q', 'Q(next) = S + R\' . Q (on Rising Edge CLK)'],
      procedure: [
        'Set SW1 (S)=1, SW0 (R)=0 and click +PULSE -> LED 0 (Q) sets to 1.',
        'Return SW1 (S)=0, SW0 (R)=0 and click +PULSE -> Q holds 1 (memory retained!).',
        'Set SW0 (R)=1, SW1 (S)=0 and click +PULSE -> Q resets to 0.',
        'Return both to 0 and click +PULSE -> Q holds 0.'
      ],
      wiringNotes: [
        '7404 inverts R (SW0) to R\'; 7408 computes R\'.Q; 7432 computes D = S + R\'.Q and feeds 7474 Pin 2 (1D).'
      ],
      commonMistakes: [
        'Forgetting to tie 7474 PRE\' (Pin 4) and CLR\' (Pin 1) to +5V.'
      ],
      applications: 'Flip-flop conversion labs and synthesizing SR storage on D-FF-only FPGA/ASIC fabrics.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474', S3: '7404', S5: '7408', S6: '7432' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            w('VCC_3', 'S6_P14', C.R), w('GND_3', 'S6_P7', C.K),
            // Tie PRE' (P4) and CLR' (P1) HIGH
            w('VCC_4', 'S2_P1', C.R), w('VCC_4', 'S2_P4', C.R),
            // R' = NOT R (SW0 -> S3 P1 -> P2)
            w('SW_0', 'S3_P1', C.Y),
            // R'.Q (S3 P2 & S2 P5 -> S5 P3)
            w('S3_P2', 'S5_P1', C.W), w('S2_P5', 'S5_P2', C.O),
            // D = S + R'.Q (SW1 & S5 P3 -> S6 P3 -> S2 P2)
            w('SW_1', 'S6_P1', C.B), w('S5_P3', 'S6_P2', C.W), w('S6_P3', 'S2_P2', C.P),
            // Clock + Outputs
            w('PULSE_POS', 'S2_P3', C.P),
            w('S2_P5', 'LED_0', C.G), w('S2_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Set (S=1, R=0, +Pulse)', switches: { 0: 0, 1: 1 }, pulse: 'pos', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Hold 1 (S=0, R=0, +Pulse)', switches: { 0: 0, 1: 0 }, pulse: 'pos', expectLeds: { 0: 1, 1: 0 } },
          { label: 'Reset (S=0, R=1, +Pulse)', switches: { 0: 1, 1: 0 }, pulse: 'pos', expectLeds: { 0: 0, 1: 1 } },
          { label: 'Hold 0 (S=0, R=0, +Pulse)', switches: { 0: 0, 1: 0 }, pulse: 'pos', expectLeds: { 0: 0, 1: 1 } }
        ]
      }
    },

    // =========================================================================
    // CATEGORY 3: MULTIPLEXERS & DEMULTIPLEXERS
    // =========================================================================
    {
      id: 'mux_2x1_74157', number: 'EXP-23', category: 'mux',
      name: '2-to-1 Multiplexer (74157 Quad 2:1 MUX)',
      desc: 'SW0=Select (0=A, 1=B), SW1=1A, SW2=1B -> LED 0=1Y.',
      ics: ['74157'],
      objective: 'Verify 2-to-1 data selection using the 74157 Quad 2:1 Multiplexer.',
      theory: 'When Active-LOW Strobe G\'=0, Select S=0 routes input A to output Y, and S=1 routes input B to output Y.',
      equations: ['1Y = S\' . 1A + S . 1B'],
      procedure: [
        'Set SW0 (S)=0 and toggle SW1 (1A): LED 0 follows 1A while ignoring SW2 (1B).',
        'Set SW0 (S)=1 and toggle SW2 (1B): LED 0 follows 1B while ignoring SW1 (1A).'
      ],
      wiringNotes: [
        'Pin 15 (G\') is tied to GND to enable all 4 multiplexers.'
      ],
      commonMistakes: [
        'Leaving Strobe Pin 15 tied to +5V forces all outputs to 0.'
      ],
      applications: 'CPU bus selection, ALU operand muxing, dual-port register selection.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74157' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P15', C.K),
            w('SW_0', 'S1_P1', C.P), w('SW_1', 'S1_P2', C.Y), w('SW_2', 'S1_P3', C.B),
            w('S1_P4', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1, 2], inputLabels: ['S (SW0)', '1A (SW1)', '1B (SW2)'],
        outputLeds: [0], outputLabels: ['1Y (L0)'],
        expected: ([s, a, b]) => [s ? b : a]
      }
    },

    {
      id: 'mux_74153', number: 'EXP-24', category: 'mux',
      name: '4-to-1 Multiplexer (74153)',
      desc: 'SW0-SW1 select channel (A,B). SW2-SW5 drive 1C0-1C3 -> Output 1Y on LED 0.',
      ics: ['74153'],
      objective: 'Verify 4-to-1 multiplexing using the 74153 Dual 4:1 MUX.',
      theory: 'Two select inputs B (MSB) and A (LSB) route one of four data lines (1C0-1C3) to output 1Y when Enable 1G\' is LOW.',
      equations: ['1Y = B\'A\'C0 + B\'AC1 + BA\'C2 + BAC3'],
      procedure: [
        'Set SW2-SW5 to a distinct pattern (e.g., 0, 1, 0, 0).',
        'Step SW1 (B) and SW0 (A) through 00, 01, 10, 11 and confirm LED 0 mirrors the selected channel.'
      ],
      wiringNotes: [
        'Pin 14 = Select A (LSB), Pin 2 = Select B (MSB), Pin 1 = 1G\' (GND).'
      ],
      commonMistakes: [
        'Reversing C0-C3 pin order (C0 is Pin 6, C1 is Pin 5, C2 is Pin 4, C3 is Pin 3).'
      ],
      applications: 'Parallel-to-serial data conversion and 3-variable Boolean function synthesis.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74153' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P1', C.K),
            w('SW_0', 'S1_P14', C.Y), w('SW_1', 'S1_P2', C.B),
            w('SW_2', 'S1_P6', C.G), w('SW_3', 'S1_P5', C.G), w('SW_4', 'S1_P4', C.G), w('SW_5', 'S1_P3', C.G),
            w('S1_P7', 'LED_0', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [1, 0, 2, 3], inputLabels: ['B(SW1)', 'A(SW0)', 'C0(SW2)', 'C1(SW3)'],
        outputLeds: [0], outputLabels: ['1Y (L0)'],
        expected: ([b, a, c0, c1]) => {
          const sel = (b << 1) | a;
          return [[c0, c1, 0, 0][sel]];
        }
      }
    },

    {
      id: 'mux_74151', number: 'EXP-25', category: 'mux',
      name: '8-to-1 Multiplexer (74151)',
      desc: 'SW0-SW2 select channel (A,B,C); SW3-SW6 drive D0-D3. LED 0=Y, LED 1=W(Y\').',
      ics: ['74151'],
      objective: 'Verify 8-to-1 data routing and complementary outputs (Y and W) on the 74151 MUX.',
      theory: 'Select lines C, B, A choose 1 of 8 inputs D0-D7. Strobe G\' (Pin 7) must be LOW. Output Y is true, W is inverted.',
      equations: ['Y = D[C.4 + B.2 + A]', 'W = Y\''],
      procedure: [
        'Set SW3-SW6 (D0-D3) to any 4-bit pattern and sweep SW2-SW0 through 000-011.',
        'Verify LED 0 matches the selected input and LED 1 is always its complement.'
      ],
      wiringNotes: [
        'Select lines: A=Pin 11, B=Pin 10, C=Pin 9. Strobe G\'=Pin 7 (GND).'
      ],
      commonMistakes: [
        'Leaving G\' (Pin 7) HIGH disables the MUX (Y=0, W=1 always).'
      ],
      applications: 'Time-division multiplexing and 3/4-variable universal logic implementation.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 1, 0, 0],
          sockets: mkSockets({ S1: '74151' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P7', C.K),
            w('SW_0', 'S1_P11', C.Y), w('SW_1', 'S1_P10', C.B), w('SW_2', 'S1_P9', C.P),
            w('SW_3', 'S1_P4', C.G), w('SW_4', 'S1_P3', C.G), w('SW_5', 'S1_P2', C.G), w('SW_6', 'S1_P1', C.G),
            w('S1_P5', 'LED_0', C.O), w('S1_P6', 'LED_1', C.W)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['C(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1], outputLabels: ['Y (L0)', 'W (L1)'],
        expected: ([c, b, a]) => {
          const sel = (c << 2) | (b << 1) | a;
          const y = sel === 2 ? 1 : 0; // SW5 (D2) is 1 in default state
          return [y, y ? 0 : 1];
        }
      }
    },

    {
      id: 'demux_1x4_74155', number: 'EXP-26', category: 'mux',
      name: '1-to-4 Demultiplexer (74155)',
      desc: 'SW0=A, SW1=B (Select), SW2=Data (1C) -> Active-LOW outputs 1Y0\'-1Y3\' on LEDs 0-3.',
      ics: ['74155'],
      objective: 'Demonstrate 1-to-4 demultiplexing by routing a single data input to one of 4 output lines.',
      theory: 'When Data (1C)=1 and Strobe (1G\')=0, the output selected by (B, A) goes LOW (0) while the other 3 outputs remain HIGH (1). When Data=0, all outputs stay HIGH.',
      equations: ['1Yk\' = (1C . m_k)\' for k in {0,1,2,3}'],
      procedure: [
        'Set SW2 (Data)=1 and sweep SW1 (B), SW0 (A) through 00, 01, 10, 11.',
        'Observe the single dark (Active-LOW) LED move across LED 0 to LED 3.',
        'Set SW2 (Data)=0: all 4 LEDs stay HIGH (1).'
      ],
      wiringNotes: [
        'Pin 1 = 1C (Data), Pin 2 = 1G\' (GND), Pin 13 = A, Pin 3 = B.'
      ],
      commonMistakes: [
        'Forgetting outputs are Active-LOW (the selected line is 0, unselected lines are 1).'
      ],
      applications: 'Serial-to-parallel data distribution and memory chip-select routing.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74155' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P2', C.K),
            w('SW_0', 'S1_P13', C.Y), w('SW_1', 'S1_P3', C.B), w('SW_2', 'S1_P1', C.P),
            w('S1_P7', 'LED_0', C.G), w('S1_P6', 'LED_1', C.G), w('S1_P5', 'LED_2', C.G), w('S1_P4', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['D(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1, 2, 3], outputLabels: ['Y0\'', 'Y1\'', 'Y2\'', 'Y3\''],
        expected: ([d, b, a]) => {
          const out = [1, 1, 1, 1];
          if (d === 1) out[(b << 1) | a] = 0;
          return out;
        }
      }
    },

    {
      id: 'demux_1x8_74138', number: 'EXP-27', category: 'mux',
      name: '1-to-8 Demultiplexer (74138)',
      desc: 'SW0-SW2=Select (A,B,C), SW3=Data (G1) -> Active-LOW outputs Y0\'-Y7\' on LEDs 0-7.',
      ics: ['74138'],
      objective: 'Use the 74138 enable pin G1 as a serial data input to operate it as a 1-to-8 Demultiplexer.',
      theory: 'When G2A\'=G2B\'=0, the active-HIGH enable G1 acts as the Demux Data input. Data=1 activates the selected output LOW; Data=0 keeps all 8 outputs HIGH.',
      equations: ['Yk\' = (Data . m_k)\' for k in {0..7}'],
      procedure: [
        'Set SW3 (Data)=1 and step SW2, SW1, SW0 from 000 to 111.',
        'Watch the Active-LOW (OFF) indicator move across LED 0 through LED 7.',
        'Flip SW3 (Data)=0: all 8 LEDs turn ON (HIGH, inactive).'
      ],
      wiringNotes: [
        'SW3 connects to G1 (Pin 6) instead of tying Pin 6 permanently to VCC.'
      ],
      commonMistakes: [
        'Forgetting to ground both G2A\' (Pin 4) and G2B\' (Pin 5).'
      ],
      applications: '8-channel serial data demultiplexing and peripheral chip selection.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74138' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('GND_1', 'S1_P4', C.K), w('GND_2', 'S1_P5', C.K),
            w('SW_3', 'S1_P6', C.O),
            w('SW_0', 'S1_P1', C.Y), w('SW_1', 'S1_P2', C.B), w('SW_2', 'S1_P3', C.P),
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P12', 'LED_3', C.G),
            w('S1_P11', 'LED_4', C.O), w('S1_P10', 'LED_5', C.O), w('S1_P9', 'LED_6', C.O), w('S1_P7', 'LED_7', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['D(SW3)', 'C', 'B', 'A'],
        outputLeds: [0, 1, 2, 3, 4, 5, 6, 7], outputLabels: ['Y0\'', 'Y1\'', 'Y2\'', 'Y3\'', 'Y4\'', 'Y5\'', 'Y6\'', 'Y7\''],
        expected: ([d, c, b, a]) => {
          const out = [1, 1, 1, 1, 1, 1, 1, 1];
          if (d === 1) out[(c << 2) | (b << 1) | a] = 0;
          return out;
        }
      }
    },

    {
      id: 'mux_boolean_fn', number: 'EXP-28', category: 'mux',
      name: 'Boolean Function via 8:1 MUX (74151)',
      desc: 'Implements F(C,B,A) = Sum m(1,2,4,7) (3-bit Odd Parity / Full Adder Sum) on LED 0.',
      ics: ['74151'],
      objective: 'Demonstrate how an 8-to-1 Multiplexer acts as a universal lookup table (LUT) to implement any 3-variable Boolean function.',
      theory: 'By wiring D1, D2, D4, D7 to +5V (1) and D0, D3, D5, D6 to GND (0), the 74151 directly evaluates F(C,B,A) = Sum m(1,2,4,7) = A ^ B ^ C with zero extra logic gates.',
      equations: ['F(C,B,A) = Sum m(1, 2, 4, 7) = C ^ B ^ A'],
      procedure: [
        'Sweep SW2 (C), SW1 (B), SW0 (A) through all 8 combinations 000 to 111.',
        'Verify LED 0 lights HIGH for minterms 1, 2, 4, and 7 (odd number of 1s).'
      ],
      wiringNotes: [
        'Minterms 1,2,4,7 (Pins 3, 2, 15, 12) tie to +5V; 0,3,5,6 (Pins 4, 1, 14, 13) tie to GND.'
      ],
      commonMistakes: [
        'Mixing up D0-D7 pin locations (D0=P4, D1=P3, D2=P2, D3=P1, D4=P15, D5=P14, D6=P13, D7=P12).'
      ],
      applications: 'FPGA Lookup Tables (LUTs) and rapid combinational logic implementation.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74151' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P7', C.K),
            w('SW_0', 'S1_P11', C.Y), w('SW_1', 'S1_P10', C.B), w('SW_2', 'S1_P9', C.P),
            // 1s: D1(P3), D2(P2), D4(P15), D7(P12)
            w('VCC_1', 'S1_P3', C.R), w('VCC_2', 'S1_P2', C.R), w('VCC_3', 'S1_P15', C.R), w('VCC_4', 'S1_P12', C.R),
            // 0s: D0(P4), D3(P1), D5(P14), D6(P13)
            w('GND_2', 'S1_P4', C.K), w('GND_3', 'S1_P1', C.K), w('GND_4', 'S1_P14', C.K), w('GND_4', 'S1_P13', C.K),
            w('S1_P5', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['C(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0], outputLabels: ['F(C,B,A) (L0)'],
        expected: ([c, b, a]) => [c ^ b ^ a]
      }
    },

    // =========================================================================
    // CATEGORY 4: ENCODERS & DECODERS
    // =========================================================================
    {
      id: 'decoder_2x4', number: 'EXP-29', category: 'decoders',
      name: '2-to-4 Line Decoder (74139)',
      desc: 'SW0 (A) & SW1 (B) select Active-LOW output Y0\'-Y3\' on LEDs 0-3.',
      ics: ['74139'],
      objective: 'Verify 2-to-4 binary decoding with Active-LOW outputs using the 74139 Dual Decoder.',
      theory: 'A 2-to-4 decoder converts a 2-bit binary code (B, A) into 4 mutually exclusive output lines. When 1G\'=0, exactly one output goes LOW.',
      equations: ['1Yk\' = 0 iff (1G\'=0 and 2B+A = k)'],
      procedure: [
        'Toggle SW1 (B) and SW0 (A) through 00, 01, 10, 11.',
        'Verify the corresponding Active-LOW LED turns OFF while the other 3 remain ON.'
      ],
      wiringNotes: [
        'Pin 1 (1G\') is grounded to enable Decoder 1.'
      ],
      commonMistakes: [
        'Swapping LSB (1A, Pin 2) and MSB (1B, Pin 3).'
      ],
      applications: 'Memory bank selection and 2-bit instruction opcode decoding.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74139' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P1', C.K),
            w('SW_0', 'S1_P2', C.Y), w('SW_1', 'S1_P3', C.B),
            w('S1_P4', 'LED_0', C.G), w('S1_P5', 'LED_1', C.G), w('S1_P6', 'LED_2', C.G), w('S1_P7', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [1, 0], inputLabels: ['B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1, 2, 3], outputLabels: ['Y0\'', 'Y1\'', 'Y2\'', 'Y3\''],
        expected: ([b, a]) => {
          const out = [1, 1, 1, 1];
          out[(b << 1) | a] = 0;
          return out;
        }
      }
    },

    {
      id: 'decoder_74138', number: 'EXP-30', category: 'decoders',
      name: '3-to-8 Line Decoder (74138)',
      desc: 'SW0-SW2 select A,B,C. Watch Active-LOW Y0\'-Y7\' on LEDs 0-7!',
      ics: ['74138'],
      objective: 'Verify 3-to-8 binary decoding using the 74138 IC.',
      theory: 'When G1=1 and G2A\'=G2B\'=0, the 3-bit code (C, B, A) activates exactly one of 8 Active-LOW outputs Y0\'-Y7\'.',
      equations: ['Yk\' = (m_k)\' for k = 0..7'],
      procedure: [
        'Cycle SW2 (C), SW1 (B), SW0 (A) from 000 to 111.',
        'Verify the corresponding output LED turns LOW (OFF) while the other 7 remain HIGH.'
      ],
      wiringNotes: [
        'G1 (Pin 6) connects to +5V; G2A\' (Pin 4) and G2B\' (Pin 5) connect to GND.'
      ],
      commonMistakes: [
        'Forgetting Pin 6 (G1) must be HIGH (+5V) to enable the 74138.'
      ],
      applications: 'Microprocessor I/O port address decoding and minterm generation.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74138' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P6', C.R), w('GND_1', 'S1_P4', C.K), w('GND_2', 'S1_P5', C.K),
            w('SW_0', 'S1_P1', C.Y), w('SW_1', 'S1_P2', C.B), w('SW_2', 'S1_P3', C.P),
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P12', 'LED_3', C.G),
            w('S1_P11', 'LED_4', C.O), w('S1_P10', 'LED_5', C.O), w('S1_P9', 'LED_6', C.O), w('S1_P7', 'LED_7', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['C(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1, 2, 3, 4, 5, 6, 7], outputLabels: ['Y0\'', 'Y1\'', 'Y2\'', 'Y3\'', 'Y4\'', 'Y5\'', 'Y6\'', 'Y7\''],
        expected: ([c, b, a]) => {
          const out = [1, 1, 1, 1, 1, 1, 1, 1];
          out[(c << 2) | (b << 1) | a] = 0;
          return out;
        }
      }
    },

    {
      id: 'decoder_4x16', number: 'EXP-31', category: 'decoders',
      name: '4-to-16 Line Decoder (Cascaded Dual 74138)',
      desc: 'SW0-SW3 select 0-15. LED 0-3 show Y0\'-Y3\' (S1), LED 4-7 show Y8\'-Y11\' (S4).',
      ics: ['74138'],
      objective: 'Cascade two 3-to-8 decoders (74138) using MSB D (SW3) on their enable pins to build a 4-to-16 decoder.',
      theory: 'MSB D (SW3) connects to Active-LOW G2A\' of Decoder 1 (codes 0-7) and Active-HIGH G1 of Decoder 2 (codes 8-15). When D=0, Decoder 1 is active; when D=1, Decoder 2 is active.',
      equations: ['Lower Bank (0-7): D=0 -> S1 active', 'Upper Bank (8-15): D=1 -> S4 active'],
      procedure: [
        'Set SW3 (D)=0 and test SW0-SW2 = 000..011 -> watch LED 0-3 (Y0\'-Y3\') go LOW.',
        'Set SW3 (D)=1 and test SW0-SW2 = 000..011 -> watch LED 4-7 (Y8\'-Y11\') go LOW.',
        'Inspect S1 or S4 in the Pinout Inspector to observe all 16 decoded outputs live.'
      ],
      wiringNotes: [
        'SW3 drives S1 Pin 4 (G2A\') and S4 Pin 6 (G1) with zero extra inverter needed!'
      ],
      commonMistakes: [
        'Wiring SW3 to the same polarity enable on both decoders.'
      ],
      applications: 'Expanding memory address space with standard MSI decoders.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74138', S4: '74138' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S4_P16', C.R), w('GND_1', 'S4_P8', C.K),
            // S1 (Lower 0-7): G1=VCC, G2B'=GND, G2A'=SW3(D)
            w('VCC_2', 'S1_P6', C.R), w('GND_2', 'S1_P5', C.K), w('SW_3', 'S1_P4', C.O),
            // S4 (Upper 8-15): G1=SW3(D), G2A'=GND, G2B'=GND
            w('SW_3', 'S4_P6', C.O), w('GND_3', 'S4_P4', C.K), w('GND_4', 'S4_P5', C.K),
            // Shared A, B, C
            w('SW_0', 'S1_P1', C.Y), w('SW_1', 'S1_P2', C.B), w('SW_2', 'S1_P3', C.P),
            w('S1_P1', 'S4_P1', C.Y), w('S1_P2', 'S4_P2', C.B), w('S1_P3', 'S4_P3', C.P),
            // LEDs 0-3 = Y0'-Y3', LEDs 4-7 = Y8'-Y11'
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P12', 'LED_3', C.G),
            w('S4_P15', 'LED_4', C.O), w('S4_P14', 'LED_5', C.O), w('S4_P13', 'LED_6', C.O), w('S4_P12', 'LED_7', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 1, 0], inputLabels: ['D(SW3)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1, 2, 3, 4, 5, 6, 7], outputLabels: ['Y0\'', 'Y1\'', 'Y2\'', 'Y3\'', 'Y8\'', 'Y9\'', 'Y10\'', 'Y11\''],
        expected: ([d, b, a]) => {
          const out = [1, 1, 1, 1, 1, 1, 1, 1];
          const idx = (b << 1) | a;
          out[d ? (4 + idx) : idx] = 0;
          return out;
        }
      }
    },

    {
      id: 'octal_binary_encoder', number: 'EXP-32', category: 'decoders',
      name: 'Octal-to-Binary 8-to-3 Encoder (2x 7432)',
      desc: 'Turn ON any switch SW0-SW7 (D0-D7) -> 3-bit binary A0,A1,A2 on LEDs 0-2!',
      ics: ['7432'],
      objective: 'Implement an 8-to-3 octal-to-binary encoder using OR gate trees (2x 7432).',
      theory: 'Each output bit is the OR of all octal inputs whose binary representation has a 1 in that bit position.',
      equations: ['A0 = D1 + D3 + D5 + D7', 'A1 = D2 + D3 + D6 + D7', 'A2 = D4 + D5 + D6 + D7'],
      procedure: [
        'Turn ON one switch at a time from SW0 to SW7.',
        'Verify LED 2 (A2), LED 1 (A1), LED 0 (A0) display its 3-bit binary code.'
      ],
      wiringNotes: [
        'Uses 7 OR gates across two 7432 ICs (S2 and S3) to combine the 4 terms per output bit.'
      ],
      commonMistakes: [
        'Turning ON multiple switches simultaneously without a priority encoder produces the bitwise OR of their codes.'
      ],
      applications: 'Keypad encoding and interrupt request line encoding.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 1, 0, 0],
          sockets: mkSockets({ S2: '7432', S3: '7432' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_1', 'S2_P1', C.Y), w('SW_3', 'S2_P2', C.Y),
            w('SW_5', 'S2_P4', C.O), w('SW_7', 'S2_P5', C.O),
            w('S2_P3', 'S2_P9', C.Y), w('S2_P6', 'S2_P10', C.O), w('S2_P8', 'LED_0', C.G),
            w('SW_6', 'S2_P12', C.P), w('S2_P5', 'S2_P13', C.P),
            w('SW_2', 'S3_P1', C.B), w('S2_P2', 'S3_P2', C.B),
            w('S3_P3', 'S3_P4', C.B), w('S2_P11', 'S3_P5', C.P), w('S3_P6', 'LED_1', C.G),
            w('SW_4', 'S3_P9', C.W), w('S2_P4', 'S3_P10', C.W),
            w('S3_P8', 'S3_P12', C.W), w('S2_P11', 'S3_P13', C.P), w('S3_P11', 'LED_2', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'D1=1 -> 001', switches: { 0: 0, 1: 1, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }, expectLeds: { 0: 1, 1: 0, 2: 0 } },
          { label: 'D5=1 -> 101', switches: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 0, 7: 0 }, expectLeds: { 0: 1, 1: 0, 2: 1 } },
          { label: 'D7=1 -> 111', switches: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 1 }, expectLeds: { 0: 1, 1: 1, 2: 1 } }
        ]
      }
    },

    {
      id: 'priority_encoder_74148', number: 'EXP-33', category: 'decoders',
      name: '8-to-3 Priority Encoder (74148)',
      desc: 'SW0-SW7 drive Active-LOW inputs 0\'-7\'. Highest LOW input encodes to A0\'-A2\' (LED 0-2) + GS\' (LED 3).',
      ics: ['74148'],
      objective: 'Verify priority resolution on the 74148 Active-LOW 8-to-3 Priority Encoder.',
      theory: 'Unlike a simple OR encoder, the 74148 resolves simultaneous active inputs by encoding ONLY the highest-numbered Active-LOW input (7\' has highest priority). Outputs A2\', A1\', A0\' and GS\' are Active-LOW.',
      equations: ['A2\'A1\'A0\' = (7 - highest_active_LOW_index)_binary'],
      procedure: [
        'Start with all SW0-SW7 = 1 (inactive). Turn SW5=0: outputs show complement of 5 (010 -> A2\'=0, A1\'=1, A0\'=0).',
        'Now ALSO turn SW2=0 while SW5 is still 0: outputs do NOT change because input 5 has higher priority than 2!',
        'Now turn SW7=0: outputs immediately change to 000 (complement of 7).'
      ],
      wiringNotes: [
        'EI\' (Pin 5) connects to GND. Active-LOW outputs: A0\'=Pin 9, A1\'=Pin 7, A2\'=Pin 6, GS\'=Pin 14.'
      ],
      commonMistakes: [
        'Forgetting that 74148 inputs and outputs are ALL Active-LOW.'
      ],
      applications: 'CPU hardware interrupt controllers (PIC) and priority arbiters.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 1, 1, 0, 1, 1],
          sockets: mkSockets({ S1: '74148' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P5', C.K),
            w('SW_0', 'S1_P10', C.Y), w('SW_1', 'S1_P11', C.Y), w('SW_2', 'S1_P12', C.Y), w('SW_3', 'S1_P13', C.Y),
            w('SW_4', 'S1_P1', C.B), w('SW_5', 'S1_P2', C.B), w('SW_6', 'S1_P3', C.B), w('SW_7', 'S1_P4', C.B),
            w('S1_P9', 'LED_0', C.G), w('S1_P7', 'LED_1', C.G), w('S1_P6', 'LED_2', C.G), w('S1_P14', 'LED_3', C.O)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Only 5\'=0 -> A\'=010, GS\'=0', switches: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 0, 6: 1, 7: 1 }, expectLeds: { 0: 0, 1: 1, 2: 0, 3: 0 } },
          { label: '5\'=0 & 2\'=0 -> Priority 5 wins', switches: { 0: 1, 1: 1, 2: 0, 3: 1, 4: 1, 5: 0, 6: 1, 7: 1 }, expectLeds: { 0: 0, 1: 1, 2: 0, 3: 0 } },
          { label: '7\'=0 wins -> A\'=000, GS\'=0', switches: { 0: 1, 1: 1, 2: 0, 3: 1, 4: 1, 5: 0, 6: 1, 7: 0 }, expectLeds: { 0: 0, 1: 0, 2: 0, 3: 0 } }
        ]
      }
    },

    {
      id: 'bcd_decimal_7442', number: 'EXP-34', category: 'decoders',
      name: 'BCD-to-Decimal Decoder (7442)',
      desc: 'SW0-SW3 input BCD (A,B,C,D) -> Active-LOW decimal outputs Y0\'-Y7\' on LEDs 0-7 (Y8\'-Y9\' in Inspector).',
      ics: ['7442'],
      objective: 'Decode 4-bit BCD numbers (0-9) into 10 Active-LOW decimal outputs using the 7442 IC.',
      theory: 'For valid BCD inputs 0000-1001, exactly one output goes LOW. For invalid BCD codes 1010-1111 (10-15), all outputs remain HIGH (blank).',
      equations: ['Yk\' = 0 iff BCD(D,C,B,A) == k (0 <= k <= 9)'],
      procedure: [
        'Enter BCD digits 0 through 7 on SW3-SW0 and watch the corresponding LED go LOW.',
        'Enter invalid BCD 1010 (10): verify all outputs stay HIGH.'
      ],
      wiringNotes: [
        'Inputs: A=Pin 15, B=Pin 14, C=Pin 13, D=Pin 12.'
      ],
      commonMistakes: [
        'Reversing bit order (A is Pin 15, D is Pin 12).'
      ],
      applications: 'Decimal display drivers and BCD counter state decoding.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7442' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('SW_0', 'S1_P15', C.Y), w('SW_1', 'S1_P14', C.B), w('SW_2', 'S1_P13', C.P), w('SW_3', 'S1_P12', C.O),
            w('S1_P1', 'LED_0', C.G), w('S1_P2', 'LED_1', C.G), w('S1_P3', 'LED_2', C.G), w('S1_P4', 'LED_3', C.G),
            w('S1_P5', 'LED_4', C.O), w('S1_P6', 'LED_5', C.O), w('S1_P7', 'LED_6', C.O), w('S1_P9', 'LED_7', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['D', 'C', 'B', 'A'],
        outputLeds: [0, 1, 2, 3, 4, 5, 6, 7], outputLabels: ['0\'', '1\'', '2\'', '3\'', '4\'', '5\'', '6\'', '7\''],
        expected: ([d, c, b, a]) => {
          const out = [1, 1, 1, 1, 1, 1, 1, 1];
          const v = (d << 3) | (c << 2) | (b << 1) | a;
          if (v <= 7) out[v] = 0;
          return out;
        }
      }
    },

    {
      id: 'bcd_7seg_7447', number: 'EXP-35', category: 'decoders',
      name: 'BCD-to-7-Segment Decoder (7447 + Live Display)',
      desc: 'SW0-SW3 enter BCD (A,B,C,D). Watch segments a-g on LEDs 0-6 AND the live 7-segment display in Inspector!',
      ics: ['7447'],
      objective: 'Drive a common-anode 7-segment display using the 7447 BCD-to-7-Segment Decoder and test Lamp Test (LT\').',
      theory: 'The 7447 converts 4-bit BCD (D,C,B,A) into 7 Active-LOW outputs (a-g) that illuminate a common-anode 7-segment LED display. Click the 7447 IC to view the live glowing digit in the Inspector!',
      equations: ['BCD(D,C,B,A) -> Active-LOW segments a, b, c, d, e, f, g'],
      procedure: [
        'Enter BCD digits 0-9 using SW3 (D), SW2 (C), SW1 (B), SW0 (A).',
        'Watch the live 7-segment LED digit update in the right-hand IC Inspector (or Pinout drawer on mobile).',
        'Note LEDs 0-6 show raw Active-LOW signals (0 = segment ON).'
      ],
      wiringNotes: [
        'Segments: a=P13, b=P12, c=P11, d=P10, e=P9, f=P15, g=P14.'
      ],
      commonMistakes: [
        'Grounding BI/RBO\' (Pin 4) blanks all segments.'
      ],
      applications: 'Digital clocks, multimeters, frequency counters, and lab instrument readouts.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 0, 0, 0, 0, 0], // Digit 5
          sockets: mkSockets({ S1: '7447' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P3', C.R), w('VCC_2', 'S1_P4', C.R),
            w('SW_0', 'S1_P7', C.Y), w('SW_1', 'S1_P1', C.B), w('SW_2', 'S1_P2', C.P), w('SW_3', 'S1_P6', C.O),
            w('S1_P13', 'LED_0', C.G), w('S1_P12', 'LED_1', C.G), w('S1_P11', 'LED_2', C.G),
            w('S1_P10', 'LED_3', C.G), w('S1_P9', 'LED_4', C.O), w('S1_P15', 'LED_5', C.O), w('S1_P14', 'LED_6', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['D', 'C', 'B', 'A'],
        outputLeds: [0, 1, 2, 3, 4, 5, 6], outputLabels: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        expected: ([d, c, b, a]) => {
          const tbl = [
            [0,0,0,0,0,0,1],[1,0,0,1,1,1,1],[0,0,1,0,0,1,0],[0,0,0,0,1,1,0],
            [1,0,0,1,1,0,0],[0,1,0,0,1,0,0],[0,1,0,0,0,0,0],[0,0,0,1,1,1,1],
            [0,0,0,0,0,0,0],[0,0,0,0,1,0,0],[1,1,1,0,0,1,0],[1,1,0,0,1,1,0],
            [1,0,1,1,1,0,0],[0,1,1,0,1,0,0],[1,1,1,0,0,0,0],[1,1,1,1,1,1,1]
          ];
          return tbl[(d << 3) | (c << 2) | (b << 1) | a];
        }
      }
    },

    // =========================================================================
    // CATEGORY 5: ARITHMETIC CIRCUITS & ALU
    // =========================================================================
    {
      id: 'half_adder', number: 'EXP-36', category: 'arithmetic',
      name: 'Half Adder (7486 XOR + 7408 AND)',
      desc: 'SW0 (A) + SW1 (B) -> LED 0 = Sum (A^B), LED 1 = Carry (A.B).',
      ics: ['7486', '7408'],
      objective: 'Design and verify a 1-bit Half Adder using XOR (7486) and AND (7408) gates.',
      theory: 'A Half Adder adds two single bits A and B, producing Sum = A ^ B and Carry = A . B.',
      equations: ['Sum = A ^ B', 'Carry = A . B'],
      procedure: [
        'Test all 4 combinations of SW0 (A) and SW1 (B): 0+0=00, 0+1=01, 1+0=01, 1+1=10.'
      ],
      wiringNotes: [
        'SW0 and SW1 feed both 7486 Gate 1 and 7408 Gate 1 in parallel.'
      ],
      commonMistakes: [
        'Swapping Sum (LED 0) and Carry (LED 1) when reading the 2-bit result.'
      ],
      applications: 'LSB stage of binary adders and building block of Full Adders.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '7408' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            w('S2_P1', 'S3_P1', C.Y), w('S2_P2', 'S3_P2', C.B),
            w('S2_P3', 'LED_0', C.G), w('S3_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['A(SW0)', 'B(SW1)'],
        outputLeds: [0, 1], outputLabels: ['Sum(L0)', 'Carry(L1)'],
        expected: ([a, b]) => [a ^ b, a & b]
      }
    },

    {
      id: 'full_adder_gates', number: 'EXP-37', category: 'arithmetic',
      name: 'Full Adder Using Logic Gates (7486 + 7408 + 7432)',
      desc: 'SW0(A) + SW1(B) + SW2(Cin) -> LED 0 = Sum, LED 1 = Cout.',
      ics: ['7486', '7408', '7432'],
      objective: 'Build a complete 1-bit Full Adder by cascading two Half Adders and an OR gate.',
      theory: 'A Full Adder adds three bits (A, B, Cin). First Half Adder computes P = A^B and G = A.B; second Half Adder computes Sum = P^Cin and P.Cin; OR gate yields Cout = G + P.Cin.',
      equations: ['Sum = A ^ B ^ Cin', 'Cout = (A . B) + Cin . (A ^ B)'],
      procedure: [
        'Test all 8 input combinations of SW2 (Cin), SW1 (B), SW0 (A).',
        'Verify (Cout, Sum) equals the binary sum A + B + Cin (0 to 3).'
      ],
      wiringNotes: [
        '7486 Gate 1 computes A^B (Pin 3), which feeds 7486 Gate 2 (Pin 4) and 7408 Gate 2 (Pin 4).'
      ],
      commonMistakes: [
        'Connecting Cin to the wrong AND gate instead of (A^B).'
      ],
      applications: 'Core building block of ripple-carry adders, ALUs, and binary multipliers.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '7408', S5: '7432' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            // P = A^B (S2 P3)
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            // Sum = P^Cin (S2 P6)
            w('S2_P3', 'S2_P4', C.W), w('SW_2', 'S2_P5', C.P), w('S2_P6', 'LED_0', C.G),
            // G = A.B (S3 P3), P.Cin (S3 P6)
            w('SW_0', 'S3_P1', C.Y), w('SW_1', 'S3_P2', C.B),
            w('S2_P3', 'S3_P4', C.W), w('SW_2', 'S3_P5', C.P),
            // Cout = G + P.Cin (S5 P3)
            w('S3_P3', 'S5_P1', C.O), w('S3_P6', 'S5_P2', C.O), w('S5_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['Cin(SW2)', 'B(SW1)', 'A(SW0)'],
        outputLeds: [0, 1], outputLabels: ['Sum(L0)', 'Cout(L1)'],
        expected: ([cin, b, a]) => { const s = a + b + cin; return [s & 1, (s >> 1) & 1]; }
      }
    },

    {
      id: 'decoder_full_adder', number: 'EXP-38', category: 'arithmetic',
      name: '3x8 Decoder Full Adder (74138 + 7420)',
      desc: 'SW2(A), SW1(B), SW0(Cin) -> LED 0 = Sum m(1,2,4,7), LED 1 = Carry m(3,5,6,7).',
      ics: ['74138', '7420'],
      objective: 'Synthesize a Full Adder using a 3-to-8 Active-LOW decoder (74138) and Dual 4-Input NAND gate (7420).',
      theory: 'By De Morgan\'s law, NANDing Active-LOW decoder minterms implements Sum-of-Minterms directly: Sum = m(1,2,4,7) and Carry = m(3,5,6,7).',
      equations: ['Sum = (Y1\'.Y2\'.Y4\'.Y7\')\'', 'Cout = (Y3\'.Y5\'.Y6\'.Y7\')\''],
      procedure: [
        'Test all 8 binary states on SW2 (A), SW1 (B), SW0 (Cin) and verify Sum and Carry.'
      ],
      wiringNotes: [
        '7420 Pins 3 and 11 are No Connect (NC).'
      ],
      commonMistakes: [
        'Connecting a minterm wire to NC Pin 3 or Pin 11 on the 7420.'
      ],
      applications: 'Canonical SOP synthesis using MSI decoders.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74138', S2: '7420' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P6', C.R), w('GND_1', 'S1_P4', C.K), w('GND_2', 'S1_P5', C.K),
            w('VCC_2', 'S2_P14', C.R), w('GND_3', 'S2_P7', C.K),
            w('SW_0', 'S1_P1', C.Y), w('SW_1', 'S1_P2', C.B), w('SW_2', 'S1_P3', C.P),
            w('S1_P14', 'S2_P1', C.G), w('S1_P13', 'S2_P2', C.G), w('S1_P11', 'S2_P4', C.G), w('S1_P7', 'S2_P5', C.G),
            w('S2_P6', 'LED_0', C.G),
            w('S1_P12', 'S2_P9', C.O), w('S1_P10', 'S2_P10', C.O), w('S1_P9', 'S2_P12', C.O), w('S2_P5', 'S2_P13', C.O),
            w('S2_P8', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['A(SW2)', 'B(SW1)', 'Cin(SW0)'],
        outputLeds: [0, 1], outputLabels: ['Sum(L0)', 'Carry(L1)'],
        expected: ([a, b, cin]) => { const s = a + b + cin; return [s & 1, (s >> 1) & 1]; }
      }
    },

    {
      id: 'half_subtractor', number: 'EXP-39', category: 'arithmetic',
      name: 'Half Subtractor (7486 + 7404 + 7408)',
      desc: 'SW0 (X) - SW1 (Y) -> LED 0 = Difference (X^Y), LED 1 = Borrow (X\'.Y).',
      ics: ['7486', '7404', '7408'],
      objective: 'Implement and verify a 1-bit Half Subtractor (X - Y).',
      theory: 'Subtracting Y from X yields Difference D = X ^ Y and Borrow Bout = X\' . Y (borrow occurs only for 0 - 1).',
      equations: ['Diff = X ^ Y', 'Bout = X\' . Y'],
      procedure: [
        'Test all 4 combinations of SW0 (X) and SW1 (Y).',
        'Verify Borrow (LED 1) lights ONLY when X=0, Y=1 (0 - 1 = -1).'
      ],
      wiringNotes: [
        '7404 inverts X (SW0) before feeding 7408 Pin 1.'
      ],
      commonMistakes: [
        'Inverting Y instead of X computes Y - X instead of X - Y.'
      ],
      applications: 'Binary subtraction units and magnitude comparison.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '7404', S5: '7408' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B), w('S2_P3', 'LED_0', C.G),
            w('SW_0', 'S3_P1', C.Y), w('S3_P2', 'S5_P1', C.W), w('SW_1', 'S5_P2', C.B),
            w('S5_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [0, 1], inputLabels: ['X(SW0)', 'Y(SW1)'],
        outputLeds: [0, 1], outputLabels: ['Diff(L0)', 'Bout(L1)'],
        expected: ([x, y]) => [x ^ y, (!x & y) ? 1 : 0]
      }
    },

    {
      id: 'full_subtractor_gates', number: 'EXP-40', category: 'arithmetic',
      name: 'Full Subtractor Using Gates (7486 + 7404 + 7408 + 7432)',
      desc: 'SW2(X) - SW1(Y) - SW0(Bin) -> LED 0 = Diff, LED 1 = Bout.',
      ics: ['7486', '7404', '7408', '7432'],
      objective: 'Implement a gate-level 1-bit Full Subtractor (X - Y - Bin) using two Half Subtractors and an OR gate.',
      theory: 'Difference = X ^ Y ^ Bin. Borrow-out occurs when X\'Y is true or when (X^Y)\' . Bin is true.',
      equations: ['Diff = X ^ Y ^ Bin', 'Bout = X\'.Y + (X ^ Y)\'.Bin'],
      procedure: [
        'Sweep SW2 (X), SW1 (Y), SW0 (Bin) across all 8 binary states.',
        'Verify Diff and Bout match X - Y - Bin.'
      ],
      wiringNotes: [
        'Uses 4 ICs: 7486 (S2), 7404 (S3), 7408 (S5), 7432 (S6).'
      ],
      commonMistakes: [
        'Forgetting to invert (X^Y) before ANDing with Bin.'
      ],
      applications: 'Multi-bit binary subtractors and arithmetic units.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '7404', S5: '7408', S6: '7432' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('VCC_2', 'S5_P14', C.R), w('GND_2', 'S5_P7', C.K),
            w('VCC_3', 'S6_P14', C.R), w('GND_3', 'S6_P7', C.K),
            // D1 = X^Y (S2 P3), Diff = D1^Bin (S2 P6)
            w('SW_2', 'S2_P1', C.P), w('SW_1', 'S2_P2', C.B),
            w('S2_P3', 'S2_P4', C.W), w('SW_0', 'S2_P5', C.Y), w('S2_P6', 'LED_0', C.G),
            // X' (S3 P2), D1' (S3 P4)
            w('SW_2', 'S3_P1', C.P), w('S2_P3', 'S3_P3', C.W),
            // B1 = X'.Y (S5 P3), B2 = D1'.Bin (S5 P6)
            w('S3_P2', 'S5_P1', C.W), w('SW_1', 'S5_P2', C.B),
            w('S3_P4', 'S5_P4', C.W), w('SW_0', 'S5_P5', C.Y),
            // Bout = B1 + B2 (S6 P3)
            w('S5_P3', 'S6_P1', C.O), w('S5_P6', 'S6_P2', C.O), w('S6_P3', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['X(SW2)', 'Y(SW1)', 'Bin(SW0)'],
        outputLeds: [0, 1], outputLabels: ['Diff(L0)', 'Bout(L1)'],
        expected: ([x, y, bin]) => {
          const d = x ^ y ^ bin;
          const bout = ((!x && y) || (!(x ^ y) && bin)) ? 1 : 0;
          return [d, bout];
        }
      }
    },

    {
      id: 'decoder_full_subtractor', number: 'EXP-41', category: 'arithmetic',
      name: '3x8 Decoder Full Subtractor (74138 + 7420)',
      desc: 'SW2(X) - SW1(Y) - SW0(Bin) -> LED 0 = Diff m(1,2,4,7), LED 1 = Bout m(1,2,3,7).',
      ics: ['74138', '7420'],
      objective: 'Implement a Full Subtractor using a 3-to-8 decoder (74138) and Dual 4-input NAND (7420).',
      theory: 'Diff = Sum m(1,2,4,7) and Bout = Sum m(1,2,3,7), realized cleanly by NANDing Active-LOW decoder outputs.',
      equations: ['Diff = (Y1\'.Y2\'.Y4\'.Y7\')\'', 'Bout = (Y1\'.Y2\'.Y3\'.Y7\')\''],
      procedure: [
        'Test all 8 states of SW2 (X), SW1 (Y), SW0 (Bin) and verify Diff and Bout.'
      ],
      wiringNotes: [
        'Y1\', Y2\', and Y7\' are shared between both NAND gates of the 7420.'
      ],
      commonMistakes: [
        'Wiring Y3\' instead of Y4\' to the Diff gate.'
      ],
      applications: 'Decoder-based combinational arithmetic synthesis.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74138', S2: '7420' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P6', C.R), w('GND_1', 'S1_P4', C.K), w('GND_2', 'S1_P5', C.K),
            w('VCC_2', 'S2_P14', C.R), w('GND_3', 'S2_P7', C.K),
            w('SW_0', 'S1_P1', C.Y), w('SW_1', 'S1_P2', C.B), w('SW_2', 'S1_P3', C.P),
            w('S1_P14', 'S2_P1', C.G), w('S1_P13', 'S2_P2', C.G), w('S1_P11', 'S2_P4', C.G), w('S1_P7', 'S2_P5', C.G),
            w('S2_P6', 'LED_0', C.G),
            w('S2_P1', 'S2_P9', C.O), w('S2_P2', 'S2_P10', C.O), w('S1_P12', 'S2_P12', C.O), w('S2_P5', 'S2_P13', C.O),
            w('S2_P8', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [2, 1, 0], inputLabels: ['X(SW2)', 'Y(SW1)', 'Bin(SW0)'],
        outputLeds: [0, 1], outputLabels: ['Diff(L0)', 'Bout(L1)'],
        expected: ([x, y, bin]) => [x ^ y ^ bin, ((!x && y) || (!(x ^ y) && bin)) ? 1 : 0]
      }
    },

    {
      id: 'adder_4bit_74283', number: 'EXP-42', category: 'arithmetic',
      name: '4-Bit Binary Parallel Adder (74283)',
      desc: 'A = SW0-SW3, B = SW4-SW7 -> 5-bit Sum (S1-S4 + C4) on LEDs 0-4.',
      ics: ['74283'],
      objective: 'Perform 4-bit parallel binary addition with fast internal carry lookahead using the 74283 IC.',
      theory: 'The 74283 adds two 4-bit binary numbers A[3:0] and B[3:0] plus Carry-In C0 (grounded) to produce a 4-bit Sum S[3:0] and Carry-Out C4 (range 0 to 30).',
      equations: ['(C4, S4, S3, S2, S1) = A[4:1] + B[4:1] + C0'],
      procedure: [
        'Set A = 5 (0101 on SW3-SW0) and B = 6 (0110 on SW7-SW4).',
        'Verify LEDs 4-0 display 01011 (decimal 11).',
        'Try A = 15 (1111) + B = 1 (0001) -> verify C4 (LED 4)=1 and S4..S1=0000 (16).'
      ],
      wiringNotes: [
        '74283 has standard corner power pins (Pin 16=VCC, Pin 8=GND), unlike the older 7483.'
      ],
      commonMistakes: [
        'Leaving C0 (Pin 7) floating or tied to +5V adds an unexpected +1.'
      ],
      applications: 'CPU arithmetic units, address offset adders, digital signal processors.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 0, 0, 1, 1, 0], // A=5, B=6 -> Sum=11 (01011)
          sockets: mkSockets({ S1: '74283' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_1', 'S1_P7', C.K),
            w('SW_0', 'S1_P5', C.Y), w('SW_1', 'S1_P3', C.Y), w('SW_2', 'S1_P14', C.Y), w('SW_3', 'S1_P12', C.Y),
            w('SW_4', 'S1_P6', C.B), w('SW_5', 'S1_P2', C.B), w('SW_6', 'S1_P15', C.B), w('SW_7', 'S1_P11', C.B),
            w('S1_P4', 'LED_0', C.G), w('S1_P1', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P10', 'LED_3', C.G),
            w('S1_P9', 'LED_4', C.O)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: '5 + 6 = 11 (01011)', switches: { 0:1,1:0,2:1,3:0, 4:0,5:1,6:1,7:0 }, expectLeds: { 0:1,1:1,2:0,3:1,4:0 } },
          { label: '15 + 1 = 16 (10000)', switches: { 0:1,1:1,2:1,3:1, 4:1,5:0,6:0,7:0 }, expectLeds: { 0:0,1:0,2:0,3:0,4:1 } },
          { label: '9 + 9 = 18 (10010)', switches: { 0:1,1:0,2:0,3:1, 4:1,5:0,6:0,7:1 }, expectLeds: { 0:0,1:1,2:0,3:0,4:1 } }
        ]
      }
    },

    {
      id: 'adder_subtractor_4bit', number: 'EXP-43', category: 'arithmetic',
      name: '4-Bit Binary Adder-Subtractor (74283 + 7486)',
      desc: 'A=SW0-SW2 (3-bit), B=SW4-SW6 (3-bit), SW7=Mode (0=Add, 1=Sub via 2s Complement) -> LEDs 0-4.',
      ics: ['74283', '7486'],
      objective: 'Build a unified 2s-complement Adder-Subtractor by gating operand B through XOR gates controlled by Mode M.',
      theory: 'When Mode M (SW7)=0, XOR gates pass B unchanged and C0=0 -> computes A + B. When M=1, XOR gates invert B (1s complement) and C0=1 adds 1 -> computes A + B\' + 1 = A - B!',
      equations: ['M=0: Result = A + B', 'M=1: Result = A + (B\' + 1) = A - B (C4=1 means A >= B)'],
      procedure: [
        'With SW7 (Mode)=0: set A=6 (110 on SW2-SW0) and B=2 (010 on SW6-SW4) -> Result = 8 (1000).',
        'Flip SW7 (Mode)=1 (Subtract): Result becomes 6 - 2 = 4 (0100) with C4 (LED 4)=1 (no borrow).'
      ],
      wiringNotes: [
        'All 4 XOR gates in 7486 share SW7 (Mode) on one input, and SW7 also drives 74283 Pin 7 (C0).'
      ],
      commonMistakes: [
        'Forgetting to wire Mode M to Carry-In C0 (Pin 7), which gives 1s complement instead of 2s complement.'
      ],
      applications: 'Core arithmetic datapath inside microprocessors and ALUs.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 1, 0, 0, 1, 0, 1], // A=6, B=2, M=1 -> 6-2=4 (C4=1)
          sockets: mkSockets({ S1: '74283', S2: '7486' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S2_P14', C.R), w('GND_1', 'S2_P7', C.K),
            // A inputs (SW0-SW3)
            w('SW_0', 'S1_P5', C.Y), w('SW_1', 'S1_P3', C.Y), w('SW_2', 'S1_P14', C.Y), w('SW_3', 'S1_P12', C.Y),
            // Mode M = SW7 -> C0 (P7) & all 4 XORs
            w('SW_7', 'S1_P7', C.P),
            w('SW_7', 'S2_P2', C.P), w('SW_7', 'S2_P5', C.P), w('SW_7', 'S2_P10', C.P), w('SW_7', 'S2_P13', C.P),
            // B inputs through XOR (B3 tied to GND so 3-bit B on SW4-SW6)
            w('SW_4', 'S2_P1', C.B), w('S2_P3', 'S1_P6', C.B),
            w('SW_5', 'S2_P4', C.B), w('S2_P6', 'S1_P2', C.B),
            w('SW_6', 'S2_P9', C.B), w('S2_P8', 'S1_P15', C.B),
            w('GND_2', 'S2_P12', C.K), w('S2_P11', 'S1_P11', C.B),
            // Outputs
            w('S1_P4', 'LED_0', C.G), w('S1_P1', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P10', 'LED_3', C.G),
            w('S1_P9', 'LED_4', C.O)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Add: 6 + 2 = 8', switches: { 0:0,1:1,2:1,3:0, 4:0,5:1,6:0,7:0 }, expectLeds: { 0:0,1:0,2:0,3:1,4:0 } },
          { label: 'Sub: 6 - 2 = 4 (C4=1)', switches: { 0:0,1:1,2:1,3:0, 4:0,5:1,6:0,7:1 }, expectLeds: { 0:0,1:0,2:1,3:0,4:1 } },
          { label: 'Sub: 5 - 5 = 0 (C4=1)', switches: { 0:1,1:0,2:1,3:0, 4:1,5:0,6:1,7:1 }, expectLeds: { 0:0,1:0,2:0,3:0,4:1 } }
        ]
      }
    },

    {
      id: 'alu_1bit', number: 'EXP-44', category: 'arithmetic',
      name: '1-Bit Arithmetic Logic Unit (ALU: AND, OR, XOR, NOT)',
      desc: 'SW0=A, SW1=B, SW2=S0, SW3=S1 select op: 00=AND, 01=OR, 10=XOR, 11=NOT A -> LED 0.',
      ics: ['74153', '7408', '7432', '7486', '7404'],
      objective: 'Construct a 4-function 1-bit ALU using parallel function units and a 74153 4:1 output multiplexer.',
      theory: 'An ALU computes multiple operations simultaneously in hardware (AND, OR, XOR, NOT) and uses Opcode select lines (S1, S0) on a multiplexer to route the requested result to the output.',
      equations: ['00: Y = A.B', '01: Y = A+B', '10: Y = A^B', '11: Y = A\''],
      procedure: [
        'Set operands A (SW0) and B (SW1).',
        'Change Opcode (SW3, SW2) across 00 (AND), 01 (OR), 10 (XOR), 11 (NOT A) and verify LED 0.'
      ],
      wiringNotes: [
        '74153 channel inputs: 1C0(P6)=AND, 1C1(P5)=OR, 1C2(P4)=XOR, 1C3(P3)=NOT A.'
      ],
      commonMistakes: [
        'Forgetting to ground 74153 Enable 1G\' (Pin 1).'
      ],
      applications: 'Fundamental architecture of every CPU and GPU execution unit.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 1, 0, 0, 0, 0], // A=1, B=0, Op=10 (XOR) -> 1
          sockets: mkSockets({ S1: '74153', S2: '7408', S3: '7432', S5: '7486', S6: '7404' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('GND_0', 'S1_P1', C.K),
            w('VCC_1', 'S2_P14', C.R), w('GND_1', 'S2_P7', C.K),
            w('VCC_2', 'S3_P14', C.R), w('GND_2', 'S3_P7', C.K),
            w('VCC_3', 'S5_P14', C.R), w('GND_3', 'S5_P7', C.K),
            w('VCC_4', 'S6_P14', C.R), w('GND_4', 'S6_P7', C.K),
            // Operands A (SW0) and B (SW1)
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.B),
            w('S2_P1', 'S3_P1', C.Y), w('S2_P2', 'S3_P2', C.B),
            w('S3_P1', 'S5_P1', C.Y), w('S3_P2', 'S5_P2', C.B),
            w('S5_P1', 'S6_P1', C.Y),
            // Function outputs -> 74153 1C0..1C3
            w('S2_P3', 'S1_P6', C.G), // 00: AND
            w('S3_P3', 'S1_P5', C.O), // 01: OR
            w('S5_P3', 'S1_P4', C.P), // 10: XOR
            w('S6_P2', 'S1_P3', C.W), // 11: NOT A
            // Select lines S0=SW2 (P14), S1=SW3 (P2)
            w('SW_2', 'S1_P14', C.P), w('SW_3', 'S1_P2', C.O),
            w('S1_P7', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['S1', 'S0', 'B', 'A'],
        outputLeds: [0], outputLabels: ['ALU Out (L0)'],
        expected: ([s1, s0, b, a]) => {
          const op = (s1 << 1) | s0;
          if (op === 0) return [a & b];
          if (op === 1) return [a | b];
          if (op === 2) return [a ^ b];
          return [a ? 0 : 1];
        }
      }
    },

    // =========================================================================
    // CATEGORY 6: COUNTERS & SHIFT REGISTERS
    // =========================================================================
    {
      id: 'async_ripple_counter', number: 'EXP-45', category: 'counters',
      name: '4-Bit Asynchronous Ripple Up Counter (2x 7476)',
      desc: 'Click Negative Pulse (-CLK) or Start Auto-Clock to count 0 -> 15 on LEDs 0-3!',
      ics: ['7476'],
      objective: 'Cascade four JK Flip-Flops (two 7476 ICs) in Toggle mode to build a 4-bit asynchronous ripple counter.',
      theory: 'Each stage has J=K=1. The Q output of stage i clocks the negative-edge CLK input of stage i+1, dividing frequency by 2 at each stage to count 0000 to 1111 (Mod-16).',
      equations: ['Q0 toggles on -CLK', 'Q1 toggles on -Q0', 'Q2 toggles on -Q1', 'Q3 toggles on -Q2'],
      procedure: [
        'Click Negative Pulse (-PULSE) or enable the Auto-Clock toolbar button.',
        'Watch binary count Q3 Q2 Q1 Q0 increment 0000 -> 0001 -> ... -> 1111 -> 0000 on LEDs 3-0.'
      ],
      wiringNotes: [
        'Ripple chain: S1 P15 (Q0) -> S1 P6 (CLK1), S1 P11 (Q1) -> S4 P1 (CLK2), S4 P15 (Q2) -> S4 P6 (CLK3).'
      ],
      commonMistakes: [
        'Forgetting to tie all J, K, PRE\', and CLR\' inputs HIGH (+5V).'
      ],
      applications: 'Clock frequency division, event counting, digital timers.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7476', S4: '7476' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P13', C.K),
            w('VCC_1', 'S4_P5', C.R), w('GND_1', 'S4_P13', C.K),
            // Tie J=K=1 on all 4 FFs (PRE'/CLR' default HIGH when open or tied)
            w('VCC_2', 'S1_P4', C.R), w('S1_P4', 'S1_P16', C.R),
            w('VCC_2', 'S1_P9', C.R), w('S1_P9', 'S1_P12', C.R),
            w('VCC_3', 'S4_P4', C.R), w('S4_P4', 'S4_P16', C.R),
            w('VCC_3', 'S4_P9', C.R), w('S4_P9', 'S4_P12', C.R),
            // Ripple Clocks
            w('PULSE_NEG', 'S1_P1', C.P),
            w('S1_P15', 'S1_P6', C.Y),
            w('S1_P11', 'S4_P1', C.B),
            w('S4_P15', 'S4_P6', C.O),
            // Outputs Q0..Q3
            w('S1_P15', 'LED_0', C.G), w('S1_P11', 'LED_1', C.G),
            w('S4_P15', 'LED_2', C.G), w('S4_P11', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Pulse 1 -> 0001 (1)', pulse: 'neg', expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Pulse 2 -> 0010 (2)', pulse: 'neg', expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Pulse 3 -> 0011 (3)', pulse: 'neg', expectLeds: { 0:1,1:1,2:0,3:0 } },
          { label: 'Pulse 4 -> 0100 (4)', pulse: 'neg', expectLeds: { 0:0,1:0,2:1,3:0 } }
        ]
      }
    },

    {
      id: 'sync_counter_74161', number: 'EXP-46', category: 'counters',
      name: '4-Bit Synchronous Binary Up Counter (74161)',
      desc: 'Click Positive Pulse (+CLK) to count 0 -> 15 on LEDs 0-3. LED 4=RCO, SW0=CLR\', SW1=LOAD\'.',
      ics: ['74161'],
      objective: 'Operate a synchronous 4-bit binary counter (74161) with synchronous parallel load and ripple carry out (RCO).',
      theory: 'All four internal flip-flops share a common rising-edge clock, eliminating ripple propagation delay. RCO goes HIGH when count reaches 15 (1111) and ENT=1.',
      equations: ['Count(t+1) = (Count(t) + 1) mod 16 on Rising CLK'],
      procedure: [
        'Keep SW0 (CLR\')=1 and SW1 (LOAD\')=1. Click Positive Pulse (+PULSE) to count up.',
        'Set SW2-SW5 to a preset value, set SW1 (LOAD\')=0, and click +PULSE to parallel-load it!',
        'Flip SW0 (CLR\')=0 to asynchronously clear to 0000.'
      ],
      wiringNotes: [
        'ENP (Pin 7) and ENT (Pin 10) are tied to +5V to enable counting.'
      ],
      commonMistakes: [
        'Using Negative Pulse instead of Positive Pulse (74161 is rising-edge triggered).'
      ],
      applications: 'High-speed synchronous program counters and timer peripherals.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 1, 0, 1, 0, 0],
          sockets: mkSockets({ S1: '74161' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P7', C.R), w('VCC_2', 'S1_P10', C.R),
            w('SW_0', 'S1_P1', C.O), w('SW_1', 'S1_P9', C.W),
            w('SW_2', 'S1_P3', C.Y), w('SW_3', 'S1_P4', C.Y), w('SW_4', 'S1_P5', C.Y), w('SW_5', 'S1_P6', C.Y),
            w('PULSE_POS', 'S1_P2', C.P),
            w('S1_P14', 'LED_0', C.G), w('S1_P13', 'LED_1', C.G), w('S1_P12', 'LED_2', C.G), w('S1_P11', 'LED_3', C.G),
            w('S1_P15', 'LED_4', C.O)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Clear to 0000', switches: { 0:0, 1:1 }, expectLeds: { 0:0,1:0,2:0,3:0 } },
          { label: 'Count -> 1', switches: { 0:1, 1:1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Count -> 2', switches: { 0:1, 1:1 }, pulse: 'pos', expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Sync Load 1010 (10)', switches: { 0:1, 1:0, 2:0, 3:1, 4:0, 5:1 }, pulse: 'pos', expectLeds: { 0:0,1:1,2:0,3:1 } }
        ]
      }
    },

    {
      id: 'up_down_counter_74193', number: 'EXP-47', category: 'counters',
      name: '4-Bit Synchronous Up/Down Counter (74193)',
      desc: 'SW0=UP Clock (toggle 0->1), SW1=DOWN Clock (toggle 0->1), SW2=CLR (Active-HIGH) -> LEDs 0-3.',
      ics: ['74193'],
      objective: 'Verify bidirectional synchronous Up/Down counting using the 74193 dual-clock counter.',
      theory: 'The 74193 has separate rising-edge UP (Pin 5) and DOWN (Pin 4) clock inputs. To count UP, hold DOWN=1 and pulse UP; to count DOWN, hold UP=1 and pulse DOWN. Note CLR (Pin 14) is Active-HIGH!',
      equations: ['Rising UP (with DOWN=1): Count+1', 'Rising DOWN (with UP=1): Count-1'],
      procedure: [
        'Keep SW2 (CLR)=0, SW1 (DOWN)=1. Toggle SW0 (UP) 0 -> 1 -> 0 -> 1 to count UP (1, 2, 3...).',
        'Leave SW0 (UP)=1. Toggle SW1 (DOWN) 0 -> 1 -> 0 -> 1 to count DOWN!',
        'Toggle SW2 (CLR)=1 to reset count to 0000.'
      ],
      wiringNotes: [
        'LOAD\' (Pin 11) is tied to +5V. CLR (Pin 14) is Active-HIGH (SW2=0 normal).'
      ],
      commonMistakes: [
        'Holding the unused clock LOW instead of HIGH prevents counting on the 74193.'
      ],
      applications: 'Parking lot occupancy counters, rotary encoder position trackers, elevator floor counters.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '74193' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('VCC_1', 'S1_P11', C.R),
            w('SW_0', 'S1_P5', C.Y), w('SW_1', 'S1_P4', C.B), w('SW_2', 'S1_P14', C.O),
            w('S1_P3', 'LED_0', C.G), w('S1_P2', 'LED_1', C.G), w('S1_P6', 'LED_2', C.G), w('S1_P7', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Clear (CLR=1)', switches: { 0:1, 1:1, 2:1 }, expectLeds: { 0:0,1:0,2:0,3:0 } },
          { label: 'Prep UP Low', switches: { 0:0, 1:1, 2:0 }, expectLeds: { 0:0,1:0,2:0,3:0 } },
          { label: 'UP Rising -> 1', switches: { 0:1, 1:1, 2:0 }, expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Prep UP Low', switches: { 0:0, 1:1, 2:0 }, expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'UP Rising -> 2', switches: { 0:1, 1:1, 2:0 }, expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Prep DOWN Low', switches: { 0:1, 1:0, 2:0 }, expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'DOWN Rising -> 1', switches: { 0:1, 1:1, 2:0 }, expectLeds: { 0:1,1:0,2:0,3:0 } }
        ]
      }
    },

    {
      id: 'mod6_counter', number: 'EXP-48', category: 'counters',
      name: 'Mod-6 Asynchronous Counter (2x 7476 + 7400)',
      desc: 'Counts 0 -> 5 (000 -> 101) and resets automatically at 6 (110) via NAND feedback!',
      ics: ['7476', '7400'],
      objective: 'Design a truncated Modulus-6 counter (0-5) using asynchronous Clear feedback via a 7400 NAND gate.',
      theory: 'A 3-bit ripple counter naturally counts 0-7. By detecting state 6 (Q2=1 and Q1=1) with a NAND gate whose output drives all CLR\' pins, state 6 instantly clears the counter back to 000.',
      equations: ['CLR\' = (Q2 . Q1)\' (Resets at binary 110 = 6)'],
      procedure: [
        'Click Negative Pulse (-PULSE) 6 times in a row.',
        'Watch LEDs 2-0 count 000 -> 001 -> 010 -> 011 -> 100 -> 101 -> 000 (wraps at 6!).'
      ],
      wiringNotes: [
        '7400 Gate 1 monitors Q1 (S1 Pin 11) and Q2 (S4 Pin 15); its output (Pin 3) drives all three CLR\' pins.'
      ],
      commonMistakes: [
        'Detecting state 5 instead of state 6 creates a Mod-5 counter.'
      ],
      applications: 'Digital clock seconds/minutes tens-digit counter (0-5 for 00-59 seconds).',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S1: '7476', S4: '7476', S2: '7400' }),
          wires: [
            w('VCC_0', 'S1_P5', C.R), w('GND_0', 'S1_P13', C.K),
            w('VCC_1', 'S4_P5', C.R), w('GND_1', 'S4_P13', C.K),
            w('VCC_2', 'S2_P14', C.R), w('GND_2', 'S2_P7', C.K),
            // J=K=1 on 3 FFs
            w('VCC_3', 'S1_P4', C.R), w('S1_P4', 'S1_P16', C.R),
            w('VCC_3', 'S1_P9', C.R), w('S1_P9', 'S1_P12', C.R),
            w('VCC_4', 'S4_P4', C.R), w('S4_P4', 'S4_P16', C.R),
            // Ripple clocks
            w('PULSE_NEG', 'S1_P1', C.P),
            w('S1_P15', 'S1_P6', C.Y),
            w('S1_P11', 'S4_P1', C.B),
            // NAND detects Q1=1 & Q2=1 -> drives all CLR' (S1 P3, S1 P8, S4 P3)
            w('S1_P11', 'S2_P1', C.O), w('S4_P15', 'S2_P2', C.O),
            w('S2_P3', 'S1_P3', C.W), w('S1_P3', 'S1_P8', C.W), w('S1_P8', 'S4_P3', C.W),
            // Outputs Q0, Q1, Q2
            w('S1_P15', 'LED_0', C.G), w('S1_P11', 'LED_1', C.G), w('S4_P15', 'LED_2', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Pulse 1 -> 1', pulse: 'neg', expectLeds: { 0:1,1:0,2:0 } },
          { label: 'Pulse 2 -> 2', pulse: 'neg', expectLeds: { 0:0,1:1,2:0 } },
          { label: 'Pulse 3 -> 3', pulse: 'neg', expectLeds: { 0:1,1:1,2:0 } },
          { label: 'Pulse 4 -> 4', pulse: 'neg', expectLeds: { 0:0,1:0,2:1 } },
          { label: 'Pulse 5 -> 5', pulse: 'neg', expectLeds: { 0:1,1:0,2:1 } },
          { label: 'Pulse 6 -> Wrap to 0', pulse: 'neg', expectLeds: { 0:0,1:0,2:0 } }
        ]
      }
    },

    {
      id: 'mod5_counter_7490', number: 'EXP-49', category: 'counters',
      name: 'Mod-5 Asynchronous Counter (7490 CKB Section)',
      desc: 'Clock CKB (Pin 1) directly with -PULSE to count 0 -> 4 (000 -> 100) on LEDs 0-2!',
      ics: ['7490'],
      objective: 'Verify the standalone Mod-5 divide-by-5 counter section inside the 7490 Decade Counter IC.',
      theory: 'The 7490 contains two separate counters: a Mod-2 (CKA -> QA) and a Mod-5 (CKB -> QB, QC, QD). Driving CKB directly counts 0, 1, 2, 3, 4, 0 on QB, QC, QD.',
      equations: ['Count = 0 -> 1 -> 2 -> 3 -> 4 -> 0 on Falling Edge CKB'],
      procedure: [
        'Click Negative Pulse (-PULSE) 5 times in a row.',
        'Observe LEDs 2-0 (QD, QC, QB) count 000 -> 001 -> 010 -> 011 -> 100 -> 000.'
      ],
      wiringNotes: [
        '7490 Pin 5 = VCC (+5V), Pin 10 = GND (0V). PULSE_NEG connects directly to Pin 1 (CKB).'
      ],
      commonMistakes: [
        'Wiring QA to CKB creates a Mod-10 counter instead of Mod-5.'
      ],
      applications: 'Divide-by-5 clock prescalers and bi-quinary frequency dividers.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7490' }),
          wires: [
            w('VCC_0', 'S2_P5', C.R), w('GND_0', 'S2_P10', C.K),
            w('GND_1', 'S2_P2', C.K), w('GND_2', 'S2_P6', C.K),
            w('PULSE_NEG', 'S2_P1', C.P),
            w('S2_P9', 'LED_0', C.G), w('S2_P8', 'LED_1', C.G), w('S2_P11', 'LED_2', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Pulse 1 -> 1', pulse: 'neg', expectLeds: { 0:1,1:0,2:0 } },
          { label: 'Pulse 2 -> 2', pulse: 'neg', expectLeds: { 0:0,1:1,2:0 } },
          { label: 'Pulse 3 -> 3', pulse: 'neg', expectLeds: { 0:1,1:1,2:0 } },
          { label: 'Pulse 4 -> 4', pulse: 'neg', expectLeds: { 0:0,1:0,2:1 } },
          { label: 'Pulse 5 -> Wrap 0', pulse: 'neg', expectLeds: { 0:0,1:0,2:0 } }
        ]
      }
    },

    {
      id: 'decade_counter', number: 'EXP-50', category: 'counters',
      name: 'BCD Mod-10 Decade Counter (7490)',
      desc: 'Click Negative Pulse (-CLK) to count 0 -> 9 in BCD on LEDs 0-3!',
      ics: ['7490'],
      objective: 'Configure the 7490 Decade Counter (Mod-2 + Mod-5) to count 0000 to 1001 (0-9).',
      theory: 'Wiring QA (Pin 12) to CKB (Pin 1) cascades the internal Mod-2 and Mod-5 sections into a full BCD Mod-10 counter.',
      equations: ['Count = 0, 1, 2, ..., 9, 0 on Falling Edge CKA'],
      procedure: [
        'Click Negative Pulse (-PULSE) 10 times and verify BCD count 0 through 9, then wrap to 0.'
      ],
      wiringNotes: [
        'CRITICAL: 7490 uses Pin 5 = VCC (+5V) and Pin 10 = GND (0V)!'
      ],
      commonMistakes: [
        'Leaving R0(1)/R0(2) or R9(1)/R9(2) HIGH locks the counter at 0 or 9.'
      ],
      applications: 'Decimal frequency counters, digital stopwatches, and 7-segment display drivers.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7490' }),
          wires: [
            w('VCC_0', 'S2_P5', C.R), w('GND_0', 'S2_P10', C.K),
            w('GND_1', 'S2_P2', C.K), w('GND_2', 'S2_P6', C.K),
            w('PULSE_NEG', 'S2_P14', C.P),
            w('S2_P12', 'S2_P1', C.Y),
            w('S2_P12', 'LED_0', C.G), w('S2_P9', 'LED_1', C.G),
            w('S2_P8', 'LED_2', C.G), w('S2_P11', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Count 1', pulse: 'neg', expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Count 2', pulse: 'neg', expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Count 3', pulse: 'neg', expectLeds: { 0:1,1:1,2:0,3:0 } },
          { label: 'Count 4', pulse: 'neg', expectLeds: { 0:0,1:0,2:1,3:0 } },
          { label: 'Count 5', pulse: 'neg', expectLeds: { 0:1,1:0,2:1,3:0 } }
        ]
      }
    },

    {
      id: 'ring_counter_4bit', number: 'EXP-51', category: 'counters',
      name: '4-Bit Ring Counter (2x 7474)',
      desc: 'Flip SW0 (Init) 0->1 to seed 1000, then click +PULSE to circulate the single 1 across LEDs 0-3!',
      ics: ['7474'],
      objective: 'Build a 4-bit Ring Counter from four D Flip-Flops (two 7474 ICs) with Q3 looped back to D0.',
      theory: 'A Ring Counter is a circular shift register initialized with a single 1 (1000). On each rising clock pulse, the 1 shifts one position: 1000 -> 0100 -> 0010 -> 0001 -> 1000.',
      equations: ['D0 = Q3, D1 = Q0, D2 = Q1, D3 = Q2'],
      procedure: [
        'Flip SW0 (Init) to 0 then back to 1: this sets Q0=1 and clears Q1=Q2=Q3=0 (1000).',
        'Click Positive Pulse (+PULSE) repeatedly and watch the glowing LED circulate: L0 -> L1 -> L2 -> L3 -> L0!'
      ],
      wiringNotes: [
        'SW0 drives FF0 PRE\' (Pin 4) and FF1/FF2/FF3 CLR\' pins simultaneously for 1-click initialization.'
      ],
      commonMistakes: [
        'Forgetting to initialize the ring (0000 circulates forever as 0000).'
      ],
      applications: 'Stepper motor phase sequencing and one-hot timing state machines.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474', S3: '7474' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            // Init SW0: sets FF0 (S2 P4 PRE'), clears FF1 (S2 P13), FF2 (S3 P1), FF3 (S3 P13)
            w('SW_0', 'S2_P4', C.O), w('SW_0', 'S2_P13', C.O), w('SW_0', 'S3_P1', C.O), w('SW_0', 'S3_P13', C.O),
            // Common Positive Clock
            w('PULSE_POS', 'S2_P3', C.P), w('S2_P3', 'S2_P11', C.P), w('S2_P11', 'S3_P3', C.P), w('S3_P3', 'S3_P11', C.P),
            // Ring shift chain: Q0->D1, Q1->D2, Q2->D3, Q3->D0
            w('S2_P5', 'S2_P12', C.Y), w('S2_P9', 'S3_P2', C.B), w('S3_P5', 'S3_P12', C.W), w('S3_P9', 'S2_P2', C.Y),
            // LEDs
            w('S2_P5', 'LED_0', C.G), w('S2_P9', 'LED_1', C.G), w('S3_P5', 'LED_2', C.G), w('S3_P9', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Init 1000 (SW0=0)', switches: { 0: 0 }, expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Pulse 1 -> 0100', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Pulse 2 -> 0010', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0:0,1:0,2:1,3:0 } },
          { label: 'Pulse 3 -> 0001', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0:0,1:0,2:0,3:1 } },
          { label: 'Pulse 4 -> 1000', switches: { 0: 1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:0,3:0 } }
        ]
      }
    },

    {
      id: 'johnson_counter_4bit', number: 'EXP-52', category: 'counters',
      name: '4-Bit Johnson (Twisted Ring) Counter (2x 7474)',
      desc: 'Click +PULSE to cycle through 8 unique states (2N states) on LEDs 0-3! Starts cleanly from 0000.',
      ics: ['7474'],
      objective: 'Build a 4-bit Johnson Counter by feeding Q3\' (inverted) back to D0 and observe its 8-state sequence.',
      theory: 'By looping Q3\' back to D0 instead of Q3, a 4-bit Johnson counter self-starts from 0000 and cycles through 2N = 8 glitch-free states: 0000 -> 1000 -> 1100 -> 1110 -> 1111 -> 0111 -> 0011 -> 0001 -> 0000.',
      equations: ['D0 = Q3\', D1 = Q0, D2 = Q1, D3 = Q2'],
      procedure: [
        'Click Positive Pulse (+PULSE) 8 times and watch the LED bar fill up 1 by 1 and empty 1 by 1!'
      ],
      wiringNotes: [
        'Feedback wire connects S3 Pin 8 (2Q\') to S2 Pin 2 (1D).'
      ],
      commonMistakes: [
        'Wiring Q3 instead of Q3\' turns it into a standard Ring counter that stays stuck at 0000.'
      ],
      applications: 'Multi-phase clock generation and decade counters (like the CD4017).',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7474', S3: '7474' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('PULSE_POS', 'S2_P3', C.P), w('S2_P3', 'S2_P11', C.P), w('S2_P11', 'S3_P3', C.P), w('S3_P3', 'S3_P11', C.P),
            w('S2_P5', 'S2_P12', C.Y), w('S2_P9', 'S3_P2', C.B), w('S3_P5', 'S3_P12', C.W),
            w('S3_P8', 'S2_P2', C.O), // Q3' -> D0!
            w('S2_P5', 'LED_0', C.G), w('S2_P9', 'LED_1', C.G), w('S3_P5', 'LED_2', C.G), w('S3_P9', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Pulse 1 -> 1000', pulse: 'pos', expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Pulse 2 -> 1100', pulse: 'pos', expectLeds: { 0:1,1:1,2:0,3:0 } },
          { label: 'Pulse 3 -> 1110', pulse: 'pos', expectLeds: { 0:1,1:1,2:1,3:0 } },
          { label: 'Pulse 4 -> 1111', pulse: 'pos', expectLeds: { 0:1,1:1,2:1,3:1 } },
          { label: 'Pulse 5 -> 0111', pulse: 'pos', expectLeds: { 0:0,1:1,2:1,3:1 } }
        ]
      }
    },

    {
      id: 'sipo_shift_74164', number: 'EXP-53', category: 'counters',
      name: '8-Bit SIPO Shift Register (74164)',
      desc: 'SW0=Serial Data, SW1=CLR\', +PULSE shifts bits across all 8 LEDs (LED 0 -> LED 7)!',
      ics: ['74164'],
      objective: 'Demonstrate 8-bit Serial-In Parallel-Out (SIPO) data shifting using the 74164 IC.',
      theory: 'On every rising clock edge, serial input (A AND B) enters QA while all 8 bits shift right (QA -> QB -> ... -> QH).',
      equations: ['QA(t+1) = A . B; Q_i(t+1) = Q_{i-1}(t)'],
      procedure: [
        'Keep SW1 (CLR\')=1. Set SW0 (Data)=1 and click +PULSE to shift a 1 into LED 0.',
        'Alternate SW0 between 1 and 0 while pulsing +PULSE to shift any 8-bit pattern across LEDs 0-7!',
        'Set SW1 (CLR\')=0 to clear all 8 bits to 0 immediately.'
      ],
      wiringNotes: [
        'Serial inputs A (Pin 1) and B (Pin 2) are tied together to SW0.'
      ],
      commonMistakes: [
        'Leaving Pin 2 (B) unwired/LOW blocks all serial data because internal input is A AND B.'
      ],
      applications: 'LED matrix drivers, UART serial receivers, microcontroller GPIO pin expansion.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '74164' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('S2_P1', 'S2_P2', C.Y),
            w('SW_1', 'S2_P9', C.O), w('PULSE_POS', 'S2_P8', C.P),
            w('S2_P3', 'LED_0', C.G), w('S2_P4', 'LED_1', C.G), w('S2_P5', 'LED_2', C.G), w('S2_P6', 'LED_3', C.G),
            w('S2_P10', 'LED_4', C.B), w('S2_P11', 'LED_5', C.B), w('S2_P12', 'LED_6', C.B), w('S2_P13', 'LED_7', C.B)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Clear', switches: { 0:1, 1:0 }, expectLeds: { 0:0,1:0,2:0,3:0 } },
          { label: 'Shift in 1', switches: { 0:1, 1:1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:0,3:0 } },
          { label: 'Shift in 0', switches: { 0:0, 1:1 }, pulse: 'pos', expectLeds: { 0:0,1:1,2:0,3:0 } },
          { label: 'Shift in 1', switches: { 0:1, 1:1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:1,3:0 } }
        ]
      }
    },

    {
      id: 'univ_shift_74194', number: 'EXP-54', category: 'counters',
      name: '4-Bit Universal Shift Register (74194: SISO/SIPO/PISO/PIPO)',
      desc: 'SW0=S0, SW1=S1 (00:Hold, 01:Right, 10:Left, 11:Load), SW2-SW5=A-D, SW6=SR, SW7=SL, +PULSE -> LEDs 0-3.',
      ics: ['74194'],
      objective: 'Demonstrate all 4 shift register operating modes (Hold, Shift Right, Shift Left, Parallel Load) using the 74194 Universal Shift Register.',
      theory: 'The 74194 performs SISO, SIPO, PISO, and PIPO operations via mode lines S1, S0: 00=Hold, 01=Shift Right (SR->QA..QD), 10=Shift Left (SL->QD..QA), 11=Parallel Load (A..D->QA..QD).',
      equations: ['S1S0 = 00:Hold | 01:Right | 10:Left | 11:Parallel Load'],
      procedure: [
        'PIPO / Load: Set SW1=1, SW0=1 (Mode 11), set SW2-SW5=1010, click +PULSE -> LEDs 0-3 load 1010.',
        'PISO / Shift Right: Set SW1=0, SW0=1 (Mode 01), SW6 (SR)=0, click +PULSE -> bits shift right toward LED 3.',
        'Shift Left: Set SW1=1, SW0=0 (Mode 10), SW7 (SL)=1, click +PULSE -> bits shift left from LED 3 toward LED 0.'
      ],
      wiringNotes: [
        'CLR\' (Pin 1) is tied to +5V. Outputs: QA=P15 (LED 0), QB=P14 (LED 1), QC=P13 (LED 2), QD=P12 (LED 3).'
      ],
      commonMistakes: [
        'Forgetting that parallel load on 74194 is synchronous (requires a +PULSE clock edge).'
      ],
      applications: 'Bidirectional data serialization, arithmetic bit-shifting (multiply/divide by 2), and CPU shifters.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 0, 1, 0, 0, 1], // Mode 11 (Load), A..D=1010
          sockets: mkSockets({ S1: '74194' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K), w('VCC_1', 'S1_P1', C.R),
            w('SW_0', 'S1_P9', C.P), w('SW_1', 'S1_P10', C.P),
            w('SW_2', 'S1_P3', C.Y), w('SW_3', 'S1_P4', C.Y), w('SW_4', 'S1_P5', C.Y), w('SW_5', 'S1_P6', C.Y),
            w('SW_6', 'S1_P2', C.B), w('SW_7', 'S1_P7', C.O),
            w('PULSE_POS', 'S1_P11', C.P),
            w('S1_P15', 'LED_0', C.G), w('S1_P14', 'LED_1', C.G), w('S1_P13', 'LED_2', C.G), w('S1_P12', 'LED_3', C.G)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: 'Parallel Load 1010', switches: { 0:1,1:1, 2:1,3:0,4:1,5:0, 6:0,7:1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:1,3:0 } },
          { label: 'Shift Right (SR=0)', switches: { 0:1,1:0, 6:0 }, pulse: 'pos', expectLeds: { 0:0,1:1,2:0,3:1 } },
          { label: 'Shift Left (SL=1)', switches: { 0:0,1:1, 7:1 }, pulse: 'pos', expectLeds: { 0:1,1:0,2:1,3:1 } }
        ]
      }
    },

    // =========================================================================
    // CATEGORY 7: CODE CONVERTERS, PARITY & COMPARATORS
    // =========================================================================
    {
      id: 'magnitude_comp_7485', number: 'EXP-55', category: 'converters',
      name: '4-Bit Magnitude Comparator (7485)',
      desc: 'Compare A (SW0-SW3) vs B (SW4-SW7) -> LED 0: A>B, LED 1: A=B, LED 2: A<B.',
      ics: ['7485'],
      objective: 'Verify 4-bit unsigned binary magnitude comparison using the 7485 IC.',
      theory: 'The 7485 compares 4-bit numbers A[3:0] and B[3:0] from MSB to LSB. With cascade input I(A=B)=1 and I(A>B)=I(A<B)=0, exactly one of A>B, A=B, or A<B is HIGH.',
      equations: ['LED0 = (A > B)', 'LED1 = (A == B)', 'LED2 = (A < B)'],
      procedure: [
        'Test A > B (e.g., A=7, B=3) -> LED 0 lights.',
        'Test A == B (e.g., A=5, B=5) -> LED 1 lights.',
        'Test A < B (e.g., A=2, B=9) -> LED 2 lights.'
      ],
      wiringNotes: [
        'Cascade tie-offs: Pin 3 I(A=B) -> VCC; Pin 2 I(A<B) and Pin 4 I(A>B) -> GND.'
      ],
      commonMistakes: [
        'Leaving I(A=B) grounded breaks the A==B output.'
      ],
      applications: 'CPU branch instructions (BEQ, BGT, BLT), digital thermostats, sorting hardware.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 1, 0, 1, 1, 0, 0], // A=7, B=3 -> A>B
          sockets: mkSockets({ S1: '7485' }),
          wires: [
            w('VCC_0', 'S1_P16', C.R), w('GND_0', 'S1_P8', C.K),
            w('VCC_1', 'S1_P3', C.R), w('GND_1', 'S1_P2', C.K), w('GND_2', 'S1_P4', C.K),
            w('SW_0', 'S1_P10', C.Y), w('SW_1', 'S1_P12', C.Y), w('SW_2', 'S1_P13', C.Y), w('SW_3', 'S1_P15', C.Y),
            w('SW_4', 'S1_P9', C.B), w('SW_5', 'S1_P11', C.B), w('SW_6', 'S1_P14', C.B), w('SW_7', 'S1_P1', C.B),
            w('S1_P5', 'LED_0', C.G), w('S1_P6', 'LED_1', C.O), w('S1_P7', 'LED_2', C.P)
          ]
        };
      },
      verify: {
        type: 'sequential',
        steps: [
          { label: '7 > 3', switches: { 0:1,1:1,2:1,3:0, 4:1,5:1,6:0,7:0 }, expectLeds: { 0:1,1:0,2:0 } },
          { label: '5 == 5', switches: { 0:1,1:0,2:1,3:0, 4:1,5:0,6:1,7:0 }, expectLeds: { 0:0,1:1,2:0 } },
          { label: '2 < 9', switches: { 0:0,1:1,2:0,3:0, 4:1,5:0,6:0,7:1 }, expectLeds: { 0:0,1:0,2:1 } }
        ]
      }
    },

    {
      id: 'even_parity_gen', number: 'EXP-56', category: 'converters',
      name: '4-Bit Even Parity Generator & Checker (7486)',
      desc: 'SW0-SW3 = 4-bit Data -> LED 0 = Even Parity Bit (P), LED 1 = Odd Parity Bit (P\').',
      ics: ['7486', '7404'],
      objective: 'Design a 4-bit Even and Odd Parity Generator/Checker using a balanced XOR tree (7486).',
      theory: 'Even parity bit P = D0 ^ D1 ^ D2 ^ D3 is 1 whenever the data contains an odd number of 1s, making the total 5-bit codeword (D3..D0, P) always have an even number of 1s. Odd parity is P\'.',
      equations: ['P_even = D0 ^ D1 ^ D2 ^ D3', 'P_odd = (P_even)\''],
      procedure: [
        'Toggle any number of switches among SW0-SW3.',
        'Verify LED 0 (Even Parity) is HIGH whenever an odd number of switches are ON.'
      ],
      wiringNotes: [
        'Balanced XOR tree: Gate 1 = D0^D1, Gate 2 = D2^D3, Gate 3 = (D0^D1)^(D2^D3).'
      ],
      commonMistakes: [
        'Confusing parity bit value with parity error flag.'
      ],
      applications: 'RAM ECC error detection, UART/RS-232 serial framing, network checksums.',
      build() {
        return {
          powerOn: true, switches: [1, 0, 1, 1, 0, 0, 0, 0],
          sockets: mkSockets({ S2: '7486', S3: '7404' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('VCC_1', 'S3_P14', C.R), w('GND_1', 'S3_P7', C.K),
            w('SW_0', 'S2_P1', C.Y), w('SW_1', 'S2_P2', C.Y),
            w('SW_2', 'S2_P4', C.B), w('SW_3', 'S2_P5', C.B),
            w('S2_P3', 'S2_P9', C.W), w('S2_P6', 'S2_P10', C.W),
            w('S2_P8', 'LED_0', C.G), w('S2_P8', 'S3_P1', C.O), w('S3_P2', 'LED_1', C.O)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['D3', 'D2', 'D1', 'D0'],
        outputLeds: [0, 1], outputLabels: ['Even P(L0)', 'Odd P\'(L1)'],
        expected: ([d3, d2, d1, d0]) => { const p = d3 ^ d2 ^ d1 ^ d0; return [p, p ? 0 : 1]; }
      }
    },

    {
      id: 'bin_to_gray', number: 'EXP-57', category: 'converters',
      name: '4-Bit Binary to Gray Code Converter (7486)',
      desc: 'SW0-SW3 = Binary (B0-B3) -> LEDs 0-3 = Gray Code (G0-G3).',
      ics: ['7486'],
      objective: 'Convert 4-bit standard Binary numbers into unit-distance Gray Code using three XOR gates.',
      theory: 'In Gray code, consecutive integers differ by only 1 bit, preventing multi-bit transition glitches. MSB passes unchanged (G3=B3), and each lower bit is the XOR of adjacent binary bits.',
      equations: ['G3 = B3', 'G2 = B3 ^ B2', 'G1 = B2 ^ B1', 'G0 = B1 ^ B0'],
      procedure: [
        'Count in binary on SW3-SW0: 0000 -> 0001 -> 0010 -> 0011 -> 0100.',
        'Verify LEDs 3-0 change by ONLY ONE LED at each step: 0000 -> 0001 -> 0011 -> 0010 -> 0110!'
      ],
      wiringNotes: [
        'B3 (SW3) goes directly to LED 3 (G3); 3 XOR gates in 7486 compute G2, G1, G0.'
      ],
      commonMistakes: [
        'Confusing Binary-to-Gray (parallel XORs) with Gray-to-Binary (cascaded XORs).'
      ],
      applications: 'Optical shaft encoders, K-Map addressing, and asynchronous FIFO clock-domain crossing.',
      build() {
        return {
          powerOn: true, switches: [1, 1, 0, 0, 0, 0, 0, 0], // Binary 3 (0011) -> Gray 0010
          sockets: mkSockets({ S2: '7486' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_3', 'LED_3', C.G),
            w('SW_3', 'S2_P1', C.P), w('SW_2', 'S2_P2', C.B), w('S2_P3', 'LED_2', C.G),
            w('SW_2', 'S2_P4', C.B), w('SW_1', 'S2_P5', C.Y), w('S2_P6', 'LED_1', C.G),
            w('SW_1', 'S2_P9', C.Y), w('SW_0', 'S2_P10', C.W), w('S2_P8', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['B3', 'B2', 'B1', 'B0'],
        outputLeds: [3, 2, 1, 0], outputLabels: ['G3', 'G2', 'G1', 'G0'],
        expected: ([b3, b2, b1, b0]) => [b3, b3 ^ b2, b2 ^ b1, b1 ^ b0]
      }
    },

    {
      id: 'gray_to_bin', number: 'EXP-58', category: 'converters',
      name: '4-Bit Gray to Binary Code Converter (7486)',
      desc: 'SW0-SW3 = Gray Code (G0-G3) -> LEDs 0-3 = Binary (B0-B3).',
      ics: ['7486'],
      objective: 'Convert 4-bit Gray Code back into standard Binary using cascaded XOR gates.',
      theory: 'MSB B3 = G3. Each subsequent binary bit is computed by XORing the previous binary bit with the current Gray bit: B2 = B3 ^ G2, B1 = B2 ^ G1, B0 = B1 ^ G0.',
      equations: ['B3 = G3', 'B2 = B3 ^ G2', 'B1 = B2 ^ G1', 'B0 = B1 ^ G0'],
      procedure: [
        'Input Gray code 0110 (decimal 4) on SW3-SW0.',
        'Verify LEDs 3-0 output binary 0100 (4).'
      ],
      wiringNotes: [
        'Cascaded chain: Gate 1 output (B2) feeds Gate 2 input; Gate 2 output (B1) feeds Gate 3 input.'
      ],
      commonMistakes: [
        'Wiring Gray bit G2 instead of computed Binary bit B2 into the next XOR stage.'
      ],
      applications: 'Decoding position data from absolute rotary encoders into binary for microcontrollers.',
      build() {
        return {
          powerOn: true, switches: [0, 1, 1, 0, 0, 0, 0, 0], // Gray 0110 -> Binary 0100 (4)
          sockets: mkSockets({ S2: '7486' }),
          wires: [
            w('VCC_0', 'S2_P14', C.R), w('GND_0', 'S2_P7', C.K),
            w('SW_3', 'LED_3', C.G),
            w('SW_3', 'S2_P1', C.P), w('SW_2', 'S2_P2', C.B), w('S2_P3', 'LED_2', C.G),
            w('S2_P3', 'S2_P4', C.W), w('SW_1', 'S2_P5', C.Y), w('S2_P6', 'LED_1', C.G),
            w('S2_P6', 'S2_P9', C.W), w('SW_0', 'S2_P10', C.O), w('S2_P8', 'LED_0', C.G)
          ]
        };
      },
      verify: {
        type: 'truth_table', inputSwitches: [3, 2, 1, 0], inputLabels: ['G3', 'G2', 'G1', 'G0'],
        outputLeds: [3, 2, 1, 0], outputLabels: ['B3', 'B2', 'B1', 'B0'],
        expected: ([g3, g2, g1, g0]) => {
          const b3 = g3, b2 = b3 ^ g2, b1 = b2 ^ g1, b0 = b1 ^ g0;
          return [b3, b2, b1, b0];
        }
      }
    },

    // =========================================================================
    // CATEGORY 8: FREE CIRCUIT DESIGN
    // =========================================================================
    {
      id: 'blank', number: 'LAB-00', category: 'sandbox',
      name: 'Blank Trainer Board (Free Design)',
      desc: 'Empty ISET 800A board ready for building custom digital logic circuits from scratch.',
      ics: [],
      objective: 'Design, wire, and test custom combinational or sequential digital circuits freely.',
      theory: 'Insert any of the 34 supported 74xx TTL ICs into Sockets S1-S7, connect VCC and GND, wire inputs to SW0-SW7 or Pulse switches, and observe outputs on LEDs 0-7.',
      equations: ['Custom User Circuit'],
      procedure: [
        'Pick any 74xx IC from the left library and insert it into a socket.',
        'Click the IC and use Auto-Wire VCC/GND or wire power manually.',
        'Wire signals and use the Logic Tools or Save/Export JSON to preserve your work.'
      ],
      wiringNotes: [
        'Always verify non-standard power pins on 7473, 7475, 7476, 7483, and 7490.'
      ],
      commonMistakes: [
        'Connecting two outputs together causes a bus contention short circuit.'
      ],
      applications: 'Custom lab assignments, project prototyping, and exam preparation.',
      build() {
        return {
          powerOn: true, switches: [0, 0, 0, 0, 0, 0, 0, 0],
          sockets: mkSockets({}),
          wires: []
        };
      },
      verify: null
    }
  ];

  DLD.EXPERIMENT_CATEGORIES = EXPERIMENT_CATEGORIES;
  DLD.EXPERIMENTS = EXPERIMENTS;
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
