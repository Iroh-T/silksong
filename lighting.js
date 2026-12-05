// ============================================================================
// DYNAMIC 2D RAYCASTED SHADOW & LIGHTING ENGINE (v91.0)
// Features:
// - True 2D Ray-Projected Shadows behind solid platforms, walls & ceilings
//   (Light rays illuminate hit surfaces; everything behind occluders falls into shadow!)
// - Real-Time Surface Rim Lighting on platform/wall edges facing light sources
// - Contact drop shadows beneath heroes, enemies & bosses
// - Soft atmospheric bloom around campfires, solid-light weapons, explosions & altars
// ============================================================================

(function() {
    'use strict';

    let lightCanvas = null;
    let lightCtx = null;
    let rayCanvas = null;
    let rayCtx = null;

    function ensureCanvases() {
        let w = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        let h = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        if (!lightCanvas) {
            lightCanvas = document.createElement('canvas');
            lightCtx = lightCanvas.getContext('2d');
        }
        if (!rayCanvas) {
            rayCanvas = document.createElement('canvas');
            rayCtx = rayCanvas.getContext('2d');
        }
        if (lightCanvas.width !== w || lightCanvas.height !== h) {
            lightCanvas.width = w;
            lightCanvas.height = h;
            rayCanvas.width = w;
            rayCanvas.height = h;
        }
        return { lCanvas: lightCanvas, lCtx: lightCtx, rCanvas: rayCanvas, rCtx: rayCtx, w, h };
    }

    // Collect visible solid geometry occluders in screen space
    function getScreenOccluders(mode, cx, cy, gw, gh) {
        let out = [];
        if (typeof platforms === 'undefined' || !Array.isArray(platforms)) return out;
        let curRoom = (mode === 'STORY' && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;

        for (let i = 0; i < platforms.length; i++) {
            let p = platforms[i];
            if (!p || !p.solid || p.canJumpThrough) continue;
            if (mode === 'STORY') {
                if (curRoom === 1 && (p.isRoom2 || p.isRoom3 || p.isRoom4 || p.isRoom5)) continue;
                if (curRoom === 2 && !p.isRoom2) continue;
                if (curRoom === 3 && !p.isRoom3) continue;
                if (curRoom === 4 && !p.isRoom4) continue;
                if (curRoom === 5 && !p.isRoom5) continue;
                if (p.isMireHoleBlock && storyState && storyState.mireLockUnlocked) continue;
            }
            let ph = p.h || 24;
            let sx = p.x - cx;
            let sy = p.y - cy;
            if (sx + p.w < -120 || sx > gw + 120 || sy + ph < -120 || sy > gh + 120) continue;
            out.push({ x: sx, y: sy, w: p.w, h: ph });
        }
        return out;
    }

    // Distance from point (px, py) to segment (x1, y1)-(x2, y2)
    function distToSeg(px, py, x1, y1, x2, y2) {
        let vx = x2 - x1, vy = y2 - y1;
        let wx = px - x1, wy = py - y1;
        let c1 = wx * vx + wy * vy;
        if (c1 <= 0) return Math.hypot(px - x1, py - y1);
        let c2 = vx * vx + vy * vy;
        if (c2 <= c1) return Math.hypot(px - x2, py - y2);
        let b = c1 / c2;
        return Math.hypot(px - (x1 + b * vx), py - (y1 + b * vy));
    }

    // Project shadow polygon away from light (lx, ly) behind a rectangle occluder
    function traceShadowVolumes(targetCtx, lx, ly, radius, occluders, rimList, rimColor) {
        const extrudeLen = radius * 1.45;

        for (let i = 0; i < occluders.length; i++) {
            let o = occluders[i];
            // Quick AABB radius cull
            let nearX = Math.max(o.x, Math.min(lx, o.x + o.w));
            let nearY = Math.max(o.y, Math.min(ly, o.y + o.h));
            let distSq = (lx - nearX) * (lx - nearX) + (ly - nearY) * (ly - nearY);
            if (distSq > radius * radius) continue;

            // Skip if light is strictly inside this solid block
            if (lx > o.x && lx < o.x + o.w && ly > o.y && ly < o.y + o.h) continue;

            // Define 4 edges with outward normals
            const x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
            const edges = [
                { ax: x1, ay: y1, bx: x2, by: y1, nx: 0, ny: -1 }, // Top
                { ax: x2, ay: y1, bx: x2, by: y2, nx: 1, ny: 0 },  // Right
                { ax: x2, ay: y2, bx: x1, by: y2, nx: 0, ny: 1 },  // Bottom
                { ax: x1, ay: y2, bx: x1, by: y1, nx: -1, ny: 0 }  // Left
            ];

            for (let e = 0; e < 4; e++) {
                let ed = edges[e];
                let midX = (ed.ax + ed.bx) * 0.5;
                let midY = (ed.ay + ed.by) * 0.5;
                let toLightX = lx - midX;
                let toLightY = ly - midY;
                let facingDot = toLightX * ed.nx + toLightY * ed.ny;

                if (facingDot > 0) {
                    // --- THIS EDGE IS HIT BY LIGHT RAYS -> BECOMES LIT (RIM HIGHLIGHT)! ---
                    if (rimList && rimColor) {
                        let dEdge = distToSeg(lx, ly, ed.ax, ed.ay, ed.bx, ed.by);
                        if (dEdge < radius * 0.95) {
                            let strength = Math.max(0, 1 - dEdge / (radius * 0.95));
                            rimList.push({
                                ax: ed.ax, ay: ed.ay,
                                bx: ed.bx, by: ed.by,
                                lx: lx, ly: ly,
                                radius: radius,
                                color: rimColor,
                                alpha: Math.min(0.85, strength * strength * 0.9)
                            });
                        }
                    }

                    // --- RAYS CONTINUE PAST THIS EDGE -> EVERYTHING BEHIND BECOMES DARKER (SHADOW)! ---
                    let da = Math.hypot(ed.ax - lx, ed.ay - ly) || 1;
                    let db = Math.hypot(ed.bx - lx, ed.by - ly) || 1;
                    let exA = ed.ax + ((ed.ax - lx) / da) * extrudeLen;
                    let eyA = ed.ay + ((ed.ay - ly) / da) * extrudeLen;
                    let exB = ed.bx + ((ed.bx - lx) / db) * extrudeLen;
                    let eyB = ed.by + ((ed.by - ly) / db) * extrudeLen;

                    // Offset start slightly inward (into the block) so the lit front edge itself stays illuminated!
                    let inX = -ed.nx * 3.5;
                    let inY = -ed.ny * 3.5;

                    targetCtx.beginPath();
                    targetCtx.moveTo(ed.ax + inX, ed.ay + inY);
                    targetCtx.lineTo(ed.bx + inX, ed.by + inY);
                    targetCtx.lineTo(exB, eyB);
                    targetCtx.lineTo(exA, eyA);
                    targetCtx.closePath();
                    targetCtx.fill();
                }
            }
        }
    }

    /**
     * Main dynamic lighting + 2D raycasted shadows render pass.
     * @param {'STORY' | 'ARENA'} mode
     */
    function renderDynamicLighting(mode) {
        if (!ctx || !canvas) return;
        if (window.enableDynamicLighting === false) return;

        // Skip lighting during full-screen blackouts
        if (typeof storyState !== 'undefined' && storyState.active) {
            if (storyState.blackAlpha >= 0.90 || storyState.flashAlpha >= 0.90) return;
        }

        const { lCanvas, lCtx, rCanvas, rCtx, w: gw, h: gh } = ensureCanvases();
        const cx = (typeof camX !== 'undefined') ? camX : 0;
        const cy = (typeof camY !== 'undefined') ? camY : 0;
        const now = Date.now();
        const flicker = Math.sin(now * 0.009) * 6 + Math.cos(now * 0.021) * 3;

        // 1. Rich Atmospheric Ambient Darkness (balanced so shadows pop clearly without hiding geometry)
        let ambientDarkness = 'rgba(6, 10, 22, 0.24)';

        if (mode === 'STORY' && typeof storyState !== 'undefined') {
            if (storyState.currentRoom === 5 || cy >= 4500) {
                ambientDarkness = 'rgba(3, 6, 16, 0.30)';
            } else if (storyState.currentRoom === 3 || storyState.currentRoom === 4 || cy >= 3200) {
                ambientDarkness = 'rgba(4, 9, 18, 0.28)';
            } else if (storyState.currentRoom === 2 || cy >= 1980) {
                ambientDarkness = 'rgba(5, 6, 16, 0.34)';
            } else if (cy >= 880) {
                ambientDarkness = 'rgba(5, 6, 16, 0.32)';
            } else if (cy >= 400) {
                ambientDarkness = 'rgba(7, 6, 18, 0.30)';
            } else if (cx >= 3600) {
                ambientDarkness = 'rgba(5, 12, 26, 0.22)';
            } else {
                ambientDarkness = 'rgba(6, 11, 24, 0.22)';
            }
            if (storyState.flashAlpha > 0) {
                let red = Math.min(1, storyState.flashAlpha);
                ambientDarkness = `rgba(6, 8, 18, ${(1 - red) * 0.22})`;
            }
        } else {
            if (window.isFireBossMode) {
                ambientDarkness = 'rgba(20, 6, 4, 0.26)';
            } else if (typeof secretMode !== 'undefined' && secretMode) {
                ambientDarkness = 'rgba(8, 3, 14, 0.38)';
            } else if (typeof boss !== 'undefined' && boss && boss.phase === 3) {
                ambientDarkness = 'rgba(12, 6, 16, 0.28)';
            } else {
                ambientDarkness = 'rgba(10, 8, 14, 0.20)';
            }
        }

        // 2. Collect Lights
        const lights = [];
        function addLight(worldX, worldY, radius, intensity, bloomRgba, bloomMidRgba, castShadow, rimColor) {
            let sx = worldX - cx;
            let sy = worldY - cy;
            if (sx < -radius || sx > gw + radius || sy < -radius || sy > gh + radius) return;
            lights.push({
                x: sx,
                y: sy,
                radius: Math.max(16, radius),
                intensity: Math.min(1.0, Math.max(0.1, intensity)),
                bloom: bloomRgba,
                bloomMid: bloomMidRgba,
                castShadow: !!castShadow,
                rimColor: rimColor || null
            });
        }

        // --------------------------------------------------------------------
        // 3. World Light Sources (Campfires, Altar, Lanterns, Portals)
        // --------------------------------------------------------------------
        if (mode === 'STORY') {
            let b1x = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.BENCH_X : 3600;
            let b1y = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.FLOOR - 14 : 336;
            addLight(b1x, b1y, 260 + flicker * 0.6, 0.92, 'rgba(255, 185, 75, 0.28)', 'rgba(245, 158, 11, 0.08)', true, '#fbbf24');

            let b2x = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.BENCH_2_X : 1450;
            let b2y = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.BENCH_2_Y - 14 : 836;
            addLight(b2x, b2y, 260 + flicker * 0.6, 0.92, 'rgba(255, 185, 75, 0.28)', 'rgba(245, 158, 11, 0.08)', true, '#fbbf24');

            if (typeof storyState !== 'undefined' && storyState.mireArenaCleared) {
                let b3x = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.BENCH_3_X : 1520;
                let b3y = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.BENCH_3_Y - 14 : 3926;
                addLight(b3x, b3y, 260 + flicker * 0.6, 0.92, 'rgba(255, 185, 75, 0.28)', 'rgba(245, 158, 11, 0.08)', true, '#fbbf24');
            }

            if (typeof storyState !== 'undefined' && !storyState.mireBossDefeated) {
                addLight(3040, 3485, 210 + flicker * 0.4, 0.80, 'rgba(250, 204, 21, 0.25)', 'rgba(245, 158, 11, 0.07)', true, '#fde047');
            }

            let altarX = (typeof STORY_CONFIG !== 'undefined') ? STORY_CONFIG.ALTAR_X : 2000;
            let altarPulse = Math.sin(now * 0.005) * 10;
            addLight(altarX, 332, 210 + altarPulse, 0.80, 'rgba(192, 132, 252, 0.24)', 'rgba(168, 85, 247, 0.07)', true, '#c084fc');

            if (typeof storyState !== 'undefined') {
                let chestPulse = Math.sin(now * 0.006) * 8;
                addLight(7200, 775, 200 + chestPulse, 0.80, 'rgba(56, 189, 248, 0.25)', 'rgba(14, 165, 233, 0.07)', true, '#38bdf8');
                if (storyState.bluePowerUnlocked) {
                    addLight(7520, 760, 210 + Math.sin(now * 0.008) * 10, 0.82, 'rgba(56, 189, 248, 0.26)', 'rgba(168, 85, 247, 0.09)', true, '#60a5fa');
                }
                if (storyState.guardian) {
                    addLight(storyState.guardian.x + 23, storyState.guardian.y + 25, 160, 0.75, 'rgba(45, 212, 191, 0.24)', 'rgba(13, 148, 136, 0.06)', false, '#2dd4bf');
                }
                if (storyState.mireBoss) {
                    let mb = storyState.mireBoss;
                    addLight(mb.x + (mb.w || 48) / 2, mb.y + (mb.h || 64) / 2, 190, 0.72, 'rgba(236, 72, 153, 0.22)', 'rgba(168, 85, 247, 0.07)', true, '#ec4899');
                }
                if (storyState.sporeSpitters) {
                    for (let sp of storyState.sporeSpitters) {
                        if (sp.hp > 0) addLight(sp.x + 16, sp.y + 16, 70, 0.50, 'rgba(163, 230, 53, 0.18)', 'rgba(101, 163, 13, 0.04)', false);
                    }
                }
            }
        }

        // --------------------------------------------------------------------
        // 4. Heroes (Main Raycasting Light Source!) & Weapon Strikes
        // --------------------------------------------------------------------
        if (typeof players !== 'undefined' && players) {
            for (let idx = 0; idx < players.length; idx++) {
                let p = players[idx];
                if (!p || p.hp <= 0 || p.isDowned) continue;

                let px = p.x + p.width / 2;
                let py = p.y + p.height / 2;

                let auraRadius = (idx === 0) ? 210 : 120;
                let auraIntensity = (idx === 0) ? 0.90 : 0.65;
                let auraBloom = 'rgba(56, 189, 248, 0.20)';
                let auraMid = 'rgba(56, 189, 248, 0.05)';
                let rimCol = '#38bdf8';

                if (p.type === 'WATER' && p.stance === 'DEMON') {
                    auraBloom = 'rgba(192, 38, 211, 0.24)'; auraMid = 'rgba(168, 85, 247, 0.06)'; rimCol = '#c084fc';
                } else if (p.type === 'EARTH') {
                    auraBloom = 'rgba(74, 222, 128, 0.20)'; auraMid = 'rgba(34, 197, 94, 0.05)'; rimCol = '#4ade80';
                } else if (p.type === 'AIR') {
                    auraBloom = 'rgba(250, 204, 21, 0.18)'; auraMid = 'rgba(234, 179, 8, 0.05)'; rimCol = '#fde047';
                } else if (p.type === 'FIRE' || p.type === 'FIRE_HALBERD') {
                    auraRadius = (idx === 0) ? 235 : 140;
                    auraBloom = 'rgba(249, 115, 22, 0.26)'; auraMid = 'rgba(239, 68, 68, 0.06)'; rimCol = '#fb923c';
                }

                // Lead hero casts real raycasted shadows + lights up nearby ledges!
                addLight(px, py, auraRadius, auraIntensity, auraBloom, auraMid, idx === 0, rimCol);

                if (p.attackTimer > 0) {
                    let atkX = px + (p.facingRight ? 36 : -36);
                    let atkY = py;
                    if (p.attackType === 'DOWN') { atkX = px; atkY = py + 32; }
                    else if (p.attackType === 'UP') { atkX = px; atkY = py - 32; }
                    addLight(atkX, atkY, 145, 0.85, 'rgba(224, 242, 254, 0.40)', 'rgba(56, 189, 248, 0.12)', true, rimCol);
                }
                if (p.isHealing) {
                    addLight(px, py, 165 + Math.sin(now * 0.02) * 10, 0.82, 'rgba(56, 189, 248, 0.34)', 'rgba(14, 165, 233, 0.10)', true, '#7dd3fc');
                }
                if (p.lightCharge > 0 || (p.stance === 'LIGHT' && p.type === 'WATER' && p.isParrying)) {
                    addLight(px, py, 160, 0.85, 'rgba(255, 255, 255, 0.38)', 'rgba(56, 189, 248, 0.14)', false, '#e0f2fe');
                }
                if (p.waterDropActive && p.waterDrop) {
                    addLight(p.waterDrop.x, p.waterDrop.y, 115, 0.72, 'rgba(56, 189, 248, 0.32)', 'rgba(14, 165, 233, 0.09)', false, '#38bdf8');
                }
            }
        }

        // --------------------------------------------------------------------
        // 5. Bosses & Explosions (Explosions cast dramatic flash shadows!)
        // --------------------------------------------------------------------
        if (typeof boss !== 'undefined' && boss && boss.hp > 0 && !boss.state.startsWith("CINEMATIC")) {
            let bx = boss.x + boss.width / 2;
            let by = boss.y + boss.height / 2;
            if (window.isFireBossMode) {
                addLight(bx, by, 260 + flicker, 0.85, 'rgba(251, 146, 60, 0.30)', 'rgba(239, 68, 68, 0.09)', true, '#fb923c');
            } else if (typeof secretMode !== 'undefined' && secretMode) {
                addLight(bx, by, 195 + Math.sin(now * 0.01) * 10, 0.78, 'rgba(216, 180, 254, 0.26)', 'rgba(168, 85, 247, 0.07)', true, '#c084fc');
            } else if (boss.phase === 3) {
                addLight(bx, by, 175, 0.70, 'rgba(248, 113, 113, 0.24)', 'rgba(220, 38, 38, 0.06)', true, '#f87171');
            } else {
                addLight(bx, by, 130, 0.55, 'rgba(254, 240, 138, 0.14)', 'rgba(234, 179, 8, 0.03)', false);
            }
        }

        if (typeof voidExplosions !== 'undefined' && voidExplosions) {
            for (let exp of voidExplosions) {
                let expRadius = Math.max(90, (exp.r || 36) * 2.4);
                let bCol = exp.isWhite ? 'rgba(255, 255, 255, 0.42)' : (exp.isOrange ? 'rgba(249, 115, 22, 0.38)' : 'rgba(168, 85, 247, 0.34)');
                let rCol = exp.isOrange ? '#fb923c' : (exp.isWhite ? '#e0f2fe' : '#c084fc');
                addLight(exp.x, exp.y, expRadius, 0.90, bCol, 'rgba(0,0,0,0)', true, rCol);
            }
        }

        // --------------------------------------------------------------------
        // 6. PASS 1: RAYCASTED SHADOWED LIGHTMAP + LIT EDGE COLLECTION
        // --------------------------------------------------------------------
        const occluders = getScreenOccluders(mode, cx, cy, gw, gh);
        const rimHighlights = [];

        lCtx.globalCompositeOperation = 'source-over';
        lCtx.clearRect(0, 0, gw, gh);
        lCtx.fillStyle = ambientDarkness;
        lCtx.fillRect(0, 0, gw, gh);

        // Soft cast shadow pass directly into the darkness mask for strong shadow presence
        let shadowCastersProcessed = 0;
        for (let l of lights) {
            if (l.castShadow && occluders.length > 0 && shadowCastersProcessed < 6) {
                shadowCastersProcessed++;

                // 6A. Render this light's ray-occluded illumination onto rayCanvas
                rCtx.globalCompositeOperation = 'source-over';
                rCtx.clearRect(0, 0, gw, gh);
                let grad = rCtx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
                grad.addColorStop(0, `rgba(0, 0, 0, ${l.intensity})`);
                grad.addColorStop(0.45, `rgba(0, 0, 0, ${l.intensity * 0.55})`);
                grad.addColorStop(0.80, `rgba(0, 0, 0, ${l.intensity * 0.18})`);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                rCtx.fillStyle = grad;
                rCtx.beginPath();
                rCtx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
                rCtx.fill();

                // Cut out exact ray-projected shadow polygons behind solid geometry!
                rCtx.globalCompositeOperation = 'destination-out';
                rCtx.fillStyle = 'rgba(0, 0, 0, 1)';
                traceShadowVolumes(rCtx, l.x, l.y, l.radius, occluders, rimHighlights, l.rimColor);

                // Subtract the un-shadowed light cone from the ambient darkness mask
                lCtx.globalCompositeOperation = 'destination-out';
                lCtx.drawImage(rCanvas, 0, 0);

                // Add subtle extra dark shadow cone behind nearby occluders so cast shadows are visibly darker!
                lCtx.save();
                lCtx.globalCompositeOperation = 'source-over';
                lCtx.beginPath();
                lCtx.arc(l.x, l.y, l.radius * 1.15, 0, Math.PI * 2);
                lCtx.clip();
                lCtx.fillStyle = 'rgba(2, 4, 12, 0.18)';
                traceShadowVolumes(lCtx, l.x, l.y, l.radius * 1.15, occluders, null, null);
                lCtx.restore();
            } else {
                // Fast unshadowed soft light cutout for minor lights
                lCtx.globalCompositeOperation = 'destination-out';
                let grad = lCtx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
                grad.addColorStop(0, `rgba(0, 0, 0, ${l.intensity})`);
                grad.addColorStop(0.45, `rgba(0, 0, 0, ${l.intensity * 0.45})`);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                lCtx.fillStyle = grad;
                lCtx.beginPath();
                lCtx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
                lCtx.fill();
            }
        }

        // --------------------------------------------------------------------
        // 7. Composite Darkness & Raycasted Shadows onto Main Canvas
        // --------------------------------------------------------------------
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(lCanvas, 0, 0, gw, gh);

        // --------------------------------------------------------------------
        // 8. PASS 2: LIT SURFACE RIM HIGHLIGHTS ("врезаются лучи -> освещено")
        // --------------------------------------------------------------------
        if (rimHighlights.length > 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (let rim of rimHighlights) {
                let lg = ctx.createRadialGradient(rim.lx, rim.ly, 0, rim.lx, rim.ly, rim.radius);
                lg.addColorStop(0, rim.color);
                lg.addColorStop(0.7, rim.color);
                lg.addColorStop(1, 'rgba(0, 0, 0, 0)');

                ctx.globalAlpha = rim.alpha * 0.65;
                ctx.strokeStyle = lg;
                ctx.lineWidth = 3.2;
                ctx.beginPath();
                ctx.moveTo(rim.ax, rim.ay);
                ctx.lineTo(rim.bx, rim.by);
                ctx.stroke();

                // Crisp bright core edge line
                ctx.globalAlpha = rim.alpha * 0.45;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(rim.ax, rim.ay);
                ctx.lineTo(rim.bx, rim.by);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

        // --------------------------------------------------------------------
        // 9. PASS 3: Delicate Colored Bloom
        // --------------------------------------------------------------------
        ctx.globalCompositeOperation = 'lighter';
        for (let l of lights) {
            if (!l.bloom) continue;
            let bloomR = l.radius * 0.72;
            let bGrad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, bloomR);
            bGrad.addColorStop(0, l.bloom);
            bGrad.addColorStop(0.45, l.bloomMid || 'rgba(0,0,0,0)');
            bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = bGrad;
            ctx.beginPath();
            ctx.arc(l.x, l.y, bloomR, 0, Math.PI * 2);
            ctx.fill();
        }

        // --------------------------------------------------------------------
        // 10. Ground Contact Shadows under Heroes & Bosses (Depth Anchoring)
        // --------------------------------------------------------------------
        ctx.globalCompositeOperation = 'source-over';
        if (typeof players !== 'undefined' && players) {
            for (let p of players) {
                if (!p || p.hp <= 0 || p.isDowned) continue;
                let footX = (p.x + p.width / 2) - cx;
                let footY = (p.y + p.height) - cy;
                if (footX < -40 || footX > gw + 40 || footY < -40 || footY > gh + 40) continue;
                if (p.onGround) {
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
                    ctx.beginPath();
                    ctx.ellipse(footX, footY + 1, p.width * 0.65, 4.5, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        if (typeof boss !== 'undefined' && boss && boss.hp > 0 && mode === 'ARENA') {
            let bFootX = (boss.x + boss.width / 2) - cx;
            let bFootY = (boss.y + boss.height) - cy;
            let distFloor = Math.max(0, ((typeof FLOOR !== 'undefined' ? FLOOR : 350) - (boss.y + boss.height)));
            if (distFloor < 160) {
                let sScale = Math.max(0.25, 1 - distFloor / 160);
                ctx.fillStyle = `rgba(0, 0, 0, ${0.48 * sScale})`;
                ctx.beginPath();
                ctx.ellipse(bFootX, ((typeof FLOOR !== 'undefined' ? FLOOR : 350) - cy) + 2, boss.width * 0.72 * sScale, 6 * sScale, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    window.renderDynamicLighting = renderDynamicLighting;
})();
