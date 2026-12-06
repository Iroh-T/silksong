// ============================================================================
// SILKSONG v93.1: ULTRA-FAST 60 FPS WEBGL2 SHADER ENGINE + WORLD DETAIL SYSTEM
// Crafted for Timur (РЫБа) & Carrots_44444
//
// Optimized for locked 60 FPS even on integrated laptop GPUs:
//  - 1:1 GPU resolution (1000x400) + Quarter-Res (250x100) HDR Bloom FBO
//  - Zero per-frame getUniformLocation calls (all uniforms cached once)
//  - Fast analytic Volumetric God Rays & Parallax Mist (no heavy per-pixel FBM)
//  - Batched Canvas2D Interactive Bending Grass, Hanging Silk Vines & Hero Scarf
//  - Impact Shockwave Lens Distortion & Biome-Adaptive Silksong Color Grading
// ============================================================================
(function () {
    'use strict';

    const STORAGE_KEY = 'shelter_silksong_gfx_v2';
    let gfxQuality = 'HIGH'; // 'ULTRA' | 'HIGH' | 'OFF'
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'ULTRA' || saved === 'HIGH' || saved === 'OFF') {
            gfxQuality = saved;
        }
    } catch (e) {}

    // ========================================================================
    // 1. QUALITY CONTROLS & SETTINGS UI
    // ========================================================================
    function getSilksongGfxQuality() { return gfxQuality; }

    function setSilksongGfxQuality(mode) {
        if (mode !== 'ULTRA' && mode !== 'HIGH' && mode !== 'OFF') mode = 'HIGH';
        gfxQuality = mode;
        try { localStorage.setItem(STORAGE_KEY, mode); } catch (e) {}
        updateSilksongSettingsUI();
        if (mode === 'OFF' && webglCanvas) {
            webglCanvas.style.display = 'none';
        }
    }

    function cycleSilksongGfxQuality() {
        const next = (gfxQuality === 'ULTRA') ? 'HIGH' : (gfxQuality === 'HIGH' ? 'OFF' : 'ULTRA');
        setSilksongGfxQuality(next);
        showGfxToast(next);
    }

    function showGfxToast(mode) {
        let label = mode === 'ULTRA'
            ? '✨ ГРАФИКА SILKSONG: УЛЬТРА (WebGL2 + Все детали)'
            : mode === 'HIGH'
                ? '✨ ГРАФИКА SILKSONG: ВЫСОКАЯ (60 FPS WebGL2)'
                : '🖥️ ГРАФИКА: СТАНДАРТ (Canvas 2D)';
        let el = document.getElementById('silksong-gfx-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'silksong-gfx-toast';
            el.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:29000;' +
                'background:rgba(8,14,26,0.92);border:1.5px solid #38bdf8;color:#e0f2fe;padding:8px 18px;' +
                'border-radius:999px;font-size:13px;font-weight:bold;letter-spacing:0.5px;pointer-events:none;' +
                'box-shadow:0 0 22px rgba(56,189,248,0.45);transition:opacity 0.35s ease;';
            document.body.appendChild(el);
        }
        el.textContent = label;
        el.style.opacity = '1';
        clearTimeout(el._hideTimer);
        el._hideTimer = setTimeout(() => { el.style.opacity = '0'; }, 2100);
    }

    function updateSilksongSettingsUI() {
        const btn = document.getElementById('silksong-gfx-toggle-btn');
        if (!btn) return;
        if (gfxQuality === 'ULTRA') {
            btn.innerHTML = '✨ Графика Silksong (WebGL2): <b style="color:#00ffaa;">УЛЬТРА</b>';
            btn.style.borderColor = '#00ffaa';
            btn.style.color = '#d1fae5';
        } else if (gfxQuality === 'HIGH') {
            btn.innerHTML = '✨ Графика Silksong (WebGL2): <b style="color:#38bdf8;">ВЫСОКАЯ (60 FPS)</b>';
            btn.style.borderColor = '#38bdf8';
            btn.style.color = '#e0f2fe';
        } else {
            btn.innerHTML = '✨ Графика Silksong (WebGL2): <b style="color:#94a3b8;">ВЫКЛ (Стандарт)</b>';
            btn.style.borderColor = '#64748b';
            btn.style.color = '#cbd5e1';
        }
    }

    window.getSilksongGfxQuality = getSilksongGfxQuality;
    window.setSilksongGfxQuality = setSilksongGfxQuality;
    window.cycleSilksongGfxQuality = cycleSilksongGfxQuality;
    window.updateSilksongSettingsUI = updateSilksongSettingsUI;

    window.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && !e.repeat) {
            e.preventDefault();
            cycleSilksongGfxQuality();
        }
    });

    // ========================================================================
    // 2. BIOME DETECTION & SMOOTH ATMOSPHERE PROFILE
    // ========================================================================
    const BIOME_PROFILES = {
        FOREST: {
            tint: [0.89, 0.93, 0.91], shadowTint: [0.01, 0.04, 0.03],
            rayColor: [0.68, 0.88, 0.66], mistColor: [0.07, 0.19, 0.16],
            bloomTint: [0.85, 0.96, 0.86], particleA: [0.62, 0.88, 0.58], particleB: [0.90, 0.84, 0.52],
            rayStrength: 0.08, mistStrength: 0.10, bloomStrength: 0.18, vignette: 0.34, heatShimmer: 0.0,
            grassHue: '#2f7a50', grassTip: '#64b87c', mossColor: '#225c3e',
            rimColor: 'rgba(130, 210, 160, 0.16)', silkColor: 'rgba(195, 225, 215, 0.18)'
        },
        CAVERN: {
            tint: [0.87, 0.91, 0.95], shadowTint: [0.01, 0.03, 0.07],
            rayColor: [0.42, 0.76, 0.90], mistColor: [0.05, 0.13, 0.22],
            bloomTint: [0.76, 0.90, 1.00], particleA: [0.35, 0.82, 0.92], particleB: [0.68, 0.78, 0.94],
            rayStrength: 0.07, mistStrength: 0.11, bloomStrength: 0.20, vignette: 0.36, heatShimmer: 0.0,
            grassHue: '#1f6473', grassTip: '#52b8cc', mossColor: '#174857',
            rimColor: 'rgba(105, 195, 225, 0.16)', silkColor: 'rgba(175, 215, 235, 0.20)'
        },
        RUINS: {
            tint: [0.89, 0.88, 0.95], shadowTint: [0.03, 0.02, 0.07],
            rayColor: [0.68, 0.64, 0.88], mistColor: [0.10, 0.08, 0.20],
            bloomTint: [0.88, 0.82, 1.00], particleA: [0.72, 0.64, 0.90], particleB: [0.85, 0.86, 0.95],
            rayStrength: 0.07, mistStrength: 0.11, bloomStrength: 0.19, vignette: 0.38, heatShimmer: 0.0,
            grassHue: '#443d70', grassTip: '#9c8fd6', mossColor: '#312b54',
            rimColor: 'rgba(166, 151, 223, 0.16)', silkColor: 'rgba(210, 200, 235, 0.20)'
        },
        CITADEL: {
            tint: [0.94, 0.89, 0.86], shadowTint: [0.05, 0.02, 0.03],
            rayColor: [0.88, 0.72, 0.48], mistColor: [0.16, 0.07, 0.08],
            bloomTint: [0.98, 0.82, 0.70], particleA: [0.90, 0.70, 0.40], particleB: [0.88, 0.40, 0.44],
            rayStrength: 0.09, mistStrength: 0.10, bloomStrength: 0.21, vignette: 0.36, heatShimmer: 0.0,
            grassHue: '#73323b', grassTip: '#d9848f', mossColor: '#54222c',
            rimColor: 'rgba(225, 185, 130, 0.18)', silkColor: 'rgba(235, 208, 190, 0.20)'
        },
        FIRE: {
            tint: [0.95, 0.89, 0.84], shadowTint: [0.06, 0.02, 0.01],
            rayColor: [0.90, 0.56, 0.24], mistColor: [0.18, 0.07, 0.03],
            bloomTint: [1.00, 0.78, 0.56], particleA: [0.92, 0.50, 0.16], particleB: [0.92, 0.82, 0.42],
            rayStrength: 0.08, mistStrength: 0.11, bloomStrength: 0.24, vignette: 0.38, heatShimmer: 0.85,
            grassHue: '#7d2b10', grassTip: '#d97a32', mossColor: '#63240e',
            rimColor: 'rgba(230, 155, 85, 0.20)', silkColor: 'rgba(230, 180, 130, 0.16)'
        },
        VOID: {
            tint: [0.88, 0.87, 0.95], shadowTint: [0.02, 0.01, 0.05],
            rayColor: [0.60, 0.42, 0.88], mistColor: [0.08, 0.04, 0.17],
            bloomTint: [0.84, 0.78, 1.02], particleA: [0.58, 0.42, 0.90], particleB: [0.30, 0.84, 0.90],
            rayStrength: 0.07, mistStrength: 0.12, bloomStrength: 0.22, vignette: 0.42, heatShimmer: 0.0,
            grassHue: '#3e2d63', grassTip: '#8c72d6', mossColor: '#2c1d47',
            rimColor: 'rgba(155, 120, 225, 0.18)', silkColor: 'rgba(190, 170, 235, 0.20)'
        }
    };

    function detectBiomeKey() {
        if (window.isFireBossMode) return 'FIRE';
        if (typeof secretMode !== 'undefined' && secretMode) return 'VOID';
        if (window.isStoryMode) {
            const cy = (typeof camY !== 'undefined') ? camY : 0;
            const rm = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
            if (rm === 5 || cy >= 4450) return 'VOID';
            if (rm === 3 || rm === 4 || cy >= 3280) return 'RUINS';
            return 'FOREST';
        }
        return 'CAVERN';
    }

    const curBiome = {
        tint: [0.89, 0.93, 0.91], shadowTint: [0.01, 0.04, 0.03],
        rayColor: [0.68, 0.88, 0.66], mistColor: [0.07, 0.19, 0.16],
        bloomTint: [0.85, 0.96, 0.86], particleA: [0.62, 0.88, 0.58], particleB: [0.90, 0.84, 0.52],
        rayStrength: 0.08, mistStrength: 0.10, bloomStrength: 0.18, vignette: 0.34, heatShimmer: 0.0
    };

    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerpVec3(cur, dst, t) {
        cur[0] += (dst[0] - cur[0]) * t;
        cur[1] += (dst[1] - cur[1]) * t;
        cur[2] += (dst[2] - cur[2]) * t;
    }

    function updateBiomeLerp() {
        const dst = BIOME_PROFILES[detectBiomeKey()] || BIOME_PROFILES.FOREST;
        const k = 0.05;
        lerpVec3(curBiome.tint, dst.tint, k);
        lerpVec3(curBiome.shadowTint, dst.shadowTint, k);
        lerpVec3(curBiome.rayColor, dst.rayColor, k);
        lerpVec3(curBiome.mistColor, dst.mistColor, k);
        lerpVec3(curBiome.bloomTint, dst.bloomTint, k);
        lerpVec3(curBiome.particleA, dst.particleA, k);
        lerpVec3(curBiome.particleB, dst.particleB, k);
        curBiome.rayStrength = lerp(curBiome.rayStrength, dst.rayStrength, k);
        curBiome.mistStrength = lerp(curBiome.mistStrength, dst.mistStrength, k);
        curBiome.bloomStrength = lerp(curBiome.bloomStrength, dst.bloomStrength, k);
        curBiome.vignette = lerp(curBiome.vignette, dst.vignette, k);
        curBiome.heatShimmer = lerp(curBiome.heatShimmer, dst.heatShimmer, k);
        return dst;
    }

    // ========================================================================
    // 3. SHOCKWAVE TRACKER
    // ========================================================================
    const shockwaves = [];
    let prevShakeTimer = 0;
    let prevExplosionCount = 0;
    let prevFreezeFrames = 0;

    function triggerSilksongShockwave(worldX, worldY, strength) {
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const cx = (typeof camX !== 'undefined') ? camX : 0;
        const cy = (typeof camY !== 'undefined') ? camY : 0;
        shockwaves.push({
            u: Math.max(0.05, Math.min(0.95, (worldX - cx) / gw)),
            v: Math.max(0.05, Math.min(0.95, (worldY - cy) / gh)),
            age: 0,
            maxAge: 0.38,
            strength: Math.min(1.2, strength || 0.72)
        });
        if (shockwaves.length > 2) shockwaves.shift();
    }
    window.triggerSilksongShockwave = triggerSilksongShockwave;

    function pollCombatEventsForShockwaves(dt) {
        for (let i = shockwaves.length - 1; i >= 0; i--) {
            shockwaves[i].age += dt;
            if (shockwaves[i].age >= shockwaves[i].maxAge) shockwaves.splice(i, 1);
        }
        if (typeof voidExplosions !== 'undefined' && Array.isArray(voidExplosions)) {
            if (voidExplosions.length > prevExplosionCount) {
                const ex = voidExplosions[voidExplosions.length - 1];
                if (ex && typeof ex.x === 'number') triggerSilksongShockwave(ex.x, ex.y, 0.9);
            }
            prevExplosionCount = voidExplosions.length;
        }
        const fFrames = (typeof freezeFrames !== 'undefined') ? freezeFrames : 0;
        const sTimer = (typeof screenShake !== 'undefined' && screenShake) ? (screenShake.timer || 0) : 0;
        const sMag = (typeof screenShake !== 'undefined' && screenShake) ? (screenShake.mag || 0) : 0;
        if ((fFrames > prevFreezeFrames && fFrames >= 3) || (sTimer > prevShakeTimer + 3 && sMag >= 6)) {
            let fx = (typeof camX !== 'undefined' ? camX : 0) + 500;
            let fy = (typeof camY !== 'undefined' ? camY : 0) + 200;
            if (typeof players !== 'undefined' && players && players[0]) {
                fx = players[0].x + (players[0].width || 30) * 0.5 + (players[0].facingRight === false ? -35 : 35);
                fy = players[0].y + (players[0].height || 50) * 0.45;
            }
            triggerSilksongShockwave(fx, fy, Math.min(1.0, 0.5 + sMag * 0.04));
        }
        prevFreezeFrames = fFrames;
        prevShakeTimer = sTimer;
    }

    // ========================================================================
    // 4. BATCHED 60 FPS WORLD-SPACE DETAIL ENGINE (GRASS, SILK VINES, SCARF)
    // ========================================================================
    function hash2D(x, y) {
        let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
        return h - Math.floor(h);
    }

    let cachedPlatSignature = '';
    let grassTufts = [];
    let hangingStrands = [];

    function rebuildWorldFloraIfNeeded() {
        if (typeof platforms === 'undefined' || !Array.isArray(platforms)) return;
        const isStory = !!window.isStoryMode;
        const curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;
        let sig = isStory + ':' + curRoom + ':' + platforms.length + ':' + gfxQuality;
        if (platforms.length > 0) {
            const p0 = platforms[0], pL = platforms[platforms.length - 1];
            sig += ':' + Math.round(p0.x) + ',' + Math.round(p0.y) + ',' + Math.round(pL.x) + ',' + Math.round(pL.w);
        }
        if (sig === cachedPlatSignature) return;
        cachedPlatSignature = sig;

        grassTufts = [];
        hangingStrands = [];

        const grassStep = (gfxQuality === 'ULTRA') ? 26 : 40;
        const vineStep = (gfxQuality === 'ULTRA') ? 76 : 115;

        for (let i = 0; i < platforms.length; i++) {
            const p = platforms[i];
            if (!p || !p.solid) continue;
            const pw = p.w || 0, ph = p.h || 24;
            if (pw < 30) continue;

            // NO grass or green vines in Gloomy Mire (Room 3), Monolith (Room 4), or Boss (Room 5)!
            const isNoGreenery = !!(p.isRoom3 || p.isRoom4 || p.isRoom5 || (!p.isRoom2 && !p.isRoom1 && p.y >= 3340));

            if (!isNoGreenery && !(p.isWall && ph > pw * 1.4)) {
                for (let gx = p.x + 10; gx < p.x + pw - 10; gx += grassStep) {
                    const r = hash2D(gx, p.y);
                    if (r < 0.30) continue;
                    grassTufts.push({
                        x: gx + (r - 0.5) * 6,
                        y: p.y + 1,
                        h: 7 + hash2D(gx + 31, p.y) * 10,
                        hasGlowBud: hash2D(gx + 71, p.y) > 0.85,
                        phase: r * Math.PI * 2,
                        bend: 0,
                        vel: 0
                    });
                }
            }

            if (pw >= 60 && ph >= 14) {
                for (let vx = p.x + 22; vx < p.x + pw - 22; vx += vineStep) {
                    const r = hash2D(vx, p.y + ph);
                    if (r < 0.48) continue;
                    // In Gloomy Mire / deep rooms: ONLY thin silver silk threads (no green vines!)
                    const isSilk = isNoGreenery ? true : (r > 0.72);
                    if (isNoGreenery && r < 0.72) continue;
                    hangingStrands.push({
                        x: vx + (r - 0.5) * 14,
                        y: p.y + ph - 1,
                        len: (isSilk ? 32 : 18) + hash2D(vx + 19, p.y) * (isSilk ? 46 : 30),
                        isSilk,
                        phase: r * Math.PI * 2,
                        angle: 0,
                        angVel: 0
                    });
                }
            }
        }
    }

    // --- Hero Verlet Silk Cloak / Scarf ---
    const heroScarves = new Map();

    function getHeroScarfPalette(p) {
        if (!p) return { main: '#e11d48', edge: '#fda4af' };
        if (p.isBananaSkin) return { main: '#eab308', edge: '#fef08a' };
        if (p.isGnomeSkin) return { main: '#2563eb', edge: '#93c5fd' };
        if (p.type === 'FIRE') return { main: '#e11d48', edge: '#fda4af' };
        if (p.type === 'WATER') return { main: '#0284c7', edge: '#7dd3fc' };
        if (p.type === 'SHADOW' || p.stance === 'DEMON') return { main: '#7c3aed', edge: '#e879f9' };
        if (p.type === 'LIGHT') return { main: '#d97706', edge: '#fde68a' };
        return { main: '#dc2626', edge: '#fca5a5' };
    }

    function updateAndDrawHeroScarves(ctx, cx, cy, gw, gh, t) {
        if (typeof players === 'undefined' || !Array.isArray(players)) return;
        const SEG_COUNT = 7;
        const SEG_LEN = 5.4;

        for (let idx = 0; idx < players.length; idx++) {
            const p = players[idx];
            if (!p || p.hp <= 0) continue;
            const pw = p.width || 30, ph = p.height || 50;
            const facing = (p.facingRight === false) ? -1 : 1;
            const anchorX = p.x + pw * 0.5 - facing * 5;
            const anchorY = p.y + ph * 0.34;
            if (anchorX < cx - 100 || anchorX > cx + gw + 100 || anchorY < cy - 100 || anchorY > cy + gh + 100) continue;

            let nodes = heroScarves.get(idx);
            if (!nodes || Math.hypot(nodes[0].x - anchorX, nodes[0].y - anchorY) > 150) {
                nodes = [];
                for (let s = 0; s < SEG_COUNT; s++) {
                    nodes.push({ x: anchorX - facing * s * SEG_LEN, y: anchorY + s * 1.4, ox: anchorX - facing * s * SEG_LEN, oy: anchorY + s * 1.4 });
                }
                heroScarves.set(idx, nodes);
            }

            nodes[0].x = anchorX;
            nodes[0].y = anchorY;

            const isDashing = (p.dashBurstTimer && p.dashBurstTimer > 0) || Math.abs(p.vx || 0) > 8;
            const windX = -facing * (isDashing ? 2.3 : 0.68) + Math.sin(t * 2.6 + idx) * 0.28;
            const gravY = isDashing ? 0.08 : 0.32;

            for (let s = 1; s < SEG_COUNT; s++) {
                const n = nodes[s];
                const vx = (n.x - n.ox) * 0.82;
                const vy = (n.y - n.oy) * 0.82;
                n.ox = n.x; n.oy = n.y;
                n.x += vx + windX;
                n.y += vy + gravY + Math.sin(t * 8.0 + s * 0.9 + idx) * (0.24 + s * 0.07);
            }

            for (let iter = 0; iter < 2; iter++) {
                nodes[0].x = anchorX; nodes[0].y = anchorY;
                for (let s = 1; s < SEG_COUNT; s++) {
                    const a = nodes[s - 1], b = nodes[s];
                    const dx = b.x - a.x, dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy) || 0.001;
                    const diff = (dist - SEG_LEN) / dist;
                    if (s === 1) { b.x -= dx * diff; b.y -= dy * diff; }
                    else { a.x += dx * diff * 0.35; a.y += dy * diff * 0.35; b.x -= dx * diff * 0.65; b.y -= dy * diff * 0.65; }
                }
            }

            const pal = getHeroScarfPalette(p);
            const leftPts = [], rightPts = [];
            for (let s = 0; s < SEG_COUNT; s++) {
                const prev = nodes[Math.max(0, s - 1)], next = nodes[Math.min(SEG_COUNT - 1, s + 1)];
                let tx = next.x - prev.x, ty = next.y - prev.y;
                const len = Math.hypot(tx, ty) || 1;
                const nx = -ty / len, ny = tx / len;
                const halfW = (1.0 - (s / (SEG_COUNT - 1)) * 0.82) * 4.2;
                leftPts.push({ x: nodes[s].x + nx * halfW, y: nodes[s].y + ny * halfW });
                rightPts.push({ x: nodes[s].x - nx * halfW, y: nodes[s].y - ny * halfW });
            }

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(leftPts[0].x, leftPts[0].y);
            for (let s = 1; s < SEG_COUNT; s++) ctx.lineTo(leftPts[s].x, leftPts[s].y);
            for (let s = SEG_COUNT - 1; s >= 0; s--) ctx.lineTo(rightPts[s].x, rightPts[s].y);
            ctx.closePath();
            ctx.fillStyle = pal.main;
            ctx.globalAlpha = 0.88;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(leftPts[0].x, leftPts[0].y);
            for (let s = 1; s < SEG_COUNT; s++) ctx.lineTo(leftPts[s].x, leftPts[s].y);
            ctx.strokeStyle = pal.edge;
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = 0.7;
            ctx.stroke();
            ctx.restore();
        }
    }

    function renderSilksongWorldDetails(ctx, cx, cy) {
        if (gfxQuality === 'OFF') return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const t = performance.now() * 0.001;
        const biome = BIOME_PROFILES[detectBiomeKey()] || BIOME_PROFILES.FOREST;

        rebuildWorldFloraIfNeeded();

        const movers = [];
        if (typeof players !== 'undefined' && Array.isArray(players)) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (p && p.hp > 0) {
                    movers.push({ x: p.x + (p.width || 30) * 0.5, y: p.y + (p.height || 50) * 0.78, cy: p.y + (p.height || 50) * 0.5, vx: p.vx || 0, r: 34 });
                }
            }
        }
        if (typeof boss !== 'undefined' && boss && boss.hp > 0 && boss.state !== 'INACTIVE' && boss.state !== 'DEFEATED') {
            movers.push({ x: boss.x + (boss.width || 60) * 0.5, y: boss.y + (boss.height || 80) * 0.82, cy: boss.y + (boss.height || 80) * 0.5, vx: boss.vx || 0, r: 54 });
        }

        // 1. Lightweight Platform Luminous Rim Highlight (fast batched fillRects!)
        if (typeof platforms !== 'undefined' && Array.isArray(platforms)) {
            ctx.save();
            ctx.fillStyle = biome.rimColor;
            for (let i = 0; i < platforms.length; i++) {
                const p = platforms[i];
                if (!p || !p.solid) continue;
                if (p.isMireHoleBlock && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked) continue;
                const pw = p.w || 0, ph = p.h || 24;
                if (p.x + pw < cx - 30 || p.x > cx + gw + 30 || p.y + ph < cy - 30 || p.y > cy + gh + 30) continue;
                if (!(p.isWall && ph > pw * 1.4)) {
                    ctx.fillRect(p.x + 2, p.y, Math.max(0, pw - 4), 2);
                }
            }
            ctx.restore();
        }

        // 2. BATCHED Hanging Silk Threads & Weeping Vines (only 2 strokes total!)
        if (hangingStrands.length > 0) {
            ctx.save();
            const silkPaths = [];
            const vinePaths = [];
            for (let i = 0; i < hangingStrands.length; i++) {
                const s = hangingStrands[i];
                if (s.x < cx - 40 || s.x > cx + gw + 40 || s.y + s.len < cy - 40 || s.y > cy + gh + 40) continue;
                for (let m = 0; m < movers.length; m++) {
                    const mv = movers[m];
                    const dx = s.x - mv.x;
                    if (Math.abs(dx) < mv.r + 12 && Math.abs((s.y + s.len * 0.55) - mv.cy) < s.len * 0.65 + 26) {
                        s.angVel += ((mv.vx * 0.04) + (dx >= 0 ? 0.05 : -0.05)) * 0.25;
                    }
                }
                const breeze = Math.sin(t * 1.45 + s.phase) * 0.08;
                s.angVel = (s.angVel + (breeze - s.angle) * 0.06) * 0.90;
                s.angle = Math.max(-1.1, Math.min(1.1, s.angle + s.angVel));
                const tipX = s.x + Math.sin(s.angle) * s.len;
                const tipY = s.y + Math.cos(s.angle) * s.len;
                const midX = s.x + Math.sin(s.angle * 0.55) * (s.len * 0.52);
                const midY = s.y + Math.cos(s.angle * 0.55) * (s.len * 0.52);
                (s.isSilk ? silkPaths : vinePaths).push(s.x, s.y, midX, midY, tipX, tipY);
            }
            if (silkPaths.length > 0) {
                ctx.beginPath();
                for (let i = 0; i < silkPaths.length; i += 6) {
                    ctx.moveTo(silkPaths[i], silkPaths[i + 1]);
                    ctx.quadraticCurveTo(silkPaths[i + 2], silkPaths[i + 3], silkPaths[i + 4], silkPaths[i + 5]);
                }
                ctx.strokeStyle = biome.silkColor;
                ctx.lineWidth = 1.0;
                ctx.stroke();
            }
            if (vinePaths.length > 0) {
                ctx.beginPath();
                for (let i = 0; i < vinePaths.length; i += 6) {
                    ctx.moveTo(vinePaths[i], vinePaths[i + 1]);
                    ctx.quadraticCurveTo(vinePaths[i + 2], vinePaths[i + 3], vinePaths[i + 4], vinePaths[i + 5]);
                }
                ctx.strokeStyle = biome.mossColor;
                ctx.lineWidth = 2.0;
                ctx.stroke();
            }
            ctx.restore();
        }

        // 3. BATCHED Interactive Bending Grass Blades (only 2 strokes total!)
        if (grassTufts.length > 0) {
            ctx.save();
            ctx.lineCap = 'round';
            const mainBlades = [];
            const tipBlades = [];
            const buds = [];
            for (let i = 0; i < grassTufts.length; i++) {
                const g = grassTufts[i];
                if (g.x < cx - 25 || g.x > cx + gw + 25 || g.y < cy - 25 || g.y > cy + gh + 25) continue;

                for (let m = 0; m < movers.length; m++) {
                    const mv = movers[m];
                    const dx = g.x - mv.x;
                    if (Math.abs(dx) < mv.r && Math.abs(g.y - mv.y) < 32) {
                        const dir = (Math.abs(mv.vx) > 0.6) ? Math.sign(mv.vx) : (dx >= 0 ? 1 : -1);
                        g.vel += dir * (1 - Math.abs(dx) / mv.r) * (0.5 + Math.min(1.2, Math.abs(mv.vx) * 0.13)) * 0.28;
                    }
                }
                const sway = Math.sin(t * 2.1 + g.phase) * 0.14;
                g.vel = (g.vel + (sway - g.bend) * 0.12) * 0.84;
                g.bend = Math.max(-1.3, Math.min(1.3, g.bend + g.vel));

                const a1 = g.bend - 0.22;
                const t1x = g.x + Math.sin(a1) * g.h, t1y = g.y - Math.cos(a1 * 0.75) * g.h;
                tipBlades.push(g.x - 1, g.y, g.x + Math.sin(a1 * 0.45) * g.h * 0.5, g.y - g.h * 0.55, t1x, t1y);

                const a2 = g.bend + 0.20, h2 = g.h * 0.85;
                mainBlades.push(g.x + 1.5, g.y, g.x + 1.5 + Math.sin(a2 * 0.45) * h2 * 0.5, g.y - h2 * 0.55, g.x + 1.5 + Math.sin(a2) * h2, g.y - Math.cos(a2 * 0.75) * h2);

                if (g.hasGlowBud) buds.push(t1x, t1y);
            }

            if (mainBlades.length > 0) {
                ctx.beginPath();
                for (let i = 0; i < mainBlades.length; i += 6) {
                    ctx.moveTo(mainBlades[i], mainBlades[i + 1]);
                    ctx.quadraticCurveTo(mainBlades[i + 2], mainBlades[i + 3], mainBlades[i + 4], mainBlades[i + 5]);
                }
                ctx.strokeStyle = biome.grassHue;
                ctx.lineWidth = 1.7;
                ctx.stroke();
            }
            if (tipBlades.length > 0) {
                ctx.beginPath();
                for (let i = 0; i < tipBlades.length; i += 6) {
                    ctx.moveTo(tipBlades[i], tipBlades[i + 1]);
                    ctx.quadraticCurveTo(tipBlades[i + 2], tipBlades[i + 3], tipBlades[i + 4], tipBlades[i + 5]);
                }
                ctx.strokeStyle = biome.grassTip;
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }
            if (buds.length > 0) {
                ctx.fillStyle = biome.grassTip;
                ctx.beginPath();
                for (let i = 0; i < buds.length; i += 2) {
                    ctx.moveTo(buds[i] + 1.8, buds[i + 1]);
                    ctx.arc(buds[i], buds[i + 1], 1.8, 0, Math.PI * 2);
                }
                ctx.fill();
            }
            ctx.restore();
        }

        // 4. Flowing Silksong Hero Silk Scarf
        updateAndDrawHeroScarves(ctx, cx, cy, gw, gh, t);
    }
    window.renderSilksongWorldDetails = renderSilksongWorldDetails;

    function renderSilksongForeground(ctx, cx, cy) {
        if (gfxQuality !== 'ULTRA') return; // Only in ULTRA for max speed in HIGH
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        ctx.save();
        const px = -(cx * 1.25);
        const span = 380;
        const startIdx = Math.floor(-px / span) - 1;
        const endIdx = startIdx + Math.ceil(gw / span) + 2;

        ctx.fillStyle = 'rgba(4, 7, 13, 0.65)';
        ctx.beginPath();
        for (let idx = startIdx; idx <= endIdx; idx++) {
            const r = hash2D(idx * 17.3, 9.1);
            const sx = idx * span + px + r * 140;
            const h = 13 + r * 15;
            const w = 44 + hash2D(idx * 5.7, 2.3) * 58;
            ctx.moveTo(sx - w * 0.5, gh + 3);
            ctx.quadraticCurveTo(sx, gh - h, sx + w * 0.5, gh + 3);
            if (r > 0.45) {
                ctx.moveTo(sx - w * 0.45, -2);
                ctx.quadraticCurveTo(sx, h * 1.1, sx + w * 0.45, -2);
            }
        }
        ctx.fill();
        ctx.restore();
    }
    window.renderSilksongForeground = renderSilksongForeground;

    // ========================================================================
    // 5. ULTRA-FAST 60 FPS WEBGL2 GPU ENGINE (QUARTER-RES BLOOM + CACHED UNIFORMS)
    // ========================================================================
    let webglCanvas = null;
    let gl = null;
    let webglFailed = false;
    let webglReady = false;

    let quadVao = null;
    let progBright = null, uBright = {};
    let progBlur = null, uBlur = {};
    let progComp = null, uComp = {};
    let progPart = null, uPart = {};

    let sceneTex = null;
    let fboA = null, texA = null;
    let fboB = null, texB = null;
    let fboW = 0, fboH = 0;

    let particleVao = null;
    const MAX_PARTICLES = 120;
    let lastFrameTime = performance.now();

    const VS_QUAD = `#version 300 es
        precision mediump float;
        const vec2 POS[4] = vec2[4](vec2(-1.0,-1.0), vec2(1.0,-1.0), vec2(-1.0,1.0), vec2(1.0,1.0));
        out vec2 vUv;
        void main() {
            vec2 p = POS[gl_VertexID];
            vUv = p * 0.5 + 0.5;
            gl_Position = vec4(p, 0.0, 1.0);
        }
    `;

    const FS_BRIGHT = `#version 300 es
        precision mediump float;
        in vec2 vUv;
        uniform sampler2D uScene;
        out vec4 outColor;
        void main() {
            vec3 c = texture(uScene, vUv).rgb;
            float e = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), max(c.r, max(c.g, c.b)) * 0.80);
            float w = smoothstep(0.68, 0.98, e);
            outColor = vec4(c * w * 0.85, 1.0);
        }
    `;

    const FS_BLUR = `#version 300 es
        precision mediump float;
        in vec2 vUv;
        uniform sampler2D uTex;
        uniform vec2 uDir;
        out vec4 outColor;
        void main() {
            vec3 s = texture(uTex, vUv).rgb * 0.227027;
            s += (texture(uTex, vUv + uDir * 1.4).rgb + texture(uTex, vUv - uDir * 1.4).rgb) * 0.316216;
            s += (texture(uTex, vUv + uDir * 3.2).rgb + texture(uTex, vUv - uDir * 3.2).rgb) * 0.070270;
            outColor = vec4(s, 1.0);
        }
    `;

    const FS_COMPOSITE = `#version 300 es
        precision mediump float;
        in vec2 vUv;
        uniform sampler2D uScene;
        uniform sampler2D uBloom;
        uniform float uTime;
        uniform vec2 uCam;
        uniform vec2 uPlayerUv;
        uniform float uPlayerActive;

        uniform vec3 uTint;
        uniform vec3 uShadowTint;
        uniform vec3 uRayColor;
        uniform vec3 uMistColor;
        uniform vec3 uBloomTint;
        uniform float uRayStrength;
        uniform float uMistStrength;
        uniform float uBloomStrength;
        uniform float uVignette;
        uniform float uHeatShimmer;
        uniform float uChromatic;
        uniform vec4 uShock0;
        uniform vec4 uShock1;

        out vec4 outColor;

        vec2 applyShock(vec2 uv, vec4 sw) {
            if (sw.w <= 0.001) return uv;
            vec2 d = uv - sw.xy;
            d.x *= 2.5;
            float dist = length(d);
            float band = exp(-pow((dist - sw.z) * 14.0, 2.0));
            vec2 dir = (dist > 0.001) ? (d / dist) : vec2(0.0);
            dir.x *= 0.4;
            return uv - dir * band * sw.w * 0.022;
        }

        void main() {
            vec2 uv = applyShock(applyShock(vUv, uShock0), uShock1);

            if (uHeatShimmer > 0.01) {
                float bMask = smoothstep(0.60, 0.0, uv.y);
                uv.x += sin(uv.y * 38.0 - uTime * 6.0 + uv.x * 12.0) * 0.0016 * uHeatShimmer * bMask;
            }

            vec2 cuv = clamp(uv, 0.001, 0.999);
            vec3 col;
            if (uChromatic > 0.002) {
                vec2 ca = (cuv - 0.5) * uChromatic * 0.010;
                col.r = texture(uScene, clamp(cuv + ca, 0.001, 0.999)).r;
                col.g = texture(uScene, cuv).g;
                col.b = texture(uScene, clamp(cuv - ca, 0.001, 0.999)).b;
            } else {
                col = texture(uScene, cuv).rgb;
            }

            // 1. Subtle Quarter-Res HDR Bloom (only genuine bright lights/spells)
            col += texture(uBloom, cuv).rgb * uBloomTint * uBloomStrength;

            // 2. Soft Atmospheric Diagonal God Rays (parallaxed to camera)
            float rc = vUv.x * 4.0 + (1.0 - vUv.y) * 1.4 + uCam.x * 0.00055;
            float shafts = pow(0.5 + 0.35 * sin(rc * 3.1 + uTime * 0.25) + 0.15 * sin(rc * 7.3 - uTime * 0.18), 2.8);
            col += uRayColor * shafts * smoothstep(0.15, 0.95, vUv.y) * uRayStrength;

            // 3. Gentle Layered Parallax Mist (preserves deep dark contrast)
            float mMask = smoothstep(0.42, 0.0, vUv.y);
            if (mMask > 0.002) {
                float wx = vUv.x * 6.283 + uCam.x * 0.0022;
                float wave = 0.5 + 0.28 * sin(wx + uTime * 0.45) + 0.22 * sin(wx * 1.9 - uTime * 0.31 + vUv.y * 4.0);
                col += uMistColor * mMask * wave * uMistStrength;
            }

            // 4. Subtle Hero Lantern Halo (soft, never washes out hero/foreground)
            if (uPlayerActive > 0.5) {
                vec2 pd = vUv - uPlayerUv;
                pd.x *= 2.5;
                float lantern = exp(-dot(pd, pd) * 10.0);
                col += (uRayColor * 0.45 + vec3(0.32)) * lantern * 0.042;
            }

            // 5. Calm Silksong Painterly Color Grading & Soft Vignette (comfortable eye-friendly brightness)
            float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
            col += uShadowTint * smoothstep(0.24, 0.0, luma) * 0.22;
            col *= uTint * 0.93;
            col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.04);
            col = (col * (1.0 + col * 0.06)) / (1.0 + col * 0.18);

            vec2 vig = (vUv - 0.5) * vec2(1.16, 1.28);
            col *= (1.0 - smoothstep(0.42, 1.18, length(vig)) * uVignette);

            outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
    `;

    const VS_PARTICLES = `#version 300 es
        precision mediump float;
        layout(location = 0) in vec4 aSeed;
        uniform float uTime;
        uniform vec2 uCam;
        uniform float uHeat;
        out float vDepth;
        out float vSeed;
        out float vTwinkle;
        void main() {
            float d = aSeed.z;
            float dy = mix(0.015, 0.075, uHeat) * (0.45 + d * 0.7);
            float dx = sin(uTime * 0.40 + aSeed.w) * 0.022 * d + 0.012 * d;
            float x = fract(aSeed.x - uCam.x * 0.00042 * d + uTime * dx);
            float y = fract(aSeed.y + uCam.y * 0.00042 * d + uTime * dy);
            gl_Position = vec4(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
            gl_PointSize = (d > 1.15) ? (6.5 + fract(aSeed.w) * 4.5) : (1.8 + d * 2.5);
            vDepth = d;
            vSeed = aSeed.w;
            vTwinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aSeed.w * 6.2831);
        }
    `;

    const FS_PARTICLES = `#version 300 es
        precision mediump float;
        in float vDepth;
        in float vSeed;
        in float vTwinkle;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        out vec4 outColor;
        void main() {
            vec2 p = gl_PointCoord * 2.0 - 1.0;
            float r2 = dot(p, p);
            if (r2 > 1.0) discard;
            float isBokeh = step(1.15, vDepth);
            float shape = mix(exp(-r2 * 4.2), smoothstep(1.0, 0.28, r2) * 0.22, isBokeh);
            vec3 col = mix(uColorA, uColorB, fract(vSeed * 3.71));
            float a = shape * vTwinkle * mix(0.28, 0.14, isBokeh);
            outColor = vec4(col * a, a);
        }
    `;

    function compileShader(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            console.warn('Silksong WebGL2 shader error:', gl.getShaderInfoLog(sh));
            gl.deleteShader(sh);
            return null;
        }
        return sh;
    }

    function createProgram(vsSrc, fsSrc) {
        const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
        const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
        if (!vs || !fs) return null;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            gl.deleteProgram(p);
            return null;
        }
        return p;
    }

    function createLinearTexture(w, h) {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (w > 0 && h > 0) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        return tex;
    }

    function ensureBloomFBOs(w, h) {
        const bw = Math.max(64, Math.floor(w * 0.25));
        const bh = Math.max(32, Math.floor(h * 0.25));
        if (fboA && fboW === bw && fboH === bh) return;
        fboW = bw; fboH = bh;
        if (fboA) gl.deleteFramebuffer(fboA);
        if (texA) gl.deleteTexture(texA);
        if (fboB) gl.deleteFramebuffer(fboB);
        if (texB) gl.deleteTexture(texB);

        texA = createLinearTexture(bw, bh);
        fboA = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboA);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texA, 0);

        texB = createLinearTexture(bw, bh);
        fboB = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboB);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texB, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    function initWebGL2() {
        if (webglReady || webglFailed) return webglReady;
        const srcCanvas = document.getElementById('gameCanvas');
        if (!srcCanvas || !srcCanvas.parentElement) return false;

        webglCanvas = document.getElementById('webglFxCanvas');
        if (!webglCanvas) {
            webglCanvas = document.createElement('canvas');
            webglCanvas.id = 'webglFxCanvas';
            webglCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:block;background:transparent;';
            srcCanvas.parentElement.insertBefore(webglCanvas, srcCanvas.nextSibling);
        }

        try {
            gl = webglCanvas.getContext('webgl2', {
                alpha: false, antialias: false, depth: false, stencil: false,
                powerPreference: 'high-performance', preserveDrawingBuffer: false
            });
        } catch (e) { gl = null; }

        if (!gl) {
            webglFailed = true;
            webglCanvas.style.display = 'none';
            return false;
        }

        webglCanvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            webglReady = false;
            webglFailed = true;
            webglCanvas.style.display = 'none';
        });

        progBright = createProgram(VS_QUAD, FS_BRIGHT);
        progBlur = createProgram(VS_QUAD, FS_BLUR);
        progComp = createProgram(VS_QUAD, FS_COMPOSITE);
        progPart = createProgram(VS_PARTICLES, FS_PARTICLES);
        if (!progBright || !progBlur || !progComp || !progPart) {
            webglFailed = true;
            webglCanvas.style.display = 'none';
            return false;
        }

        // Cache ALL uniform locations ONCE!
        uBright = { uScene: gl.getUniformLocation(progBright, 'uScene') };
        uBlur = {
            uTex: gl.getUniformLocation(progBlur, 'uTex'),
            uDir: gl.getUniformLocation(progBlur, 'uDir')
        };
        const cNames = ['uScene','uBloom','uTime','uCam','uPlayerUv','uPlayerActive','uTint','uShadowTint',
            'uRayColor','uMistColor','uBloomTint','uRayStrength','uMistStrength','uBloomStrength',
            'uVignette','uHeatShimmer','uChromatic','uShock0','uShock1'];
        for (const n of cNames) uComp[n] = gl.getUniformLocation(progComp, n);

        const pNames = ['uTime','uCam','uHeat','uColorA','uColorB'];
        for (const n of pNames) uPart[n] = gl.getUniformLocation(progPart, n);

        quadVao = gl.createVertexArray();
        sceneTex = createLinearTexture(0, 0);

        particleVao = gl.createVertexArray();
        gl.bindVertexArray(particleVao);
        const pData = new Float32Array(MAX_PARTICLES * 4);
        for (let i = 0; i < MAX_PARTICLES; i++) {
            pData[i * 4 + 0] = Math.random();
            pData[i * 4 + 1] = Math.random();
            pData[i * 4 + 2] = (i < MAX_PARTICLES * 0.14) ? (1.20 + Math.random() * 0.35) : (0.28 + Math.random() * 0.80);
            pData[i * 4 + 3] = Math.random() * 100.0;
        }
        const pBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
        gl.bufferData(gl.ARRAY_BUFFER, pData, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);

        webglReady = true;
        return true;
    }

    function renderSilksongWebGL() {
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
        lastFrameTime = now;

        const editorOpen = !!(window.WORLD_EDITOR && window.WORLD_EDITOR.active);
        if (gfxQuality === 'OFF' || editorOpen) {
            if (webglCanvas) webglCanvas.style.display = 'none';
            return;
        }
        if (!initWebGL2()) return;

        const srcCanvas = document.getElementById('gameCanvas');
        if (!srcCanvas || srcCanvas.width <= 0 || srcCanvas.height <= 0) return;

        if (webglCanvas.style.display !== 'block') webglCanvas.style.display = 'block';

        // Exact 1:1 resolution with CSS container (max 1000x400) -> 4x faster GPU fillrate!
        const targetW = (gfxQuality === 'ULTRA') ? 1000 : 880;
        const targetH = Math.round(targetW / 2.5);
        if (webglCanvas.width !== targetW || webglCanvas.height !== targetH) {
            webglCanvas.width = targetW;
            webglCanvas.height = targetH;
        }

        ensureBloomFBOs(targetW, targetH);
        updateBiomeLerp();
        pollCombatEventsForShockwaves(dt);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        try {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
        } catch (secErr) {
            webglFailed = true;
            webglCanvas.style.display = 'none';
            return;
        }

        gl.bindVertexArray(quadVao);

        // Pass 1: Bright extraction -> Quarter-res FBO A
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboA);
        gl.viewport(0, 0, fboW, fboH);
        gl.useProgram(progBright);
        gl.uniform1i(uBright.uScene, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Pass 2 & 3: Single H+V Separable Gaussian Blur on Quarter-Res FBO
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboB);
        gl.useProgram(progBlur);
        gl.bindTexture(gl.TEXTURE_2D, texA);
        gl.uniform1i(uBlur.uTex, 0);
        gl.uniform2f(uBlur.uDir, 1.6 / fboW, 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        gl.bindFramebuffer(gl.FRAMEBUFFER, fboA);
        gl.bindTexture(gl.TEXTURE_2D, texB);
        gl.uniform2f(uBlur.uDir, 0.0, 1.6 / fboH);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Pass 4: Master Composite -> Screen
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, targetW, targetH);
        gl.useProgram(progComp);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        gl.uniform1i(uComp.uScene, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texA);
        gl.uniform1i(uComp.uBloom, 1);

        const tSec = now * 0.001;
        const cx = (typeof camX !== 'undefined') ? camX : 0;
        const cy = (typeof camY !== 'undefined') ? camY : 0;
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;

        const ov = document.getElementById('overlay');
        const inMenu = !!(ov && ov.style.display !== 'none');
        let pU = 0.5, pV = 0.5, pAct = 0.0;
        if (!inMenu && typeof players !== 'undefined' && players && players[0] && players[0].hp > 0) {
            pU = (players[0].x + (players[0].width || 30) * 0.5 - cx) / gw;
            pV = 1.0 - ((players[0].y + (players[0].height || 50) * 0.5 - cy) / gh);
            pAct = 1.0;
        }

        let chrom = 0.0;
        if (typeof screenShake !== 'undefined' && screenShake && screenShake.timer > 0) {
            chrom = Math.min(1.0, (screenShake.mag || 0) * 0.08);
        }

        gl.uniform1f(uComp.uTime, tSec);
        gl.uniform2f(uComp.uCam, cx, cy);
        gl.uniform2f(uComp.uPlayerUv, pU, pV);
        gl.uniform1f(uComp.uPlayerActive, pAct);
        gl.uniform3fv(uComp.uTint, curBiome.tint);
        gl.uniform3fv(uComp.uShadowTint, curBiome.shadowTint);
        gl.uniform3fv(uComp.uRayColor, curBiome.rayColor);
        gl.uniform3fv(uComp.uMistColor, curBiome.mistColor);
        gl.uniform3fv(uComp.uBloomTint, curBiome.bloomTint);
        gl.uniform1f(uComp.uRayStrength, inMenu ? curBiome.rayStrength * 0.5 : curBiome.rayStrength);
        gl.uniform1f(uComp.uMistStrength, inMenu ? curBiome.mistStrength * 0.45 : curBiome.mistStrength);
        gl.uniform1f(uComp.uBloomStrength, curBiome.bloomStrength);
        gl.uniform1f(uComp.uVignette, curBiome.vignette);
        gl.uniform1f(uComp.uHeatShimmer, curBiome.heatShimmer);
        gl.uniform1f(uComp.uChromatic, chrom);

        for (let s = 0; s < 2; s++) {
            const sw = shockwaves[s];
            const loc = (s === 0) ? uComp.uShock0 : uComp.uShock1;
            if (sw) {
                const prog = sw.age / sw.maxAge;
                gl.uniform4f(loc, sw.u, 1.0 - sw.v, 0.02 + prog * 0.40, (1.0 - prog) * (1.0 - prog) * sw.strength);
            } else {
                gl.uniform4f(loc, 0.5, 0.5, 0.0, 0.0);
            }
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Pass 5: Lightweight GPU Bokeh Particles
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(progPart);
        gl.bindVertexArray(particleVao);
        gl.uniform1f(uPart.uTime, tSec);
        gl.uniform2f(uPart.uCam, cx, cy);
        gl.uniform1f(uPart.uHeat, curBiome.heatShimmer);
        gl.uniform3fv(uPart.uColorA, curBiome.particleA);
        gl.uniform3fv(uPart.uColorB, curBiome.particleB);
        gl.drawArrays(gl.POINTS, 0, (gfxQuality === 'ULTRA') ? MAX_PARTICLES : 55);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
    }
    window.renderSilksongWebGL = renderSilksongWebGL;

    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            updateSilksongSettingsUI();
        });
    }
})();
