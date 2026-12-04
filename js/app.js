/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Application State, Interaction Controller, Audio & UI Manager
 * Author: MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const {
    IC_LIBRARY,
    IC_ORDER,
    LAB_PRESETS,
    WIRE_COLORS,
    SOCKET_DEFS,
    createInitialState,
    buildJackRegistry,
    runSimulation,
    BoardRenderer
  } = DLD;

  const state = createInitialState();

  let simResult = {
    jackValues: {},
    jackConflicts: {},
    ledStates: [0, 0, 0, 0, 0, 0, 0, 0],
    icPowered: {},
    shortCircuits: []
  };

  let lastIcOutDrivers = {};
  let activeWireStart = null;
  let isDraggingWire = false;
  let dragMoved = false;
  let dragStartClient = { x: 0, y: 0 };
  let pointerPosSvg = { x: 0, y: 0 };
  let jacksRegistry = {};
  let nextWireUid = 1;

  let currentIcFilter = 'all';
  let currentIcSearch = '';
  let currentMobileDrawer = null;

  // =========================================================================
  // 1. TACTILE WEB AUDIO SYNTHESIS
  // =========================================================================
  let audioCtx = null;

  function playHardwareSound(type) {
    if (!state.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === 'switch') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.032);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.start(now);
        osc.stop(now + 0.038);
      } else if (type === 'plug') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (type === 'cut') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch (_) {}
  }

  // =========================================================================
  // 2. WIRING & BOARD INTERACTIONS (TAP-TO-TAP & TOUCH-DRAG)
  // =========================================================================
  function getSmartWireColor(startJackId) {
    if (startJackId.startsWith('VCC_')) return '#ef4444';
    if (startJackId.startsWith('GND_')) return '#334155';
    return state.wireColor;
  }

  function setTouchWiringLock(locked) {
    const vp = document.getElementById('board-viewport');
    const svg = document.getElementById('trainer-svg');
    if (vp) vp.classList.toggle('touch-wiring-lock', locked);
    if (svg) svg.classList.toggle('touch-wiring-lock', locked);
  }

  function onJackPointerDown(jackId, e) {
    e.stopPropagation();
    if (e.pointerType === 'touch') e.preventDefault();
    if (state.mode === 'cut') return;
    pointerPosSvg = BoardRenderer.getSvgPoint(e);

    if (!activeWireStart) {
      activeWireStart = jackId;
      isDraggingWire = true;
      dragMoved = false;
      dragStartClient = { x: e.clientX, y: e.clientY };
      setTouchWiringLock(true);
      state.selectedWireId = null;
      updateWireActionBar();
      renderBoardJacks();
      renderBoardPreview();
      setHint(`Connecting from ${jacksRegistry[jackId].label} - tap or drop on target socket (Esc to cancel)`);
    } else if (activeWireStart === jackId) {
      cancelActiveWire();
    } else {
      addWire(activeWireStart, jackId);
      cancelActiveWire();
    }
  }

  function cancelActiveWire() {
    activeWireStart = null;
    isDraggingWire = false;
    dragMoved = false;
    setTouchWiringLock(false);
    renderBoardJacks();
    renderBoardPreview();
    setHint('Click or drag between any two sockets to connect a 3D jumper wire. Click a wire to recolor/delete.');
  }

  function addWire(from, to, customColor = null) {
    if (from === to) return;
    const exists = state.wires.some(w => (w.from === from && w.to === to) || (w.from === to && w.to === from));
    if (exists) {
      showToast('Those two sockets are already connected', 'info');
      return;
    }
    pushHistory();
    let color = customColor || getSmartWireColor(from);
    if (!customColor && to.startsWith('VCC_')) color = '#ef4444';
    if (!customColor && to.startsWith('GND_')) color = '#334155';
    state.wires.push({ id: 'W_' + (nextWireUid++), from, to, color });
    playHardwareSound('plug');
    updateAll();
  }

  function deleteWire(wireId) {
    const idx = state.wires.findIndex(w => w.id === wireId);
    if (idx === -1) return;
    pushHistory();
    state.wires.splice(idx, 1);
    if (state.selectedWireId === wireId) state.selectedWireId = null;
    playHardwareSound('cut');
    updateAll();
    showToast('Wire deleted', 'info');
  }

  // =========================================================================
  // 3. PULSE SWITCH, IC MANAGEMENT & UNDO/REDO
  // =========================================================================
  let pulseTimer = null;

  function triggerPulse(kind) {
    if (pulseTimer) clearTimeout(pulseTimer);
    if (kind === 'pos') {
      state.pulsePos = 1;
      updateAll();
      pulseTimer = setTimeout(() => { state.pulsePos = 0; updateAll(); }, 200);
    } else {
      state.pulseNeg = 0;
      updateAll();
      pulseTimer = setTimeout(() => { state.pulseNeg = 1; updateAll(); }, 200);
    }
  }

  function insertIC(icId, requestedSocket = 'auto') {
    let target = requestedSocket;
    if (target === 'auto') {
      const empty = SOCKET_DEFS.find(s => !state.sockets[s.id]);
      if (!empty) {
        showToast('All 7 sockets are full! Remove an IC or pick a specific socket.', 'error');
        return;
      }
      target = empty.id;
    }
    pushHistory();
    const newCount = IC_LIBRARY[icId].pinsCount;
    state.wires = state.wires.filter(w => {
      for (const end of [w.from, w.to]) {
        if (end.startsWith(target + '_P')) {
          const p = parseInt(end.split('_P')[1], 10);
          if (p > newCount) return false;
        }
      }
      return true;
    });
    state.sockets[target] = icId;
    delete state.icMemory[target];
    state.selectedSocketId = target;
    playHardwareSound('plug');
    updateAll();
    showToast(`Inserted ${icId} (${IC_LIBRARY[icId].short}) into ${target}`, 'success');
    if (window.innerWidth < 1024) closeMobileDrawer();
  }

  function removeIC(socketId) {
    if (!state.sockets[socketId]) return;
    pushHistory();
    const oldId = state.sockets[socketId];
    state.sockets[socketId] = null;
    delete state.icMemory[socketId];
    state.wires = state.wires.filter(w => !w.from.startsWith(socketId + '_P') && !w.to.startsWith(socketId + '_P'));
    if (state.selectedSocketId === socketId) state.selectedSocketId = null;
    playHardwareSound('cut');
    updateAll();
    showToast(`Removed ${oldId} from ${socketId}`, 'info');
  }

  function autoWirePower(socketId) {
    const icId = state.sockets[socketId];
    if (!icId) return;
    const ic = IC_LIBRARY[icId];
    const vccTarget = `${socketId}_P${ic.vccPin}`;
    const gndTarget = `${socketId}_P${ic.gndPin}`;
    const hasVccWire = state.wires.some(w => w.from === vccTarget || w.to === vccTarget);
    const hasGndWire = state.wires.some(w => w.from === gndTarget || w.to === gndTarget);
    if (hasVccWire && hasGndWire) {
      showToast(`${icId} power pins already wired`, 'info');
      return;
    }
    pushHistory();
    if (!hasVccWire) state.wires.push({ id: 'W_' + (nextWireUid++), from: 'VCC_0', to: vccTarget, color: '#ef4444' });
    if (!hasGndWire) state.wires.push({ id: 'W_' + (nextWireUid++), from: 'GND_0', to: gndTarget, color: '#334155' });
    playHardwareSound('plug');
    updateAll();
    showToast(`Wired VCC (Pin ${ic.vccPin}) & GND (Pin ${ic.gndPin}) for ${icId}`, 'success');
  }

  function pushHistory() {
    state.history.push(JSON.stringify({ sockets: state.sockets, wires: state.wires }));
    if (state.history.length > 40) state.history.shift();
    state.future = [];
    updateUndoButtons();
  }

  function undo() {
    if (!state.history.length) return;
    state.future.push(JSON.stringify({ sockets: state.sockets, wires: state.wires }));
    const prev = JSON.parse(state.history.pop());
    state.sockets = prev.sockets;
    state.wires = prev.wires;
    state.icMemory = {};
    lastIcOutDrivers = {};
    state.selectedWireId = null;
    updateAll();
  }

  function redo() {
    if (!state.future.length) return;
    state.history.push(JSON.stringify({ sockets: state.sockets, wires: state.wires }));
    const next = JSON.parse(state.future.pop());
    state.sockets = next.sockets;
    state.wires = next.wires;
    state.icMemory = {};
    lastIcOutDrivers = {};
    state.selectedWireId = null;
    updateAll();
  }

  function updateUndoButtons() {
    const undoBtn = document.getElementById('btn-undo');
    const redoBtn = document.getElementById('btn-redo');
    if (undoBtn) undoBtn.disabled = state.history.length === 0;
    if (redoBtn) redoBtn.disabled = state.future.length === 0;
  }

  // =========================================================================
  // 4. SIDEBARS, TOOLTIP & INSPECTOR UI
  // =========================================================================
  function getRoleBadge(role) {
    const map = {
      VCC: 'bg-red-500/20 text-red-300 border-red-500/40',
      GND: 'bg-slate-700/80 text-slate-200 border-slate-500/40',
      IN:  'bg-blue-500/20 text-blue-300 border-blue-500/40',
      OUT: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      EN:  'bg-purple-500/20 text-purple-300 border-purple-500/40',
      CLK: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      NC:  'bg-slate-800 text-slate-500 border-slate-700'
    };
    return map[role] || map.NC;
  }

  function formatLogicBadge(jackId) {
    if (!state.powerOn) return { text: 'PWR OFF', cls: 'text-slate-500 bg-slate-800' };
    if (simResult.jackConflicts[jackId]) return { text: 'SHORT!', cls: 'text-red-200 bg-red-600 font-bold' };
    const v = simResult.jackValues[jackId];
    if (v === 1) return { text: 'HIGH (1)', cls: 'text-emerald-300 bg-emerald-500/20 border border-emerald-500/40' };
    if (v === 0) return { text: 'LOW (0)', cls: 'text-slate-300 bg-slate-700/70 border border-slate-600' };
    return { text: 'FLOAT (Z)', cls: 'text-amber-300 bg-amber-500/15 border border-amber-500/30' };
  }

  function showPinTooltip(j, e) {
    const tip = document.getElementById('pin-tooltip');
    const st = formatLogicBadge(j.id);
    const probe = document.getElementById('probe-readout');
    if (probe) {
      probe.innerHTML = `<span class="text-slate-500">PROBE:</span> <span class="text-white font-semibold">${j.label}</span> <span class="px-1.5 py-0.5 rounded text-[10px] ${st.cls}">${st.text}</span> <span class="text-slate-400 hidden md:inline">- ${j.desc}</span>`;
    }

    if (e.pointerType === 'touch' || !tip) return;

    let icWarn = '';
    if (j.type === 'IC_PIN' && state.sockets[j.socketId] && state.powerOn) {
      const pwr = simResult.icPowered[j.socketId];
      if (pwr && !pwr.powered) {
        icWarn = '<div class="mt-1 text-[10px] text-amber-400 font-semibold">⚠ IC unpowered (Connect VCC & GND)</div>';
      }
    }

    tip.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-1">
        <span class="font-bold text-white">${j.label}</span>
        <span class="px-1.5 py-0.5 rounded text-[10px] font-mono border ${getRoleBadge(j.role)}">${j.role}</span>
      </div>
      <div class="text-[11px] text-slate-300 mb-1.5">${j.desc}</div>
      <div class="flex items-center justify-between pt-1 border-t border-slate-800">
        <span class="text-[10px] text-slate-400">Live Status:</span>
        <span class="px-1.5 py-0.5 rounded text-[10px] font-mono ${st.cls}">${st.text}</span>
      </div>
      ${icWarn}
    `;
    tip.classList.remove('hidden');
    movePinTooltip(e);
  }

  function movePinTooltip(e) {
    const tip = document.getElementById('pin-tooltip');
    if (!tip || tip.classList.contains('hidden')) return;
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = e.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = e.clientY - rect.height - pad;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }

  function hidePinTooltip() {
    const tip = document.getElementById('pin-tooltip');
    if (tip) tip.classList.add('hidden');
  }

  function buildIcLibraryHtml() {
    const filtered = IC_ORDER.map(id => IC_LIBRARY[id]).filter(ic => {
      if (currentIcFilter === 'core' && !ic.core) return false;
      if (currentIcFilter !== 'all' && currentIcFilter !== 'core' && ic.category !== currentIcFilter) return false;
      if (currentIcSearch) {
        const q = currentIcSearch.toLowerCase();
        const hay = `${ic.id} ${ic.fullName} ${ic.title} ${ic.short} ${ic.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) return '<div class="text-center py-8 text-xs text-slate-500">No matching 74xx ICs found.</div>';

    return filtered.map(ic => `
      <div class="group bg-[#151e2e] hover:bg-[#1b273d] border border-slate-800 hover:border-blue-500/50 rounded-xl p-2.5 transition flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="font-mono font-bold text-xs text-white">${ic.id}</span>
            ${ic.core ? '<span class="px-1.5 py-[1px] rounded text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">CORE</span>' : ''}
            <span class="text-[10px] font-mono text-slate-400">${ic.pinsCount}P</span>
          </div>
          <div class="text-[11px] text-slate-300 truncate mt-0.5">${ic.title}</div>
        </div>
        <button data-insert-ic="${ic.id}" class="shrink-0 px-2.5 py-1 rounded-lg bg-blue-600/90 hover:bg-blue-500 text-white text-[11px] font-semibold transition">
          + Add
        </button>
      </div>
    `).join('');
  }

  function renderIcLibrary() {
    const html = buildIcLibraryHtml();
    const list = document.getElementById('ic-library-list');
    if (list) {
      list.innerHTML = html;
      list.querySelectorAll('[data-insert-ic]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = document.getElementById('target-socket-select')?.value || 'auto';
          insertIC(btn.getAttribute('data-insert-ic'), target);
        });
      });
    }
    if (currentMobileDrawer === 'ics') renderMobileDrawerContent('ics');
  }

  function buildInspectorHtml() {
    const sId = state.selectedSocketId;
    const icId = sId ? state.sockets[sId] : null;

    if (!sId || !icId) {
      const active = SOCKET_DEFS.filter(s => state.sockets[s.id]);
      return `
        <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 space-y-2">
          <p class="font-semibold text-white">Select an IC on the Board</p>
          <p class="text-slate-400 leading-relaxed">Click any inserted IC chip to inspect its full pinout, input/output roles, live pin voltage states, Boolean equation, and truth table.</p>
        </div>
        ${active.length ? `
          <div class="space-y-1.5 mt-3">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">Installed ICs (${active.length})</div>
            ${active.map(s => {
              const ic = IC_LIBRARY[state.sockets[s.id]];
              const pwr = simResult.icPowered[s.id] || {};
              return `
                <button data-select-socket="${s.id}" class="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between transition">
                  <div>
                    <div class="text-xs font-bold text-white font-mono">${s.id}: ${ic.id} <span class="font-sans font-normal text-slate-400">${ic.short}</span></div>
                    <div class="text-[10px] ${pwr.powered ? 'text-emerald-400' : 'text-amber-400'} mt-0.5">
                      ${!state.powerOn ? 'Board Power OFF' : (pwr.powered ? '● Powered (VCC & GND OK)' : '⚠ Needs VCC / GND')}
                    </div>
                  </div>
                  <i data-lucide="chevron-right" class="w-4 h-4 text-slate-500"></i>
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
      `;
    }

    const ic = IC_LIBRARY[icId];
    const pwr = simResult.icPowered[sId] || { powered: false, hasVcc: false, hasGnd: false };

    const pinRows = [];
    for (let p = 1; p <= ic.pinsCount; p++) {
      const info = ic.pins[p];
      const st = formatLogicBadge(`${sId}_P${p}`);
      pinRows.push(`
        <tr class="border-b border-slate-800/70 hover:bg-slate-800/40">
          <td class="py-1.5 px-1.5 font-mono text-[11px] text-slate-400">${p}</td>
          <td class="py-1.5 px-1.5 font-mono text-[11px] font-bold text-white">${info.name}</td>
          <td class="py-1.5 px-1"><span class="px-1.5 py-0.5 rounded text-[9px] font-mono border ${getRoleBadge(info.role)}">${info.role}</span></td>
          <td class="py-1.5 px-1.5 text-right"><span class="px-1.5 py-0.5 rounded text-[9.5px] font-mono whitespace-nowrap ${st.cls}">${st.text}</span></td>
        </tr>
      `);
    }

    return `
      <div class="bg-[#151e2e] border border-slate-700/80 rounded-xl p-3 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-sm font-extrabold font-mono text-white">${ic.id}</span>
              <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">${sId}</span>
              <span class="text-[10px] font-mono text-slate-400">${ic.pinsCount}-Pin DIP</span>
            </div>
            <div class="text-xs font-medium text-slate-200 mt-0.5">${ic.title}</div>
          </div>
          <button data-remove-ic="${sId}" title="Remove IC from ${sId}" class="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400 transition shrink-0">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <p class="text-[11px] text-slate-400 leading-relaxed">${ic.summary}</p>
        <div class="bg-slate-950/80 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-cyan-300 border border-slate-800 overflow-x-auto">${ic.equation}</div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div class="text-[11px] font-mono ${!state.powerOn ? 'text-slate-400' : (pwr.powered ? 'text-emerald-400' : 'text-amber-400')}">
            ${!state.powerOn ? 'Board OFF' : (pwr.powered ? '● IC POWERED' : `⚠ ${!pwr.hasVcc ? `Need VCC(P${ic.vccPin})` : ''} ${!pwr.hasGnd ? `Need GND(P${ic.gndPin})` : ''}`)}
          </div>
          ${!pwr.powered ? `
            <button data-autopower="${sId}" class="px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold transition">
              Auto-Wire VCC/GND
            </button>
          ` : ''}
        </div>
      </div>

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden mt-3">
        <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Pinout & Live Status</span>
          <span class="text-[10px] text-slate-500 whitespace-nowrap">Pin ${ic.vccPin}=VCC • Pin ${ic.gndPin}=GND</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-950/60 text-[10px] text-slate-400 border-b border-slate-800">
                <th class="py-1.5 px-1.5">Pin</th>
                <th class="py-1.5 px-1.5">Name</th>
                <th class="py-1.5 px-1">Role</th>
                <th class="py-1.5 px-1.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody>${pinRows.join('')}</tbody>
          </table>
        </div>
      </div>

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden mt-3">
        <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-300">
          Truth Table
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-center border-collapse font-mono text-[11px]">
            <thead>
              <tr class="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                ${ic.truthTable.headers.map(h => `<th class="py-1 px-1.5 whitespace-nowrap">${h}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${ic.truthTable.rows.map(r => `
                <tr class="border-b border-slate-800/50 text-slate-200">
                  ${r.map(c => `<td class="py-1 px-1.5 whitespace-nowrap">${c}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderInspector() {
    const badge = document.getElementById('inspector-socket-badge');
    const sId = state.selectedSocketId;
    if (badge) {
      badge.textContent = (sId && state.sockets[sId]) ? `${sId} • ${state.sockets[sId]}` : 'Overview';
    }

    const container = document.getElementById('inspector-content');
    if (container) {
      container.innerHTML = buildInspectorHtml();
      bindInspectorHandlers(container);
    }
    if (currentMobileDrawer === 'inspector') renderMobileDrawerContent('inspector');
    if (window.lucide) lucide.createIcons();
  }

  function bindInspectorHandlers(root) {
    root.querySelectorAll('[data-remove-ic]').forEach(btn => {
      btn.addEventListener('click', () => removeIC(btn.getAttribute('data-remove-ic')));
    });
    root.querySelectorAll('[data-autopower]').forEach(btn => {
      btn.addEventListener('click', () => autoWirePower(btn.getAttribute('data-autopower')));
    });
    root.querySelectorAll('[data-select-socket]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedSocketId = btn.getAttribute('data-select-socket');
        renderBoardICs();
        renderInspector();
      });
    });
  }

  function updateStatusStrip() {
    const pwrPill = document.getElementById('power-status-pill');
    if (pwrPill) {
      if (state.powerOn) {
        pwrPill.className = 'flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-400 whitespace-nowrap shrink-0';
        pwrPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]"></span><span class="hidden sm:inline">POWER ON (5.0V)</span><span class="sm:hidden">PWR ON</span>';
      } else {
        pwrPill.className = 'flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0';
        pwrPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-slate-600"></span><span class="hidden sm:inline">POWER OFF</span><span class="sm:hidden">PWR OFF</span>';
      }
    }

    const shortPill = document.getElementById('short-alert-pill');
    const shortText = document.getElementById('short-alert-text');
    if (shortPill && shortText) {
      if (simResult.shortCircuits.length > 0) {
        shortPill.classList.remove('hidden');
        shortPill.classList.add('flex');
        shortText.textContent = simResult.shortCircuits[0];
      } else {
        shortPill.classList.add('hidden');
        shortPill.classList.remove('flex');
      }
    }

    const icCount = Object.values(state.sockets).filter(Boolean).length;
    const statsIcs = document.getElementById('stats-ics');
    const statsWires = document.getElementById('stats-wires');
    if (statsIcs) statsIcs.textContent = `ICs: ${icCount}/7`;
    if (statsWires) statsWires.textContent = `Wires: ${state.wires.length}`;
  }

  function updateWireActionBar() {
    const bar = document.getElementById('wire-action-bar');
    if (!bar) return;
    const w = state.wires.find(x => x.id === state.selectedWireId);
    if (!w) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    document.getElementById('selected-wire-label').textContent = `${w.from} ↔ ${w.to}`;
    const colBox = document.getElementById('selected-wire-colors');
    colBox.innerHTML = WIRE_COLORS.map(c => `
      <button data-recolor="${c.hex}" class="w-4 h-4 rounded-full border ${w.color === c.hex ? 'border-white scale-110' : 'border-slate-600'}" style="background:${c.hex}" title="${c.name}"></button>
    `).join('');
    colBox.querySelectorAll('[data-recolor]').forEach(b => {
      b.addEventListener('click', () => {
        const nextCol = b.getAttribute('data-recolor');
        if (w.color !== nextCol) {
          pushHistory();
          w.color = nextCol;
          renderBoardWires();
          updateWireActionBar();
        }
      });
    });
  }

  function setHint(msg) {
    const el = document.getElementById('wiring-hint-text');
    if (el) el.textContent = msg;
  }

  function showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colors = {
      success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
      error: 'bg-red-950/95 border-red-500/50 text-red-200',
      info: 'bg-slate-900/95 border-slate-700 text-slate-200'
    };
    const el = document.createElement('div');
    el.className = `toast-anim px-3 py-2 rounded-lg border text-xs font-medium shadow-xl ${colors[type] || colors.info}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, 2600);
  }

  // =========================================================================
  // 5. MOBILE DRAWER
  // =========================================================================
  function openMobileDrawer(tab) {
    currentMobileDrawer = tab;
    document.getElementById('mobile-drawer-backdrop').classList.remove('hidden');
    document.getElementById('mobile-drawer').classList.remove('hidden');
    renderMobileDrawerContent(tab);
  }

  function closeMobileDrawer() {
    currentMobileDrawer = null;
    document.getElementById('mobile-drawer-backdrop').classList.add('hidden');
    document.getElementById('mobile-drawer').classList.add('hidden');
  }

  function renderMobileDrawerContent(tab) {
    const title = document.getElementById('mobile-drawer-title');
    const body = document.getElementById('mobile-drawer-body');
    if (!title || !body) return;

    if (tab === 'ics') {
      title.textContent = '74xx IC Library (22 ICs)';
      const cats = [
        { id: 'all', label: 'All' },
        { id: 'core', label: 'Core 8' },
        { id: 'gates', label: 'Gates' },
        { id: 'msi', label: 'MUX/Dec' },
        { id: 'arith', label: 'Arith/FF' }
      ];
      body.innerHTML = `
        <div class="space-y-2.5">
          <div class="flex items-center gap-2">
            <input id="mob-ic-search" type="text" value="${currentIcSearch.replace(/"/g, '&quot;')}" placeholder="Search 7400, 151, 138..." class="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" />
            <select id="mob-socket-sel" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-white shrink-0">
              <option value="auto">Auto</option>
              ${SOCKET_DEFS.map(s => `<option value="${s.id}" ${document.getElementById('target-socket-select').value === s.id ? 'selected' : ''}>${s.id}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-wrap gap-1" id="mob-ic-cats">
            ${cats.map(c => `
              <button data-mob-cat="${c.id}" class="px-2 py-0.5 rounded text-[10px] font-semibold ${currentIcFilter === c.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">${c.label}</button>
            `).join('')}
          </div>
          <div class="space-y-1.5" id="mob-ic-list">${buildIcLibraryHtml()}</div>
        </div>
      `;
      const bindMobInsert = () => {
        body.querySelectorAll('[data-insert-ic]').forEach(btn => {
          btn.addEventListener('click', () => {
            insertIC(btn.getAttribute('data-insert-ic'), document.getElementById('target-socket-select').value);
          });
        });
      };
      body.querySelector('#mob-ic-search').addEventListener('input', (e) => {
        currentIcSearch = e.target.value;
        const desktopSearch = document.getElementById('ic-search');
        if (desktopSearch) desktopSearch.value = currentIcSearch;
        body.querySelector('#mob-ic-list').innerHTML = buildIcLibraryHtml();
        bindMobInsert();
      });
      body.querySelector('#mob-socket-sel').addEventListener('change', (e) => {
        document.getElementById('target-socket-select').value = e.target.value;
      });
      body.querySelectorAll('[data-mob-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          setIcCategoryFilter(btn.getAttribute('data-mob-cat'));
        });
      });
      bindMobInsert();
    } else if (tab === 'inspector') {
      title.textContent = 'IC Pinout & Live Status';
      body.innerHTML = buildInspectorHtml();
      bindInspectorHandlers(body);
    } else if (tab === 'colors') {
      title.textContent = 'Wire Color & Board Actions';
      body.innerHTML = `
        <div class="space-y-4">
          <div>
            <div class="text-xs font-semibold text-slate-300 mb-2">Active Jumper Wire Color</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              ${WIRE_COLORS.map(c => `
                <button data-mob-color="${c.hex}" class="flex items-center gap-2 p-2 rounded-lg border ${state.wireColor === c.hex ? 'border-blue-400 bg-slate-800' : 'border-slate-800 bg-slate-900'}">
                  <span class="w-4 h-4 rounded-full shrink-0 border border-slate-600" style="background:${c.hex}"></span>
                  <span class="text-xs text-slate-200 truncate">${c.name}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
            <button id="mob-clear-wires" class="flex-1 py-2 px-3 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-semibold">Clear All Wires</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-mob-color]').forEach(b => {
        b.addEventListener('click', () => {
          state.wireColor = b.getAttribute('data-mob-color');
          renderColorBar();
          closeMobileDrawer();
        });
      });
      body.querySelector('#mob-clear-wires').addEventListener('click', () => {
        clearAllWires();
        closeMobileDrawer();
      });
    }
    if (window.lucide) lucide.createIcons();
  }

  function setIcCategoryFilter(cat) {
    currentIcFilter = cat;
    document.querySelectorAll('.ic-cat-btn').forEach(b => {
      const active = b.getAttribute('data-cat') === currentIcFilter;
      b.className = `ic-cat-btn px-2 py-0.5 rounded text-[10px] font-semibold ${active ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`;
    });
    renderIcLibrary();
  }

  // =========================================================================
  // 6. BOARD RENDER DISPATCH & MASTER UPDATE
  // =========================================================================
  function renderBoardControls() {
    BoardRenderer.renderControls(state, simResult, {
      onTogglePower() {
        state.powerOn = !state.powerOn;
        playHardwareSound('switch');
        updateAll();
        showToast(state.powerOn ? 'Trainer Power ON (+5.0V)' : 'Trainer Power OFF', state.powerOn ? 'success' : 'info');
      },
      onTriggerPulse(kind) {
        playHardwareSound('switch');
        triggerPulse(kind);
      },
      onToggleFixedVolt(idx) {
        state.fixedVolt[idx] = state.fixedVolt[idx] === 1 ? 0 : 1;
        playHardwareSound('switch');
        updateAll();
      },
      onToggleDataSwitch(idx) {
        state.switches[idx] = state.switches[idx] === 1 ? 0 : 1;
        playHardwareSound('switch');
        updateAll();
      }
    });
  }

  function renderBoardICs() {
    BoardRenderer.renderICs(state, simResult, {
      onEmptySocketClick(socketId) {
        state.selectedSocketId = socketId;
        const sel = document.getElementById('target-socket-select');
        if (sel) sel.value = socketId;
        if (window.innerWidth < 1024) openMobileDrawer('ics');
        else {
          const search = document.getElementById('ic-search');
          if (search) search.focus();
          showToast(`Selected ${socketId} - pick an IC from the left library`, 'info');
        }
        renderInspector();
      },
      onICClick(socketId) {
        state.selectedSocketId = socketId;
        renderBoardICs();
        renderInspector();
        if (window.innerWidth < 1280) openMobileDrawer('inspector');
      }
    });
  }

  function renderBoardJacks() {
    BoardRenderer.renderJacks(state, jacksRegistry, simResult, activeWireStart, {
      onJackEnter: showPinTooltip,
      onJackMove: movePinTooltip,
      onJackLeave: hidePinTooltip,
      onJackPointerDown
    });
  }

  function renderBoardWires() {
    BoardRenderer.renderWires(state, jacksRegistry, simResult, {
      onWireClick(wireId) {
        if (state.mode === 'cut') {
          deleteWire(wireId);
        } else {
          state.selectedWireId = (state.selectedWireId === wireId) ? null : wireId;
          renderBoardWires();
          updateWireActionBar();
        }
      },
      onWireContextDelete(wireId) {
        deleteWire(wireId);
      }
    });
  }

  function renderBoardPreview() {
    const color = activeWireStart ? getSmartWireColor(activeWireStart) : state.wireColor;
    BoardRenderer.renderPreviewWire(activeWireStart, jacksRegistry, pointerPosSvg, color);
  }

  function applyBoardTransform() {
    const stage = document.getElementById('board-stage-3d');
    const wrap = document.getElementById('board-zoom-wrapper');
    if (stage) {
      const pct = Math.round(state.zoom * 100);
      const maxPx = Math.round(1260 * state.zoom);
      stage.style.width = `min(${pct}%, ${maxPx}px)`;
    }
    if (wrap) {
      wrap.style.transform = state.view3d ? 'rotateX(13deg)' : 'rotateX(0deg)';
    }
    const zoomLabel = document.getElementById('zoom-level-label');
    if (zoomLabel) zoomLabel.textContent = Math.round(state.zoom * 100) + '%';

    const btn3d = document.getElementById('btn-view-3d');
    if (btn3d) {
      btn3d.className = state.view3d
        ? 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold bg-indigo-600 text-white transition'
        : 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white transition';
    }
  }

  function updateAll() {
    jacksRegistry = buildJackRegistry(state);
    const res = runSimulation(state, jacksRegistry, lastIcOutDrivers);
    simResult = res.simResult;
    lastIcOutDrivers = res.nextDrivers;
    renderBoardControls();
    renderBoardICs();
    renderBoardJacks();
    renderBoardWires();
    renderBoardPreview();
    renderInspector();
    updateStatusStrip();
    updateUndoButtons();
    updateWireActionBar();
  }

  function loadPreset(presetId) {
    const preset = LAB_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    pushHistory();
    const cfg = preset.build();
    state.powerOn = cfg.powerOn;
    state.switches = [...cfg.switches];
    state.fixedVolt = [1, 1];
    state.pulsePos = 0;
    state.pulseNeg = 1;
    state.sockets = { ...cfg.sockets };
    state.icMemory = {};
    lastIcOutDrivers = {};
    state.wires = cfg.wires.map(w => ({ id: 'W_' + (nextWireUid++), ...w }));
    state.selectedWireId = null;
    const firstSocket = SOCKET_DEFS.find(s => state.sockets[s.id]);
    state.selectedSocketId = firstSocket ? firstSocket.id : null;
    cancelActiveWire();
    updateAll();
    showToast(`Loaded: ${preset.name}`, 'success');
  }

  function clearAllWires() {
    if (!state.wires.length) return;
    pushHistory();
    state.wires = [];
    state.selectedWireId = null;
    cancelActiveWire();
    playHardwareSound('cut');
    updateAll();
    showToast('All wires cleared', 'info');
  }

  function setMode(mode) {
    state.mode = mode;
    cancelActiveWire();
    const svg = document.getElementById('trainer-svg');
    const bWire = document.getElementById('btn-mode-wire');
    const bCut = document.getElementById('btn-mode-cut');
    if (mode === 'wire') {
      svg.classList.remove('wire-cut-mode');
      bWire.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-blue-600 text-white transition';
      bCut.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white transition';
      setHint('Wire Mode: Click or drag between any two sockets to connect.');
    } else {
      svg.classList.add('wire-cut-mode');
      bCut.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-red-600 text-white transition';
      bWire.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white transition';
      setHint('Cut Mode: Click any wire to delete it immediately.');
    }
  }

  function renderColorBar() {
    const bar = document.getElementById('wire-color-bar');
    if (!bar) return;
    bar.innerHTML = WIRE_COLORS.map(c => `
      <button data-color="${c.hex}" title="${c.name} Wire" class="rounded-full transition ${state.wireColor === c.hex ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'}" style="background:${c.hex}; width:17px; height:17px;"></button>
    `).join('');
    bar.querySelectorAll('[data-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.wireColor = btn.getAttribute('data-color');
        renderColorBar();
      });
    });
  }

  function setZoom(z) {
    state.zoom = Math.max(0.6, Math.min(2.0, Math.round(z * 100) / 100));
    applyBoardTransform();
  }

  // =========================================================================
  // 7. EVENT LISTENERS & INITIALIZATION
  // =========================================================================
  function initApp() {
    BoardRenderer.renderStaticChassis();
    renderColorBar();
    renderIcLibrary();
    applyBoardTransform();

    const pList = document.getElementById('presets-list');
    pList.innerHTML = LAB_PRESETS.map(p => `
      <button data-preset="${p.id}" class="w-full text-left px-3 py-2 hover:bg-slate-800 transition">
        <div class="text-xs font-semibold text-white">${p.name}</div>
        <div class="text-[10.5px] text-slate-400 leading-snug mt-0.5">${p.desc}</div>
      </button>
    `).join('');
    pList.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        loadPreset(btn.getAttribute('data-preset'));
        document.getElementById('presets-menu').classList.add('hidden');
      });
    });

    document.getElementById('btn-presets').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('presets-menu').classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      document.getElementById('presets-menu').classList.add('hidden');
    });

    document.getElementById('btn-mode-wire').addEventListener('click', () => setMode('wire'));
    document.getElementById('btn-mode-cut').addEventListener('click', () => setMode('cut'));
    document.getElementById('btn-undo').addEventListener('click', undo);
    document.getElementById('btn-redo').addEventListener('click', redo);
    document.getElementById('btn-clear-wires').addEventListener('click', clearAllWires);

    document.getElementById('btn-view-3d').addEventListener('click', () => {
      state.view3d = !state.view3d;
      applyBoardTransform();
      showToast(state.view3d ? '3D Workbench View enabled' : 'Flat 2D Precision View enabled', 'info');
    });

    document.getElementById('btn-signal-glow').addEventListener('click', () => {
      state.signalGlow = !state.signalGlow;
      const b = document.getElementById('btn-signal-glow');
      b.className = state.signalGlow
        ? 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-emerald-300 bg-emerald-500/15 whitespace-nowrap transition'
        : 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-400 hover:text-white whitespace-nowrap transition';
      renderBoardWires();
    });

    document.getElementById('btn-sound').addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      const b = document.getElementById('btn-sound');
      b.innerHTML = `<i data-lucide="${state.soundOn ? 'volume-2' : 'volume-x'}" class="w-3.5 h-3.5"></i>`;
      b.className = state.soundOn ? 'p-1.5 rounded-md text-slate-300 hover:text-white transition' : 'p-1.5 rounded-md text-slate-500 hover:text-white transition';
      if (window.lucide) lucide.createIcons();
    });

    document.getElementById('btn-delete-selected-wire').addEventListener('click', () => {
      if (state.selectedWireId) deleteWire(state.selectedWireId);
    });
    document.getElementById('btn-deselect-wire').addEventListener('click', () => {
      state.selectedWireId = null;
      renderBoardWires();
      updateWireActionBar();
    });

    document.getElementById('btn-zoom-in').addEventListener('click', () => setZoom(state.zoom + 0.15));
    document.getElementById('btn-zoom-out').addEventListener('click', () => setZoom(state.zoom - 0.15));
    document.getElementById('btn-zoom-fit').addEventListener('click', () => setZoom(1));

    document.getElementById('ic-search').addEventListener('input', (e) => {
      currentIcSearch = e.target.value;
      renderIcLibrary();
    });
    document.querySelectorAll('.ic-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => setIcCategoryFilter(btn.getAttribute('data-cat')));
    });

    const svg = document.getElementById('trainer-svg');
    window.addEventListener('pointermove', (e) => {
      if (!activeWireStart) return;
      if (isDraggingWire && Math.hypot(e.clientX - dragStartClient.x, e.clientY - dragStartClient.y) > 8) {
        dragMoved = true;
      }
      pointerPosSvg = BoardRenderer.getSvgPoint(e);
      renderBoardPreview();
    });

    svg.addEventListener('click', () => {
      if (state.selectedWireId) {
        state.selectedWireId = null;
        renderBoardWires();
        updateWireActionBar();
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (isDraggingWire && activeWireStart) {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const targetJack = el && el.closest ? el.closest('.jack-group') : null;
        const targetId = targetJack ? targetJack.getAttribute('data-jack-id') : null;
        if (targetId && targetId !== activeWireStart) {
          addWire(activeWireStart, targetId);
          cancelActiveWire();
          return;
        }
      }
      isDraggingWire = false;
      setTouchWiringLock(false);
    });

    window.addEventListener('pointercancel', () => {
      isDraggingWire = false;
      setTouchWiringLock(false);
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') {
        cancelActiveWire();
        state.selectedWireId = null;
        renderBoardWires();
        updateWireActionBar();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedWireId) {
        e.preventDefault();
        deleteWire(state.selectedWireId);
      } else if (e.key.toLowerCase() === 'w') {
        setMode('wire');
      } else if (e.key.toLowerCase() === 'x') {
        setMode('cut');
      } else if (e.key === '3') {
        state.view3d = !state.view3d;
        applyBoardTransform();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    });

    document.getElementById('mob-tab-board').addEventListener('click', closeMobileDrawer);
    document.getElementById('mob-tab-ics').addEventListener('click', () => openMobileDrawer('ics'));
    document.getElementById('mob-tab-inspector').addEventListener('click', () => openMobileDrawer('inspector'));
    document.getElementById('mob-tab-colors').addEventListener('click', () => openMobileDrawer('colors'));
    document.getElementById('mobile-drawer-close').addEventListener('click', closeMobileDrawer);
    document.getElementById('mobile-drawer-backdrop').addEventListener('click', closeMobileDrawer);

    const modalSL = document.getElementById('modal-saveload');
    const jsonBox = document.getElementById('circuit-json-box');
    document.getElementById('btn-save-load').addEventListener('click', () => {
      jsonBox.value = JSON.stringify({
        powerOn: state.powerOn,
        switches: state.switches,
        fixedVolt: state.fixedVolt,
        sockets: state.sockets,
        wires: state.wires.map(({ from, to, color }) => ({ from, to, color }))
      }, null, 2);
      modalSL.classList.remove('hidden');
    });
    document.getElementById('close-saveload').addEventListener('click', () => modalSL.classList.add('hidden'));
    document.getElementById('btn-copy-json').addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(jsonBox.value).then(() => showToast('Circuit JSON copied!', 'success')).catch(() => {
          jsonBox.select();
          document.execCommand('copy');
          showToast('Circuit JSON copied!', 'success');
        });
      } else {
        jsonBox.select();
        document.execCommand('copy');
        showToast('Circuit JSON copied!', 'success');
      }
    });
    document.getElementById('btn-download-json').addEventListener('click', () => {
      const blob = new Blob([jsonBox.value], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dld-lab-circuit.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Downloaded dld-lab-circuit.json', 'success');
    });
    document.getElementById('btn-import-json').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(jsonBox.value);
        if (!parsed.sockets || !Array.isArray(parsed.wires)) throw new Error('Invalid format');
        pushHistory();
        state.powerOn = parsed.powerOn !== undefined ? !!parsed.powerOn : true;
        const sw = Array.isArray(parsed.switches) ? parsed.switches.slice(0, 8).map(v => (v ? 1 : 0)) : [];
        while (sw.length < 8) sw.push(0);
        state.switches = sw;
        if (Array.isArray(parsed.fixedVolt) && parsed.fixedVolt.length >= 2) {
          state.fixedVolt = [parsed.fixedVolt[0] ? 1 : 0, parsed.fixedVolt[1] ? 1 : 0];
        } else {
          state.fixedVolt = [1, 1];
        }
        state.pulsePos = 0;
        state.pulseNeg = 1;
        state.sockets = { S1: null, S2: null, S3: null, S4: null, S5: null, S6: null, S7: null, ...parsed.sockets };
        state.icMemory = {};
        lastIcOutDrivers = {};
        state.wires = parsed.wires
          .filter(w => w && typeof w.from === 'string' && typeof w.to === 'string')
          .map(w => ({ id: 'W_' + (nextWireUid++), from: w.from, to: w.to, color: w.color || '#facc15' }));
        state.selectedWireId = null;
        modalSL.classList.add('hidden');
        updateAll();
        showToast('Circuit loaded successfully!', 'success');
      } catch (err) {
        showToast('Invalid Circuit JSON format', 'error');
      }
    });

    const modalHelp = document.getElementById('modal-help');
    document.getElementById('btn-help').addEventListener('click', () => modalHelp.classList.remove('hidden'));
    document.getElementById('close-help').addEventListener('click', () => modalHelp.classList.add('hidden'));
    document.getElementById('btn-help-ok').addEventListener('click', () => modalHelp.classList.add('hidden'));

    loadPreset('starter_gates');
    state.history = [];
    updateUndoButtons();
    if (window.lucide) lucide.createIcons();
  }

  window.addEventListener('DOMContentLoaded', initApp);
})(window.DLDLab = window.DLDLab || {});
