// =============================================================================
// SILKSONG NEW YEAR WINTER EVENT MODULE — v99.0
// Active every winter from December 20 through January 14 (inclusive).
// Features:
// 1. Menu: falling snow, multicolor twinkling garlands, New Year music hook
// 2. Santa Hats (🎅) on ALL heroes, companions, NPCs, and bosses
// 3. Sanctuary (Air Boss Arena): corner decorative gift boxes + hanging garlands + snow
// 4. Story Green Forest: falling snow, daily-growing snow layer, decorated Christmas
//    spruce trees with garlands, hanging world garlands, background & breakable snowmen
// 5. Story Gloomy Mire: whiter frosted/icy platforms & icicles, snow mixed with rain,
//    and slight ice-sliding physics
// =============================================================================
(function () {
    'use strict';

    // Active from Dec 20 (month 11, day >= 20) through Jan 14 (month 0, day <= 14)
    function isNewYearEventActive() {
        const now = new Date();
        const m = now.getMonth();
        const d = now.getDate();
        return (m === 11 && d >= 20) || (m === 0 && d <= 14);
    }

    // Dynamic snow thickness (0.20 on Dec 20 -> 1.00 on Dec 31..Jan 4 -> 0.70 by Jan 14)
    function getNewYearSnowLevel() {
        const now = new Date();
        const m = now.getMonth();
        const d = now.getDate();
        if (m === 11 && d >= 20) {
            // Dec 20 (0) .. Dec 31 (11)
            const prog = (d - 20) / 11;
            return 0.22 + prog * 0.78;
        }
        if (m === 0 && d <= 14) {
            if (d <= 4) return 1.0;
            // Jan 5 .. Jan 14 gentle winter settle
            return Math.max(0.65, 1.0 - ((d - 4) / 10) * 0.32);
        }
        return 0.4;
    }

    function isNewYearMireIceActive(p) {
        if (!isNewYearEventActive()) return false;
        if (typeof window === 'undefined' || !window.isStoryMode) return false;
        if (typeof storyState === 'undefined' || !storyState || !storyState.active) return false;
        const py = p ? (p.y || 0) : 0;
        const rm = storyState.currentRoom || 1;
        return (rm === 3 || rm === 4 || rm === 5 || py >= 3250);
    }

    window.isNewYearEventActive = isNewYearEventActive;
    window.getNewYearSnowLevel = getNewYearSnowLevel;
    window.isNewYearMireIceActive = isNewYearMireIceActive;

    // =========================================================================
    // 1. UNIVERSAL SANTA HAT (🎅) FOR ALL HEROES, NPCS & BOSSES
    // =========================================================================
    function drawSantaHat(c, headX, headY, opts) {
        if (!c || !isNewYearEventActive()) return;
        const o = opts || {};
        const scale = o.scale || 1.0;
        const dir = (o.facingRight === false) ? -1 : 1;
        const vx = o.vx || 0;
        const vy = o.vy || 0;
        const runSpd = Math.min(10, Math.abs(vx));

        c.save();
        c.translate(headX, headY);
        c.scale(scale, scale);

        const lagX = Math.max(-14, Math.min(14, -vx * 1.35));
        const lagY = Math.max(-8, Math.min(10, -vy * 0.55));
        const flutter = Math.sin(Date.now() * 0.008 + headX * 0.05) * (1.4 + runSpd * 0.45);

        // Drooping festive red velvet tip trailing slightly behind facing direction
        const tipX = -dir * 12 + lagX + flutter;
        const tipY = -11 + Math.abs(lagX) * 0.25 + lagY * 0.5;
        const midCtrlX = -dir * 3 + lagX * 0.35;
        const midCtrlY = -21 + lagY * 0.3;

        // 1. Main crimson-red velvet cap cone
        const redGrad = c.createLinearGradient(-10, 0, 10, -20);
        redGrad.addColorStop(0, '#991b1b');
        redGrad.addColorStop(0.45, '#dc2626');
        redGrad.addColorStop(0.85, '#ef4444');
        redGrad.addColorStop(1, '#b91c1c');

        c.fillStyle = redGrad;
        c.beginPath();
        c.moveTo(-10.5, 0);
        c.quadraticCurveTo(midCtrlX - 4, midCtrlY, tipX, tipY);
        c.quadraticCurveTo(midCtrlX + 5, midCtrlY + 3, 10.5, 0);
        c.closePath();
        c.fill();

        // Subtle 3D fold shading
        c.fillStyle = 'rgba(69, 10, 10, 0.32)';
        c.beginPath();
        c.moveTo(-10.5, 0);
        c.quadraticCurveTo(midCtrlX - 4, midCtrlY, tipX, tipY);
        c.lineTo(-dir * 1.5, 0);
        c.closePath();
        c.fill();

        c.strokeStyle = '#450a0a';
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(-10.5, 0);
        c.quadraticCurveTo(midCtrlX - 4, midCtrlY, tipX, tipY);
        c.quadraticCurveTo(midCtrlX + 5, midCtrlY + 3, 10.5, 0);
        c.stroke();

        // 2. Fluffy white fur brim at base (3 overlapping soft clouds/tufts)
        c.fillStyle = '#f8fafc';
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.1;
        c.beginPath();
        if (c.roundRect) {
            c.roundRect(-11.8, -3.2, 23.6, 6.2, 3.1);
        } else {
            c.ellipse(0, 0, 11.8, 3.2, 0, 0, Math.PI * 2);
        }
        c.fill();
        c.stroke();

        // Fur highlight puffs
        c.fillStyle = '#ffffff';
        for (let fx = -7.5; fx <= 7.5; fx += 5) {
            c.beginPath();
            c.arc(fx, -0.4, 2.3, 0, Math.PI * 2);
            c.fill();
        }

        // 3. Bouncing white pom-pom at the drooping tip
        c.shadowColor = 'rgba(255, 255, 255, 0.55)';
        c.shadowBlur = 6;
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.0;
        c.beginPath();
        c.arc(tipX, tipY, 3.8, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.restore();
    }
    window.drawSantaHat = drawSantaHat;

    // =========================================================================
    // 2. UNIVERSAL TWINKLING GARLANDS & DECORATIVE GIFT BOXES
    // =========================================================================
    const BULB_COLORS = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'];

    function drawFestiveGarlandArc(c, x1, y1, x2, y2, sag, bulbCount, timeOffset) {
        if (!c) return;
        const t = (Date.now() * 0.004) + (timeOffset || 0);
        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5 + sag;

        c.save();
        // Dark pine-green insulated wire
        c.strokeStyle = 'rgba(6, 38, 22, 0.92)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(x1, y1);
        c.quadraticCurveTo(midX, midY, x2, y2);
        c.stroke();

        const n = Math.max(3, bulbCount || 9);
        for (let i = 1; i < n; i++) {
            const u = i / n;
            const inv = 1 - u;
            const bx = inv * inv * x1 + 2 * inv * u * midX + u * u * x2;
            const by = inv * inv * y1 + 2 * inv * u * midY + u * u * y2;
            const col = BULB_COLORS[(i + Math.floor(timeOffset || 0)) % BULB_COLORS.length];
            const pulse = 0.58 + 0.42 * Math.sin(t * 1.45 + i * 1.35);

            // Socket
            c.fillStyle = '#1e293b';
            c.fillRect(bx - 1.6, by - 0.5, 3.2, 3.0);

            // Soft festive halo
            const g = c.createRadialGradient(bx, by + 4.5, 0.8, bx, by + 4.5, 13 * pulse);
            g.addColorStop(0, col);
            g.addColorStop(0.45, col + '66');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = g;
            c.beginPath();
            c.arc(bx, by + 4.5, 13 * pulse, 0, Math.PI * 2);
            c.fill();

            // Glowing glass bulb
            c.fillStyle = col;
            c.beginPath();
            c.ellipse(bx, by + 4.8, 2.7, 3.8, 0, 0, Math.PI * 2);
            c.fill();

            // Specular core
            c.fillStyle = 'rgba(255, 255, 255, 0.85)';
            c.beginPath();
            c.arc(bx - 0.7, by + 3.8, 1.0, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }
    window.drawFestiveGarlandArc = drawFestiveGarlandArc;

    function drawFestiveGiftBox(c, x, floorY, w, h, boxCol, ribCol, tilt) {
        c.save();
        c.translate(x, floorY);
        if (tilt) c.rotate(tilt);

        // Soft floor shadow
        c.fillStyle = 'rgba(0, 0, 0, 0.36)';
        c.beginPath();
        c.ellipse(0, 1, w * 0.58, 4, 0, 0, Math.PI * 2);
        c.fill();

        // Main box body
        c.fillStyle = boxCol;
        c.strokeStyle = 'rgba(15, 23, 42, 0.75)';
        c.lineWidth = 1.4;
        c.fillRect(-w * 0.5, -h, w, h);
        c.strokeRect(-w * 0.5, -h, w, h);

        // Right-half 3D shading
        c.fillStyle = 'rgba(0, 0, 0, 0.18)';
        c.fillRect(0, -h, w * 0.5, h);

        // Vertical & horizontal satin ribbons
        const rw = Math.max(3.5, w * 0.18);
        c.fillStyle = ribCol;
        c.fillRect(-rw * 0.5, -h, rw, h);
        c.fillRect(-w * 0.5, -h * 0.55 - rw * 0.4, w, rw * 0.8);

        // Lid overhang
        const lidH = Math.max(4.5, h * 0.22);
        c.fillStyle = boxCol;
        c.fillRect(-w * 0.54, -h - lidH * 0.35, w * 1.08, lidH);
        c.strokeRect(-w * 0.54, -h - lidH * 0.35, w * 1.08, lidH);
        c.fillStyle = ribCol;
        c.fillRect(-rw * 0.55, -h - lidH * 0.35, rw * 1.1, lidH);

        // Festive double-loop bow on top
        const bowY = -h - lidH * 0.35;
        c.strokeStyle = ribCol;
        c.lineWidth = 2.2;
        c.beginPath();
        c.ellipse(-4.5, bowY - 3.2, 4.8, 2.8, -0.38, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.ellipse(4.5, bowY - 3.2, 4.8, 2.8, 0.38, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(0, bowY - 1.5, 1.8, 0, Math.PI * 2);
        c.fill();

        c.restore();
    }
    window.drawFestiveGiftBox = drawFestiveGiftBox;

    // =========================================================================
    // 3. MENU NEW YEAR OVERLAY: SNOWFALL + TOP GARLANDS
    // =========================================================================
    let menuCanvas = null;
    let menuCtx = null;
    let menuSnow = [];
    let menuLoopStarted = false;

    function ensureMenuSnowCanvas() {
        if (menuCanvas) return menuCanvas;
        menuCanvas = document.createElement('canvas');
        menuCanvas.id = 'ny-menu-canvas';
        menuCanvas.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9997; display:none; background:transparent !important;';
        document.body.appendChild(menuCanvas);
        menuCtx = menuCanvas.getContext('2d');
        const onResize = () => {
            if (!menuCanvas) return;
            menuCanvas.width = window.innerWidth;
            menuCanvas.height = window.innerHeight;
        };
        onResize();
        window.addEventListener('resize', onResize);
        return menuCanvas;
    }

    function stepMenuNewYearOverlay() {
        requestAnimationFrame(stepMenuNewYearOverlay);
        if (!isNewYearEventActive()) {
            if (menuCanvas) menuCanvas.style.display = 'none';
            return;
        }
        const overlay = document.getElementById('overlay');
        const inMenu = (typeof gameState === 'undefined' || gameState === 'MENU') && overlay && overlay.style.display !== 'none';
        if (!inMenu) {
            if (menuCanvas) menuCanvas.style.display = 'none';
            return;
        }

        const cv = ensureMenuSnowCanvas();
        if (cv.style.display !== 'block') cv.style.display = 'block';
        const c = menuCtx;
        const w = cv.width;
        const h = cv.height;
        c.clearRect(0, 0, w, h);

        // Populate layered snowflakes
        const targetFlakes = Math.min(130, Math.max(65, Math.floor(w / 14)));
        while (menuSnow.length < targetFlakes) {
            menuSnow.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 1.2 + Math.random() * 2.8,
                vy: 0.55 + Math.random() * 1.35,
                vx: (Math.random() - 0.5) * 0.45,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.35 + Math.random() * 0.55
            });
        }

        const nowT = Date.now() * 0.0015;
        c.save();
        for (let f of menuSnow) {
            f.y += f.vy;
            f.x += f.vx + Math.sin(nowT + f.phase) * 0.38;
            if (f.y > h + 10) {
                f.y = -8;
                f.x = Math.random() * w;
            }
            if (f.x < -10) f.x = w + 10;
            if (f.x > w + 10) f.x = -10;

            c.fillStyle = `rgba(241, 245, 249, ${f.alpha})`;
            c.beginPath();
            c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();

        // Graceful twinkling garlands draped across the top of the menu
        const spans = w < 720 ? 2 : 3;
        const segW = (w + 20) / spans;
        const bulbsPerSpan = Math.max(7, Math.min(14, Math.floor(segW / 44)));
        for (let s = 0; s < spans; s++) {
            const x1 = -10 + s * segW;
            const x2 = x1 + segW;
            drawFestiveGarlandArc(c, x1, 4, x2, 4, 34, bulbsPerSpan, s * 3);
        }
    }

    // =========================================================================
    // 4. SANCTUARY (AIR BOSS ARENA) GARLANDS, CORNER GIFT BOXES & SNOW
    // =========================================================================
    let sanctuarySnow = [];

    function drawNewYearSanctuaryDecor(c) {
        if (!c || !isNewYearEventActive()) return;
        if (typeof window !== 'undefined' && window.isStoryMode) return;

        const aw = (typeof ARENA_W !== 'undefined') ? ARENA_W : 1000;
        const fl = (typeof FLOOR !== 'undefined') ? FLOOR : 350;
        const isDarkAbyss = (typeof secretMode !== 'undefined' && secretMode);

        // 1. Garlands strung high across the Sanctuary ceiling / pillars
        if (!isDarkAbyss) {
            drawFestiveGarlandArc(c, 0, 22, aw * 0.33, 28, 34, 9, 0);
            drawFestiveGarlandArc(c, aw * 0.33, 28, aw * 0.67, 28, 38, 10, 4);
            drawFestiveGarlandArc(c, aw * 0.67, 28, aw, 22, 34, 9, 8);
        } else {
            // Even in L-mode, subtle dim winter bulbs high above
            c.save();
            c.globalAlpha = 0.55;
            drawFestiveGarlandArc(c, 0, 22, aw * 0.5, 26, 32, 10, 0);
            drawFestiveGarlandArc(c, aw * 0.5, 26, aw, 22, 32, 10, 5);
            c.restore();
        }

        // 2. Atmospheric Gift Boxes scattered in the left & right corners of the Sanctuary!
        // Left corner cluster
        drawFestiveGiftBox(c, 42, fl, 28, 24, '#dc2626', '#facc15', 0);
        drawFestiveGiftBox(c, 74, fl, 22, 19, '#2563eb', '#f8fafc', 0);
        drawFestiveGiftBox(c, 55, fl - 24, 18, 15, '#16a34a', '#ef4444', -0.04);
        drawFestiveGiftBox(c, 104, fl, 17, 14, '#9333ea', '#fde047', 0);

        // Right corner cluster
        drawFestiveGiftBox(c, aw - 46, fl, 30, 25, '#15803d', '#facc15', 0);
        drawFestiveGiftBox(c, aw - 80, fl, 23, 20, '#e11d48', '#f8fafc', 0);
        drawFestiveGiftBox(c, aw - 58, fl - 25, 19, 16, '#0284c7', '#fde047', 0.05);
        drawFestiveGiftBox(c, aw - 110, fl, 16, 14, '#d97706', '#fef08a', 0);

        // Thin snow dusting along the Sanctuary floor edges
        const snowLvl = getNewYearSnowLevel();
        if (!isDarkAbyss) {
            c.save();
            c.fillStyle = 'rgba(241, 245, 249, 0.78)';
            const capH = 2.5 + snowLvl * 4.5;
            c.beginPath();
            if (c.roundRect) c.roundRect(0, fl - capH * 0.55, aw, capH, 3);
            else c.fillRect(0, fl - capH * 0.55, aw, capH);
            c.fill();
            c.restore();
        }

        // Gentle Sanctuary snowfall
        while (sanctuarySnow.length < 55) {
            sanctuarySnow.push({
                x: Math.random() * aw,
                y: Math.random() * fl,
                r: 1.1 + Math.random() * 2.1,
                vy: 0.45 + Math.random() * 0.9,
                phase: Math.random() * Math.PI * 2
            });
        }
        const nt = Date.now() * 0.002;
        c.save();
        c.fillStyle = isDarkAbyss ? 'rgba(203, 213, 225, 0.35)' : 'rgba(248, 250, 252, 0.65)';
        for (let f of sanctuarySnow) {
            f.y += f.vy;
            f.x += Math.sin(nt + f.phase) * 0.32;
            if (f.y > fl) {
                f.y = -6;
                f.x = Math.random() * aw;
            }
            c.beginPath();
            c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }
    window.drawNewYearSanctuaryDecor = drawNewYearSanctuaryDecor;

    // =========================================================================
    // 5. STORY MODE: DECORATED SPRUCE TREES, SNOWMEN, SNOW CAPS, MIRE ICE & SLEET
    // =========================================================================
    let forestPropsBuiltFor = -1;
    let forestTrees = [];
    let forestSnowmen = [];
    let forestGarlands = [];
    let snowmanDebris = [];
    let worldSnowFlakes = [];

    function getLiveStoryPlatforms() {
        if (typeof platforms !== 'undefined' && Array.isArray(platforms) && platforms.length > 0) return platforms;
        if (Array.isArray(window.platforms) && window.platforms.length > 0) return window.platforms;
        return null;
    }

    function isGreenForestWalkable(pf) {
        if (!pf || pf.solid === false) return false;
        if (pf.isWall || pf.isCeiling || pf.isPondBottom || pf.isVineBarrier || pf.isGuardianVineBarrier || pf.isSecretWall || pf.isOneWayWall) return false;
        if (pf.isRoom3 || pf.isRoom4 || pf.isRoom5 || pf.isMireFloor) return false;
        if (pf.y >= 3250) return false;
        if ((pf.w || 0) < 80 || (pf.h || 0) > 220) return false;
        return true;
    }

    function isMireWalkable(pf) {
        if (!pf || pf.solid === false) return false;
        if (pf.isWall || pf.isCeiling || pf.isMireArenaGate || pf.isMireBossSeal) return false;
        return !!(pf.isRoom3 || pf.isRoom4 || pf.isRoom5 || pf.isMireFloor || pf.y >= 3250);
    }

    function buildStoryWinterProps(forceRebuild) {
        const plats = getLiveStoryPlatforms();
        if (!plats || !plats.length) return;
        if (!forceRebuild && forestPropsBuiltFor === plats.length && forestTrees.length > 0) return;

        forestPropsBuiltFor = plats.length;
        forestTrees = [];
        forestSnowmen = [];
        forestGarlands = [];

        let seed = 20262027;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        const isNearImportantSpot = (x, y) => {
            if (typeof STORY_CONFIG === 'undefined') return false;
            if (Math.abs(x - STORY_CONFIG.BENCH_X) < 110 && Math.abs(y - STORY_CONFIG.FLOOR) < 60) return true;
            if (Math.abs(x - STORY_CONFIG.BENCH_2_X) < 110 && Math.abs(y - STORY_CONFIG.BENCH_2_Y) < 60) return true;
            if (Math.abs(x - STORY_CONFIG.ALTAR_X) < 110 && Math.abs(y - STORY_CONFIG.FLOOR) < 60) return true;
            if (Math.abs(x - STORY_CONFIG.TRIALS_GATE_X) < 120 && Math.abs(y - STORY_CONFIG.TRIALS_GATE_Y) < 80) return true;
            return false;
        };

        for (let pf of plats) {
            if (!isGreenForestWalkable(pf)) continue;
            // Only place trees & snowmen on open forest / pond / upper / grotto floors (X < 5200, Y < 2800)
            if (pf.x >= 5200 || pf.y >= 2800) continue;

            // 1. Decorated Christmas / Spruce Trees on wide grassy floors
            if (pf.w >= 260 && pf.y <= 1100) {
                const treeCount = Math.max(1, Math.min(7, Math.floor(pf.w / 440)));
                for (let i = 0; i < treeCount; i++) {
                    const tx = Math.round(pf.x + (pf.w / treeCount) * (i + 0.18 + rand() * 0.64));
                    if (isNearImportantSpot(tx, pf.y)) continue;
                    // Skip pond water basin (X: 3820..4260 on main floor)
                    if (pf.y <= 400 && tx > 3800 && tx < 4280) continue;
                    forestTrees.push({
                        x: tx,
                        y: pf.y,
                        scale: 0.85 + rand() * 0.42,
                        seedOff: Math.floor(rand() * 10)
                    });
                }
            }

            // 2. Snowmen (some background atmospheric, some breakable!)
            if (pf.w >= 240 && pf.y <= 1650) {
                const smCount = pf.w >= 900 ? Math.min(5, Math.floor(pf.w / 620)) : (rand() < 0.48 ? 1 : 0);
                for (let j = 0; j < smCount; j++) {
                    const sx = Math.round(pf.x + (pf.w / (smCount + 0.4)) * (j + 0.35 + rand() * 0.45));
                    if (isNearImportantSpot(sx, pf.y)) continue;
                    if (pf.y <= 400 && sx > 3800 && sx < 4280) continue;
                    // Avoid overlapping right on top of a spruce tree
                    if (forestTrees.some(t => Math.abs(t.x - sx) < 55 && Math.abs(t.y - pf.y) < 30)) continue;

                    const breakable = (j % 2 === 0) || (rand() < 0.55);
                    forestSnowmen.push({
                        x: sx,
                        y: pf.y,
                        scale: breakable ? (0.94 + rand() * 0.16) : (0.78 + rand() * 0.14),
                        facingRight: rand() < 0.5,
                        breakable: breakable,
                        broken: false,
                        scarfColor: ['#ef4444', '#38bdf8', '#22c55e', '#f59e0b'][Math.floor(rand() * 4)]
                    });
                }
            }
        }

        // 3. Hand-crafted overhead Garlands across key landmarks (Forest, Benches, Underground, Mire)
        if (typeof STORY_CONFIG !== 'undefined') {
            // Spawn & Forest Clearing Garlands
            forestGarlands.push({ x1: 180, y1: STORY_CONFIG.FLOOR - 155, x2: 460, y2: STORY_CONFIG.FLOOR - 150, sag: 34, bulbs: 9 });
            forestGarlands.push({ x1: 780, y1: STORY_CONFIG.FLOOR - 165, x2: 1120, y2: STORY_CONFIG.FLOOR - 160, sag: 38, bulbs: 10 });
            // Bench 1 Campfire Garland
            forestGarlands.push({ x1: STORY_CONFIG.BENCH_X - 135, y1: STORY_CONFIG.FLOOR - 135, x2: STORY_CONFIG.BENCH_X + 155, y2: STORY_CONFIG.FLOOR - 135, sag: 30, bulbs: 9 });
            // Bench 2 Underground Campfire & Trials Gate Garlands
            forestGarlands.push({ x1: STORY_CONFIG.BENCH_2_X - 140, y1: STORY_CONFIG.BENCH_2_Y - 140, x2: STORY_CONFIG.BENCH_2_X + 150, y2: STORY_CONFIG.BENCH_2_Y - 140, sag: 30, bulbs: 9 });
            forestGarlands.push({ x1: STORY_CONFIG.TRIALS_GATE_X - 110, y1: STORY_CONFIG.TRIALS_GATE_Y - 185, x2: STORY_CONFIG.TRIALS_GATE_X + 165, y2: STORY_CONFIG.TRIALS_GATE_Y - 185, sag: 32, bulbs: 9 });
            // Gloomy Mire Bench 3 & Stranger Canopy Garlands
            forestGarlands.push({ x1: STORY_CONFIG.BENCH_3_X - 120, y1: STORY_CONFIG.BENCH_3_Y - 135, x2: STORY_CONFIG.BENCH_3_X + 145, y2: STORY_CONFIG.BENCH_3_Y - 135, sag: 28, bulbs: 8 });
            forestGarlands.push({ x1: 2960, y1: 3472, x2: 3120, y2: 3472, sag: 22, bulbs: 7 });
        }
    }

    function drawDecoratedSpruceTree(c, tr, snowLvl) {
        c.save();
        c.translate(tr.x, tr.y);
        c.scale(tr.scale, tr.scale);

        // Warm ambient holiday glow behind the spruce tree
        const aura = c.createRadialGradient(0, -68, 8, 0, -68, 76);
        aura.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
        aura.addColorStop(0.6, 'rgba(34, 197, 94, 0.08)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = aura;
        c.beginPath();
        c.arc(0, -68, 76, 0, Math.PI * 2);
        c.fill();

        // Trunk
        c.fillStyle = '#451a03';
        c.fillRect(-7, -22, 14, 22);

        // 4 layered evergreen tiers + snow caps + diagonal twinkling garland strands!
        const tiers = [
            { yBase: -18, yTop: -56, halfW: 42 },
            { yBase: -42, yTop: -82, halfW: 34 },
            { yBase: -68, yTop: -106, halfW: 25 },
            { yBase: -92, yTop: -128, halfW: 16 }
        ];

        for (let idx = 0; idx < tiers.length; idx++) {
            const t = tiers[idx];
            const pg = c.createLinearGradient(-t.halfW, t.yTop, t.halfW, t.yBase);
            pg.addColorStop(0, '#064e3b');
            pg.addColorStop(0.5, '#15803d');
            pg.addColorStop(1, '#052e16');
            c.fillStyle = pg;
            c.strokeStyle = '#022c22';
            c.lineWidth = 1.4;

            c.beginPath();
            c.moveTo(0, t.yTop);
            c.quadraticCurveTo(t.halfW * 0.55, (t.yTop + t.yBase) * 0.5, t.halfW, t.yBase);
            c.quadraticCurveTo(0, t.yBase + 6, -t.halfW, t.yBase);
            c.quadraticCurveTo(-t.halfW * 0.55, (t.yTop + t.yBase) * 0.5, 0, t.yTop);
            c.closePath();
            c.fill();
            c.stroke();

            // Snow frosting resting on pine bough tips (grows with snowLvl!)
            const sThick = 2.2 + snowLvl * 3.8;
            c.strokeStyle = 'rgba(241, 245, 249, 0.88)';
            c.lineWidth = sThick;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(-t.halfW * 0.92, t.yBase - 1);
            c.quadraticCurveTo(-t.halfW * 0.45, t.yBase + 3, -t.halfW * 0.18, t.yBase + 1);
            c.moveTo(t.halfW * 0.18, t.yBase + 1);
            c.quadraticCurveTo(t.halfW * 0.45, t.yBase + 3, t.halfW * 0.92, t.yBase - 1);
            c.stroke();
        }

        // Diagonal twinkling garlands draped across the spruce tiers!
        drawFestiveGarlandArc(c, -33, -34, 35, -24, 10, 6, tr.seedOff);
        drawFestiveGarlandArc(c, 27, -56, -28, -48, 9, 5, tr.seedOff + 2);
        drawFestiveGarlandArc(c, -19, -82, 20, -74, 7, 4, tr.seedOff + 4);

        // Glowing Golden Star Topper
        const starPulse = 0.85 + 0.2 * Math.sin(Date.now() * 0.006 + tr.seedOff);
        c.save();
        c.translate(0, -131);
        c.shadowColor = '#facc15';
        c.shadowBlur = 16 * starPulse;
        c.fillStyle = '#fef08a';
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 1.2;
        c.beginPath();
        for (let k = 0; k < 5; k++) {
            const a1 = -Math.PI * 0.5 + (k * Math.PI * 2) / 5;
            const a2 = a1 + Math.PI / 5;
            c.lineTo(Math.cos(a1) * 8.5, Math.sin(a1) * 8.5);
            c.lineTo(Math.cos(a2) * 3.6, Math.sin(a2) * 3.6);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();

        c.restore();
    }

    function drawSnowman(c, sm) {
        c.save();
        c.translate(sm.x, sm.y);
        c.scale(sm.scale, sm.scale);
        if (!sm.breakable) {
            // Background snowmen are slightly softer/mistier so players naturally read foreground vs background
            c.globalAlpha = 0.76;
        }

        const dir = sm.facingRight ? 1 : -1;

        // Ground shadow
        c.fillStyle = 'rgba(15, 23, 42, 0.35)';
        c.beginPath();
        c.ellipse(0, 1, 18, 4.5, 0, 0, Math.PI * 2);
        c.fill();

        const drawSnowSphere = (cy, r) => {
            const sg = c.createRadialGradient(-r * 0.3, cy - r * 0.3, r * 0.15, 0, cy, r);
            sg.addColorStop(0, '#ffffff');
            sg.addColorStop(0.7, '#e2e8f0');
            sg.addColorStop(1, '#94a3b8');
            c.fillStyle = sg;
            c.strokeStyle = 'rgba(71, 85, 105, 0.65)';
            c.lineWidth = 1.2;
            c.beginPath();
            c.arc(0, cy, r, 0, Math.PI * 2);
            c.fill();
            c.stroke();
        };

        // Twig arms behind/beside middle ball
        c.strokeStyle = '#78350f';
        c.lineWidth = 2.0;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-10, -28); c.lineTo(-22, -35);
        c.moveTo(-18, -32.5); c.lineTo(-21, -38);
        c.moveTo(10, -28); c.lineTo(22, -34);
        c.moveTo(18, -31.8); c.lineTo(22, -29);
        c.stroke();

        // 3 stacked snowballs
        drawSnowSphere(-12, 14);
        drawSnowSphere(-29, 10.5);
        drawSnowSphere(-43, 8);

        // Coal buttons
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(dir * 2, -31, 1.5, 0, Math.PI * 2);
        c.arc(dir * 2.2, -25, 1.5, 0, Math.PI * 2);
        c.arc(dir * 1.8, -15, 1.6, 0, Math.PI * 2);
        c.fill();

        // Cozy winter scarf around neck
        c.fillStyle = sm.scarfColor || '#ef4444';
        c.beginPath();
        if (c.roundRect) c.roundRect(-8.5, -37.5, 17, 4.2, 2);
        else c.fillRect(-8.5, -37.5, 17, 4.2);
        c.fill();
        c.fillRect(dir * 3, -35, 3.8, 9);

        // Coal eyes & smile (no carrot quest — pure classic snowman!)
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.arc(dir * 2.5 - 2.3, -44.5, 1.3, 0, Math.PI * 2);
        c.arc(dir * 2.5 + 2.3, -44.5, 1.3, 0, Math.PI * 2);
        c.fill();

        // Cute tilted winter bucket / top-hat on snowman
        c.save();
        c.translate(0, -50);
        c.rotate(-dir * 0.14);
        c.fillStyle = '#334155';
        c.strokeStyle = '#0f172a';
        c.lineWidth = 1.2;
        c.fillRect(-9, -1.5, 18, 2.5);
        c.fillRect(-6, -11, 12, 10);
        c.strokeRect(-6, -11, 12, 10);
        c.restore();

        c.restore();
    }

    function shatterSnowman(sm, hitDir) {
        sm.broken = true;
        if (typeof playSound === 'function') playSound('step');
        if (typeof triggerShake === 'function') triggerShake(3, 6);

        const d = hitDir || 1;
        // Spawn 3 rolling snowballs + flying bucket, twig & snow puffs!
        const balls = [
            { yOff: -12, r: 11, vx: d * (1.8 + Math.random() * 1.4), vy: -2.2 },
            { yOff: -29, r: 8.5, vx: d * (2.6 + Math.random() * 1.8), vy: -3.8 },
            { yOff: -43, r: 6.5, vx: d * (3.2 + Math.random() * 2.0), vy: -5.0 }
        ];
        for (let b of balls) {
            snowmanDebris.push({
                kind: 'ball',
                x: sm.x,
                y: sm.y + b.yOff,
                floorY: sm.y,
                vx: b.vx,
                vy: b.vy,
                r: b.r * sm.scale,
                life: 85,
                maxLife: 85
            });
        }
        // Bucket popping off
        snowmanDebris.push({
            kind: 'bucket',
            x: sm.x,
            y: sm.y - 52,
            floorY: sm.y,
            vx: -d * 2.2,
            vy: -5.5,
            rot: 0,
            vrot: -d * 0.18,
            life: 85,
            maxLife: 85
        });
        // Snow powder burst
        for (let k = 0; k < 16; k++) {
            snowmanDebris.push({
                kind: 'puff',
                x: sm.x + (Math.random() - 0.5) * 18,
                y: sm.y - 10 - Math.random() * 38,
                floorY: sm.y,
                vx: (Math.random() - 0.5) * 4.5 + d * 1.5,
                vy: -1.5 - Math.random() * 3.8,
                r: 2 + Math.random() * 2.8,
                life: 36 + Math.random() * 18,
                maxLife: 54
            });
        }
    }

    function checkSnowmanMeleeHits() {
        if (typeof players === 'undefined' || !Array.isArray(players)) return;
        for (let sm of forestSnowmen) {
            if (!sm.breakable || sm.broken) continue;
            const smBox = { x: sm.x - 16, y: sm.y - 54, width: 32, height: 54 };
            for (let pl of players) {
                if (!pl || pl.hp <= 0 || pl.attackTimer <= 0) continue;
                const reach = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 75));
                const atkBox = {
                    x: pl.facingRight ? pl.x - 6 : pl.x - reach,
                    y: pl.y - 14,
                    width: reach + (pl.width || 30) + 6,
                    height: (pl.height || 45) + 26
                };
                if (typeof rectIntersect === 'function' && rectIntersect(atkBox, smBox)) {
                    const dir = (pl.x + (pl.width || 30) * 0.5 <= sm.x) ? 1 : -1;
                    shatterSnowman(sm, dir);
                    break;
                }
            }
        }
    }

    function updateAndDrawStoryNewYearWorld(c, cx, cy) {
        if (!c || !isNewYearEventActive()) return;
        if (typeof window === 'undefined' || !window.isStoryMode) return;
        if (typeof storyState === 'undefined' || !storyState || !storyState.active) return;

        buildStoryWinterProps(false);
        checkSnowmanMeleeHits();

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const snowLvl = getNewYearSnowLevel();
        const plats = getLiveStoryPlatforms() || [];

        // 1. Platform Snow Layer (Green Forest) & Frosted White Ice Glaze + Icicles (Gloomy Mire)
        const snowCapH = 3.0 + snowLvl * 8.5; // Grows thicker every day approaching New Year!
        c.save();
        for (let pf of plats) {
            if (!pf || pf.solid === false) continue;
            if (pf.x + pf.w < cx - 80 || pf.x > cx + gw + 80 || pf.y + (pf.h || 20) < cy - 80 || pf.y > cy + gh + 80) continue;

            if (isGreenForestWalkable(pf)) {
                // Skip pond water gap on main floor
                if (pf.y === 350 && pf.x < 3900 && pf.x + pf.w > 4100) continue;
                const sg = c.createLinearGradient(0, pf.y - snowCapH * 0.65, 0, pf.y + snowCapH * 0.55);
                sg.addColorStop(0, '#ffffff');
                sg.addColorStop(0.65, '#e2e8f0');
                sg.addColorStop(1, 'rgba(203, 213, 225, 0)');
                c.fillStyle = sg;
                c.beginPath();
                if (c.roundRect) {
                    c.roundRect(pf.x - 1, pf.y - snowCapH * 0.55, pf.w + 2, snowCapH, Math.min(5, snowCapH * 0.5));
                } else {
                    c.fillRect(pf.x - 1, pf.y - snowCapH * 0.55, pf.w + 2, snowCapH);
                }
                c.fill();
            } else if (isMireWalkable(pf)) {
                // Gloomy Mire: whiter, frosted icy crust + Hanging icicles underneath ledges!
                const iceGrad = c.createLinearGradient(0, pf.y - 3, 0, pf.y + 9);
                iceGrad.addColorStop(0, 'rgba(248, 250, 252, 0.88)');
                iceGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.62)');
                iceGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
                c.fillStyle = iceGrad;
                c.beginPath();
                if (c.roundRect) c.roundRect(pf.x, pf.y - 2.5, pf.w, 8.5, 3);
                else c.fillRect(pf.x, pf.y - 2.5, pf.w, 8.5);
                c.fill();

                // Crisp specular ice highlight line
                c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
                c.lineWidth = 1.3;
                c.beginPath();
                c.moveTo(pf.x + 3, pf.y - 1);
                c.lineTo(pf.x + pf.w - 3, pf.y - 1);
                c.stroke();

                // Hanging icicles on elevated Mire ledges
                const ph = pf.h || 20;
                if (ph <= 55 && pf.w >= 50) {
                    c.fillStyle = 'rgba(224, 242, 254, 0.72)';
                    const step = 22;
                    for (let ix = pf.x + 10; ix < pf.x + pf.w - 10; ix += step) {
                        const icLen = 6 + ((Math.abs(Math.imul(ix | 0, 2654435761)) % 9));
                        c.beginPath();
                        c.moveTo(ix - 2.5, pf.y + ph - 1);
                        c.lineTo(ix + 2.5, pf.y + ph - 1);
                        c.lineTo(ix, pf.y + ph + icLen);
                        c.closePath();
                        c.fill();
                    }
                }
            }
        }
        c.restore();

        // 2. Decorated Spruce Trees with Garlands
        for (let tr of forestTrees) {
            if (tr.x < cx - 110 || tr.x > cx + gw + 110 || tr.y < cy - 40 || tr.y > cy + gh + 160) continue;
            drawDecoratedSpruceTree(c, tr, snowLvl);
        }

        // 3. Overhead World Garlands
        for (let idx = 0; idx < forestGarlands.length; idx++) {
            const g = forestGarlands[idx];
            if (Math.max(g.x1, g.x2) < cx - 80 || Math.min(g.x1, g.x2) > cx + gw + 80) continue;
            if (Math.max(g.y1, g.y2) < cy - 100 || Math.min(g.y1, g.y2) > cy + gh + 100) continue;
            drawFestiveGarlandArc(c, g.x1, g.y1, g.x2, g.y2, g.sag, g.bulbs, idx * 2);
        }

        // 4. Snowmen (Background & Breakable) + Crumbling Snowman Debris
        for (let sm of forestSnowmen) {
            if (sm.broken) continue;
            if (sm.x < cx - 70 || sm.x > cx + gw + 70 || sm.y < cy - 30 || sm.y > cy + gh + 90) continue;
            drawSnowman(c, sm);
        }

        if (snowmanDebris.length > 0) {
            c.save();
            for (let i = snowmanDebris.length - 1; i >= 0; i--) {
                const d = snowmanDebris[i];
                d.life--;
                if (d.life <= 0) {
                    snowmanDebris.splice(i, 1);
                    continue;
                }
                d.x += d.vx;
                d.y += d.vy;
                d.vy += 0.32;
                if (d.y >= d.floorY - (d.r || 4)) {
                    d.y = d.floorY - (d.r || 4);
                    d.vy = -Math.abs(d.vy) * 0.36;
                    d.vx *= 0.82;
                }
                c.globalAlpha = Math.min(1, d.life / 24);
                if (d.kind === 'bucket') {
                    d.rot = (d.rot || 0) + (d.vrot || 0.1);
                    c.save();
                    c.translate(d.x, d.y);
                    c.rotate(d.rot);
                    c.fillStyle = '#334155';
                    c.fillRect(-5, -5, 10, 9);
                    c.restore();
                } else {
                    c.fillStyle = '#f1f5f9';
                    c.beginPath();
                    c.arc(d.x, d.y, d.r || 3, 0, Math.PI * 2);
                    c.fill();
                }
            }
            c.restore();
        }
    }
    window.updateAndDrawStoryNewYearWorld = updateAndDrawStoryNewYearWorld;

    // Screen-space weather overlay for Story Mode:
    // - Green Forest: soft drifting snow
    // - Gloomy Mire: whiter frosty atmosphere + snow mixed with driving rain (sleet)!
    function drawStoryNewYearWeatherHUD(c) {
        if (!c || !isNewYearEventActive()) return;
        if (typeof window === 'undefined' || !window.isStoryMode) return;
        if (typeof storyState === 'undefined' || !storyState || !storyState.active) return;

        const w = c.canvas ? c.canvas.width : 1000;
        const h = c.canvas ? c.canvas.height : 400;
        const pLead = (typeof players !== 'undefined' && players[0]) ? players[0] : null;
        const inMire = isNewYearMireIceActive(pLead);
        const inTrials = !!(storyState.inTrials || (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active));
        if (inTrials) return;

        // Subtle whitish frosty mist tint in Gloomy Mire
        if (inMire) {
            c.save();
            const mist = c.createLinearGradient(0, 0, 0, h);
            mist.addColorStop(0, 'rgba(226, 232, 240, 0.13)');
            mist.addColorStop(0.6, 'rgba(186, 230, 253, 0.07)');
            mist.addColorStop(1, 'rgba(241, 245, 249, 0.14)');
            c.fillStyle = mist;
            c.fillRect(0, 0, w, h);
            c.restore();
        }

        const count = inMire ? 95 : 75;
        while (worldSnowFlakes.length < count) {
            worldSnowFlakes.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 1.3 + Math.random() * 2.4,
                vy: 0.75 + Math.random() * 1.4,
                vx: (Math.random() - 0.5) * 0.5,
                phase: Math.random() * Math.PI * 2,
                isSleet: Math.random() < 0.45
            });
        }

        const nt = Date.now() * 0.0025;
        c.save();
        for (let i = 0; i < count; i++) {
            const f = worldSnowFlakes[i];
            if (inMire) {
                // Snow mixed with rain (sleet): faster slanted drift
                const spdMult = f.isSleet ? 3.2 : 1.55;
                f.y += f.vy * spdMult;
                f.x += -1.7 * (f.isSleet ? 1.4 : 0.7) + Math.sin(nt + f.phase) * 0.45;
            } else {
                f.y += f.vy;
                f.x += f.vx + Math.sin(nt + f.phase) * 0.45;
            }

            if (f.y > h + 12) { f.y = -10; f.x = Math.random() * w; }
            if (f.x < -12) f.x = w + 10;
            if (f.x > w + 12) f.x = -10;

            if (inMire && f.isSleet) {
                c.strokeStyle = 'rgba(224, 242, 254, 0.52)';
                c.lineWidth = 1.3;
                c.beginPath();
                c.moveTo(f.x, f.y);
                c.lineTo(f.x - 3.8, f.y + 11);
                c.stroke();
            } else {
                c.fillStyle = inMire ? 'rgba(248, 250, 252, 0.78)' : 'rgba(248, 250, 252, 0.72)';
                c.beginPath();
                c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                c.fill();
            }
        }
        c.restore();
    }
    window.drawStoryNewYearWeatherHUD = drawStoryNewYearWeatherHUD;

    function onStoryBenchRestNewYear() {
        for (let sm of forestSnowmen) {
            sm.broken = false;
        }
        snowmanDebris = [];
    }
    window.onStoryBenchRestNewYear = onStoryBenchRestNewYear;

    if (!menuLoopStarted) {
        menuLoopStarted = true;
        if (document.readyState === 'loading') {
            window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(stepMenuNewYearOverlay));
        } else {
            requestAnimationFrame(stepMenuNewYearOverlay);
        }
    }
})();
