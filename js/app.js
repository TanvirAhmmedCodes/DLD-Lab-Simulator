/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Application State, Interaction Controller, Clock Generator, Lab Verifier & UI Manager
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  const {
    IC_LIBRARY,
    IC_ORDER,
    EXPERIMENTS,
    EXPERIMENT_CATEGORIES,
    WIRE_COLORS,
    SOCKET_DEFS,
    createInitialState,
    buildJackRegistry,
    runSimulation,
    BoardRenderer,
    LogicTools
  } = DLD;

  const state = createInitialState();

  let simResult = {
    jackValues: {},
    jackConflicts: {},
    jackUnknown: {},
    ledStates: [0, 0, 0, 0, 0, 0, 0, 0],
    icPowered: {},
    shortCircuits: [],
    diagnostics: [],
    converged: true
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
  let currentRightTab = 'guide';
  let currentMobileDrawer = null;
  let lastVerifyResult = null;

  let currentExpCat = 'all';
  let currentExpSearch = '';

  let currentToolTab = 'boolean';
  let kmapVars = 3;
  let kmapCells = [0, 1, 1, 0, 1, 0, 0, 1];
  let datasheetSelectedIc = '7474';
  let waveformHistory = [];
  let numBaseValue = '42';
  let numBaseRadix = 10;

  const STORAGE_VERIFIED_KEY = 'dld_verified_exps_v2';
  const STORAGE_PROJECTS_KEY = 'dld_saved_projects_v2';

  function loadStorageJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorageJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function getVerifiedSet() {
    return new Set(loadStorageJson(STORAGE_VERIFIED_KEY, []));
  }

  function markExperimentVerified(expId) {
    const s = getVerifiedSet();
    s.add(expId);
    saveStorageJson(STORAGE_VERIFIED_KEY, Array.from(s));
    updateProgressBadge();
  }

  function getActiveExperiment() {
    return EXPERIMENTS.find(e => e.id === state.activeExperimentId) || EXPERIMENTS[0];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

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
    lastVerifyResult = null;
    playHardwareSound('plug');
    updateAll();
  }

  function deleteWire(wireId) {
    const idx = state.wires.findIndex(w => w.id === wireId);
    if (idx === -1) return;
    pushHistory();
    state.wires.splice(idx, 1);
    if (state.selectedWireId === wireId) state.selectedWireId = null;
    lastVerifyResult = null;
    playHardwareSound('cut');
    updateAll();
    showToast('Wire deleted', 'info');
  }

  // =========================================================================
  // 3. PULSE SWITCH, AUTO-CLOCK GENERATOR, IC MANAGEMENT & UNDO/REDO
  // =========================================================================
  let pulseTimer = null;
  let clockInterval = null;

  function triggerPulse(kind) {
    if (pulseTimer) clearTimeout(pulseTimer);
    if (kind === 'pos') {
      state.pulsePos = 1;
      updateAll();
      pulseTimer = setTimeout(() => { state.pulsePos = 0; updateAll(); }, 180);
    } else {
      state.pulseNeg = 0;
      updateAll();
      pulseTimer = setTimeout(() => { state.pulseNeg = 1; updateAll(); }, 180);
    }
  }

  function stepBothClocks() {
    state.pulsePos = 1;
    state.pulseNeg = 0;
    updateAll();
    setTimeout(() => {
      state.pulsePos = 0;
      state.pulseNeg = 1;
      updateAll();
    }, Math.max(80, Math.min(200, Math.round(450 / state.clockHz))));
  }

  function toggleAutoClock() {
    if (state.clockRunning) {
      stopAutoClock();
    } else {
      state.clockRunning = true;
      const periodMs = Math.round(1000 / state.clockHz);
      stepBothClocks();
      clockInterval = setInterval(stepBothClocks, periodMs);
      updateClockUI();
      showToast(`Auto-Clock running at ${state.clockHz} Hz`, 'success');
    }
  }

  function stopAutoClock() {
    state.clockRunning = false;
    if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
    state.pulsePos = 0;
    state.pulseNeg = 1;
    updateClockUI();
  }

  function updateClockUI() {
    const btn = document.getElementById('btn-clock-toggle');
    const lbl = document.getElementById('clock-btn-label');
    if (btn) {
      btn.className = state.clockRunning
        ? 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold bg-amber-500/25 text-amber-300 border border-amber-500/40 transition'
        : 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition';
      const icon = btn.querySelector('i');
      if (icon) icon.setAttribute('data-lucide', state.clockRunning ? 'pause' : 'play');
    }
    if (lbl) lbl.textContent = state.clockRunning ? 'Stop' : 'Clock';
    if (window.lucide) lucide.createIcons();
  }

  function resetSequentialMemory() {
    stopAutoClock();
    state.icMemory = {};
    lastIcOutDrivers = {};
    updateAll();
    showToast('Sequential flip-flop & counter memory reset', 'info');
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
    lastVerifyResult = null;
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
    lastVerifyResult = null;
    playHardwareSound('cut');
    updateAll();
    showToast(`Removed ${oldId} from ${socketId}`, 'info');
  }

  function duplicateIC(socketId) {
    const icId = state.sockets[socketId];
    if (!icId) return;
    insertIC(icId, 'auto');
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

  function autoWireAllPower() {
    let added = 0;
    SOCKET_DEFS.forEach((s, idx) => {
      const icId = state.sockets[s.id];
      if (!icId || !IC_LIBRARY[icId]) return;
      const ic = IC_LIBRARY[icId];
      const vccTarget = `${s.id}_P${ic.vccPin}`;
      const gndTarget = `${s.id}_P${ic.gndPin}`;
      const hasV = state.wires.some(w => w.from === vccTarget || w.to === vccTarget);
      const hasG = state.wires.some(w => w.from === gndTarget || w.to === gndTarget);
      if (!hasV || !hasG) {
        if (added === 0) pushHistory();
        if (!hasV) { state.wires.push({ id: 'W_' + (nextWireUid++), from: 'VCC_' + (idx % 5), to: vccTarget, color: '#ef4444' }); added++; }
        if (!hasG) { state.wires.push({ id: 'W_' + (nextWireUid++), from: 'GND_' + (idx % 5), to: gndTarget, color: '#334155' }); added++; }
      }
    });
    if (added > 0) {
      playHardwareSound('plug');
      updateAll();
      showToast(`Auto-wired ${added} missing power connections`, 'success');
    } else {
      showToast('All installed ICs already have VCC & GND wires', 'info');
    }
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
    lastVerifyResult = null;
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
    lastVerifyResult = null;
    updateAll();
  }

  function updateUndoButtons() {
    const undoBtn = document.getElementById('btn-undo');
    const redoBtn = document.getElementById('btn-redo');
    if (undoBtn) undoBtn.disabled = state.history.length === 0;
    if (redoBtn) redoBtn.disabled = state.future.length === 0;
  }

  // =========================================================================
  // 4. BADGES, TOOLTIP, 7-SEGMENT WIDGET & SIDEBARS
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
    if (simResult.jackUnknown && simResult.jackUnknown[jackId]) return { text: 'UNKNOWN (X)', cls: 'text-purple-200 bg-purple-700/70 font-bold' };
    const v = simResult.jackValues[jackId];
    if (v === 1) return { text: 'HIGH (1)', cls: 'text-emerald-300 bg-emerald-500/20 border border-emerald-500/40' };
    if (v === 0) return { text: 'LOW (0)', cls: 'text-slate-300 bg-slate-700/70 border border-slate-600' };
    return { text: 'FLOAT (Z)', cls: 'text-amber-300 bg-amber-500/15 border border-amber-500/30' };
  }

  function buildSevenSegHtml(socketId) {
    // 7447 active-LOW segments: a=P13, b=P12, c=P11, d=P10, e=P9, f=P15, g=P14
    const on = (pin) => state.powerOn && simResult.jackValues[`${socketId}_P${pin}`] === 0;
    const cls = (pin) => (on(pin) ? 'seg7-on' : 'seg7-off');
    return `
      <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3">
        <div>
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Live 7-Segment Display</div>
          <p class="text-[10.5px] text-slate-400 mt-0.5">Driven directly by 7447 Active-LOW outputs a-g (0 = Segment ON).</p>
        </div>
        <div class="seg7-wrap shrink-0">
          <svg width="46" height="74" viewBox="0 0 60 100">
            <polygon class="${cls(13)}" points="12,8 48,8 43,14 17,14"/>
            <polygon class="${cls(12)}" points="50,11 50,47 44,43 44,16"/>
            <polygon class="${cls(11)}" points="50,53 50,89 44,84 44,57"/>
            <polygon class="${cls(10)}" points="12,92 48,92 43,86 17,86"/>
            <polygon class="${cls(9)}"  points="10,53 10,89 16,84 16,57"/>
            <polygon class="${cls(15)}" points="10,11 10,47 16,43 16,16"/>
            <polygon class="${cls(14)}" points="13,50 17,46 43,46 47,50 43,54 17,54"/>
          </svg>
        </div>
      </div>
    `;
  }

  function showPinTooltip(j, e) {
    const tip = document.getElementById('pin-tooltip');
    const st = formatLogicBadge(j.id);
    const probe = document.getElementById('probe-readout');
    if (probe) {
      probe.innerHTML = `<span class="text-slate-500">PROBE:</span> <span class="text-white font-semibold">${escapeHtml(j.label)}</span> <span class="px-1.5 py-0.5 rounded text-[10px] ${st.cls}">${st.text}</span> <span class="text-slate-400 hidden md:inline">- ${escapeHtml(j.desc)}</span>`;
    }

    if (e.pointerType === 'touch' || !tip) return;

    let icWarn = '';
    if (j.type === 'IC_PIN' && state.sockets[j.socketId] && state.powerOn) {
      const pwr = simResult.icPowered[j.socketId];
      if (pwr && pwr.reversed) {
        icWarn = '<div class="mt-1 text-[10px] text-red-400 font-semibold">Reversed VCC/GND polarity!</div>';
      } else if (pwr && !pwr.powered) {
        icWarn = '<div class="mt-1 text-[10px] text-amber-400 font-semibold">IC unpowered (Connect VCC & GND)</div>';
      }
    }

    tip.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-1">
        <span class="font-bold text-white">${escapeHtml(j.label)}</span>
        <span class="px-1.5 py-0.5 rounded text-[10px] font-mono border ${getRoleBadge(j.role)}">${j.role}</span>
      </div>
      <div class="text-[11px] text-slate-300 mb-1.5">${escapeHtml(j.desc)}</div>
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
            ${ic.sequential ? '<span class="px-1.5 py-[1px] rounded text-[9px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">SEQ</span>' : ''}
            <span class="text-[10px] font-mono text-slate-400">${ic.pinsCount}P</span>
          </div>
          <div class="text-[11px] text-slate-300 truncate mt-0.5">${escapeHtml(ic.title)}</div>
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

  // =========================================================================
  // 5. RIGHT SIDEBAR TABS: LAB GUIDE + AUTO-VERIFY, IC PINOUT, DIAGNOSTICS
  // =========================================================================
  function buildLabGuideHtml() {
    const exp = getActiveExperiment();
    const verifiedSet = getVerifiedSet();
    const isVerified = verifiedSet.has(exp.id);

    let verifyBlock = '';
    if (exp.verify) {
      let resultHtml = '';
      if (lastVerifyResult && lastVerifyResult.expId === exp.id) {
        const vr = lastVerifyResult.result;
        const bannerCls = vr.passed
          ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
          : 'bg-red-950/70 border-red-500/50 text-red-200';
        let rowsHtml = '';
        if (vr.type === 'truth_table') {
          rowsHtml = `
            <div class="overflow-x-auto mt-2">
              <table class="w-full text-center font-mono text-[10px] border-collapse">
                <thead>
                  <tr class="bg-slate-950 text-slate-400 border-b border-slate-800">
                    ${vr.inputLabels.map(l => `<th class="py-1 px-1">${escapeHtml(l)}</th>`).join('')}
                    <th class="py-1 px-1 text-blue-300">Exp</th>
                    <th class="py-1 px-1 text-emerald-300">Act</th>
                    <th class="py-1 px-1">OK</th>
                  </tr>
                </thead>
                <tbody>
                  ${vr.rows.map(r => `
                    <tr class="border-b border-slate-800/50 ${r.passed ? '' : 'bg-red-950/40'}">
                      ${r.inputs.map(b => `<td class="py-0.5 px-1 text-slate-300">${b}</td>`).join('')}
                      <td class="py-0.5 px-1 text-blue-300">${r.expected.join('')}</td>
                      <td class="py-0.5 px-1 ${r.passed ? 'text-emerald-300' : 'text-red-300'}">${r.actual.join('')}</td>
                      <td class="py-0.5 px-1 font-bold ${r.passed ? 'text-emerald-400' : 'text-red-400'}">${r.passed ? 'PASS' : 'FAIL'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `;
        } else if (vr.type === 'sequential') {
          rowsHtml = `
            <div class="space-y-1 mt-2">
              ${vr.rows.map(r => `
                <div class="flex items-center justify-between gap-2 px-2 py-1 rounded text-[10.5px] ${r.passed ? 'bg-slate-900/70 text-slate-200' : 'bg-red-950/60 text-red-200'}">
                  <span class="truncate">${escapeHtml(r.label)}</span>
                  <span class="font-mono font-bold shrink-0 ${r.passed ? 'text-emerald-400' : 'text-red-400'}">${r.passed ? 'PASS' : 'FAIL'}</span>
                </div>
              `).join('')}
            </div>
          `;
        }
        resultHtml = `
          <div class="mt-2.5 p-2.5 rounded-xl border ${bannerCls}">
            <div class="flex items-center justify-between text-xs font-bold">
              <span>${vr.passed ? 'VERIFICATION PASSED' : 'VERIFICATION FAILED'}</span>
              <span class="font-mono">${vr.passCount}/${vr.totalCount}</span>
            </div>
            ${rowsHtml}
          </div>
        `;
      }

      verifyBlock = `
        <div class="bg-[#151e2e] border border-slate-700/80 rounded-xl p-3 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Experiment Verification</span>
            ${isVerified ? '<span class="px-1.5 py-0.5 rounded text-[9.5px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">VERIFIED</span>' : ''}
          </div>
          <p class="text-[11px] text-slate-400">Automatically sweeps inputs / clock pulses through the live simulation engine and compares expected vs actual LEDs.</p>
          <div class="flex gap-2">
            <button data-run-verify class="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition">Run Auto-Verify</button>
            <button data-reset-exp class="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition">Reset Lab</button>
          </div>
          ${resultHtml}
        </div>
      `;
    }

    return `
      <div class="bg-[#151e2e] border border-slate-700/80 rounded-xl p-3 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">${exp.number}</span>
          <span class="text-[10px] font-mono text-slate-400">${exp.ics.length ? exp.ics.join(', ') : 'Custom'}</span>
        </div>
        <h3 class="text-sm font-bold text-white leading-snug">${escapeHtml(exp.name)}</h3>
        <p class="text-[11.5px] text-slate-300 leading-relaxed">${escapeHtml(exp.objective)}</p>
        <div class="space-y-1">
          ${exp.equations.map(eq => `<div class="bg-slate-950/80 rounded-lg px-2.5 py-1 font-mono text-[11px] text-cyan-300 border border-slate-800">${escapeHtml(eq)}</div>`).join('')}
        </div>
      </div>

      ${verifyBlock}

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-3 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Theory & Working Principle</div>
        <p class="text-[11.5px] text-slate-300 leading-relaxed">${escapeHtml(exp.theory)}</p>
      </div>

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-3 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Step-by-Step Procedure</div>
        <ol class="list-decimal list-inside space-y-1.5 text-[11.5px] text-slate-300 leading-relaxed">
          ${exp.procedure.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
        </ol>
      </div>

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-3 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-blue-300">Wiring Notes & Pin Tips</div>
        <ul class="list-disc list-inside space-y-1 text-[11px] text-slate-300">
          ${exp.wiringNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}
        </ul>
      </div>

      <div class="bg-amber-950/30 border border-amber-500/30 rounded-xl p-3 space-y-1.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Common Mistakes & Troubleshooting</div>
        <ul class="list-disc list-inside space-y-1 text-[11px] text-amber-100/90">
          ${exp.commonMistakes.map(m => `<li>${escapeHtml(m)}</li>`).join('')}
        </ul>
      </div>

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-3 space-y-1">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Real-World Applications</div>
        <p class="text-[11px] text-slate-300">${escapeHtml(exp.applications)}</p>
      </div>
    `;
  }

  function buildPinoutHtml() {
    const sId = state.selectedSocketId;
    const icId = sId ? state.sockets[sId] : null;

    if (!sId || !icId) {
      const active = SOCKET_DEFS.filter(s => state.sockets[s.id]);
      return `
        <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 space-y-2">
          <p class="font-semibold text-white">Select an IC on the Board</p>
          <p class="text-slate-400 leading-relaxed">Click any inserted IC chip to inspect its full pinout, live pin voltage states, Boolean equation, and truth table.</p>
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
                      ${!state.powerOn ? 'Board Power OFF' : (pwr.powered ? 'Powered (VCC & GND OK)' : 'Needs VCC / GND')}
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
    const pwr = simResult.icPowered[sId] || { powered: false, hasVcc: false, hasGnd: false, reversed: false };

    const pinRows = [];
    for (let p = 1; p <= ic.pinsCount; p++) {
      const info = ic.pins[p];
      const st = formatLogicBadge(`${sId}_P${p}`);
      pinRows.push(`
        <tr class="border-b border-slate-800/70 hover:bg-slate-800/40">
          <td class="py-1.5 px-1.5 font-mono text-[11px] text-slate-400">${p}</td>
          <td class="py-1.5 px-1.5 font-mono text-[11px] font-bold text-white">${escapeHtml(info.name)}</td>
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
            <div class="text-xs font-medium text-slate-200 mt-0.5">${escapeHtml(ic.title)}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button data-duplicate-ic="${sId}" title="Duplicate IC into next empty socket" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
            <button data-remove-ic="${sId}" title="Remove IC from ${sId}" class="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400 transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>

        <p class="text-[11px] text-slate-400 leading-relaxed">${escapeHtml(ic.summary)}</p>
        <div class="bg-slate-950/80 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-cyan-300 border border-slate-800 overflow-x-auto">${escapeHtml(ic.equation)}</div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div class="text-[11px] font-mono ${!state.powerOn ? 'text-slate-400' : (pwr.reversed ? 'text-red-400' : (pwr.powered ? 'text-emerald-400' : 'text-amber-400'))}">
            ${!state.powerOn ? 'Board OFF' : (pwr.reversed ? 'REVERSED POLARITY!' : (pwr.powered ? 'IC POWERED' : `${!pwr.hasVcc ? `Need VCC(P${ic.vccPin})` : ''} ${!pwr.hasGnd ? `Need GND(P${ic.gndPin})` : ''}`))}
          </div>
          ${!pwr.powered ? `
            <button data-autopower="${sId}" class="px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold transition">
              Auto-Wire VCC/GND
            </button>
          ` : ''}
        </div>
      </div>

      ${ic.id === '7447' ? buildSevenSegHtml(sId) : ''}

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
        <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Pinout & Live Status</span>
          <span class="text-[10px] text-slate-500 whitespace-nowrap">P${ic.vccPin}=VCC | P${ic.gndPin}=GND</span>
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

      <div class="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
        <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-300">
          IC Truth Table
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-center border-collapse font-mono text-[11px]">
            <thead>
              <tr class="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                ${ic.truthTable.headers.map(h => `<th class="py-1 px-1.5 whitespace-nowrap">${escapeHtml(h)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${ic.truthTable.rows.map(r => `
                <tr class="border-b border-slate-800/50 text-slate-200">
                  ${r.map(c => `<td class="py-1 px-1.5 whitespace-nowrap">${escapeHtml(c)}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function buildDiagnosticsHtml() {
    const diags = simResult.diagnostics || [];
    const icCount = Object.values(state.sockets).filter(Boolean).length;
    return `
      <div class="bg-[#151e2e] border border-slate-700/80 rounded-xl p-3 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-white">Circuit Health Diagnostics</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-mono ${diags.length === 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${diags.length === 0 ? 'ALL OK' : `${diags.length} Issue(s)`}</span>
        </div>
        <div class="grid grid-cols-2 gap-2 text-[11px] font-mono">
          <div class="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
            <div class="text-slate-500 text-[10px]">Installed ICs</div>
            <div class="text-white font-bold">${icCount} / 7</div>
          </div>
          <div class="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
            <div class="text-slate-500 text-[10px]">Jumper Wires</div>
            <div class="text-white font-bold">${state.wires.length}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <button data-autowire-all class="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition">Auto-Wire All Power</button>
          <button data-reset-seq class="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition">Reset FFs</button>
          <button data-reset-sw class="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition">Zero SW</button>
        </div>
      </div>

      ${diags.length === 0 ? `
        <div class="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-200">
          No short circuits, polarity errors, unpowered ICs, or feedback oscillations detected.
        </div>
      ` : `
        <div class="space-y-2">
          ${diags.map(d => `
            <div class="p-2.5 rounded-xl border text-xs ${d.level === 'error' ? 'bg-red-950/50 border-red-500/40 text-red-200' : 'bg-amber-950/40 border-amber-500/40 text-amber-200'}">
              <div class="font-mono text-[10px] font-bold uppercase mb-0.5">${d.code}</div>
              <div>${escapeHtml(d.message)}</div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  function renderInspector() {
    const diagCount = (simResult.diagnostics || []).length;
    const badge = document.getElementById('diag-badge');
    if (badge) {
      badge.textContent = String(diagCount);
      badge.classList.toggle('hidden', diagCount === 0);
    }

    document.querySelectorAll('.right-tab-btn').forEach(btn => {
      const active = btn.getAttribute('data-right-tab') === currentRightTab;
      btn.className = `right-tab-btn flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1 ${active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`;
    });

    const container = document.getElementById('inspector-content');
    if (container) {
      if (currentRightTab === 'guide') container.innerHTML = buildLabGuideHtml();
      else if (currentRightTab === 'pinout') container.innerHTML = buildPinoutHtml();
      else container.innerHTML = buildDiagnosticsHtml();
      bindInspectorHandlers(container);
    }
    if (currentMobileDrawer === 'inspector') renderMobileDrawerContent('inspector');
    if (window.lucide) lucide.createIcons();
  }

  function bindInspectorHandlers(root) {
    root.querySelectorAll('[data-remove-ic]').forEach(btn => {
      btn.addEventListener('click', () => removeIC(btn.getAttribute('data-remove-ic')));
    });
    root.querySelectorAll('[data-duplicate-ic]').forEach(btn => {
      btn.addEventListener('click', () => duplicateIC(btn.getAttribute('data-duplicate-ic')));
    });
    root.querySelectorAll('[data-autopower]').forEach(btn => {
      btn.addEventListener('click', () => autoWirePower(btn.getAttribute('data-autopower')));
    });
    root.querySelectorAll('[data-autowire-all]').forEach(btn => {
      btn.addEventListener('click', autoWireAllPower);
    });
    root.querySelectorAll('[data-reset-seq]').forEach(btn => {
      btn.addEventListener('click', resetSequentialMemory);
    });
    root.querySelectorAll('[data-reset-sw]').forEach(btn => {
      btn.addEventListener('click', () => { state.switches = [0,0,0,0,0,0,0,0]; updateAll(); showToast('All 8 Data Switches reset to 0', 'info'); });
    });
    root.querySelectorAll('[data-select-socket]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedSocketId = btn.getAttribute('data-select-socket');
        renderBoardICs();
        renderInspector();
      });
    });
    root.querySelectorAll('[data-run-verify]').forEach(btn => {
      btn.addEventListener('click', () => {
        const exp = getActiveExperiment();
        const res = LogicTools.verifyExperimentCircuit(state, exp);
        lastVerifyResult = { expId: exp.id, result: res };
        if (res.passed && res.supported) {
          markExperimentVerified(exp.id);
          showToast(`Verified ${exp.number}: ${res.passCount}/${res.totalCount} PASS!`, 'success');
        } else {
          showToast(`Verification failed (${res.passCount}/${res.totalCount}) - check wiring!`, 'error');
        }
        renderInspector();
      });
    });
    root.querySelectorAll('[data-reset-exp]').forEach(btn => {
      btn.addEventListener('click', () => loadPreset(state.activeExperimentId));
    });
  }

  // =========================================================================
  // 6. EXPERIMENT BROWSER MODAL
  // =========================================================================
  function updateProgressBadge() {
    const verified = getVerifiedSet();
    const totalVerifiable = EXPERIMENTS.filter(e => e.verify).length;
    const count = EXPERIMENTS.filter(e => e.verify && verified.has(e.id)).length;
    const badge = document.getElementById('exp-progress-badge');
    if (badge) badge.textContent = `${count}/${totalVerifiable} Verified`;
  }

  function renderExperimentsModal() {
    updateProgressBadge();
    const catBar = document.getElementById('exp-category-bar');
    if (catBar) {
      catBar.innerHTML = EXPERIMENT_CATEGORIES.map(c => `
        <button data-exp-cat="${c.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${currentExpCat === c.id ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">${c.label}</button>
      `).join('');
      catBar.querySelectorAll('[data-exp-cat]').forEach(b => {
        b.addEventListener('click', () => {
          currentExpCat = b.getAttribute('data-exp-cat');
          renderExperimentsModal();
        });
      });
    }

    const verified = getVerifiedSet();
    const q = currentExpSearch.trim().toLowerCase();
    const filtered = EXPERIMENTS.filter(e => {
      if (currentExpCat !== 'all' && e.category !== currentExpCat) return false;
      if (q) {
        const hay = `${e.number} ${e.name} ${e.desc} ${e.ics.join(' ')} ${e.theory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const grid = document.getElementById('exp-grid-list');
    if (!grid) return;
    if (!filtered.length) {
      grid.innerHTML = '<div class="col-span-full text-center py-10 text-xs text-slate-500">No matching experiments found.</div>';
      return;
    }

    grid.innerHTML = filtered.map(e => {
      const isAct = e.id === state.activeExperimentId;
      const isVer = verified.has(e.id);
      return `
        <button data-load-exp="${e.id}" class="text-left p-3 rounded-xl border transition flex flex-col justify-between gap-1.5 ${isAct ? 'bg-blue-950/50 border-blue-500' : 'bg-slate-900/80 hover:bg-slate-800/90 border-slate-800 hover:border-slate-600'}">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1">
              <div class="flex items-center gap-1.5">
                <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-blue-300">${e.number}</span>
                ${isVer ? '<span class="px-1.5 py-0.5 rounded text-[9.5px] font-mono bg-emerald-500/20 text-emerald-300">VERIFIED</span>' : ''}
              </div>
              <span class="text-[10px] font-mono text-slate-400 truncate">${e.ics.length ? e.ics.join(', ') : 'Free'}</span>
            </div>
            <div class="text-xs font-bold text-white leading-snug">${escapeHtml(e.name)}</div>
            <div class="text-[11px] text-slate-400 leading-snug mt-0.5">${escapeHtml(e.desc)}</div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-load-exp]').forEach(btn => {
      btn.addEventListener('click', () => {
        loadPreset(btn.getAttribute('data-load-exp'));
        document.getElementById('modal-experiments').classList.add('hidden');
      });
    });
  }

  // =========================================================================
  // 7. DIGITAL LOGIC TOOLS MODAL (BOOLEAN, K-MAP, DATASHEET EXPLORER)
  // =========================================================================
  function renderLogicTools() {
    document.querySelectorAll('.tool-tab-btn').forEach(b => {
      const active = b.getAttribute('data-tool-tab') === currentToolTab;
      b.className = `tool-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition ${active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`;
    });

    const body = document.getElementById('tools-body');
    if (!body) return;

    if (currentToolTab === 'boolean') {
      body.innerHTML = `
        <div class="space-y-3">
          <div class="flex flex-col sm:flex-row gap-2">
            <input id="bool-expr-input" type="text" value="A'B + AB' + BC" placeholder="e.g., A*B + !C, (A ^ B) & C, A'B + AB'" class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-blue-500" />
            <button id="btn-eval-bool" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shrink-0">Evaluate & Simplify</button>
          </div>
          <div class="flex flex-wrap gap-1.5 text-[10.5px]">
            <span class="text-slate-400">Examples:</span>
            <button data-bool-ex="A ^ B ^ C" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono">Full Adder Sum</button>
            <button data-bool-ex="A*B + B*C + A*C" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono">Majority / Carry</button>
            <button data-bool-ex="(A + B) * (!A + C)" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono">(A+B)(A'+C)</button>
          </div>
          <div id="bool-result-area"></div>
        </div>
      `;
      const runBool = () => {
        const expr = body.querySelector('#bool-expr-input').value;
        const out = body.querySelector('#bool-result-area');
        try {
          const res = LogicTools.analyzeBooleanExpression(expr);
          out.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-emerald-400 font-bold">Simplified SOP</div>
                <div class="font-mono text-xs text-white mt-1 break-all">${escapeHtml(res.simplified)}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-blue-400 font-bold">Minterms / Maxterms</div>
                <div class="font-mono text-[11px] text-slate-200 mt-1">Sum m(${res.minterms.join(', ') || 'none'})</div>
                <div class="font-mono text-[11px] text-slate-400">Prod M(${res.maxterms.join(', ') || 'none'})</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-slate-400 font-bold">Canonical SOP</div>
                <div class="font-mono text-[11px] text-cyan-300 mt-1 break-all">${escapeHtml(res.canonicalSOP)}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-slate-400 font-bold">Canonical POS</div>
                <div class="font-mono text-[11px] text-purple-300 mt-1 break-all">${escapeHtml(res.canonicalPOS)}</div>
              </div>
            </div>
            <div class="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
              <table class="w-full text-center font-mono text-[11px] border-collapse">
                <thead>
                  <tr class="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th class="py-1.5 px-2">m</th>
                    ${res.vars.map(v => `<th class="py-1.5 px-2">${v}</th>`).join('')}
                    <th class="py-1.5 px-2 text-emerald-400">F</th>
                  </tr>
                </thead>
                <tbody>
                  ${res.rows.map(r => `
                    <tr class="border-b border-slate-800/50 ${r.out ? 'bg-emerald-950/20' : ''}">
                      <td class="py-1 px-2 text-slate-500">${r.index}</td>
                      ${r.bits.map(b => `<td class="py-1 px-2 text-slate-200">${b}</td>`).join('')}
                      <td class="py-1 px-2 font-bold ${r.out ? 'text-emerald-400' : 'text-slate-500'}">${r.out}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `;
        } catch (err) {
          out.innerHTML = `<div class="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-200">${escapeHtml(err.message)}</div>`;
        }
      };
      body.querySelector('#btn-eval-bool').addEventListener('click', runBool);
      body.querySelector('#bool-expr-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') runBool(); });
      body.querySelectorAll('[data-bool-ex]').forEach(b => {
        b.addEventListener('click', () => {
          body.querySelector('#bool-expr-input').value = b.getAttribute('data-bool-ex');
          runBool();
        });
      });
      runBool();
    } else if (currentToolTab === 'kmap') {
      const vars = ['A', 'B', 'C', 'D'].slice(0, kmapVars);
      const solved = LogicTools.solveKMap(kmapVars, kmapCells, vars);

      // Gray code row/col layout
      let rowLabel = '', colLabel = '', rowCodes = [], colCodes = [];
      if (kmapVars === 2) {
        rowLabel = 'A'; colLabel = 'B';
        rowCodes = [0, 1]; colCodes = [0, 1];
      } else if (kmapVars === 3) {
        rowLabel = 'A'; colLabel = 'BC';
        rowCodes = [0, 1]; colCodes = [0, 1, 3, 2];
      } else {
        rowLabel = 'AB'; colLabel = 'CD';
        rowCodes = [0, 1, 3, 2]; colCodes = [0, 1, 3, 2];
      }
      const colShift = kmapVars === 2 ? 1 : 2;
      const fmtCode = (v, bits) => v.toString(2).padStart(bits, '0');
      const rBits = kmapVars === 4 ? 2 : 1;
      const cBits = colShift;

      body.innerHTML = `
        <div class="space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <span class="text-xs text-slate-400">Variables:</span>
              ${[2, 3, 4].map(n => `
                <button data-kvars="${n}" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${kmapVars === n ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">${n}-Var</button>
              `).join('')}
            </div>
            <div class="flex items-center gap-1.5">
              <button id="kmap-clear" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">Clear (0)</button>
              <button id="kmap-ones" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">All 1s</button>
            </div>
          </div>

          <p class="text-[11px] text-slate-400">Click any K-Map cell to cycle <span class="font-mono text-slate-200">0 -> 1 -> X (Don't Care)</span>.</p>

          <div class="overflow-x-auto flex justify-center">
            <table class="border-collapse font-mono text-xs">
              <thead>
                <tr>
                  <th class="p-2 text-slate-400 border border-slate-800 bg-slate-950">${rowLabel} \\ ${colLabel}</th>
                  ${colCodes.map(c => `<th class="p-2 text-blue-300 border border-slate-800 bg-slate-950 min-w-[56px]">${fmtCode(c, cBits)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${rowCodes.map(r => `
                  <tr>
                    <th class="p-2 text-blue-300 border border-slate-800 bg-slate-950">${fmtCode(r, rBits)}</th>
                    ${colCodes.map(c => {
                      const idx = (r << colShift) | c;
                      const val = kmapCells[idx] ?? 0;
                      const cls = val === 1
                        ? 'bg-emerald-600/30 text-emerald-200 border-emerald-500/50'
                        : (val === 'X' ? 'bg-amber-600/25 text-amber-200 border-amber-500/50' : 'bg-slate-900 text-slate-500 border-slate-800');
                      return `
                        <td data-kcell="${idx}" class="kmap-cell border ${cls} p-2.5 text-center">
                          <div class="text-sm font-bold">${val}</div>
                          <div class="text-[9px] text-slate-500">m${idx}</div>
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div class="text-[10.5px] font-bold uppercase tracking-wider text-emerald-400">Minimized SOP Expression</div>
            <div class="font-mono text-sm font-bold text-white break-all">F(${vars.join(',')}) = ${escapeHtml(solved.expression)}</div>
            <div class="font-mono text-[11px] text-slate-400">Minterms: Sum m(${solved.minterms.join(', ') || 'none'})</div>
          </div>
        </div>
      `;

      body.querySelectorAll('[data-kvars]').forEach(b => {
        b.addEventListener('click', () => {
          kmapVars = parseInt(b.getAttribute('data-kvars'), 10);
          kmapCells = new Array(1 << kmapVars).fill(0);
          renderLogicTools();
        });
      });
      body.querySelector('#kmap-clear').addEventListener('click', () => {
        kmapCells = new Array(1 << kmapVars).fill(0);
        renderLogicTools();
      });
      body.querySelector('#kmap-ones').addEventListener('click', () => {
        kmapCells = new Array(1 << kmapVars).fill(1);
        renderLogicTools();
      });
      body.querySelectorAll('[data-kcell]').forEach(td => {
        td.addEventListener('click', () => {
          const idx = parseInt(td.getAttribute('data-kcell'), 10);
          const cur = kmapCells[idx] ?? 0;
          kmapCells[idx] = cur === 0 ? 1 : (cur === 1 ? 'X' : 0);
          renderLogicTools();
        });
      });
    } else if (currentToolTab === 'numbase') {
      body.innerHTML = `
        <div class="space-y-3">
          <div class="flex flex-col sm:flex-row gap-2">
            <select id="nb-radix" class="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-white">
              <option value="10" ${numBaseRadix === 10 ? 'selected' : ''}>Decimal (Base 10)</option>
              <option value="2" ${numBaseRadix === 2 ? 'selected' : ''}>Binary (Base 2)</option>
              <option value="8" ${numBaseRadix === 8 ? 'selected' : ''}>Octal (Base 8)</option>
              <option value="16" ${numBaseRadix === 16 ? 'selected' : ''}>Hexadecimal (Base 16)</option>
            </select>
            <input id="nb-input" type="text" value="${escapeHtml(numBaseValue)}" placeholder="Enter number..." class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-blue-500" />
            <button id="nb-convert" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shrink-0">Convert</button>
          </div>
          <div id="nb-output"></div>
        </div>
      `;
      const runConv = () => {
        numBaseValue = body.querySelector('#nb-input').value;
        numBaseRadix = parseInt(body.querySelector('#nb-radix').value, 10);
        const out = body.querySelector('#nb-output');
        try {
          const r = LogicTools.convertNumberSystem(numBaseValue, numBaseRadix);
          out.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-slate-400 font-bold">Decimal (Unsigned / 8-bit Signed)</div>
                <div class="font-mono text-sm text-white mt-0.5">${r.dec} <span class="text-xs text-slate-400">(signed8: ${r.signed8})</span></div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-emerald-400 font-bold">Binary (8-Bit)</div>
                <div class="font-mono text-sm text-emerald-300 mt-0.5">${r.bin8}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-blue-400 font-bold">Hexadecimal / Octal</div>
                <div class="font-mono text-sm text-blue-200 mt-0.5">0x${r.hex} &nbsp;|&nbsp; 0o${r.oct}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-purple-400 font-bold">Gray Code</div>
                <div class="font-mono text-sm text-purple-300 mt-0.5">${r.gray}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-amber-400 font-bold">8421 BCD</div>
                <div class="font-mono text-xs text-amber-300 mt-0.5">${r.bcd}</div>
              </div>
              <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div class="text-[10px] uppercase text-cyan-400 font-bold">8-Bit 1s / 2s Complement</div>
                <div class="font-mono text-[11px] text-cyan-200 mt-0.5">1s: ${r.onesComp8}<br/>2s: ${r.twosComp8}</div>
              </div>
            </div>
            <div class="mt-3 flex justify-end">
              <button id="nb-load-sw" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">Load 8-Bit Binary onto SW0-SW7</button>
            </div>
          `;
          out.querySelector('#nb-load-sw').addEventListener('click', () => {
            for (let i = 0; i < 8; i++) state.switches[i] = (r.dec >> i) & 1;
            updateAll();
            document.getElementById('modal-tools').classList.add('hidden');
            showToast(`Loaded ${r.dec} (${r.bin8}) onto Data Switches SW0-SW7`, 'success');
          });
        } catch (err) {
          out.innerHTML = `<div class="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-200">${escapeHtml(err.message)}</div>`;
        }
      };
      body.querySelector('#nb-convert').addEventListener('click', runConv);
      body.querySelector('#nb-radix').addEventListener('change', runConv);
      body.querySelector('#nb-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') runConv(); });
      runConv();
    } else if (currentToolTab === 'datasheet') {
      const ic = IC_LIBRARY[datasheetSelectedIc] || IC_LIBRARY['7400'];
      body.innerHTML = `
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <select id="ds-ic-select" class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-blue-500">
              ${IC_ORDER.map(id => `<option value="${id}" ${id === ic.id ? 'selected' : ''}>${id} (${IC_LIBRARY[id].fullName}) - ${IC_LIBRARY[id].title}</option>`).join('')}
            </select>
            <button id="ds-insert-ic" class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shrink-0">+ Insert into Board</button>
          </div>
          <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-sm font-bold text-white">${ic.fullName}</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/20 text-blue-300">${ic.pinsCount}-Pin DIP</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-red-500/20 text-red-300">VCC: Pin ${ic.vccPin}</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-700 text-slate-200">GND: Pin ${ic.gndPin}</span>
            </div>
            <p class="text-xs text-slate-300">${escapeHtml(ic.summary)}</p>
            <div class="font-mono text-xs text-cyan-300 pt-1">${escapeHtml(ic.equation)}</div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            ${Object.values(ic.pins).map(p => `
              <div class="flex items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-mono text-slate-400 w-5">P${p.num}</span>
                  <span class="font-mono font-bold text-white">${escapeHtml(p.name)}</span>
                  <span class="text-slate-400 truncate">${escapeHtml(p.desc)}</span>
                </div>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-mono border shrink-0 ${getRoleBadge(p.role)}">${p.role}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      body.querySelector('#ds-ic-select').addEventListener('change', (e) => {
        datasheetSelectedIc = e.target.value;
        renderLogicTools();
      });
      body.querySelector('#ds-insert-ic').addEventListener('click', () => {
        insertIC(ic.id, 'auto');
        document.getElementById('modal-tools').classList.add('hidden');
      });
    }
  }

  // =========================================================================
  // 8. SAVED PROJECTS MANAGER
  // =========================================================================
  function renderSavedProjectsList() {
    const box = document.getElementById('saved-projects-list');
    if (!box) return;
    const projects = loadStorageJson(STORAGE_PROJECTS_KEY, []);
    if (!projects.length) {
      box.innerHTML = '<div class="text-[11px] text-slate-500 py-1">No locally saved circuits yet. Enter a name above to save your current board.</div>';
      return;
    }
    box.innerHTML = projects.map((p, idx) => `
      <div class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
        <div class="min-w-0">
          <div class="text-xs font-semibold text-white truncate">${escapeHtml(p.name)}</div>
          <div class="text-[10px] font-mono text-slate-500">${p.date || ''}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button data-load-proj="${idx}" class="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[10.5px] font-semibold">Load</button>
          <button data-del-proj="${idx}" class="px-2 py-1 rounded bg-red-600/20 hover:bg-red-600/40 text-red-300 text-[10.5px] font-semibold">Del</button>
        </div>
      </div>
    `).join('');

    box.querySelectorAll('[data-load-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = loadStorageJson(STORAGE_PROJECTS_KEY, []);
        const item = list[parseInt(btn.getAttribute('data-load-proj'), 10)];
        if (item && item.data) {
          applyCircuitData(item.data);
          document.getElementById('modal-saveload').classList.add('hidden');
          showToast(`Loaded "${item.name}"`, 'success');
        }
      });
    });
    box.querySelectorAll('[data-del-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = loadStorageJson(STORAGE_PROJECTS_KEY, []);
        list.splice(parseInt(btn.getAttribute('data-del-proj'), 10), 1);
        saveStorageJson(STORAGE_PROJECTS_KEY, list);
        renderSavedProjectsList();
      });
    });
  }

  function exportCurrentCircuitObj() {
    return {
      powerOn: state.powerOn,
      switches: [...state.switches],
      fixedVolt: [...state.fixedVolt],
      sockets: { ...state.sockets },
      wires: state.wires.map(({ from, to, color }) => ({ from, to, color }))
    };
  }

  function applyCircuitData(parsed) {
    if (!parsed.sockets || !Array.isArray(parsed.wires)) throw new Error('Invalid format');
    stopAutoClock();
    pushHistory();
    state.powerOn = parsed.powerOn !== undefined ? !!parsed.powerOn : true;
    const sw = Array.isArray(parsed.switches) ? parsed.switches.slice(0, 8).map(v => (v ? 1 : 0)) : [];
    while (sw.length < 8) sw.push(0);
    state.switches = sw;
    state.fixedVolt = (Array.isArray(parsed.fixedVolt) && parsed.fixedVolt.length >= 2)
      ? [parsed.fixedVolt[0] ? 1 : 0, parsed.fixedVolt[1] ? 1 : 0]
      : [1, 1];
    state.pulsePos = 0;
    state.pulseNeg = 1;
    state.sockets = { S1: null, S2: null, S3: null, S4: null, S5: null, S6: null, S7: null, ...parsed.sockets };
    state.icMemory = {};
    lastIcOutDrivers = {};
    state.wires = parsed.wires
      .filter(w => w && typeof w.from === 'string' && typeof w.to === 'string')
      .map(w => ({ id: 'W_' + (nextWireUid++), from: w.from, to: w.to, color: w.color || '#facc15' }));
    state.selectedWireId = null;
    lastVerifyResult = null;
    updateAll();
  }

  // =========================================================================
  // 9. STATUS STRIP, WIRE BAR, TOAST & MOBILE DRAWER
  // =========================================================================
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

    const exp = getActiveExperiment();
    const numEl = document.getElementById('active-exp-num');
    const nameEl = document.getElementById('active-exp-name');
    if (numEl) numEl.textContent = exp.number;
    if (nameEl) nameEl.textContent = exp.name;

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
    document.getElementById('selected-wire-label').textContent = `${w.from} <-> ${w.to}`;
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
      title.textContent = `74xx IC Library (${IC_ORDER.length} ICs)`;
      const cats = [
        { id: 'all', label: 'All' }, { id: 'core', label: 'Core 8' },
        { id: 'gates', label: 'Gates' }, { id: 'msi', label: 'MUX/Dec' },
        { id: 'arith', label: 'Arith' }, { id: 'seq', label: 'FF/Seq' }
      ];
      body.innerHTML = `
        <div class="space-y-2.5">
          <div class="flex items-center gap-2">
            <input id="mob-ic-search" type="text" value="${escapeHtml(currentIcSearch)}" placeholder="Search 7475, 7474, MUX..." class="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500" />
            <select id="mob-socket-sel" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-white shrink-0">
              <option value="auto">Auto</option>
              ${SOCKET_DEFS.map(s => `<option value="${s.id}" ${document.getElementById('target-socket-select').value === s.id ? 'selected' : ''}>${s.id}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-wrap gap-1">
            ${cats.map(c => `<button data-mob-cat="${c.id}" class="px-2 py-0.5 rounded text-[10px] font-semibold ${currentIcFilter === c.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">${c.label}</button>`).join('')}
          </div>
          <div class="space-y-1.5" id="mob-ic-list">${buildIcLibraryHtml()}</div>
        </div>
      `;
      const bindMobInsert = () => {
        body.querySelectorAll('[data-insert-ic]').forEach(btn => {
          btn.addEventListener('click', () => insertIC(btn.getAttribute('data-insert-ic'), document.getElementById('target-socket-select').value));
        });
      };
      body.querySelector('#mob-ic-search').addEventListener('input', (e) => {
        currentIcSearch = e.target.value;
        const ds = document.getElementById('ic-search');
        if (ds) ds.value = currentIcSearch;
        body.querySelector('#mob-ic-list').innerHTML = buildIcLibraryHtml();
        bindMobInsert();
      });
      body.querySelector('#mob-socket-sel').addEventListener('change', (e) => {
        document.getElementById('target-socket-select').value = e.target.value;
      });
      body.querySelectorAll('[data-mob-cat]').forEach(btn => {
        btn.addEventListener('click', () => setIcCategoryFilter(btn.getAttribute('data-mob-cat')));
      });
      bindMobInsert();
    } else if (tab === 'inspector') {
      title.textContent = 'Lab Guide, IC Pinout & Checks';
      body.innerHTML = `
        <div class="flex gap-1 mb-3">
          <button data-mob-rtab="guide" class="flex-1 py-1.5 rounded-lg text-xs font-semibold ${currentRightTab === 'guide' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">Lab Guide</button>
          <button data-mob-rtab="pinout" class="flex-1 py-1.5 rounded-lg text-xs font-semibold ${currentRightTab === 'pinout' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">IC Pinout</button>
          <button data-mob-rtab="diag" class="flex-1 py-1.5 rounded-lg text-xs font-semibold ${currentRightTab === 'diag' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">Checks</button>
        </div>
        <div id="mob-inspector-inner" class="space-y-3">
          ${currentRightTab === 'guide' ? buildLabGuideHtml() : (currentRightTab === 'pinout' ? buildPinoutHtml() : buildDiagnosticsHtml())}
        </div>
      `;
      body.querySelectorAll('[data-mob-rtab]').forEach(b => {
        b.addEventListener('click', () => {
          currentRightTab = b.getAttribute('data-mob-rtab');
          renderInspector();
        });
      });
      bindInspectorHandlers(body);
    } else if (tab === 'colors') {
      title.textContent = 'Wire Color, Auto-Clock & Actions';
      body.innerHTML = `
        <div class="space-y-4">
          <div>
            <div class="text-xs font-semibold text-slate-300 mb-2">Auto-Clock Pulse Generator</div>
            <div class="flex items-center gap-2">
              <button id="mob-clock-btn" class="flex-1 py-2 px-3 rounded-lg text-xs font-semibold ${state.clockRunning ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}">${state.clockRunning ? 'Stop Clock' : 'Start Clock'}</button>
              <button id="mob-reset-ff" class="py-2 px-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold">Reset FFs</button>
            </div>
          </div>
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
          <div class="pt-2 border-t border-slate-800 flex gap-2">
            <button id="mob-clear-wires" class="flex-1 py-2 px-3 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-semibold">Clear All Wires</button>
          </div>
        </div>
      `;
      body.querySelector('#mob-clock-btn').addEventListener('click', () => { toggleAutoClock(); renderMobileDrawerContent('colors'); });
      body.querySelector('#mob-reset-ff').addEventListener('click', () => { resetSequentialMemory(); closeMobileDrawer(); });
      body.querySelectorAll('[data-mob-color]').forEach(b => {
        b.addEventListener('click', () => { state.wireColor = b.getAttribute('data-mob-color'); renderColorBar(); closeMobileDrawer(); });
      });
      body.querySelector('#mob-clear-wires').addEventListener('click', () => { clearAllWires(); closeMobileDrawer(); });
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
  // 10. BOARD RENDER DISPATCH & MASTER UPDATE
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
        currentRightTab = 'pinout';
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
        if (state.mode === 'cut') deleteWire(wireId);
        else {
          state.selectedWireId = (state.selectedWireId === wireId) ? null : wireId;
          renderBoardWires();
          updateWireActionBar();
        }
      },
      onWireContextDelete(wireId) { deleteWire(wireId); }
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
    if (wrap) wrap.style.transform = state.view3d ? 'rotateX(13deg)' : 'rotateX(0deg)';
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
    recordWaveformSample();
  }

  function recordWaveformSample() {
    waveformHistory.push({
      clkPos: state.pulsePos,
      clkNeg: state.pulseNeg,
      sw: [...state.switches],
      led: [...simResult.ledStates]
    });
    if (waveformHistory.length > 28) waveformHistory.shift();
    const wfModal = document.getElementById('modal-waveform');
    if (wfModal && !wfModal.classList.contains('hidden')) renderWaveformModal();
  }

  function renderWaveformModal() {
    const box = document.getElementById('waveform-svg-container');
    if (!box) return;
    const channels = [
      { label: '+CLK', color: '#c084fc', get: s => s.clkPos },
      { label: '-CLK', color: '#a78bfa', get: s => s.clkNeg },
      { label: 'SW0',  color: '#facc15', get: s => s.sw[0] },
      { label: 'SW1',  color: '#38bdf8', get: s => s.sw[1] },
      { label: 'LED0', color: '#22c55e', get: s => s.led[0] },
      { label: 'LED1', color: '#4ade80', get: s => s.led[1] },
      { label: 'LED2', color: '#fb923c', get: s => s.led[2] },
      { label: 'LED3', color: '#f87171', get: s => s.led[3] }
    ];
    box.innerHTML = LogicTools.renderWaveformSvg(waveformHistory, channels);
  }

  function loadPreset(expId) {
    const exp = EXPERIMENTS.find(p => p.id === expId);
    if (!exp) return;
    stopAutoClock();
    pushHistory();
    const cfg = exp.build();
    state.activeExperimentId = exp.id;
    state.powerOn = cfg.powerOn;
    state.switches = [...cfg.switches];
    state.fixedVolt = cfg.fixedVolt ? [...cfg.fixedVolt] : [1, 1];
    state.pulsePos = 0;
    state.pulseNeg = 1;
    state.sockets = { ...cfg.sockets };
    state.icMemory = {};
    lastIcOutDrivers = {};
    state.wires = cfg.wires.map(w => ({ id: 'W_' + (nextWireUid++), ...w }));
    state.selectedWireId = null;
    lastVerifyResult = null;
    waveformHistory = [];
    const firstSocket = SOCKET_DEFS.find(s => state.sockets[s.id]);
    state.selectedSocketId = firstSocket ? firstSocket.id : null;
    currentRightTab = 'guide';
    cancelActiveWire();
    updateAll();
    showToast(`Loaded ${exp.number}: ${exp.name}`, 'success');
  }

  function clearAllWires() {
    if (!state.wires.length) return;
    pushHistory();
    state.wires = [];
    state.selectedWireId = null;
    lastVerifyResult = null;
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
    } else {
      svg.classList.add('wire-cut-mode');
      bCut.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-red-600 text-white transition';
      bWire.className = 'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white transition';
    }
  }

  function renderColorBar() {
    const bar = document.getElementById('wire-color-bar');
    if (!bar) return;
    bar.innerHTML = WIRE_COLORS.map(c => `
      <button data-color="${c.hex}" title="${c.name} Wire" class="rounded-full transition ${state.wireColor === c.hex ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'}" style="background:${c.hex}; width:16px; height:16px;"></button>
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
  // 11. INITIALIZATION & PWA SERVICE WORKER
  // =========================================================================
  function initApp() {
    BoardRenderer.renderStaticChassis();
    renderColorBar();
    renderIcLibrary();
    applyBoardTransform();

    // Right sidebar tabs
    document.querySelectorAll('.right-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentRightTab = btn.getAttribute('data-right-tab');
        renderInspector();
      });
    });

    // Active experiment pill opens Guide on desktop or drawer on mobile
    document.getElementById('active-exp-pill').addEventListener('click', () => {
      currentRightTab = 'guide';
      renderInspector();
      if (window.innerWidth < 1280) openMobileDrawer('inspector');
    });

    // Experiments Modal
    const modalExp = document.getElementById('modal-experiments');
    document.getElementById('btn-open-experiments').addEventListener('click', () => {
      renderExperimentsModal();
      modalExp.classList.remove('hidden');
    });
    document.getElementById('close-experiments').addEventListener('click', () => modalExp.classList.add('hidden'));
    document.getElementById('exp-search-input').addEventListener('input', (e) => {
      currentExpSearch = e.target.value;
      renderExperimentsModal();
    });

    // Logic Tools Modal
    const modalTools = document.getElementById('modal-tools');
    document.getElementById('btn-open-tools').addEventListener('click', () => {
      renderLogicTools();
      modalTools.classList.remove('hidden');
    });
    document.getElementById('close-tools').addEventListener('click', () => modalTools.classList.add('hidden'));
    document.querySelectorAll('.tool-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentToolTab = btn.getAttribute('data-tool-tab');
        renderLogicTools();
      });
    });

    // Waveform Modal
    const modalWf = document.getElementById('modal-waveform');
    document.getElementById('btn-open-waveform').addEventListener('click', () => {
      renderWaveformModal();
      modalWf.classList.remove('hidden');
    });
    document.getElementById('close-waveform').addEventListener('click', () => modalWf.classList.add('hidden'));
    document.getElementById('wf-step-pos').addEventListener('click', () => triggerPulse('pos'));
    document.getElementById('wf-step-neg').addEventListener('click', () => triggerPulse('neg'));
    document.getElementById('wf-clear').addEventListener('click', () => { waveformHistory = []; renderWaveformModal(); });

    // Mode, Undo/Redo, Clear, View, Glow, Sound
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
        ? 'flex items-center gap-1 px-1.5 py-1 rounded-md text-xs font-medium text-emerald-300 bg-emerald-500/15 whitespace-nowrap transition'
        : 'flex items-center gap-1 px-1.5 py-1 rounded-md text-xs font-medium text-slate-400 hover:text-white whitespace-nowrap transition';
      renderBoardWires();
    });

    document.getElementById('btn-sound').addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      const b = document.getElementById('btn-sound');
      b.innerHTML = `<i data-lucide="${state.soundOn ? 'volume-2' : 'volume-x'}" class="w-3.5 h-3.5"></i>`;
      b.className = state.soundOn ? 'p-1.5 rounded-md text-slate-300 hover:text-white transition' : 'p-1.5 rounded-md text-slate-500 hover:text-white transition';
      if (window.lucide) lucide.createIcons();
    });

    // Clock Generator
    document.getElementById('btn-clock-toggle').addEventListener('click', toggleAutoClock);
    document.getElementById('clock-freq-select').addEventListener('change', (e) => {
      state.clockHz = parseFloat(e.target.value) || 1;
      if (state.clockRunning) {
        stopAutoClock();
        toggleAutoClock();
      }
    });
    document.getElementById('btn-reset-seq').addEventListener('click', resetSequentialMemory);

    // Selected Wire Bar
    document.getElementById('btn-delete-selected-wire').addEventListener('click', () => {
      if (state.selectedWireId) deleteWire(state.selectedWireId);
    });
    document.getElementById('btn-deselect-wire').addEventListener('click', () => {
      state.selectedWireId = null;
      renderBoardWires();
      updateWireActionBar();
    });

    // Zoom
    document.getElementById('btn-zoom-in').addEventListener('click', () => setZoom(state.zoom + 0.15));
    document.getElementById('btn-zoom-out').addEventListener('click', () => setZoom(state.zoom - 0.15));
    document.getElementById('btn-zoom-fit').addEventListener('click', () => setZoom(1));

    // IC Search & Filter
    document.getElementById('ic-search').addEventListener('input', (e) => {
      currentIcSearch = e.target.value;
      renderIcLibrary();
    });
    document.querySelectorAll('.ic-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => setIcCategoryFilter(btn.getAttribute('data-cat')));
    });

    // Pointer Wiring
    const svg = document.getElementById('trainer-svg');
    window.addEventListener('pointermove', (e) => {
      if (!activeWireStart) return;
      if (isDraggingWire && Math.hypot(e.clientX - dragStartClient.x, e.clientY - dragStartClient.y) > 8) dragMoved = true;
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

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') {
        cancelActiveWire();
        state.selectedWireId = null;
        renderBoardWires();
        updateWireActionBar();
        ['modal-experiments', 'modal-tools', 'modal-waveform', 'modal-saveload', 'modal-help'].forEach(id => {
          document.getElementById(id)?.classList.add('hidden');
        });
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedWireId) {
        e.preventDefault();
        deleteWire(state.selectedWireId);
      } else if (e.key.toLowerCase() === 'w') setMode('wire');
      else if (e.key.toLowerCase() === 'x') setMode('cut');
      else if (e.key === '3') { state.view3d = !state.view3d; applyBoardTransform(); }
      else if (e.key.toLowerCase() === 'l') { renderExperimentsModal(); modalExp.classList.remove('hidden'); }
      else if (e.key.toLowerCase() === 't') { renderLogicTools(); modalTools.classList.remove('hidden'); }
      else if (e.key.toLowerCase() === 'o') { renderWaveformModal(); modalWf.classList.remove('hidden'); }
      else if (e.key === ' ') { e.preventDefault(); toggleAutoClock(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    });

    // Mobile Bottom Nav
    document.getElementById('mob-tab-board').addEventListener('click', closeMobileDrawer);
    document.getElementById('mob-tab-labs').addEventListener('click', () => {
      closeMobileDrawer();
      renderExperimentsModal();
      modalExp.classList.remove('hidden');
    });
    document.getElementById('mob-tab-ics').addEventListener('click', () => openMobileDrawer('ics'));
    document.getElementById('mob-tab-inspector').addEventListener('click', () => openMobileDrawer('inspector'));
    document.getElementById('mob-tab-colors').addEventListener('click', () => openMobileDrawer('colors'));
    document.getElementById('mobile-drawer-close').addEventListener('click', closeMobileDrawer);
    document.getElementById('mobile-drawer-backdrop').addEventListener('click', closeMobileDrawer);

    // Save / Load / Projects / PNG Modal
    const modalSL = document.getElementById('modal-saveload');
    const jsonBox = document.getElementById('circuit-json-box');
    document.getElementById('btn-save-load').addEventListener('click', () => {
      jsonBox.value = JSON.stringify(exportCurrentCircuitObj(), null, 2);
      renderSavedProjectsList();
      modalSL.classList.remove('hidden');
    });
    document.getElementById('close-saveload').addEventListener('click', () => modalSL.classList.add('hidden'));
    document.getElementById('btn-save-local').addEventListener('click', () => {
      const inp = document.getElementById('save-project-name');
      const name = (inp.value || '').trim() || `Circuit ${new Date().toLocaleTimeString()}`;
      const list = loadStorageJson(STORAGE_PROJECTS_KEY, []);
      list.unshift({ name, date: new Date().toLocaleString(), data: exportCurrentCircuitObj() });
      saveStorageJson(STORAGE_PROJECTS_KEY, list.slice(0, 25));
      inp.value = '';
      renderSavedProjectsList();
      showToast(`Saved "${name}" locally`, 'success');
    });
    document.getElementById('btn-export-png').addEventListener('click', () => {
      LogicTools.exportBoardScreenshot(`${state.activeExperimentId || 'dld-lab'}-board.png`)
        .then(() => showToast('Exported 3D trainer board PNG!', 'success'))
        .catch(() => showToast('PNG export failed in this browser', 'error'));
    });
    document.getElementById('btn-copy-json').addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(jsonBox.value).then(() => showToast('Circuit JSON copied!', 'success')).catch(() => {
          jsonBox.select(); document.execCommand('copy'); showToast('Circuit JSON copied!', 'success');
        });
      } else {
        jsonBox.select(); document.execCommand('copy'); showToast('Circuit JSON copied!', 'success');
      }
    });
    document.getElementById('btn-download-json').addEventListener('click', () => {
      const blob = new Blob([jsonBox.value], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'dld-lab-circuit.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Downloaded dld-lab-circuit.json', 'success');
    });
    document.getElementById('btn-import-json').addEventListener('click', () => {
      try {
        applyCircuitData(JSON.parse(jsonBox.value));
        modalSL.classList.add('hidden');
        showToast('Circuit loaded successfully!', 'success');
      } catch (_) {
        showToast('Invalid Circuit JSON format', 'error');
      }
    });

    // Help Modal
    const modalHelp = document.getElementById('modal-help');
    document.getElementById('btn-help').addEventListener('click', () => modalHelp.classList.remove('hidden'));
    document.getElementById('close-help').addEventListener('click', () => modalHelp.classList.add('hidden'));
    document.getElementById('btn-help-ok').addEventListener('click', () => modalHelp.classList.add('hidden'));

    // Register Offline PWA Service Worker
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    loadPreset('starter_gates');
    state.history = [];
    updateUndoButtons();
    if (window.lucide) lucide.createIcons();
  }

  window.addEventListener('DOMContentLoaded', initApp);
})(window.DLDLab = window.DLDLab || {});
