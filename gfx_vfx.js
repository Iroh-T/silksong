// =============================================================================
// SILKSONG v91.0: HIGH-RES TEXTURES, PHYSICS IMPACT PARTICLES & SURFACE DECALS
// Built for Timur (РЫБа) & Yaroslav
// =============================================================================

(function() {
    'use strict';

    // =========================================================================
    // 1. HIGH-RESOLUTION PROCEDURAL TEXTURE BANK (256x256 Seamless Patterns)
    // =========================================================================
    const GFX = {
        ready: false,
        canvases: {},
        patterns: {},
        particles: [],      // Physics-driven impact sparks, stone chips, embers, droplets
        decals: [],         // Persistent blast craters, scorch marks, slash scars, cracks
        MAX_PARTICLES: 260,
        MAX_DECALS: 120
    };

    // Deterministic pseudo-random for crisp consistent stone grain
    function mulberry32(seed) {
        let a = seed >>> 0;
        return function() {
            a |= 0; a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function createOffscreen(w, h) {
        let c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    }

    function bakeTextures() {
        if (GFX.ready) return;
        const S = 256;

        // --- A. ROCK SLATE (Cavern Platforms, Floors & Cliffs) ---
        {
            let c = createOffscreen(S, S);
            let g = c.getContext('2d');
            let rng = mulberry32(101);

            g.fillStyle = '#101826';
            g.fillRect(0, 0, S, S);

            // Layered horizontal sedimentary stone strata
            for (let y = 0; y < S; y += 8) {
                let shade = 14 + Math.floor(rng() * 16);
                g.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 20})`;
                g.fillRect(0, y, S, 6 + rng() * 6);
            }

            // Chiseled irregular stone slabs with bevel highlights & deep mortar crevices
            for (let row = 0; row < 8; row++) {
                let ry = row * 32;
                let x = (row % 2 === 0) ? 0 : -24;
                while (x < S + 32) {
                    let bw = 44 + Math.floor(rng() * 44);
                    let bh = 28 + Math.floor(rng() * 6);
                    let base = 18 + Math.floor(rng() * 18);

                    // Slab body
                    let grad = g.createLinearGradient(x, ry, x, ry + bh);
                    grad.addColorStop(0, `rgb(${base + 14}, ${base + 24}, ${base + 38})`);
                    grad.addColorStop(0.5, `rgb(${base + 4}, ${base + 12}, ${base + 24})`);
                    grad.addColorStop(1, `rgb(${Math.max(5, base - 8)}, ${Math.max(8, base - 2)}, ${base + 8})`);
                    g.fillStyle = grad;
                    g.fillRect(x + 1, ry + 1, bw - 2, bh - 2);

                    // Top specular bevel
                    g.fillStyle = 'rgba(148, 197, 255, 0.08)';
                    g.fillRect(x + 2, ry + 1, bw - 4, 2);

                    // Deep crevice seam
                    g.strokeStyle = 'rgba(2, 6, 14, 0.85)';
                    g.lineWidth = 1.5;
                    g.strokeRect(x + 0.5, ry + 0.5, bw - 1, bh - 1);

                    // Micro-cracks inside rock
                    if (rng() < 0.45) {
                        g.strokeStyle = 'rgba(4, 8, 18, 0.55)';
                        g.lineWidth = 1;
                        let cx = x + 8 + rng() * (bw - 16);
                        let cy = ry + 4 + rng() * (bh - 10);
                        g.beginPath();
                        g.moveTo(cx, cy);
                        g.lineTo(cx + (rng() - 0.5) * 14, cy + rng() * 10);
                        g.lineTo(cx + (rng() - 0.5) * 18, cy + 4 + rng() * 12);
                        g.stroke();
                    }
                    x += bw;
                }
            }

            // Fine mineral grain & wet stone speckles
            for (let i = 0; i < 1600; i++) {
                let px = Math.floor(rng() * S);
                let py = Math.floor(rng() * S);
                let light = rng() > 0.55;
                g.fillStyle = light ? `rgba(186, 230, 253, ${0.03 + rng() * 0.06})` : `rgba(2, 6, 16, ${0.15 + rng() * 0.25})`;
                g.fillRect(px, py, 1 + (rng() > 0.8 ? 1 : 0), 1);
            }
            GFX.canvases.rockSlate = c;
        }

        // --- B. MOSSY STONE (Forest Ledges, Overgrown Platforms & Mire Ground) ---
        {
            let c = createOffscreen(S, S);
            let g = c.getContext('2d');
            let rng = mulberry32(202);

            g.drawImage(GFX.canvases.rockSlate, 0, 0);

            // Damp dark earth & moss patches woven into rock seams
            for (let i = 0; i < 65; i++) {
                let mx = rng() * S;
                let my = rng() * S;
                let mr = 6 + rng() * 18;
                let mg = g.createRadialGradient(mx, my, 1, mx, my, mr);
                mg.addColorStop(0, 'rgba(22, 101, 52, 0.42)');
                mg.addColorStop(0.6, 'rgba(20, 83, 45, 0.20)');
                mg.addColorStop(1, 'rgba(20, 83, 45, 0)');
                g.fillStyle = mg;
                g.beginPath();
                g.arc(mx, my, mr, 0, Math.PI * 2);
                g.fill();
            }

            // Subtle emerald moss fibers & lichen highlights
            for (let i = 0; i < 550; i++) {
                let fx = rng() * S;
                let fy = rng() * S;
                g.fillStyle = rng() > 0.5 ? 'rgba(52, 211, 153, 0.14)' : 'rgba(16, 185, 129, 0.10)';
                g.fillRect(fx, fy, 2, 1);
            }
            GFX.canvases.mossStone = c;
        }

        // --- C. OBSIDIAN MASONRY WALL (Dungeon Walls, Pillars & Ceilings) ---
        {
            let c = createOffscreen(S, S);
            let g = c.getContext('2d');
            let rng = mulberry32(303);

            g.fillStyle = '#070b14';
            g.fillRect(0, 0, S, S);

            // Deep gothic dungeon stone blocks
            const rowH = 32;
            const colW = 64;
            for (let r = 0; r < S / rowH; r++) {
                let offset = (r % 2 === 0) ? 0 : colW / 2;
                for (let col = -1; col <= S / colW; col++) {
                    let bx = col * colW + offset;
                    let by = r * rowH;
                    let v = 10 + Math.floor(rng() * 14);
                    let grad = g.createLinearGradient(bx, by, bx + colW, by + rowH);
                    grad.addColorStop(0, `rgb(${v + 12}, ${v + 18}, ${v + 30})`);
                    grad.addColorStop(1, `rgb(${v}, ${v + 4}, ${v + 12})`);
                    g.fillStyle = grad;
                    g.fillRect(bx + 1.5, by + 1.5, colW - 3, rowH - 3);

                    // Chiseled edge highlight
                    g.strokeStyle = 'rgba(100, 150, 220, 0.12)';
                    g.lineWidth = 1;
                    g.beginPath();
                    g.moveTo(bx + 2, by + rowH - 2);
                    g.lineTo(bx + 2, by + 2);
                    g.lineTo(bx + colW - 2, by + 2);
                    g.stroke();

                    // Deep recessed shadow on bottom-right
                    g.strokeStyle = 'rgba(0, 0, 0, 0.75)';
                    g.beginPath();
                    g.moveTo(bx + colW - 2, by + 2);
                    g.lineTo(bx + colW - 2, by + rowH - 2);
                    g.lineTo(bx + 2, by + rowH - 2);
                    g.stroke();
                }
            }

            // Weathering grain
            for (let i = 0; i < 1200; i++) {
                g.fillStyle = rng() > 0.5 ? 'rgba(200, 225, 255, 0.04)' : 'rgba(0, 0, 0, 0.25)';
                g.fillRect(rng() * S, rng() * S, 1.5, 1.5);
            }
            GFX.canvases.obsidianWall = c;
        }

        // --- D. ANCIENT TEMPLE ARENA STONE (Boss Arenas & Sanctuaries) ---
        {
            let c = createOffscreen(S, S);
            let g = c.getContext('2d');
            let rng = mulberry32(404);

            g.fillStyle = '#111622';
            g.fillRect(0, 0, S, S);

            // Large polished carved temple tiles
            for (let y = 0; y < S; y += 64) {
                for (let x = 0; x < S; x += 64) {
                    let v = 18 + Math.floor(rng() * 14);
                    g.fillStyle = `rgb(${v}, ${v + 5}, ${v + 16})`;
                    g.fillRect(x + 2, y + 2, 60, 60);

                    // Subtle inner carved border
                    g.strokeStyle = 'rgba(148, 163, 184, 0.10)';
                    g.lineWidth = 1;
                    g.strokeRect(x + 7, y + 7, 50, 50);

                    // Dark tile gap
                    g.strokeStyle = 'rgba(2, 6, 14, 0.85)';
                    g.lineWidth = 2;
                    g.strokeRect(x + 1, y + 1, 62, 62);
                }
            }

            // Cracks & fine marble sheen
            for (let i = 0; i < 16; i++) {
                let sx = rng() * S, sy = rng() * S;
                g.strokeStyle = 'rgba(0, 0, 0, 0.45)';
                g.lineWidth = 1.2;
                g.beginPath();
                g.moveTo(sx, sy);
                for (let k = 0; k < 4; k++) {
                    sx += (rng() - 0.5) * 24;
                    sy += (rng() - 0.5) * 24;
                    g.lineTo(sx, sy);
                }
                g.stroke();
            }
            for (let i = 0; i < 900; i++) {
                g.fillStyle = rng() > 0.6 ? 'rgba(226, 232, 240, 0.045)' : 'rgba(2, 6, 14, 0.16)';
                g.fillRect(rng() * S, rng() * S, 1.5, 1.5);
            }
            GFX.canvases.arenaStone = c;
        }

        GFX.ready = true;
    }

    function getPattern(targetCtx, key) {
        if (!targetCtx) return null;
        if (!GFX.ready) bakeTextures();
        if (!GFX.canvases[key]) return null;
        if (!GFX.patterns[key]) {
            GFX.patterns[key] = targetCtx.createPattern(GFX.canvases[key], 'repeat');
        }
        return GFX.patterns[key];
    }

    // =========================================================================
    // 2. ENVIRONMENT-INTERACTIVE PHYSICS IMPACT PARTICLES
    // Collide with platforms/walls/floor, bounce with friction, react to wind & water!
    // =========================================================================
    function spawnImpactParticles(x, y, opts) {
        let o = opts || {};
        let count = o.count || 14;
        let color = o.color || '#38bdf8';
        let coreColor = o.coreColor || '#ffffff';
        let dirX = o.dirX || 0;      // bias direction (e.g. knockback away from attacker)
        let dirY = o.dirY !== undefined ? o.dirY : -1.5;
        let speed = o.speed || 5.2;
        let gravity = o.gravity !== undefined ? o.gravity : 0.28;
        let size = o.size || 2.8;
        let glow = o.glow !== false;
        let kind = o.kind || 'spark'; // 'spark' | 'chip' | 'droplet' | 'ember'

        for (let i = 0; i < count; i++) {
            if (GFX.particles.length >= GFX.MAX_PARTICLES) {
                GFX.particles.shift();
            }
            let ang = Math.random() * Math.PI * 2;
            let spd = (0.35 + Math.random() * 0.9) * speed;
            let vx = Math.cos(ang) * spd + dirX * (0.6 + Math.random() * 0.6);
            let vy = Math.sin(ang) * spd + dirY * (0.5 + Math.random() * 0.6);

            GFX.particles.push({
                x: x + (Math.random() - 0.5) * 8,
                y: y + (Math.random() - 0.5) * 8,
                prevX: x,
                prevY: y,
                vx: vx,
                vy: vy,
                gravity: gravity,
                size: size * (0.65 + Math.random() * 0.7),
                color: color,
                coreColor: coreColor,
                glow: glow,
                kind: kind,
                restitution: kind === 'chip' ? 0.35 : (kind === 'droplet' ? 0.15 : 0.52),
                life: 32 + Math.floor(Math.random() * 38),
                maxLife: 70,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.35,
                bounces: 0,
                settled: false
            });
        }

        // React to Story Grass nearby!
        if (typeof applyPhysicsPushToLeaves === 'function') {
            applyPhysicsPushToLeaves(x, y, Math.min(18, count));
        }
        if (typeof storyState !== 'undefined' && storyState && storyState.active && storyState.grassBlades) {
            for (let b of storyState.grassBlades) {
                if (b.cut) continue;
                let dx = b.x - x;
                let dy = (b.y || 350) - y;
                if (Math.abs(dx) < 65 && Math.abs(dy) < 55) {
                    b.vel = (b.vel || 0) + (dx >= 0 ? 1 : -1) * 0.32;
                }
            }
        }
    }

    function updatePhysicsParticles() {
        // Auto-watch voidExplosions to spawn impact particles + blast craters automatically!
        if (typeof voidExplosions !== 'undefined' && Array.isArray(voidExplosions)) {
            for (let exp of voidExplosions) {
                if (!exp._vfxProcessed) {
                    exp._vfxProcessed = true;
                    let col = exp.isOrange ? '#f97316' : (exp.isWhite ? '#38bdf8' : '#a855f7');
                    let rad = exp.r || 42;
                    spawnImpactParticles(exp.x, exp.y, {
                        count: Math.min(28, Math.max(12, Math.round(rad * 0.38))),
                        color: col,
                        coreColor: '#ffffff',
                        speed: Math.min(9, 4 + rad * 0.045),
                        dirY: -2.4,
                        kind: exp.isOrange ? 'ember' : 'spark'
                    });
                    // Stone debris flying from blast
                    spawnImpactParticles(exp.x, exp.y, {
                        count: 7,
                        color: '#475569',
                        coreColor: '#94a3b8',
                        speed: 4.5,
                        dirY: -3.2,
                        gravity: 0.36,
                        size: 3.4,
                        glow: false,
                        kind: 'chip'
                    });
                    // Leave a persistent explosion scorch mark & cracks on nearest surface!
                    spawnSurfaceDecal(exp.x, exp.y, 'explosion', {
                        radius: Math.max(24, Math.min(82, rad * 0.95)),
                        color: col
                    });
                }
            }
        }

        if (GFX.particles.length === 0) return;

        let activePlats = (typeof platforms !== 'undefined' && Array.isArray(platforms)) ? platforms : [];
        let isStory = !!(typeof window !== 'undefined' && window.isStoryMode);
        let curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;
        let floorY = (typeof FLOOR !== 'undefined') ? FLOOR : 350;

        // Global wind influence (Boss / Arena wind pushes particles!)
        let windX = 0, windY = 0;
        if (typeof globalWindMode !== 'undefined') {
            if (globalWindMode === 'LEFT') windX = -0.22;
            else if (globalWindMode === 'RIGHT') windX = 0.22;
            else if (globalWindMode === 'UP') windY = -0.18;
            else if (globalWindMode === 'DOWN') windY = 0.22;
        }

        for (let i = GFX.particles.length - 1; i >= 0; i--) {
            let pt = GFX.particles[i];
            pt.life--;
            if (pt.life <= 0) {
                GFX.particles.splice(i, 1);
                continue;
            }

            pt.prevX = pt.x;
            pt.prevY = pt.y;

            if (!pt.settled) {
                pt.vx = pt.vx * 0.985 + windX;
                pt.vy = pt.vy * 0.992 + pt.gravity + windY;
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.rot += pt.vRot;

                // 1. Water Pond Splash Interaction (Story Mode)
                if (isStory && curRoom === 1 && typeof STORY_CONFIG !== 'undefined') {
                    if (pt.x >= STORY_CONFIG.POND_X1 && pt.x <= STORY_CONFIG.POND_X2 && pt.prevY < 362 && pt.y >= 362) {
                        // Create real water ripple when hot spark or chip falls into the pond!
                        if (typeof storyState !== 'undefined' && storyState.waterRipples) {
                            storyState.waterRipples.push({ x: pt.x, y: 364, r: 3, maxR: 18 + Math.random() * 12, alpha: 0.7 });
                        }
                        pt.vy *= 0.2;
                        pt.vx *= 0.35;
                        pt.life = Math.min(pt.life, 10);
                        continue;
                    }
                }

                // 2. Non-story Arena Floor Collision
                if (!isStory && pt.y >= floorY - 1 && pt.vy > 0) {
                    pt.y = floorY - 1;
                    pt.vy = -pt.vy * pt.restitution;
                    pt.vx *= 0.72;
                    pt.bounces++;
                    if (Math.abs(pt.vy) < 0.75 || pt.bounces >= 3) {
                        pt.vy = 0;
                        pt.vx *= 0.5;
                        if (Math.abs(pt.vx) < 0.15) pt.settled = true;
                    }
                }

                // 3. Real Platform & Wall Collisions (Bounce, Ricochet & Rest!)
                for (let j = 0; j < activePlats.length; j++) {
                    let pl = activePlats[j];
                    if (!pl || (!pl.solid && !pl.canJumpThrough)) continue;
                    if (isStory) {
                        if (curRoom === 1 && (pl.isRoom2 || pl.isRoom3 || pl.isRoom4 || pl.isRoom5)) continue;
                        if (curRoom === 2 && !pl.isRoom2) continue;
                        if (curRoom === 3 && !pl.isRoom3) continue;
                        if (curRoom === 4 && !pl.isRoom4) continue;
                        if (curRoom === 5 && !pl.isRoom5) continue;
                    }
                    let ph = pl.h || 24;
                    if (pt.x >= pl.x && pt.x <= pl.x + pl.w && pt.y >= pl.y && pt.y <= pl.y + ph) {
                        // Top surface landing / bounce
                        if (pt.prevY <= pl.y + 4 && pt.vy >= 0) {
                            pt.y = pl.y - 0.5;
                            pt.vy = -pt.vy * pt.restitution;
                            pt.vx *= 0.74;
                            pt.vRot *= 0.6;
                            pt.bounces++;
                            if (Math.abs(pt.vy) < 0.7 || pt.bounces >= 3) {
                                pt.vy = 0;
                                if (Math.abs(pt.vx) < 0.18) pt.settled = true;
                            }
                        } else if (pl.solid) {
                            // Bottom ceiling hit
                            if (pt.prevY >= pl.y + ph - 4 && pt.vy < 0) {
                                pt.y = pl.y + ph + 1;
                                pt.vy = -pt.vy * 0.45;
                            } else if (pt.prevX <= pl.x + 4 && pt.vx > 0) {
                                // Left side wall ricochet
                                pt.x = pl.x - 1;
                                pt.vx = -pt.vx * 0.58;
                            } else if (pt.prevX >= pl.x + pl.w - 4 && pt.vx < 0) {
                                // Right side wall ricochet
                                pt.x = pl.x + pl.w + 1;
                                pt.vx = -pt.vx * 0.58;
                            }
                        }
                        break;
                    }
                }
            } else {
                // Settled ember / chip slowly cools & fades
                pt.vx *= 0.85;
            }
        }
    }

    function drawPhysicsParticles(targetCtx) {
        if (!targetCtx || GFX.particles.length === 0) return;
        let cx = (typeof camX !== 'undefined') ? camX : 0;
        let cy = (typeof camY !== 'undefined') ? camY : 0;
        let gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        let gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;

        targetCtx.save();
        for (let pt of GFX.particles) {
            if (pt.x < cx - 30 || pt.x > cx + gw + 30 || pt.y < cy - 30 || pt.y > cy + gh + 30) continue;
            let alpha = Math.min(1, pt.life / 18);

            if (pt.kind === 'spark' || pt.kind === 'ember') {
                // Motion-streaked glowing spark (like Dead Cells / Hollow Knight hit sparks!)
                targetCtx.globalAlpha = alpha;
                if (pt.glow) {
                    targetCtx.shadowColor = pt.color;
                    targetCtx.shadowBlur = pt.settled ? 6 : 10;
                }
                targetCtx.strokeStyle = pt.color;
                targetCtx.lineWidth = pt.size;
                targetCtx.lineCap = 'round';
                targetCtx.beginPath();
                let tailX = pt.settled ? pt.x : pt.x - pt.vx * 2.1;
                let tailY = pt.settled ? pt.y : pt.y - pt.vy * 2.1;
                targetCtx.moveTo(tailX, tailY);
                targetCtx.lineTo(pt.x, pt.y);
                targetCtx.stroke();

                // Hot bright core tip
                targetCtx.fillStyle = pt.coreColor;
                targetCtx.beginPath();
                targetCtx.arc(pt.x, pt.y, Math.max(1, pt.size * 0.48), 0, Math.PI * 2);
                targetCtx.fill();
            } else if (pt.kind === 'chip') {
                // Tumbling stone/rock fragment
                targetCtx.save();
                targetCtx.globalAlpha = alpha;
                targetCtx.shadowBlur = 0;
                targetCtx.translate(pt.x, pt.y);
                targetCtx.rotate(pt.rot);
                targetCtx.fillStyle = pt.color;
                targetCtx.fillRect(-pt.size * 0.6, -pt.size * 0.45, pt.size * 1.2, pt.size * 0.9);
                targetCtx.fillStyle = pt.coreColor;
                targetCtx.fillRect(-pt.size * 0.6, -pt.size * 0.45, pt.size * 1.2, pt.size * 0.28);
                targetCtx.restore();
            } else {
                // Droplet
                targetCtx.globalAlpha = alpha * 0.9;
                targetCtx.shadowBlur = 0;
                targetCtx.fillStyle = pt.color;
                targetCtx.beginPath();
                targetCtx.arc(pt.x, pt.y, pt.size * 0.7, 0, Math.PI * 2);
                targetCtx.fill();
            }
        }
        targetCtx.restore();
    }

    // =========================================================================
    // 3. PERSISTENT SURFACE DECALS (Blast Craters, Scorch Marks, Slash Scars)
    // Snaps cleanly onto real floors, platforms & walls and cools over time!
    // =========================================================================
    function findNearestSurface(x, y, maxDist) {
        let best = null;
        let bestD = maxDist || 95;
        let isStory = !!(typeof window !== 'undefined' && window.isStoryMode);
        let curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;

        // Check Arena Floor
        if (!isStory && typeof FLOOR !== 'undefined') {
            let d = Math.abs(y - FLOOR);
            if (d < bestD) {
                bestD = d;
                best = { x: x, y: FLOOR, orientation: 'floor', clipRect: { x: -500, y: FLOOR, w: 20000, h: 120 }, room: 0 };
            }
        }

        // Check Real Platforms & Walls
        let activePlats = (typeof platforms !== 'undefined' && Array.isArray(platforms)) ? platforms : [];
        for (let pl of activePlats) {
            if (!pl || (!pl.solid && !pl.canJumpThrough)) continue;
            if (isStory) {
                if (curRoom === 1 && (pl.isRoom2 || pl.isRoom3 || pl.isRoom4 || pl.isRoom5)) continue;
                if (curRoom === 2 && !pl.isRoom2) continue;
                if (curRoom === 3 && !pl.isRoom3) continue;
                if (curRoom === 4 && !pl.isRoom4) continue;
                if (curRoom === 5 && !pl.isRoom5) continue;
            }
            let ph = pl.h || 24;

            // Top surface (Floor / Ledge)
            if (x >= pl.x - 10 && x <= pl.x + pl.w + 10) {
                let dTop = Math.abs(y - pl.y);
                if (dTop < bestD) {
                    bestD = dTop;
                    let clampedX = Math.max(pl.x + 6, Math.min(pl.x + pl.w - 6, x));
                    best = { x: clampedX, y: pl.y, orientation: 'floor', clipRect: { x: pl.x, y: pl.y, w: pl.w, h: ph }, room: curRoom };
                }
                let dBot = Math.abs(y - (pl.y + ph));
                if (pl.solid && dBot < bestD) {
                    bestD = dBot;
                    let clampedX = Math.max(pl.x + 6, Math.min(pl.x + pl.w - 6, x));
                    best = { x: clampedX, y: pl.y + ph, orientation: 'ceiling', clipRect: { x: pl.x, y: pl.y, w: pl.w, h: ph }, room: curRoom };
                }
            }

            // Vertical Wall surfaces
            if (pl.solid && ph >= 40 && y >= pl.y - 10 && y <= pl.y + ph + 10) {
                let dLeft = Math.abs(x - pl.x);
                if (dLeft < bestD) {
                    bestD = dLeft;
                    let clampedY = Math.max(pl.y + 6, Math.min(pl.y + ph - 6, y));
                    best = { x: pl.x, y: clampedY, orientation: 'wall_left', clipRect: { x: pl.x, y: pl.y, w: pl.w, h: ph }, room: curRoom };
                }
                let dRight = Math.abs(x - (pl.x + pl.w));
                if (dRight < bestD) {
                    bestD = dRight;
                    let clampedY = Math.max(pl.y + 6, Math.min(pl.y + ph - 6, y));
                    best = { x: pl.x + pl.w, y: clampedY, orientation: 'wall_right', clipRect: { x: pl.x, y: pl.y, w: pl.w, h: ph }, room: curRoom };
                }
            }
        }
        return best;
    }

    function spawnSurfaceDecal(x, y, type, opts) {
        let o = opts || {};
        let surface = findNearestSurface(x, y, o.maxDist || 110);
        if (!surface) return;

        if (GFX.decals.length >= GFX.MAX_DECALS) {
            GFX.decals.shift();
        }

        // Pre-generate jagged crack rays so the decal looks crisp & static (not jittering!)
        let cracks = [];
        let crackCount = type === 'explosion' ? 6 : (type === 'crack' ? 5 : 2);
        for (let i = 0; i < crackCount; i++) {
            let a = (type === 'slash')
                ? (o.angle !== undefined ? o.angle : -0.35 + (Math.random() - 0.5) * 0.4)
                : (Math.random() * Math.PI * 2);
            let len = (o.radius || 32) * (0.45 + Math.random() * 0.55);
            cracks.push({
                a: a,
                len: len,
                midOff: (Math.random() - 0.5) * 8
            });
        }

        GFX.decals.push({
            x: surface.x,
            y: surface.y,
            orientation: surface.orientation,
            clipRect: surface.clipRect,
            room: surface.room,
            isStory: !!(typeof window !== 'undefined' && window.isStoryMode),
            type: type || 'explosion', // 'explosion' | 'slash' | 'crack'
            radius: o.radius || 38,
            color: o.color || '#f97316',
            angle: o.angle !== undefined ? o.angle : ((Math.random() - 0.5) * 0.7),
            cracks: cracks,
            heat: 1.0,                 // 1.0 = freshly glowing hot, cools to 0.0 (dark char/scar)
            life: o.life || 1800,      // ~30 seconds visible persistence!
            maxLife: o.life || 1800
        });
    }

    function updateSurfaceDecals() {
        for (let i = GFX.decals.length - 1; i >= 0; i--) {
            let d = GFX.decals[i];
            d.life--;
            if (d.heat > 0) d.heat = Math.max(0, d.heat - 0.0065);
            if (d.life <= 0) {
                GFX.decals.splice(i, 1);
            }
        }
    }

    function drawSurfaceDecals(targetCtx) {
        if (!targetCtx || GFX.decals.length === 0) return;
        let isStory = !!(typeof window !== 'undefined' && window.isStoryMode);
        let curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;
        let cx = (typeof camX !== 'undefined') ? camX : 0;
        let cy = (typeof camY !== 'undefined') ? camY : 0;
        let gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        let gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;

        for (let d of GFX.decals) {
            if (d.isStory !== isStory) continue;
            if (isStory && d.room !== curRoom) continue;
            if (d.x < cx - 120 || d.x > cx + gw + 120 || d.y < cy - 120 || d.y > cy + gh + 120) continue;

            let fade = Math.min(1, d.life / 120);
            targetCtx.save();

            // Clip cleanly to the geometry surface if available so blast marks sit ON the rock/wall!
            if (d.clipRect) {
                targetCtx.beginPath();
                targetCtx.rect(d.clipRect.x - 2, d.clipRect.y - 3, d.clipRect.w + 4, d.clipRect.h + 6);
                targetCtx.clip();
            }

            let isHoriz = (d.orientation === 'floor' || d.orientation === 'ceiling');
            let rx = isHoriz ? d.radius : Math.min(14, d.radius * 0.32);
            let ry = isHoriz ? Math.min(15, d.radius * 0.34) : d.radius;

            if (d.type === 'explosion') {
                // 1. Deep blackened scorch crater stain on rock/ground
                let charGrad = targetCtx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.radius);
                charGrad.addColorStop(0, `rgba(2, 3, 8, ${0.88 * fade})`);
                charGrad.addColorStop(0.55, `rgba(10, 10, 16, ${0.65 * fade})`);
                charGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                targetCtx.fillStyle = charGrad;
                targetCtx.beginPath();
                targetCtx.ellipse(d.x, d.y + (d.orientation === 'floor' ? 3 : 0), rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2);
                targetCtx.fill();

                // 2. Radiating stone fracture cracks
                targetCtx.strokeStyle = `rgba(0, 0, 0, ${0.82 * fade})`;
                targetCtx.lineWidth = 1.6;
                for (let cr of d.cracks) {
                    let ex = d.x + Math.cos(cr.a) * rx * 0.9;
                    let ey = d.y + Math.sin(cr.a) * ry * 0.9 + (d.orientation === 'floor' ? 4 : 0);
                    targetCtx.beginPath();
                    targetCtx.moveTo(d.x, d.y + (d.orientation === 'floor' ? 2 : 0));
                    targetCtx.lineTo((d.x + ex) * 0.5 + cr.midOff * 0.4, (d.y + ey) * 0.5 + 2);
                    targetCtx.lineTo(ex, ey);
                    targetCtx.stroke();
                }

                // 3. Glowing hot embers inside crater while cooling down!
                if (d.heat > 0.02) {
                    targetCtx.save();
                    targetCtx.globalCompositeOperation = 'lighter';
                    let emberGrad = targetCtx.createRadialGradient(d.x, d.y, 1, d.x, d.y, rx * 0.75);
                    emberGrad.addColorStop(0, d.color);
                    emberGrad.addColorStop(1, 'rgba(0,0,0,0)');
                    targetCtx.globalAlpha = d.heat * 0.78 * fade;
                    targetCtx.fillStyle = emberGrad;
                    targetCtx.beginPath();
                    targetCtx.ellipse(d.x, d.y + (d.orientation === 'floor' ? 2 : 0), rx * 0.78, ry * 0.65, 0, 0, Math.PI * 2);
                    targetCtx.fill();
                    targetCtx.restore();
                }
            } else if (d.type === 'slash') {
                // Sharp weapon gouge / cut scar etched into stone
                let halfL = d.radius * 0.65;
                let dx = Math.cos(d.angle) * halfL;
                let dy = Math.sin(d.angle) * halfL * (isHoriz ? 0.25 : 1);

                // Dark recessed cut line
                targetCtx.strokeStyle = `rgba(2, 4, 10, ${0.88 * fade})`;
                targetCtx.lineWidth = 3.2;
                targetCtx.lineCap = 'round';
                targetCtx.beginPath();
                targetCtx.moveTo(d.x - dx, d.y - dy + 2);
                targetCtx.lineTo(d.x + dx, d.y + dy + 2);
                targetCtx.stroke();

                // Hot glowing solid-light/steel scar edge while cooling
                if (d.heat > 0.02) {
                    targetCtx.save();
                    targetCtx.globalCompositeOperation = 'lighter';
                    targetCtx.globalAlpha = d.heat * 0.85 * fade;
                    targetCtx.strokeStyle = d.color;
                    targetCtx.shadowColor = d.color;
                    targetCtx.shadowBlur = 8;
                    targetCtx.lineWidth = 1.8;
                    targetCtx.beginPath();
                    targetCtx.moveTo(d.x - dx * 0.85, d.y - dy * 0.85 + 2);
                    targetCtx.lineTo(d.x + dx * 0.85, d.y + dy * 0.85 + 2);
                    targetCtx.stroke();
                    targetCtx.restore();
                }
            } else if (d.type === 'crack') {
                // Heavy impact stone fractures
                targetCtx.strokeStyle = `rgba(3, 6, 12, ${0.85 * fade})`;
                targetCtx.lineWidth = 2;
                for (let cr of d.cracks) {
                    let ex = d.x + Math.cos(cr.a) * rx;
                    let ey = d.y + Math.abs(Math.sin(cr.a)) * ry + 2;
                    targetCtx.beginPath();
                    targetCtx.moveTo(d.x, d.y + 1);
                    targetCtx.lineTo((d.x + ex) * 0.5 + cr.midOff * 0.3, (d.y + ey) * 0.5 + 2);
                    targetCtx.lineTo(ex, ey);
                    targetCtx.stroke();
                }
            }

            targetCtx.restore();
        }
    }

    function clearWorldDecals() {
        GFX.decals.length = 0;
        GFX.particles.length = 0;
    }

    // Expose globally
    window.GFX = GFX;
    window.getHighResPattern = getPattern;
    window.spawnImpactParticles = spawnImpactParticles;
    window.spawnSurfaceDecal = spawnSurfaceDecal;
    window.updateGfxVfx = function() {
        updatePhysicsParticles();
        updateSurfaceDecals();
    };
    window.drawGfxDecals = drawSurfaceDecals;
    window.drawGfxParticles = drawPhysicsParticles;
    window.clearGfxVfx = clearWorldDecals;

    // Pre-bake high-res textures immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bakeTextures);
    } else {
        bakeTextures();
    }
})();
