# DLD Lab Simulator 3D - ISET Model 800A Digital Logic Laboratory

A production-grade, zero-build-step, photorealistic **3D Digital Logic Design (DLD) Laboratory Simulator** modeled directly after the **ISET Model 800A Logic Gate Trainer Kit**. Built for undergraduate CSE and EEE students to practice real hardware breadboarding, 74xx TTL IC wiring, combinational and sequential logic design, and automated truth-table verification on **Desktop (Windows/macOS/Linux)** and **Android / Tablet** devices.

> **Created, Developed and Maintained by MD Tanvir Ahmmed**  
> Department of Computer Science and Engineering (CSE)  
> **Bangladesh University of Business and Technology (BUBT)**

---

## Key Features

- **Faithful 3D ISET Model 800A Hardware Replica**
  - Cobalt-blue 3D extruded metal chassis on a warm wooden lab workbench with instant toggle between **3D Desk Perspective** and **Flat 2D Precision View** (`3`).
  - Authentic front-panel layout: **8-Bit LED Output** (`L0-L7` sockets, 3D glowing red dome LEDs, and axial carbon-film resistors), **5 VOLT (+VCC)** red binding posts, **GND (0V)** black binding posts, **POWER** switch + indicator LED, **Positive (+PULSE) & Negative (-PULSE) Pulse Switches**, **Fixed Voltage (+5V / 0V)** switches, **8-Bit Data Switches (`SW0-SW7`)**, and **7 DIP IC Sockets (`S1-S7`)**.
- **59 Verified Undergraduate DLD Lab Experiments**
  - Complete coverage of Basic & Universal Gates, SR / D / T Latches, D / JK / T / Master-Slave Flip-Flops, Flip-Flop Conversions (JK-to-D, D-to-T), MUX/DEMUX, Decoders, Encoders, Adders/Subtractors, 4-Bit Adder-Subtractor, 1-Bit ALU, Ripple/Synchronous/Up-Down/Mod-6/Decade/Ring/Johnson Counters, SIPO & Universal Shift Registers, Magnitude Comparator, Even/Odd Parity, and Binary-Gray Code Converters.
  - Every experiment includes **Objective, Theory, Boolean Equations, Step-by-Step Procedure, Wiring Notes, Common Mistakes, Real-World Applications**, and **1-Click Automated Truth Table / Sequential Verification** with persistent progress tracking.
- **34 Datasheet-Accurate 74xx TTL ICs**
  - Includes accurate pin configurations, active-HIGH/active-LOW enable pins, rising/falling clock edges, asynchronous Preset/Clear overrides, and exact non-standard power pins (`7473`, `7475`, `7476`, `7483`, `7490`).
  - Includes a **Live 7-Segment LED Display** inside the Inspector whenever a `7447` BCD-to-7-Segment Decoder is selected.
- **Upgraded 5-State Logic Simulation Engine**
  - Union-Find netlist solver supporting **HIGH (1)**, **LOW (0)**, **FLOATING (Z)**, **UNKNOWN (X)** oscillation detection, and **SHORT CIRCUIT / Bus Contention** detection.
  - Proper edge-triggered sequential state retention for synchronous feedback loops (Ring Counter, Johnson Counter, D-to-T FF, Mod-6 async reset) and bistable cross-coupled SR/D latches.
  - Live **Circuit Health Diagnostics** tab detecting unpowered ICs, reversed VCC/GND polarity, short circuits, and unstable feedback loops, with 1-click **Auto-Wire All Power**.
- **Built-In Digital Logic Design Tools (`T`)**
  - **Boolean Expression Evaluator & Truth Table Generator**: Parses Boolean equations (`!`, `'`, `&`, `*`, `|`, `+`, `^`, implicit AND), generates full truth tables, minterms `Sum m(...)`, maxterms `Prod M(...)`, Canonical SOP, Canonical POS, and Simplified SOP.
  - **Interactive Karnaugh Map (K-Map) Solver (2, 3, and 4 Variables)**: Click cells to cycle `0 -> 1 -> X (Don't Care)` with exact Quine-McCluskey SOP minimization.
  - **Number System & Code Converter**: Instant conversion across Decimal, Binary, Octal, Hexadecimal, 8-Bit 1s/2s Complement, Gray Code, and 8421 BCD with 1-click **Load onto SW0-SW7**.
  - **Live Logic Analyzer & Timing Waveform (`O`)**: Records and renders real-time digital square-wave traces of `+CLK`, `-CLK`, `SW0-SW1`, and `LED0-LED3` with integrated single-step clock controls.
  - **IC Datasheet Explorer**: Browse pinouts, power pins, Boolean equations, and truth tables for all 34 ICs with 1-click board insertion.
- **Tinkercad-Style 3D Wiring, Clock Generator & Project Management**
  - Tap-to-tap OR press-and-drag wiring (mouse and Android touch), **Cut Mode (`X`)**, right-click wire deletion, floating recolor/delete bar, **Live HIGH Signal Glow**, **Undo/Redo (`Ctrl+Z` / `Ctrl+Y`)**, **Auto-Clock Generator (`0.5 Hz - 4 Hz`)**, **Local Saved Circuits**, **JSON Export/Import**, and **3D Board PNG Screenshot Export**.
- **Installable Offline-First PWA**
  - Includes `manifest.json` and versioned `sw.js` service worker caching the full laboratory shell for offline use after initial load.

---

## Project Structure (Zero Build Step)

```text
DLD-Lab-Simulator/
├── index.html             # Root entry point (GitHub Pages & static hosting ready)
├── manifest.json          # PWA web app manifest for Android/Desktop installation
├── sw.js                  # Offline-first PWA service worker
├── LICENSE                # MIT License
├── README.md              # Project documentation
├── css/
│   └── styles.css         # Workbench, 3D perspective, 7-segment, K-Map & touch styles
├── icons/
│   ├── icon.svg           # Scalable vector app icon
│   ├── icon-192.png       # PWA 192x192 icon
│   └── icon-512.png       # PWA 512x512 icon
└── js/
    ├── ic-library.js      # 34 datasheet-accurate 74xx IC definitions & logic evaluators
    ├── simulator.js       # Board geometry, jack registry & 5-state simulation engine
    ├── experiments.js     # 59 complete undergraduate DLD experiments & verification specs
    ├── presets.js         # Compatibility bridge exposing LAB_PRESETS
    ├── logic-tools.js     # Boolean parser, K-Map solver, auto-verifier & PNG exporter
    ├── board-renderer.js  # Photorealistic 3D SVG ISET 800A board & jumper wire renderer
    └── app.js             # State, touch/mouse wiring, clock, audio, tools & UI controller
```

---

## Complete 74xx IC Library (34 Datasheet-Accurate ICs)

| IC | Part Number | Description | Category | Pins | VCC / GND |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `7400` | `SN74LS00N` | Quad 2-Input NAND Gate | Core / Gates | 14 | 14 / 7 |
| `7402` | `SN74LS02N` | Quad 2-Input NOR Gate | Core / Gates | 14 | 14 / 7 |
| `7404` | `SN74LS04N` | Hex Inverter (NOT Gate) | Core / Gates | 14 | 14 / 7 |
| `7408` | `SN74LS08N` | Quad 2-Input AND Gate | Core / Gates | 14 | 14 / 7 |
| `7432` | `SN74LS32N` | Quad 2-Input OR Gate | Core / Gates | 14 | 14 / 7 |
| `7486` | `SN74LS86N` | Quad 2-Input XOR Gate | Gates | 14 | 14 / 7 |
| `74266` | `SN74LS266N` | Quad 2-Input XNOR Gate | Gates | 14 | 14 / 7 |
| `7410` | `SN74LS10N` | Triple 3-Input NAND Gate | Gates | 14 | 14 / 7 |
| `7411` | `SN74LS11N` | Triple 3-Input AND Gate | Gates | 14 | 14 / 7 |
| `7420` | `SN74LS20N` | Dual 4-Input NAND Gate | Gates | 14 | 14 / 7 |
| `7427` | `SN74LS27N` | Triple 3-Input NOR Gate | Gates | 14 | 14 / 7 |
| `74151` | `SN74LS151N` | 8-to-1 Line Multiplexer | Core / MUX | 16 | 16 / 8 |
| `74153` | `SN74LS153N` | Dual 4-to-1 Line Multiplexer | Core / MUX | 16 | 16 / 8 |
| `74157` | `SN74LS157N` | Quad 2-to-1 Line Multiplexer | MUX | 16 | 16 / 8 |
| `74138` | `SN74LS138N` | 3-to-8 Line Decoder / Demux | Core / Decoder | 16 | 16 / 8 |
| `74139` | `SN74LS139N` | Dual 2-to-4 Line Decoder | Decoder | 16 | 16 / 8 |
| `74155` | `SN74LS155N` | Dual 1-to-4 Demultiplexer / Decoder | Demux | 16 | 16 / 8 |
| `7442` | `SN74LS42N` | BCD-to-Decimal (4-to-10) Decoder | Decoder | 16 | 16 / 8 |
| `7447` | `SN74LS47N` | BCD-to-7-Segment Decoder | Decoder | 16 | 16 / 8 |
| `74148` | `SN74LS148N` | 8-to-3 Line Priority Encoder | Encoder | 16 | 16 / 8 |
| `7483` | `SN74LS83AN` | 4-Bit Binary Full Adder | Arithmetic | 16 | **5 / 12** |
| `74283` | `SN74LS283N` | 4-Bit Binary Full Adder (Fast Carry) | Arithmetic | 16 | 16 / 8 |
| `7485` | `SN74LS85N` | 4-Bit Magnitude Comparator | Arithmetic | 16 | 16 / 8 |
| `7475` | `SN74LS75N` | Quad Bistable D Latch | Sequential | 16 | **5 / 12** |
| `7474` | `SN74LS74AN` | Dual Positive-Edge D Flip-Flop | Sequential | 14 | 14 / 7 |
| `7473` | `SN74LS73AN` | Dual Negative-Edge JK Flip-Flop (CLR) | Sequential | 14 | **4 / 11** |
| `7476` | `SN74LS76AN` | Dual Negative-Edge JK Flip-Flop (PRE/CLR) | Sequential | 16 | **5 / 13** |
| `74107` | `SN74LS107AN` | Dual Negative-Edge JK Flip-Flop (Std Power) | Sequential | 14 | 14 / 7 |
| `74112` | `SN74LS112AN` | Dual Negative-Edge JK Flip-Flop (Std Power) | Sequential | 16 | 16 / 8 |
| `7490` | `SN74LS90N` | Mod-10 Decade Counter | Sequential | 14 | **5 / 10** |
| `74161` | `SN74LS161AN` | 4-Bit Synchronous Binary Counter | Sequential | 16 | 16 / 8 |
| `74193` | `SN74LS193N` | 4-Bit Synchronous Up/Down Counter | Sequential | 16 | 16 / 8 |
| `74164` | `SN74LS164N` | 8-Bit SIPO Shift Register | Sequential | 14 | 14 / 7 |
| `74194` | `SN74LS194AN` | 4-Bit Bidirectional Universal Shift Register | Sequential | 16 | 16 / 8 |

---

## Experiment Catalog (59 Built-In Labs)

- **Logic Gates (`EXP-01` to `EXP-06`)**: AND + NAND Comparison, NOR + OR + NOT, XOR & XNOR, Universal NAND-Only Implementation, Universal NOR-Only Implementation, 3-Input Majority Voter (`7400` + `7410`).
- **Latches & Flip-Flops (`EXP-07` to `EXP-22`)**: NOR SR Latch (`7402`), Active-LOW NAND SR Latch (`7400`), Clocked SR Latch (`7400`), Gate-Level D Latch (`7400` + `7404`), Quad Bistable D Latch (`7475`), T Latch / Toggle Element (`7473`), Positive Edge-Triggered D Flip-Flop (`7474`), Negative Edge-Triggered D Flip-Flop (`7474` + `7404`), Gate-Level 6-NAND Edge-Triggered D Flip-Flop (`7400` + `7410`), Gate-Level Master-Slave JK Flip-Flop (`7410` + `7400` + `7404`), Negative Edge-Triggered JK Flip-Flop (`7476`), T Flip-Flop (`74112`), Master-Slave D Flip-Flop (`7475` + `7404`), JK-to-D Conversion (`7476` + `7404`), D-to-T Conversion (`7474` + `7486`), SR Latch / Flip-Flop Using D Flip-Flop (`7474` + `7404` + `7408` + `7432`).
- **Multiplexers & Demultiplexers (`EXP-23` to `EXP-28`)**: 2:1 MUX (`74157`), 4:1 MUX (`74153`), 8:1 MUX (`74151`), 1:4 DEMUX (`74155`), 1:8 DEMUX (`74138`), Boolean Function Implementation Using 8:1 MUX.
- **Encoders & Decoders (`EXP-29` to `EXP-35`)**: 2-to-4 Decoder (`74139`), 3-to-8 Decoder (`74138`), Cascaded 4-to-16 Decoder (`2x 74138`), 8-to-3 Octal-to-Binary Encoder (`2x 7432`), 8-to-3 Priority Encoder (`74148`), BCD-to-Decimal Decoder (`7442`), BCD-to-7-Segment Decoder (`7447` + Live Display).
- **Arithmetic Circuits & ALU (`EXP-36` to `EXP-44`)**: Half Adder, Gate-Level Full Adder, 3x8 Decoder Full Adder, Half Subtractor, Gate-Level Full Subtractor, 3x8 Decoder Full Subtractor, 4-Bit Binary Parallel Adder (`74283`), 4-Bit Binary Adder-Subtractor (`74283` + `7486`), 1-Bit 4-Function ALU (`74153` + Gates).
- **Counters & Shift Registers (`EXP-45` to `EXP-54`)**: 4-Bit Asynchronous Ripple Up Counter (`2x 7476`), 4-Bit Synchronous Binary Up Counter (`74161`), 4-Bit Synchronous Up/Down Counter (`74193`), Mod-6 Asynchronous Counter (`2x 7476` + `7400`), Mod-5 Counter (`7490` CKB), BCD Mod-10 Decade Counter (`7490`), 4-Bit Ring Counter (`2x 7474`), 4-Bit Johnson Counter (`2x 7474`), 8-Bit SIPO Shift Register (`74164`), 4-Bit Universal Shift Register (`74194` SISO/SIPO/PISO/PIPO).
- **Code Converters, Parity & Comparators (`EXP-55` to `EXP-58`)**: 4-Bit Magnitude Comparator (`7485`), 4-Bit Even/Odd Parity Generator & Checker (`7486`), 4-Bit Binary-to-Gray Code Converter (`7486`), 4-Bit Gray-to-Binary Code Converter (`7486`).
- **Free Design (`LAB-00`)**: Blank ISET 800A Trainer Board.

---

## Keyboard Shortcuts (Desktop)

| Shortcut | Action |
| :--- | :--- |
| `W` | Switch to **Wire Mode** |
| `X` | Switch to **Cut Wire Mode** |
| `3` | Toggle **3D Workbench** / **Flat 2D Precision View** |
| `L` | Open **Experiments Browser (53 Labs)** |
| `T` | Open **Digital Logic Tools** (Boolean, K-Map, Number Base, Datasheets) |
| `O` | Open **Live Logic Analyzer & Timing Waveform** |
| `Space` | Start / Stop **Auto-Clock Generator** |
| `Delete` / `Backspace` | Delete the currently selected wire |
| `Esc` | Cancel active wire connection or close open modal |
| `Ctrl+Z` / `Cmd+Z` | **Undo** last wiring or IC action |
| `Ctrl+Y` / `Cmd+Y` | **Redo** undone action |

---

## Local Development & GitHub Pages Deployment

### Run Locally
No build step, bundler, or backend is required. Serve the folder with any static HTTP server (recommended so the PWA service worker registers cleanly):

```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in any modern browser.

### Deploy on GitHub Pages
1. Push all files to your GitHub repository (e.g., on the `main` branch).
2. Open **Settings -> Pages** in your repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, and click **Save**.
4. Your live laboratory will be published automatically with zero build configuration.

### Android & Desktop PWA Installation
1. Open the hosted URL in **Google Chrome** or **Microsoft Edge**.
2. Tap **Install app** / **Add to Home screen**.
3. Launch **DLD Lab 3D** in full-screen standalone mode with full offline support.

---

## Troubleshooting

- **IC outputs stay LOW or FLOAT**: Click the IC and check the **IC Pinout** or **Checks** tab to verify VCC and GND are wired (watch for non-standard power pins on `7473`, `7475`, `7476`, `7483`, and `7490`). Use **Auto-Wire VCC/GND** for 1-click power wiring.
- **Flashing red SHORT CIRCUIT alert**: Two active outputs (or VCC and GND) are connected on the same net. Switch to **Cut Mode (`X`)** and remove the conflicting wire.
- **Flip-Flop or Counter does not trigger**: Check whether the IC is positive-edge (`7474`, `74161`, `74193`, `74164`, `74194` -> use `+PULSE`) or negative-edge (`7473`, `7476`, `74107`, `74112`, `7490` -> use `-PULSE`), and verify `PRE'` / `CLR'` pins are HIGH (+5V) for normal operation.

---

## Authorship & License

**Created, Developed and Maintained by MD Tanvir Ahmmed**  
Department of Computer Science and Engineering (CSE)  
**Bangladesh University of Business and Technology (BUBT)**

Released under the [MIT License](LICENSE).
