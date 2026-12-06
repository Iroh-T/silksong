// ============================================================================
// SILKSONG v93.2: C++ WEBASSEMBLY BRIDGE (ПЕРЕХОДНИК JS <-> C++)
// Automatically loads `cpp_engine/sim.js` + `cpp_engine/sim.wasm` if compiled,
// syncs visible solid platforms into WASM memory, steps C++ physics particles
// at native speed, and exposes `window.CPP_ENGINE` for boss/AI/VFX scripts.
//
// Safe fallback: if `.wasm` is not yet compiled or opened via `file://`,
// runs a tiny lightweight JS fallback with the EXACT same API (zero crashes!).
// ============================================================================
(function () {
    'use strict';

    const FLOATS_PER_PARTICLE = 8; // [x, y, vx, vy, life, maxLife, size, colorType]
    const COLOR_PALETTES = [
        '#fde047', // 0: golden sparks
        '#7dd3fc', // 1: silk / cyan shards
        '#fb923c', // 2: fire / volcanic embers
        '#4ade80', // 3: forest spores
        '#c084fc'  // 4: void / astral sparks
    ];

    let wasmMod = null;
    let mode = 'loading'; // 'wasm' | 'js-fallback'
    let lastStepTime = performance.now();
    let lastPlatformSig = '';
    let prevPlayerOnGround = true;
    let prevDashTimer = 0;

    // Lightweight JS fallback particle pool (used only before first WASM build or on file://)
    const fbParticles = [];
    const MAX_FB_PARTICLES = 180;

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.async = true;
            s.onload = () => resolve();
            s.onerror = () => reject(new Error('Not found: ' + src));
            document.head.appendChild(s);
        });
    }

    async function initCppWasm() {
        // Browsers block WebAssembly streaming over file://
        if (window.location && window.location.protocol === 'file:') {
            mode = 'js-fallback';
            return;
        }
        try {
            await loadScript('cpp_engine/sim.js?v=' + Date.now());
            if (typeof window.SilksongCppModule !== 'function') {
                throw new Error('SilksongCppModule factory missing');
            }
            wasmMod = await window.SilksongCppModule({
                locateFile: (file) => 'cpp_engine/' + file
            });
            const ver = (typeof wasmMod._getEngineVersion === 'function') ? wasmMod._getEngineVersion() : 100;
            mode = 'wasm';
            console.log(`⚙️ [Silksong C++ WASM] Переходник активен! Engine v${(ver / 100).toFixed(2)}`);
        } catch (err) {
            mode = 'js-fallback';
            console.info('ℹ️ [Silksong C++ Bridge] sim.wasm ещё не собран (запушь на GitHub для авто-сборки) — работает JS-резерв.');
        }
    }

    function syncPlatformsToCpp() {
        if (mode !== 'wasm' || !wasmMod || typeof platforms === 'undefined' || !Array.isArray(platforms)) return;
        const len = platforms.length;
        const isStory = !!window.isStoryMode;
        const curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;
        let sig = isStory + ':' + curRoom + ':' + len;
        if (len > 0) sig += ':' + Math.round(platforms[0].x) + ',' + Math.round(platforms[len - 1].x);
        if (sig === lastPlatformSig) return;
        lastPlatformSig = sig;

        let count = 0;
        for (let i = 0; i < len && count < 512; i++) {
            const p = platforms[i];
            if (!p || !p.solid || p.canJumpThrough) continue;
            if (p.isMireHoleBlock && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked) continue;
            wasmMod._setPlatform(count, p.x, p.y, p.w || 20, p.h || 20);
            count++;
        }
        wasmMod._setPlatformCount(count);
    }

    function spawnBurst(x, y, count, speed, colorType) {
        const n = Math.max(1, Math.min(80, count || 12));
        const spd = speed || 3.8;
        const cType = (colorType !== undefined) ? colorType : 1;

        if (mode === 'wasm' && wasmMod && typeof wasmMod._spawnBurst === 'function') {
            wasmMod._spawnBurst(x, y, n, spd, cType);
            return;
        }
        // JS fallback with identical behavior
        for (let i = 0; i < n; i++) {
            if (fbParticles.length >= MAX_FB_PARTICLES) fbParticles.shift();
            const ang = Math.random() * Math.PI * 2;
            const s = spd * (0.35 + Math.random() * 0.85);
            const maxL = 0.55 + Math.random() * 0.75;
            fbParticles.push({
                x: x + (Math.random() - 0.5) * 6,
                y: y + (Math.random() - 0.5) * 6,
                vx: Math.cos(ang) * s,
                vy: Math.sin(ang) * s - spd * 0.25,
                life: maxL,
                maxLife: maxL,
                size: 1.6 + Math.random() * 2.2,
                colorType: cType
            });
        }
    }

    function clearParticles() {
        if (mode === 'wasm' && wasmMod && typeof wasmMod._clearParticles === 'function') {
            wasmMod._clearParticles();
        }
        fbParticles.length = 0;
    }

    // Calls Yaroslav's C++ AI brain (returns { vx, vy, action })
    function computeEnemyStep(ex, ey, px, py, speed, aggroRange) {
        if (mode === 'wasm' && wasmMod && typeof wasmMod._computeEnemyStep === 'function' && wasmMod.HEAPF32) {
            const ptr = wasmMod._computeEnemyStep(ex, ey, px, py, speed, aggroRange);
            const idx = ptr >> 2;
            return {
                vx: wasmMod.HEAPF32[idx],
                vy: wasmMod.HEAPF32[idx + 1],
                action: wasmMod.HEAPF32[idx + 2]
            };
        }
        const dx = px - ex, dy = py - ey;
        const dist = Math.hypot(dx, dy);
        if (dist > aggroRange || dist < 1) return { vx: 0, vy: 0, action: 0 };
        return { vx: (dx / dist) * speed, vy: (dy / dist) * speed * 0.85, action: dist < 65 ? 1 : 0 };
    }

    function autoEmitPlayerSparks(p) {
        if (!p || p.hp <= 0) return;
        const pw = p.width || 30, ph = p.height || 50;
        const colType = (p.type === 'FIRE') ? 2 : (p.type === 'WATER' ? 1 : (p.type === 'SHADOW' ? 4 : 0));

        // Burst of bouncing sparks on landing
        if (p.onGround && !prevPlayerOnGround && Math.abs(p.vy || 0) < 2) {
            spawnBurst(p.x + pw * 0.5, p.y + ph - 2, 7, 2.6, colType);
        }
        prevPlayerOnGround = !!p.onGround;

        // Burst of silk/element sparks on dash start
        const dTimer = p.dashBurstTimer || 0;
        if (dTimer > prevDashTimer && dTimer >= 6) {
            spawnBurst(p.x + pw * 0.5, p.y + ph * 0.5, 14, 4.2, colType);
        }
        prevDashTimer = dTimer;
    }

    function stepAndDraw(targetCtx, cx, cy) {
        if (!targetCtx) return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;

        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastStepTime) * 0.001));
        lastStepTime = now;

        const p0 = (typeof players !== 'undefined' && players && players[0]) ? players[0] : null;
        const px = p0 ? (p0.x + (p0.width || 30) * 0.5) : -9999;
        const py = p0 ? (p0.y + (p0.height || 50) * 0.5) : -9999;
        const pvx = p0 ? (p0.vx || 0) : 0;
        const pvy = p0 ? (p0.vy || 0) : 0;

        autoEmitPlayerSparks(p0);

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;

        if (mode === 'wasm' && wasmMod && wasmMod.HEAPF32) {
            syncPlatformsToCpp();
            wasmMod._stepParticles(dt, px, py, pvx, pvy);

            const count = wasmMod._getActiveParticleCount();
            if (count <= 0) return;

            const ptr = wasmMod._getParticleBufferPtr();
            const heap = wasmMod.HEAPF32;
            const baseIdx = ptr >> 2;

            targetCtx.save();
            for (let i = 0; i < count; i++) {
                const off = baseIdx + i * FLOATS_PER_PARTICLE;
                const x = heap[off];
                const y = heap[off + 1];
                if (x < cx - 20 || x > cx + gw + 20 || y < cy - 20 || y > cy + gh + 20) continue;
                const life = heap[off + 4];
                const maxLife = heap[off + 5] || 1;
                const size = heap[off + 6];
                const cType = Math.max(0, Math.min(COLOR_PALETTES.length - 1, Math.round(heap[off + 7])));
                const alpha = Math.max(0, Math.min(1, life / maxLife));

                targetCtx.globalAlpha = alpha * 0.9;
                targetCtx.fillStyle = COLOR_PALETTES[cType];
                targetCtx.beginPath();
                targetCtx.arc(x, y, size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
                targetCtx.fill();
            }
            targetCtx.restore();
            return;
        }

        // JS Fallback step & draw
        if (fbParticles.length === 0) return;
        const frameScale = dt * 60;
        targetCtx.save();
        for (let i = fbParticles.length - 1; i >= 0; i--) {
            const pt = fbParticles[i];
            pt.life -= dt;
            if (pt.life <= 0) { fbParticles.splice(i, 1); continue; }
            pt.vy += (pt.colorType === 2 ? -0.04 : 0.15) * frameScale;
            pt.vx *= 0.975;
            pt.x += pt.vx * frameScale;
            pt.y += pt.vy * frameScale;
            if (pt.x < cx - 20 || pt.x > cx + gw + 20 || pt.y < cy - 20 || pt.y > cy + gh + 20) continue;
            const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
            targetCtx.globalAlpha = alpha * 0.85;
            targetCtx.fillStyle = COLOR_PALETTES[pt.colorType % COLOR_PALETTES.length];
            targetCtx.beginPath();
            targetCtx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
            targetCtx.fill();
        }
        targetCtx.restore();
    }

    window.CPP_ENGINE = {
        get mode() { return mode; },
        get ready() { return mode === 'wasm'; },
        get wasm() { return wasmMod; },
        spawnBurst,
        clearParticles,
        computeEnemyStep,
        stepAndDraw,
        getStats: () => ({
            mode,
            activeParticles: (mode === 'wasm' && wasmMod && wasmMod._getActiveParticleCount)
                ? wasmMod._getActiveParticleCount()
                : fbParticles.length
        })
    };

    initCppWasm();
})();
