// =============================================================================
// SILKSONG v92.1: CUSTOM WORLD OBJECTS RUNTIME ENGINE
// Supports Map Editor-placed:
// 1. Custom Background Zones (gradients, patterns, atmospheric particles)
// 2. Pickups: Keys (🔑), HP Hearts (❤️), Max-HP Masks (🎭)
// 3. Enemies & Custom-Created Monsters (patrol, flyer, shooter, chaser, jumper)
// =============================================================================

(function() {
    'use strict';

    const TEMPLATES_KEY = 'silksong_custom_enemy_templates_v1';

    // Live world arrays (saved/loaded/exported by editor.js)
    window.STORY_BACKGROUNDS = window.STORY_BACKGROUNDS || [];
    window.STORY_PICKUPS = window.STORY_PICKUPS || [];
    window.STORY_CUSTOM_ENEMIES = window.STORY_CUSTOM_ENEMIES || [];

    // Built-in Enemy Presets + User-created templates
    const DEFAULT_ENEMY_TEMPLATES = [
        {
            tplId: 'tpl_crawler', name: 'Мховичок', ai: 'patrol', shape: 'crawler',
            hp: 3, dmg: 1, speed: 1.4, w: 36, h: 24, patrolRange: 180,
            color: '#15803d', glowColor: '#4ade80', pogoable: true, shootInterval: 110, projSpeed: 4.5
        },
        {
            tplId: 'tpl_fly', name: 'Шёлковая Мошка', ai: 'flyer', shape: 'fly',
            hp: 2, dmg: 1, speed: 1.3, w: 34, h: 26, patrolRange: 150,
            color: '#334155', glowColor: '#38bdf8', pogoable: true, shootInterval: 120, projSpeed: 4.5
        },
        {
            tplId: 'tpl_spitter', name: 'Споровый Плевун', ai: 'shooter', shape: 'slime',
            hp: 4, dmg: 1, speed: 0.7, w: 38, h: 28, patrolRange: 110,
            color: '#6b21a8', glowColor: '#e879f9', pogoable: true, shootInterval: 105, projSpeed: 5.0
        },
        {
            tplId: 'tpl_demon', name: 'Болотный Демон', ai: 'chaser', shape: 'demon',
            hp: 5, dmg: 1, speed: 2.3, w: 36, h: 32, patrolRange: 260,
            color: '#1e1b4b', glowColor: '#f43f5e', pogoable: true, shootInterval: 95, projSpeed: 5.5
        },
        {
            tplId: 'tpl_knight', name: 'Теневой Страж', ai: 'jumper', shape: 'knight',
            hp: 8, dmg: 1, speed: 2.1, w: 36, h: 48, patrolRange: 240,
            color: '#0f172a', glowColor: '#00e5ff', pogoable: true, shootInterval: 100, projSpeed: 5.5
        }
    ];

    function loadEnemyTemplates() {
        let userList = [];
        try {
            let raw = localStorage.getItem(TEMPLATES_KEY);
            if (raw) {
                let parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) userList = parsed;
            }
        } catch (e) {}
        return DEFAULT_ENEMY_TEMPLATES.map(t => Object.assign({}, t)).concat(userList);
    }

    function saveUserEnemyTemplate(tpl) {
        let userList = [];
        try {
            let raw = localStorage.getItem(TEMPLATES_KEY);
            if (raw) {
                let parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) userList = parsed;
            }
        } catch (e) {}
        let idx = userList.findIndex(t => t.tplId === tpl.tplId);
        let clean = Object.assign({}, tpl, { isCustomTemplate: true });
        if (idx >= 0) userList[idx] = clean;
        else userList.push(clean);
        try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(userList)); } catch (e) {}
        window.CUSTOM_ENEMY_TEMPLATES = loadEnemyTemplates();
        return clean;
    }

    function deleteUserEnemyTemplate(tplId) {
        let userList = [];
        try {
            let raw = localStorage.getItem(TEMPLATES_KEY);
            if (raw) {
                let parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) userList = parsed.filter(t => t.tplId !== tplId);
            }
        } catch (e) {}
        try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(userList)); } catch (e) {}
        window.CUSTOM_ENEMY_TEMPLATES = loadEnemyTemplates();
    }

    window.CUSTOM_ENEMY_TEMPLATES = loadEnemyTemplates();
    window.saveUserEnemyTemplate = saveUserEnemyTemplate;
    window.deleteUserEnemyTemplate = deleteUserEnemyTemplate;

    function createEnemyFromTemplate(tpl, x, y) {
        let t = tpl || DEFAULT_ENEMY_TEMPLATES[0];
        let hp = Math.max(1, Number(t.hp) || 3);
        return {
            id: 'en_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999),
            name: t.name || 'Враг',
            ai: t.ai || 'patrol',
            shape: t.shape || 'crawler',
            x: Math.round(x),
            y: Math.round(y),
            spawnX: Math.round(x),
            spawnY: Math.round(y),
            w: Math.max(18, Number(t.w) || 36),
            h: Math.max(18, Number(t.h) || 28),
            hp: hp,
            maxHp: hp,
            dmg: Math.max(0.5, Number(t.dmg) || 1),
            speed: Math.max(0.2, Number(t.speed) || 1.5),
            patrolRange: Math.max(40, Number(t.patrolRange) || 180),
            color: t.color || '#15803d',
            glowColor: t.glowColor || '#4ade80',
            pogoable: t.pogoable !== false,
            shootInterval: Math.max(30, Number(t.shootInterval) || 105),
            projSpeed: Math.max(2, Number(t.projSpeed) || 5.0),
            vx: 0,
            vy: 0,
            dir: 1,
            phase: Math.random() * Math.PI * 2,
            hitTimer: 0,
            shootTimer: 50,
            jumpCooldown: 40,
            dead: false,
            projectiles: []
        };
    }
    window.createEnemyFromTemplate = createEnemyFromTemplate;

    // Safe key checker used by editor.js transitions/portals too
    window.hasStoryKey = function(keyId) {
        if (!keyId) return true;
        if (typeof storyState === 'undefined' || !storyState) return false;
        if (keyId === 'mire_key' && storyState.mireKeyCollected) return true;
        return !!(storyState.customKeys && storyState.customKeys[keyId]);
    };

    // =========================================================================
    // 1. RENDER CUSTOM BACKGROUND ZONES (BEHIND PLATFORMS)
    // =========================================================================
    function drawCustomBackgrounds() {
        if (typeof ctx === 'undefined' || !ctx) return;
        let list = window.STORY_BACKGROUNDS;
        if (!list || list.length === 0) return;

        let cx = typeof camX !== 'undefined' ? camX : 0;
        let cy = typeof camY !== 'undefined' ? camY : 0;
        let gw = typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000;
        let gh = typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400;
        let now = Date.now();

        // Sort by zIndex ascending (lower drawn first / further back)
        let sorted = list.slice().sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

        for (let bg of sorted) {
            if (!bg || !bg.w || !bg.h) continue;
            if (bg.x + bg.w < cx - 80 || bg.x > cx + gw + 80 || bg.y + bg.h < cy - 80 || bg.y > cy + gh + 80) continue;

            ctx.save();
            ctx.globalAlpha = Math.max(0.05, Math.min(1, bg.opacity !== undefined ? bg.opacity : 0.95));

            // Clip to zone rectangle so patterns & particles stay strictly inside!
            ctx.beginPath();
            ctx.rect(bg.x, bg.y, bg.w, bg.h);
            ctx.clip();

            // 1. Base Fill / Gradient
            let topCol = bg.topColor || '#07101f';
            let botCol = bg.bottomColor || '#0f2438';
            if (bg.theme === 'solid') {
                ctx.fillStyle = topCol;
                ctx.fillRect(bg.x, bg.y, bg.w, bg.h);
            } else {
                let g = ctx.createLinearGradient(bg.x, bg.y, bg.x, bg.y + bg.h);
                g.addColorStop(0, topCol);
                g.addColorStop(1, botCol);
                ctx.fillStyle = g;
                ctx.fillRect(bg.x, bg.y, bg.w, bg.h);
            }

            // 2. Architectural / Organic Patterns
            let pat = bg.pattern || 'none';
            if (pat === 'bricks') {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.lineWidth = 1.5;
                let bw = 48, bh = 26;
                let startY = Math.max(bg.y, Math.floor(cy / bh) * bh);
                let endY = Math.min(bg.y + bg.h, cy + gh + bh);
                let startX = Math.max(bg.x, Math.floor(cx / bw) * bw - bw);
                let endX = Math.min(bg.x + bg.w, cx + gw + bw);
                ctx.beginPath();
                for (let row = 0, ry = startY; ry <= endY; ry += bh, row++) {
                    ctx.moveTo(startX, ry);
                    ctx.lineTo(endX, ry);
                    let off = (Math.floor(ry / bh) % 2) * (bw / 2);
                    for (let rx = startX + off; rx <= endX; rx += bw) {
                        ctx.moveTo(rx, ry);
                        ctx.lineTo(rx, ry + bh);
                    }
                }
                ctx.stroke();
            } else if (pat === 'pillars') {
                let pStep = 220;
                let startX = Math.floor(bg.x / pStep) * pStep;
                for (let px = startX; px < bg.x + bg.w; px += pStep) {
                    if (px + 44 < cx - 60 || px > cx + gw + 60) continue;
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
                    ctx.fillRect(px, bg.y, 44, bg.h);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                    ctx.fillRect(px + 6, bg.y, 8, bg.h);
                    ctx.fillRect(px - 6, bg.y, 56, 16);
                    ctx.fillRect(px - 6, bg.y + bg.h - 18, 56, 18);
                }
            } else if (pat === 'arches') {
                let aStep = 240;
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                ctx.lineWidth = 3;
                for (let ax = bg.x + 120; ax < bg.x + bg.w; ax += aStep) {
                    if (ax + 120 < cx - 60 || ax - 120 > cx + gw + 60) continue;
                    ctx.beginPath();
                    ctx.moveTo(ax - 75, bg.y + bg.h);
                    ctx.lineTo(ax - 75, bg.y + 110);
                    ctx.quadraticCurveTo(ax, bg.y + 18, ax + 75, bg.y + 110);
                    ctx.lineTo(ax + 75, bg.y + bg.h);
                    ctx.stroke();
                }
            } else if (pat === 'trees') {
                let tStep = 170;
                for (let tx = bg.x + 60; tx < bg.x + bg.w; tx += tStep) {
                    if (tx + 80 < cx - 60 || tx - 80 > cx + gw + 60) continue;
                    let wTrunk = 20 + ((tx * 7) % 18);
                    ctx.fillStyle = 'rgba(4, 14, 18, 0.45)';
                    ctx.fillRect(tx - wTrunk / 2, bg.y, wTrunk, bg.h);
                    ctx.beginPath();
                    ctx.arc(tx, bg.y + bg.h * 0.26, 62, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (pat === 'crystals') {
                let cStep = 160;
                for (let kx = bg.x + 50; kx < bg.x + bg.w; kx += cStep) {
                    if (kx + 50 < cx - 60 || kx - 50 > cx + gw + 60) continue;
                    let ch = 45 + ((kx * 13) % 55);
                    let pulse = 0.22 + Math.sin(now * 0.003 + kx) * 0.08;
                    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
                    ctx.beginPath();
                    ctx.moveTo(kx - 14, bg.y + bg.h);
                    ctx.lineTo(kx - 4, bg.y + bg.h - ch);
                    ctx.lineTo(kx + 12, bg.y + bg.h - ch * 0.65);
                    ctx.lineTo(kx + 18, bg.y + bg.h);
                    ctx.closePath();
                    ctx.fill();
                }
            } else if (pat === 'vines') {
                ctx.strokeStyle = 'rgba(34, 197, 94, 0.28)';
                ctx.lineWidth = 2;
                for (let vx = bg.x + 28; vx < bg.x + bg.w; vx += 56) {
                    if (vx < cx - 30 || vx > cx + gw + 30) continue;
                    let vh = 55 + ((vx * 19) % 110);
                    let sway = Math.sin(now * 0.0018 + vx * 0.04) * 8;
                    ctx.beginPath();
                    ctx.moveTo(vx, bg.y);
                    ctx.quadraticCurveTo(vx + sway, bg.y + vh * 0.5, vx + sway * 1.4, bg.y + vh);
                    ctx.stroke();
                }
            }

            // 3. Atmosphere Particles inside zone
            let atm = bg.atmosphere || 'none';
            if (atm === 'rain') {
                ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                let cnt = Math.min(48, Math.max(12, Math.floor(bg.w / 45)));
                for (let i = 0; i < cnt; i++) {
                    let rx = bg.x + ((i * 97 + now * 0.12) % bg.w);
                    let ry = bg.y + ((i * 131 + now * 0.55) % bg.h);
                    if (rx < cx - 20 || rx > cx + gw + 20) continue;
                    ctx.moveTo(rx, ry);
                    ctx.lineTo(rx - 4, ry + 14);
                }
                ctx.stroke();
            } else if (atm === 'spores' || atm === 'embers') {
                let isEmber = (atm === 'embers');
                ctx.fillStyle = isEmber ? 'rgba(251, 146, 60, 0.55)' : 'rgba(134, 239, 172, 0.45)';
                let cnt = Math.min(36, Math.max(10, Math.floor(bg.w / 60)));
                for (let i = 0; i < cnt; i++) {
                    let px = bg.x + ((i * 83 + Math.sin(now * 0.001 + i) * 35 + bg.w) % bg.w);
                    let py = bg.y + ((bg.h - ((i * 71 + now * (isEmber ? 0.06 : 0.025)) % bg.h)) % bg.h);
                    if (px < cx - 20 || px > cx + gw + 20) continue;
                    ctx.beginPath();
                    ctx.arc(px, py, isEmber ? 2.1 : 2.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (atm === 'mist') {
                let mistG = ctx.createLinearGradient(bg.x, bg.y + bg.h - 90, bg.x, bg.y + bg.h);
                mistG.addColorStop(0, 'rgba(148, 163, 184, 0)');
                mistG.addColorStop(1, 'rgba(148, 163, 184, 0.18)');
                ctx.fillStyle = mistG;
                ctx.fillRect(bg.x, bg.y + bg.h - 90, bg.w, 90);
            }

            ctx.restore();
        }
    }
    window.drawCustomBackgrounds = drawCustomBackgrounds;

    // =========================================================================
    // 2. UPDATE CUSTOM PICKUPS (KEYS, HP HEARTS, MAX-HP MASKS) & ENEMIES
    // =========================================================================
    function rectHit(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function updateCustomWorldObjects() {
        if (typeof players === 'undefined' || !players || players.length === 0) return;
        let now = Date.now();

        // --- A. PICKUPS (🔑 Keys, ❤️ HP Hearts, 🎭 Max-HP Masks) ---
        let pickups = window.STORY_PICKUPS || [];
        for (let pk of pickups) {
            if (!pk || pk.collected) continue;
            let pBox = { x: pk.x - 18, y: pk.y - 18, w: 36, h: 36 };
            for (let pl of players) {
                if (!pl || pl.hp <= 0 || pl.isDowned) continue;
                let hBox = { x: pl.x, y: pl.y, w: pl.width || 30, h: pl.height || 45 };
                if (!rectHit(hBox, pBox)) continue;

                if (pk.kind === 'hp') {
                    // Only pick up HP heart if at least one hero is missing HP
                    let needsHeal = players.some(h => h && h.hp > 0 && h.hp < (h.maxHp || 5));
                    if (!needsHeal) continue;
                    let amt = Number(pk.amount) || 2;
                    for (let h of players) {
                        if (h && h.hp > 0) {
                            h.hp = Math.min(h.maxHp || 5, h.hp + amt);
                        }
                    }
                    pk.collected = true;
                    if (typeof playSound === 'function') playSound('lightChime');
                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(pk.x, pk.y, { count: 16, color: '#ef4444', coreColor: '#ffffff', speed: 4, dirY: -2, kind: 'spark' });
                    }
                    if (typeof showStoryBanner === 'function') showStoryBanner(`❤️ Восстановлено +${amt} ОЗ!`);
                    break;
                } else if (pk.kind === 'mask') {
                    let addMax = Math.max(1, Number(pk.amount) || 1);
                    for (let h of players) {
                        if (h) {
                            h.maxHp = (h.maxHp || 5) + addMax;
                            h.hp = h.maxHp;
                        }
                    }
                    pk.collected = true;
                    if (typeof storyState !== 'undefined' && storyState) {
                        if (!storyState.collectedMasks) storyState.collectedMasks = {};
                        storyState.collectedMasks[pk.id] = true;
                    }
                    if (typeof playSound === 'function') {
                        playSound('lightChime');
                        playSound('absorb');
                    }
                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(pk.x, pk.y, { count: 24, color: '#38bdf8', coreColor: '#ffffff', speed: 5, dirY: -2, kind: 'spark' });
                    }
                    if (typeof flashAlpha !== 'undefined') flashAlpha = 0.5;
                    if (typeof showStoryBanner === 'function') {
                        showStoryBanner(`🎭 ${pk.name || 'Маска Жизни'}! Макс. ОЗ увеличено (+${addMax} ❤️)`);
                    }
                    if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
                    break;
                } else if (pk.kind === 'key') {
                    let kid = pk.keyId || pk.id || 'custom_key';
                    pk.collected = true;
                    if (typeof storyState !== 'undefined' && storyState) {
                        if (!storyState.customKeys) storyState.customKeys = {};
                        storyState.customKeys[kid] = true;
                        if (kid === 'mire_key') storyState.mireKeyCollected = true;
                    }
                    if (typeof addStoryBackpackItem === 'function') {
                        addStoryBackpackItem({
                            id: kid,
                            name: pk.name || 'Ключ',
                            icon: '🔑',
                            desc: `Ключ (${kid}). Открывает запертые проходы и порталы.`
                        });
                    }
                    if (typeof playSound === 'function') {
                        playSound('lightChime');
                        playSound('parry');
                    }
                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(pk.x, pk.y, { count: 20, color: pk.color || '#facc15', coreColor: '#ffffff', speed: 4.5, dirY: -2, kind: 'spark' });
                    }
                    if (typeof showStoryBanner === 'function') showStoryBanner(`🔑 Получен ключ: ${pk.name || kid}!`);
                    if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
                    break;
                }
            }
        }

        // --- B. CUSTOM ENEMIES ---
        let enemies = window.STORY_CUSTOM_ENEMIES || [];
        let plats = (typeof platforms !== 'undefined' && platforms) ? platforms : [];
        let lead = players[0];

        for (let en of enemies) {
            if (!en || en.dead) continue;
            if (en.spawnX === undefined) en.spawnX = en.x;
            if (en.spawnY === undefined) en.spawnY = en.y;
            if (en.hitTimer > 0) en.hitTimer--;
            en.phase = (en.phase || 0) + 0.06;

            let ew = en.w || 36;
            let eh = en.h || 28;
            let spd = Number(en.speed) || 1.5;
            let range = Number(en.patrolRange) || 180;
            let ai = en.ai || 'patrol';
            let distToLead = lead ? Math.hypot((lead.x + 15) - (en.x + ew / 2), (lead.y + 22) - (en.y + eh / 2)) : 9999;

            // Only simulate within reasonable distance of player
            if (distToLead > 1600) continue;

            if (ai === 'flyer') {
                if (!en.vx) en.vx = spd * (en.dir || 1);
                en.x += en.vx;
                en.y = en.spawnY + Math.sin(en.phase) * 20;
                if (en.x < en.spawnX - range) { en.x = en.spawnX - range; en.vx = Math.abs(spd); en.dir = 1; }
                else if (en.x > en.spawnX + range) { en.x = en.spawnX + range; en.vx = -Math.abs(spd); en.dir = -1; }
            } else if (ai === 'chaser') {
                if (lead && distToLead < range + 140) {
                    let dx = (lead.x + 15) - (en.x + ew / 2);
                    let dy = (lead.y + 20) - (en.y + eh / 2);
                    let len = Math.hypot(dx, dy) || 1;
                    en.vx = (dx / len) * spd;
                    en.vy = (dy / len) * spd * 0.8;
                    en.dir = dx >= 0 ? 1 : -1;
                } else {
                    en.vx = Math.cos(en.phase * 0.5) * spd * 0.6;
                    en.vy = Math.sin(en.phase) * 0.8;
                }
                en.x += en.vx;
                en.y += en.vy;
            } else {
                // Ground AI: patrol, shooter, jumper
                if (ai === 'jumper') {
                    en.jumpCooldown = (en.jumpCooldown || 0) - 1;
                    if (lead && distToLead < range + 120) {
                        en.dir = lead.x > en.x ? 1 : -1;
                        en.vx = en.dir * spd;
                        if (en.onGround && en.jumpCooldown <= 0) {
                            en.vy = -10.5;
                            en.onGround = false;
                            en.jumpCooldown = 75 + Math.floor(Math.random() * 40);
                        }
                    } else {
                        en.vx = (en.dir || 1) * spd * 0.7;
                    }
                } else {
                    if (!en.dir) en.dir = 1;
                    en.vx = en.dir * spd;
                    if (en.x < en.spawnX - range) { en.x = en.spawnX - range; en.dir = 1; }
                    else if (en.x > en.spawnX + range) { en.x = en.spawnX + range; en.dir = -1; }
                }

                // Gravity
                en.vy = Math.min(12, (en.vy || 0) + 0.55);

                // Horizontal move + solid wall bounce
                en.x += en.vx;
                for (let pl of plats) {
                    if (!pl || !pl.solid || pl.canJumpThrough) continue;
                    let ph = pl.h || 20;
                    if (en.x + ew > pl.x && en.x < pl.x + pl.w && en.y + eh > pl.y + 4 && en.y < pl.y + ph - 4) {
                        if (en.vx > 0) { en.x = pl.x - ew; en.dir = -1; en.vx = -Math.abs(en.vx); }
                        else if (en.vx < 0) { en.x = pl.x + pl.w; en.dir = 1; en.vx = Math.abs(en.vx); }
                    }
                }

                // Vertical move + floor landing
                en.onGround = false;
                en.y += en.vy;
                for (let pl of plats) {
                    if (!pl) continue;
                    let ph = pl.h || 20;
                    let solidOrJump = pl.solid || pl.canJumpThrough;
                    if (!solidOrJump) continue;
                    if (en.x + ew > pl.x + 2 && en.x < pl.x + pl.w - 2 && en.y + eh > pl.y && en.y < pl.y + ph) {
                        if (en.vy >= 0 && en.y + eh - en.vy <= pl.y + 14) {
                            en.y = pl.y - eh;
                            en.vy = 0;
                            en.onGround = true;
                        } else if (pl.solid && en.vy < 0) {
                            en.y = pl.y + ph;
                            en.vy = 1;
                        }
                    }
                }
            }

            // Shooter projectiles
            if (ai === 'shooter' && lead && distToLead < 560) {
                en.dir = lead.x > en.x ? 1 : -1;
                en.shootTimer = (en.shootTimer || 60) - 1;
                if (en.shootTimer <= 0) {
                    en.shootTimer = Math.max(35, Number(en.shootInterval) || 105);
                    if (!en.projectiles) en.projectiles = [];
                    let dx = (lead.x + 15) - (en.x + ew / 2);
                    let dy = (lead.y + 20) - (en.y + eh / 2);
                    let len = Math.hypot(dx, dy) || 1;
                    let ps = Number(en.projSpeed) || 5.0;
                    en.projectiles.push({
                        x: en.x + ew / 2,
                        y: en.y + eh / 2,
                        vx: (dx / len) * ps,
                        vy: (dy / len) * ps,
                        life: 140
                    });
                    if (typeof playSound === 'function') playSound('drop');
                }
            }

            // Update enemy projectiles
            if (en.projectiles && en.projectiles.length > 0) {
                for (let i = en.projectiles.length - 1; i >= 0; i--) {
                    let pr = en.projectiles[i];
                    pr.x += pr.vx;
                    pr.y += pr.vy;
                    pr.life--;
                    let hitWall = false;
                    for (let pl of plats) {
                        if (pl && pl.solid && !pl.canJumpThrough && pr.x >= pl.x && pr.x <= pl.x + pl.w && pr.y >= pl.y && pr.y <= pl.y + (pl.h || 20)) {
                            hitWall = true; break;
                        }
                    }
                    if (hitWall || pr.life <= 0) { en.projectiles.splice(i, 1); continue; }
                    for (let h of players) {
                        if (!h || h.hp <= 0 || h.isDowned) continue;
                        if (h.invuln <= 0 && pr.x >= h.x && pr.x <= h.x + (h.width || 30) && pr.y >= h.y && pr.y <= h.y + (h.height || 45)) {
                            if (typeof damagePlayer === 'function') damagePlayer(en.dmg || 1, h, false, false);
                            en.projectiles.splice(i, 1);
                            break;
                        }
                    }
                }
            }

            // Player Attack vs Custom Enemy & Contact Damage
            let enBox = { x: en.x, y: en.y, w: ew, h: eh };
            for (let h of players) {
                if (!h || h.hp <= 0 || h.isDowned) continue;
                let hw = h.width || 30, hh = h.height || 45;

                // Melee attack hit
                if (h.attackTimer > 0 && en.hitTimer <= 0) {
                    let r = h.atkRange || 70;
                    let isDown = (h.attackType === 'DOWN' || h.attackType === 'DIVE' || h.attackType === 'SUPER_POGO');
                    let atkBox = isDown
                        ? { x: h.x - 16, y: h.y + hh * 0.4, w: hw + 32, h: hh + 42 }
                        : { x: h.facingRight ? h.x + hw * 0.4 : h.x - r, y: h.y - 10, w: r + hw * 0.6, h: hh + 20 };
                    if (rectHit(atkBox, enBox)) {
                        en.hp -= (h.dmgMulti || 1.0);
                        en.hitTimer = 15;
                        if (typeof grantStoryTeamHealHit === 'function') grantStoryTeamHealHit();
                        if (isDown && en.pogoable !== false && typeof triggerPlayerPogoBounce === 'function') {
                            triggerPlayerPogoBounce(h, en.y, true);
                        }
                        if (typeof playSound === 'function') playSound('slash');
                        if (typeof triggerShake === 'function') triggerShake(3, 6);
                        if (typeof spawnImpactParticles === 'function') {
                            spawnImpactParticles(en.x + ew / 2, en.y + eh / 2, { count: 10, color: en.glowColor || '#ffffff', coreColor: '#ffffff', speed: 4.5, dirY: -1.5, kind: 'spark' });
                        }
                        if (en.hp <= 0) {
                            en.dead = true;
                            if (typeof playSound === 'function') playSound('lightChime');
                            if (typeof voidExplosions !== 'undefined') {
                                voidExplosions.push({ x: en.x + ew / 2, y: en.y + eh / 2, timer: 18, isWhite: false, r: 34 });
                            }
                            break;
                        }
                    }
                }

                // Water droplet hit
                if (!en.dead && h.waterDropActive && h.waterDrop && en.hitTimer <= 0) {
                    let wdBox = { x: h.waterDrop.x - 14, y: h.waterDrop.y - 14, w: 28, h: 28 };
                    if (rectHit(wdBox, enBox)) {
                        en.hp -= 1.5;
                        en.hitTimer = 14;
                        h.waterDropActive = false;
                        h.waterDrop = null;
                        if (typeof grantStoryTeamHealHit === 'function') grantStoryTeamHealHit();
                        if (typeof playSound === 'function') playSound('waterSplash');
                        if (en.hp <= 0) { en.dead = true; break; }
                    }
                }

                // Contact damage to player
                if (!en.dead && h.invuln <= 0) {
                    let hBox = { x: h.x + 3, y: h.y + 3, w: hw - 6, h: hh - 6 };
                    if (rectHit(hBox, enBox)) {
                        if (typeof damagePlayer === 'function') damagePlayer(en.dmg || 1, h, false, false);
                    }
                }
            }
        }
    }
    window.updateCustomWorldObjects = updateCustomWorldObjects;

    // Respawn defeated custom enemies & bench-respawnable HP hearts when resting
    window.resetCustomWorldOnBench = function() {
        for (let en of (window.STORY_CUSTOM_ENEMIES || [])) {
            if (!en) continue;
            en.dead = false;
            en.hp = en.maxHp || 3;
            en.x = en.spawnX !== undefined ? en.spawnX : en.x;
            en.y = en.spawnY !== undefined ? en.spawnY : en.y;
            en.vx = 0; en.vy = 0;
            en.projectiles = [];
        }
        for (let pk of (window.STORY_PICKUPS || [])) {
            if (pk && pk.kind === 'hp' && pk.respawnOnBench !== false) {
                pk.collected = false;
            }
        }
    };

    // =========================================================================
    // 3. RENDER CUSTOM PICKUPS & CUSTOM ENEMIES (WORLD & EDITOR PREVIEW)
    // =========================================================================
    function drawEnemySprite(c, en, now) {
        let x = en.x, y = en.y, w = en.w || 36, h = en.h || 28;
        let body = (en.hitTimer > 0) ? '#ffffff' : (en.color || '#15803d');
        let glow = en.glowColor || '#4ade80';
        let shape = en.shape || 'crawler';
        let dir = en.dir >= 0 ? 1 : -1;

        c.save();
        if (shape === 'fly') {
            let flap = Math.sin(now * 0.028 + x) * 8;
            c.fillStyle = 'rgba(224, 242, 254, 0.45)';
            c.strokeStyle = glow;
            c.lineWidth = 1.4;
            c.beginPath();
            c.ellipse(x + w * 0.3, y + h * 0.25 + flap * 0.3, w * 0.32, h * 0.28, -0.4, 0, Math.PI * 2);
            c.ellipse(x + w * 0.7, y + h * 0.25 - flap * 0.3, w * 0.32, h * 0.28, 0.4, 0, Math.PI * 2);
            c.fill(); c.stroke();
            c.fillStyle = body;
            c.beginPath();
            c.ellipse(x + w / 2, y + h * 0.58, w * 0.38, h * 0.36, 0, 0, Math.PI * 2);
            c.fill();
            c.shadowColor = glow; c.shadowBlur = 8;
            c.fillStyle = glow;
            c.beginPath();
            c.arc(x + w / 2 + dir * 5, y + h * 0.54, 3, 0, Math.PI * 2);
            c.fill();
        } else if (shape === 'demon') {
            let flap = Math.sin(now * 0.022 + x) * 10;
            c.fillStyle = 'rgba(147, 51, 234, 0.35)';
            c.strokeStyle = glow;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(x + 8, y + h * 0.35);
            c.quadraticCurveTo(x - 16, y - 6 + flap, x - 6, y + h * 0.75);
            c.closePath();
            c.fill(); c.stroke();
            c.beginPath();
            c.moveTo(x + w - 8, y + h * 0.35);
            c.quadraticCurveTo(x + w + 16, y - 6 - flap, x + w + 6, y + h * 0.75);
            c.closePath();
            c.fill(); c.stroke();
            c.fillStyle = body;
            c.beginPath();
            c.roundRect(x + 3, y + 4, w - 6, h - 6, 8);
            c.fill(); c.stroke();
            c.shadowColor = glow; c.shadowBlur = 10;
            c.fillStyle = glow;
            c.beginPath();
            c.arc(x + w * 0.38 + dir * 2, y + h * 0.42, 2.8, 0, Math.PI * 2);
            c.arc(x + w * 0.62 + dir * 2, y + h * 0.42, 2.8, 0, Math.PI * 2);
            c.fill();
        } else if (shape === 'knight') {
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 2;
            c.beginPath();
            c.roundRect(x + 4, y + 14, w - 8, h - 14, 6);
            c.fill(); c.stroke();
            // Horned mask
            c.fillStyle = (en.hitTimer > 0) ? '#ffffff' : '#f1f5f9';
            c.beginPath();
            c.ellipse(x + w / 2, y + 13, w * 0.32, 11, 0, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = '#94a3b8';
            c.lineWidth = 2.2;
            c.beginPath();
            c.moveTo(x + w * 0.35, y + 5); c.lineTo(x + w * 0.18, y - 8);
            c.moveTo(x + w * 0.65, y + 5); c.lineTo(x + w * 0.82, y - 8);
            c.stroke();
            c.shadowColor = glow; c.shadowBlur = 10;
            c.fillStyle = glow;
            c.fillRect(x + w / 2 + dir * 3 - 4, y + 11, 8, 3);
        } else if (shape === 'orb') {
            let pulse = Math.sin(now * 0.01 + x) * 2.5;
            c.shadowColor = glow; c.shadowBlur = 16;
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 2.5;
            c.beginPath();
            c.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2 - 2 + pulse * 0.4, 0, Math.PI * 2);
            c.fill(); c.stroke();
            c.fillStyle = glow;
            c.beginPath();
            c.arc(x + w / 2 + dir * 3, y + h / 2, Math.min(w, h) * 0.22, 0, Math.PI * 2);
            c.fill();
        } else if (shape === 'slime') {
            let squish = Math.sin(now * 0.012 + x) * 2;
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(x, y + h);
            c.quadraticCurveTo(x + w / 2, y - 6 + squish, x + w, y + h);
            c.closePath();
            c.fill(); c.stroke();
            c.shadowColor = glow; c.shadowBlur = 8;
            c.fillStyle = glow;
            c.beginPath();
            c.arc(x + w * 0.36 + dir * 3, y + h * 0.56, 3, 0, Math.PI * 2);
            c.arc(x + w * 0.64 + dir * 3, y + h * 0.56, 3, 0, Math.PI * 2);
            c.fill();
        } else {
            // Default: crawler
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 1.8;
            c.beginPath();
            c.roundRect(x, y + 4, w, h - 6, [12, 12, 4, 4]);
            c.fill(); c.stroke();
            c.shadowColor = glow; c.shadowBlur = 7;
            c.fillStyle = glow;
            let ex = dir > 0 ? x + w - 10 : x + 6;
            c.beginPath();
            c.arc(ex, y + h * 0.5, 3, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }
    window.drawCustomEnemySprite = drawEnemySprite;

    function drawCustomWorldObjects() {
        if (typeof ctx === 'undefined' || !ctx) return;
        let cx = typeof camX !== 'undefined' ? camX : 0;
        let cy = typeof camY !== 'undefined' ? camY : 0;
        let gw = typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000;
        let gh = typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400;
        let now = Date.now();

        // 1. Draw Pickups (Keys, HP, Masks)
        for (let pk of (window.STORY_PICKUPS || [])) {
            if (!pk || pk.collected) continue;
            if (pk.x < cx - 60 || pk.x > cx + gw + 60 || pk.y < cy - 60 || pk.y > cy + gh + 60) continue;
            let bob = Math.sin(now / 240 + pk.x * 0.03) * 4;
            let px = pk.x, py = pk.y + bob;

            ctx.save();
            if (pk.kind === 'key') {
                let col = pk.color || '#facc15';
                ctx.shadowColor = col; ctx.shadowBlur = 16;
                ctx.fillStyle = col;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(px, py - 7, 7, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(px, py - 7, 2.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = col;
                ctx.fillRect(px - 2, py, 4, 14);
                ctx.fillRect(px + 2, py + 7, 5, 3);
                ctx.fillRect(px + 2, py + 11, 4, 2.5);
            } else if (pk.kind === 'hp') {
                let col = pk.color || '#ef4444';
                ctx.shadowColor = col; ctx.shadowBlur = 14;
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.moveTo(px, py + 9);
                ctx.bezierCurveTo(px - 14, py - 1, px - 12, py - 13, px, py - 5);
                ctx.bezierCurveTo(px + 12, py - 13, px + 14, py - 1, px, py + 9);
                ctx.fill();
                ctx.strokeStyle = '#fecaca';
                ctx.lineWidth = 1.4;
                ctx.stroke();
            } else if (pk.kind === 'mask') {
                let col = pk.color || '#e0f2fe';
                ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 20;
                ctx.fillStyle = col;
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(px, py, 10, 13, 0, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                // Horns
                ctx.beginPath();
                ctx.moveTo(px - 6, py - 10); ctx.lineTo(px - 11, py - 17);
                ctx.moveTo(px + 6, py - 10); ctx.lineTo(px + 11, py - 17);
                ctx.stroke();
                // Eyes
                ctx.shadowBlur = 0;
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.ellipse(px - 3.5, py - 1, 2, 3.2, 0, 0, Math.PI * 2);
                ctx.ellipse(px + 3.5, py - 1, 2, 3.2, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // 2. Draw Custom Enemies & Projectiles
        for (let en of (window.STORY_CUSTOM_ENEMIES || [])) {
            if (!en || en.dead) continue;
            if (en.x + (en.w || 36) >= cx - 80 && en.x <= cx + gw + 80 && en.y + (en.h || 28) >= cy - 80 && en.y <= cy + gh + 80) {
                drawEnemySprite(ctx, en, now);
                // Health bar when damaged
                if (en.hp < (en.maxHp || 3)) {
                    let bw = Math.max(28, en.w || 36);
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
                    ctx.fillRect(en.x, en.y - 10, bw, 4);
                    ctx.fillStyle = en.glowColor || '#4ade80';
                    ctx.fillRect(en.x, en.y - 10, bw * Math.max(0, en.hp / (en.maxHp || 3)), 4);
                }
            }
            if (en.projectiles && en.projectiles.length > 0) {
                ctx.save();
                ctx.shadowColor = en.glowColor || '#e879f9';
                ctx.shadowBlur = 10;
                ctx.fillStyle = en.glowColor || '#e879f9';
                for (let pr of en.projectiles) {
                    ctx.beginPath();
                    ctx.arc(pr.x, pr.y, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
        }
    }
    window.drawCustomWorldObjects = drawCustomWorldObjects;
})();
