// =============================================================================
// YAROSLAV (Carrots_44444) BIRTHDAY EVENT MODULE — v96.2
// Active until Monday, Dec 14, 2026 (00:00 local time).
// VIP access: carrots_44444 (Yaroslav), РЫБа (Timur), Dasha_545 (Dasha).
// Menu fireworks + 3D carrot garlands: auto ON for Yaroslav, toggleable with [V/М]
// in menu for Timur (off by default).
// =============================================================================
(function () {
    'use strict';

    // Auto-disable on Monday, December 14, 2026 at 00:00 local time
    const EVENT_END_TIME = new Date(2026, 11, 14, 0, 0, 0).getTime();

    function isBirthdayEventActive() {
        return Date.now() < EVENT_END_TIME;
    }

    function getActiveUserLower() {
        let u = '';
        try {
            if (typeof getCurrentUser === 'function') u = getCurrentUser() || '';
            else if (typeof localStorage !== 'undefined') u = localStorage.getItem('shelter_current_user') || '';
        } catch (e) {}
        return String(u).trim().toLowerCase();
    }

    function isYaroslavAccount(nameLow) {
        let n = (nameLow !== undefined ? String(nameLow) : getActiveUserLower()).trim().toLowerCase();
        if (!n) return false;
        if (typeof window.isCarrotsUser === 'function' && window.isCarrotsUser(n)) return true;
        return n === 'carrots_44444' || n.startsWith('carrots') || n.includes('ярослав') || n.includes('yaroslav');
    }

    function isTimurAccount(nameLow) {
        let n = (nameLow !== undefined ? String(nameLow) : getActiveUserLower()).trim().toLowerCase();
        if (!n) return false;
        return n === 'рыба' || n === 'ryba' || n === 'iroh-t' || n === 'тимур' || n === 'timur' || n === 'admin';
    }

    function isDashaAccount(nameLow) {
        let n = (nameLow !== undefined ? String(nameLow) : getActiveUserLower()).trim().toLowerCase();
        if (!n) return false;
        return n === 'dasha_545' || n.startsWith('dasha_545');
    }

    // Core VIP check: Carrots_44444, РЫБа, Dasha_545
    function isBirthdayVipUser(nameLow) {
        if (!isBirthdayEventActive()) return false;
        return isYaroslavAccount(nameLow) || isTimurAccount(nameLow) || isDashaAccount(nameLow);
    }

    // Timur's optional menu fireworks/garlands toggle (off by default, toggled with [V]/[М] in menu)
    let timurMenuFireworksEnabled = false;

    function isMenuCelebrationVisible() {
        if (!isBirthdayEventActive()) return false;
        if (typeof gameState !== 'undefined' && gameState !== 'MENU') return false;
        let overlay = document.getElementById('overlay');
        if (!overlay || overlay.style.display === 'none') return false;
        let n = getActiveUserLower();
        if (isYaroslavAccount(n)) return true;
        if (isTimurAccount(n) && timurMenuFireworksEnabled) return true;
        return false;
    }

    window.isBirthdayEventActive = isBirthdayEventActive;
    window.isBirthdayVipUser = isBirthdayVipUser;
    window.isBirthdayYaroslav = isYaroslavAccount;
    window.isBirthdayTimur = isTimurAccount;

    // =========================================================================
    // 1. MENU CELEBRATION: 3D VOLUMETRIC CARROT GARLANDS + FIREWORKS
    // =========================================================================
    let menuCanvas = null;
    let menuCtx = null;
    let menuRockets = [];
    let menuSparks = [];
    let menuConfetti = [];
    let menuToastText = '';
    let menuToastTimer = 0;
    let menuAnimStarted = false;
    let menuTime = 0;

    function ensureMenuCanvas() {
        if (menuCanvas) return menuCanvas;
        menuCanvas = document.createElement('canvas');
        menuCanvas.id = 'bday-menu-canvas';
        menuCanvas.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9998; display:none; background:transparent !important; background-color:transparent !important; border:none !important; box-shadow:none !important;';
        document.body.appendChild(menuCanvas);
        menuCtx = menuCanvas.getContext('2d');
        const resize = () => {
            if (!menuCanvas) return;
            menuCanvas.width = window.innerWidth;
            menuCanvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);
        return menuCanvas;
    }

    // Draw a single rich 3D-shaded festive carrot with volumetric highlights, ridges, leaves & drop shadow
    function drawVolumetricCarrot(c, x, y, scale, angle) {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.scale(scale, scale);

        // Soft drop shadow for 3D depth
        c.shadowColor = 'rgba(0, 0, 0, 0.55)';
        c.shadowBlur = 10;
        c.shadowOffsetX = 3;
        c.shadowOffsetY = 5;

        // Lush layered green leafy top (3 fronds with gradients)
        const drawLeaf = (rot, len, wid, col1, col2) => {
            c.save();
            c.rotate(rot);
            let lg = c.createLinearGradient(0, 0, 0, -len);
            lg.addColorStop(0, col1);
            lg.addColorStop(1, col2);
            c.fillStyle = lg;
            c.beginPath();
            c.moveTo(0, 2);
            c.bezierCurveTo(-wid, -len * 0.4, -wid * 0.7, -len * 0.9, 0, -len);
            c.bezierCurveTo(wid * 0.7, -len * 0.9, wid, -len * 0.4, 0, 2);
            c.closePath();
            c.fill();
            // Leaf center vein highlight
            c.strokeStyle = 'rgba(220, 252, 231, 0.5)';
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -len * 0.8);
            c.stroke();
            c.restore();
        };
        drawLeaf(-0.52, 17, 5.2, '#14532d', '#4ade80');
        drawLeaf(0.52, 17, 5.2, '#14532d', '#4ade80');
        drawLeaf(0.0, 21, 5.8, '#15803d', '#86efac');

        // Carrot body (volumetric 3D cylinder-cone shading)
        let bg = c.createLinearGradient(-10, 0, 10, 0);
        bg.addColorStop(0, '#9a3412');   // deep warm shadow on left
        bg.addColorStop(0.28, '#ea580c');
        bg.addColorStop(0.55, '#fb923c'); // bright midtone
        bg.addColorStop(0.75, '#fed7aa'); // glossy specular highlight!
        bg.addColorStop(1, '#c2410c');    // rim shadow on right

        c.fillStyle = bg;
        c.beginPath();
        c.moveTo(-8.5, 2);
        c.quadraticCurveTo(0, -3.5, 8.5, 2);
        c.bezierCurveTo(9, 14, 4.5, 28, 0.8, 36);
        c.quadraticCurveTo(0, 38, -0.8, 36);
        c.bezierCurveTo(-4.5, 28, -9, 14, -8.5, 2);
        c.closePath();
        c.fill();

        // Subtle dark outline for crisp volume
        c.shadowColor = 'transparent';
        c.strokeStyle = 'rgba(124, 45, 18, 0.75)';
        c.lineWidth = 1.1;
        c.stroke();

        // Glossy specular streak
        c.fillStyle = 'rgba(255, 247, 237, 0.55)';
        c.beginPath();
        c.ellipse(2.6, 12, 1.7, 7.5, 0.1, 0, Math.PI * 2);
        c.fill();

        // Carved horizontal carrot ridges
        c.strokeStyle = 'rgba(124, 45, 18, 0.45)';
        c.lineWidth = 1.1;
        const ridges = [
            [-5.5, 9, 1.5, 9.5],
            [-2.0, 16, 4.8, 15.5],
            [-4.2, 22, 1.8, 22.4],
            [-1.2, 28, 2.8, 27.8]
        ];
        for (let r of ridges) {
            c.beginPath();
            c.moveTo(r[0], r[1]);
            c.quadraticCurveTo((r[0] + r[2]) * 0.5, r[1] + 1.1, r[2], r[3]);
            c.stroke();
        }

        // Little golden festive ribbon bow at the top
        c.fillStyle = '#facc15';
        c.beginPath();
        c.arc(0, 1.5, 2.6, 0, Math.PI * 2);
        c.fill();

        c.restore();
    }

    // Draw sagging festive rope with volumetric carrots & glowing warm fairy lights
    function drawCarrotGarlandArc(c, x1, y1, x2, y2, sag, count, t) {
        c.save();
        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5 + sag;

        // Rope shadow
        c.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(x1, y1 + 4);
        c.quadraticCurveTo(midX, midY + 4, x2, y2 + 4);
        c.stroke();

        // Twine rope (warm gold-brown braided look)
        let rg = c.createLinearGradient(x1, y1, x2, y2);
        rg.addColorStop(0, '#92400e');
        rg.addColorStop(0.5, '#f59e0b');
        rg.addColorStop(1, '#92400e');
        c.strokeStyle = rg;
        c.lineWidth = 3.2;
        c.beginPath();
        c.moveTo(x1, y1);
        c.quadraticCurveTo(midX, midY, x2, y2);
        c.stroke();

        const bulbColors = ['#fde047', '#fb923c', '#f472b6', '#38bdf8', '#4ade80'];

        for (let i = 1; i <= count; i++) {
            let u = i / (count + 1);
            let inv = 1 - u;
            let px = inv * inv * x1 + 2 * inv * u * midX + u * u * x2;
            let py = inv * inv * y1 + 2 * inv * u * midY + u * u * y2;

            // Glowing fairy bulb between carrots
            if (i % 2 === 1) {
                let col = bulbColors[i % bulbColors.length];
                let pulse = 0.72 + 0.28 * Math.sin(t * 0.08 + i * 1.4);
                c.save();
                let glow = c.createRadialGradient(px, py + 7, 1, px, py + 7, 18 * pulse);
                glow.addColorStop(0, col);
                glow.addColorStop(0.45, col + '66');
                glow.addColorStop(1, 'rgba(0,0,0,0)');
                c.fillStyle = glow;
                c.beginPath();
                c.arc(px, py + 7, 18 * pulse, 0, Math.PI * 2);
                c.fill();

                c.fillStyle = '#ffffff';
                c.beginPath();
                c.arc(px, py + 7, 3.2, 0, Math.PI * 2);
                c.fill();
                c.restore();
            } else {
                // Hanging 3D carrot gently swaying
                let sway = Math.sin(t * 0.035 + i * 0.9) * 0.14;
                drawVolumetricCarrot(c, px, py + 6, 0.95, sway);
            }
        }
        c.restore();
    }

    function spawnMenuRocket(w, h) {
        const palettes = [
            ['#fb923c', '#facc15', '#fed7aa'],
            ['#f472b6', '#fde047', '#ffffff'],
            ['#38bdf8', '#a855f7', '#e0f2fe'],
            ['#4ade80', '#facc15', '#fb923c']
        ];
        menuRockets.push({
            x: 60 + Math.random() * Math.max(200, w - 120),
            y: h + 10,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -(9.5 + Math.random() * 4.5),
            targetY: 75 + Math.random() * Math.min(340, h * 0.45),
            palette: palettes[Math.floor(Math.random() * palettes.length)]
        });
    }

    function explodeMenuRocket(r) {
        let count = 36 + Math.floor(Math.random() * 20);
        for (let i = 0; i < count; i++) {
            let ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
            let spd = 1.6 + Math.random() * 5.2;
            menuSparks.push({
                x: r.x,
                y: r.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 44 + Math.random() * 26,
                maxLife: 70,
                color: r.palette[i % r.palette.length],
                size: 2.2 + Math.random() * 2.4,
                isCarrot: (i % 9 === 0)
            });
        }
        // Subtle celebratory burst confetti
        for (let i = 0; i < 8; i++) {
            menuConfetti.push({
                x: r.x + (Math.random() - 0.5) * 30,
                y: r.y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -1 - Math.random() * 2,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.16,
                life: 95 + Math.random() * 45,
                color: r.palette[i % r.palette.length]
            });
        }
    }

    function tickMenuCelebration() {
        requestAnimationFrame(tickMenuCelebration);
        if (!isBirthdayEventActive()) {
            if (menuCanvas) menuCanvas.style.display = 'none';
            return;
        }
        ensureMenuCanvas();
        const show = isMenuCelebrationVisible();
        if (!show) {
            if (menuToastTimer > 0 && typeof gameState !== 'undefined' && gameState === 'MENU') {
                menuCanvas.style.display = 'block';
                menuCtx.clearRect(0, 0, menuCanvas.width, menuCanvas.height);
                drawMenuToast(menuCtx, menuCanvas.width);
                menuToastTimer--;
            } else {
                menuCanvas.style.display = 'none';
            }
            return;
        }

        menuCanvas.style.display = 'block';
        const c = menuCtx;
        const w = menuCanvas.width;
        const h = menuCanvas.height;
        menuTime++;

        c.clearRect(0, 0, w, h);

        // Spawn fireworks periodically
        if (menuTime % 26 === 0 && menuRockets.length < 7) {
            spawnMenuRocket(w, h);
        }

        // Update & draw rockets
        for (let i = menuRockets.length - 1; i >= 0; i--) {
            let r = menuRockets[i];
            r.x += r.vx;
            r.y += r.vy;
            r.vy += 0.14;
            c.save();
            c.fillStyle = '#fde047';
            c.shadowColor = '#fb923c';
            c.shadowBlur = 12;
            c.beginPath();
            c.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
            c.fill();
            c.restore();
            if (r.y <= r.targetY || r.vy >= -1.2) {
                explodeMenuRocket(r);
                menuRockets.splice(i, 1);
            }
        }

        // Update & draw sparks
        for (let i = menuSparks.length - 1; i >= 0; i--) {
            let s = menuSparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vx *= 0.975;
            s.vy = s.vy * 0.975 + 0.065;
            s.life--;
            if (s.life <= 0) { menuSparks.splice(i, 1); continue; }
            let alpha = Math.min(1, s.life / 24);
            c.save();
            c.globalAlpha = alpha;
            if (s.isCarrot) {
                drawVolumetricCarrot(c, s.x, s.y, 0.34, Math.atan2(s.vy, s.vx) - Math.PI * 0.5);
            } else {
                c.fillStyle = s.color;
                c.shadowColor = s.color;
                c.shadowBlur = 8;
                c.beginPath();
                c.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                c.fill();
            }
            c.restore();
        }

        // Update & draw confetti
        for (let i = menuConfetti.length - 1; i >= 0; i--) {
            let cf = menuConfetti[i];
            cf.x += cf.vx + Math.sin(menuTime * 0.08 + i) * 0.4;
            cf.y += cf.vy;
            cf.vy = Math.min(2.2, cf.vy + 0.045);
            cf.rot += cf.vrot;
            cf.life--;
            if (cf.life <= 0) { menuConfetti.splice(i, 1); continue; }
            c.save();
            c.globalAlpha = Math.min(1, cf.life / 25);
            c.translate(cf.x, cf.y);
            c.rotate(cf.rot);
            c.fillStyle = cf.color;
            c.fillRect(-4, -2.5, 8, 5);
            c.restore();
        }

        // Top 3D Volumetric Carrot Garlands (two graceful arcs across the top)
        let halfW = w * 0.5;
        let arcCount = w > 900 ? 11 : 7;
        drawCarrotGarlandArc(c, -10, 6, halfW, 14, 48, arcCount, menuTime);
        drawCarrotGarlandArc(c, halfW, 14, w + 10, 6, 48, arcCount, menuTime + 20);

        // Side corner hanging carrots for rich festive framing
        drawVolumetricCarrot(c, 34, 18, 1.12, Math.sin(menuTime * 0.03) * 0.1 + 0.18);
        drawVolumetricCarrot(c, w - 34, 18, 1.12, -Math.sin(menuTime * 0.03) * 0.1 - 0.18);

        // Celebratory banner pill at very top center
        c.save();
        let pillW = Math.min(470, w - 40);
        let pillX = (w - pillW) * 0.5;
        let pillY = 12;
        c.shadowColor = 'rgba(249, 115, 22, 0.55)';
        c.shadowBlur = 18;
        let pg = c.createLinearGradient(pillX, pillY, pillX + pillW, pillY + 34);
        pg.addColorStop(0, 'rgba(67, 20, 7, 0.92)');
        pg.addColorStop(0.5, 'rgba(124, 45, 18, 0.94)');
        pg.addColorStop(1, 'rgba(67, 20, 7, 0.92)');
        c.fillStyle = pg;
        c.strokeStyle = '#fb923c';
        c.lineWidth = 2;
        c.beginPath();
        if (c.roundRect) c.roundRect(pillX, pillY, pillW, 34, 17);
        else c.rect(pillX, pillY, pillW, 34);
        c.fill();
        c.stroke();
        c.shadowBlur = 0;
        c.fillStyle = '#fef3c7';
        c.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('🥕 С ДНЁМ РОЖДЕНИЯ, ЯРОСЛАВ! 🎉', w * 0.5, pillY + 17);
        c.restore();

        if (menuToastTimer > 0) {
            drawMenuToast(c, w);
            menuToastTimer--;
        }
    }

    function drawMenuToast(c, w) {
        c.save();
        c.globalAlpha = Math.min(1, menuToastTimer / 25);
        c.fillStyle = 'rgba(15, 23, 42, 0.92)';
        c.strokeStyle = '#fb923c';
        c.lineWidth = 1.5;
        let tw = 320, th = 32, tx = (w - tw) * 0.5, ty = 58;
        c.beginPath();
        if (c.roundRect) c.roundRect(tx, ty, tw, th, 10);
        else c.rect(tx, ty, tw, th);
        c.fill();
        c.stroke();
        c.fillStyle = '#fed7aa';
        c.font = 'bold 13px "Segoe UI", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(menuToastText, w * 0.5, ty + 16);
        c.restore();
    }

    function startMenuCelebrationLoop() {
        if (menuAnimStarted) return;
        menuAnimStarted = true;
        requestAnimationFrame(tickMenuCelebration);
    }

    // =========================================================================
    // 2. CARROT TRAIL BEHIND PLAYER + CARROT WEAPON SLASH TRAIL (ALL MODES)
    // =========================================================================
    let carrotTrailParticles = [];

    function updateAndDrawCarrotTrails(c) {
        if (!isBirthdayVipUser()) return;
        if (typeof players === 'undefined' || !Array.isArray(players)) return;

        // Spawn trail behind moving VIP players
        for (let p of players) {
            if (!p || p.hp <= 0) continue;
            let spd = Math.hypot(p.vx || 0, p.vy || 0);
            if (spd > 1.4 && Math.random() < (spd > 6 ? 0.58 : 0.34)) {
                carrotTrailParticles.push({
                    x: p.x + p.width * 0.5 + (Math.random() - 0.5) * 14,
                    y: p.y + p.height * 0.62 + (Math.random() - 0.5) * 16,
                    vx: -(p.vx || 0) * 0.14 + (Math.random() - 0.5) * 0.8,
                    vy: -0.45 - Math.random() * 0.65,
                    life: 26 + Math.random() * 14,
                    maxLife: 40,
                    rot: (Math.random() - 0.5) * 1.4,
                    vrot: (Math.random() - 0.5) * 0.12,
                    isMiniCarrot: Math.random() < 0.45,
                    size: 0.24 + Math.random() * 0.14,
                    color: Math.random() < 0.7 ? '#fb923c' : '#4ade80'
                });
            }
        }

        // Update & render trail particles
        for (let i = carrotTrailParticles.length - 1; i >= 0; i--) {
            let pt = carrotTrailParticles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.vy += 0.03;
            pt.rot += pt.vrot;
            pt.life--;
            if (pt.life <= 0) {
                carrotTrailParticles.splice(i, 1);
                continue;
            }
            let a = Math.min(1, pt.life / 16);
            c.save();
            c.globalAlpha = a * 0.9;
            if (pt.isMiniCarrot) {
                drawVolumetricCarrot(c, pt.x, pt.y, pt.size, pt.rot);
            } else {
                c.fillStyle = pt.color;
                c.shadowColor = pt.color;
                c.shadowBlur = 6;
                c.beginPath();
                c.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2);
                c.fill();
            }
            c.restore();
        }
    }
    window.updateAndDrawCarrotTrails = updateAndDrawCarrotTrails;

    // Carrot weapon slash arc overlay (called in player.js when attacking in ANY mode)
    function drawCarrotWeaponTrail(c, p) {
        if (!isBirthdayVipUser() || !p) return;
        let cx = p.x + p.width * 0.5;
        let cy = p.y + p.height * 0.5;
        let dir = p.facingRight ? 1 : -1;
        let isUp = !!p.isUpSlashing;
        let isDown = !!p.isDownSlashing;
        let progress = Math.max(0, Math.min(1, 1 - (p.attackTimer || 0) / 14));

        c.save();
        c.translate(cx, cy);
        if (isUp) {
            c.rotate(-Math.PI * 0.5);
        } else if (isDown) {
            c.rotate(Math.PI * 0.5);
        } else if (dir < 0) {
            c.scale(-1, 1);
        }

        let rad = 52;
        let startA = -1.15 + progress * 0.35;
        let endA = 1.05 + progress * 0.25;

        // Outer glowing orange carrot arc
        c.shadowColor = '#f97316';
        c.shadowBlur = 16;
        c.strokeStyle = 'rgba(251, 146, 60, 0.85)';
        c.lineWidth = 10 * (1 - progress * 0.45);
        c.lineCap = 'round';
        c.beginPath();
        c.arc(8, 0, rad, startA, endA);
        c.stroke();

        // Inner bright golden-peach specular arc
        c.strokeStyle = 'rgba(254, 240, 138, 0.9)';
        c.lineWidth = 4 * (1 - progress * 0.4);
        c.beginPath();
        c.arc(8, 0, rad - 4, startA + 0.15, endA - 0.1);
        c.stroke();

        // Leafy green accent streak along the outer rim
        c.strokeStyle = 'rgba(74, 222, 128, 0.75)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(8, 0, rad + 6, startA + 0.3, endA - 0.25);
        c.stroke();

        // Tiny flying carrot tip at the leading edge of the swing
        let tipX = 8 + Math.cos(endA) * rad;
        let tipY = Math.sin(endA) * rad;
        drawVolumetricCarrot(c, tipX, tipY, 0.36, endA + Math.PI * 0.5);

        c.restore();

        // Emit carrot weapon sparks into world trail
        if (Math.random() < 0.65) {
            let ang = isUp ? -Math.PI * 0.5 : (isDown ? Math.PI * 0.5 : (dir > 0 ? 0 : Math.PI));
            ang += (Math.random() - 0.5) * 1.4;
            carrotTrailParticles.push({
                x: cx + Math.cos(ang) * 44,
                y: cy + Math.sin(ang) * 44,
                vx: Math.cos(ang) * (2.5 + Math.random() * 2.5),
                vy: Math.sin(ang) * (2.5 + Math.random() * 2.5) - 0.6,
                life: 20 + Math.random() * 12,
                maxLife: 32,
                rot: ang,
                vrot: 0.22,
                isMiniCarrot: Math.random() < 0.35,
                size: 0.28,
                color: Math.random() < 0.75 ? '#fb923c' : '#fde047'
            });
        }
    }
    window.drawCarrotWeaponTrail = drawCarrotWeaponTrail;

    // =========================================================================
    // 3. STORY MODE CARROT BUSHES (EVERYWHERE WITH GRASS — ALL EXCEPT MIRE!)
    // =========================================================================
    let storyCarrotBushes = [];
    let bushesGeneratedForCount = -1;

    function isGrassyStoryPlatform(pf) {
        if (!pf || pf.solid === false) return false;
        if (pf.isWall || pf.isCeiling || pf.isPondBottom || pf.isVineBarrier || pf.isGuardianVineBarrier || pf.isSecretWall || pf.isOneWayWall) return false;
        // Strictly exclude Gloomy Mire (Rooms 3, 4, 5) and Trials Arena
        if (pf.isRoom3 || pf.isRoom4 || pf.isRoom5 || pf.isMireFloor) return false;
        if (pf.isTrialsArenaFloor || pf.isRewardFloor || pf.isArenaLedge) return false;
        if (pf.y >= 3360) return false;
        if (pf.x >= 4700) return false;
        if ((pf.w || 0) < 95 || (pf.h || 0) > 200) return false;
        // Every non-Mire walkable platform in Sanctuary / Upper / Lower / Room 1 / Room 2 has grass/moss!
        return true;
    }

    function getStoryPlatformsList() {
        if (typeof platforms !== 'undefined' && Array.isArray(platforms) && platforms.length > 0) return platforms;
        if (Array.isArray(window.platforms) && window.platforms.length > 0) return window.platforms;
        if (Array.isArray(window._ORIGINAL_STORY_PLATFORMS) && window._ORIGINAL_STORY_PLATFORMS.length > 0) return window._ORIGINAL_STORY_PLATFORMS;
        return null;
    }

    function generateStoryCarrotBushes(forceReset = false) {
        if (!isBirthdayVipUser()) {
            storyCarrotBushes = [];
            return;
        }
        let plats = getStoryPlatformsList();
        if (!plats || plats.length === 0) return;
        if (!forceReset && bushesGeneratedForCount === plats.length && storyCarrotBushes.length > 0) return;

        bushesGeneratedForCount = plats.length;
        storyCarrotBushes = [];

        // Deterministic seeded placements on grassy platforms so bushes look hand-placed & cozy
        let seed = 44444;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        for (let pf of plats) {
            if (!isGrassyStoryPlatform(pf)) continue;
            // Place 1 bush per ~320px of grassy floor, and 1 bush on most mossy ledges >= 100px
            let count = pf.w >= 320
                ? Math.max(2, Math.min(10, Math.floor(pf.w / 320)))
                : (pf.w >= 100 && rand() < 0.78 ? 1 : 0);
            for (let i = 0; i < count; i++) {
                let segW = pf.w / count;
                let bx = pf.x + segW * (i + 0.22 + rand() * 0.56);
                // Keep clear of spawn altar / benches
                if (typeof STORY_CONFIG !== 'undefined') {
                    if (Math.abs(bx - STORY_CONFIG.BENCH_X) < 85 && Math.abs(pf.y - STORY_CONFIG.FLOOR) < 40) continue;
                    if (Math.abs(bx - STORY_CONFIG.BENCH_2_X) < 85 && Math.abs(pf.y - STORY_CONFIG.LOWER_FLOOR) < 40) continue;
                    if (Math.abs(bx - STORY_CONFIG.ALTAR_X) < 85 && Math.abs(pf.y - STORY_CONFIG.FLOOR) < 40) continue;
                }
                storyCarrotBushes.push({
                    x: Math.round(bx),
                    y: pf.y,
                    collected: false,
                    swayPhase: rand() * Math.PI * 2
                });
            }
        }
    }
    window.resetStoryCarrotBushes = () => generateStoryCarrotBushes(true);

    // Backpack helpers for «Праздничная морковь»
    function getFestiveCarrotCount() {
        if (typeof storyState === 'undefined' || !storyState || !Array.isArray(storyState.backpack)) return 0;
        let it = storyState.backpack.find(x => x && x.id === 'festive_carrot');
        return it ? (it.count || 1) : 0;
    }
    window.getFestiveCarrotCount = getFestiveCarrotCount;

    function addFestiveCarrotToBackpack(qty = 1) {
        if (typeof storyState === 'undefined' || !storyState) return;
        if (!Array.isArray(storyState.backpack)) storyState.backpack = [];
        let existing = storyState.backpack.find(x => x && x.id === 'festive_carrot');
        if (existing) {
            existing.count = Math.min(9, (existing.count || 1) + qty);
        } else {
            storyState.backpack.push({
                id: 'festive_carrot',
                name: 'Праздничная морковь',
                icon: '🥕',
                count: qty,
                desc: 'Хрустящая праздничная морковь! Съешьте клавишей моркови или из рюкзака: +1 оранжевое доп. ХП (до урона или скамейки) и 2 фейерверка по бокам, наносящие по 1 урону в области.'
            });
        }
        updateMobileCarrotButtonVisibility();
        if (typeof window.autoSaveStoryProgress === 'function') window.autoSaveStoryProgress();
    }

    // Update & draw tall, lush carrot bushes in Story Mode
    function updateAndDrawStoryCarrotBushes(c) {
        if (!isBirthdayVipUser() || !window.isStoryMode) return;
        if (typeof storyState === 'undefined' || !storyState || !storyState.active) return;

        generateStoryCarrotBushes(false);

        let t = (typeof frameCount !== 'undefined' ? frameCount : Date.now() * 0.06);
        let pLead = (typeof players !== 'undefined' && players[0]) ? players[0] : null;

        for (let b of storyCarrotBushes) {
            if (b.collected) continue;

            // Generous pickup check on player touch
            if (pLead && pLead.hp > 0) {
                let pcx = pLead.x + pLead.width * 0.5;
                let pcy = pLead.y + pLead.height * 0.5;
                if (Math.abs(pcx - b.x) < 42 && Math.abs(pcy - (b.y - 26)) < 56) {
                    b.collected = true;
                    addFestiveCarrotToBackpack(1);
                    if (typeof playSound === 'function') playSound('heal');
                    if (typeof showStoryBanner === 'function') {
                        let cnt = getFestiveCarrotCount();
                        showStoryBanner(`🥕 Подобрана «Праздничная морковь»! (В рюкзаке: ${cnt})`);
                    }
                    // Burst of soil & festive leaves
                    for (let k = 0; k < 16; k++) {
                        carrotTrailParticles.push({
                            x: b.x + (Math.random() - 0.5) * 24,
                            y: b.y - 20,
                            vx: (Math.random() - 0.5) * 5.2,
                            vy: -2.4 - Math.random() * 4.5,
                            life: 30 + Math.random() * 14,
                            maxLife: 44,
                            rot: Math.random() * 6,
                            vrot: 0.22,
                            isMiniCarrot: k < 4,
                            size: 0.34,
                            color: k % 2 === 0 ? '#fb923c' : '#4ade80'
                        });
                    }
                    continue;
                }
            }

            // Draw tall, lush festive carrot bush (~56px tall, drawn ABOVE grass!)
            if (!c) continue;
            let sway = Math.sin(t * 0.045 + b.swayPhase) * 0.1;
            let bob = Math.sin(t * 0.07 + b.swayPhase) * 2.2;
            c.save();
            c.translate(b.x, b.y);

            // Warm golden-orange festive aura so the bush stands out cleanly against dark forest/moss
            let gg = c.createRadialGradient(0, -30, 4, 0, -30, 46);
            gg.addColorStop(0, 'rgba(251, 146, 60, 0.45)');
            gg.addColorStop(0.55, 'rgba(250, 204, 21, 0.16)');
            gg.addColorStop(1, 'rgba(251, 146, 60, 0)');
            c.fillStyle = gg;
            c.beginPath();
            c.arc(0, -30, 46, 0, Math.PI * 2);
            c.fill();

            // Back bush silhouette (deep forest green with soft shadow)
            c.fillStyle = '#0f3d21';
            c.beginPath();
            c.arc(-18, -14, 15, 0, Math.PI * 2);
            c.arc(18, -14, 15, 0, Math.PI * 2);
            c.arc(-8, -24, 17, 0, Math.PI * 2);
            c.arc(8, -24, 17, 0, Math.PI * 2);
            c.arc(0, -30, 18, 0, Math.PI * 2);
            c.fill();

            // Three bright volumetric carrots rising proudly out of the bush!
            drawVolumetricCarrot(c, -13, -44 + bob * 0.6, 0.72, -0.35 + sway);
            drawVolumetricCarrot(c, 13, -44 - bob * 0.6, 0.72, 0.35 + sway);
            drawVolumetricCarrot(c, 0, -52 + bob, 0.92, sway * 0.8);

            // Front lush bright-green bush tufts framing the base of the carrots
            c.fillStyle = '#16a34a';
            c.beginPath();
            c.arc(-16, -10, 11, 0, Math.PI * 2);
            c.arc(16, -10, 11, 0, Math.PI * 2);
            c.arc(-6, -16, 12, 0, Math.PI * 2);
            c.arc(6, -16, 12, 0, Math.PI * 2);
            c.fill();

            // Bright leafy highlights
            c.fillStyle = '#4ade80';
            c.beginPath();
            c.arc(-12, -13, 5.5, 0, Math.PI * 2);
            c.arc(11, -13, 5.5, 0, Math.PI * 2);
            c.arc(0, -18, 6.5, 0, Math.PI * 2);
            c.fill();

            // Little floating golden sparkle above bush
            let spY = -62 + Math.sin(t * 0.1 + b.swayPhase) * 5;
            c.fillStyle = '#fef08a';
            c.shadowColor = '#facc15';
            c.shadowBlur = 8;
            c.beginPath();
            c.arc(Math.cos(t * 0.06 + b.swayPhase) * 10, spY, 2.5, 0, Math.PI * 2);
            c.fill();

            c.restore();
        }
    }
    window.updateAndDrawStoryCarrotBushes = updateAndDrawStoryCarrotBushes;

    // =========================================================================
    // 4. EATING «ПРАЗДНИЧНАЯ МОРКОВЬ»: +1 ORANGE EXTRA HP + 2 SIDE FIREWORKS
    // =========================================================================
    let activeCarrotFireworks = [];

    function dealFireworkAreaDamage(fx, fy, radius, dmg, ownerPlayer) {
        // 1. Main arena boss
        if (typeof boss !== 'undefined' && boss && boss.hp > 0 && !window.isStoryMode) {
            let bcx = boss.x + (boss.width || 60) * 0.5;
            let bcy = boss.y + (boss.height || 80) * 0.5;
            if (Math.hypot(bcx - fx, bcy - fy) <= radius + 40) {
                if (typeof tryDamageBoss === 'function') tryDamageBoss(dmg, ownerPlayer);
                else boss.hp = Math.max(0, boss.hp - dmg);
            }
        }
        // 2. Story Mire Boss («Теневой Ловчий»)
        if (typeof storyState !== 'undefined' && storyState && storyState.mireBoss && storyState.mireBoss.hp > 0) {
            let mb = storyState.mireBoss;
            let mcx = mb.x + (mb.w || 60) * 0.5;
            let mcy = mb.y + (mb.h || 80) * 0.5;
            if (Math.hypot(mcx - fx, mcy - fy) <= radius + 45) {
                mb.hp = Math.max(0, mb.hp - dmg);
                mb.hitFlash = 14;
                if (typeof playSound === 'function') playSound('hitBoss');
            }
        }
        // 3. Story Room 3/4/5 & Grotto standard enemies
        const hitEnemyArray = (arr) => {
            if (!Array.isArray(arr)) return;
            for (let en of arr) {
                if (!en || en.dead || en.hp <= 0) continue;
                let ew = en.w || en.width || 36;
                let eh = en.h || en.height || 36;
                let ecx = en.x + ew * 0.5;
                let ecy = en.y + eh * 0.5;
                if (Math.hypot(ecx - fx, ecy - fy) <= radius + Math.max(ew, eh) * 0.5) {
                    en.hp = Math.max(0, en.hp - dmg);
                    en.hitFlash = 14;
                    if (en.hp <= 0) en.dead = true;
                    if (typeof playSound === 'function') playSound('hitBoss');
                }
            }
        };
        if (typeof storyState !== 'undefined' && storyState) {
            hitEnemyArray(storyState.mireEnemies);
            hitEnemyArray(storyState.enemies);
        }
        if (typeof window.customEnemies !== 'undefined') hitEnemyArray(window.customEnemies);
        if (typeof window.STORY_CUSTOM_ENEMIES !== 'undefined') hitEnemyArray(window.STORY_CUSTOM_ENEMIES);
        if (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active) {
            hitEnemyArray(storyTrials.enemies);
            if (storyTrials.boss && storyTrials.boss.hp > 0) {
                let tb = storyTrials.boss;
                if (Math.hypot((tb.x + (tb.w || 50) * 0.5) - fx, (tb.y + (tb.h || 60) * 0.5) - fy) <= radius + 45) {
                    tb.hp = Math.max(0, tb.hp - dmg);
                    tb.hitFlash = 14;
                }
            }
        }
    }

    function spawnSideFireworkBurst(fx, fy, ownerPlayer) {
        const radius = 110;
        dealFireworkAreaDamage(fx, fy, radius, 1, ownerPlayer);

        const colors = ['#fb923c', '#facc15', '#f472b6', '#4ade80', '#38bdf8', '#ffffff'];
        let sparks = [];
        for (let i = 0; i < 28; i++) {
            let ang = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.2;
            let spd = 2.2 + Math.random() * 5.2;
            sparks.push({
                x: fx, y: fy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                color: colors[i % colors.length],
                size: 2.5 + Math.random() * 2.5,
                isCarrot: (i % 7 === 0)
            });
        }
        activeCarrotFireworks.push({
            x: fx, y: fy,
            r: 12,
            maxR: radius,
            timer: 34,
            maxTimer: 34,
            sparks: sparks
        });
    }

    function updateAndDrawCarrotFireworks(c) {
        if (!activeCarrotFireworks.length) return;
        for (let i = activeCarrotFireworks.length - 1; i >= 0; i--) {
            let fw = activeCarrotFireworks[i];
            fw.timer--;
            if (fw.timer <= 0) {
                activeCarrotFireworks.splice(i, 1);
                continue;
            }
            let p = 1 - fw.timer / fw.maxTimer;
            fw.r = 12 + (fw.maxR - 12) * Math.sin(p * Math.PI * 0.5);

            if (c) {
                c.save();
                // Expanding festive AoE shockwave ring
                c.globalAlpha = (1 - p) * 0.85;
                let rg = c.createRadialGradient(fw.x, fw.y, fw.r * 0.2, fw.x, fw.y, fw.r);
                rg.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
                rg.addColorStop(0.7, 'rgba(249, 115, 22, 0.22)');
                rg.addColorStop(1, 'rgba(249, 115, 22, 0)');
                c.fillStyle = rg;
                c.beginPath();
                c.arc(fw.x, fw.y, fw.r, 0, Math.PI * 2);
                c.fill();

                c.strokeStyle = '#fb923c';
                c.lineWidth = 3 * (1 - p) + 1;
                c.beginPath();
                c.arc(fw.x, fw.y, fw.r, 0, Math.PI * 2);
                c.stroke();

                // Update & draw burst sparks
                for (let sp of fw.sparks) {
                    sp.x += sp.vx;
                    sp.y += sp.vy;
                    sp.vx *= 0.94;
                    sp.vy = sp.vy * 0.94 + 0.08;
                    c.globalAlpha = Math.max(0, 1 - p * 1.05);
                    if (sp.isCarrot) {
                        drawVolumetricCarrot(c, sp.x, sp.y, 0.36, Math.atan2(sp.vy, sp.vx));
                    } else {
                        c.fillStyle = sp.color;
                        c.shadowColor = sp.color;
                        c.shadowBlur = 8;
                        c.beginPath();
                        c.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
                        c.fill();
                    }
                }
                c.restore();
            }
        }
    }
    window.updateAndDrawCarrotFireworks = updateAndDrawCarrotFireworks;

    function eatFestiveCarrot(fromBackpack = false) {
        if (typeof players === 'undefined' || !players[0]) return false;
        let p = players[0];
        if (p.hp <= 0) return false;

        if (typeof storyState === 'undefined' || !storyState || !Array.isArray(storyState.backpack)) return false;
        let idx = storyState.backpack.findIndex(x => x && x.id === 'festive_carrot');
        if (idx === -1) return false;

        let item = storyState.backpack[idx];
        let curCount = item.count || 1;
        if (curCount > 1) {
            item.count = curCount - 1;
        } else {
            storyState.backpack.splice(idx, 1);
        }

        // Grant +1 persistent orange extra HP (removed only on damage or bench rest!)
        p.carrotHp = (p.carrotHp || 0) + 1;

        // Spawn 2 fireworks on left & right sides of the player, dealing 1 AoE damage each!
        let cx = p.x + p.width * 0.5;
        let cy = p.y + p.height * 0.45;
        spawnSideFireworkBurst(cx - 95, cy - 10, p);
        spawnSideFireworkBurst(cx + 95, cy - 10, p);

        if (typeof playSound === 'function') {
            playSound('heal');
            playSound('parry');
        }
        if (typeof triggerShake === 'function') triggerShake(6, 12);
        if (typeof showStoryBanner === 'function') {
            showStoryBanner('🥕 Съедена «Праздничная морковь»! +1 🧡 Доп. ХП и 2 фейерверка!');
        }
        if (typeof window.autoSaveStoryProgress === 'function') window.autoSaveStoryProgress();
        updateMobileCarrotButtonVisibility();
        if (fromBackpack && typeof window.openStoryBackpackModal === 'function') {
            window.openStoryBackpackModal();
        }
        return true;
    }
    window.eatFestiveCarrot = eatFestiveCarrot;

    // Clear orange carrot extra HP on bench rest + respawn carrot bushes
    function onStoryBenchRestBirthday() {
        if (typeof players !== 'undefined' && Array.isArray(players)) {
            for (let p of players) {
                if (p && p.carrotHp > 0) p.carrotHp = 0;
            }
        }
        if (isBirthdayVipUser()) {
            generateStoryCarrotBushes(true);
        }
    }
    window.onStoryBenchRestBirthday = onStoryBenchRestBirthday;

    // =========================================================================
    // 5. MOBILE ORANGE CARROT BUTTON VISIBILITY + KEYBOARD / GAMEPAD (SINGLE & COMBO)
    // =========================================================================
    function updateMobileCarrotButtonVisibility() {
        let btn = document.getElementById('m-carrot');
        if (!btn) return;
        if (window.mobileLayoutEditMode) return;
        let mobUi = document.getElementById('mobile-ui');
        let isTouchVisible = mobUi && mobUi.style.display === 'flex';
        let count = getFestiveCarrotCount();
        let show = isTouchVisible && count > 0 && (typeof gameState !== 'undefined' && gameState === 'PLAYING');
        btn.style.display = show ? 'flex' : 'none';
        if (show) {
            btn.innerHTML = `🥕<span style="position:absolute;bottom:2px;right:5px;font-size:11px;font-weight:900;color:#fff7ed;text-shadow:0 1px 3px #000;">${count}</span>`;
        }
    }
    window.updateMobileCarrotButtonVisibility = updateMobileCarrotButtonVisibility;

    function getConfiguredCarrotKeyCode() {
        try {
            if (typeof userControls !== 'undefined' && userControls) {
                let scheme = 'SCHEME_1';
                if (typeof p1InputType !== 'undefined') {
                    if (p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER') scheme = 'SCHEME_2';
                    else if (p1InputType === 'DUO_KEYBOARD_P1' && userControls.DUO_KEYBOARD && userControls.DUO_KEYBOARD.p1) {
                        return userControls.DUO_KEYBOARD.p1.carrot || 'KeyV';
                    }
                }
                if (userControls[scheme] && userControls[scheme].carrot) return userControls[scheme].carrot;
                if (userControls.SCHEME_1 && userControls.SCHEME_1.carrot) return userControls.SCHEME_1.carrot;
            }
        } catch (e) {}
        return 'KeyV';
    }

    // Listen for [V]/[М] in menu (Timur toggle during birthday event)
    window.addEventListener('keydown', (e) => {
        if (!isBirthdayEventActive()) return;
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (window.rebindingActive) return;

        let code = (typeof normalizeKeyCode === 'function') ? normalizeKeyCode(e) : (e.code || e.key);
        let keyLow = (e.key || '').toLowerCase();

        if (typeof gameState !== 'undefined' && gameState === 'MENU') {
            if (code === 'KeyV' || keyLow === 'v' || keyLow === 'м') {
                if (isTimurAccount()) {
                    timurMenuFireworksEnabled = !timurMenuFireworksEnabled;
                    menuToastText = timurMenuFireworksEnabled
                        ? '🎆 Праздничное меню Ярослава: ВКЛ (V)'
                        : '🎆 Праздничное меню Ярослава: ВЫКЛ (V)';
                    menuToastTimer = 110;
                    if (typeof playSound === 'function') playSound('parry');
                }
            }
        }
    });

    // Universal 60fps rising-edge poll for eating «Праздничная морковь» via Keyboard (single or combo) AND Gamepad (single or combo)!
    let prevCarrotInputDown = false;
    function pollCarrotHotkeyAndGamepadLoop() {
        requestAnimationFrame(pollCarrotHotkeyAndGamepadLoop);
        if (window.rebindingActive || window.mobileLayoutEditMode) {
            prevCarrotInputDown = false;
            return;
        }
        if (typeof gameState === 'undefined' || gameState !== 'PLAYING') {
            prevCarrotInputDown = false;
            return;
        }
        if (getFestiveCarrotCount() <= 0) {
            prevCarrotInputDown = false;
            return;
        }
        let activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) return;

        let kbBound = getConfiguredCarrotKeyCode();
        let kbDown = (typeof isKeyPressed === 'function') ? isKeyPressed(kbBound) : false;
        let gpDown = false;
        if (typeof getGamepadInput === 'function') {
            let gp0 = getGamepadInput(0);
            if (gp0 && gp0.carrot) gpDown = true;
        }
        let nowDown = !!(kbDown || gpDown);
        if (nowDown && !prevCarrotInputDown) {
            eatFestiveCarrot(false);
        }
        prevCarrotInputDown = nowDown;
    }

    // Wire touch button click/touchstart
    window.addEventListener('DOMContentLoaded', () => {
        startMenuCelebrationLoop();
        pollCarrotHotkeyAndGamepadLoop();
        let btn = document.getElementById('m-carrot');
        if (btn) {
            const onUse = (ev) => {
                if (window.mobileLayoutEditMode) return;
                ev.preventDefault();
                ev.stopPropagation();
                eatFestiveCarrot(false);
            };
            btn.addEventListener('touchstart', onUse, { passive: false });
            btn.addEventListener('click', onUse);
        }
    });

    // Also start immediately if DOM already loaded
    if (document.readyState !== 'loading') {
        startMenuCelebrationLoop();
        pollCarrotHotkeyAndGamepadLoop();
    }
})();
