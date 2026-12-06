/**
 * DLD Lab Simulator 3D - ISET Model 800A
 * Backwards-Compatible Lab Presets Bridge (Exposes DLD.EXPERIMENTS as DLD.LAB_PRESETS)
 * Created, Developed and Maintained by MD Tanvir Ahmmed (CSE Department, BUBT)
 */
(function (DLD) {
  'use strict';

  DLD.LAB_PRESETS = DLD.EXPERIMENTS || [];
})(typeof window !== 'undefined' ? (window.DLDLab = window.DLDLab || {}) : (globalThis.DLDLab = globalThis.DLDLab || {}));
