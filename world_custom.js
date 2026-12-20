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

    // Baked default Story Mode backgrounds & pickups (Timur's approved v94.2 map)
    const DEFAULT_STORY_BACKGROUNDS = [
        {
            id: 'bg_mxbu8480', name: 'Ночные Горы',
            x: -570, y: 390, w: 3020, h: 480,
            theme: 'gradient', topColor: '#17002e', bottomColor: '#472000', accentColor: '#f3ff94',
            pattern: 'mountains', atmosphere: 'fireflies',
            parallax: 0.1, softEdges: true, opacity: 1, zIndex: 1
        }
    ];
    const DEFAULT_STORY_PICKUPS = [
        {
            id: 'pk_mxbtpdes_974', kind: 'mask', x: 3440, y: 3380,
            name: 'Сердце ОЗ', amount: 1, respawnOnBench: false,
            color: '#078df2', collected: false
        },
        {
            id: 'pk_mxbtqwah_450', kind: 'key', x: 3540, y: 3470,
            name: 'Золотой Ключ', keyId: 'key_qwah', amount: 1, respawnOnBench: false,
            color: '#facc15', collected: false
        }
    ];

    // Live world arrays (saved/loaded/exported by editor.js)
    window._ORIGINAL_STORY_BACKGROUNDS = DEFAULT_STORY_BACKGROUNDS.map(b => Object.assign({}, b));
    window._ORIGINAL_STORY_PICKUPS = DEFAULT_STORY_PICKUPS.map(p => Object.assign({}, p));
    window.STORY_BACKGROUNDS = (window.STORY_BACKGROUNDS && window.STORY_BACKGROUNDS.length)
        ? window.STORY_BACKGROUNDS
        : DEFAULT_STORY_BACKGROUNDS.map(b => Object.assign({}, b));
    window.STORY_PICKUPS = (window.STORY_PICKUPS && window.STORY_PICKUPS.length)
        ? window.STORY_PICKUPS
        : DEFAULT_STORY_PICKUPS.map(p => Object.assign({}, p));
    window.STORY_CUSTOM_ENEMIES = window.STORY_CUSTOM_ENEMIES || [];
    window._ORIGINAL_STORY_ENEMIES = window._ORIGINAL_STORY_ENEMIES || [];
    window.STORY_NPCS = window.STORY_NPCS || [];
    window._ORIGINAL_STORY_NPCS = window._ORIGINAL_STORY_NPCS || [];
    window.STORY_ZONES = window.STORY_ZONES || [];
    window._ORIGINAL_STORY_ZONES = window._ORIGINAL_STORY_ZONES || [];

    // Built-in Enemy Presets + User-created templates
    const DEFAULT_ENEMY_TEMPLATES = [
        {
            tplId: 'tpl_crawler', name: 'Мховичок', ai: 'patrol', shape: 'crawler',
            hp: 3, dmg: 1, speed: 1.4, w: 36, h: 24, patrolRange: 180,
            color: '#15803d', glowColor: '#4ade80', pogoable: true, isDemon: false, isBoss: false, shootInterval: 110, projSpeed: 4.5
        },
        {
            tplId: 'tpl_fly', name: 'Шёлковая Мошка', ai: 'flyer', shape: 'fly',
            hp: 2, dmg: 1, speed: 1.3, w: 34, h: 26, patrolRange: 150,
            color: '#334155', glowColor: '#38bdf8', pogoable: true, isDemon: false, isBoss: false, shootInterval: 120, projSpeed: 4.5
        },
        {
            tplId: 'tpl_spitter', name: 'Споровый Плевун', ai: 'shooter', shape: 'slime',
            hp: 4, dmg: 1, speed: 0.7, w: 38, h: 28, patrolRange: 110,
            color: '#6b21a8', glowColor: '#e879f9', pogoable: true, isDemon: false, isBoss: false, shootInterval: 105, projSpeed: 5.0
        },
        {
            tplId: 'tpl_demon', name: 'Болотный Демон', ai: 'chaser', shape: 'demon',
            hp: 5, dmg: 1, speed: 2.3, w: 36, h: 32, patrolRange: 260,
            color: '#1e1b4b', glowColor: '#f43f5e', pogoable: true, isDemon: true, isBoss: false, shootInterval: 95, projSpeed: 5.5
        },
        {
            tplId: 'tpl_knight', name: 'Теневой Страж', ai: 'jumper', shape: 'knight',
            hp: 8, dmg: 1, speed: 2.1, w: 36, h: 48, patrolRange: 240,
            color: '#0f172a', glowColor: '#00e5ff', pogoable: true, isDemon: false, isBoss: false, shootInterval: 100, projSpeed: 5.5
        },
        {
            tplId: 'tpl_boss_demon', name: 'Владыка Бездны (Босс)', ai: 'jumper', shape: 'demon',
            hp: 35, dmg: 1.5, speed: 2.4, w: 66, h: 72, patrolRange: 420,
            color: '#2e1065', glowColor: '#f43f5e', pogoable: true, isDemon: true, isBoss: true, shootInterval: 85, projSpeed: 6.0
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
            customSprite: t.customSprite || null,
            customSprite2: t.customSprite2 || null,
            pogoable: t.pogoable !== false,
            isDemon: !!t.isDemon,
            isBoss: !!t.isBoss,
            bossActive: false,
            bossPhase: 1,
            bossSkillTimer: 90,
            tiedTimer: 0,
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

    // Safe unified key checker used by editor.js transitions/portals & story.js locks!
    window.hasStoryKey = function(keyId) {
        if (!keyId) return true;
        if (typeof storyState === 'undefined' || !storyState) return false;
        let ck = storyState.customKeys || {};
        if (ck[keyId]) return true;
        if (keyId === 'mire_key' || keyId === 'key_qwah') {
            return !!(storyState.mireKeyCollected || ck['mire_key'] || ck['key_qwah']);
        }
        return false;
    };

    // =========================================================================
    // 1. SILKSONG BACKGROUND PRESETS & RENDERER (SHARED BY GAME + MAP EDITOR!)
    // =========================================================================
    const BG_IMAGE_CACHE = {};

    function getCachedBgImage(src) {
        if (!src) return null;
        let entry = BG_IMAGE_CACHE[src];
        if (!entry) {
            let img = new Image();
            entry = { img, loaded: false, error: false };
            img.onload = () => { entry.loaded = true; };
            img.onerror = () => { entry.error = true; };
            img.src = src;
            BG_IMAGE_CACHE[src] = entry;
        }
        return entry.loaded ? entry.img : null;
    }

    const BG_BIOME_PRESETS = [
        { id: 'pro_mossy_bg',    label: '🌿 ПРО: Мшистая Чаща',  name: 'ПРО: Мшистая Чаща',  theme: 'gradient', topColor: '#051412', bottomColor: '#0d2b22', accentColor: '#4ade80', pattern: 'pro_mossy',   atmosphere: 'spores',    parallax: 0.28, softEdges: true, opacity: 0.96 },
        { id: 'pro_cave_bg',     label: '🪨 ПРО: Глубокая Пещера',name: 'ПРО: Глубокая Пещера',theme: 'gradient', topColor: '#08070c', bottomColor: '#1b161b', accentColor: '#94a3b8', pattern: 'pro_cave',    atmosphere: 'mist',      parallax: 0.25, softEdges: true, opacity: 0.97 },
        { id: 'moss_grotto',     label: '🌿 Мшистый Грот',       name: 'Мшистый Грот',       theme: 'gradient', topColor: '#061614', bottomColor: '#10342b', accentColor: '#4ade80', pattern: 'forest_deep', atmosphere: 'spores',    parallax: 0.25, softEdges: true, opacity: 0.96 },
        { id: 'crystal_cave',    label: '💎 Кристальная Пещера', name: 'Кристальная Пещера', theme: 'gradient', topColor: '#060f22', bottomColor: '#112c4e', accentColor: '#38bdf8', pattern: 'cave_depth',  atmosphere: 'spores',    parallax: 0.22, softEdges: true, opacity: 0.96 },
        { id: 'ancient_ruins',   label: '🏛️ Древние Руины',      name: 'Древние Руины',      theme: 'gradient', topColor: '#090c1d', bottomColor: '#1c2242', accentColor: '#a5b4fc', pattern: 'arches',      atmosphere: 'mist',      parallax: 0.20, softEdges: true, opacity: 0.95 },
        { id: 'citadel',         label: '🏰 Цитадель Фарлума',   name: 'Цитадель Фарлума',   theme: 'gradient', topColor: '#1a0a12', bottomColor: '#3b171e', accentColor: '#fbbf24', pattern: 'cathedral',   atmosphere: 'embers',    parallax: 0.20, softEdges: true, opacity: 0.96 },
        { id: 'city_tears',      label: '🌧️ Город Слёз',         name: 'Город Слёз',         theme: 'gradient', topColor: '#071222', bottomColor: '#142a47', accentColor: '#7dd3fc', pattern: 'cathedral',   atmosphere: 'rain',      parallax: 0.22, softEdges: true, opacity: 0.96 },
        { id: 'silk_lair',       label: '🕸️ Шёлковое Логово',    name: 'Шёлковое Логово',    theme: 'gradient', topColor: '#0c0717', bottomColor: '#211336', accentColor: '#e879f9', pattern: 'webs',        atmosphere: 'mist',      parallax: 0.18, softEdges: true, opacity: 0.96 },
        { id: 'volcano',         label: '🔥 Вулкан / Кузня',     name: 'Вулканические Недра',theme: 'gradient', topColor: '#170604', bottomColor: '#3e1207', accentColor: '#fb923c', pattern: 'lava',        atmosphere: 'embers',    parallax: 0.20, softEdges: true, opacity: 0.97 },
        { id: 'night_mountains', label: '🌄 Ночные Горы',        name: 'Ночные Горы',        theme: 'gradient', topColor: '#040814', bottomColor: '#162b4a', accentColor: '#93c5fd', pattern: 'mountains',   atmosphere: 'fireflies', parallax: 0.35, softEdges: true, opacity: 0.96 },
        { id: 'abyss_void',      label: '🌑 Бездна Пустоты',     name: 'Бездна Пустоты',     theme: 'gradient', topColor: '#03020a', bottomColor: '#120624', accentColor: '#a855f7', pattern: 'pillars',     atmosphere: 'spores',    parallax: 0.18, softEdges: true, opacity: 0.98 },
        { id: 'snow_peak',       label: '❄️ Снежный Пик',        name: 'Снежный Пик',        theme: 'gradient', topColor: '#0b1829', bottomColor: '#223d59', accentColor: '#e0f2fe', pattern: 'mountains',   atmosphere: 'snow',      parallax: 0.30, softEdges: true, opacity: 0.95 }
    ];
    window.BG_BIOME_PRESETS = BG_BIOME_PRESETS;

    function hexToRgba(hex, alpha) {
        if (!hex || typeof hex !== 'string') return `rgba(56, 189, 248, ${alpha})`;
        let h = hex.replace('#', '').trim();
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        if (h.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
        let r = parseInt(h.slice(0, 2), 16) || 0;
        let g = parseInt(h.slice(2, 4), 16) || 0;
        let b = parseInt(h.slice(4, 6), 16) || 0;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function drawSingleCustomBackground(targetCtx, bg, viewL, viewT, viewW, viewH, now) {
        if (!targetCtx || !bg || !bg.w || !bg.h) return;
        if (bg.x + bg.w < viewL - 80 || bg.x > viewL + viewW + 80 || bg.y + bg.h < viewT - 80 || bg.y > viewT + viewH + 80) return;

        let t = now || Date.now();
        let c = targetCtx;
        let accent = bg.accentColor || '#38bdf8';
        let par = Math.max(0, Math.min(0.6, Number(bg.parallax) || 0));
        let parOffX = ((viewL + viewW * 0.5) - (bg.x + bg.w * 0.5)) * par;

        c.save();
        c.globalAlpha = Math.max(0.05, Math.min(1, bg.opacity !== undefined ? bg.opacity : 0.95));

        // Clip strictly to zone rectangle
        c.beginPath();
        c.rect(bg.x, bg.y, bg.w, bg.h);
        c.clip();

        // 1. Base Fill / Gradient / Radial Glow
        let topCol = bg.topColor || '#07101f';
        let botCol = bg.bottomColor || '#0f2438';
        if (bg.theme === 'solid') {
            c.fillStyle = topCol;
            c.fillRect(bg.x, bg.y, bg.w, bg.h);
        } else if (bg.theme === 'radial') {
            let rg = c.createRadialGradient(bg.x + bg.w * 0.5, bg.y + bg.h * 0.35, 10, bg.x + bg.w * 0.5, bg.y + bg.h * 0.5, Math.max(bg.w, bg.h) * 0.72);
            rg.addColorStop(0, botCol);
            rg.addColorStop(1, topCol);
            c.fillStyle = rg;
            c.fillRect(bg.x, bg.y, bg.w, bg.h);
        } else {
            let g = c.createLinearGradient(bg.x, bg.y, bg.x, bg.y + bg.h);
            g.addColorStop(0, topCol);
            g.addColorStop(0.58, botCol);
            g.addColorStop(1, topCol);
            c.fillStyle = g;
            c.fillRect(bg.x, bg.y, bg.w, bg.h);
        }

        // 1B. Optional Custom Image Layer (uploaded PNG/JPG or URL)
        if (bg.imageUrl) {
            let img = getCachedBgImage(bg.imageUrl);
            if (img && img.width > 0 && img.height > 0) {
                c.save();
                c.globalAlpha *= (bg.imageOpacity !== undefined ? bg.imageOpacity : 0.85);
                if (bg.imageFit === 'tile') {
                    let patImg = c.createPattern(img, 'repeat');
                    if (patImg) {
                        c.translate(bg.x + parOffX * 0.5, bg.y);
                        c.fillStyle = patImg;
                        c.fillRect(-parOffX * 0.5, 0, bg.w, bg.h);
                    }
                } else {
                    // Cover fit keeping aspect ratio
                    let sc = Math.max(bg.w / img.width, bg.h / img.height);
                    let dw = img.width * sc, dh = img.height * sc;
                    let dx = bg.x + (bg.w - dw) * 0.5 + parOffX * 0.25;
                    let dy = bg.y + (bg.h - dh) * 0.5;
                    c.drawImage(img, dx, dy, dw, dh);
                }
                c.restore();
            }
        }

        // 2. Rich Architectural & Silksong Biome Patterns
        let pat = bg.pattern || 'none';
        if (pat === 'bricks') {
            c.strokeStyle = 'rgba(255, 255, 255, 0.065)';
            c.lineWidth = 1.5;
            let bw = 48, bh = 26;
            let startY = Math.max(bg.y, Math.floor(viewT / bh) * bh);
            let endY = Math.min(bg.y + bg.h, viewT + viewH + bh);
            let startX = Math.max(bg.x, Math.floor(viewL / bw) * bw - bw);
            let endX = Math.min(bg.x + bg.w, viewL + viewW + bw);
            c.beginPath();
            for (let ry = startY; ry <= endY; ry += bh) {
                c.moveTo(startX, ry);
                c.lineTo(endX, ry);
                let off = (Math.floor(ry / bh) % 2) * (bw / 2);
                for (let rx = startX + off; rx <= endX; rx += bw) {
                    c.moveTo(rx, ry);
                    c.lineTo(rx, ry + bh);
                }
            }
            c.stroke();
        } else if (pat === 'pillars') {
            let pStep = 210;
            let startX = Math.floor((bg.x - parOffX) / pStep) * pStep;
            for (let px = startX; px < bg.x + bg.w - parOffX + pStep; px += pStep) {
                let dx = px + parOffX;
                if (dx + 56 < viewL - 60 || dx - 16 > viewL + viewW + 60) continue;
                c.fillStyle = 'rgba(0, 0, 0, 0.34)';
                c.fillRect(dx, bg.y, 44, bg.h);
                c.fillStyle = hexToRgba(accent, 0.09);
                c.fillRect(dx + 6, bg.y, 8, bg.h);
                c.fillStyle = 'rgba(0, 0, 0, 0.45)';
                c.fillRect(dx - 7, bg.y, 58, 18);
                c.fillRect(dx - 7, bg.y + bg.h - 20, 58, 20);
            }
        } else if (pat === 'arches' || pat === 'cathedral') {
            let aStep = 220;
            let startX = Math.floor((bg.x - parOffX) / aStep) * aStep;
            for (let ax = startX + 110; ax < bg.x + bg.w - parOffX + aStep; ax += aStep) {
                let dx = ax + parOffX;
                if (dx + 120 < viewL - 60 || dx - 120 > viewL + viewW + 60) continue;

                // Cathedral stained-glass glowing lancet window!
                if (pat === 'cathedral') {
                    let winTop = bg.y + bg.h * 0.14;
                    let winBot = bg.y + bg.h * 0.72;
                    let wg = c.createLinearGradient(dx, winTop, dx, winBot);
                    wg.addColorStop(0, hexToRgba(accent, 0.24));
                    wg.addColorStop(0.5, hexToRgba(accent, 0.10));
                    wg.addColorStop(1, hexToRgba(accent, 0.02));
                    c.fillStyle = wg;
                    c.beginPath();
                    c.moveTo(dx - 38, winBot);
                    c.lineTo(dx - 38, winTop + 42);
                    c.quadraticCurveTo(dx, winTop - 16, dx + 38, winTop + 42);
                    c.lineTo(dx + 38, winBot);
                    c.closePath();
                    c.fill();
                    // Window mullions
                    c.strokeStyle = 'rgba(0,0,0,0.35)';
                    c.lineWidth = 2;
                    c.beginPath();
                    c.moveTo(dx, winTop + 12); c.lineTo(dx, winBot);
                    c.moveTo(dx - 38, winTop + (winBot - winTop) * 0.5); c.lineTo(dx + 38, winTop + (winBot - winTop) * 0.5);
                    c.stroke();
                }

                // Gothic stone arch frame
                c.strokeStyle = hexToRgba(accent, 0.18);
                c.lineWidth = 3.5;
                c.beginPath();
                c.moveTo(dx - 78, bg.y + bg.h);
                c.lineTo(dx - 78, bg.y + Math.min(115, bg.h * 0.35));
                c.quadraticCurveTo(dx, bg.y + 12, dx + 78, bg.y + Math.min(115, bg.h * 0.35));
                c.lineTo(dx + 78, bg.y + bg.h);
                c.stroke();
            }
        } else if (pat === 'trees' || pat === 'forest_deep') {
            // Far silhouette trees + soft sunbeams for forest_deep
            if (pat === 'forest_deep') {
                // Soft diagonal god-ray shafts
                c.fillStyle = hexToRgba(accent, 0.06);
                let rStep = 260;
                for (let rx = bg.x - 60; rx < bg.x + bg.w + 100; rx += rStep) {
                    let dx = rx + parOffX * 0.4;
                    if (dx + 160 < viewL || dx - 80 > viewL + viewW) continue;
                    c.beginPath();
                    c.moveTo(dx, bg.y);
                    c.lineTo(dx + 65, bg.y);
                    c.lineTo(dx - 35, bg.y + bg.h);
                    c.lineTo(dx - 110, bg.y + bg.h);
                    c.closePath();
                    c.fill();
                }
            }
            let tStep = 145;
            let startX = Math.floor((bg.x - parOffX) / tStep) * tStep;
            for (let tx = startX + 40; tx < bg.x + bg.w - parOffX + tStep; tx += tStep) {
                let dx = tx + parOffX;
                if (dx + 90 < viewL - 60 || dx - 90 > viewL + viewW + 60) continue;
                let seed = Math.abs(Math.sin(tx * 12.9898) * 43758.5453) % 1;
                let wTrunk = 16 + seed * 22;
                c.fillStyle = 'rgba(3, 12, 14, 0.42)';
                c.fillRect(dx - wTrunk / 2, bg.y, wTrunk, bg.h);
                c.beginPath();
                c.arc(dx, bg.y + bg.h * (0.18 + seed * 0.14), 52 + seed * 28, 0, Math.PI * 2);
                c.fill();
            }
            if (pat === 'forest_deep') {
                c.strokeStyle = hexToRgba(accent, 0.22);
                c.lineWidth = 1.8;
                c.beginPath();
                for (let vx = bg.x + 32; vx < bg.x + bg.w; vx += 68) {
                    if (vx < viewL - 30 || vx > viewL + viewW + 30) continue;
                    let vh = 45 + (Math.abs(vx * 19) % 95);
                    let sw = Math.sin(t * 0.0018 + vx * 0.04) * 7;
                    c.moveTo(vx, bg.y);
                    c.quadraticCurveTo(vx + sw, bg.y + vh * 0.5, vx + sw * 1.4, bg.y + vh);
                }
                c.stroke();
            }
        } else if (pat === 'crystals' || pat === 'cave_depth') {
            if (pat === 'cave_depth') {
                // Hanging cavern stalactites along top
                c.fillStyle = 'rgba(2, 6, 16, 0.48)';
                c.beginPath();
                for (let sx = bg.x + 20; sx < bg.x + bg.w; sx += 58) {
                    let dx = sx + parOffX * 0.5;
                    if (dx < viewL - 40 || dx > viewL + viewW + 40) continue;
                    let sh = 24 + (Math.abs(sx * 17) % 58);
                    c.moveTo(dx - 16, bg.y);
                    c.lineTo(dx, bg.y + sh);
                    c.lineTo(dx + 16, bg.y);
                }
                c.fill();
            }
            let cStep = 145;
            let startX = Math.floor((bg.x - parOffX) / cStep) * cStep;
            for (let kx = startX + 45; kx < bg.x + bg.w - parOffX + cStep; kx += cStep) {
                let dx = kx + parOffX;
                if (dx + 50 < viewL - 60 || dx - 50 > viewL + viewW + 60) continue;
                let ch = 42 + (Math.abs(kx * 13) % 62);
                let pulse = 0.20 + Math.sin(t * 0.003 + kx) * 0.08;
                c.fillStyle = hexToRgba(accent, pulse);
                c.beginPath();
                c.moveTo(dx - 16, bg.y + bg.h);
                c.lineTo(dx - 5, bg.y + bg.h - ch);
                c.lineTo(dx + 8, bg.y + bg.h - ch * 0.7);
                c.lineTo(dx + 18, bg.y + bg.h);
                c.closePath();
                c.fill();
            }
        } else if (pat === 'mountains') {
            // Starfield + Moon + 3 Parallax Mountain Ridges
            c.fillStyle = 'rgba(255, 255, 255, 0.55)';
            for (let i = 0; i < 42; i++) {
                let sx = bg.x + ((i * 197 + 41) % Math.max(100, bg.w));
                let sy = bg.y + ((i * 89 + 17) % Math.max(60, bg.h * 0.55));
                if (sx < viewL - 10 || sx > viewL + viewW + 10) continue;
                let sr = (i % 3 === 0) ? 1.8 : 1.1;
                c.fillRect(sx, sy, sr, sr);
            }
            // Soft Moon
            let mx = bg.x + bg.w * 0.72 + parOffX * 0.15;
            let my = bg.y + bg.h * 0.24;
            let mg = c.createRadialGradient(mx, my, 8, mx, my, 68);
            mg.addColorStop(0, hexToRgba(accent, 0.45));
            mg.addColorStop(0.4, hexToRgba(accent, 0.14));
            mg.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = mg;
            c.beginPath(); c.arc(mx, my, 68, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(235, 246, 255, 0.72)';
            c.beginPath(); c.arc(mx, my, 18, 0, Math.PI * 2); c.fill();

            // 3 layered mountain silhouettes
            const layers = [
                { pMul: 0.25, baseY: 0.62, amp: 0.22, col: 'rgba(15, 28, 52, 0.55)', step: 160 },
                { pMul: 0.50, baseY: 0.74, amp: 0.18, col: 'rgba(8, 16, 34, 0.70)', step: 120 },
                { pMul: 0.80, baseY: 0.84, amp: 0.13, col: 'rgba(4, 9, 20, 0.85)', step: 95 }
            ];
            for (let L of layers) {
                c.fillStyle = L.col;
                c.beginPath();
                c.moveTo(bg.x, bg.y + bg.h);
                for (let x = bg.x - L.step; x <= bg.x + bg.w + L.step; x += L.step) {
                    let peak = Math.abs(Math.sin((x - parOffX * L.pMul) * 0.009 + L.baseY * 10));
                    c.lineTo(x, bg.y + bg.h * (L.baseY - peak * L.amp));
                }
                c.lineTo(bg.x + bg.w, bg.y + bg.h);
                c.closePath();
                c.fill();
            }
        } else if (pat === 'webs') {
            c.strokeStyle = hexToRgba(accent, 0.20);
            c.lineWidth = 1.2;
            c.beginPath();
            let step = 180;
            for (let wx = bg.x + 20; wx < bg.x + bg.w; wx += step) {
                if (wx + step < viewL - 40 || wx > viewL + viewW + 40) continue;
                for (let k = 1; k <= 4; k++) {
                    let drop = k * 24;
                    c.moveTo(wx, bg.y);
                    c.quadraticCurveTo(wx + step * 0.5, bg.y + drop * 1.4, wx + step, bg.y);
                }
                // Vertical silk strands
                let strandH = 60 + (Math.abs(wx * 23) % 130);
                c.moveTo(wx + step * 0.35, bg.y);
                c.lineTo(wx + step * 0.35, bg.y + strandH);
            }
            c.stroke();
        } else if (pat === 'lava') {
            // Pulsing magma floor glow + jagged volcanic cracks
            let pulse = 0.24 + Math.sin(t * 0.003) * 0.07;
            let lg = c.createLinearGradient(bg.x, bg.y + bg.h - 110, bg.x, bg.y + bg.h);
            lg.addColorStop(0, 'rgba(251, 146, 60, 0)');
            lg.addColorStop(1, `rgba(234, 88, 12, ${pulse})`);
            c.fillStyle = lg;
            c.fillRect(bg.x, bg.y + bg.h - 110, bg.w, 110);

            c.strokeStyle = hexToRgba(accent, 0.26);
            c.lineWidth = 2;
            c.beginPath();
            for (let vx = bg.x + 50; vx < bg.x + bg.w; vx += 150) {
                if (vx < viewL - 40 || vx > viewL + viewW + 40) continue;
                c.moveTo(vx, bg.y + bg.h);
                c.lineTo(vx - 14, bg.y + bg.h - 42);
                c.lineTo(vx + 8, bg.y + bg.h - 86);
                c.lineTo(vx - 6, bg.y + bg.h - 125);
            }
            c.stroke();
        } else if (pat === 'vines') {
            c.strokeStyle = hexToRgba(accent, 0.28);
            c.lineWidth = 2;
            c.beginPath();
            for (let vx = bg.x + 28; vx < bg.x + bg.w; vx += 56) {
                if (vx < viewL - 30 || vx > viewL + viewW + 30) continue;
                let vh = 55 + (Math.abs(vx * 19) % 110);
                let sway = Math.sin(t * 0.0018 + vx * 0.04) * 8;
                c.moveTo(vx, bg.y);
                c.quadraticCurveTo(vx + sway, bg.y + vh * 0.5, vx + sway * 1.4, bg.y + vh);
            }
            c.stroke();
        } else if (pat === 'pro_mossy' && window.PRO_ASSETS) {
            let col1 = window.PRO_ASSETS.get('bg_moss_col_1');
            let col2 = window.PRO_ASSETS.get('bg_moss_col_2');
            let hill1 = window.PRO_ASSETS.get('moss_hill_1');
            let hill2 = window.PRO_ASSETS.get('moss_hill_2');
            let h1 = window.PRO_ASSETS.get('hang_fern_1');
            let h2 = window.PRO_ASSETS.get('hang_moss_1');
            c.save();
            // Columns
            c.globalAlpha *= 0.65;
            for (let cx0 = bg.x - 40; cx0 < bg.x + bg.w + 120; cx0 += 310) {
                let dx = cx0 + parOffX * 0.65;
                if (dx + 180 < viewL || dx - 40 > viewL + viewW) continue;
                let im = (Math.floor(cx0 / 310) % 2 === 0 ? col1 : col2) || col1;
                if (im) {
                    let cw = Math.round(im.naturalWidth * (bg.h / im.naturalHeight));
                    c.drawImage(im, dx, bg.y, Math.min(220, cw), bg.h);
                }
            }
            // Rolling mossy hills at bottom
            c.globalAlpha = Math.min(1, c.globalAlpha * 1.35);
            for (let hx0 = bg.x - 60; hx0 < bg.x + bg.w + 160; hx0 += 290) {
                let dx = hx0 + parOffX;
                if (dx + 380 < viewL || dx - 40 > viewL + viewW) continue;
                let im = (Math.floor(hx0 / 290) % 2 === 0 ? hill1 : hill2) || hill1;
                if (im) {
                    let hw = 320, hh = Math.round(hw * (im.naturalHeight / im.naturalWidth));
                    c.drawImage(im, dx, bg.y + bg.h - hh + 14, hw, hh);
                }
            }
            // Hanging ferns along top
            for (let fx = bg.x + 40; fx < bg.x + bg.w - 30; fx += 140) {
                if (fx < viewL - 80 || fx > viewL + viewW + 80) continue;
                let im = (Math.floor(fx / 140) % 2 === 0 ? h1 : h2) || h1;
                if (im) {
                    let dw = im.naturalWidth * 0.42, dh = im.naturalHeight * 0.42;
                    c.drawImage(im, fx - dw * 0.5, bg.y - 4, dw, dh);
                }
            }
            c.restore();
        } else if (pat === 'pro_cave' && window.PRO_ASSETS) {
            let r1 = window.PRO_ASSETS.get('cave_bg_rock_1');
            let r2 = window.PRO_ASSETS.get('cave_bg_rock_2');
            let sp = window.PRO_ASSETS.get('cave_bg_spire');
            let md = window.PRO_ASSETS.get('cave_bg_mound');
            c.save();
            c.globalAlpha *= 0.72;
            for (let rx0 = bg.x - 60; rx0 < bg.x + bg.w + 180; rx0 += 260) {
                let dx = rx0 + parOffX * 0.75;
                if (dx + 340 < viewL || dx - 40 > viewL + viewW) continue;
                let idx = Math.abs(Math.floor(rx0 / 260)) % 4;
                let im = (idx === 0 ? sp : idx === 1 ? r1 : idx === 2 ? md : r2) || r1;
                if (im) {
                    let sc = Math.min(1.1, (bg.h * 0.72) / im.naturalHeight);
                    let dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
                    c.drawImage(im, dx, bg.y + bg.h - dh + 12, dw, dh);
                }
            }
            c.restore();
        }

        // 3. Atmosphere Particles inside zone (batched!)
        let atm = bg.atmosphere || 'none';
        if (atm === 'rain') {
            c.strokeStyle = 'rgba(186, 230, 253, 0.36)';
            c.lineWidth = 1.2;
            c.beginPath();
            let cnt = Math.min(44, Math.max(12, Math.floor(bg.w / 48)));
            for (let i = 0; i < cnt; i++) {
                let rx = bg.x + ((i * 97 + t * 0.12) % bg.w);
                let ry = bg.y + ((i * 131 + t * 0.55) % bg.h);
                if (rx < viewL - 20 || rx > viewL + viewW + 20) continue;
                c.moveTo(rx, ry);
                c.lineTo(rx - 4, ry + 14);
            }
            c.stroke();
        } else if (atm === 'spores' || atm === 'embers' || atm === 'snow' || atm === 'fireflies') {
            let isEmber = (atm === 'embers');
            let isSnow = (atm === 'snow');
            let isFly = (atm === 'fireflies');
            c.fillStyle = isEmber ? 'rgba(251, 146, 60, 0.58)'
                : isSnow ? 'rgba(224, 242, 254, 0.62)'
                : isFly ? 'rgba(253, 224, 71, 0.68)'
                : hexToRgba(accent, 0.48);
            let cnt = Math.min(34, Math.max(10, Math.floor(bg.w / 62)));
            c.beginPath();
            for (let i = 0; i < cnt; i++) {
                let px = bg.x + ((i * 83 + Math.sin(t * 0.0012 + i) * 32 + bg.w) % bg.w);
                let py = isSnow
                    ? (bg.y + ((i * 71 + t * 0.045) % bg.h))
                    : (bg.y + ((bg.h - ((i * 71 + t * (isEmber ? 0.06 : 0.025)) % bg.h)) % bg.h));
                if (px < viewL - 20 || px > viewL + viewW + 20) continue;
                let r = isFly ? (2.2 + Math.sin(t * 0.004 + i) * 0.9) : (isEmber ? 2.0 : 2.2);
                c.moveTo(px + r, py);
                c.arc(px, py, Math.max(0.8, r), 0, Math.PI * 2);
            }
            c.fill();
        } else if (atm === 'mist') {
            let mh = Math.min(110, bg.h * 0.45);
            let mistG = c.createLinearGradient(bg.x, bg.y + bg.h - mh, bg.x, bg.y + bg.h);
            mistG.addColorStop(0, 'rgba(148, 163, 184, 0)');
            mistG.addColorStop(1, hexToRgba(accent, 0.16));
            c.fillStyle = mistG;
            c.fillRect(bg.x, bg.y + bg.h - mh, bg.w, mh);
        }

        // 4. Optional Soft Edge Framing (atmospheric vignette along zone edges)
        if (bg.softEdges) {
            let fade = Math.min(56, bg.w * 0.16, bg.h * 0.16);
            let gL = c.createLinearGradient(bg.x, 0, bg.x + fade, 0);
            gL.addColorStop(0, 'rgba(3, 6, 14, 0.55)'); gL.addColorStop(1, 'rgba(3, 6, 14, 0)');
            c.fillStyle = gL; c.fillRect(bg.x, bg.y, fade, bg.h);
            let gR = c.createLinearGradient(bg.x + bg.w - fade, 0, bg.x + bg.w, 0);
            gR.addColorStop(0, 'rgba(3, 6, 14, 0)'); gR.addColorStop(1, 'rgba(3, 6, 14, 0.55)');
            c.fillStyle = gR; c.fillRect(bg.x + bg.w - fade, bg.y, fade, bg.h);
            let gT = c.createLinearGradient(0, bg.y, 0, bg.y + fade);
            gT.addColorStop(0, 'rgba(3, 6, 14, 0.48)'); gT.addColorStop(1, 'rgba(3, 6, 14, 0)');
            c.fillStyle = gT; c.fillRect(bg.x, bg.y, bg.w, fade);
            let gB = c.createLinearGradient(0, bg.y + bg.h - fade, 0, bg.y + bg.h);
            gB.addColorStop(0, 'rgba(3, 6, 14, 0)'); gB.addColorStop(1, 'rgba(3, 6, 14, 0.48)');
            c.fillStyle = gB; c.fillRect(bg.x, bg.y + bg.h - fade, bg.w, fade);
        }

        c.restore();
    }
    window.drawSingleCustomBackground = drawSingleCustomBackground;

    function drawCustomBackgrounds() {
        if (typeof ctx === 'undefined' || !ctx) return;
        let list = window.STORY_BACKGROUNDS;
        if (!list || list.length === 0) return;

        let cx = typeof camX !== 'undefined' ? camX : 0;
        let cy = typeof camY !== 'undefined' ? camY : 0;
        let gw = typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000;
        let gh = typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400;
        let now = Date.now();

        let sorted = list.slice().sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
        for (let bg of sorted) {
            drawSingleCustomBackground(ctx, bg, cx, cy, gw, gh, now);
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

        // --- A. PICKUPS (🔑 Keys, ❤️ HP Hearts, 🎭 Max-HP Masks) & CUSTOM BENCHES (🔥/🪑) ---
        let pickups = window.STORY_PICKUPS || [];
        for (let pk of pickups) {
            if (!pk || pk.collected) continue;
            if (pk.kind === 'bench_fire' || pk.kind === 'bench_nofire') {
                if (typeof storyState !== 'undefined' && storyState && storyState.step !== 'BENCH_REST') {
                    let restPressed = (typeof isKeyPressed === 'function' && isKeyPressed(['KeyE', 'KeyУ', 'KeyW', 'KeyЦ', 'ArrowUp', 'KeyX', 'Space'])) ||
                                      (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.jump);
                    if (restPressed) {
                        for (let pl of players) {
                            if (!pl || pl.hp <= 0 || pl.isDowned) continue;
                            if (Math.abs((pl.x + (pl.width || 30) * 0.5) - pk.x) < 75 && Math.abs((pl.y + (pl.height || 45)) - pk.y) < 85) {
                                if (typeof restAtCampfire === 'function') {
                                    restAtCampfire('custom', { id: pk.id, x: pk.x, y: pk.y, hasFire: pk.kind === 'bench_fire' });
                                }
                                break;
                            }
                        }
                    }
                }
                continue;
            }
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
                        if (!storyState.collectedPickups) storyState.collectedPickups = {};
                        storyState.collectedPickups[pk.id] = true;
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
                    if ((typeof window.hasStoryKey === 'function' && window.hasStoryKey(kid)) ||
                        ((kid === 'mire_key' || kid === 'key_qwah') && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked)) {
                        pk.collected = true;
                        break;
                    }
                    pk.collected = true;
                    if (typeof storyState !== 'undefined' && storyState) {
                        if (!storyState.customKeys) storyState.customKeys = {};
                        storyState.customKeys[kid] = true;
                        if (!storyState.collectedPickups) storyState.collectedPickups = {};
                        storyState.collectedPickups[pk.id] = true;
                        // Unify Castle Key (mire_key) & Golden Key (key_qwah) so Ancient Lock & Boss Portal always agree!
                        if (kid === 'mire_key' || kid === 'key_qwah') {
                            storyState.mireKeyCollected = true;
                            storyState.customKeys['mire_key'] = true;
                            storyState.customKeys['key_qwah'] = true;
                        }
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

        // --- A2. SPECIAL LOCKED & VINE WALLS (Key-Locked, Boss-Locked, Vine Barriers) ---
        updateCustomSpecialWalls();

        // --- B. CUSTOM ENEMIES & MULTI-PHASE CUSTOM BOSSES ---
        let enemies = window.STORY_CUSTOM_ENEMIES || [];
        let plats = (typeof platforms !== 'undefined' && platforms) ? platforms : [];
        let lead = players[0];
        let activeCustomBoss = null;

        function computeCustomEnemyDamage(attacker, en) {
            if (attacker && attacker.isUnarmedStrike) return 0.33;
            let isBlue = (typeof storyState !== 'undefined' && storyState && storyState.bluePowerUnlocked);
            let isDem = !!en.isDemon;
            let mult = attacker.dmgMulti || 1.0;
            let dmg = 1.0;
            if (attacker.type === 'EARTH') {
                let isSprint = (attacker.attackType === 'EARTH_SPRINT_STRIKE');
                if (isDem) dmg = isBlue ? (isSprint ? 1.5 : 1.0) : (isSprint ? 0.75 : 0.5);
                else dmg = isBlue ? (isSprint ? 1.25 : 0.75) : (isSprint ? 0.75 : 0.5);
            } else if (attacker.type === 'AIR') {
                dmg = isDem ? (isBlue ? 1.35 : 0.75) : (isBlue ? 1.0 : 0.75);
            } else if (attacker.type === 'WATER') {
                dmg = isDem ? (isBlue ? 1.25 : 0.75) : (isBlue ? 1.0 : 0.75);
                if (isDem && typeof storyState !== 'undefined' && storyState && storyState.waterRainBuffActive) {
                    dmg += 0.35;
                }
            }
            return dmg * mult;
        }

        function onCustomEnemyDefeated(en, ew, eh) {
            en.dead = true;
            if (typeof playSound === 'function') playSound('lightChime');
            if (typeof voidExplosions !== 'undefined') {
                voidExplosions.push({ x: en.x + ew / 2, y: en.y + eh / 2, timer: en.isBoss ? 34 : 18, isWhite: !!en.isBoss, r: en.isBoss ? 72 : 34 });
            }
            if (en.isBoss) {
                if (typeof playSound === 'function') { playSound('groundSlam'); playSound('parry'); }
                if (typeof triggerShake === 'function') triggerShake(12, 24);
                if (typeof storyState !== 'undefined' && storyState) {
                    if (!storyState.defeatedCustomBosses) storyState.defeatedCustomBosses = {};
                    storyState.defeatedCustomBosses[en.id] = true;
                }
                if (typeof showStoryBanner === 'function') {
                    showStoryBanner(`✨ БОСС ПОВЕРЖЕН: ${en.name || 'Босс'}!`);
                }
                if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
            }
        }

        for (let en of enemies) {
            if (!en || en.dead) continue;
            if (en.spawnX === undefined) en.spawnX = en.x;
            if (en.spawnY === undefined) en.spawnY = en.y;
            if (en.hitTimer > 0) en.hitTimer--;
            if (en.tiedTimer > 0) en.tiedTimer--;
            en.phase = (en.phase || 0) + 0.06;

            let ew = en.w || 36;
            let eh = en.h || 28;
            let baseSpd = Number(en.speed) || 1.5;
            let range = Number(en.patrolRange) || 180;
            let ai = en.ai || 'patrol';
            let distToLead = lead ? Math.hypot((lead.x + 15) - (en.x + ew / 2), (lead.y + 22) - (en.y + eh / 2)) : 9999;

            // Only simulate within reasonable distance of player
            if (distToLead > 1600) continue;

            // BOSS ACTIVATION & PHASE 2 TRANSITION
            if (en.isBoss) {
                if (!en.bossActive && distToLead < Math.max(420, range + 80)) {
                    en.bossActive = true;
                    en.bossPhase = 1;
                    en.bossSkillTimer = 70;
                    if (typeof playSound === 'function') playSound('screech');
                    if (typeof triggerShake === 'function') triggerShake(8, 18);
                    if (typeof showStoryBanner === 'function') {
                        showStoryBanner(`⚠️ БОСС: ${(en.name || 'Древний Страж').toUpperCase()}${en.isDemon ? ' [ДЕМОН]' : ''}`);
                    }
                }
                if (en.bossActive && distToLead < 1050) {
                    activeCustomBoss = en;
                    if (en.bossPhase !== 2 && en.hp <= (en.maxHp || 20) * 0.5) {
                        en.bossPhase = 2;
                        if (typeof playSound === 'function') playSound('demonRoar');
                        if (typeof triggerShake === 'function') triggerShake(10, 22);
                        if (typeof spawnImpactParticles === 'function') {
                            spawnImpactParticles(en.x + ew / 2, en.y + eh / 2, { count: 28, color: '#f43f5e', coreColor: '#ffffff', speed: 6, dirY: -2, kind: 'spark' });
                        }
                        if (typeof showStoryBanner === 'function') {
                            showStoryBanner(`🔥 ФАЗА 2: ${en.name || 'Босс'} впадает в ярость!`);
                        }
                    }
                }
            }
            let spd = (en.isBoss && en.bossPhase === 2) ? baseSpd * 1.32 : baseSpd;

            if (en.tiedTimer > 0) {
                en.vx *= 0.6;
            } else if (ai === 'flyer') {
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

            // Custom Boss Special Multi-Phase Skills (Radial Volley & Phase-2 Ground Shockwaves!)
            if (en.isBoss && en.bossActive && lead && distToLead < 860 && en.tiedTimer <= 0) {
                en.bossSkillTimer = (en.bossSkillTimer || 90) - 1;
                if (en.bossSkillTimer <= 0) {
                    if (!Array.isArray(en.projectiles)) en.projectiles = [];
                    let pSpd = Number(en.projSpeed) || 5.8;
                    let isP2 = (en.bossPhase === 2);
                    let dx = (lead.x + 15) - (en.x + ew / 2);
                    let dy = (lead.y + 20) - (en.y + eh / 2);
                    let baseAng = Math.atan2(dy, dx);
                    let count = isP2 ? 5 : 3;
                    let spread = isP2 ? 0.24 : 0.28;
                    for (let k = 0; k < count; k++) {
                        let ang = baseAng + (k - (count - 1) / 2) * spread;
                        en.projectiles.push({
                            x: en.x + ew / 2,
                            y: en.y + eh / 2,
                            vx: Math.cos(ang) * pSpd,
                            vy: Math.sin(ang) * pSpd,
                            life: 160,
                            color: isP2 ? '#f43f5e' : (en.glowColor || '#a855f7'),
                            dmg: en.dmg || 1
                        });
                    }
                    if (isP2) {
                        en.projectiles.push({ x: en.x + ew / 2, y: en.y + eh - 8, vx: -pSpd * 1.15, vy: 0, life: 110, color: '#facc15', dmg: en.dmg || 1 });
                        en.projectiles.push({ x: en.x + ew / 2, y: en.y + eh - 8, vx:  pSpd * 1.15, vy: 0, life: 110, color: '#facc15', dmg: en.dmg || 1 });
                    }
                    if (typeof playSound === 'function') playSound('darkScythe');
                    en.bossSkillTimer = isP2 ? 85 : 130;
                }
            }

            // Special Story Attacks vs Custom Demon Enemies (Water Slashes, Azure Wave, Air Traps!)
            let enBox = { x: en.x, y: en.y, w: ew, h: eh };
            if (!en.dead && typeof storyState !== 'undefined' && storyState) {
                if (Array.isArray(storyState.waterSlashes) && en.hitTimer <= 0) {
                    for (let ws of storyState.waterSlashes) {
                        let wsBox = { x: ws.x - 16, y: ws.y - 16, w: 32, h: 32 };
                        if (rectHit(wsBox, enBox)) {
                            en.hp -= (en.isDemon ? 2.5 : 1.5);
                            en.hitTimer = 14;
                            if (typeof playSound === 'function') playSound('waterSplash');
                            if (en.hp <= 0) { onCustomEnemyDefeated(en, ew, eh); break; }
                        }
                    }
                }
                if (!en.dead && en.isDemon && storyState.azureWaveActive && en.hitTimer <= 0) {
                    let distW = Math.hypot((en.x + ew / 2) - storyState.azureWaveX, (en.y + eh / 2) - storyState.azureWaveY);
                    if (Math.abs(distW - storyState.azureWaveRadius) < 34) {
                        en.hp -= 0.75;
                        en.hitTimer = 16;
                        if (en.hp <= 0) onCustomEnemyDefeated(en, ew, eh);
                    }
                }
            }
            if (!en.dead && en.isDemon && typeof airTraps !== 'undefined' && Array.isArray(airTraps)) {
                for (let ti = airTraps.length - 1; ti >= 0; ti--) {
                    let tr = airTraps[ti];
                    let tBox = { x: tr.x - 16, y: tr.y - 16, w: 32, h: 32 };
                    if (rectHit(tBox, enBox)) {
                        en.tiedTimer = 75;
                        en.hp -= 0.75;
                        en.hitTimer = 12;
                        airTraps.splice(ti, 1);
                        if (typeof playSound === 'function') playSound('parry');
                        if (en.hp <= 0) { onCustomEnemyDefeated(en, ew, eh); break; }
                    }
                }
            }

            // Player Attack vs Custom Enemy & Contact Damage
            if (en.dead) continue;
            for (let h of players) {
                if (!h || h.hp <= 0 || h.isDowned) continue;
                let hw = h.width || 30, hh = h.height || 45;

                // Melee attack hit
                if (h.attackTimer > 0 && en.hitTimer <= 0) {
                    let r = h.isUnarmedStrike ? 28 : ((h.type === 'WATER' && h.stance === 'DEMON') ? 55 : (h.atkRange || 70));
                    let isDown = (h.attackType === 'DOWN' || h.attackType === 'DIVE' || h.attackType === 'SUPER_POGO');
                    let atkBox = isDown
                        ? { x: h.x - 14, y: h.y + hh * 0.4, w: hw + 28, h: hh + (h.isUnarmedStrike ? 22 : 42) }
                        : { x: h.facingRight ? h.x + hw * 0.4 : h.x - r, y: h.y - 10, w: r + hw * 0.6, h: hh + 20 };
                    if (rectHit(atkBox, enBox)) {
                        en.hp -= computeCustomEnemyDamage(h, en);
                        en.hitTimer = 15;
                        if (typeof grantStoryTeamHealHit === 'function') grantStoryTeamHealHit();
                        if (isDown && en.pogoable !== false && typeof triggerPlayerPogoBounce === 'function') {
                            triggerPlayerPogoBounce(h, en.y, true);
                        }
                        if (typeof playSound === 'function') playSound('slash');
                        if (typeof triggerShake === 'function') triggerShake(en.isBoss ? 5 : 3, 6);
                        if (typeof spawnImpactParticles === 'function') {
                            spawnImpactParticles(en.x + ew / 2, en.y + eh / 2, { count: en.isDemon ? 14 : 10, color: en.isDemon ? '#c084fc' : (en.glowColor || '#ffffff'), coreColor: '#ffffff', speed: 4.5, dirY: -1.5, kind: 'spark' });
                        }
                        if (en.hp <= 0) {
                            onCustomEnemyDefeated(en, ew, eh);
                            break;
                        }
                    }
                }

                // Water droplet hit
                if (!en.dead && h.waterDropActive && h.waterDrop && en.hitTimer <= 0) {
                    let wdBox = { x: h.waterDrop.x - 14, y: h.waterDrop.y - 14, w: 28, h: 28 };
                    if (rectHit(wdBox, enBox)) {
                        en.hp -= (en.isDemon ? 2.2 : 1.5);
                        en.hitTimer = 14;
                        h.waterDropActive = false;
                        h.waterDrop = null;
                        if (typeof grantStoryTeamHealHit === 'function') grantStoryTeamHealHit();
                        if (typeof playSound === 'function') playSound('waterSplash');
                        if (en.hp <= 0) { onCustomEnemyDefeated(en, ew, eh); break; }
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
        window._ACTIVE_CUSTOM_BOSS = activeCustomBoss;
    }
    window.updateCustomWorldObjects = updateCustomWorldObjects;

    // Air Hero [F] Forward Wind Gust vs Custom Story Enemies (0.5 dmg + knockback + projectile deflect)
    window.applyStoryWindGustToCustomEnemies = function(windBox, facing, attacker) {
        if (!windBox || !Array.isArray(window.STORY_CUSTOM_ENEMIES)) return false;
        let wb = { x: windBox.x, y: windBox.y, w: windBox.width, h: windBox.height };
        let hitAny = false;
        for (let en of window.STORY_CUSTOM_ENEMIES) {
            if (!en || en.dead || en.hp <= 0) continue;
            let ew = en.w || 34, eh = en.h || 34;
            let enBox = { x: en.x, y: en.y, w: ew, h: eh };
            // Clear custom enemy projectiles caught in the wind cone
            if (Array.isArray(en.projectiles)) {
                for (let pi = en.projectiles.length - 1; pi >= 0; pi--) {
                    let pr = en.projectiles[pi];
                    if (pr && rectHit(wb, { x: pr.x - 8, y: pr.y - 8, w: 16, h: 16 })) {
                        en.projectiles.splice(pi, 1);
                    }
                }
            }
            if (rectHit(wb, enBox)) {
                en.hp -= 0.5;
                en.hitTimer = 14;
                let pushDist = en.isBoss ? 22 : 44;
                en.x += facing * pushDist;
                en.vx = facing * (en.isBoss ? 6 : 9);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: en.x + ew * 0.5, y: en.y + eh * 0.5, timer: 14, isWhite: true, isOrange: false, r: 24 });
                }
                if (en.hp <= 0) {
                    onCustomEnemyDefeated(en, ew, eh);
                }
                hitAny = true;
            }
        }
        return hitAny;
    };

    // Respawn defeated custom enemies & bench-respawnable HP hearts when resting (permanently defeated Bosses stay defeated!)
    window.resetCustomWorldOnBench = function() {
        for (let en of (window.STORY_CUSTOM_ENEMIES || [])) {
            if (!en) continue;
            if (en.isBoss && en.dead) continue;
            en.dead = false;
            en.hp = en.maxHp || 3;
            en.x = en.spawnX !== undefined ? en.spawnX : en.x;
            en.y = en.spawnY !== undefined ? en.spawnY : en.y;
            en.vx = 0; en.vy = 0;
            en.bossActive = false;
            en.bossPhase = 1;
            en.tiedTimer = 0;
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
    const ENEMY_SPRITE_CACHE = {};
    let enemyHitFlashCanvas = null;
    let enemyHitFlashCtx = null;

    function getCachedEnemySprite(src) {
        if (!src || typeof src !== 'string') return null;
        let entry = ENEMY_SPRITE_CACHE[src];
        if (!entry) {
            let img = new Image();
            entry = { img: img, loaded: false };
            img.onload = function() { entry.loaded = true; };
            img.src = src;
            ENEMY_SPRITE_CACHE[src] = entry;
        }
        return entry.loaded ? entry.img : null;
    }

    function drawEnemySprite(c, en, now) {
        let x = en.x, y = en.y, w = en.w || 36, h = en.h || 28;
        let body = (en.hitTimer > 0) ? '#ffffff' : (en.color || '#15803d');
        let glow = en.glowColor || '#4ade80';
        let shape = en.shape || 'crawler';
        let dir = en.dir >= 0 ? 1 : -1;

        // Custom Hand-Drawn Enemy Sprite (supports 1 or 2 animation frames!)
        if ((shape === 'custom' || en.customSprite) && en.customSprite) {
            let useFrame2 = en.customSprite2 && (Math.floor((now + (en.x || 0) * 3) / 240) % 2 === 1);
            let img = getCachedEnemySprite(useFrame2 ? en.customSprite2 : en.customSprite) || getCachedEnemySprite(en.customSprite);
            if (img) {
                c.save();
                let bob = Math.sin(now * 0.011 + (en.phase || 0)) * (en.ai === 'flyer' ? 3.2 : 1.1);
                let stretch = 1 + Math.sin(now * 0.014 + (en.phase || 0)) * 0.035;
                let cx = x + w * 0.5;
                let cy = y + h * 0.5 + bob;
                c.translate(cx, cy);
                if (dir < 0) c.scale(-1, 1);
                c.scale(1 / stretch, stretch);
                if (glow && en.hitTimer <= 0) {
                    c.shadowColor = glow;
                    c.shadowBlur = 7;
                }
                c.imageSmoothingEnabled = false;
                if (en.hitTimer > 0) {
                    // Crisp white silhouette hit-flash without modifying the original cached sprite
                    if (!enemyHitFlashCanvas) {
                        enemyHitFlashCanvas = document.createElement('canvas');
                        enemyHitFlashCanvas.width = 64;
                        enemyHitFlashCanvas.height = 64;
                        enemyHitFlashCtx = enemyHitFlashCanvas.getContext('2d');
                    }
                    if (enemyHitFlashCtx) {
                        enemyHitFlashCtx.clearRect(0, 0, 64, 64);
                        enemyHitFlashCtx.globalCompositeOperation = 'source-over';
                        enemyHitFlashCtx.drawImage(img, 0, 0, 64, 64);
                        enemyHitFlashCtx.globalCompositeOperation = 'source-atop';
                        enemyHitFlashCtx.fillStyle = '#ffffff';
                        enemyHitFlashCtx.fillRect(0, 0, 64, 64);
                        enemyHitFlashCtx.globalCompositeOperation = 'source-over';
                        c.drawImage(enemyHitFlashCanvas, -w * 0.5, -h * 0.5, w, h);
                    } else {
                        c.drawImage(img, -w * 0.5, -h * 0.5, w, h);
                    }
                } else {
                    c.drawImage(img, -w * 0.5, -h * 0.5, w, h);
                }
                c.restore();
                return;
            }
        }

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
            if (pk.kind === 'bench_fire' || pk.kind === 'bench_nofire') {
                if (typeof drawStoryCampfireAndBench === 'function') {
                    drawStoryCampfireAndBench(pk.x, pk.y, pk.kind === 'bench_fire');
                }
                continue;
            }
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
                if (en.isBoss && typeof window.drawSantaHat === 'function') {
                    window.drawSantaHat(ctx, en.x + (en.w || 50) * 0.5, en.y + 4, {
                        facingRight: (en.dir || 1) >= 0,
                        vx: en.vx || 0,
                        scale: 1.15
                    });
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

    // =========================================================================
    // 4. SPECIAL EDITOR WALLS: KEY-LOCKED, BOSS-LOCKED & VINE WALLS
    // =========================================================================
    function isStoryBossDefeated(bossId) {
        if (!bossId || bossId === 'none') return false;
        if (typeof storyState !== 'undefined' && storyState) {
            if (bossId === 'mire_boss' || bossId === 'mireBossDefeated') return !!storyState.mireBossDefeated;
            if (bossId === 'guardian' || bossId === 'guardianDefeated') return !!storyState.guardianDefeated;
            if (bossId === 'trials_demon' || bossId === 'trialsCleared') return !!storyState.trialsCleared;
        }
        let cleanId = bossId.startsWith('boss:') ? bossId.slice(5) : (bossId.startsWith('custom:') ? bossId.slice(7) : bossId);
        let list = window.STORY_CUSTOM_ENEMIES || [];
        let target = list.find(e => e && e.id === cleanId);
        if (target) return !!target.dead;
        return false;
    }
    window.isStoryBossDefeated = isStoryBossDefeated;

    function getCustomWallKey(plat) {
        if (plat.wallId) return plat.wallId;
        return `w_${Math.round(plat.x)}_${Math.round(plat.y)}_${Math.round(plat.w || 0)}_${Math.round(plat.h || 0)}`;
    }

    function updateCustomSpecialWalls() {
        if (typeof platforms === 'undefined' || !Array.isArray(platforms)) return;
        let hasPlayers = (typeof players !== 'undefined' && Array.isArray(players) && players.length > 0);
        if (typeof storyState !== 'undefined' && storyState && !storyState.unlockedCustomWalls) {
            storyState.unlockedCustomWalls = {};
        }

        for (let i = 0; i < platforms.length; i++) {
            let p = platforms[i];
            if (!p) continue;
            let lt = p.lockType || 'none';
            if (lt === 'none' && !p.isVineWall) continue;

            if (p._lockPulse > 0) p._lockPulse--;
            if (p._openProg === undefined) p._openProg = 0;

            let shouldBeOpen = false;
            let wid = getCustomWallKey(p);

            if (lt === 'boss') {
                shouldBeOpen = isStoryBossDefeated(p.lockBossId || 'mire_boss');
            } else if (lt === 'key') {
                let already = (typeof storyState !== 'undefined' && storyState && storyState.unlockedCustomWalls && !!storyState.unlockedCustomWalls[wid]);
                if (already) {
                    shouldBeOpen = true;
                } else if (hasPlayers) {
                    let pw = p.w || 30, ph = p.h || 80;
                    let nearBox = { x: p.x - 36, y: p.y - 24, w: pw + 72, h: ph + 48 };
                    let touched = false;
                    for (let pl of players) {
                        if (!pl || pl.hp <= 0 || pl.isDowned) continue;
                        let hBox = { x: pl.x, y: pl.y, w: pl.width || 30, h: pl.height || 45 };
                        if (rectHit(hBox, nearBox)) { touched = true; break; }
                    }
                    if (touched) {
                        let reqKey = p.lockKeyId || 'key_qwah';
                        if (typeof window.hasStoryKey === 'function' && window.hasStoryKey(reqKey)) {
                            shouldBeOpen = true;
                            if (typeof storyState !== 'undefined' && storyState) {
                                storyState.unlockedCustomWalls[wid] = true;
                            }
                            if (typeof playSound === 'function') {
                                playSound('parry');
                                playSound('lightChime');
                            }
                            if (typeof spawnImpactParticles === 'function') {
                                spawnImpactParticles(p.x + pw * 0.5, p.y + ph * 0.5, {
                                    count: 20, color: p.isVineWall ? '#4ade80' : '#facc15', coreColor: '#ffffff', speed: 4.0, dirY: -1.2, kind: 'spark'
                                });
                            }
                            if (typeof triggerShake === 'function') triggerShake(4, 10);
                            if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
                        } else {
                            p._lockPulse = Math.max(p._lockPulse || 0, 22);
                        }
                    }
                }
            }

            if (shouldBeOpen) {
                let wasClosed = (p._openProg < 0.05 && p.solid !== false);
                p._openProg = Math.min(1, p._openProg + 0.032);
                if (p._openProg >= 0.45) p.solid = false;
                if (wasClosed && lt === 'boss') {
                    let pw = p.w || 30, ph = p.h || 80;
                    if (typeof playSound === 'function') playSound('lightChime');
                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(p.x + pw * 0.5, p.y + ph * 0.5, {
                            count: 22, color: p.isVineWall ? '#4ade80' : '#c084fc', coreColor: '#ffffff', speed: 4.5, dirY: -1.5, kind: 'spark'
                        });
                    }
                }
            } else if (lt === 'key' || lt === 'boss') {
                p._openProg = Math.max(0, p._openProg - 0.05);
                p.solid = true;
            }
        }
    }
    window.updateCustomSpecialWalls = updateCustomSpecialWalls;

    function drawCustomSpecialWall(c, plat, isEditorPreview) {
        if (!c || !plat) return false;
        let lt = plat.lockType || 'none';
        let isVine = !!plat.isVineWall;
        if (!isVine && lt === 'none') return false;

        let x = plat.x, y = plat.y, w = plat.w || 30, h = plat.h || 80;
        let prog = isEditorPreview ? 0 : Math.max(0, Math.min(1, plat._openProg || 0));
        let now = Date.now();
        let isHorizontal = (w > h * 1.35);

        c.save();

        // Fully opened: show subtle open archway / clinging moss roots so player sees where barrier used to be
        if (prog >= 0.99) {
            if (isVine) {
                c.globalAlpha = 0.45;
                c.fillStyle = '#14532d';
                if (!isHorizontal) {
                    c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x + w * 0.5, y + 14, x + w + 4, y); c.fill();
                    c.beginPath(); c.moveTo(x - 4, y + h); c.quadraticCurveTo(x + w * 0.5, y + h - 14, x + w + 4, y + h); c.fill();
                } else {
                    c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x + 14, y + h * 0.5, x, y + h + 4); c.fill();
                    c.beginPath(); c.moveTo(x + w, y - 4); c.quadraticCurveTo(x + w - 14, y + h * 0.5, x + w, y + h + 4); c.fill();
                }
            }
            c.restore();
            return true;
        }

        let pulse = (plat._lockPulse || 0) > 0 ? (0.4 + 0.6 * Math.sin(now * 0.035)) : (0.5 + 0.25 * Math.sin(now * 0.005));

        if (isVine) {
            // --- LUSH SILKSONG VINE WALL (Organic interwoven tendrils, thorns & leaves) ---
            let halfSpan = (isHorizontal ? w : h) * 0.5;
            let curLen = halfSpan * (1 - prog);
            let strands = Math.max(3, Math.min(7, Math.floor((isHorizontal ? h : w) / 9) + 2));

            // Deep organic mossy shadow core inside the vine tangle
            c.fillStyle = (lt === 'boss') ? 'rgba(20, 12, 32, 0.72)' : 'rgba(6, 26, 18, 0.76)';
            if (!isHorizontal) {
                c.fillRect(x + 2, y, w - 4, curLen);
                c.fillRect(x + 2, y + h - curLen, w - 4, curLen);
            } else {
                c.fillRect(x, y + 2, curLen, h - 4);
                c.fillRect(x + w - curLen, y + 2, curLen, h - 4);
            }

            let darkCol = (lt === 'boss') ? '#1e1033' : '#0b291c';
            let midCol  = (lt === 'boss') ? '#4c1d95' : '#14532d';
            let hiCol   = (lt === 'boss') ? '#c084fc' : (lt === 'key' ? '#86efac' : '#22c55e');
            let leafCol = (lt === 'boss') ? '#a855f7' : '#4ade80';

            for (let s = 0; s < strands; s++) {
                let frac = (s + 0.5) / strands;
                let sway = Math.sin(now * 0.0022 + s * 1.4 + x * 0.03) * 3.5;

                if (!isHorizontal) {
                    let ox = x + frac * w;
                    // Top half tendril
                    if (curLen > 4) {
                        c.strokeStyle = (s % 2 === 0) ? midCol : darkCol;
                        c.lineWidth = 4.5 + (s % 2) * 1.8;
                        c.lineCap = 'round';
                        c.beginPath();
                        c.moveTo(ox, y);
                        c.quadraticCurveTo(ox + sway + Math.sin(s * 2.1) * 7, y + curLen * 0.5, ox - sway * 0.6, y + curLen);
                        c.stroke();

                        c.strokeStyle = hiCol;
                        c.lineWidth = 1.4;
                        c.stroke();
                    }
                    // Bottom half tendril
                    if (curLen > 4) {
                        c.strokeStyle = (s % 2 === 0) ? darkCol : midCol;
                        c.lineWidth = 4.5 + (s % 2) * 1.8;
                        c.beginPath();
                        c.moveTo(ox, y + h);
                        c.quadraticCurveTo(ox - sway - Math.sin(s * 2.1) * 7, y + h - curLen * 0.5, ox + sway * 0.6, y + h - curLen);
                        c.stroke();

                        c.strokeStyle = hiCol;
                        c.lineWidth = 1.4;
                        c.stroke();
                    }
                } else {
                    let oy = y + frac * h;
                    if (curLen > 4) {
                        c.strokeStyle = (s % 2 === 0) ? midCol : darkCol;
                        c.lineWidth = 4.5 + (s % 2) * 1.8;
                        c.lineCap = 'round';
                        c.beginPath();
                        c.moveTo(x, oy);
                        c.quadraticCurveTo(x + curLen * 0.5, oy + sway + Math.sin(s * 2.1) * 7, x + curLen, oy - sway * 0.6);
                        c.stroke();
                        c.strokeStyle = hiCol;
                        c.lineWidth = 1.4;
                        c.stroke();

                        c.strokeStyle = (s % 2 === 0) ? darkCol : midCol;
                        c.lineWidth = 4.5 + (s % 2) * 1.8;
                        c.beginPath();
                        c.moveTo(x + w, oy);
                        c.quadraticCurveTo(x + w - curLen * 0.5, oy - sway - Math.sin(s * 2.1) * 7, x + w - curLen, oy + sway * 0.6);
                        c.stroke();
                        c.strokeStyle = hiCol;
                        c.lineWidth = 1.4;
                        c.stroke();
                    }
                }
            }

            // Leaves & small organic thorns along the vine barrier
            let step = 22;
            c.fillStyle = leafCol;
            if (!isHorizontal) {
                for (let ly = y + 10; ly < y + h - 8; ly += step) {
                    if (ly > y + curLen && ly < y + h - curLen) continue;
                    let side = (Math.floor(ly / step) % 2 === 0) ? 1 : -1;
                    let lx = x + w * 0.5 + side * (w * 0.35);
                    c.beginPath();
                    c.ellipse(lx, ly, 5.2, 2.4, side * 0.55, 0, Math.PI * 2);
                    c.fill();
                }
            } else {
                for (let lx = x + 10; lx < x + w - 8; lx += step) {
                    if (lx > x + curLen && lx < x + w - curLen) continue;
                    let side = (Math.floor(lx / step) % 2 === 0) ? 1 : -1;
                    let ly = y + h * 0.5 + side * (h * 0.35);
                    c.beginPath();
                    c.ellipse(lx, ly, 2.4, 5.2, side * 0.55, 0, Math.PI * 2);
                    c.fill();
                }
            }
        } else {
            // --- ORNATE STONE / IRON SEALED GATE (KEY-LOCKED OR BOSS-LOCKED) ---
            let slideY = isHorizontal ? 0 : (h * prog);
            let slideX = isHorizontal ? (w * prog) : 0;
            let drawW = Math.max(0, w - slideX);
            let drawH = Math.max(0, h - slideY);

            let isBossLock = (lt === 'boss');
            let baseGrad = c.createLinearGradient(x, y, x + w, y + h);
            if (isBossLock) {
                baseGrad.addColorStop(0, '#160b24');
                baseGrad.addColorStop(0.5, '#0b0816');
                baseGrad.addColorStop(1, '#1e0b2e');
            } else {
                baseGrad.addColorStop(0, '#1e2430');
                baseGrad.addColorStop(0.5, '#111622');
                baseGrad.addColorStop(1, '#1d222e');
            }
            c.fillStyle = baseGrad;
            c.fillRect(x, y, drawW, drawH);

            // Vertical wrought-iron bars / forged bands
            c.strokeStyle = isBossLock ? 'rgba(168, 85, 247, 0.38)' : 'rgba(250, 204, 21, 0.32)';
            c.lineWidth = 1.6;
            c.strokeRect(x + 1, y + 1, Math.max(0, drawW - 2), Math.max(0, drawH - 2));

            c.fillStyle = isBossLock ? 'rgba(192, 132, 252, 0.14)' : 'rgba(253, 224, 71, 0.12)';
            if (!isHorizontal) {
                for (let by = y + 16; by < y + drawH - 10; by += 28) {
                    c.fillRect(x + 3, by, Math.max(0, drawW - 6), 3);
                }
            } else {
                for (let bx = x + 16; bx < x + drawW - 10; bx += 28) {
                    c.fillRect(bx, y + 3, 3, Math.max(0, drawH - 6));
                }
            }
        }

        // --- CENTER SEAL EMBLEM (Subtle keyhole for Key Lock, Horned Crest for Boss Lock) ---
        if (lt !== 'none' && prog < 0.65) {
            let cx = x + w * 0.5;
            let cy = y + h * 0.5;
            let sealAlpha = (1 - prog / 0.65);
            c.globalAlpha = sealAlpha;

            if (lt === 'key') {
                // Warm golden keyhole sigil
                c.shadowColor = '#facc15';
                c.shadowBlur = 8 + pulse * 10;
                c.fillStyle = '#0f172a';
                c.strokeStyle = `rgba(250, 204, 21, ${0.65 + pulse * 0.35})`;
                c.lineWidth = 2;
                c.beginPath();
                c.arc(cx, cy, 10, 0, Math.PI * 2);
                c.fill();
                c.stroke();

                c.fillStyle = '#fde047';
                c.beginPath();
                c.arc(cx, cy - 2, 2.7, 0, Math.PI * 2);
                c.fill();
                c.beginPath();
                c.moveTo(cx - 1.5, cy);
                c.lineTo(cx + 1.5, cy);
                c.lineTo(cx + 2.4, cy + 5.5);
                c.lineTo(cx - 2.4, cy + 5.5);
                c.closePath();
                c.fill();
            } else if (lt === 'boss') {
                // Ominous Silksong horned boss crest sigil
                c.shadowColor = '#c084fc';
                c.shadowBlur = 10 + pulse * 10;
                c.fillStyle = '#0c0618';
                c.strokeStyle = `rgba(192, 132, 252, ${0.65 + pulse * 0.35})`;
                c.lineWidth = 2;
                c.beginPath();
                c.arc(cx, cy, 11, 0, Math.PI * 2);
                c.fill();
                c.stroke();

                // Minimalist horned mask emblem
                c.strokeStyle = '#e9d5ff';
                c.lineWidth = 1.8;
                c.beginPath();
                c.moveTo(cx - 5, cy - 2); c.quadraticCurveTo(cx - 8, cy - 9, cx - 3, cy - 11);
                c.moveTo(cx + 5, cy - 2); c.quadraticCurveTo(cx + 8, cy - 9, cx + 3, cy - 11);
                c.stroke();
                c.fillStyle = '#f43f5e';
                c.beginPath();
                c.arc(cx - 3, cy + 1, 1.8, 0, Math.PI * 2);
                c.arc(cx + 3, cy + 1, 1.8, 0, Math.PI * 2);
                c.fill();
            }
        }

        c.restore();
        return true;
    }
    window.drawCustomSpecialWall = drawCustomSpecialWall;
})();
