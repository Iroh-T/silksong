// =============================================================================
// SILKSONG v96.0: WORLD SYSTEMS ENGINE
// 1. Custom NPCs & Lore Tablets (Dialogue + Optional Rewards)
// 2. Weather & Music Atmosphere Zones (Rain, Snow, Ash, Leaves, Spores, Fog)
// 3. Dramatic Custom Boss HP Bar + Collected Keys HUD
// 4. Interactive Hollow-Knight / Silksong World Map ([M] / [Tab])
// =============================================================================
(function () {
    'use strict';

    const MAP_CELL_SIZE = 260;
    const MAP_STORAGE_KEY = 'silksong_explored_map_v96';

    // -------------------------------------------------------------------------
    // 1. CUSTOM NPCS & STONE LORE TABLETS RUNTIME
    // -------------------------------------------------------------------------
    let npcInteractCooldown = 0;

    function isTalkKeyDown() {
        if (typeof keys === 'undefined' || !keys) return false;
        return !!(keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || keys['ы'] || keys['Ы'] ||
            (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down));
    }

    function updateCustomNpcs() {
        if (npcInteractCooldown > 0) npcInteractCooldown--;
        if (typeof players === 'undefined' || !players || !players[0]) return;
        if (typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active) return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;

        const npcs = window.STORY_NPCS || [];
        if (npcs.length === 0) return;

        const lead = players[0];
        if (!lead || lead.hp <= 0) return;

        if (npcInteractCooldown <= 0 && isTalkKeyDown()) {
            const lx = lead.x + (lead.width || 30) * 0.5;
            const ly = lead.y + (lead.height || 45) * 0.5;
            for (let i = 0; i < npcs.length; i++) {
                const n = npcs[i];
                if (!n) continue;
                const nw = n.w || 34, nh = n.h || 48;
                const dist = Math.hypot(lx - (n.x + nw * 0.5), ly - (n.y + nh * 0.5));
                if (dist < 82) {
                    npcInteractCooldown = 36;
                    triggerNpcDialogue(n);
                    break;
                }
            }
        }
    }

    function triggerNpcDialogue(npc) {
        const rawText = (npc.dialogue || (npc.kind === 'tablet'
            ? 'Древние руны высечены на камне...'
            : 'Привет, путник! Будь осторожен в глубинах.')).trim();
        const lines = rawText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        const speakerTag = npc.kind === 'tablet' ? 'TABLET' : 'STRANGER';
        const speakerName = npc.name || (npc.kind === 'tablet' ? 'Древняя Скрижаль' : 'Путник');
        const entries = (lines.length ? lines : ['...']).map(t => ({
            speaker: speakerTag,
            name: speakerName,
            text: t
        }));

        const giveReward = () => {
            if (!npc.rewardType || npc.rewardType === 'none' || npc.rewardGiven) return;
            npc.rewardGiven = true;
            if (npc.rewardType === 'heal') {
                if (typeof players !== 'undefined') {
                    for (let p of players) {
                        if (p && p.hp > 0) p.hp = p.maxHp || 5;
                    }
                }
                if (typeof showStoryBanner === 'function') showStoryBanner(`❤️ ${speakerName} восстановил твоё здоровье!`);
            } else if (npc.rewardType === 'mask') {
                if (typeof players !== 'undefined') {
                    for (let p of players) {
                        if (p) { p.maxHp = (p.maxHp || 5) + 1; p.hp = p.maxHp; }
                    }
                }
                if (typeof showStoryBanner === 'function') showStoryBanner(`🎭 ${speakerName} даровал +1 Макс. ОЗ!`);
            } else if (npc.rewardType === 'key') {
                const kid = (npc.rewardKeyId || ('key_' + (npc.id || 'npc'))).trim();
                const kName = npc.rewardKeyName || 'Тайный Ключ';
                if (typeof storyState !== 'undefined' && storyState) {
                    if (!storyState.customKeys) storyState.customKeys = {};
                    storyState.customKeys[kid] = true;
                    if (kid === 'mire_key' || kid === 'key_qwah') {
                        storyState.mireKeyCollected = true;
                        storyState.customKeys['mire_key'] = true;
                        storyState.customKeys['key_qwah'] = true;
                    }
                }
                if (typeof addStoryBackpackItem === 'function') {
                    addStoryBackpackItem({ id: kid, name: kName, icon: '🔑', desc: `Получен от: ${speakerName}` });
                }
                if (typeof showStoryBanner === 'function') showStoryBanner(`🔑 ${speakerName} вручил: ${kName}!`);
            }
            if (typeof playSound === 'function') playSound('lightChime');
            if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
        };

        if (typeof startStoryDialogue === 'function') {
            startStoryDialogue(entries, giveReward);
        } else {
            giveReward();
        }
    }

    function drawSingleNpcOrTablet(c, n, now) {
        if (!c || !n) return;
        const x = n.x, y = n.y, w = n.w || 34, h = n.h || 48;
        const body = n.color || (n.kind === 'tablet' ? '#334155' : '#1e3a5f');
        const glow = n.glowColor || (n.kind === 'tablet' ? '#38bdf8' : '#facc15');
        const cx = x + w * 0.5;
        c.save();

        // Soft ambient lantern/rune aura
        const aura = c.createRadialGradient(cx, y + h * 0.45, 4, cx, y + h * 0.45, Math.max(w, h) * 1.4);
        aura.addColorStop(0, glow + '40');
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = aura;
        c.beginPath();
        c.arc(cx, y + h * 0.45, Math.max(w, h) * 1.4, 0, Math.PI * 2);
        c.fill();

        if (n.kind === 'tablet') {
            // Ancient carved Silksong Lore Tablet
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(x + 3, y + h);
            c.lineTo(x + 1, y + 12);
            c.quadraticCurveTo(cx, y - 4, x + w - 1, y + 12);
            c.lineTo(x + w - 3, y + h);
            c.closePath();
            c.fill();
            c.stroke();

            // Glowing carved runes
            c.shadowColor = glow;
            c.shadowBlur = 8;
            c.strokeStyle = glow;
            c.lineWidth = 1.6;
            const pulse = 0.65 + 0.35 * Math.sin(now * 0.004 + x);
            c.globalAlpha = pulse;
            for (let ry = y + 14; ry < y + h - 10; ry += 9) {
                c.beginPath();
                c.moveTo(x + 8, ry);
                c.lineTo(x + w - 8, ry);
                c.stroke();
            }
            c.globalAlpha = 1;
            c.shadowBlur = 0;
        } else {
            // Friendly Hooded Silksong NPC Traveller
            const breathe = Math.sin(now * 0.004 + x) * 1.2;
            c.fillStyle = body;
            c.strokeStyle = glow;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(x + 2, y + h);
            c.lineTo(x + 6, y + 14 + breathe);
            c.lineTo(x + w - 6, y + 14 + breathe);
            c.lineTo(x + w - 2, y + h);
            c.closePath();
            c.fill();
            c.stroke();

            // Hood + Glowing Eyes
            c.fillStyle = '#0f172a';
            c.beginPath();
            c.arc(cx, y + 12 + breathe, 10, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.shadowColor = glow;
            c.shadowBlur = 8;
            c.fillStyle = glow;
            c.beginPath();
            c.arc(cx - 3.5, y + 12 + breathe, 2, 0, Math.PI * 2);
            c.arc(cx + 3.5, y + 12 + breathe, 2, 0, Math.PI * 2);
            c.fill();
            c.shadowBlur = 0;
        }

        // Clean minimalist Silksong prompt trigger when player stands nearby
        if (typeof players !== 'undefined' && players && players[0] && !(window.WORLD_EDITOR && window.WORLD_EDITOR.active)) {
            const lead = players[0];
            const dist = Math.hypot((lead.x + 15) - cx, (lead.y + 22) - (y + h * 0.5));
            if (dist < 78 && !(typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active)) {
                n._nearFrames = (n._nearFrames || 0) + 1;
                window._PENDING_SILKSONG_PROMPT = {
                    actionId: 'down',
                    word: (n.kind === 'tablet' ? 'читать' : 'говорить'),
                    elapsed: n._nearFrames,
                    delay: 35
                };
            } else {
                n._nearFrames = 0;
            }
        }
        c.restore();
    }
    window.drawSingleCustomNpc = drawSingleNpcOrTablet;

    // -------------------------------------------------------------------------
    // 2. WEATHER & MUSIC ATMOSPHERE ZONES (60 FPS PARTICLE OVERLAY)
    // -------------------------------------------------------------------------
    let activeZoneId = null;
    let activeWeather = 'none';
    let activeWeatherIntensity = 0;
    let weatherTargetIntensity = 0;
    let weatherParticles = [];
    const MAX_WEATHER_P = 85;
    let zoneBannerText = '';
    let zoneBannerTimer = 0;
    let activeZoneMusic = 'none';

    function initWeatherParticles() {
        if (weatherParticles.length > 0) return;
        for (let i = 0; i < MAX_WEATHER_P; i++) {
            weatherParticles.push({
                x: Math.random(),
                y: Math.random(),
                s: 0.5 + Math.random() * 1.1,
                ph: Math.random() * 6.28
            });
        }
    }

    function updateWeatherAndMusicZones() {
        if (typeof players === 'undefined' || !players || !players[0]) return;
        const zones = window.STORY_ZONES || [];
        const lead = players[0];
        const lx = lead.x + (lead.width || 30) * 0.5;
        const ly = lead.y + (lead.height || 45) * 0.5;

        let found = null;
        for (let i = 0; i < zones.length; i++) {
            const z = zones[i];
            if (!z) continue;
            if (lx >= z.x && lx <= z.x + z.w && ly >= z.y && ly <= z.y + z.h) {
                found = z;
                break;
            }
        }

        if (found) {
            if (found.id !== activeZoneId) {
                activeZoneId = found.id;
                if (found.title && found.title.trim()) {
                    zoneBannerText = found.title.trim();
                    zoneBannerTimer = 150;
                }
                if (found.music && found.music !== 'none' && found.music !== activeZoneMusic) {
                    activeZoneMusic = found.music;
                    if (found.music === 'silence') {
                        if (typeof stopBackgroundMusic === 'function') stopBackgroundMusic();
                    } else if (typeof playBackgroundMusic === 'function') {
                        try { playBackgroundMusic(found.music); } catch (e) {}
                    }
                }
            }
            if (found.weather && found.weather !== 'none') {
                activeWeather = found.weather;
                weatherTargetIntensity = Math.max(0.2, Math.min(1.5, Number(found.intensity) || 1.0));
            } else {
                weatherTargetIntensity = 0;
            }
        } else {
            activeZoneId = null;
            weatherTargetIntensity = 0;
        }

        activeWeatherIntensity += (weatherTargetIntensity - activeWeatherIntensity) * 0.04;
        if (activeWeatherIntensity < 0.01) activeWeatherIntensity = 0;
        if (zoneBannerTimer > 0) zoneBannerTimer--;
    }

    function drawWeatherOverlay(ctx) {
        if (!ctx || activeWeatherIntensity <= 0.02 || activeWeather === 'none') return;
        initWeatherParticles();
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const now = performance.now() * 0.001;
        const count = Math.min(MAX_WEATHER_P, Math.floor(55 * activeWeatherIntensity));

        ctx.save();
        if (activeWeather === 'fog') {
            const g = ctx.createLinearGradient(0, 0, 0, gh);
            g.addColorStop(0, `rgba(148, 163, 184, ${0.14 * activeWeatherIntensity})`);
            g.addColorStop(0.5, `rgba(203, 213, 225, ${0.22 * activeWeatherIntensity})`);
            g.addColorStop(1, `rgba(148, 163, 184, ${0.30 * activeWeatherIntensity})`);
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, gw, gh);
        }

        for (let i = 0; i < count; i++) {
            const p = weatherParticles[i];
            if (activeWeather === 'rain') {
                p.y += 0.028 * p.s;
                p.x -= 0.005 * p.s;
                if (p.y > 1) { p.y -= 1; p.x = Math.random(); }
                if (p.x < 0) p.x += 1;
                const px = p.x * gw, py = p.y * gh;
                ctx.strokeStyle = `rgba(147, 197, 253, ${0.38 * Math.min(1, activeWeatherIntensity)})`;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px - 3, py + 14 * p.s);
                ctx.stroke();
            } else if (activeWeather === 'snow') {
                p.y += 0.0045 * p.s;
                p.x += Math.sin(now * 1.4 + p.ph) * 0.0012;
                if (p.y > 1) { p.y -= 1; p.x = Math.random(); }
                if (p.x < 0) p.x += 1; else if (p.x > 1) p.x -= 1;
                ctx.fillStyle = `rgba(241, 245, 249, ${0.65 * Math.min(1, activeWeatherIntensity)})`;
                ctx.beginPath();
                ctx.arc(p.x * gw, p.y * gh, 1.5 + p.s * 1.4, 0, Math.PI * 2);
                ctx.fill();
            } else if (activeWeather === 'ash') {
                p.y -= 0.005 * p.s;
                p.x += Math.sin(now * 2.1 + p.ph) * 0.0018;
                if (p.y < 0) { p.y += 1; p.x = Math.random(); }
                ctx.fillStyle = (i % 3 === 0)
                    ? `rgba(251, 146, 60, ${0.75 * Math.min(1, activeWeatherIntensity)})`
                    : `rgba(148, 163, 184, ${0.45 * Math.min(1, activeWeatherIntensity)})`;
                ctx.beginPath();
                ctx.arc(p.x * gw, p.y * gh, 1.3 + p.s * 1.2, 0, Math.PI * 2);
                ctx.fill();
            } else if (activeWeather === 'leaves') {
                p.y += 0.004 * p.s;
                p.x += (Math.sin(now * 1.8 + p.ph) * 0.0025 - 0.0012);
                if (p.y > 1) { p.y -= 1; p.x = Math.random(); }
                if (p.x < 0) p.x += 1;
                const px = p.x * gw, py = p.y * gh;
                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(now * 1.5 + p.ph);
                ctx.fillStyle = (i % 2 === 0) ? `rgba(74, 222, 128, ${0.62 * Math.min(1, activeWeatherIntensity)})` : `rgba(250, 204, 21, ${0.55 * Math.min(1, activeWeatherIntensity)})`;
                ctx.beginPath();
                ctx.ellipse(0, 0, 4 * p.s, 2 * p.s, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else if (activeWeather === 'spores') {
                p.y -= 0.0022 * p.s;
                p.x += Math.cos(now * 1.1 + p.ph) * 0.0012;
                if (p.y < 0) { p.y += 1; p.x = Math.random(); }
                const pulse = 0.45 + 0.55 * Math.sin(now * 2.5 + p.ph);
                ctx.fillStyle = `rgba(167, 243, 208, ${0.55 * pulse * Math.min(1, activeWeatherIntensity)})`;
                ctx.beginPath();
                ctx.arc(p.x * gw, p.y * gh, 1.6 + p.s * 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // 3. ELEGANT SILKSONG BOSS BAR + MINIMALIST FADE-IN ACTION PROMPTS
    // -------------------------------------------------------------------------
    const _bossTrailMap = {};

    function drawElegantSilksongBossBar(ctx, title, hp, maxHp, isPhase2 = false) {
        if (!ctx || hp <= 0 || maxHp <= 0) return;
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const key = String(title || 'BOSS');
        const ratio = Math.max(0, Math.min(1, hp / maxHp));
        if (_bossTrailMap[key] === undefined || _bossTrailMap[key] < ratio) {
            _bossTrailMap[key] = ratio;
        } else {
            _bossTrailMap[key] += (ratio - _bossTrailMap[key]) * 0.08;
        }
        const trail = _bossTrailMap[key];

        ctx.save();
        const sx = (ctx.canvas && ctx.canvas.width) ? (ctx.canvas.width / gw) : 1;
        const sy = (ctx.canvas && ctx.canvas.height) ? (ctx.canvas.height / gh) : 1;
        ctx.setTransform(sx, 0, 0, sy, 0, 0);

        const bw = Math.min(360, gw - 180);
        const bh = 4.5;
        const bx = (gw - bw) * 0.5;
        const by = gh - 26;

        // Soft ambient vignette behind filigree line (no boxy rectangle!)
        const vig = ctx.createRadialGradient(gw * 0.5, by, 10, gw * 0.5, by, bw * 0.65);
        vig.addColorStop(0, 'rgba(2, 6, 23, 0.62)');
        vig.addColorStop(1, 'rgba(2, 6, 23, 0)');
        ctx.fillStyle = vig;
        ctx.fillRect(bx - 60, by - 26, bw + 120, 44);

        // Clean serif Boss Name (spaced, understated, zero emojis, zero numbers)
        const cleanTitle = String(title || '').replace(/[^\p{L}\p{N}\s\-—]/gu, '').trim().toUpperCase();
        ctx.fillStyle = isPhase2 ? '#fecdd3' : '#f1f5f9';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 8;
        ctx.font = '600 12.5px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.fillText(cleanTitle.split('').join(' '), gw * 0.5, by - 9);
        ctx.shadowBlur = 0;

        // Delicate recessed dark track
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(bx, by, bw, bh);

        // White delayed damage trail
        if (trail > ratio + 0.002) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
            ctx.fillRect(bx + bw * ratio, by, bw * (trail - ratio), bh);
        }

        // Elegant slender health fill
        const grad = ctx.createLinearGradient(bx, by, bx + bw, by);
        if (isPhase2) {
            grad.addColorStop(0, '#be123c');
            grad.addColorStop(0.5, '#fb7185');
            grad.addColorStop(1, '#ffe4e6');
        } else {
            grad.addColorStop(0, '#cbd5e1');
            grad.addColorStop(0.6, '#f8fafc');
            grad.addColorStop(1, '#ffffff');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by, bw * ratio, bh);

        // Fine silver filigree hairline & ornamental diamond endcaps
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.52)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 0.5, by - 0.5, bw + 1, bh + 1);

        const drawEndDiamond = (dx, dy, dir) => {
            ctx.save();
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
            ctx.fillStyle = isPhase2 ? '#fb7185' : '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(dx, dy);
            ctx.lineTo(dx + dir * 5, dy - 3.5);
            ctx.lineTo(dx + dir * 10, dy);
            ctx.lineTo(dx + dir * 5, dy + 3.5);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(dx + dir * 10, dy);
            ctx.lineTo(dx + dir * 24, dy);
            ctx.stroke();
            ctx.restore();
        };
        drawEndDiamond(bx - 4, by + bh * 0.5, -1);
        drawEndDiamond(bx + bw + 4, by + bh * 0.5, 1);

        ctx.restore();
    }
    window.drawElegantSilksongBossBar = drawElegantSilksongBossBar;

    function getCleanBoundKeyLabel(actionId) {
        const isTouch = (typeof p1InputType !== 'undefined' && p1InputType === 'TOUCH');
        const isGamepad = (typeof p1InputType !== 'undefined' && p1InputType === 'GAMEPAD');
        if (isTouch) {
            const tMap = { attack: 'ATK', heal: 'HEAL', jump: 'JMP', dash: 'DASH', special: 'SPEC', stance: 'S', up: '▲', down: '▼', left: '◄', right: '►', TAB: '🎒' };
            return tMap[actionId] || 'TAP';
        }
        if (isGamepad) {
            const gMap = { attack: 'X', heal: 'B', jump: 'A', dash: 'RT', special: 'RB', stance: 'LB', up: '▲', down: '▼', left: '◄', right: '►', TAB: 'SELECT' };
            return gMap[actionId] || 'A';
        }
        if (actionId === 'TAB') return 'TAB';
        let code = '';
        try {
            let scheme = 'SCHEME_1';
            if (typeof p1InputType !== 'undefined' && (p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER')) {
                scheme = 'SCHEME_2';
            }
            if (typeof userControls !== 'undefined' && userControls && userControls[scheme] && userControls[scheme][actionId]) {
                code = userControls[scheme][actionId];
            } else if (typeof DEFAULT_CONTROLS !== 'undefined' && DEFAULT_CONTROLS[scheme] && DEFAULT_CONTROLS[scheme][actionId]) {
                code = DEFAULT_CONTROLS[scheme][actionId];
            }
        } catch (e) {}
        if (!code) {
            const fb = { attack: 'KeyX', heal: 'KeyA', jump: 'KeyZ', dash: 'KeyC', special: 'KeyF', stance: 'KeyS', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
            code = fb[actionId] || String(actionId);
        }
        if (code.startsWith('Key')) return code.slice(3).toUpperCase();
        if (code.startsWith('Digit')) return code.slice(5);
        const specialNames = {
            ArrowUp: '▲', ArrowDown: '▼', ArrowLeft: '◄', ArrowRight: '►',
            Space: 'SPACE', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT',
            MouseLeft: 'ЛКМ', MouseRight: 'ПКМ',
            Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'"
        };
        return specialNames[code] || code.toUpperCase();
    }
    window.getCleanBoundKeyLabel = getCleanBoundKeyLabel;

    // Minimalist Hollow Knight / Silksong prompt: "<KEY>  <одно слово>" smoothly fading in after delayFrames
    function drawSilksongActionPrompt(ctx, actionId, verbWord, elapsedFrames = 999, delayFrames = 70) {
        if (!ctx || elapsedFrames < delayFrames) return;
        const fade = Math.max(0, Math.min(1, (elapsedFrames - delayFrames) / 52));
        if (fade <= 0.01) return;

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const keyLabel = getCleanBoundKeyLabel(actionId);
        const word = String(verbWord || '').trim().toLowerCase();
        const breathe = 0.9 + 0.1 * Math.sin(Date.now() * 0.004);

        ctx.save();
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = fade * breathe;

        const py = gh - 24;
        ctx.font = '900 23px Georgia, "Times New Roman", serif';
        const keyW = ctx.measureText(keyLabel).width;
        ctx.font = '700 19px Georgia, "Times New Roman", serif';
        const wordW = ctx.measureText(word).width;
        const gap = 14;
        const totalW = keyW + gap + wordW;
        const startX = (gw - totalW) * 0.5;

        // Soft dark halo for legibility over dark stone without any box/border
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 10;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 23px Georgia, "Times New Roman", serif';
        ctx.fillText(keyLabel, startX, py);

        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.font = '700 19px Georgia, "Times New Roman", serif';
        ctx.fillText(word, startX + keyW + gap, py - 1);

        ctx.restore();
    }
    window.drawSilksongActionPrompt = drawSilksongActionPrompt;

    // Multi-segment Silksong-style minimalist prompt (e.g. "X удар  •  F капелька" or "Оружие из твёрдого света: зажмите S (или X + X)")
    // segments: Array of { text: string, isKey?: boolean, color?: string }
    function drawSilksongCustomPrompt(ctx, segments, elapsedFrames = 999, delayFrames = 45) {
        if (!ctx || !Array.isArray(segments) || segments.length === 0 || elapsedFrames < delayFrames) return;
        const fade = Math.max(0, Math.min(1, (elapsedFrames - delayFrames) / 45));
        if (fade <= 0.01) return;

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const breathe = 0.9 + 0.1 * Math.sin(Date.now() * 0.004);

        ctx.save();
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = fade * breathe;

        const py = gh - 24;
        const measured = segments.map(seg => {
            const font = seg.isKey
                ? '900 22px Georgia, "Times New Roman", serif'
                : '700 18px Georgia, "Times New Roman", serif';
            ctx.font = font;
            return {
                text: String(seg.text || ''),
                isKey: !!seg.isKey,
                color: seg.color || (seg.isKey ? '#ffffff' : 'rgba(241, 245, 249, 0.92)'),
                font,
                w: ctx.measureText(String(seg.text || '')).width
            };
        });
        const totalW = measured.reduce((acc, m) => acc + m.w, 0);
        let curX = (gw - totalW) * 0.5;

        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 10;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        for (const m of measured) {
            ctx.font = m.font;
            ctx.fillStyle = m.color;
            ctx.fillText(m.text, curX, m.isKey ? py : (py - 1));
            curX += m.w;
        }
        ctx.restore();
    }
    window.drawSilksongCustomPrompt = drawSilksongCustomPrompt;

    function drawCustomBossAndKeysHUD(ctx) {
        if (!ctx) return;
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;

        // A) Custom Boss Bottom HP Bar (unified elegant Silksong style)
        const boss = window._ACTIVE_CUSTOM_BOSS;
        if (boss && !boss.dead && boss.hp > 0) {
            drawElegantSilksongBossBar(ctx, boss.name || 'СТРАЖ', boss.hp, Math.max(1, boss.maxHp || 20), boss.bossPhase === 2);
        }

        // B) Pending minimalist NPC / Tablet prompt (only if no boss bar occupies bottom center)
        if (window._PENDING_SILKSONG_PROMPT && !(boss && !boss.dead && boss.hp > 0)) {
            const pr = window._PENDING_SILKSONG_PROMPT;
            drawSilksongActionPrompt(ctx, pr.actionId, pr.word, pr.elapsed, pr.delay);
        }
        window._PENDING_SILKSONG_PROMPT = null;

        // C) Understated Location Title when entering a named Zone
        if (zoneBannerTimer > 0 && zoneBannerText) {
            const alpha = Math.min(1, zoneBannerTimer / 28, (150 - zoneBannerTimer + 1) / 24);
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
            ctx.shadowBlur = 12;
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gw * 0.5 - 120, 82);
            ctx.lineTo(gw * 0.5 + 120, 82);
            ctx.stroke();
            ctx.fillStyle = '#f8fafc';
            ctx.font = '600 18px Georgia, "Times New Roman", serif';
            ctx.textAlign = 'center';
            ctx.fillText(zoneBannerText, gw * 0.5, 72);
            ctx.restore();
        }
    }

    // -------------------------------------------------------------------------
    // 4. INTERACTIVE HOLLOW-KNIGHT / SILKSONG WORLD MAP ([M] / [Tab])
    // -------------------------------------------------------------------------
    let visitedCells = {};
    try {
        const saved = localStorage.getItem(MAP_STORAGE_KEY);
        if (saved) visitedCells = JSON.parse(saved) || {};
    } catch (e) {}
    let visitedDirty = false;
    let visitedSaveTick = 0;

    function recordHeroExploration() {
        if (typeof players === 'undefined' || !players || !players[0]) return;
        const p = players[0];
        const cx = Math.floor(p.x / MAP_CELL_SIZE);
        const cy = Math.floor(p.y / MAP_CELL_SIZE);
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = (cx + dx) + ',' + (cy + dy);
                if (!visitedCells[key]) {
                    visitedCells[key] = 1;
                    visitedDirty = true;
                }
            }
        }
        visitedSaveTick++;
        if (visitedDirty && visitedSaveTick % 90 === 0) {
            visitedDirty = false;
            try { localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify(visitedCells)); } catch (e) {}
        }
    }

    const wmap = {
        open: false,
        revealAll: false,
        camX: 1800,
        camY: 1600,
        zoom: 0.14,
        dragging: false,
        lastMx: 0,
        lastMy: 0
    };

    const MAP_REGIONS = [
        { name: '🌲 Лес', x: 1600, y: 120, color: '#4ade80' },
        { name: '🌧️ Мрачная Топь', x: 2250, y: 3920, color: '#60a5fa' }
    ];

    function ensureWorldMapUI() {
        if (document.getElementById('world-map-modal')) return;
        const modal = document.createElement('div');
        modal.id = 'world-map-modal';
        modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:95000; background:rgba(3,7,18,0.92); backdrop-filter:blur(6px); align-items:center; justify-content:center; padding:18px; box-sizing:border-box; font-family:system-ui,sans-serif;';
        modal.innerHTML = `
            <div style="width:100%; max-width:960px; height:86vh; background:linear-gradient(160deg,#090f1e,#0f172a); border:2px solid #38bdf8; border-radius:14px; box-shadow:0 0 45px rgba(56,189,248,0.28); display:flex; flex-direction:column; overflow:hidden; color:#e2e8f0;">
                <div style="padding:10px 16px; background:#070c17; border-bottom:1px solid #1e293b; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="font-size:16px; font-weight:900; color:#38bdf8; letter-spacing:0.8px;">🗺️ КАРТА МИРА «УБЕЖИЩЕ»</span>
                        <span style="font-size:11px; color:#94a3b8;">Перетаскивай мышкой • Колёсико — масштаб • [M / Tab / Esc] закрыть</span>
                    </div>
                    <div style="display:flex; gap:6px; align-items:center;">
                        <button id="wmap-btn-hero" style="background:#1e293b; border:1px solid #38bdf8; color:#bae6fd; padding:5px 10px; border-radius:6px; cursor:pointer; font-size:11.5px; font-weight:700;">🎯 К герою</button>
                        <button id="wmap-btn-reveal" style="display:none; background:#1e293b; border:1px solid #facc15; color:#fef08a; padding:5px 10px; border-radius:6px; cursor:pointer; font-size:11.5px; font-weight:700;">👁️ Вся карта</button>
                        <button id="wmap-btn-close" style="background:#1e293b; border:1px solid #64748b; color:#cbd5e1; padding:5px 10px; border-radius:6px; cursor:pointer; font-size:12px; font-weight:800;">✕</button>
                    </div>
                </div>
                <div style="flex:1; position:relative; overflow:hidden; background:#030712;">
                    <canvas id="world-map-canvas" style="width:100%; height:100%; display:block; cursor:grab; aspect-ratio:auto !important;"></canvas>
                </div>
                <div style="padding:7px 14px; background:#070c17; border-top:1px solid #1e293b; display:flex; gap:14px; flex-wrap:wrap; font-size:11.5px; color:#cbd5e1; justify-content:center;">
                    <span>🔵 Вы</span>
                    <span>🔥 Лавочка</span>
                    <span>🧙 NPC / Незнакомец</span>
                    <span>🔑 Ключ</span>
                    <span>🎭 Маска</span>
                    <span>👑 Босс</span>
                    <span>🌀 Портал</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const cv = document.getElementById('world-map-canvas');
        document.getElementById('wmap-btn-close').onclick = closeWorldMap;
        document.getElementById('wmap-btn-hero').onclick = () => {
            if (typeof players !== 'undefined' && players && players[0]) {
                wmap.camX = players[0].x;
                wmap.camY = players[0].y;
                wmap.zoom = 0.20;
                renderWorldMap();
            }
        };
        document.getElementById('wmap-btn-reveal').onclick = () => {
            wmap.revealAll = !wmap.revealAll;
            let b = document.getElementById('wmap-btn-reveal');
            if (b) b.textContent = wmap.revealAll ? '🌫️ Туман войны' : '👁️ Вся карта';
            renderWorldMap();
        };

        cv.addEventListener('mousedown', e => {
            wmap.dragging = true;
            wmap.lastMx = e.clientX;
            wmap.lastMy = e.clientY;
            cv.style.cursor = 'grabbing';
        });
        window.addEventListener('mousemove', e => {
            if (!wmap.dragging || !wmap.open) return;
            wmap.camX -= (e.clientX - wmap.lastMx) / wmap.zoom;
            wmap.camY -= (e.clientY - wmap.lastMy) / wmap.zoom;
            wmap.lastMx = e.clientX;
            wmap.lastMy = e.clientY;
            renderWorldMap();
        });
        window.addEventListener('mouseup', () => {
            if (wmap.dragging) { wmap.dragging = false; cv.style.cursor = 'grab'; }
        });
        cv.addEventListener('wheel', e => {
            if (!wmap.open) return;
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.15 : 0.87;
            wmap.zoom = Math.max(0.06, Math.min(0.45, wmap.zoom * factor));
            renderWorldMap();
        }, { passive: false });

        // Floating Story Mode quick-open Map button (bottom-right, subtle until hovered)
        const pill = document.createElement('button');
        pill.id = 'story-world-map-btn';
        pill.textContent = 'M • Карта';
        pill.style.cssText = 'display:none; position:fixed; bottom:12px; right:12px; z-index:8999; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.35); color:#cbd5e1; padding:5px 10px; border-radius:6px; font-weight:700; font-size:11px; cursor:pointer; font-family:sans-serif; opacity:0.22; transition:opacity 0.2s ease;';
        pill.onmouseenter = () => { pill.style.opacity = '0.95'; };
        pill.onmouseleave = () => { pill.style.opacity = '0.22'; };
        pill.onclick = toggleWorldMap;
        document.body.appendChild(pill);
    }

    function isCellExplored(wx, wy) {
        if (wmap.revealAll) return true;
        const cx = Math.floor(wx / MAP_CELL_SIZE);
        const cy = Math.floor(wy / MAP_CELL_SIZE);
        return !!visitedCells[cx + ',' + cy];
    }

    function renderWorldMap() {
        const cv = document.getElementById('world-map-canvas');
        if (!cv || !wmap.open) return;
        const rect = cv.parentElement.getBoundingClientRect();
        if (cv.width !== Math.floor(rect.width) || cv.height !== Math.floor(rect.height)) {
            cv.width = Math.max(300, Math.floor(rect.width));
            cv.height = Math.max(200, Math.floor(rect.height));
        }
        const c = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        c.clearRect(0, 0, W, H);

        // Subtle parchment-ink grid
        c.fillStyle = '#040814';
        c.fillRect(0, 0, W, H);

        c.save();
        c.translate(W * 0.5, H * 0.5);
        c.scale(wmap.zoom, wmap.zoom);
        c.translate(-wmap.camX, -wmap.camY);

        // 1. Explored region soft backdrop tiles
        if (!wmap.revealAll) {
            c.fillStyle = 'rgba(30, 58, 138, 0.12)';
            for (let k in visitedCells) {
                const parts = k.split(',');
                const gx = parseInt(parts[0], 10) * MAP_CELL_SIZE;
                const gy = parseInt(parts[1], 10) * MAP_CELL_SIZE;
                c.fillRect(gx, gy, MAP_CELL_SIZE, MAP_CELL_SIZE);
            }
        }

        // 2. Real world platforms (filtered by exploration)
        const plats = (typeof platforms !== 'undefined' && Array.isArray(platforms)) ? platforms : [];
        for (let i = 0; i < plats.length; i++) {
            const p = plats[i];
            if (!p || !p.solid) continue;
            if (!isCellExplored(p.x + (p.w || 40) * 0.5, p.y + (p.h || 20) * 0.5) &&
                !isCellExplored(p.x, p.y) &&
                !isCellExplored(p.x + (p.w || 40), p.y)) continue;

            if (p.proStyle === 'moss' || p.mossy) c.fillStyle = '#22c55e';
            else if (p.isRoom3 || p.isRoom4 || p.isRoom5) c.fillStyle = '#60a5fa';
            else c.fillStyle = '#94a3b8';

            c.fillRect(p.x, p.y, Math.max(12, p.w || 40), Math.max(12, p.h || 20));
        }

        // 3. Biome Labels
        c.textAlign = 'center';
        c.font = `900 ${Math.round(13 / wmap.zoom)}px sans-serif`;
        for (let r of MAP_REGIONS) {
            if (!isCellExplored(r.x, r.y)) continue;
            c.fillStyle = r.color;
            c.globalAlpha = 0.78;
            c.fillText(r.name, r.x, r.y);
        }
        c.globalAlpha = 1;

        const drawIcon = (icon, ix, iy, sizePx) => {
            if (!isCellExplored(ix, iy)) return;
            c.font = `${Math.round((sizePx || 16) / wmap.zoom)}px sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(icon, ix, iy);
        };

        // 4. Benches
        if (window.STORY_CONFIG) {
            const cfg = window.STORY_CONFIG;
            if (cfg.BENCH_1_X) drawIcon('🔥', cfg.BENCH_1_X, cfg.BENCH_1_Y - 20, 15);
            if (cfg.BENCH_2_X) drawIcon('🔥', cfg.BENCH_2_X, cfg.BENCH_2_Y - 20, 15);
            if (cfg.BENCH_3_X) drawIcon('🔥', cfg.BENCH_3_X, cfg.BENCH_3_Y - 20, 15);
        }

        // 5. Built-in Stranger + Mire Boss
        if (typeof storyState !== 'undefined' && storyState && !storyState.mireBossDefeated) {
            drawIcon('🧙', 3020, 3570, 16);
            drawIcon('👑', 1920, 4800, 18);
        }

        // 6. Custom Pickups (Keys & Masks), NPCs, Custom Bosses, Portals
        for (let pk of (window.STORY_PICKUPS || [])) {
            if (!pk || pk.collected) continue;
            if (pk.kind === 'key') drawIcon('🔑', pk.x, pk.y, 15);
            else if (pk.kind === 'mask') drawIcon('🎭', pk.x, pk.y, 15);
        }
        for (let n of (window.STORY_NPCS || [])) {
            if (!n) continue;
            drawIcon(n.kind === 'tablet' ? '🗿' : '🧙', n.x + 16, n.y + 20, 15);
        }
        for (let en of (window.STORY_CUSTOM_ENEMIES || [])) {
            if (!en || en.dead || !en.isBoss) continue;
            drawIcon('👑', en.x + (en.w || 40) * 0.5, en.y + (en.h || 40) * 0.5, 18);
        }
        for (let tr of (window.STORY_TRANSITIONS || [])) {
            if (!tr || tr.noEffects) continue;
            if (tr.kindType === 'portal') drawIcon('🌀', tr.x + (tr.w || 40) * 0.5, tr.y + (tr.h || 40) * 0.5, 13);
        }

        // 7. Pulsing Hero Marker
        if (typeof players !== 'undefined' && players && players[0]) {
            const hx = players[0].x + 15, hy = players[0].y + 22;
            const pulse = (12 + Math.sin(Date.now() * 0.008) * 4) / wmap.zoom;
            c.strokeStyle = 'rgba(56, 189, 248, 0.85)';
            c.lineWidth = 2.5 / wmap.zoom;
            c.beginPath();
            c.arc(hx, hy, pulse, 0, Math.PI * 2);
            c.stroke();
            c.fillStyle = '#38bdf8';
            c.beginPath();
            c.arc(hx, hy, 7 / wmap.zoom, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(hx, hy, 3 / wmap.zoom, 0, Math.PI * 2);
            c.fill();
        }

        c.restore();
    }

    function openWorldMap() {
        ensureWorldMapUI();
        if (!window.isStoryMode) return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;
        wmap.open = true;
        if (typeof players !== 'undefined' && players && players[0]) {
            wmap.camX = players[0].x;
            wmap.camY = players[0].y;
            wmap.zoom = 0.16;
        }
        const revealBtn = document.getElementById('wmap-btn-reveal');
        if (revealBtn) {
            const isCreator = typeof window.isCreatorRyba === 'function' && window.isCreatorRyba();
            revealBtn.style.display = isCreator ? 'inline-block' : 'none';
        }
        const modal = document.getElementById('world-map-modal');
        if (modal) modal.style.display = 'flex';
        if (typeof isPaused !== 'undefined') { wmap._wasPaused = isPaused; isPaused = true; }
        requestAnimationFrame(renderWorldMap);
    }

    function closeWorldMap() {
        if (!wmap.open) return;
        wmap.open = false;
        const modal = document.getElementById('world-map-modal');
        if (modal) modal.style.display = 'none';
        if (typeof isPaused !== 'undefined') isPaused = !!wmap._wasPaused;
    }

    function toggleWorldMap() {
        if (wmap.open) closeWorldMap();
        else openWorldMap();
    }

    window.openWorldMap = openWorldMap;
    window.closeWorldMap = closeWorldMap;
    window.toggleWorldMap = toggleWorldMap;

    // Hotkey listener: [M] or [Tab] toggles World Map in Story Mode; [Esc] closes it
    window.addEventListener('keydown', e => {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;
        if (!window.isStoryMode) return;
        const menu = document.getElementById('overlay');
        if (menu && menu.style.display !== 'none') return;

        if (e.code === 'KeyM' || e.code === 'Tab') {
            e.preventDefault();
            toggleWorldMap();
        } else if (e.code === 'Escape' && wmap.open) {
            e.preventDefault();
            closeWorldMap();
        }
    });

    // -------------------------------------------------------------------------
    // 5. PUBLIC RUNTIME HOOKS (CALLED FROM story.js)
    // -------------------------------------------------------------------------
    window.updateWorldSystems = function () {
        if (!window.isStoryMode) return;
        ensureWorldMapUI();
        const pill = document.getElementById('story-world-map-btn');
        if (pill) {
            const menu = document.getElementById('overlay');
            const showPill = (!menu || menu.style.display === 'none') && !(window.WORLD_EDITOR && window.WORLD_EDITOR.active) && !wmap.open;
            pill.style.display = showPill ? 'block' : 'none';
        }
        recordHeroExploration();
        updateCustomNpcs();
        updateWeatherAndMusicZones();
        if (wmap.open) renderWorldMap();
    };

    window.drawWorldSystemsWorld = function (ctx) {
        if (!ctx) return;
        const npcs = window.STORY_NPCS || [];
        if (npcs.length === 0) return;
        const cx = (typeof camX !== 'undefined') ? camX : 0;
        const cy = (typeof camY !== 'undefined') ? camY : 0;
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const now = Date.now();
        for (let i = 0; i < npcs.length; i++) {
            const n = npcs[i];
            if (!n) continue;
            if (n.x + (n.w || 40) < cx - 100 || n.x > cx + gw + 100 || n.y + (n.h || 50) < cy - 100 || n.y > cy + gh + 100) continue;
            drawSingleNpcOrTablet(ctx, n, now);
            if (n.kind !== 'tablet' && typeof window.drawSantaHat === 'function') {
                window.drawSantaHat(ctx, n.x + (n.w || 32) * 0.5, n.y + 4, { facingRight: true, scale: 0.92 });
            }
        }
    };

    window.drawWorldSystemsHUD = function (ctx) {
        if (!ctx) return;
        drawWeatherOverlay(ctx);
        drawCustomBossAndKeysHUD(ctx);
    };
})();
