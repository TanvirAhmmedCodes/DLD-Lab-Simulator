# DLD Lab Simulator 3D - ISET Model 800A Logic Gate Trainer Kit

A production-ready, zero-build-step, photorealistic **3D Digital Logic Design (DLD) Lab Simulator** modeled directly after the **ISET Model 800A Logic Gate Trainer Kit**. Built for CSE & EEE students to practice real hardware breadboarding, 74xx TTL IC wiring, and digital logic verification on **Desktop (PC/Mac)** and **Android / Mobile** devices.

> **Author & Creator:** **MD Tanvir Ahmmed**  
> Department of Computer Science and Engineering (CSE)  
> **Bangladesh University of Business and Technology (BUBT)**

---

## Key Features

- **Faithful 3D ISET Model 800A Hardware Replica**
  - Cobalt-blue 3D extruded metal chassis resting on a warm wooden lab workbench with instant toggle between **3D Desk Perspective** and **Flat 2D Precision View**.
  - Authentic front-panel layout: **8-Bit LED Output** (`L0–L7` sockets, 3D glowing red dome LEDs, and axial carbon-film resistors), **5 VOLT (+VCC)** red binding posts, **GND (0V)** black binding posts, **POWER** switch + indicator LED, **Positive (`⊓`) & Negative (`⊔`) Pulse Switches**, **Fixed Voltage (`+5V / 0V`)** switches, **8-Bit Data Switches (`SW0–SW7`)**, and **7 DIP IC Sockets (`S1–S7`)**.
- **Tinkercad-Style 3D Wiring (Desktop & Android Touch)**
  - Click/tap-to-tap OR press-and-drag between any two banana sockets to place curved 3D glossy jumper wires with cast shadows and molded plugs.
  - Full **Android touch support** (`document.elementFromPoint` touch-drag wiring, enlarged 19px hit targets, dynamic `100dvh` viewport height, safe-area insets, and scroll-lock while dragging wires).
  - **Cut Mode (`X`)**, right-click wire deletion, floating wire recolor/delete action bar, **Live HIGH Signal Glow**, **Undo / Redo (`Ctrl+Z` / `Ctrl+Y`)**, and synthesized Web Audio mechanical switch/plug sound effects.
- **Realistic Electrical & Logic Simulation Engine**
  - Union-Find netlist solver with iterative convergence requiring real **VCC (+5V)** and **GND (0V)** connections on every IC (includes a 1-click **Auto-Wire VCC/GND** helper in the Inspector).
  - Real-time **Short-Circuit / Bus Contention Detection** with flashing red net warnings.
  - Supports **bistable cross-coupled feedback loops** (NOR & NAND SR Flip-Flops hold memory) and **edge-triggered sequential ICs** (`7474`, `7476`, `7490`).
- **Live IC Pinout, Probe & Truth Table Inspector**
  - Hover or tap any socket/pin to inspect its exact role (`IN`, `OUT`, `VCC`, `GND`, `EN`, `CLK`) and live logic state (`HIGH (1)`, `LOW (0)`, `FLOAT (Z)`, or `SHORT!`).
  - Click any inserted IC to inspect its complete datasheet pinout table, Boolean equation, and truth table.
- **Save / Export & Import Circuits**
  - Export your exact IC placements, switch states, and jumper wires as `.json`, copy to clipboard, or re-import anytime.

---

## Project Structure (Zero Build Step)

```text
dld-lab-simulator/
├── index.html             # Root entry point (GitHub Pages & local file preview ready)
├── manifest.json          # PWA web app manifest for Android Add to Home Screen
├── LICENSE                # MIT License
├── README.md              # Project documentation
├── .gitignore             # Git ignore rules
├── css/
│   └── styles.css         # Custom workbench, 3D perspective, touch & safe-area styles
├── icons/
│   ├── icon.svg           # Scalable vector app icon
│   ├── icon-192.png       # Android PWA 192x192 icon
│   └── icon-512.png       # Android PWA 512x512 icon
└── js/
    ├── ic-library.js      # 22 datasheet-accurate 74xx IC definitions & logic evaluators
    ├── presets.js         # 14 built-in DLD lab experiment presets
    ├── simulator.js       # Board geometry, jack registry & Union-Find simulation engine
    ├── board-renderer.js  # Photorealistic 3D SVG trainer board & wire renderer
    └── app.js             # State, touch/mouse wiring, audio, undo/redo & UI controller
```

---

## Complete 74xx IC Library (22 Datasheet-Accurate ICs)

| IC | Part Number | Description | Category | Pins | VCC / GND | Logic / Function |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `7400` | `SN74LS00N` | Quad 2-Input NAND Gate | Core / Gates | 14 | 14 / 7 | $Y = \overline{A \cdot B}$ |
| `7402` | `SN74LS02N` | Quad 2-Input NOR Gate | Core / Gates | 14 | 14 / 7 | $Y = \overline{A + B}$ (outputs on 1, 4, 10, 13) |
| `7404` | `SN74LS04N` | Hex Inverter (NOT Gate) | Core / Gates | 14 | 14 / 7 | $Y = \overline{A}$ |
| `7408` | `SN74LS08N` | Quad 2-Input AND Gate | Core / Gates | 14 | 14 / 7 | $Y = A \cdot B$ |
| `7432` | `SN74LS32N` | Quad 2-Input OR Gate | Core / Gates | 14 | 14 / 7 | $Y = A + B$ |
| `74151` | `SN74LS151N` | 8-to-1 Line Multiplexer | Core / MUX | 16 | 16 / 8 | $Y = \overline{G} \cdot D_{CBA}$, $W = \overline{Y}$ |
| `74153` | `SN74LS153N` | Dual 4-to-1 Line Multiplexer | Core / MUX | 16 | 16 / 8 | $1Y = \overline{1G} \cdot 1C_{BA}$, $2Y = \overline{2G} \cdot 2C_{BA}$ |
| `74138` | `SN74LS138N` | 3-to-8 Line Decoder / Demux | Core / Decoder | 16 | 16 / 8 | Active-LOW $\overline{Y_0}\text{–}\overline{Y_7}$ when $G1=1, \overline{G2A}=\overline{G2B}=0$ |
| `7486` | `SN74LS86N` | Quad 2-Input XOR Gate | Logic Gates | 14 | 14 / 7 | $Y = A \oplus B$ |
| `74266` | `SN74LS266N` | Quad 2-Input XNOR Gate | Logic Gates | 14 | 14 / 7 | $Y = \overline{A \oplus B}$ |
| `7410` | `SN74LS10N` | Triple 3-Input NAND Gate | Logic Gates | 14 | 14 / 7 | $Y = \overline{A \cdot B \cdot C}$ |
| `7411` | `SN74LS11N` | Triple 3-Input AND Gate | Logic Gates | 14 | 14 / 7 | $Y = A \cdot B \cdot C$ |
| `7420` | `SN74LS20N` | Dual 4-Input NAND Gate | Logic Gates | 14 | 14 / 7 | $Y = \overline{A \cdot B \cdot C \cdot D}$ |
| `7427` | `SN74LS27N` | Triple 3-Input NOR Gate | Logic Gates | 14 | 14 / 7 | $Y = \overline{A + B + C}$ |
| `74139` | `SN74LS139N` | Dual 2-to-4 Line Decoder | MSI Decoder | 16 | 16 / 8 | Two active-LOW 2:4 decoders ($\overline{1G}, \overline{2G}$) |
| `74148` | `SN74LS148N` | 8-to-3 Line Priority Encoder | MSI Encoder | 16 | 16 / 8 | Active-LOW inputs $\overline{0}\text{–}\overline{7} \to \overline{A_2}\overline{A_1}\overline{A_0}$ |
| `7447` | `SN74LS47N` | BCD-to-7-Segment Decoder | MSI Decoder | 16 | 16 / 8 | BCD $(D,C,B,A) \to$ Active-LOW segments $a\text{–}g$ |
| `7483` | `SN74LS83AN` | 4-Bit Binary Full Adder | Arithmetic | 16 | **5 / 12** | $(C_4, S_4..S_1) = A + B + C_0$ |
| `7485` | `SN74LS85N` | 4-Bit Magnitude Comparator | Arithmetic | 16 | 16 / 8 | Outputs $A>B$, $A=B$, $A<B$ with cascade inputs |
| `7474` | `SN74LS74AN` | Dual D-Type Flip-Flop | Sequential | 14 | 14 / 7 | Positive-edge ($\uparrow$CLK) with $\overline{PRE}$, $\overline{CLR}$ |
| `7476` | `SN74LS76AN` | Dual J-K Flip-Flop | Sequential | 16 | **5 / 13** | Negative-edge ($\downarrow$CLK) with $\overline{PRE}$, $\overline{CLR}$ |
| `7490` | `SN74LS90N` | Mod-10 Decade Counter | Sequential | 14 | **5 / 10** | Async Mod-2 + Mod-5 BCD counter ($\downarrow$CKA, $\downarrow$CKB) |

---

## Built-In Lab Experiment Presets (14 Presets)

Open **Lab Presets** in the top toolbar to instantly load textbook-accurate hardware setups:

1. **Starter: 7408 AND + 7400 NAND** - Side-by-side AND (`LED 0`) and NAND (`LED 1`) comparison using `SW0` & `SW1`.
2. **2×4 Line Decoder (`74139`)** - `SW0 (A)` & `SW1 (B)` drive Active-LOW outputs `Y0̄–Y3̄` on `LED 0–3`.
3. **3×8 Line Decoder (`74138`)** - `SW0–SW2` select `A, B, C` to activate one of `Y0̄–Y7̄` (`LED 0–7`).
4. **Octal-to-Binary Encoder (8×3 using 2× `7432`)** - Toggle `SW0–SW7` (`D0–D7`) to encode 3-bit binary `A0, A1, A2` on `LED 0–2`.
5. **3×8 Decoder Full Adder (`74138` + `7420`)** - `SW2 (A) + SW1 (B) + SW0 (Cin)` → `LED 0 = Sum Σm(1,2,4,7)`, `LED 1 = Carry Σm(3,5,6,7)`.
6. **3×8 Decoder Full Subtractor (`74138` + `7420`)** - `SW2 (X) − SW1 (Y) − SW0 (Bin)` → `LED 0 = Diff Σm(1,2,4,7)`, `LED 1 = Bout Σm(1,2,3,7)`.
7. **4×1 Multiplexer (`74153`)** - `SW0–SW1` select channel `1C0–1C3` (`SW2–SW5`) → `LED 0 = 1Y`.
8. **8×1 Multiplexer (`74151`)** - `SW0–SW2` select `D0–D7` (`SW3–SW6` wired) → `LED 0 = Y`, `LED 1 = W (Ȳ)`.
9. **NOR SR Flip-Flop / Latch (`7402`)** - `SW0 = R`, `SW1 = S` → `LED 0 = Q`, `LED 1 = Q̄`. Return both to `0` to hold latched memory.
10. **Clocked NAND SR Flip-Flop (`7400`)** - `SW0 = R`, `SW1 = S`, `SW2 = CLK` → `LED 0 = Q`, `LED 1 = Q̄`. Set `CLK = 0` to lock state.
11. **Half Adder (`7486` XOR + `7408` AND)** - `SW0 (A) + SW1 (B)` → `LED 0 = Sum (A⊕B)`, `LED 1 = Carry (A·B)`.
12. **Basic Gates (`7402` NOR + `7432` OR + `7404` NOT)** - Simultaneous comparison of NOR (`LED 0`), OR (`LED 1`), and NOT (`LED 2`).
13. **BCD Decade Counter (`7490` + Pulse Clock)** - Click the Negative Pulse (`⊔`) switch to count `0 → 9` in binary on `LED 0–3`.
14. **Blank Trainer Board** - Clean ISET 800A board ready for custom lab circuits.

---

## Keyboard Shortcuts (Desktop)

| Shortcut | Action |
| :--- | :--- |
| `W` | Switch to **Wire Mode** |
| `X` | Switch to **Cut Wire Mode** |
| `3` | Toggle **3D Workbench** / **Flat 2D Precision View** |
| `Delete` / `Backspace` | Delete the currently selected wire |
| `Esc` | Cancel active wire connection or deselect wire |
| `Ctrl+Z` / `Cmd+Z` | **Undo** last wiring or IC action |
| `Ctrl+Y` / `Cmd+Y` | **Redo** undone action |

---

## Android & Mobile PWA Installation

1. Open the deployed GitHub Pages URL in **Google Chrome** on Android.
2. Tap the **⋮ (More)** menu in the top-right corner and choose **Add to Home screen** (or **Install app**).
3. Launch **DLD Lab 3D** from your home screen in full-screen standalone mode (`100dvh` dynamic viewport with safe-area support).
4. **Touch Controls:**
   - **Tap-to-Tap:** Tap any socket, pan/zoom if needed, then tap the target socket.
   - **Touch-Drag:** Press a socket and drag directly to another socket (viewport scrolling locks automatically during the drag).
   - Use the bottom navigation bar (**Board**, **IC Library**, **Pinout**, **Wire Color**) to switch panels cleanly on 360px–430px screens.

---

## Deploy on GitHub Pages (Zero Build Step)

1. Push all files in this repository to GitHub (e.g., on the `main` branch).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your live DLD Lab Simulator will be published at `https://<your-username>.github.io/<repo-name>/` within ~1 minute - no `npm install` or build step required.

You can also run it locally by opening `index.html` directly in any modern browser or serving the folder with any static HTTP server.

---

## Author & License

Created and maintained by **MD Tanvir Ahmmed**  
Department of Computer Science and Engineering (CSE)  
**Bangladesh University of Business and Technology (BUBT)**

Released under the [MIT License](LICENSE).
