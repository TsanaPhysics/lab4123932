/**
 * InterLab 2027 — Adaptive Hybrid 2D+3D Studio Shell Controller
 * Exposes window.HybridStudioShell.init({ rootEl, onVisibilityChange, onResize, cameraPresets, onCameraPreset })
 */
(function (root) {
  'use strict';

  function init(config = {}) {
    const rootEl = config.rootEl || document.querySelector('.hybrid-workspace') || document.body;
    const stageEl = rootEl.querySelector('.hybrid-stage-3d');
    const onVisibilityChange = typeof config.onVisibilityChange === 'function' ? config.onVisibilityChange : () => {};
    const onResize = typeof config.onResize === 'function' ? config.onResize : () => {};
    const onCameraPreset = typeof config.onCameraPreset === 'function' ? config.onCameraPreset : () => {};
    const cameraPresets = Array.isArray(config.cameraPresets) ? config.cameraPresets : [];

    let layout = rootEl.dataset.layout || 'split'; // 'split' | 'zen-3d' | 'focus-2d'
    let mobileTab = rootEl.dataset.mobileTab || '3d'; // '3d' | '2d'
    let lastVisible = null;

    rootEl.dataset.layout = layout;
    rootEl.dataset.mobileTab = mobileTab;

    function compute3DVisible() {
      if (document.visibilityState === 'hidden') return false;
      const isMobile = window.innerWidth < 768;
      if (isMobile) return mobileTab === '3d';
      return layout !== 'focus-2d';
    }

    function emitVisibility() {
      const vis = compute3DVisible();
      if (vis !== lastVisible) {
        lastVisible = vis;
        onVisibilityChange(vis);
      }
    }

    function triggerResize() {
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        onResize(Math.round(rect.width), Math.round(rect.height));
      }
    }

    // 1. Mount / wire Desktop 1-Click Mode Switcher ([Split 2D+3D] | [Zen 3D (H)] | [Focus 2D])
    let switcher = document.querySelector('.hybrid-mode-switcher');
    if (!switcher) {
      const topActions = document.querySelector('.hybrid-topbar-actions');
      if (topActions) {
        switcher = document.createElement('div');
        switcher.className = 'hybrid-mode-switcher';
        topActions.prepend(switcher);
      }
    }
    if (switcher && switcher.children.length === 0) {
      switcher.innerHTML = `
        <button class="hybrid-mode-btn active" data-hs-layout="split" type="button">◫ Split 2D+3D</button>
        <button class="hybrid-mode-btn" data-hs-layout="zen-3d" type="button" title="คีย์ลัด H">🧊 Zen 3D (H)</button>
        <button class="hybrid-mode-btn" data-hs-layout="focus-2d" type="button">📊 Focus 2D</button>
      `;
    }

    function setLayout(nextLayout) {
      if (!['split', 'zen-3d', 'focus-2d'].includes(nextLayout)) return;
      layout = nextLayout;
      rootEl.dataset.layout = layout;
      if (layout !== 'split') {
        rootEl.classList.remove('drawer-open');
      }
      document.querySelectorAll('[data-hs-layout]').forEach((b) => {
        b.classList.toggle('active', b.dataset.hsLayout === layout);
      });
      emitVisibility();
      requestAnimationFrame(() => setTimeout(triggerResize, 60));
    }

    document.querySelectorAll('[data-hs-layout]').forEach((btn) => {
      btn.addEventListener('click', () => setLayout(btn.dataset.hsLayout));
    });

    // 2. Tablet Slide-Over Drawer Toggle (768–1279px)
    let drawerBtn = document.querySelector('.hybrid-drawer-toggle');
    if (!drawerBtn) {
      const topActions = document.querySelector('.hybrid-topbar-actions');
      if (topActions) {
        drawerBtn = document.createElement('button');
        drawerBtn.className = 'hybrid-drawer-toggle';
        drawerBtn.type = 'button';
        drawerBtn.textContent = '📊 แผง 2D';
        topActions.prepend(drawerBtn);
      }
    }
    function toggleDrawer(force) {
      const open = typeof force === 'boolean' ? force : !rootEl.classList.contains('drawer-open');
      rootEl.classList.toggle('drawer-open', open);
      if (drawerBtn) drawerBtn.textContent = open ? '✕ ปิดแผง 2D' : '📊 แผง 2D';
    }
    if (drawerBtn) {
      drawerBtn.addEventListener('click', () => toggleDrawer());
    }

    // 3. Mobile Fullscreen Auto-Tabs (<768px)
    let mobileBar = document.querySelector('.hybrid-mobile-tabs');
    if (!mobileBar) {
      mobileBar = document.createElement('div');
      mobileBar.className = 'hybrid-mobile-tabs';
      mobileBar.innerHTML = `
        <button class="hybrid-mobile-tab active" data-hs-tab="3d" type="button">🧊 3D/AR</button>
        <button class="hybrid-mobile-tab" data-hs-tab="2d" type="button">📊 2D แล็บ</button>
      `;
      document.body.appendChild(mobileBar);
    }

    function setMobileTab(tab) {
      if (tab !== '3d' && tab !== '2d') return;
      mobileTab = tab;
      rootEl.dataset.mobileTab = mobileTab;
      mobileBar.querySelectorAll('[data-hs-tab]').forEach((b) => {
        b.classList.toggle('active', b.dataset.hsTab === mobileTab);
      });
      emitVisibility();
      if (mobileTab === '3d') {
        requestAnimationFrame(() => setTimeout(triggerResize, 50));
      }
    }

    mobileBar.querySelectorAll('[data-hs-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setMobileTab(btn.dataset.hsTab));
    });

    // 4. Mount Quick Camera Presets Bar inside 3D Stage
    let camBar = rootEl.querySelector('.hybrid-cam-bar');
    if (cameraPresets.length > 0 && stageEl) {
      if (!camBar) {
        camBar = document.createElement('div');
        camBar.className = 'hybrid-cam-bar';
        stageEl.appendChild(camBar);
      }
      camBar.innerHTML = cameraPresets
        .map(
          (p, i) =>
            `<button class="hybrid-cam-btn ${i === 0 ? 'active' : ''}" data-hs-cam="${p.id}" type="button">${p.label}</button>`
        )
        .join('');
      camBar.querySelectorAll('[data-hs-cam]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setActiveCamera(btn.dataset.hsCam);
          onCameraPreset(btn.dataset.hsCam);
        });
      });
    }

    function setActiveCamera(presetId) {
      if (!camBar) return;
      camBar.querySelectorAll('[data-hs-cam]').forEach((b) => {
        b.classList.toggle('active', b.dataset.hsCam === presetId);
      });
    }

    // 5. Keyboard shortcut 'H' for Zen 3D toggle
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'h' || e.key === 'H') {
        setLayout(layout === 'zen-3d' ? 'split' : 'zen-3d');
      }
    });

    // 6. ResizeObserver & Page Visibility Auto-Pause
    if (stageEl && typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => triggerResize());
      ro.observe(stageEl);
    }
    window.addEventListener('resize', () => {
      emitVisibility();
      triggerResize();
    });
    document.addEventListener('visibilitychange', emitVisibility);

    // Initial sync
    emitVisibility();
    requestAnimationFrame(triggerResize);

    return {
      setLayout,
      setMobileTab,
      toggleDrawer,
      setActiveCamera,
      is3DVisible: compute3DVisible
    };
  }

  root.HybridStudioShell = { init };
})(window);
