// =============================================================================
// SILKSONG v92.0: LIVE GAME WORLD MAP EDITOR (РЫБА & ЯРОСЛАВ) — MONOLITH MAP
// Features:
// - Directly edit the LIVE game world (platforms, spikes, benches, NPCs, transitions, portals)
// - Box / Marquee Multi-Selection: select a whole region & move/duplicate/delete it together!
// - TRUE TWO-WAY TRANSITIONS (Side A <-> Side B): enter A -> fade -> exit B; enter B -> fade -> exit A!
// - CONFIGURABLE PORTALS (Touch / Press Down / Press Up) with custom target exit offset!
// - Pixel-perfect 1:1 cursor alignment, Full Undo/Redo, Auto-Save & Instant Playtest [F5]
// =============================================================================

(function() {
    'use strict';

    const STORAGE_KEY = 'silksong_live_world_v94';
    const OFFICIAL_CACHE_KEY = 'silksong_official_world_v95';

    // Quick-jump zones across the unified Monolith Story Mode world
    const ZONES = [
        { id: 'forest',   label: '🌲 Лес / Старт',       x: 1200,  y: 180,  zoom: 0.45, room: 1, spawnX: 300,   spawnY: 300 },
        { id: 'pond',     label: '💧 Пруд / Верх',        x: 3900,  y: 150,  zoom: 0.50, room: 1, spawnX: 3600,  spawnY: 300 },
        { id: 'trials',   label: '⚔️ Испытания / Тётя',  x: 6100,  y: 650,  zoom: 0.42, room: 1, spawnX: 5000,  spawnY: 790 },
        { id: 'room1',    label: '🕳️ Комн. 1 (Паркур)',   x: 1750,  y: 1450, zoom: 0.48, room: 1, spawnX: 2050,  spawnY: 880 },
        { id: 'room2',    label: '📜 Комн. 2 (Свиток)',   x: 1850,  y: 2700, zoom: 0.48, room: 2, spawnX: 2350,  spawnY: 2580 },
        { id: 'room3',    label: '🌧️ Комн. 3 (Топь)',     x: 2350,  y: 3950, zoom: 0.42, room: 3, spawnX: 1520,  spawnY: 3885 },
        { id: 'room4',    label: '🔑 Комн. 4 (Рельсы)',   x: 4160,  y: 3620, zoom: 0.50, room: 4, spawnX: 3480,  spawnY: 3790 },
        { id: 'room5',    label: '😈 Комн. 5 (Босс)',     x: 1920,  y: 4730, zoom: 0.85, room: 5, spawnX: 1520,  spawnY: 4840 }
    ];

    // Default Story Mode links (Timur's approved Monolith Map v94.2):
    const DEFAULT_TRANSITIONS = [
        {
            id: 'tr_r3_r4', kindType: 'transition', name: 'Мрачная Топь ↔ Паркур за Ключом',
            ax: 3290, ay: 3700, aw: 55, ah: 150, roomA: 3, exitDirA: 'left',
            bx: 3370, by: 3700, bw: 55, bh: 140, roomB: 4, exitDirB: 'right',
            fadeEffect: true, requireFlag: 'none', color: '#f59e0b'
        },
        {
            id: 'pt_r3_to_r5', kindType: 'portal', name: 'Люк к Боссу (Топь → Арена)',
            x: 1850, y: 4480, w: 150, h: 30,
            targetX: 1920, targetY: 4610,
            room: 3, targetRoom: 5,
            triggerType: 'touch', style: 'invisible', fadeEffect: true, noEffects: true,
            requireFlag: 'key:key_qwah', color: '#ec4899'
        },
        {
            id: 'pt_r5_to_r3', kindType: 'portal', name: 'Выход из Арены Босса → Топь',
            x: 1840, y: 4540, w: 160, h: 20,
            targetX: 1810, targetY: 4490,
            room: 5, targetRoom: 3,
            triggerType: 'touch', style: 'door', fadeEffect: true,
            requireFlag: 'mireBossDefeated', color: '#ec4899'
        },
        {
            id: 'pt_1796495861406', kindType: 'portal', name: 'Портал (Касание)',
            x: 2300, y: 2190, w: 160, h: 60,
            targetX: 2290, targetY: 1870,
            room: 2, targetRoom: 0,
            triggerType: 'touch', style: 'invisible', fadeEffect: true, noEffects: true,
            requireFlag: 'none', color: '#a855f7'
        },
        {
            id: 'pt_1796495865121', kindType: 'portal', name: 'Портал (Касание)',
            x: 2290, y: 1960, w: 170, h: 70,
            targetX: 2270, targetY: 2330,
            room: 2, targetRoom: 0,
            triggerType: 'touch', style: 'invisible', fadeEffect: true, noEffects: true,
            requireFlag: 'none', color: '#a855f7'
        },
        {
            id: 'pt_1796562095153', kindType: 'portal', name: 'Портал (Касание)',
            x: 3300, y: 250, w: 60, h: 60,
            targetX: 3540, targetY: 240,
            room: 0, targetRoom: 0,
            triggerType: 'up', style: 'invisible', fadeEffect: true, noEffects: true,
            requireFlag: 'none', color: '#a855f7'
        },
        {
            id: 'pt_1796563815594', kindType: 'portal', name: 'Портал (Без эффектов)',
            x: 2370, y: 3370, w: 160, h: 40,
            targetX: 2330, targetY: 3300,
            room: 3, targetRoom: 0,
            triggerType: 'touch', style: 'invisible', fadeEffect: false, noEffects: true,
            requireFlag: 'none', color: '#94a3b8'
        },
        {
            id: 'pt_1796563822065', kindType: 'portal', name: 'Портал (Без эффектов)',
            x: 2370, y: 3320, w: 160, h: 50,
            targetX: 2490, targetY: 3480,
            room: 2, targetRoom: 0,
            triggerType: 'touch', style: 'invisible', fadeEffect: false, noEffects: true,
            requireFlag: 'none', color: '#94a3b8'
        },
        {
            id: 'pt_1796564078656', kindType: 'portal', name: 'Портал (Без эффектов)',
            x: 2280, y: 2570, w: 160, h: 90,
            targetX: 2250, targetY: 1910,
            room: 2, targetRoom: 0,
            triggerType: 'up', style: 'invisible', fadeEffect: true, noEffects: true,
            requireFlag: 'none', color: '#94a3b8'
        }
    ];

    window.STORY_TRANSITIONS = DEFAULT_TRANSITIONS.map(t => Object.assign({}, t));
    window._ORIGINAL_STORY_TRANSITIONS = DEFAULT_TRANSITIONS.map(t => Object.assign({}, t));

    const DIR_ARROWS = { left: '←', right: '→', up: '↑', down: '↓' };

    // Palette of new objects you can draw directly on the real map
    const DRAW_PRESETS = [
        { id: 'mossy',        icon: '🌿', name: 'Мшистая платформа',     group: 'blocks', props: { solid: true, mossy: true } },
        { id: 'jumpthrough',  icon: '🪜', name: 'Уступ (Прыжок снизу)',  group: 'blocks', props: { solid: false, canJumpThrough: true, mossy: true } },
        { id: 'stone',        icon: '🪨', name: 'Каменный блок/пол',     group: 'blocks', props: { solid: true, isEditorAdded: true } },
        { id: 'wall',         icon: '🧱', name: 'Стена (Wall-Jump)',     group: 'blocks', props: { solid: true, isWall: true, isEditorAdded: true } },
        { id: 'key_wall',     icon: '🔑', name: 'Стена с ключом',        group: 'blocks', props: { solid: true, isWall: true, isEditorAdded: true, lockType: 'key', lockKeyId: 'key_qwah' } },
        { id: 'boss_wall',    icon: '💀', name: 'Стена после босса',     group: 'blocks', props: { solid: true, isWall: true, isEditorAdded: true, lockType: 'boss', lockBossId: 'mire_boss' } },
        { id: 'vine_wall',    icon: '🌿', name: 'Лианистая стена',       group: 'blocks', props: { solid: true, isWall: true, isEditorAdded: true, isVineWall: true, lockType: 'none' } },
        { id: 'ceiling',      icon: '🪨', name: 'Потолок',               group: 'blocks', props: { solid: true, isCeiling: true, isEditorAdded: true } },
        { id: 'spike',        icon: '▲',  name: 'Шипы (Опасность)',      group: 'blocks', isSpike: true },
        { id: 'rail',         icon: '🚝', name: 'Подвижная платформа',   group: 'blocks', props: { solid: true, mossy: true, isMireRailPlatform: true } },
        { id: 'custom_col',   icon: '🎨', name: 'Цветной блок',          group: 'blocks', props: { solid: true, isEditorAdded: true, customColor: '#3b82f6' } },
        // --- TRANSITIONS (A <-> B) & PORTALS (Entry -> Target) ---
        { id: 'tr_ab',        icon: '↔️', name: 'Переход (Сторона A ↔ B)', group: 'links', isLink: true, kindType: 'transition', color: '#38bdf8' },
        { id: 'pt_touch',     icon: '🌀', name: 'Портал (Касание)',        group: 'links', isLink: true, kindType: 'portal', triggerType: 'touch', style: 'portal', color: '#a855f7' },
        { id: 'pt_down',      icon: '⬇️', name: 'Портал (Нажать ↓)',       group: 'links', isLink: true, kindType: 'portal', triggerType: 'down',  style: 'portal', color: '#facc15' },
        { id: 'pt_silent',    icon: '👻', name: 'Портал (Без эффектов)',   group: 'links', isLink: true, kindType: 'portal', triggerType: 'touch', style: 'invisible', noEffects: true, fadeEffect: false, color: '#94a3b8' },
        // --- OBJECTS, ENEMIES & BACKGROUNDS ---
        { id: 'pk_key',         icon: '🔑', name: 'Ключ (Открывает двери)',     group: 'objects', isPickup: true, pickupKind: 'key',          color: '#facc15' },
        { id: 'pk_hp',          icon: '❤️', name: 'Сердце (+ХП)',               group: 'objects', isPickup: true, pickupKind: 'hp',           color: '#ef4444' },
        { id: 'pk_mask',        icon: '🎭', name: 'Маска (+Макс. ХП)',          group: 'objects', isPickup: true, pickupKind: 'mask',         color: '#38bdf8' },
        { id: 'pk_bench_fire',  icon: '🔥', name: 'Лавочка с костром (Сейв)',   group: 'objects', isPickup: true, pickupKind: 'bench_fire',   color: '#f97316' },
        { id: 'pk_bench_nofire',icon: '🪑', name: 'Лавочка без костра (Отдых)', group: 'objects', isPickup: true, pickupKind: 'bench_nofire', color: '#94a3b8' },
        { id: 'enemy_place',  icon: '👾', name: 'Враг / Босс (Поставить)', group: 'objects', isEnemy: true, color: '#4ade80' },
        { id: 'npc_place',    icon: '🧙', name: 'NPC (Персонаж + Диалог)', group: 'objects', isNpc: true, npcKind: 'npc', color: '#38bdf8' },
        { id: 'tablet_place', icon: '🗿', name: 'Табличка (Лор / Текст)',  group: 'objects', isNpc: true, npcKind: 'tablet', color: '#94a3b8' },
        { id: 'zone_place',   icon: '🌦️', name: 'Зона погоды / музыки',    group: 'objects', isZone: true, color: '#0ea5e9' },
        { id: 'bg_zone',      icon: '🖼️', name: 'Фон / Задний план',       group: 'objects', isBackground: true, color: '#6366f1' }
    ];

    // Movable Story World Markers (tied directly to STORY_CONFIG)
    const WORLD_MARKERS = [
        { id: 'BENCH_1',     icon: '🪑', label: 'Скамейка 1',       xKey: 'BENCH_X',       yKey: 'FLOOR',        color: '#38bdf8' },
        { id: 'BENCH_2',     icon: '🪑', label: 'Скамейка 2',       xKey: 'BENCH_2_X',     yKey: 'BENCH_2_Y',    color: '#38bdf8' },
        { id: 'BENCH_3',     icon: '🪑', label: 'Скамейка 3',       xKey: 'BENCH_3_X',     yKey: 'BENCH_3_Y',    color: '#38bdf8' },
        { id: 'ALTAR',       icon: '⛩️', label: 'Алтарь',           xKey: 'ALTAR_X',       yKey: 'FLOOR',        color: '#c084fc' },
        { id: 'TRIALS_GATE', icon: '🚪', label: 'Врата Испытаний',  xKey: 'TRIALS_GATE_X', yKey: 'TRIALS_GATE_Y',color: '#facc15' },
        { id: 'AIR_NPC',     icon: '💨', label: 'NPC Воздух',       xKey: 'AIR_NPC_X',     yKey: 'AIR_NPC_Y',    color: '#fde047' },
        { id: 'EARTH_NPC',   icon: '🌿', label: 'NPC Земля',        xKey: 'EARTH_NPC_X',   yKey: 'EARTH_NPC_Y',  color: '#4ade80' }
    ];

    // Active runtime fade state for live transitions & portals
    let runtimeFade = {
        active: false,
        phase: 'out',
        alpha: 0,
        payload: null // { destX, destY, destRoom, facingRight, color, sound }
    };

    let ed = {
        active: false,
        mode: 'story',
        tool: 'select',      // 'select', 'marquee', 'draw', 'teleport', 'erase', 'pick_point'
        drawPreset: 'mossy',
        snap: 10,
        zoom: 0.65,
        camX: 0,
        camY: 0,
        // selectedItems entries:
        // { kind: 'platform'|'spike'|'tr_a'|'tr_b'|'portal'|'portal_target'|'marker'|'hero'|'bg'|'pickup'|'enemy'|'npc'|'zone', ref }
        selectedItems: [],
        pickContext: null,   // { mode: 'portal_target' | 'place_side_b', ref }
        dragMode: null,      // 'pan', 'move', 'resize', 'draw', 'marquee'
        resizeHandle: null,
        dragStartWorld: { x: 0, y: 0 },
        dragStartScreen: { x: 0, y: 0 },
        origPositions: [],
        origRect: null,
        drawPreview: null,
        marqueeRect: null,
        spaceDown: false,
        undoStack: [],
        redoStack: [],
        activeZoneId: 'forest',
        wasPausedBefore: false,
        customDrawColor: '#3b82f6',
        selectedEnemyTplId: 'tpl_crawler'
    };

    // =========================================================================
    // 1. CREATOR & CO-DEV CHECK (РЫБА & Ярослав)
    // =========================================================================
    function isCreatorRyba() {
        let cur = '';
        if (typeof getCurrentUser === 'function') cur = getCurrentUser();
        else if (typeof currentUser !== 'undefined') cur = currentUser;
        let low = (cur || '').toLowerCase();
        let isYaroslav = (typeof isCarrotsUser === 'function' && isCarrotsUser(cur)) ||
                         low.includes('carrots') || low.includes('ярослав') || low.includes('yaroslav');
        return (low === 'рыба') || isYaroslav || (typeof isCreatorDevice === 'function' && isCreatorDevice());
    }

    // =========================================================================
    // 2. LIVE RUNTIME TRANSITION (A <-> B) & PORTAL ENGINE
    // =========================================================================
    function isLinkConditionMet(tr) {
        if (!tr.requireFlag || tr.requireFlag === 'none') return true;
        if (typeof storyState === 'undefined' || !storyState) return true;
        if (tr.requireFlag === 'mireLockUnlocked') return !!storyState.mireLockUnlocked;
        if (tr.requireFlag === 'mireBossDefeated') return !!storyState.mireBossDefeated;
        if (tr.requireFlag.startsWith('key:')) {
            let kid = tr.requireFlag.slice(4);
            if ((kid === 'key_qwah' || kid === 'mire_key') && storyState.mireLockUnlocked) return true;
            if (typeof window.hasStoryKey === 'function') return window.hasStoryKey(kid);
            return !!(storyState.customKeys && storyState.customKeys[kid]);
        }
        if (tr.requireFlag.startsWith('boss:')) {
            let bid = tr.requireFlag.slice(5);
            return !!(storyState.defeatedCustomBosses && storyState.defeatedCustomBosses[bid]);
        }
        return true;
    }

    // Push a newly spawned/teleported player cleanly outside any overlapping solid wall!
    function resolveSafeSpawnPos(pl) {
        if (!pl) return;
        let plats = getLivePlatforms();
        if (!plats || plats.length === 0) return;
        let pw = pl.width || 30, ph = pl.height || 45;
        for (let pass = 0; pass < 4; pass++) {
            let fixed = false;
            for (let plat of plats) {
                if (!plat || !plat.solid || plat.canJumpThrough) continue;
                let platW = plat.w, platH = plat.h || 20;
                if (pl.x + pw > plat.x && pl.x < plat.x + platW && pl.y + ph > plat.y && pl.y < plat.y + platH) {
                    let penL = (pl.x + pw) - plat.x;
                    let penR = (plat.x + platW) - pl.x;
                    let penT = (pl.y + ph) - plat.y;
                    let penB = (plat.y + platH) - pl.y;
                    let minP = Math.min(penL, penR, penT, penB);
                    if (minP === penT) pl.y = plat.y - ph;
                    else if (minP === penB) pl.y = plat.y + platH;
                    else if (minP === penL) pl.x = plat.x - pw;
                    else pl.x = plat.x + platW;
                    fixed = true;
                }
            }
            if (!fixed) break;
        }
    }

    // Compute clean spawn coordinates exiting a Transition Side (A or B)
    function computeSideExitSpawn(sx, sy, sw, sh, exitDir, heroW, heroH) {
        let dir = exitDir || 'right';
        if (dir === 'right') {
            return { x: sx + sw + 14, y: sy + sh - heroH, facingRight: true };
        } else if (dir === 'left') {
            return { x: sx - heroW - 14, y: sy + sh - heroH, facingRight: false };
        } else if (dir === 'down') {
            return { x: sx + sw / 2 - heroW / 2, y: sy + sh + 10, facingRight: true };
        } else {
            return { x: sx + sw / 2 - heroW / 2, y: sy - heroH - 10, facingRight: true };
        }
    }

    function applyTeleportPayload(pay) {
        if (!pay || typeof players === 'undefined' || !players[0]) return;
        let destRoom = pay.destRoom && pay.destRoom > 0
            ? pay.destRoom
            : (detectRoomNumberAt(pay.destX, pay.destY) || 1);

        if (typeof storyState !== 'undefined' && storyState) {
            storyState.currentRoom = destRoom;
            if (destRoom === 5) {
                storyState.mireBossTriggered = false;
                storyState.mireBoss = null;
            }
            if ((destRoom === 3 || destRoom === 4 || destRoom === 5) && typeof triggerMireLocationTitle === 'function') {
                triggerMireLocationTitle();
            }
        }

        for (let idx = 0; idx < players.length; idx++) {
            let pl = players[idx];
            if (!pl) continue;
            pl.x = pay.destX + (pay.facingRight ? -idx * 16 : idx * 16);
            pl.y = pay.destY;
            pl.vx = 0;
            pl.vy = 0;
            if (pl.dashTimer > 0) pl.dashTimer = 0;
            if (pay.facingRight !== undefined) pl.facingRight = pay.facingRight;
            resolveSafeSpawnPos(pl);
            pl.invuln = Math.max(pl.invuln || 0, 45);
            pl.isDowned = false;
            pl.lastSafeX = pl.x;
            pl.lastSafeY = pl.y;
            pl._trCooldown = 42;
        }

        if (typeof camX !== 'undefined' && typeof camY !== 'undefined') {
            if (destRoom === 5) {
                camX = 1420;
                camY = 4530;
            } else {
                let gw = typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000;
                let gh = typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400;
                camX = pay.destX - gw / 2;
                camY = pay.destY - gh / 2;
            }
        }

        if (!pay.noEffects) {
            if (typeof spawnImpactParticles === 'function') {
                spawnImpactParticles(pay.destX + 15, pay.destY + 22, {
                    count: 14, color: pay.color || '#38bdf8', coreColor: '#ffffff', speed: 4.2, dirY: -1.4, kind: 'spark'
                });
            }
            if (typeof playSound === 'function') {
                playSound(pay.sound || 'step');
            }
        }
    }

    function startLinkJump(payload, useFade) {
        if (useFade !== false) {
            runtimeFade.active = true;
            runtimeFade.phase = 'out';
            runtimeFade.alpha = 0.05;
            runtimeFade.payload = payload;
        } else {
            applyTeleportPayload(payload);
        }
    }

    function updateCustomTransitions() {
        if (typeof players === 'undefined' || !players[0]) return;
        let p1 = players[0];

        if (runtimeFade.active) {
            for (let pl of players) { if (pl) { pl.vx = 0; pl.vy = 0; } }
            if (runtimeFade.phase === 'out') {
                runtimeFade.alpha = Math.min(1, runtimeFade.alpha + 0.09);
                if (runtimeFade.alpha >= 1) {
                    applyTeleportPayload(runtimeFade.payload);
                    runtimeFade.phase = 'in';
                }
            } else {
                runtimeFade.alpha = Math.max(0, runtimeFade.alpha - 0.09);
                if (runtimeFade.alpha <= 0) {
                    runtimeFade.active = false;
                    runtimeFade.payload = null;
                }
            }
            return;
        }

        if (p1._trCooldown > 0) { p1._trCooldown--; return; }
        if (typeof storyState !== 'undefined' && storyState && storyState.roomTransitioning) return;
        // Boss Arena Lockdown: cannot leave Room 5 via any portal/transition while Mire Boss is active!
        if (typeof storyState !== 'undefined' && storyState &&
            storyState.currentRoom === 5 && !storyState.mireBossDefeated &&
            (storyState.mireBoss || storyState.mireBossTriggered)) {
            return;
        }

        let curRoom = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
        let pw = p1.width || 30, ph = p1.height || 45;
        let px1 = p1.x, py1 = p1.y, px2 = p1.x + pw, py2 = p1.y + ph;

        let downPressed = (typeof keys !== 'undefined' && (keys['ArrowDown'] || keys['KeyS'] || keys['ы'] || keys['Ы'])) ||
                          (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down);
        let upPressed = (typeof keys !== 'undefined' && (keys['ArrowUp'] || keys['KeyW'] || keys['ц'] || keys['Ц'])) ||
                        (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.up);

        let list = window.STORY_TRANSITIONS || [];
        let nowMs = Date.now();
        for (let i = 0; i < list.length; i++) {
            let item = list[i];
            if (!item) continue;
            if (!isLinkConditionMet(item)) {
                // Show clear feedback when touching a locked portal so keys never feel mysterious!
                if (item.kindType !== 'transition' && (!item.room || item.room === curRoom)) {
                    let ov = (px2 > item.x && px1 < item.x + item.w && py2 > item.y && py1 < item.y + item.h);
                    if (ov && (!p1._lockHintTime || nowMs - p1._lockHintTime > 2600)) {
                        p1._lockHintTime = nowMs;
                        let req = item.requireFlag || '';
                        let msg = '🔒 Проход заперт!';
                        if (req.startsWith('key:')) {
                            let kid = req.slice(4);
                            let pk = (window.STORY_PICKUPS || []).find(p => p && p.kind === 'key' && (p.keyId === kid || p.id === kid));
                            msg = `🔒 Нужен ключ: ${(pk && pk.name) || kid}!`;
                        } else if (req.startsWith('boss:')) {
                            msg = '🔒 Сначала победи стража-босса!';
                        } else if (req === 'mireBossDefeated') {
                            msg = '🔒 Откроется после победы над Теневым Ловчим!';
                        }
                        if (typeof showStoryBanner === 'function') showStoryBanner(msg);
                    }
                }
                continue;
            }

            if (item.kindType === 'transition') {
                // --- TWO-WAY TRANSITION: Enter A -> Exit B | Enter B -> Exit A ---
                let inA = (!item.roomA || item.roomA === curRoom) &&
                          (px2 > item.ax && px1 < item.ax + item.aw && py2 > item.ay && py1 < item.ay + item.ah);
                if (inA) {
                    let sp = computeSideExitSpawn(item.bx, item.by, item.bw, item.bh, item.exitDirB, pw, ph);
                    startLinkJump({
                        destX: sp.x, destY: sp.y,
                        destRoom: item.roomB || detectRoomNumberAt(item.bx, item.by) || 1,
                        facingRight: sp.facingRight,
                        color: item.color, sound: 'step', noEffects: !!item.noEffects
                    }, item.fadeEffect);
                    break;
                }

                let inB = (!item.roomB || item.roomB === curRoom) &&
                          (px2 > item.bx && px1 < item.bx + item.bw && py2 > item.by && py1 < item.by + item.bh);
                if (inB) {
                    let sp = computeSideExitSpawn(item.ax, item.ay, item.aw, item.ah, item.exitDirA, pw, ph);
                    startLinkJump({
                        destX: sp.x, destY: sp.y,
                        destRoom: item.roomA || detectRoomNumberAt(item.ax, item.ay) || 1,
                        facingRight: sp.facingRight,
                        color: item.color, sound: 'step', noEffects: !!item.noEffects
                    }, item.fadeEffect);
                    break;
                }
            } else {
                // --- PORTAL: Entry -> Configurable Target Exit (targetX, targetY) ---
                if (item.room && item.room > 0 && item.room !== curRoom) continue;
                let overlap = (px2 > item.x && px1 < item.x + item.w && py2 > item.y && py1 < item.y + item.h);
                if (!overlap) continue;

                let trig = false;
                if (item.triggerType === 'touch') trig = true;
                else if (item.triggerType === 'down' && downPressed) trig = true;
                else if (item.triggerType === 'up' && upPressed) trig = true;

                if (trig) {
                    startLinkJump({
                        destX: item.targetX - pw / 2,
                        destY: item.targetY - ph,
                        destRoom: item.targetRoom || detectRoomNumberAt(item.targetX, item.targetY) || 1,
                        facingRight: p1.facingRight,
                        color: item.color, sound: 'teleport', noEffects: !!item.noEffects
                    }, item.fadeEffect);
                    break;
                }
            }
        }
    }

    function drawCustomTransitions(targetCtx) {
        if (!targetCtx || !window.STORY_TRANSITIONS) return;
        let curRoom = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
        let cx = typeof camX !== 'undefined' ? camX : 0;
        let cy = typeof camY !== 'undefined' ? camY : 0;
        let gw = typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000;
        let gh = typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400;
        let now = Date.now() / 1000;
        let p1 = (typeof players !== 'undefined' && players[0]) ? players[0] : null;

        targetCtx.save();
        for (let item of window.STORY_TRANSITIONS) {
            if (!item || !isLinkConditionMet(item)) continue;
            // Completely invisible when creator chose "Без эффектов" / style === 'invisible'
            if (item.noEffects || item.style === 'invisible') continue;
            let col = item.color || '#38bdf8';

            if (item.kindType === 'transition') {
                // Subtle atmospheric screen-edge shimmer on whichever side(s) are in current room
                let sides = [];
                if (!item.roomA || item.roomA === curRoom) sides.push({ x: item.ax, y: item.ay, w: item.aw, h: item.ah });
                if (!item.roomB || item.roomB === curRoom) sides.push({ x: item.bx, y: item.by, w: item.bw, h: item.bh });
                for (let s of sides) {
                    if (s.x + s.w < cx - 80 || s.x > cx + gw + 80 || s.y + s.h < cy - 80 || s.y > cy + gh + 80) continue;
                    let midX = s.x + s.w / 2, midY = s.y + s.h / 2;
                    let grad = targetCtx.createRadialGradient(midX, midY, 4, midX, midY, Math.max(s.w, s.h) * 0.65);
                    grad.addColorStop(0, col);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    targetCtx.save();
                    targetCtx.globalAlpha = 0.14 + Math.sin(now * 2.5) * 0.04;
                    targetCtx.fillStyle = grad;
                    targetCtx.fillRect(s.x, s.y, s.w, s.h);
                    targetCtx.restore();
                }
            } else {
                // Portal rendering
                if (item.room && item.room > 0 && item.room !== curRoom) continue;
                if (item.x + item.w < cx - 80 || item.x > cx + gw + 80 || item.y + item.h < cy - 80 || item.y > cy + gh + 80) continue;

                let midX = item.x + item.w / 2;
                let midY = item.y + item.h / 2;

                if (item.style === 'door') {
                    targetCtx.save();
                    let grad = targetCtx.createLinearGradient(item.x, item.y, item.x, item.y + item.h);
                    grad.addColorStop(0, col);
                    grad.addColorStop(1, 'rgba(0,0,0,0.85)');
                    targetCtx.globalAlpha = 0.48 + Math.sin(now * 3) * 0.1;
                    targetCtx.fillStyle = grad;
                    targetCtx.beginPath();
                    targetCtx.roundRect(item.x + 4, item.y + 4, item.w - 8, item.h - 4, [item.w * 0.45, item.w * 0.45, 0, 0]);
                    targetCtx.fill();
                    targetCtx.globalAlpha = 0.9;
                    targetCtx.strokeStyle = col;
                    targetCtx.lineWidth = 2.5;
                    targetCtx.stroke();
                    targetCtx.restore();
                } else {
                    // Swirling energy portal vortex
                    let rx = Math.max(14, Math.min(item.w * 0.44, 38));
                    let ry = Math.max(18, Math.min(item.h * 0.44, 52));
                    let grad = targetCtx.createRadialGradient(midX, midY, 2, midX, midY, Math.max(rx, ry) * 1.2);
                    grad.addColorStop(0, '#ffffff');
                    grad.addColorStop(0.35, col);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');

                    targetCtx.save();
                    targetCtx.globalAlpha = 0.65 + Math.sin(now * 4) * 0.15;
                    targetCtx.fillStyle = grad;
                    targetCtx.beginPath();
                    targetCtx.ellipse(midX, midY, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2);
                    targetCtx.fill();

                    targetCtx.strokeStyle = col;
                    targetCtx.shadowColor = col;
                    targetCtx.shadowBlur = 14;
                    targetCtx.lineWidth = 2.5;
                    targetCtx.beginPath();
                    targetCtx.ellipse(midX, midY, rx, ry, Math.sin(now * 2) * 0.25, 0, Math.PI * 2);
                    targetCtx.stroke();

                    targetCtx.strokeStyle = 'rgba(255,255,255,0.85)';
                    targetCtx.lineWidth = 1.4;
                    targetCtx.beginPath();
                    targetCtx.ellipse(midX, midY, rx * 0.65, ry * 0.65, -now * 2.2, 0, Math.PI * 1.5);
                    targetCtx.stroke();
                    targetCtx.restore();
                }

                // Clean visual arrow cue (NO clunky text!) when hero stands near a DOWN / UP portal
                if ((item.triggerType === 'down' || item.triggerType === 'up') && p1) {
                    let dist = Math.hypot((p1.x + (p1.width || 30) / 2) - midX, (p1.y + (p1.height || 45) / 2) - midY);
                    if (dist < 85) {
                        let bob = Math.sin(now * 7) * 4;
                        let arrowY = item.y - 16 + bob;
                        targetCtx.save();
                        targetCtx.fillStyle = '#ffffff';
                        targetCtx.shadowColor = col;
                        targetCtx.shadowBlur = 10;
                        targetCtx.beginPath();
                        if (item.triggerType === 'down') {
                            targetCtx.moveTo(midX - 8, arrowY - 5);
                            targetCtx.lineTo(midX + 8, arrowY - 5);
                            targetCtx.lineTo(midX, arrowY + 6);
                        } else {
                            targetCtx.moveTo(midX - 8, arrowY + 5);
                            targetCtx.lineTo(midX + 8, arrowY + 5);
                            targetCtx.lineTo(midX, arrowY - 6);
                        }
                        targetCtx.closePath();
                        targetCtx.fill();
                        targetCtx.restore();
                    }
                }
            }
        }
        targetCtx.restore();
    }

    function drawCustomTransitionFade(targetCtx) {
        if (!targetCtx || !runtimeFade.active || runtimeFade.alpha <= 0) return;
        targetCtx.save();
        targetCtx.fillStyle = `rgba(2, 4, 12, ${runtimeFade.alpha})`;
        targetCtx.fillRect(0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
        targetCtx.restore();
    }

    window.updateCustomTransitions = updateCustomTransitions;
    window.drawCustomTransitions = drawCustomTransitions;
    window.drawCustomTransitionFade = drawCustomTransitionFade;

    // =========================================================================
    // 3. LIVE WORLD OVERRIDE PERSISTENCE
    // =========================================================================
    function getLivePlatforms() {
        if (typeof platforms !== 'undefined' && Array.isArray(platforms)) return platforms;
        if (typeof window.platforms !== 'undefined' && Array.isArray(window.platforms)) return window.platforms;
        return [];
    }

    function getLiveSpikes() {
        if (typeof STORY_SPIKES !== 'undefined' && Array.isArray(STORY_SPIKES)) return STORY_SPIKES;
        if (typeof window.STORY_SPIKES !== 'undefined' && Array.isArray(window.STORY_SPIKES)) return window.STORY_SPIKES;
        return [];
    }

    function getLiveTransitions() {
        if (!Array.isArray(window.STORY_TRANSITIONS)) window.STORY_TRANSITIONS = [];
        return window.STORY_TRANSITIONS;
    }

    function getLiveBackgrounds() {
        if (!Array.isArray(window.STORY_BACKGROUNDS)) window.STORY_BACKGROUNDS = [];
        return window.STORY_BACKGROUNDS;
    }

    function getLivePickups() {
        if (!Array.isArray(window.STORY_PICKUPS)) window.STORY_PICKUPS = [];
        return window.STORY_PICKUPS;
    }

    function getLiveEnemies() {
        if (!Array.isArray(window.STORY_CUSTOM_ENEMIES)) window.STORY_CUSTOM_ENEMIES = [];
        return window.STORY_CUSTOM_ENEMIES;
    }

    function getLiveNpcs() {
        if (!Array.isArray(window.STORY_NPCS)) window.STORY_NPCS = [];
        return window.STORY_NPCS;
    }

    function getLiveZones() {
        if (!Array.isArray(window.STORY_ZONES)) window.STORY_ZONES = [];
        return window.STORY_ZONES;
    }

    function serializeEnemy(en) {
        let c = Object.assign({}, en);
        delete c.projectiles;
        return c;
    }

    function saveWorldOverrides() {
        if (ed.mode !== 'story') return;
        try {
            let cfg = {};
            if (window.STORY_CONFIG) {
                WORLD_MARKERS.forEach(m => {
                    cfg[m.xKey] = window.STORY_CONFIG[m.xKey];
                    cfg[m.yKey] = window.STORY_CONFIG[m.yKey];
                });
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                v: '96.0',
                savedAt: Date.now(),
                platforms: getLivePlatforms().map(p => Object.assign({}, p)),
                spikes: getLiveSpikes().map(s => Object.assign({}, s)),
                transitions: getLiveTransitions().map(t => Object.assign({}, t)),
                backgrounds: getLiveBackgrounds().map(b => Object.assign({}, b)),
                pickups: getLivePickups().map(pk => Object.assign({}, pk)),
                enemies: getLiveEnemies().map(serializeEnemy),
                npcs: getLiveNpcs().map(n => Object.assign({}, n)),
                zones: getLiveZones().map(z => Object.assign({}, z)),
                config: cfg
            }));
            setStatus('💾 Сохранено в текущей карте игры', '#4ade80');
        } catch (e) {
            console.warn('Live world save error:', e);
        }
    }

    function isOfficialMapApprover() {
        try {
            let host = (location && location.hostname) || '';
            let proto = (location && location.protocol) || '';
            if (host === 'localhost' || host === '127.0.0.1' || proto === 'file:') return true;
            let u = (typeof currentUser !== 'undefined' && currentUser) ? String(currentUser).trim().toLowerCase() : '';
            if (!u && typeof window !== 'undefined' && window.currentUser) u = String(window.currentUser).trim().toLowerCase();
            return u === 'рыба' || u === 'admin' || u === 'carrots_44444' || u === 'сarrots_44444' || u === 'ярослав';
        } catch (e) {
            return false;
        }
    }

    function syncDynamicStoryBarriers(liveP) {
        if (!Array.isArray(liveP) || typeof storyState === 'undefined' || !storyState) return;
        for (let i = 0; i < liveP.length; i++) {
            let p = liveP[i];
            if (!p) continue;
            if (p.isGuardianVineBarrier) {
                p.solid = !(storyState.guardianDefeated && (storyState.guardianVineProgress >= 1 || storyState.guardianVineProgress === undefined));
            } else if (p.isVineBarrier) {
                p.solid = !storyState.room1VinesBroken;
            } else if (p.isSecretWall) {
                p.solid = !storyState.room1SecretWallBroken;
            } else if (p.isCatacombsGate) {
                p.solid = !storyState.trialsCleared;
            } else if (p.isMireArenaGate) {
                p.solid = !!storyState.mireArenaGatesSolid;
            } else if (p.isMireSecretWall) {
                p.solid = !storyState.mireSecretWallBroken;
            } else if (p.isMireHpSecretWall) {
                p.solid = !storyState.mireHpSecretWallBroken;
            } else if (p.isMireHoleBlock) {
                p.solid = !storyState.mireLockUnlocked;
            } else if (p.lockType === 'boss') {
                let isDef = (typeof window.isStoryBossDefeated === 'function') ? window.isStoryBossDefeated(p.lockBossId || 'mire_boss') : false;
                p.solid = !isDef;
                p._openProg = isDef ? 1 : 0;
            } else if (p.lockType === 'key') {
                let wid = p.wallId || `w_${Math.round(p.x)}_${Math.round(p.y)}_${Math.round(p.w || 0)}_${Math.round(p.h || 0)}`;
                let unlocked = !!(storyState.unlockedCustomWalls && storyState.unlockedCustomWalls[wid]);
                p.solid = !unlocked;
                p._openProg = unlocked ? 1 : 0;
            }
        }
    }

    function updateOriginalBaselinesFromMap(data) {
        if (!data || !Array.isArray(data.platforms)) return;
        window._ORIGINAL_STORY_PLATFORMS = data.platforms.map(p => Object.assign({}, p));
        if (Array.isArray(data.spikes)) {
            window._ORIGINAL_STORY_SPIKES = data.spikes.map(s => Object.assign({}, s));
        }
        if (Array.isArray(data.transitions)) {
            window._ORIGINAL_STORY_TRANSITIONS = data.transitions.map(t => Object.assign({}, t));
        }
        if (Array.isArray(data.backgrounds)) {
            window._ORIGINAL_STORY_BACKGROUNDS = data.backgrounds.map(b => Object.assign({}, b));
        }
        if (Array.isArray(data.pickups)) {
            window._ORIGINAL_STORY_PICKUPS = data.pickups.map(pk => Object.assign({}, pk, { collected: false }));
        }
        if (Array.isArray(data.enemies)) {
            window._ORIGINAL_STORY_ENEMIES = data.enemies.map(en => Object.assign({ projectiles: [] }, en, {
                x: en.spawnX !== undefined ? en.spawnX : en.x,
                y: en.spawnY !== undefined ? en.spawnY : en.y,
                hp: en.maxHp || en.hp || 3,
                dead: false,
                hitTimer: 0
            }));
        }
        if (data.config) {
            window._ORIGINAL_STORY_CONFIG = Object.assign({}, window._ORIGINAL_STORY_CONFIG || {}, data.config);
        }
    }

    function applyMapPayload(data, opts) {
        if (!data || !Array.isArray(data.platforms)) return false;
        let isFreshOfficial = !!(opts && opts.freshOfficial);

        let liveP = getLivePlatforms();
        liveP.length = 0;
        data.platforms.forEach(p => liveP.push(Object.assign({}, p)));
        syncDynamicStoryBarriers(liveP);

        let liveS = getLiveSpikes();
        if (liveS && Array.isArray(data.spikes)) {
            liveS.length = 0;
            data.spikes.forEach(s => liveS.push(Object.assign({}, s)));
        }

        if (Array.isArray(data.transitions)) {
            let liveT = getLiveTransitions();
            liveT.length = 0;
            data.transitions.forEach(t => liveT.push(Object.assign({}, t)));
        }

        if (Array.isArray(data.backgrounds)) {
            let liveB = getLiveBackgrounds();
            liveB.length = 0;
            data.backgrounds.forEach(b => liveB.push(Object.assign({}, b)));
        }

        if (Array.isArray(data.pickups)) {
            let livePk = getLivePickups();
            // Preserve already-collected status during live gameplay unless resetting fresh
            let collectedMap = {};
            if (!isFreshOfficial) {
                livePk.forEach(pk => { if (pk && pk.id && pk.collected) collectedMap[pk.id] = true; });
            }
            livePk.length = 0;
            data.pickups.forEach(pk => {
                let copy = Object.assign({}, pk);
                if (isFreshOfficial) copy.collected = false;
                else if (collectedMap[copy.id]) copy.collected = true;
                livePk.push(copy);
            });
        }

        if (Array.isArray(data.enemies)) {
            let liveEn = getLiveEnemies();
            liveEn.length = 0;
            data.enemies.forEach(en => {
                let copy = Object.assign({ projectiles: [] }, en);
                if (isFreshOfficial) {
                    copy.x = copy.spawnX !== undefined ? copy.spawnX : copy.x;
                    copy.y = copy.spawnY !== undefined ? copy.spawnY : copy.y;
                    copy.hp = copy.maxHp || copy.hp || 3;
                    copy.dead = false;
                    copy.hitTimer = 0;
                }
                liveEn.push(copy);
            });
        }

        if (Array.isArray(data.npcs)) {
            let liveN = getLiveNpcs();
            liveN.length = 0;
            data.npcs.forEach(n => {
                let copy = Object.assign({}, n);
                if (isFreshOfficial) copy.rewardGiven = false;
                liveN.push(copy);
            });
        }

        if (Array.isArray(data.zones)) {
            let liveZ = getLiveZones();
            liveZ.length = 0;
            data.zones.forEach(z => liveZ.push(Object.assign({}, z)));
        }

        if (data.config && window.STORY_CONFIG) {
            for (let k in data.config) {
                if (typeof data.config[k] === 'number' && !isNaN(data.config[k])) {
                    window.STORY_CONFIG[k] = data.config[k];
                }
            }
        }
        return true;
    }

    function getBestOfficialMap() {
        let best = null;
        if (window.OFFICIAL_BAKED_MAP && Array.isArray(window.OFFICIAL_BAKED_MAP.platforms)) {
            best = window.OFFICIAL_BAKED_MAP;
        }
        try {
            let cachedRaw = localStorage.getItem(OFFICIAL_CACHE_KEY);
            if (cachedRaw) {
                let cached = JSON.parse(cachedRaw);
                if (cached && Array.isArray(cached.platforms)) {
                    let bestTs = (best && Number(best.approvedAt)) || 0;
                    let cacheTs = Number(cached.approvedAt) || 0;
                    if (!best || cacheTs >= bestTs) best = cached;
                }
            }
        } catch (e) {}
        return best;
    }

    function applyEditorWorldOverrides() {
        try {
            let official = getBestOfficialMap();
            if (official) updateOriginalBaselinesFromMap(official);

            let draft = null;
            let raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                let parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.platforms)) draft = parsed;
            }

            let officialTs = (official && Number(official.approvedAt)) || 0;
            let draftTs = (draft && Number(draft.savedAt)) || 0;

            if (draft && draftTs >= officialTs) {
                return applyMapPayload(draft, { freshOfficial: false });
            }
            if (official) {
                return applyMapPayload(official, { freshOfficial: false });
            }
            return false;
        } catch (e) {
            console.warn('Error applying editor overrides:', e);
            return false;
        }
    }
    window.applyEditorWorldOverrides = applyEditorWorldOverrides;

    function buildOfficialMapPayload() {
        let cfg = {};
        if (window.STORY_CONFIG) {
            WORLD_MARKERS.forEach(m => {
                cfg[m.xKey] = window.STORY_CONFIG[m.xKey];
                cfg[m.yKey] = window.STORY_CONFIG[m.yKey];
            });
        }
        let author = (typeof currentUser !== 'undefined' && currentUser) ? String(currentUser) : 'РЫБа';
        return {
            version: '96.0',
            mode: 'story',
            approvedAt: Date.now(),
            approvedBy: author,
            platforms: getLivePlatforms().map(p => Object.assign({}, p)),
            spikes: getLiveSpikes().map(s => Object.assign({}, s)),
            transitions: getLiveTransitions().map(t => Object.assign({}, t)),
            backgrounds: getLiveBackgrounds().map(b => Object.assign({}, b)),
            pickups: getLivePickups().map(pk => Object.assign({}, pk, { collected: false })),
            enemies: getLiveEnemies().map(en => {
                let c = serializeEnemy(en);
                c.x = c.spawnX !== undefined ? c.spawnX : c.x;
                c.y = c.spawnY !== undefined ? c.spawnY : c.y;
                c.hp = c.maxHp || c.hp || 3;
                c.dead = false;
                c.hitTimer = 0;
                c.bossActive = false;
                c.bossPhase = 1;
                return c;
            }),
            npcs: getLiveNpcs().map(n => Object.assign({}, n, { rewardGiven: false })),
            zones: getLiveZones().map(z => Object.assign({}, z)),
            config: cfg
        };
    }

    async function approveCurrentMapToOfficial() {
        if (!isOfficialMapApprover()) {
            alert('⛔ Одобрять карту в оригинал могут только создатели игры (РЫБа / Ярослав).');
            return;
        }
        if (ed.mode !== 'story') {
            alert('ℹ️ Одобрение в оригинал работает для Сюжетного мира.');
            return;
        }
        let countP = getLivePlatforms().length;
        let countE = getLiveEnemies().length;
        let countB = getLiveBackgrounds().length;
        let countT = getLiveTransitions().length;
        if (!confirm(`👑 Сделать текущую карту ОФИЦИАЛЬНЫМ ОРИГИНАЛОМ игры?\n\n• Платформ: ${countP}\n• Переходов/порталов: ${countT}\n• Фонов: ${countB}\n• Кастомных врагов: ${countE}\n\nВсе игроки сразу получат эту карту (предметы и враги будут готовы для нового прохождения)!`)) {
            return;
        }

        let btn = document.getElementById('ed-btn-approve-official');
        let origLabel = btn ? btn.innerHTML : '';
        if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Одобряем...'; }
        setStatus('👑 Сохраняем карту в официальный оригинал...', '#facc15');

        let payload = buildOfficialMapPayload();
        let results = [];

        // 1. Instantly make this the new Official Baseline locally (in-memory + cache + clear draft)
        window.OFFICIAL_BAKED_MAP = payload;
        updateOriginalBaselinesFromMap(payload);
        try {
            localStorage.setItem(OFFICIAL_CACHE_KEY, JSON.stringify(payload));
            localStorage.removeItem(STORAGE_KEY);
            results.push('✅ Локальный оригинал обновлён');
        } catch (e) {
            results.push('⚠️ Кэш браузера переполнен (' + e.message + ')');
        }

        // 2. Publish LIVE to Firebase so ALL players on GitHub Pages receive it immediately!
        if (typeof FIREBASE_URL !== 'undefined' && FIREBASE_URL) {
            try {
                let fbRes = await fetch(`${FIREBASE_URL}/officialWorld/story.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (fbRes && fbRes.ok) {
                    results.push('🌐 Опубликовано LIVE в Firebase — все игроки уже видят новую карту!');
                } else {
                    results.push('⚠️ Firebase ответил кодом ' + (fbRes ? fbRes.status : '?'));
                }
            } catch (e) {
                results.push('⚠️ Нет связи с Firebase (оффлайн-режим)');
            }
        }

        // 3. If running via local_server.js (play_local.bat), also auto-bake official_map.js right to disk!
        let host = (location && location.hostname) || '';
        if (host === 'localhost' || host === '127.0.0.1') {
            try {
                let locRes = await fetch('/api/approve-map', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (locRes && locRes.ok) {
                    results.push('💾 Записано на диск в файл official_map.js (для GitHub)');
                }
            } catch (e) {}
        }

        if (btn) { btn.disabled = false; btn.innerHTML = origLabel || '👑 В оригинал'; }
        setStatus('👑 Карта ОДОБРЕНА в официальный оригинал!', '#fde047');
        renderEditor();
        alert('👑 ГОТОВО! Карта одобрена в оригинал!\n\n' + results.join('\n'));
    }
    window.approveCurrentMapToOfficial = approveCurrentMapToOfficial;

    // Background Live Sync: automatically pull latest approved Official Map from Firebase on startup!
    (function syncOfficialMapFromFirebase() {
        if (typeof FIREBASE_URL === 'undefined' || !FIREBASE_URL) return;
        fetch(`${FIREBASE_URL}/officialWorld/story.json`)
            .then(r => (r && r.ok) ? r.json() : null)
            .then(remote => {
                if (!remote || !Array.isArray(remote.platforms)) return;
                let current = getBestOfficialMap();
                let curTs = (current && Number(current.approvedAt)) || 0;
                let remTs = Number(remote.approvedAt) || 0;
                if (remTs <= curTs) return;

                try { localStorage.setItem(OFFICIAL_CACHE_KEY, JSON.stringify(remote)); } catch (e) {}
                updateOriginalBaselinesFromMap(remote);

                // Apply live unless the user has a newer unpublished local draft in editor
                let draftTs = 0;
                try {
                    let raw = localStorage.getItem(STORAGE_KEY);
                    if (raw) draftTs = Number(JSON.parse(raw).savedAt) || 0;
                } catch (e) {}
                if (draftTs < remTs) {
                    applyMapPayload(remote, { freshOfficial: false });
                    if (ed.active) renderEditor();
                }
            })
            .catch(() => {});
    })();

    function resetWorldToOriginal() {
        if (!confirm('Сбросить ВСЕ несохранённые правки и вернуться к последнему одобренному оригиналу карты?')) return;
        pushUndo();
        localStorage.removeItem(STORAGE_KEY);
        let official = getBestOfficialMap();
        if (official) {
            updateOriginalBaselinesFromMap(official);
            applyMapPayload(official, { freshOfficial: true });
        } else {
            if (window._ORIGINAL_STORY_CONFIG && window.STORY_CONFIG) {
                Object.assign(window.STORY_CONFIG, window._ORIGINAL_STORY_CONFIG);
            }
            if (window._ORIGINAL_STORY_SPIKES && window.STORY_SPIKES) {
                window.STORY_SPIKES.length = 0;
                window._ORIGINAL_STORY_SPIKES.forEach(s => window.STORY_SPIKES.push(Object.assign({}, s)));
            }
            if (window._ORIGINAL_STORY_TRANSITIONS) {
                window.STORY_TRANSITIONS.length = 0;
                window._ORIGINAL_STORY_TRANSITIONS.forEach(t => window.STORY_TRANSITIONS.push(Object.assign({}, t)));
            }
            let liveB = getLiveBackgrounds();
            liveB.length = 0;
            if (Array.isArray(window._ORIGINAL_STORY_BACKGROUNDS)) {
                window._ORIGINAL_STORY_BACKGROUNDS.forEach(b => liveB.push(Object.assign({}, b)));
            }
            let livePk = getLivePickups();
            livePk.length = 0;
            if (Array.isArray(window._ORIGINAL_STORY_PICKUPS)) {
                window._ORIGINAL_STORY_PICKUPS.forEach(pk => livePk.push(Object.assign({}, pk)));
            }
            let liveEn = getLiveEnemies();
            liveEn.length = 0;
            if (Array.isArray(window._ORIGINAL_STORY_ENEMIES)) {
                window._ORIGINAL_STORY_ENEMIES.forEach(en => liveEn.push(Object.assign({ projectiles: [] }, en)));
            }
            if (typeof window.setupStoryPlatforms === 'function') {
                window.setupStoryPlatforms();
            }
        }
        ed.selectedItems = [];
        updateInspectorUI();
        setStatus('🔄 Карта сброшена к последнему одобренному оригиналу', '#facc15');
        renderEditor();
    }

    // =========================================================================
    // 4. UNDO / REDO SNAPSHOTS
    // =========================================================================
    function createSnapshot() {
        let cfg = {};
        if (window.STORY_CONFIG) {
            WORLD_MARKERS.forEach(m => {
                cfg[m.xKey] = window.STORY_CONFIG[m.xKey];
                cfg[m.yKey] = window.STORY_CONFIG[m.yKey];
            });
        }
        return {
            platforms: getLivePlatforms().map(p => Object.assign({}, p)),
            spikes: getLiveSpikes().map(s => Object.assign({}, s)),
            transitions: getLiveTransitions().map(t => Object.assign({}, t)),
            backgrounds: getLiveBackgrounds().map(b => Object.assign({}, b)),
            pickups: getLivePickups().map(pk => Object.assign({}, pk)),
            enemies: getLiveEnemies().map(serializeEnemy),
            npcs: getLiveNpcs().map(n => Object.assign({}, n)),
            zones: getLiveZones().map(z => Object.assign({}, z)),
            config: cfg
        };
    }

    function restoreSnapshot(snap) {
        if (!snap) return;
        let liveP = getLivePlatforms(); liveP.length = 0;
        snap.platforms.forEach(p => liveP.push(Object.assign({}, p)));

        let liveS = getLiveSpikes(); liveS.length = 0;
        snap.spikes.forEach(s => liveS.push(Object.assign({}, s)));

        let liveT = getLiveTransitions(); liveT.length = 0;
        (snap.transitions || []).forEach(t => liveT.push(Object.assign({}, t)));

        let liveB = getLiveBackgrounds(); liveB.length = 0;
        (snap.backgrounds || []).forEach(b => liveB.push(Object.assign({}, b)));

        let livePk = getLivePickups(); livePk.length = 0;
        (snap.pickups || []).forEach(pk => livePk.push(Object.assign({}, pk)));

        let liveEn = getLiveEnemies(); liveEn.length = 0;
        (snap.enemies || []).forEach(en => liveEn.push(Object.assign({ projectiles: [] }, en)));

        let liveN = getLiveNpcs(); liveN.length = 0;
        (snap.npcs || []).forEach(n => liveN.push(Object.assign({}, n)));

        let liveZ = getLiveZones(); liveZ.length = 0;
        (snap.zones || []).forEach(z => liveZ.push(Object.assign({}, z)));

        if (snap.config && window.STORY_CONFIG) {
            for (let k in snap.config) window.STORY_CONFIG[k] = snap.config[k];
        }
        ed.selectedItems = [];
        saveWorldOverrides();
        updateInspectorUI();
        renderEditor();
    }

    function pushUndo() {
        ed.undoStack.push(createSnapshot());
        if (ed.undoStack.length > 40) ed.undoStack.shift();
        ed.redoStack = [];
    }

    function undo() {
        if (ed.undoStack.length === 0) return;
        ed.redoStack.push(createSnapshot());
        restoreSnapshot(ed.undoStack.pop());
        setStatus('↩️ Отменено', '#38bdf8');
    }

    function redo() {
        if (ed.redoStack.length === 0) return;
        ed.undoStack.push(createSnapshot());
        restoreSnapshot(ed.redoStack.pop());
        setStatus('↪️ Повторено', '#38bdf8');
    }

    // =========================================================================
    // 5. COORDINATE, SELECTION & RECT HELPERS
    // =========================================================================
    function snapVal(v) {
        if (ed.snap <= 1) return Math.round(v);
        return Math.round(v / ed.snap) * ed.snap;
    }

    function screenToWorld(sx, sy) {
        let cv = document.getElementById('editorCanvas');
        let rect = cv.getBoundingClientRect();
        let scaleX = rect.width > 0 ? (cv.width / rect.width) : 1;
        let scaleY = rect.height > 0 ? (cv.height / rect.height) : 1;
        let mx = (sx - rect.left) * scaleX;
        let my = (sy - rect.top) * scaleY;
        return {
            x: ed.camX + (mx - cv.width / 2) / ed.zoom,
            y: ed.camY + (my - cv.height / 2) / ed.zoom
        };
    }

    function detectRoomNumberAt(x, y) {
        if (y >= 4520 && x >= 1350 && x <= 2500) return 5;
        if (x >= 3360 && y >= 3200) return 4;
        if (y >= 3340 && y < 4520 && x < 3360) return 3;
        if (y >= 2000 && y < 3340 && x >= 1100 && x <= 2650) return 2;
        if (x >= 1000 && x <= 2550 && y >= 890 && y < 2000) return 1;
        return 0;
    }

    function applyRoomFlag(plat, roomNum) {
        delete plat.isRoom1; delete plat.isRoom2; delete plat.isRoom3; delete plat.isRoom4; delete plat.isRoom5;
        if (roomNum === 1) plat.isRoom1 = true;
        else if (roomNum === 2) plat.isRoom2 = true;
        else if (roomNum === 3) plat.isRoom3 = true;
        else if (roomNum === 4) plat.isRoom4 = true;
        else if (roomNum === 5) plat.isRoom5 = true;
    }

    function getPlatformRoomNum(plat) {
        if (plat.isRoom5) return 5;
        if (plat.isRoom4) return 4;
        if (plat.isRoom3) return 3;
        if (plat.isRoom2) return 2;
        if (plat.isRoom1) return 1;
        return 0;
    }

    function isSelected(kind, ref) {
        return ed.selectedItems.some(it => it.kind === kind && it.ref === ref);
    }

    function getPrimarySelected() {
        return ed.selectedItems.length === 1 ? ed.selectedItems[0] : null;
    }

    function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
        return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    function getItemRect(item) {
        if (!item || !item.ref) return null;
        if (item.kind === 'tr_a') return { x: item.ref.ax, y: item.ref.ay, w: item.ref.aw, h: item.ref.ah };
        if (item.kind === 'tr_b') return { x: item.ref.bx, y: item.ref.by, w: item.ref.bw, h: item.ref.bh };
        if (item.kind === 'platform' || item.kind === 'spike' || item.kind === 'portal' || item.kind === 'background' || item.kind === 'zone') {
            return { x: item.ref.x, y: item.ref.y, w: item.ref.w, h: item.ref.h || 24 };
        }
        return null;
    }

    function setItemRect(item, x, y, w, h) {
        if (!item || !item.ref) return;
        if (item.kind === 'tr_a') { item.ref.ax = x; item.ref.ay = y; item.ref.aw = w; item.ref.ah = h; }
        else if (item.kind === 'tr_b') { item.ref.bx = x; item.ref.by = y; item.ref.bw = w; item.ref.bh = h; }
        else { item.ref.x = x; item.ref.y = y; item.ref.w = w; item.ref.h = h; }
    }

    // =========================================================================
    // 6. HIT-TESTING & RESIZE HANDLES
    // =========================================================================
    function getHandlesForRect(r) {
        let x = r.x, y = r.y, w = r.w, h = r.h || 24;
        return [
            { id: 'nw', x: x,         y: y },
            { id: 'n',  x: x + w / 2, y: y },
            { id: 'ne', x: x + w,     y: y },
            { id: 'e',  x: x + w,     y: y + h / 2 },
            { id: 'se', x: x + w,     y: y + h },
            { id: 's',  x: x + w / 2, y: y + h },
            { id: 'sw', x: x,         y: y + h },
            { id: 'w',  x: x,         y: y + h / 2 }
        ];
    }

    function hitTestResizeHandle(wx, wy) {
        let primary = getPrimarySelected();
        let r = getItemRect(primary);
        if (!r) return null;
        let hitRadius = Math.max(8, 11 / ed.zoom);
        for (let h of getHandlesForRect(r)) {
            if (Math.abs(wx - h.x) <= hitRadius && Math.abs(wy - h.y) <= hitRadius) return h.id;
        }
        return null;
    }

    function hitTestObject(wx, wy) {
        // 1. Portal Target Bullseye (🎯 ВЫХОД)
        if (ed.mode === 'story') {
            let list = getLiveTransitions();
            let hitR = Math.max(18, 18 / ed.zoom);
            for (let i = list.length - 1; i >= 0; i--) {
                let it = list[i];
                if (it.kindType !== 'transition' && Math.hypot(wx - it.targetX, wy - it.targetY) <= hitR) {
                    return { kind: 'portal_target', ref: it };
                }
            }
        }

        // 2. Hero marker
        if (typeof players !== 'undefined' && players[0]) {
            let p = players[0];
            if (wx >= p.x - 10 && wx <= p.x + (p.width || 30) + 10 && wy >= p.y - 10 && wy <= p.y + (p.height || 45) + 10) {
                return { kind: 'hero', ref: p };
            }
        }

        // 2B. Custom Pickups (Keys, HP, Masks), Custom NPCs/Tablets & Custom Enemies (top priority)
        if (ed.mode === 'story') {
            let pkR = Math.max(20, 18 / ed.zoom);
            let pks = getLivePickups();
            for (let i = pks.length - 1; i >= 0; i--) {
                let pk = pks[i];
                if (Math.hypot(wx - pk.x, wy - pk.y) <= pkR) return { kind: 'pickup', ref: pk };
            }
            let npcs = getLiveNpcs();
            for (let i = npcs.length - 1; i >= 0; i--) {
                let n = npcs[i];
                if (wx >= n.x - 8 && wx <= n.x + (n.w || 34) + 8 && wy >= n.y - 8 && wy <= n.y + (n.h || 48) + 8) {
                    return { kind: 'npc', ref: n };
                }
            }
            let ens = getLiveEnemies();
            for (let i = ens.length - 1; i >= 0; i--) {
                let en = ens[i];
                if (wx >= en.x - 6 && wx <= en.x + (en.w || 36) + 6 && wy >= en.y - 6 && wy <= en.y + (en.h || 28) + 6) {
                    return { kind: 'enemy', ref: en };
                }
            }
        }

        // 3. Transitions (Side A & Side B) and Portals
        if (ed.mode === 'story') {
            let list = getLiveTransitions();
            for (let i = list.length - 1; i >= 0; i--) {
                let it = list[i];
                if (it.kindType === 'transition') {
                    if (wx >= it.ax && wx <= it.ax + it.aw && wy >= it.ay && wy <= it.ay + it.ah) {
                        return { kind: 'tr_a', ref: it };
                    }
                    if (wx >= it.bx && wx <= it.bx + it.bw && wy >= it.by && wy <= it.by + it.bh) {
                        return { kind: 'tr_b', ref: it };
                    }
                } else {
                    if (wx >= it.x && wx <= it.x + it.w && wy >= it.y && wy <= it.y + it.h) {
                        return { kind: 'portal', ref: it };
                    }
                }
            }
        }

        // 4. Story World Markers (Benches, Altar, NPCs, Gates)
        if (ed.mode === 'story' && window.STORY_CONFIG) {
            let r = Math.max(22, 20 / ed.zoom);
            for (let m of WORLD_MARKERS) {
                let mx = window.STORY_CONFIG[m.xKey];
                let my = window.STORY_CONFIG[m.yKey] - 22;
                if (Math.hypot(wx - mx, wy - my) <= r) return { kind: 'marker', ref: m };
            }
        }

        // 5. Spikes
        if (ed.mode === 'story') {
            let spikes = getLiveSpikes();
            for (let i = spikes.length - 1; i >= 0; i--) {
                let sp = spikes[i];
                if (wx >= sp.x && wx <= sp.x + sp.w && wy >= sp.y - 14 && wy <= sp.y + (sp.h || 26)) {
                    return { kind: 'spike', ref: sp };
                }
            }
        }

        // 6. Platforms
        let plats = getLivePlatforms();
        for (let i = plats.length - 1; i >= 0; i--) {
            let p = plats[i];
            if (wx >= p.x && wx <= p.x + p.w && wy >= p.y && wy <= p.y + (p.h || 24)) {
                return { kind: 'platform', ref: p };
            }
        }

        // 6B. Weather & Music Zones
        if (ed.mode === 'story') {
            let zones = getLiveZones();
            for (let i = zones.length - 1; i >= 0; i--) {
                let z = zones[i];
                if (wx >= z.x && wx <= z.x + z.w && wy >= z.y && wy <= z.y + z.h) {
                    return { kind: 'zone', ref: z };
                }
            }
        }

        // 7. Custom Background Zones (lowest priority so objects on top are always clickable first!)
        if (ed.mode === 'story') {
            let bgs = getLiveBackgrounds();
            for (let i = bgs.length - 1; i >= 0; i--) {
                let bg = bgs[i];
                if (wx >= bg.x && wx <= bg.x + bg.w && wy >= bg.y && wy <= bg.y + bg.h) {
                    return { kind: 'background', ref: bg };
                }
            }
        }
        return null;
    }

    // =========================================================================
    // 7. UI CONSTRUCTION
    // =========================================================================
    function initEditorUI() {
        if (document.getElementById('map-editor-overlay')) return;

        let el = document.createElement('div');
        el.id = 'map-editor-overlay';
        el.style.cssText = `
            display: none;
            position: fixed;
            inset: 0;
            background: #060a14;
            z-index: 99999;
            flex-direction: column;
            user-select: none;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #e2e8f0;
        `;

        el.innerHTML = `
            <!-- TOP TOOLBAR -->
            <div style="background: #0f172a; border-bottom: 2px solid #38bdf8; padding: 7px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 15px; font-weight: 900; color: #38bdf8; letter-spacing: 0.5px;">🛠 РЕДАКТОР КАРТЫ [v96.1]</span>
                    <span id="ed-mode-badge" style="font-size: 11px; font-weight: 800; background: #1e3a8a; color: #bae6fd; padding: 3px 8px; border-radius: 5px;">СЮЖЕТНЫЙ МИР</span>
                    <span id="ed-status" style="font-size: 11.5px; color: #94a3b8;">Готов</span>
                </div>

                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <button id="ed-btn-undo" class="ed-ctrl-btn" title="Отменить (Ctrl+Z)">↩️</button>
                    <button id="ed-btn-redo" class="ed-ctrl-btn" title="Повторить (Ctrl+Y)">↪️</button>

                    <span style="font-size: 11px; color: #94a3b8; margin-left: 4px;">Сетка:</span>
                    <select id="ed-snap-select" style="background: #1e293b; color: #e2e8f0; border: 1px solid #475569; border-radius: 5px; padding: 4px 6px; font-size: 11px; cursor: pointer;">
                        <option value="1">1px (Свободно)</option>
                        <option value="10" selected>10px</option>
                        <option value="20">20px</option>
                        <option value="32">32px</option>
                    </select>

                    <button id="ed-btn-zoom-out" class="ed-ctrl-btn" title="Отдалить">−</button>
                    <span id="ed-zoom-val" style="font-size: 11px; font-weight: bold; width: 42px; text-align: center;">65%</span>
                    <button id="ed-btn-zoom-in" class="ed-ctrl-btn" title="Приблизить">+</button>

                    <button id="ed-btn-reset" class="ed-ctrl-btn" style="border-color: #ef4444; color: #fca5a5;" title="Сбросить все правки к оригиналу">🔄 Сброс</button>
                    <button id="ed-btn-export" class="ed-ctrl-btn" style="border-color: #a855f7; color: #d8b4fe;" title="Экспорт изменений и заметка для ИИ">📋 Экспорт</button>
                    <button id="ed-btn-approve-official" class="ed-ctrl-btn" style="background: linear-gradient(135deg, #ca8a04, #eab308); border-color: #fde047; color: #0f172a; font-weight: 900; padding: 6px 12px; box-shadow: 0 0 12px rgba(250,204,21,0.35);" title="Моментально сделать текущую карту ОФИЦИАЛЬНЫМ ОРИГИНАЛОМ для всех игроков!">👑 В оригинал</button>
                    <button id="ed-btn-test" class="ed-ctrl-btn" style="background: #0284c7; border-color: #38bdf8; color: #fff; font-weight: 800; padding: 6px 14px;" title="Закрыть редактор и сразу играть! (F5)">▶ ИГРАТЬ [F5]</button>
                    <button id="ed-btn-close" class="ed-ctrl-btn" style="border-color: #64748b; color: #cbd5e1;" title="Закрыть редактор (Esc)">✕</button>
                </div>
            </div>

            <!-- ZONE TELEPORT BAR -->
            <div id="ed-zone-bar" style="background: #0b1120; border-bottom: 1px solid #1e293b; padding: 5px 12px; display: flex; align-items: center; gap: 6px; overflow-x: auto;">
                <button id="ed-btn-focus-hero" class="ed-ctrl-btn" style="border-color: #22d3ee; color: #67e8f9; font-weight: 700; white-space: nowrap;">🎯 К герою</button>
                <button id="ed-btn-reset-mire-boss" class="ed-ctrl-btn" style="border-color: #f43f5e; color: #fda4af; font-weight: 700; white-space: nowrap;" title="Вернуть Теневого Ловчего, Свиток Хила и Незнакомца для повторного прохождения">🔁 Сбросить Босса Топи</button>
                <div style="width: 1px; height: 18px; background: #334155; margin: 0 2px;"></div>
                <div id="ed-zone-buttons" style="display: flex; gap: 5px;"></div>
            </div>

            <!-- MAIN BODY -->
            <div style="flex: 1; display: flex; position: relative; overflow: hidden;">

                <!-- LEFT SIDEBAR: TOOLS & CREATE PALETTE -->
                <div style="width: 254px; background: #0f172a; border-right: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex-shrink: 0;">
                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Инструменты</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                            <button id="tool-select" class="ed-tool-btn active" title="Выбирать, выделять рамкой, двигать и растягивать (1 / V)">👆 Выбор / Двиг</button>
                            <button id="tool-marquee" class="ed-tool-btn" title="Выделить прямоугольником целую часть карты и перетащить её (M)">⬚ Выделить часть</button>
                            <button id="tool-draw" class="ed-tool-btn" title="Рисовать блоки, шипы, переходы, фоны, врагов и предметы (2 / B)">➕ Добавить</button>
                            <button id="tool-teleport" class="ed-tool-btn" title="Кликни на карту — герой переместится туда (3 / T)">👤 Герой сюда</button>
                            <button id="tool-erase" class="ed-tool-btn" style="grid-column: span 2;" title="Кликни по объекту, чтобы удалить (4 / E)">🧹 Ластик (Удалить кликом)</button>
                        </div>
                    </div>

                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 5px;">🧱 Блоки и опасности</div>
                        <div id="ed-draw-palette-blocks" style="display: flex; flex-direction: column; gap: 4px;"></div>
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 5px; background: #1e293b; padding: 4px 8px; border-radius: 6px; font-size: 11px;">
                            <span>Цвет блока:</span>
                            <input type="color" id="ed-draw-color-picker" value="#3b82f6" style="width: 34px; height: 20px; border: none; background: transparent; cursor: pointer;">
                        </div>
                    </div>

                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #c084fc; text-transform: uppercase; margin-bottom: 5px;">↔️ Переходы и 🌀 Порталы</div>
                        <div id="ed-draw-palette-transitions" style="display: flex; flex-direction: column; gap: 4px;"></div>
                    </div>

                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #4ade80; text-transform: uppercase; margin-bottom: 5px;">✨ Ключи, ХП, Маски, Враги и Фоны</div>
                        <div id="ed-draw-palette-objects" style="display: flex; flex-direction: column; gap: 4px;"></div>
                        <div style="margin-top: 6px; background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 6px; display: flex; flex-direction: column; gap: 5px;">
                            <label style="font-size: 10.5px; color: #94a3b8;">Шаблон врага для постановки:</label>
                            <select id="ed-enemy-tpl-select" style="width: 100%; background: #0f172a; color: #e2e8f0; border: 1px solid #475569; border-radius: 4px; padding: 4px; font-size: 11px;"></select>
                            <button id="ed-btn-enemy-creator" class="ed-ctrl-btn" style="background: linear-gradient(135deg, #14532d, #166534); border-color: #4ade80; color: #bbf7d0; font-weight: 800; font-size: 11px; padding: 7px;">🎨 Нарисовать / Создать врага</button>
                        </div>
                    </div>

                    <div style="margin-top: auto; background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 7px; font-size: 10.5px; color: #cbd5e1; line-height: 1.45;">
                        <b>Подсказки:</b><br>
                        • <b>🎨 Враги</b> — рисуй кистью, заливкой и симметрией прямо в студии!<br>
                        • <b>👑 В оригинал</b> — мгновенно публикует карту для всех игроков.<br>
                        • <b>🖼️ Фон</b> — растяни прямоугольник, настрой узор и атмосферу справа.
                    </div>
                </div>

                <!-- CENTER CANVAS -->
                <div id="ed-canvas-container" style="flex: 1; position: relative; overflow: hidden; background: #040711;">
                    <canvas id="editorCanvas" style="display: block; width: 100%; height: 100%; aspect-ratio: auto !important; object-fit: fill !important; background: #040711; cursor: default;"></canvas>
                    <div id="ed-pick-banner" style="display: none; position: absolute; top: 12px; left: 50%; transform: translateX(-50%); background: rgba(126, 34, 206, 0.95); border: 2px solid #e879f9; color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: 800; font-size: 12.5px; box-shadow: 0 0 20px rgba(192,132,252,0.5); z-index: 10;">
                        🎯 КЛИКНИ ПО КАРТЕ (можно переключить комнату сверху!) — Esc отмена
                    </div>
                    <div id="ed-coords-hud" style="position: absolute; bottom: 8px; left: 10px; background: rgba(15, 23, 42, 0.88); border: 1px solid #334155; padding: 4px 10px; border-radius: 5px; font-family: monospace; font-size: 11px; color: #94a3b8; pointer-events: none;">
                        X: 0 | Y: 0
                    </div>
                </div>

                <!-- RIGHT SIDEBAR: LIVE OBJECT / GROUP / TRANSITION INSPECTOR -->
                <div style="width: 278px; background: #0f172a; border-left: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex-shrink: 0;">
                    <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; border-bottom: 1px solid #1e293b; padding-bottom: 6px;">📐 Настройка объекта</div>
                    <div id="ed-inspector-body" style="font-size: 12px; color: #94a3b8;"></div>
                </div>
            </div>

            <!-- ENEMY CREATOR & SPRITE PAINTER STUDIO MODAL -->
            <div id="ed-modal-enemy-creator" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.88); z-index: 100001; align-items: center; justify-content: center; padding: 10px;">
                <div style="background: #0f172a; border: 2px solid #4ade80; border-radius: 14px; max-width: 780px; width: 100%; padding: 14px; box-shadow: 0 0 40px rgba(74,222,128,0.32); display: flex; flex-direction: column; gap: 8px; max-height: 94vh; overflow-y: auto; overflow-x: hidden; box-sizing: border-box;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span id="ec-modal-title" style="font-size: 14.5px; font-weight: 900; color: #4ade80;">🎨 СТУДИЯ РИСОВАНИЯ И СОЗДАНИЯ ВРАГОВ</span>
                        <button class="ed-ctrl-btn" onclick="document.getElementById('ed-modal-enemy-creator').style.display='none'">✕</button>
                    </div>

                    <div style="display: grid; grid-template-columns: 268px minmax(0, 1fr); gap: 12px; align-items: start;">
                        <!-- LEFT: INTERACTIVE 64x64 SPRITE PAINTER -->
                        <div style="background: #070c17; border: 1px solid #1e293b; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; gap: 6px; min-width: 0;">
                            <div style="display: flex; justify-content: space-between; align-items: center; gap: 4px;">
                                <div style="display: flex; gap: 4px;">
                                    <button id="ec-frame-1" class="ed-ctrl-btn" style="padding: 3px 7px; font-size: 10.5px; background: #14532d; border-color: #4ade80; color: #fff; font-weight: 800;">Кадр 1</button>
                                    <button id="ec-frame-2" class="ed-ctrl-btn" style="padding: 3px 7px; font-size: 10.5px;">Кадр 2</button>
                                </div>
                                <button id="ec-copy-f1-f2" class="ed-ctrl-btn" style="padding: 3px 6px; font-size: 10.5px;" title="Скопировать Кадр 1 в Кадр 2 для лёгкой анимации">📋 1→2</button>
                            </div>

                            <div style="position: relative; width: 224px; height: 224px; margin: 0 auto; border-radius: 8px; overflow: hidden; border: 2px solid #334155; background-image: linear-gradient(45deg, #111827 25%, transparent 25%), linear-gradient(-45deg, #111827 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #111827 75%), linear-gradient(-45deg, transparent 75%, #111827 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0; background-color: #0b1120;">
                                <canvas id="ec-paint-canvas" width="64" height="64" style="width: 224px; height: 224px; display: block; image-rendering: pixelated; cursor: crosshair; touch-action: none; aspect-ratio: auto !important;"></canvas>
                                <div id="ec-sym-guide" style="display: none; position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: rgba(56, 189, 248, 0.65); pointer-events: none;"></div>
                            </div>

                            <!-- Painter Tools -->
                            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;">
                                <button id="ec-tool-brush" class="ed-ctrl-btn" style="padding: 5px 4px; font-size: 11px; background: #0284c7; border-color: #38bdf8; color: #fff; font-weight: 700;">🖌️ Кисть</button>
                                <button id="ec-tool-eraser" class="ed-ctrl-btn" style="padding: 5px 4px; font-size: 11px;">🧽 Ластик</button>
                                <button id="ec-tool-fill" class="ed-ctrl-btn" style="padding: 5px 4px; font-size: 11px;">🪣 Залив</button>
                                <button id="ec-tool-pick" class="ed-ctrl-btn" style="padding: 5px 4px; font-size: 11px;">💉 Цвет</button>
                            </div>

                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: #cbd5e1;">
                                <label style="display: flex; align-items: center; gap: 5px; flex: 1;">
                                    Размер: <input id="ec-brush-size" type="range" min="1" max="10" value="3" style="width: 78px;">
                                    <span id="ec-brush-size-val" style="font-weight: 800; color: #38bdf8; width: 16px;">3</span>
                                </label>
                                <label style="display: flex; align-items: center; gap: 4px; cursor: pointer; background: #1e293b; padding: 3px 7px; border-radius: 5px; border: 1px solid #334155;">
                                    <input id="ec-sym-x" type="checkbox"> 🪞 Симметрия
                                </label>
                            </div>

                            <!-- Quick Silksong Color Palette + Picker -->
                            <div style="display: flex; align-items: center; gap: 6px;">
                                <input id="ec-paint-color" type="color" value="#f8fafc" style="width: 34px; height: 28px; border: 1px solid #475569; border-radius: 5px; background: transparent; cursor: pointer; flex-shrink: 0;" title="Выбрать любой цвет">
                                <div id="ec-swatches" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 3px; flex: 1;"></div>
                            </div>

                            <!-- Painter Actions -->
                            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;">
                                <button id="ec-paint-undo" class="ed-ctrl-btn" style="padding: 4px; font-size: 10.5px;" title="Отменить штрих">↩️ Отмена</button>
                                <button id="ec-paint-flip" class="ed-ctrl-btn" style="padding: 4px; font-size: 10.5px;" title="Отразить по горизонтали">↔️ Отраз.</button>
                                <button id="ec-paint-clear" class="ed-ctrl-btn" style="padding: 4px; font-size: 10.5px; border-color: #ef4444; color: #fca5a5;" title="Очистить текущий кадр">🗑️ Очист.</button>
                                <label class="ed-ctrl-btn" style="padding: 4px; font-size: 10.5px; text-align: center; cursor: pointer; display: block;" title="Загрузить PNG картинку в холст">
                                    📁 PNG<input id="ec-paint-upload" type="file" accept="image/*" style="display: none;">
                                </label>
                            </div>
                        </div>

                        <!-- RIGHT: LIVE PREVIEW & ENEMY STATS -->
                        <div style="display: flex; flex-direction: column; gap: 9px;">
                            <div style="display: flex; gap: 10px; align-items: center; background: #070c17; border: 1px solid #1e293b; border-radius: 8px; padding: 10px;">
                                <canvas id="ed-enemy-preview-canvas" width="110" height="86" style="background: #040711; border: 1px solid #334155; border-radius: 6px; aspect-ratio: auto !important; flex-shrink: 0;"></canvas>
                                <div style="flex: 1; display: flex; flex-direction: column; gap: 6px;">
                                    <label style="font-size: 11px; color: #94a3b8;">Название врага:
                                        <input id="ec-name" type="text" value="Новый Монстр" style="width: 100%; background: #1e293b; border: 1px solid #475569; color: #fff; padding: 5px 8px; border-radius: 5px; box-sizing: border-box; margin-top: 2px;">
                                    </label>
                                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                                        <label style="font-size: 11px; color: #94a3b8;">Форма / Вид:
                                            <select id="ec-shape" style="width: 100%; background: #1e293b; color: #fff; border: 1px solid #475569; border-radius: 4px; padding: 4px; margin-top: 2px;">
                                                <option value="custom">🎨 Свой рисунок!</option>
                                                <option value="crawler">🐛 Ползун</option>
                                                <option value="fly">🦋 Летающая мошка</option>
                                                <option value="slime">🟣 Слизень / Плевун</option>
                                                <option value="demon">🦇 Крылатый демон</option>
                                                <option value="knight">⚔️ Рогатый рыцарь</option>
                                                <option value="orb">🔮 Сфера Бездны</option>
                                            </select>
                                        </label>
                                        <label style="font-size: 11px; color: #94a3b8;">Поведение (ИИ):
                                            <select id="ec-ai" style="width: 100%; background: #1e293b; color: #fff; border: 1px solid #475569; border-radius: 4px; padding: 4px; margin-top: 2px;">
                                                <option value="patrol">🚶 Патруль по земле</option>
                                                <option value="flyer">🕊️ Летает (для пого)</option>
                                                <option value="shooter">🧪 Стреляет в героя</option>
                                                <option value="chaser">🔥 Преследует героя</option>
                                                <option value="jumper">🦘 Прыгает на героя</option>
                                            </select>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 11px;">
                                <label>❤️ ХП <input id="ec-hp" type="number" value="4" min="1" max="200" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                                <label>⚔️ Урон <input id="ec-dmg" type="number" value="1" min="0.5" max="10" step="0.5" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                                <label>⚡ Скорость <input id="ec-spd" type="number" value="1.8" min="0.2" max="8" step="0.2" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                                <label>↔️ Ширина <input id="ec-w" type="number" value="44" min="18" max="180" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                                <label>↕️ Высота <input id="ec-h" type="number" value="44" min="18" max="180" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                                <label>📏 Радиус <input id="ec-range" type="number" value="180" min="40" max="900" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                            </div>

                            <div style="display: flex; align-items: center; justify-content: space-between; background: #1e293b; padding: 8px 10px; border-radius: 6px; font-size: 11.5px; gap: 8px; flex-wrap: wrap;">
                                <label style="display:flex; align-items:center; gap:5px;">Цвет тела: <input id="ec-color" type="color" value="#1e1b4b" style="width:30px; height:22px; border:none; background:transparent;"></label>
                                <label style="display:flex; align-items:center; gap:5px;">Аура/Свет: <input id="ec-glow" type="color" value="#4ade80" style="width:30px; height:22px; border:none; background:transparent;"></label>
                                <label style="display:flex; align-items:center; gap:5px; cursor:pointer;"><input id="ec-pogo" type="checkbox" checked> Можно пого</label>
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11.5px;">
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer; background:#2e1065; border:1px solid #a855f7; color:#e9d5ff; padding:6px 8px; border-radius:6px; font-weight:700;">
                                    <input id="ec-demon" type="checkbox"> 😈 Это Демон
                                </label>
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer; background:#450a0a; border:1px solid #f43f5e; color:#fecdd3; padding:6px 8px; border-radius:6px; font-weight:700;">
                                    <input id="ec-boss" type="checkbox"> 👑 Босс (2 фазы)
                                </label>
                            </div>

                            <div style="font-size: 11px; color: #94a3b8; background: #070c17; border: 1px solid #1e293b; border-radius: 6px; padding: 8px; line-height: 1.45;">
                                💡 <b>Совет:</b> Рисуй врага смотрящим <b>вправо</b> — в игре он сам будет разворачиваться влево/вправо, вспыхивать белым при ударе мечом и анимироваться, если нарисуешь <b>Кадр 2</b>!
                            </div>

                            <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: auto;">
                                <button id="ec-btn-save-place" class="ed-ctrl-btn" style="background: #15803d; border-color: #4ade80; color: #fff; font-weight: 800; padding: 9px 16px;">✅ Сохранить и поставить на карту</button>
                                <button class="ed-ctrl-btn" onclick="document.getElementById('ed-modal-enemy-creator').style.display='none'">Отмена</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- EXPORT / AI NOTE MODAL -->
            <div id="ed-modal-export" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 100000; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: #0f172a; border: 2px solid #a855f7; border-radius: 12px; max-width: 680px; width: 100%; padding: 20px; box-shadow: 0 0 35px rgba(168,85,247,0.4); display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 15px; font-weight: 900; color: #d8b4fe;">💬 ЭКСПОРТ ТЕКУЩЕЙ КАРТЫ И ОБЪЕКТОВ ДЛЯ ИИ</span>
                        <button class="ed-ctrl-btn" onclick="document.getElementById('ed-modal-export').style.display='none'">✕</button>
                    </div>
                    <div>
                        <label style="font-size: 11px; color: #a5f3fc; font-weight: bold;">ТВОЯ ЗАМЕТКА / ПОЖЕЛАНИЕ:</label>
                        <textarea id="ed-note-input" rows="3" style="width: 100%; background: #1e293b; border: 1px solid #475569; color: #fff; padding: 8px; border-radius: 6px; box-sizing: border-box; resize: vertical;" placeholder="Напиши, что вшить в игру навсегда или что добавить в редактор..."></textarea>
                    </div>
                    <div>
                        <label style="font-size: 11px; color: #94a3b8; font-weight: bold;">КОД КАРТЫ (JSON):</label>
                        <textarea id="ed-json-output" rows="6" readonly style="width: 100%; background: #090d16; border: 1px solid #334155; color: #38bdf8; padding: 8px; font-family: monospace; font-size: 10px; border-radius: 6px; box-sizing: border-box;"></textarea>
                    </div>
                    <div style="display: flex; gap: 10px; justify-content: flex-end;">
                        <button id="ed-btn-copy-all" class="ed-ctrl-btn" style="background: #7e22ce; color: #fff; border-color: #a855f7; font-weight: bold; padding: 8px 16px;">📋 Скопировать сообщение для ИИ</button>
                        <button class="ed-ctrl-btn" onclick="document.getElementById('ed-modal-export').style.display='none'">Закрыть</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(el);

        // Populate Zone Buttons
        let zoneBox = document.getElementById('ed-zone-buttons');
        ZONES.forEach(z => {
            let b = document.createElement('button');
            b.className = 'ed-ctrl-btn';
            b.style.cssText = 'white-space: nowrap; font-size: 11px; padding: 4px 9px;';
            b.textContent = z.label;
            b.onclick = () => jumpToZone(z.id);
            zoneBox.appendChild(b);
        });

        // Populate Palettes
        let blockBox = document.getElementById('ed-draw-palette-blocks');
        let trBox = document.getElementById('ed-draw-palette-transitions');
        let objBox = document.getElementById('ed-draw-palette-objects');
        DRAW_PRESETS.forEach(pr => {
            let b = document.createElement('button');
            b.className = `ed-pal-btn ${pr.id === ed.drawPreset ? 'active' : ''}`;
            b.dataset.presetId = pr.id;
            b.innerHTML = `<span style="font-size: 14px;">${pr.icon}</span><span style="font-size: 11px;">${pr.name}</span>`;
            b.onclick = () => {
                ed.drawPreset = pr.id;
                document.querySelectorAll('.ed-pal-btn').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                setTool('draw');
            };
            if (pr.group === 'links') trBox.appendChild(b);
            else if (pr.group === 'objects') objBox.appendChild(b);
            else blockBox.appendChild(b);
        });

        refreshEnemyTemplateSelect();
        setupEventListeners();
    }

    function refreshEnemyTemplateSelect() {
        let sel = document.getElementById('ed-enemy-tpl-select');
        if (!sel) return;
        let tpls = window.CUSTOM_ENEMY_TEMPLATES || [];
        sel.innerHTML = tpls.map(t => `<option value="${t.tplId}" ${t.tplId === ed.selectedEnemyTplId ? 'selected' : ''}>${t.isCustomTemplate ? '⭐ ' : ''}${t.name} (${t.hp} HP)</option>`).join('');
    }

    function setStatus(msg, color = '#94a3b8') {
        let s = document.getElementById('ed-status');
        if (s) { s.textContent = msg; s.style.color = color; }
    }

    function setTool(t) {
        ed.tool = t;
        if (t !== 'pick_point') {
            ed.pickContext = null;
            let banner = document.getElementById('ed-pick-banner');
            if (banner) banner.style.display = 'none';
        }
        document.querySelectorAll('.ed-tool-btn').forEach(b => b.classList.remove('active'));
        let btn = document.getElementById(`tool-${t}`);
        if (btn) btn.classList.add('active');
        let cv = document.getElementById('editorCanvas');
        if (cv) {
            cv.style.cursor = (t === 'draw' || t === 'teleport' || t === 'marquee' || t === 'pick_point') ? 'crosshair' : (t === 'erase' ? 'not-allowed' : 'default');
        }
        renderEditor();
    }

    function startPickPoint(mode, ref, bannerText) {
        ed.pickContext = { mode, ref };
        ed.tool = 'pick_point';
        let banner = document.getElementById('ed-pick-banner');
        if (banner) {
            banner.textContent = bannerText;
            banner.style.display = 'block';
        }
        let cv = document.getElementById('editorCanvas');
        if (cv) cv.style.cursor = 'crosshair';
    }

    function jumpToZone(zoneId) {
        let z = ZONES.find(item => item.id === zoneId);
        if (!z) return;
        ed.activeZoneId = z.id;
        ed.camX = z.x; ed.camY = z.y; ed.zoom = z.zoom;
        updateZoomUI();
        setStatus(`📍 Локация: ${z.label}`, '#38bdf8');
        renderEditor();
    }

    function focusOnHero() {
        if (typeof players !== 'undefined' && players[0]) {
            ed.camX = players[0].x + (players[0].width || 30) / 2;
            ed.camY = players[0].y + (players[0].height || 45) / 2;
            ed.zoom = 0.75;
            updateZoomUI();
            setStatus('🎯 Камера на герое', '#67e8f9');
            renderEditor();
        } else {
            jumpToZone('forest');
        }
    }

    function updateZoomUI() {
        let el = document.getElementById('ed-zoom-val');
        if (el) el.textContent = `${Math.round(ed.zoom * 100)}%`;
    }

    // =========================================================================
    // 8. RIGHT-SIDE LIVE INSPECTOR
    // =========================================================================
    function roomOptionsHtml(selectedRoom, allowAuto) {
        return `
            <option value="0" ${!selectedRoom ? 'selected' : ''}>${allowAuto ? 'Авто по координатам' : 'Везде (любая комната)'}</option>
            <option value="1" ${selectedRoom === 1 ? 'selected' : ''}>Комната 1 / Лес</option>
            <option value="2" ${selectedRoom === 2 ? 'selected' : ''}>Комната 2 (Свиток)</option>
            <option value="3" ${selectedRoom === 3 ? 'selected' : ''}>Комната 3 (Топь)</option>
            <option value="4" ${selectedRoom === 4 ? 'selected' : ''}>Комната 4 (Рельсы)</option>
            <option value="5" ${selectedRoom === 5 ? 'selected' : ''}>Комната 5 (Босс)</option>
        `;
    }

    function dirOptionsHtml(selectedDir) {
        return `
            <option value="right" ${selectedDir === 'right' ? 'selected' : ''}>→ Вправо</option>
            <option value="left"  ${selectedDir === 'left'  ? 'selected' : ''}>← Влево</option>
            <option value="down"  ${selectedDir === 'down'  ? 'selected' : ''}>↓ Вниз</option>
            <option value="up"    ${selectedDir === 'up'    ? 'selected' : ''}>↑ Вверх</option>
        `;
    }

    function requireFlagOptionsHtml(selectedFlag) {
        let cur = selectedFlag || 'none';
        let html = `
            <option value="none"             ${cur === 'none' ? 'selected' : ''}>✅ Всегда работает</option>
            <option value="mireLockUnlocked" ${cur === 'mireLockUnlocked' ? 'selected' : ''}>🔓 После открытия замка Топи</option>
            <option value="mireBossDefeated" ${cur === 'mireBossDefeated' ? 'selected' : ''}>😈 После победы над Боссом</option>
        `;
        let seen = new Set();
        getLivePickups().forEach(pk => {
            if (pk && pk.kind === 'key') {
                let kid = pk.keyId || pk.id;
                if (!kid || seen.has(kid)) return;
                seen.add(kid);
                let val = 'key:' + kid;
                html += `<option value="${val}" ${cur === val ? 'selected' : ''}>🔑 Нужен ключ: ${pk.name || kid}</option>`;
            }
        });
        getLiveNpcs().forEach(n => {
            if (n && n.rewardType === 'key' && n.rewardKeyId) {
                let kid = n.rewardKeyId.trim();
                if (!kid || seen.has(kid)) return;
                seen.add(kid);
                let val = 'key:' + kid;
                html += `<option value="${val}" ${cur === val ? 'selected' : ''}>🔑 Ключ от NPC: ${n.rewardKeyName || kid}</option>`;
            }
        });
        getLiveEnemies().forEach(en => {
            if (en && en.isBoss && en.id) {
                let val = 'boss:' + en.id;
                html += `<option value="${val}" ${cur === val ? 'selected' : ''}>👑 После босса: ${en.name || en.id}</option>`;
            }
        });
        if (cur.startsWith('key:') && !seen.has(cur.slice(4))) {
            html += `<option value="${cur}" selected>🔑 Нужен ключ: ${cur.slice(4)}</option>`;
        }
        return html;
    }

    function wallKeyOptionsHtml(selectedKey) {
        let cur = selectedKey || 'key_qwah';
        let seen = new Set();
        let html = '';
        const addOpt = (kid, label) => {
            if (!kid || seen.has(kid)) return;
            seen.add(kid);
            html += `<option value="${kid}" ${cur === kid ? 'selected' : ''}>🔑 ${label}</option>`;
        };
        addOpt('key_qwah', 'Золотой ключ Топи (key_qwah)');
        getLivePickups().forEach(pk => {
            if (pk && pk.kind === 'key') {
                let kid = pk.keyId || pk.id;
                addOpt(kid, `${pk.name || kid} (${kid})`);
            }
        });
        getLiveNpcs().forEach(n => {
            if (n && n.rewardType === 'key' && n.rewardKeyId) {
                let kid = n.rewardKeyId.trim();
                addOpt(kid, `${n.rewardKeyName || kid} (NPC)`);
            }
        });
        if (cur && !seen.has(cur)) {
            addOpt(cur, cur);
        }
        return html;
    }

    function wallBossOptionsHtml(selectedBoss) {
        let cur = selectedBoss || 'mire_boss';
        let seen = new Set();
        let html = '';
        const addOpt = (bid, label) => {
            if (!bid || seen.has(bid)) return;
            seen.add(bid);
            html += `<option value="${bid}" ${cur === bid ? 'selected' : ''}>💀 ${label}</option>`;
        };
        addOpt('mire_boss', 'Теневой Ловчий (Комната 5)');
        addOpt('guardian', 'Страж Воды (Комната 1)');
        addOpt('trials_demon', 'Испытания (Тётя)');
        getLiveEnemies().forEach(en => {
            if (en && en.isBoss && en.id) {
                addOpt('custom:' + en.id, `Босс: ${en.name || en.id}`);
            }
        });
        if (cur && !seen.has(cur)) {
            addOpt(cur, cur);
        }
        return html;
    }

    function updateInspectorUI() {
        let box = document.getElementById('ed-inspector-body');
        if (!box) return;

        if (ed.selectedItems.length === 0) {
            box.innerHTML = `<div style="color:#64748b; line-height:1.5;">
                Кликни по платформе, шипам, <b>стороне A/B перехода</b>, <b>порталу</b>, скамейке или герою.<br><br>
                <b>Переставить целую часть карты:</b><br>
                Потяни мышкой по пустому месту (или нажми <b>⬚ Выделить часть</b>) → обведи область → тащи всё целиком!
            </div>`;
            return;
        }

        // --- MULTI-SELECT GROUP INSPECTOR ---
        if (ed.selectedItems.length > 1) {
            let pCnt = ed.selectedItems.filter(x => x.kind === 'platform').length;
            let sCnt = ed.selectedItems.filter(x => x.kind === 'spike').length;
            let lCnt = ed.selectedItems.filter(x => ['tr_a', 'tr_b', 'portal'].includes(x.kind)).length;
            box.innerHTML = `
                <div style="font-weight:900; color:#38bdf8; margin-bottom:6px; font-size:13px;">📦 Выделена область (${ed.selectedItems.length})</div>
                <div style="font-size:11px; color:#cbd5e1; background:#1e293b; padding:7px; border-radius:6px; margin-bottom:10px;">
                    🧱 Платформ: <b>${pCnt}</b> • ▲ Шипов: <b>${sCnt}</b> • ↔️/🌀 Связей: <b>${lCnt}</b><br>
                    <span style="color:#94a3b8;">Хватай любой выделенный блок мышкой и тащи всю эту часть куда угодно!</span>
                </div>

                <div style="font-size:11px; color:#94a3b8; margin-bottom:4px;">Точный сдвиг всей группы (px):</div>
                <div style="display:grid; grid-template-columns:1fr 1fr auto; gap:5px; margin-bottom:10px;">
                    <input id="grp-dx" type="number" value="0" placeholder="ΔX" class="ed-num-inp">
                    <input id="grp-dy" type="number" value="0" placeholder="ΔY" class="ed-num-inp">
                    <button id="grp-shift-btn" class="ed-ctrl-btn" style="background:#0369a1; border-color:#38bdf8;">Сдвинуть</button>
                </div>

                <div style="margin-bottom:10px;">
                    <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:3px;">Перенести всю группу в комнату:</label>
                    <div style="display:flex; gap:5px;">
                        <select id="grp-room" style="flex:1; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11px;">
                            ${roomOptionsHtml(0, false)}
                        </select>
                        <button id="grp-room-apply" class="ed-ctrl-btn">ОК</button>
                    </div>
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1; border-color:#38bdf8;">📋 Дубль группы</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить всё</button>
                </div>
            `;
            styleNumInputs();
            document.getElementById('grp-shift-btn').onclick = () => {
                let dx = parseFloat(document.getElementById('grp-dx').value) || 0;
                let dy = parseFloat(document.getElementById('grp-dy').value) || 0;
                if (dx === 0 && dy === 0) return;
                pushUndo();
                shiftSelectedGroup(dx, dy);
                saveWorldOverrides();
                renderEditor();
                setStatus(`📦 Группа сдвинута на (${dx}, ${dy})`, '#38bdf8');
            };
            document.getElementById('grp-room-apply').onclick = () => {
                let rn = parseInt(document.getElementById('grp-room').value, 10);
                pushUndo();
                ed.selectedItems.forEach(it => {
                    if (it.kind === 'platform') applyRoomFlag(it.ref, rn);
                    else if (it.kind === 'portal') it.ref.room = rn;
                    else if (it.kind === 'tr_a') it.ref.roomA = rn;
                    else if (it.kind === 'tr_b') it.ref.roomB = rn;
                });
                saveWorldOverrides();
                renderEditor();
                setStatus(`✅ Группа привязана к комнате ${rn === 0 ? 'Общей' : rn}`, '#4ade80');
            };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // --- SINGLE OBJECT INSPECTOR ---
        let sel = ed.selectedItems[0];

        // A) TWO-WAY TRANSITION (Side A <-> Side B)
        if (sel.kind === 'tr_a' || sel.kind === 'tr_b') {
            let tr = sel.ref;
            let activeSide = sel.kind === 'tr_a' ? 'A' : 'B';
            box.innerHTML = `
                <div style="font-weight:900; color:${tr.color || '#38bdf8'}; margin-bottom:4px; font-size:13px;">↔️ ПЕРЕХОД (A ↔ B)</div>
                <div style="font-size:10.5px; color:#94a3b8; margin-bottom:8px;">Вошёл в <b>A</b> → вышел из <b>B</b> с затемнением. Вошёл в <b>B</b> → вышел из <b>A</b>.</div>

                <label style="font-size:11px; color:#94a3b8;">Название:</label>
                <input id="tr-name" type="text" value="${(tr.name || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">

                <!-- SIDE A -->
                <div style="background:${activeSide === 'A' ? 'rgba(56,189,248,0.14)' : '#1e293b'}; border:1px solid ${activeSide === 'A' ? '#38bdf8' : '#334155'}; border-radius:7px; padding:7px; margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                        <b style="color:#38bdf8; font-size:11.5px;">🟦 СТОРОНА A</b>
                        <div style="display:flex; gap:4px;">
                            <button id="tr-goto-a" class="ed-ctrl-btn" style="padding:2px 6px; font-size:10px;">👁️ Показать</button>
                            <button id="tr-place-a" class="ed-ctrl-btn" style="padding:2px 6px; font-size:10px; border-color:#38bdf8;">📍 Кликом</button>
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-bottom:5px;">
                        <label style="font-size:10px;">X <input id="tr-ax" type="number" value="${Math.round(tr.ax)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">Y <input id="tr-ay" type="number" value="${Math.round(tr.ay)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">W <input id="tr-aw" type="number" value="${Math.round(tr.aw)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">H <input id="tr-ah" type="number" value="${Math.round(tr.ah)}" class="ed-num-inp"></label>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                        <label style="font-size:10px;">Выход из A:
                            <select id="tr-dira" style="width:100%; background:#0f172a; color:#fff; border:1px solid #475569; border-radius:4px; padding:3px; font-size:10.5px;">${dirOptionsHtml(tr.exitDirA)}</select>
                        </label>
                        <label style="font-size:10px;">Комната A:
                            <select id="tr-rooma" style="width:100%; background:#0f172a; color:#fff; border:1px solid #475569; border-radius:4px; padding:3px; font-size:10.5px;">${roomOptionsHtml(tr.roomA, false)}</select>
                        </label>
                    </div>
                </div>

                <!-- SIDE B -->
                <div style="background:${activeSide === 'B' ? 'rgba(52,211,153,0.14)' : '#1e293b'}; border:1px solid ${activeSide === 'B' ? '#34d399' : '#334155'}; border-radius:7px; padding:7px; margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                        <b style="color:#34d399; font-size:11.5px;">🟩 СТОРОНА B</b>
                        <div style="display:flex; gap:4px;">
                            <button id="tr-goto-b" class="ed-ctrl-btn" style="padding:2px 6px; font-size:10px;">👁️ Показать</button>
                            <button id="tr-place-b" class="ed-ctrl-btn" style="padding:2px 6px; font-size:10px; border-color:#34d399;">📍 Кликом</button>
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-bottom:5px;">
                        <label style="font-size:10px;">X <input id="tr-bx" type="number" value="${Math.round(tr.bx)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">Y <input id="tr-by" type="number" value="${Math.round(tr.by)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">W <input id="tr-bw" type="number" value="${Math.round(tr.bw)}" class="ed-num-inp"></label>
                        <label style="font-size:10px;">H <input id="tr-bh" type="number" value="${Math.round(tr.bh)}" class="ed-num-inp"></label>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px;">
                        <label style="font-size:10px;">Выход из B:
                            <select id="tr-dirb" style="width:100%; background:#0f172a; color:#fff; border:1px solid #475569; border-radius:4px; padding:3px; font-size:10.5px;">${dirOptionsHtml(tr.exitDirB)}</select>
                        </label>
                        <label style="font-size:10px;">Комната B:
                            <select id="tr-roomb" style="width:100%; background:#0f172a; color:#fff; border:1px solid #475569; border-radius:4px; padding:3px; font-size:10.5px;">${roomOptionsHtml(tr.roomB, false)}</select>
                        </label>
                    </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:5px; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11.5px;">
                    <div style="display:flex; align-items:center; justify-content:space-between;">
                        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="tr-fade" ${tr.fadeEffect !== false ? 'checked' : ''}> Затемнение экрана</label>
                        <input type="color" id="tr-color" value="${tr.color || '#38bdf8'}" style="width:28px; height:20px; border:none; background:transparent; cursor:pointer;">
                    </div>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="tr-nofx" ${tr.noEffects ? 'checked' : ''}> 👻 Без эффектов (без свечения/искр)</label>
                    <label style="font-size:10.5px; color:#94a3b8;">Условие / Ключ:
                        <select id="tr-req" style="width:100%; background:#0f172a; color:#e2e8f0; border:1px solid #475569; border-radius:4px; padding:4px; font-size:11px; margin-top:2px;">${requireFlagOptionsHtml(tr.requireFlag)}</select>
                    </label>
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();

            document.getElementById('tr-name').onchange = e => { pushUndo(); tr.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-fade').onchange = e => { pushUndo(); tr.fadeEffect = e.target.checked; saveWorldOverrides(); };
            document.getElementById('tr-nofx').onchange = e => { pushUndo(); tr.noEffects = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-req').onchange = e => { pushUndo(); tr.requireFlag = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-color').onchange = e => { pushUndo(); tr.color = e.target.value; saveWorldOverrides(); renderEditor(); };

            bindNumberInput('tr-ax', v => { pushUndo(); tr.ax = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-ay', v => { pushUndo(); tr.ay = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-aw', v => { pushUndo(); tr.aw = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-ah', v => { pushUndo(); tr.ah = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('tr-dira').onchange = e => { pushUndo(); tr.exitDirA = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-rooma').onchange = e => { pushUndo(); tr.roomA = parseInt(e.target.value, 10); saveWorldOverrides(); renderEditor(); };

            bindNumberInput('tr-bx', v => { pushUndo(); tr.bx = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-by', v => { pushUndo(); tr.by = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-bw', v => { pushUndo(); tr.bw = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('tr-bh', v => { pushUndo(); tr.bh = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('tr-dirb').onchange = e => { pushUndo(); tr.exitDirB = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-roomb').onchange = e => { pushUndo(); tr.roomB = parseInt(e.target.value, 10); saveWorldOverrides(); renderEditor(); };

            document.getElementById('tr-goto-a').onclick = () => { ed.camX = tr.ax + tr.aw / 2; ed.camY = tr.ay + tr.ah / 2; ed.selectedItems = [{ kind: 'tr_a', ref: tr }]; updateInspectorUI(); renderEditor(); };
            document.getElementById('tr-goto-b').onclick = () => { ed.camX = tr.bx + tr.bw / 2; ed.camY = tr.by + tr.bh / 2; ed.selectedItems = [{ kind: 'tr_b', ref: tr }]; updateInspectorUI(); renderEditor(); };
            document.getElementById('tr-place-a').onclick = () => startPickPoint('place_side_a', tr, '📍 КЛИКНИ ПО КАРТЕ, КУДА ПОСТАВИТЬ СТОРОНУ A (можно выбрать комнату сверху!) — Esc отмена');
            document.getElementById('tr-place-b').onclick = () => startPickPoint('place_side_b', tr, '📍 КЛИКНИ ПО КАРТЕ, КУДА ПОСТАВИТЬ СТОРОНУ B (можно выбрать комнату сверху!) — Esc отмена');
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // B) PORTAL (Entry -> Custom Target Offset)
        if (sel.kind === 'portal' || sel.kind === 'portal_target') {
            let pt = sel.ref;
            let shiftX = Math.round(pt.targetX - (pt.x + pt.w / 2));
            let shiftY = Math.round(pt.targetY - (pt.y + pt.h));
            box.innerHTML = `
                <div style="font-weight:900; color:${pt.color || '#c084fc'}; margin-bottom:4px; font-size:13px;">🌀 ПОРТАЛ (Со сдвигом)</div>
                <div style="font-size:10.5px; color:#94a3b8; margin-bottom:8px;">Сдвиг от входа: <b>ΔX ${shiftX >= 0 ? '+' : ''}${shiftX}</b>, <b>ΔY ${shiftY >= 0 ? '+' : ''}${shiftY}</b></div>

                <label style="font-size:11px; color:#94a3b8;">Название:</label>
                <input id="pt-name" type="text" value="${(pt.name || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">

                <label style="font-size:11px; color:#a5f3fc; font-weight:700;">Как активируется:</label>
                <select id="pt-trigger" style="width:100%; background:#1e293b; color:#fff; border:1px solid #38bdf8; border-radius:5px; padding:5px; font-size:11.5px; margin:3px 0 8px 0;">
                    <option value="touch" ${pt.triggerType === 'touch' ? 'selected' : ''}>🌀 При касании</option>
                    <option value="down"  ${pt.triggerType === 'down'  ? 'selected' : ''}>⬇️ Нажать ВНИЗ (↓ / S)</option>
                    <option value="up"    ${pt.triggerType === 'up'    ? 'selected' : ''}>⬆️ Нажать ВВЕРХ (↑ / W)</option>
                </select>

                <label style="font-size:11px; color:#94a3b8;">Внешний вид в игре:</label>
                <select id="pt-style" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:3px 0 8px 0;">
                    <option value="portal"    ${pt.style === 'portal'    ? 'selected' : ''}>🌀 Светящийся вихрь (Портал)</option>
                    <option value="door"      ${pt.style === 'door'      ? 'selected' : ''}>🚪 Светящаяся арка / дверь</option>
                    <option value="invisible" ${pt.style === 'invisible' ? 'selected' : ''}>👻 Невидимый (без эффекта)</option>
                </select>

                <label style="font-size:11px; color:#94a3b8;">Условие / Ключ:</label>
                <select id="pt-req" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:3px 0 8px 0;">
                    ${requireFlagOptionsHtml(pt.requireFlag)}
                </select>

                <div style="display:flex; flex-direction:column; gap:5px; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11.5px;">
                    <div style="display:flex; align-items:center; justify-content:space-between;">
                        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="pt-fade" ${pt.fadeEffect !== false ? 'checked' : ''}> Плавное затемнение</label>
                        <input type="color" id="pt-color" value="${pt.color || '#a855f7'}" style="width:28px; height:20px; border:none; background:transparent; cursor:pointer;">
                    </div>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="pt-nofx" ${pt.noEffects ? 'checked' : ''}> 👻 Без эффектов (без свечения, искр и звука)</label>
                </div>

                <div style="font-size:10.5px; font-weight:800; color:#94a3b8; margin-bottom:3px;">📥 ВХОД ПОРТАЛА:</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:5px;">
                    <label style="font-size:10.5px;">X <input id="ins-x" type="number" value="${Math.round(pt.x)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Y <input id="ins-y" type="number" value="${Math.round(pt.y)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Ширина <input id="ins-w" type="number" value="${Math.round(pt.w)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Высота <input id="ins-h" type="number" value="${Math.round(pt.h)}" class="ed-num-inp"></label>
                </div>
                <select id="pt-room" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:4px; font-size:11px; margin-bottom:8px;">
                    ${roomOptionsHtml(pt.room, false)}
                </select>

                <div style="font-size:10.5px; font-weight:800; color:#e879f9; margin-bottom:3px;">🎯 КУДА ТЕЛЕПОРТИРУЕТ (точка выхода):</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:5px;">
                    <label style="font-size:10.5px;">Куда X <input id="pt-tx" type="number" value="${Math.round(pt.targetX)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Куда Y <input id="pt-ty" type="number" value="${Math.round(pt.targetY)}" class="ed-num-inp"></label>
                </div>
                <select id="pt-troom" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:4px; font-size:11px; margin-bottom:7px;">
                    ${roomOptionsHtml(pt.targetRoom, true)}
                </select>

                <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;">
                    <button id="pt-pick-btn" class="ed-ctrl-btn" style="background:#581c87; border-color:#e879f9; color:#fff; font-weight:700;">🎯 Указать ВЫХОД кликом на карте</button>
                    <button id="pt-goto-btn" class="ed-ctrl-btn" style="font-size:11px;">👁️ Перелететь к точке выхода</button>
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();

            document.getElementById('pt-name').onchange = e => { pushUndo(); pt.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-trigger').onchange = e => { pushUndo(); pt.triggerType = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-style').onchange = e => { pushUndo(); pt.style = e.target.value; if (e.target.value === 'invisible') pt.noEffects = true; saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            document.getElementById('pt-req').onchange = e => { pushUndo(); pt.requireFlag = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-fade').onchange = e => { pushUndo(); pt.fadeEffect = e.target.checked; saveWorldOverrides(); };
            document.getElementById('pt-nofx').onchange = e => { pushUndo(); pt.noEffects = e.target.checked; if (e.target.checked) pt.style = 'invisible'; saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            document.getElementById('pt-color').onchange = e => { pushUndo(); pt.color = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-room').onchange = e => { pushUndo(); pt.room = parseInt(e.target.value, 10); saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-troom').onchange = e => { pushUndo(); pt.targetRoom = parseInt(e.target.value, 10); saveWorldOverrides(); renderEditor(); };

            bindNumberInput('ins-x', v => { pushUndo(); pt.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); pt.y = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); pt.w = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); pt.h = Math.max(16, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('pt-tx', v => { pushUndo(); pt.targetX = v; saveWorldOverrides(); updateInspectorUI(); renderEditor(); });
            bindNumberInput('pt-ty', v => { pushUndo(); pt.targetY = v; saveWorldOverrides(); updateInspectorUI(); renderEditor(); });

            document.getElementById('pt-pick-btn').onclick = () => startPickPoint('portal_target', pt, '🎯 КЛИКНИ ПО КАРТЕ, КУДА ТЕЛЕПОРТИРУЕТ ПОРТАЛ (можно выбрать комнату сверху!) — Esc отмена');
            document.getElementById('pt-goto-btn').onclick = () => { ed.camX = pt.targetX; ed.camY = pt.targetY; renderEditor(); };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        if (sel.kind === 'hero') {
            let p = sel.ref;
            box.innerHTML = `
                <div style="font-weight:800; color:#38bdf8; margin-bottom:8px;">👤 Герой (Игрок 1)</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(p.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(p.y)}" class="ed-num-inp"></label>
                </div>
            `;
            styleNumInputs();
            bindNumberInput('ins-x', v => { p.x = v; syncHeroRoomFromPos(p); renderEditor(); });
            bindNumberInput('ins-y', v => { p.y = v; syncHeroRoomFromPos(p); renderEditor(); });
            return;
        }

        if (sel.kind === 'marker') {
            let m = sel.ref;
            let curX = window.STORY_CONFIG ? window.STORY_CONFIG[m.xKey] : 0;
            let curY = window.STORY_CONFIG ? window.STORY_CONFIG[m.yKey] : 0;
            box.innerHTML = `
                <div style="font-weight:800; color:${m.color}; margin-bottom:8px;">${m.icon} ${m.label}</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(curX)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(curY)}" class="ed-num-inp"></label>
                </div>
            `;
            styleNumInputs();
            bindNumberInput('ins-x', v => { if (window.STORY_CONFIG) { pushUndo(); window.STORY_CONFIG[m.xKey] = v; saveWorldOverrides(); renderEditor(); } });
            bindNumberInput('ins-y', v => { if (window.STORY_CONFIG) { pushUndo(); window.STORY_CONFIG[m.yKey] = v; saveWorldOverrides(); renderEditor(); } });
            return;
        }

        if (sel.kind === 'spike') {
            let sp = sel.ref;
            box.innerHTML = `
                <div style="font-weight:800; color:#f87171; margin-bottom:8px;">▲ Шипы</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(sp.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(sp.y)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Ширина <input id="ins-w" type="number" value="${Math.round(sp.w)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Высота <input id="ins-h" type="number" value="${Math.round(sp.h || 26)}" class="ed-num-inp"></label>
                </div>
                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();
            bindNumberInput('ins-x', v => { pushUndo(); sp.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); sp.y = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); sp.w = Math.max(12, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); sp.h = Math.max(12, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        if (sel.kind === 'platform') {
            let p = sel.ref;
            let roomNum = getPlatformRoomNum(p);
            box.innerHTML = `
                <div style="font-weight:800; color:#38bdf8; margin-bottom:8px;">🧱 Платформа</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(p.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(p.y)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Ширина <input id="ins-w" type="number" value="${Math.round(p.w)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Высота <input id="ins-h" type="number" value="${Math.round(p.h || 24)}" class="ed-num-inp"></label>
                </div>

                <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px; background:#1e293b; padding:8px; border-radius:6px; font-size:11.5px;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-solid" ${p.solid !== false ? 'checked' : ''}> Твёрдый блок (solid)</label>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-jt" ${p.canJumpThrough ? 'checked' : ''}> Прыжок снизу (Jump-Through)</label>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-wall" ${p.isWall ? 'checked' : ''}> Стена (isWall)</label>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-ceil" ${p.isCeiling ? 'checked' : ''}> Потолок (isCeiling)</label>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-moss" ${p.mossy ? 'checked' : ''}> Мшистый стиль (mossy)</label>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="ins-rail" ${p.isMireRailPlatform ? 'checked' : ''}> Подвижная платформа</label>
                </div>

                <div style="background:#0f172a; border:1px solid ${(p.isVineWall || (p.lockType && p.lockType !== 'none')) ? '#4ade80' : '#334155'}; border-radius:6px; padding:8px; margin-bottom:10px; font-size:11.5px;">
                    <div style="font-weight:800; color:#86efac; margin-bottom:6px;">🔒 Особая стена / Лианы</div>
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer; margin-bottom:6px;">
                        <input type="checkbox" id="ins-vinewall" ${p.isVineWall ? 'checked' : ''}> 🌿 Лианистая стена
                    </label>
                    <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:3px;">Условие открытия:</label>
                    <select id="ins-locktype" style="width:100%; background:#1e293b; color:#f8fafc; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin-bottom:${(p.lockType === 'key' || p.lockType === 'boss') ? '6px' : '0'};">
                        <option value="none" ${(!p.lockType || p.lockType === 'none') ? 'selected' : ''}>🧱 Обычная (всегда закрыта)</option>
                        <option value="key"  ${p.lockType === 'key' ? 'selected' : ''}>🔑 Открывается ключом</option>
                        <option value="boss" ${p.lockType === 'boss' ? 'selected' : ''}>💀 Открывается после босса</option>
                    </select>
                    ${p.lockType === 'key' ? `
                    <label style="font-size:10.5px; color:#fde047; display:block; margin-bottom:2px;">Какой ключ открывает:</label>
                    <select id="ins-lockkey" style="width:100%; background:#1e293b; color:#fef9c3; border:1px solid #eab308; border-radius:5px; padding:5px; font-size:11px;">
                        ${wallKeyOptionsHtml(p.lockKeyId)}
                    </select>` : ''}
                    ${p.lockType === 'boss' ? `
                    <label style="font-size:10.5px; color:#e9d5ff; display:block; margin-bottom:2px;">После какого босса откроется:</label>
                    <select id="ins-lockboss" style="width:100%; background:#1e293b; color:#f3e8ff; border:1px solid #a855f7; border-radius:5px; padding:5px; font-size:11px;">
                        ${wallBossOptionsHtml(p.lockBossId)}
                    </select>` : ''}
                </div>

                <div style="margin-bottom:8px;">
                    <label style="font-size:11px; color:#4ade80; font-weight:bold; display:block; margin-bottom:3px;">🎨 Про-Текстура (Модельки):</label>
                    <select id="ins-prostyle" style="width:100%; background:#0f172a; color:#ecfdf5; border:1px solid #22c55e; border-radius:5px; padding:5px; font-size:11.5px;">
                        <option value="auto"        ${(!p.proStyle || p.proStyle === 'auto') ? 'selected' : ''}>✨ Авто (по типу блока)</option>
                        <option value="moss"        ${p.proStyle === 'moss' ? 'selected' : ''}>🌿 Про-Мох (Платформа/Земля)</option>
                        <option value="stone"       ${p.proStyle === 'stone' ? 'selected' : ''}>🪨 Про-Камень (Массивный блок)</option>
                        <option value="slab"        ${p.proStyle === 'slab' ? 'selected' : ''}>🪵 Каменная плита / Балка</option>
                        <option value="pillar"      ${p.proStyle === 'pillar' ? 'selected' : ''}>🏛️ Каменный столб / Стена</option>
                        <option value="moss_pillar" ${p.proStyle === 'moss_pillar' ? 'selected' : ''}>🌿 Мшистый столб</option>
                        <option value="thorns"      ${p.proStyle === 'thorns' ? 'selected' : ''}>☠️ Шипастые лозы</option>
                        <option value="none"        ${p.proStyle === 'none' ? 'selected' : ''}>⬜ Обычный цвет (без текстуры)</option>
                    </select>
                </div>

                <div style="margin-bottom:8px;">
                    <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:3px;">Привязка к комнате:</label>
                    <select id="ins-room" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px;">
                        ${roomOptionsHtml(roomNum, false)}
                    </select>
                </div>

                <div style="display:flex; align-items:center; gap:6px; margin-bottom:10px; font-size:11px;">
                    <span>Свой цвет:</span>
                    <input type="color" id="ins-color" value="${p.customColor || '#1e293b'}" style="width:32px; height:22px; border:none; background:transparent; cursor:pointer;">
                    <button id="ins-color-clear" class="ed-ctrl-btn" style="padding:3px 7px; font-size:10px;">Сброс</button>
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();

            bindNumberInput('ins-x', v => { pushUndo(); p.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); p.y = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); p.w = Math.max(8, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); p.h = Math.max(8, v); saveWorldOverrides(); renderEditor(); });

            document.getElementById('ins-solid').onchange = e => { pushUndo(); p.solid = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-jt').onchange = e => { pushUndo(); p.canJumpThrough = e.target.checked; if (e.target.checked) p.solid = false; saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            document.getElementById('ins-wall').onchange = e => { pushUndo(); p.isWall = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-ceil').onchange = e => { pushUndo(); p.isCeiling = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-moss').onchange = e => { pushUndo(); p.mossy = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-rail').onchange = e => { pushUndo(); p.isMireRailPlatform = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-vinewall').onchange = e => {
                pushUndo();
                p.isVineWall = e.target.checked;
                if (p.isVineWall && !p.wallId) p.wallId = 'wall_' + Date.now() + '_' + Math.floor(Math.random() * 999);
                saveWorldOverrides(); updateInspectorUI(); renderEditor();
            };
            document.getElementById('ins-locktype').onchange = e => {
                pushUndo();
                p.lockType = e.target.value;
                if (p.lockType !== 'none' && !p.wallId) p.wallId = 'wall_' + Date.now() + '_' + Math.floor(Math.random() * 999);
                if (p.lockType === 'key' && !p.lockKeyId) p.lockKeyId = 'key_qwah';
                if (p.lockType === 'boss' && !p.lockBossId) p.lockBossId = 'mire_boss';
                if (p.lockType !== 'none') p.solid = true;
                saveWorldOverrides(); updateInspectorUI(); renderEditor();
            };
            let lkSel = document.getElementById('ins-lockkey');
            if (lkSel) lkSel.onchange = e => { pushUndo(); p.lockKeyId = e.target.value; saveWorldOverrides(); renderEditor(); };
            let lbSel = document.getElementById('ins-lockboss');
            if (lbSel) lbSel.onchange = e => { pushUndo(); p.lockBossId = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-prostyle').onchange = e => { pushUndo(); p.proStyle = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-room').onchange = e => { pushUndo(); applyRoomFlag(p, parseInt(e.target.value, 10)); saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-color').onchange = e => { pushUndo(); p.customColor = e.target.value; p.isEditorAdded = true; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-color-clear').onclick = () => { pushUndo(); delete p.customColor; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // C) CUSTOM BACKGROUND ZONE INSPECTOR (SILKSONG BACKGROUND STUDIO)
        if (sel.kind === 'background') {
            let bg = sel.ref;
            let presets = (typeof window.BG_BIOME_PRESETS !== 'undefined' && Array.isArray(window.BG_BIOME_PRESETS)) ? window.BG_BIOME_PRESETS : [];
            let presetBtnsHtml = presets.map(pr =>
                `<button type="button" class="ed-bg-preset-btn" data-pid="${pr.id}" style="text-align:left; padding:4px 6px; font-size:10.5px; border-radius:5px; cursor:pointer; background:linear-gradient(135deg, ${pr.topColor}, ${pr.bottomColor}); border:1px solid ${pr.accentColor}; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${pr.label}</button>`
            ).join('');
            let curOp = bg.opacity !== undefined ? bg.opacity : 0.96;
            let curPar = bg.parallax !== undefined ? bg.parallax : 0.22;

            box.innerHTML = `
                <div style="font-weight:900; color:#818cf8; margin-bottom:6px; font-size:13px;">🖼️ СТУДИЯ ФОНА (SILKSONG)</div>
                <div style="font-size:10.5px; color:#94a3b8; margin-bottom:4px;">Готовые стили (1 клик):</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-bottom:8px;">
                    ${presetBtnsHtml}
                </div>
                <button id="bg-fit-view" type="button" class="ed-ctrl-btn" style="width:100%; margin-bottom:8px; border-color:#38bdf8; color:#7dd3fc;">📐 Растянуть на весь экран камеры</button>

                <label style="font-size:11px; color:#94a3b8;">Название:
                    <input id="bg-name" type="text" value="${(bg.name || 'Фон').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(bg.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(bg.y)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Ширина <input id="ins-w" type="number" value="${Math.round(bg.w)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Высота <input id="ins-h" type="number" value="${Math.round(bg.h)}" class="ed-num-inp"></label>
                </div>

                <label style="font-size:11px; color:#94a3b8;">Тип заливки:
                    <select id="bg-theme" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:2px 0 8px 0;">
                        <option value="gradient" ${(!bg.theme || bg.theme === 'gradient') ? 'selected' : ''}>Градиент (верх → центр → низ)</option>
                        <option value="radial"   ${bg.theme === 'radial' ? 'selected' : ''}>Светящийся центр (радиальный)</option>
                        <option value="solid"    ${bg.theme === 'solid' ? 'selected' : ''}>Однотонный цвет</option>
                    </select>
                </label>
                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:10.5px;">
                    <label style="display:flex; align-items:center; gap:3px;">Верх:<input id="bg-top" type="color" value="${bg.topColor || '#061614'}" style="width:24px; height:20px; border:none; background:transparent;"></label>
                    <label style="display:flex; align-items:center; gap:3px;">Низ:<input id="bg-bot" type="color" value="${bg.bottomColor || '#10342b'}" style="width:24px; height:20px; border:none; background:transparent;"></label>
                    <label style="display:flex; align-items:center; gap:3px;">Свет:<input id="bg-acc" type="color" value="${bg.accentColor || '#4ade80'}" style="width:24px; height:20px; border:none; background:transparent;"></label>
                </div>

                <label style="font-size:11px; color:#94a3b8;">Стиль / Архитектура:
                    <select id="bg-pattern" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:2px 0 8px 0;">
                        <option value="none"        ${(!bg.pattern || bg.pattern === 'none') ? 'selected' : ''}>Без узора</option>
                        <option value="pro_mossy"   ${bg.pattern === 'pro_mossy' ? 'selected' : ''}>🌿 ПРО-МОХ (Холмы, колонны, лианы)</option>
                        <option value="pro_cave"    ${bg.pattern === 'pro_cave' ? 'selected' : ''}>🪨 ПРО-ПЕЩЕРА (Гигантские скалы)</option>
                        <option value="forest_deep" ${bg.pattern === 'forest_deep' ? 'selected' : ''}>🌲 Глубокий лес + лучи + лианы</option>
                        <option value="cave_depth"  ${bg.pattern === 'cave_depth' ? 'selected' : ''}>💎 Пещера (сталактиты + кристаллы)</option>
                        <option value="cathedral"   ${bg.pattern === 'cathedral' ? 'selected' : ''}>🏰 Собор (арки + витражи)</option>
                        <option value="mountains"   ${bg.pattern === 'mountains' ? 'selected' : ''}>🌄 Ночные горы + луна + звёзды</option>
                        <option value="webs"        ${bg.pattern === 'webs' ? 'selected' : ''}>🕸️ Шёлковая паутина</option>
                        <option value="lava"        ${bg.pattern === 'lava' ? 'selected' : ''}>🔥 Вулканические трещины</option>
                        <option value="arches"      ${bg.pattern === 'arches' ? 'selected' : ''}>⛩️ Готические арки</option>
                        <option value="pillars"     ${bg.pattern === 'pillars' ? 'selected' : ''}>🏛️ Древние колонны</option>
                        <option value="bricks"      ${bg.pattern === 'bricks' ? 'selected' : ''}>🧱 Каменная кладка</option>
                        <option value="trees"       ${bg.pattern === 'trees' ? 'selected' : ''}>🌲 Силуэты деревьев</option>
                        <option value="crystals"    ${bg.pattern === 'crystals' ? 'selected' : ''}>💠 Кристаллы</option>
                        <option value="vines"       ${bg.pattern === 'vines' ? 'selected' : ''}>🌱 Лианы</option>
                    </select>
                </label>

                <label style="font-size:11px; color:#94a3b8;">Атмосфера / Погода:
                    <select id="bg-atm" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:2px 0 8px 0;">
                        <option value="none"      ${(!bg.atmosphere || bg.atmosphere === 'none') ? 'selected' : ''}>Без частиц</option>
                        <option value="spores"    ${bg.atmosphere === 'spores' ? 'selected' : ''}>✨ Светящиеся споры</option>
                        <option value="fireflies" ${bg.atmosphere === 'fireflies' ? 'selected' : ''}>🌟 Светлячки</option>
                        <option value="rain"      ${bg.atmosphere === 'rain' ? 'selected' : ''}>🌧️ Дождь</option>
                        <option value="snow"      ${bg.atmosphere === 'snow' ? 'selected' : ''}>❄️ Снег / Пепел вниз</option>
                        <option value="embers"    ${bg.atmosphere === 'embers' ? 'selected' : ''}>🔥 Огненные искры</option>
                        <option value="mist"      ${bg.atmosphere === 'mist' ? 'selected' : ''}>🌫️ Нижний туман</option>
                    </select>
                </label>

                <!-- Custom Image Upload / Texture -->
                <div style="background:#0f172a; border:1px solid #334155; border-radius:6px; padding:7px; margin-bottom:8px;">
                    <div style="font-size:11px; color:#cbd5e1; font-weight:bold; margin-bottom:5px;">🖼️ Своя картинка фона (PNG/JPG):</div>
                    <input id="bg-img-file" type="file" accept="image/*" style="display:none;">
                    <div style="display:flex; gap:5px; margin-bottom:5px;">
                        <button id="bg-img-upload" type="button" class="ed-ctrl-btn" style="flex:1; border-color:#a855f7; color:#e9d5ff; font-size:10.5px;">📂 Загрузить файл</button>
                        ${bg.imageUrl ? `<button id="bg-img-clear" type="button" class="ed-ctrl-btn" style="border-color:#ef4444; color:#fca5a5; font-size:10.5px;">✕</button>` : ''}
                    </div>
                    ${bg.imageUrl ? `
                    <select id="bg-img-fit" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:4px; font-size:10.5px;">
                        <option value="cover" ${(bg.imageFit !== 'tile') ? 'selected' : ''}>Растянуть на всю зону</option>
                        <option value="tile"  ${(bg.imageFit === 'tile') ? 'selected' : ''}>Замостить плиткой (repeat)</option>
                    </select>` : ''}
                </div>

                <div style="margin-bottom:6px; font-size:11px; color:#cbd5e1;">
                    <div style="display:flex; justify-content:space-between;"><span>Прозрачность:</span><b id="bg-op-val">${Math.round(curOp * 100)}%</b></div>
                    <input id="bg-op" type="range" min="0.1" max="1" step="0.05" value="${curOp}" style="width:100%;">
                </div>
                <div style="margin-bottom:8px; font-size:11px; color:#cbd5e1;">
                    <div style="display:flex; justify-content:space-between;"><span>Глубина (параллакс):</span><b id="bg-par-val">${Math.round(curPar * 100)}%</b></div>
                    <input id="bg-par" type="range" min="0" max="0.55" step="0.05" value="${curPar}" style="width:100%;">
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; font-size:11px;">
                    <label style="display:flex; align-items:center; gap:5px; cursor:pointer;"><input id="bg-soft" type="checkbox" ${bg.softEdges !== false ? 'checked' : ''}> ✨ Мягкие края</label>
                    <label style="display:flex; align-items:center; gap:4px;">Слой: <input id="bg-z" type="number" value="${bg.zIndex || 0}" class="ed-num-inp" style="width:46px;"></label>
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();

            // 1-click Biome Presets
            box.querySelectorAll('.ed-bg-preset-btn').forEach(btn => {
                btn.onclick = () => {
                    let pr = presets.find(p => p.id === btn.dataset.pid);
                    if (!pr) return;
                    pushUndo();
                    bg.name = pr.name;
                    bg.theme = pr.theme;
                    bg.topColor = pr.topColor;
                    bg.bottomColor = pr.bottomColor;
                    bg.accentColor = pr.accentColor;
                    bg.pattern = pr.pattern;
                    bg.atmosphere = pr.atmosphere;
                    bg.parallax = pr.parallax;
                    bg.softEdges = pr.softEdges;
                    bg.opacity = pr.opacity;
                    saveWorldOverrides();
                    updateInspectorUI();
                    renderEditor();
                    setStatus(`🖼️ Применён стиль «${pr.name}»!`, pr.accentColor);
                };
            });

            // Fit to current camera view
            document.getElementById('bg-fit-view').onclick = () => {
                let cw = edCanvas ? edCanvas.width : 1000;
                let ch = edCanvas ? edCanvas.height : 500;
                pushUndo();
                bg.x = Math.round(ed.camX);
                bg.y = Math.round(ed.camY);
                bg.w = Math.max(200, Math.round(cw / ed.zoom));
                bg.h = Math.max(160, Math.round(ch / ed.zoom));
                saveWorldOverrides();
                updateInspectorUI();
                renderEditor();
                setStatus('📐 Фон растянут точно по экрану камеры!', '#38bdf8');
            };

            // Custom image uploader (auto-downscales to max 1024px JPEG/WebP so saves stay fast!)
            let fileInp = document.getElementById('bg-img-file');
            document.getElementById('bg-img-upload').onclick = () => fileInp.click();
            fileInp.onchange = (ev) => {
                let file = ev.target.files && ev.target.files[0];
                if (!file) return;
                let reader = new FileReader();
                reader.onload = () => {
                    let img = new Image();
                    img.onload = () => {
                        let maxDim = 960;
                        let sc = Math.min(1, maxDim / Math.max(img.width, img.height));
                        let tmp = document.createElement('canvas');
                        tmp.width = Math.max(1, Math.round(img.width * sc));
                        tmp.height = Math.max(1, Math.round(img.height * sc));
                        tmp.getContext('2d').drawImage(img, 0, 0, tmp.width, tmp.height);
                        let dataUrl = tmp.toDataURL('image/jpeg', 0.82);
                        pushUndo();
                        bg.imageUrl = dataUrl;
                        bg.imageFit = bg.imageFit || 'cover';
                        saveWorldOverrides();
                        updateInspectorUI();
                        renderEditor();
                        setStatus('🖼️ Своя картинка фона загружена!', '#c084fc');
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            };
            let clearBtn = document.getElementById('bg-img-clear');
            if (clearBtn) {
                clearBtn.onclick = () => {
                    pushUndo();
                    delete bg.imageUrl;
                    saveWorldOverrides();
                    updateInspectorUI();
                    renderEditor();
                };
            }
            let fitSel = document.getElementById('bg-img-fit');
            if (fitSel) {
                fitSel.onchange = e => { pushUndo(); bg.imageFit = e.target.value; saveWorldOverrides(); renderEditor(); };
            }

            document.getElementById('bg-name').onchange = e => { pushUndo(); bg.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            bindNumberInput('ins-x', v => { pushUndo(); bg.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); bg.y = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); bg.w = Math.max(40, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); bg.h = Math.max(40, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('bg-theme').onchange = e => { pushUndo(); bg.theme = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-top').oninput = e => { bg.topColor = e.target.value; renderEditor(); };
            document.getElementById('bg-top').onchange = e => { pushUndo(); bg.topColor = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-bot').oninput = e => { bg.bottomColor = e.target.value; renderEditor(); };
            document.getElementById('bg-bot').onchange = e => { pushUndo(); bg.bottomColor = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-acc').oninput = e => { bg.accentColor = e.target.value; renderEditor(); };
            document.getElementById('bg-acc').onchange = e => { pushUndo(); bg.accentColor = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-pattern').onchange = e => { pushUndo(); bg.pattern = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-atm').onchange = e => { pushUndo(); bg.atmosphere = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('bg-op').oninput = e => {
                bg.opacity = parseFloat(e.target.value) || 0.95;
                document.getElementById('bg-op-val').textContent = Math.round(bg.opacity * 100) + '%';
                renderEditor();
            };
            document.getElementById('bg-op').onchange = () => { pushUndo(); saveWorldOverrides(); };
            document.getElementById('bg-par').oninput = e => {
                bg.parallax = parseFloat(e.target.value) || 0;
                document.getElementById('bg-par-val').textContent = Math.round(bg.parallax * 100) + '%';
                renderEditor();
            };
            document.getElementById('bg-par').onchange = () => { pushUndo(); saveWorldOverrides(); };
            document.getElementById('bg-soft').onchange = e => { pushUndo(); bg.softEdges = e.target.checked; saveWorldOverrides(); renderEditor(); };
            bindNumberInput('bg-z', v => { pushUndo(); bg.zIndex = v; saveWorldOverrides(); renderEditor(); });
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // D) PICKUP INSPECTOR (KEY / HP HEART / MAX-HP MASK)
        if (sel.kind === 'pickup') {
            let pk = sel.ref;
            let title = pk.kind === 'key' ? '🔑 КЛЮЧ' : (pk.kind === 'mask' ? '🎭 МАСКА (+Макс. ХП)' : '❤️ СЕРДЦЕ (ХП)');
            let col = pk.color || (pk.kind === 'key' ? '#facc15' : (pk.kind === 'mask' ? '#38bdf8' : '#ef4444'));
            box.innerHTML = `
                <div style="font-weight:900; color:${col}; margin-bottom:6px; font-size:13px;">${title}</div>
                <label style="font-size:11px; color:#94a3b8;">Тип предмета:
                    <select id="pk-kind" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:2px 0 8px 0;">
                        <option value="key"  ${pk.kind === 'key'  ? 'selected' : ''}>🔑 Ключ (для дверей/порталов)</option>
                        <option value="hp"   ${pk.kind === 'hp'   ? 'selected' : ''}>❤️ Сердце (лечит ХП)</option>
                        <option value="mask" ${pk.kind === 'mask' ? 'selected' : ''}>🎭 Маска (+Макс. ХП навсегда)</option>
                    </select>
                </label>
                <label style="font-size:11px; color:#94a3b8;">Название:
                    <input id="pk-name" type="text" value="${(pk.name || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(pk.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(pk.y)}" class="ed-num-inp"></label>
                </div>
                ${pk.kind === 'key' ? `
                    <label style="font-size:11px; color:#facc15;">ID ключа (выбирается в порталах/переходах):
                        <input id="pk-keyid" type="text" value="${(pk.keyId || pk.id || 'key_1').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #facc15; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-family:monospace; font-size:11px;">
                    </label>
                ` : `
                    <label style="font-size:11px; color:#94a3b8;">${pk.kind === 'mask' ? 'Прибавка Макс. ХП:' : 'Сколько ХП лечит:'}
                        <input id="pk-amt" type="number" min="1" max="20" value="${pk.amount || (pk.kind === 'mask' ? 1 : 2)}" class="ed-num-inp" style="margin-bottom:8px;">
                    </label>
                `}
                ${pk.kind === 'hp' ? `
                    <label style="display:flex; align-items:center; gap:6px; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11.5px; cursor:pointer;">
                        <input type="checkbox" id="pk-respawn" ${pk.respawnOnBench !== false ? 'checked' : ''}> Возрождать после скамейки
                    </label>
                ` : ''}
                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11px;">
                    <span>Цвет свечения:</span>
                    <input id="pk-color" type="color" value="${col}" style="width:30px; height:22px; border:none; background:transparent; cursor:pointer;">
                </div>
                ${pk.collected ? `<button id="pk-reset-col" class="ed-ctrl-btn" style="width:100%; margin-bottom:8px; border-color:#4ade80; color:#4ade80;">🔄 Вернуть предмет (сейчас собран)</button>` : ''}
                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();
            document.getElementById('pk-kind').onchange = e => {
                pushUndo();
                pk.kind = e.target.value;
                if (pk.kind === 'key' && !pk.keyId) pk.keyId = 'key_' + Date.now().toString(36).slice(-4);
                saveWorldOverrides(); updateInspectorUI(); renderEditor();
            };
            document.getElementById('pk-name').onchange = e => { pushUndo(); pk.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            bindNumberInput('ins-x', v => { pushUndo(); pk.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); pk.y = v; saveWorldOverrides(); renderEditor(); });
            if (document.getElementById('pk-keyid')) {
                document.getElementById('pk-keyid').onchange = e => { pushUndo(); pk.keyId = e.target.value.trim() || 'custom_key'; saveWorldOverrides(); renderEditor(); };
            }
            if (document.getElementById('pk-amt')) {
                bindNumberInput('pk-amt', v => { pushUndo(); pk.amount = Math.max(1, v); saveWorldOverrides(); renderEditor(); });
            }
            if (document.getElementById('pk-respawn')) {
                document.getElementById('pk-respawn').onchange = e => { pushUndo(); pk.respawnOnBench = e.target.checked; saveWorldOverrides(); };
            }
            document.getElementById('pk-color').onchange = e => { pushUndo(); pk.color = e.target.value; saveWorldOverrides(); renderEditor(); };
            if (document.getElementById('pk-reset-col')) {
                document.getElementById('pk-reset-col').onclick = () => { pushUndo(); pk.collected = false; saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            }
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // E) CUSTOM ENEMY INSPECTOR (LIVE EDIT & SAVE AS TEMPLATE)
        if (sel.kind === 'enemy') {
            let en = sel.ref;
            box.innerHTML = `
                <div style="font-weight:900; color:${en.glowColor || '#4ade80'}; margin-bottom:6px; font-size:13px;">👾 ВРАГ: ${(en.name || 'Монстр').replace(/</g, '&lt;')}</div>
                <label style="font-size:11px; color:#94a3b8;">Название:
                    <input id="en-name" type="text" value="${(en.name || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                    <label style="font-size:10.5px;">Форма:
                        <select id="en-shape" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:4px; font-size:11px;">
                            <option value="custom"  ${en.shape === 'custom'  ? 'selected' : ''}>🎨 Свой рисунок</option>
                            <option value="crawler" ${en.shape === 'crawler' ? 'selected' : ''}>🐛 Ползун</option>
                            <option value="fly"     ${en.shape === 'fly'     ? 'selected' : ''}>🦋 Мошка</option>
                            <option value="slime"   ${en.shape === 'slime'   ? 'selected' : ''}>🟣 Слизень</option>
                            <option value="demon"   ${en.shape === 'demon'   ? 'selected' : ''}>🦇 Демон</option>
                            <option value="knight"  ${en.shape === 'knight'  ? 'selected' : ''}>⚔️ Рыцарь</option>
                            <option value="orb"     ${en.shape === 'orb'     ? 'selected' : ''}>🔮 Сфера</option>
                        </select>
                    </label>
                    <label style="font-size:10.5px;">ИИ:
                        <select id="en-ai" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:4px; font-size:11px;">
                            <option value="patrol"  ${en.ai === 'patrol'  ? 'selected' : ''}>🚶 Патруль</option>
                            <option value="flyer"   ${en.ai === 'flyer'   ? 'selected' : ''}>🕊️ Летает</option>
                            <option value="shooter" ${en.ai === 'shooter' ? 'selected' : ''}>🧪 Стрелок</option>
                            <option value="chaser"  ${en.ai === 'chaser'  ? 'selected' : ''}>🔥 Охотник</option>
                            <option value="jumper"  ${en.ai === 'jumper'  ? 'selected' : ''}>🦘 Прыгун</option>
                        </select>
                    </label>
                </div>
                <button id="en-open-painter" class="ed-ctrl-btn" style="width:100%; margin-bottom:8px; background:linear-gradient(135deg,#0284c7,#0369a1); border-color:#38bdf8; color:#fff; font-weight:800;">🎨 ${en.customSprite ? 'Редактировать рисунок врага' : 'Нарисовать свой спрайт врага'}</button>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                    <label style="font-size:10.5px;">X <input id="ins-x" type="number" value="${Math.round(en.x)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Y <input id="ins-y" type="number" value="${Math.round(en.y)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Ширина <input id="ins-w" type="number" value="${Math.round(en.w || 36)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Высота <input id="ins-h" type="number" value="${Math.round(en.h || 28)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">❤️ ХП <input id="en-hp" type="number" min="1" value="${en.maxHp || 3}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">⚔️ Урон <input id="en-dmg" type="number" min="0.5" step="0.5" value="${en.dmg || 1}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">⚡ Скор. <input id="en-spd" type="number" min="0.2" step="0.2" value="${en.speed || 1.5}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">📏 Радиус <input id="en-rng" type="number" min="40" value="${en.patrolRange || 180}" class="ed-num-inp"></label>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:6px; font-size:11px;">
                    <label style="display:flex; align-items:center; gap:4px;">Тело <input id="en-col" type="color" value="${en.color || '#15803d'}" style="width:26px; height:20px; border:none; background:transparent;"></label>
                    <label style="display:flex; align-items:center; gap:4px;">Свет <input id="en-glow" type="color" value="${en.glowColor || '#4ade80'}" style="width:26px; height:20px; border:none; background:transparent;"></label>
                </div>
                <label style="display:flex; align-items:center; gap:6px; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:6px; font-size:11.5px; cursor:pointer;">
                    <input type="checkbox" id="en-pogo" ${en.pogoable !== false ? 'checked' : ''}> Можно отталкиваться пого
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px; font-size:11px;">
                    <label style="display:flex; align-items:center; gap:5px; background:#2e1065; border:1px solid #a855f7; color:#e9d5ff; padding:5px 7px; border-radius:6px; cursor:pointer; font-weight:700;">
                        <input type="checkbox" id="en-demon" ${en.isDemon ? 'checked' : ''}> 😈 Демон
                    </label>
                    <label style="display:flex; align-items:center; gap:5px; background:#450a0a; border:1px solid #f43f5e; color:#fecdd3; padding:5px 7px; border-radius:6px; cursor:pointer; font-weight:700;">
                        <input type="checkbox" id="en-boss" ${en.isBoss ? 'checked' : ''}> 👑 Босс
                    </label>
                </div>
                <button id="en-save-tpl" class="ed-ctrl-btn" style="width:100%; margin-bottom:8px; background:#14532d; border-color:#4ade80; color:#bbf7d0; font-weight:700;">💾 Сохранить как свой шаблон</button>
                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();
            document.getElementById('en-name').onchange = e => { pushUndo(); en.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-shape').onchange = e => { pushUndo(); en.shape = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-ai').onchange = e => { pushUndo(); en.ai = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-open-painter').onclick = () => {
                if (typeof window._openEnemyPainterStudio === 'function') {
                    window._openEnemyPainterStudio(en);
                }
            };
            bindNumberInput('ins-x', v => { pushUndo(); en.x = v; en.spawnX = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); en.y = v; en.spawnY = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); en.w = Math.max(18, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); en.h = Math.max(18, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('en-hp', v => { pushUndo(); en.maxHp = Math.max(1, v); en.hp = en.maxHp; en.dead = false; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('en-dmg', v => { pushUndo(); en.dmg = Math.max(0.5, v); saveWorldOverrides(); });
            bindNumberInput('en-spd', v => { pushUndo(); en.speed = Math.max(0.2, v); saveWorldOverrides(); });
            bindNumberInput('en-rng', v => { pushUndo(); en.patrolRange = Math.max(40, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('en-col').onchange = e => { pushUndo(); en.color = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-glow').onchange = e => { pushUndo(); en.glowColor = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-pogo').onchange = e => { pushUndo(); en.pogoable = e.target.checked; saveWorldOverrides(); };
            document.getElementById('en-demon').onchange = e => { pushUndo(); en.isDemon = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-boss').onchange = e => { pushUndo(); en.isBoss = e.target.checked; saveWorldOverrides(); renderEditor(); };
            document.getElementById('en-save-tpl').onclick = () => {
                if (typeof window.saveUserEnemyTemplate === 'function') {
                    let saved = window.saveUserEnemyTemplate({
                        tplId: 'tpl_user_' + Date.now().toString(36),
                        name: en.name || 'Мой враг',
                        ai: en.ai, shape: en.shape, hp: en.maxHp, dmg: en.dmg,
                        speed: en.speed, w: en.w, h: en.h, patrolRange: en.patrolRange,
                        color: en.color, glowColor: en.glowColor, pogoable: en.pogoable,
                        isDemon: !!en.isDemon, isBoss: !!en.isBoss,
                        customSprite: en.customSprite || null,
                        customSprite2: en.customSprite2 || null
                    });
                    ed.selectedEnemyTplId = saved.tplId;
                    refreshEnemyTemplateSelect();
                    setStatus(`⭐ Шаблон «${saved.name}» сохранён!`, '#4ade80');
                }
            };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // F) CUSTOM NPC & LORE TABLET INSPECTOR
        if (sel.kind === 'npc') {
            let n = sel.ref;
            let rw = n.rewardType || 'none';
            box.innerHTML = `
                <div style="font-weight:900; color:${n.glowColor || '#38bdf8'}; margin-bottom:6px; font-size:13px;">${n.kind === 'tablet' ? '🗿 ТАБЛИЧКА' : '🧙 NPC'}: ${(n.name || '').replace(/</g, '&lt;')}</div>
                <label style="font-size:11px; color:#94a3b8;">Имя / Заголовок:
                    <input id="npc-name" type="text" value="${(n.name || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">
                </label>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:8px;">Тип объекта:
                    <select id="npc-kind" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:5px; margin-top:2px; font-size:11.5px;">
                        <option value="npc"    ${n.kind !== 'tablet' ? 'selected' : ''}>🧙 Дружелюбный NPC (Путник)</option>
                        <option value="tablet" ${n.kind === 'tablet' ? 'selected' : ''}>🗿 Каменная Табличка (Лор)</option>
                    </select>
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                    <label style="font-size:10.5px;">X <input id="ins-x" type="number" value="${Math.round(n.x)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Y <input id="ins-y" type="number" value="${Math.round(n.y)}" class="ed-num-inp"></label>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11px;">
                    <label style="display:flex; align-items:center; gap:4px;">Цвет <input id="npc-col" type="color" value="${n.color || '#1e3a5f'}" style="width:26px; height:20px; border:none; background:transparent;"></label>
                    <label style="display:flex; align-items:center; gap:4px;">Свет/Руны <input id="npc-glow" type="color" value="${n.glowColor || '#facc15'}" style="width:26px; height:20px; border:none; background:transparent;"></label>
                </div>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:8px;">Текст диалога (каждая строка = новая реплика):
                    <textarea id="npc-dlg" rows="5" style="width:100%; background:#0b1120; border:1px solid #475569; color:#f8fafc; padding:6px; border-radius:6px; box-sizing:border-box; margin-top:3px; font-size:11.5px; resize:vertical;">${(n.dialogue || '').replace(/</g, '&lt;')}</textarea>
                </label>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:6px;">🎁 Награда после разговора:
                    <select id="npc-reward" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:5px; margin-top:2px; font-size:11.5px;">
                        <option value="none" ${rw === 'none' ? 'selected' : ''}>Нет награды</option>
                        <option value="heal" ${rw === 'heal' ? 'selected' : ''}>❤️ Полное лечение</option>
                        <option value="mask" ${rw === 'mask' ? 'selected' : ''}>🎭 +1 Макс. ОЗ (Маска)</option>
                        <option value="key"  ${rw === 'key'  ? 'selected' : ''}>🔑 Подарить Ключ</option>
                    </select>
                </label>
                ${rw === 'key' ? `
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                        <label style="font-size:10.5px;">Имя ключа <input id="npc-kname" type="text" value="${(n.rewardKeyName || 'Тайный Ключ').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                        <label style="font-size:10.5px;">ID ключа <input id="npc-kid" type="text" value="${(n.rewardKeyId || 'key_npc_1').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px; border-radius:4px; box-sizing:border-box;"></label>
                    </div>
                ` : ''}
                <div style="display:flex; gap:6px; margin-top:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();
            document.getElementById('npc-name').onchange = e => { pushUndo(); n.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('npc-kind').onchange = e => { pushUndo(); n.kind = e.target.value; saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            bindNumberInput('ins-x', v => { pushUndo(); n.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); n.y = v; saveWorldOverrides(); renderEditor(); });
            document.getElementById('npc-col').onchange = e => { pushUndo(); n.color = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('npc-glow').onchange = e => { pushUndo(); n.glowColor = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('npc-dlg').onchange = e => { pushUndo(); n.dialogue = e.target.value; saveWorldOverrides(); };
            document.getElementById('npc-reward').onchange = e => { pushUndo(); n.rewardType = e.target.value; n.rewardGiven = false; if (n.rewardType === 'key' && !n.rewardKeyId) n.rewardKeyId = 'key_' + Date.now().toString(36).slice(-4); saveWorldOverrides(); updateInspectorUI(); renderEditor(); };
            let kn = document.getElementById('npc-kname');
            if (kn) kn.onchange = e => { pushUndo(); n.rewardKeyName = e.target.value; saveWorldOverrides(); };
            let ki = document.getElementById('npc-kid');
            if (ki) ki.onchange = e => { pushUndo(); n.rewardKeyId = e.target.value.trim() || 'key_npc'; saveWorldOverrides(); };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }

        // G) WEATHER & MUSIC ATMOSPHERE ZONE INSPECTOR
        if (sel.kind === 'zone') {
            let z = sel.ref;
            let wt = z.weather || 'rain';
            let ms = z.music || 'none';
            box.innerHTML = `
                <div style="font-weight:900; color:#38bdf8; margin-bottom:6px; font-size:13px;">🌦️ ЗОНА ПОГОДЫ И МУЗЫКИ</div>
                <label style="font-size:11px; color:#94a3b8;">Название локации (баннер при входе):
                    <input id="zn-title" type="text" placeholder="Например: Мшистый Грот" value="${(z.title || '').replace(/"/g, '&quot;')}" style="width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:5px 7px; border-radius:5px; box-sizing:border-box; margin:2px 0 8px 0; font-size:11.5px;">
                </label>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:8px;">Погода в этой зоне:
                    <select id="zn-weather" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:5px; margin-top:2px; font-size:11.5px;">
                        <option value="none"   ${wt === 'none'   ? 'selected' : ''}>Без погоды</option>
                        <option value="rain"   ${wt === 'rain'   ? 'selected' : ''}>🌧️ Дождь</option>
                        <option value="snow"   ${wt === 'snow'   ? 'selected' : ''}>❄️ Снег</option>
                        <option value="ash"    ${wt === 'ash'    ? 'selected' : ''}>🔥 Пепел и искры</option>
                        <option value="leaves" ${wt === 'leaves' ? 'selected' : ''}>🍃 Падающие листья</option>
                        <option value="spores" ${wt === 'spores' ? 'selected' : ''}>✨ Светящиеся споры</option>
                        <option value="fog"    ${wt === 'fog'    ? 'selected' : ''}>🌫️ Густой туман</option>
                    </select>
                </label>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:8px;">Интенсивность: <b id="zn-int-v" style="color:#38bdf8;">${Math.round((z.intensity || 1) * 100)}%</b>
                    <input id="zn-int" type="range" min="0.2" max="1.5" step="0.1" value="${z.intensity || 1}" style="width:100%; margin-top:3px;">
                </label>
                <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:8px;">🎵 Музыка / Атмосфера:
                    <select id="zn-music" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:5px; margin-top:2px; font-size:11.5px;">
                        <option value="none"    ${ms === 'none'    ? 'selected' : ''}>Не менять музыку</option>
                        <option value="story"   ${ms === 'story'   ? 'selected' : ''}>🌲 Спокойный лес / Убежище</option>
                        <option value="boss"    ${ms === 'boss'    ? 'selected' : ''}>⚔️ Боевая / Босс</option>
                        <option value="silence" ${ms === 'silence' ? 'selected' : ''}>🔇 Тишина (только эмбиент)</option>
                    </select>
                </label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                    <label style="font-size:10.5px;">X <input id="ins-x" type="number" value="${Math.round(z.x)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Y <input id="ins-y" type="number" value="${Math.round(z.y)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Ширина <input id="ins-w" type="number" value="${Math.round(z.w)}" class="ed-num-inp"></label>
                    <label style="font-size:10.5px;">Высота <input id="ins-h" type="number" value="${Math.round(z.h)}" class="ed-num-inp"></label>
                </div>
                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();
            document.getElementById('zn-title').onchange = e => { pushUndo(); z.title = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('zn-weather').onchange = e => { pushUndo(); z.weather = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('zn-int').oninput = e => { z.intensity = parseFloat(e.target.value) || 1; document.getElementById('zn-int-v').textContent = Math.round(z.intensity * 100) + '%'; };
            document.getElementById('zn-int').onchange = e => { pushUndo(); z.intensity = parseFloat(e.target.value) || 1; saveWorldOverrides(); };
            document.getElementById('zn-music').onchange = e => { pushUndo(); z.music = e.target.value; saveWorldOverrides(); renderEditor(); };
            bindNumberInput('ins-x', v => { pushUndo(); z.x = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-y', v => { pushUndo(); z.y = v; saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-w', v => { pushUndo(); z.w = Math.max(40, v); saveWorldOverrides(); renderEditor(); });
            bindNumberInput('ins-h', v => { pushUndo(); z.h = Math.max(40, v); saveWorldOverrides(); renderEditor(); });
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
            return;
        }
    }

    function styleNumInputs() {
        document.querySelectorAll('#ed-inspector-body .ed-num-inp').forEach(el => {
            el.style.cssText = 'width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 6px; border-radius:4px; box-sizing:border-box; margin-top:2px; font-family:monospace;';
        });
    }

    function bindNumberInput(id, cb) {
        let el = document.getElementById(id);
        if (!el) return;
        el.onchange = () => { let v = parseFloat(el.value); if (!isNaN(v)) cb(v); };
    }

    function shiftSelectedGroup(dx, dy) {
        ed.selectedItems.forEach(it => {
            if (it.kind === 'platform' || it.kind === 'spike' || it.kind === 'portal' || it.kind === 'background' || it.kind === 'pickup' || it.kind === 'npc' || it.kind === 'zone') {
                it.ref.x += dx; it.ref.y += dy;
            } else if (it.kind === 'enemy') {
                it.ref.x += dx; it.ref.y += dy;
                it.ref.spawnX = it.ref.x; it.ref.spawnY = it.ref.y;
            } else if (it.kind === 'tr_a') {
                it.ref.ax += dx; it.ref.ay += dy;
            } else if (it.kind === 'tr_b') {
                it.ref.bx += dx; it.ref.by += dy;
            } else if (it.kind === 'portal_target') {
                it.ref.targetX += dx; it.ref.targetY += dy;
            } else if (it.kind === 'marker' && window.STORY_CONFIG) {
                window.STORY_CONFIG[it.ref.xKey] += dx;
                window.STORY_CONFIG[it.ref.yKey] += dy;
            } else if (it.kind === 'hero') {
                it.ref.x += dx; it.ref.y += dy; syncHeroRoomFromPos(it.ref);
            }
        });
    }

    function duplicateSelected() {
        if (ed.selectedItems.length === 0) return;
        pushUndo();
        let newSel = [];
        let plats = getLivePlatforms();
        let spikes = getLiveSpikes();
        let trs = getLiveTransitions();
        let bgs = getLiveBackgrounds();
        let pks = getLivePickups();
        let ens = getLiveEnemies();
        let npcs = getLiveNpcs();
        let zones = getLiveZones();
        let dupedTrRefs = new Set();

        ed.selectedItems.forEach(it => {
            if (it.kind === 'platform') {
                let copy = Object.assign({}, it.ref, { x: it.ref.x + 30, y: it.ref.y - 30, isEditorAdded: true });
                plats.push(copy);
                newSel.push({ kind: 'platform', ref: copy });
            } else if (it.kind === 'spike') {
                let copy = Object.assign({}, it.ref, { x: it.ref.x + 40, y: it.ref.y });
                spikes.push(copy);
                newSel.push({ kind: 'spike', ref: copy });
            } else if (it.kind === 'background') {
                let copy = Object.assign({}, it.ref, { id: 'bg_' + Date.now() + '_' + Math.floor(Math.random() * 999), x: it.ref.x + 40, y: it.ref.y + 40 });
                bgs.push(copy);
                newSel.push({ kind: 'background', ref: copy });
            } else if (it.kind === 'zone') {
                let copy = Object.assign({}, it.ref, { id: 'zn_' + Date.now() + '_' + Math.floor(Math.random() * 999), x: it.ref.x + 40, y: it.ref.y + 40 });
                zones.push(copy);
                newSel.push({ kind: 'zone', ref: copy });
            } else if (it.kind === 'npc') {
                let copy = Object.assign({}, it.ref, { id: 'npc_' + Date.now() + '_' + Math.floor(Math.random() * 999), x: it.ref.x + 40, y: it.ref.y, rewardGiven: false });
                npcs.push(copy);
                newSel.push({ kind: 'npc', ref: copy });
            } else if (it.kind === 'pickup') {
                let copy = Object.assign({}, it.ref, { id: 'pk_' + Date.now() + '_' + Math.floor(Math.random() * 999), x: it.ref.x + 36, y: it.ref.y, collected: false });
                pks.push(copy);
                newSel.push({ kind: 'pickup', ref: copy });
            } else if (it.kind === 'enemy') {
                let copy = Object.assign({}, serializeEnemy(it.ref), {
                    id: 'en_' + Date.now() + '_' + Math.floor(Math.random() * 999),
                    x: it.ref.x + 50, y: it.ref.y, spawnX: it.ref.x + 50, spawnY: it.ref.y,
                    hp: it.ref.maxHp || 3, dead: false, projectiles: []
                });
                ens.push(copy);
                newSel.push({ kind: 'enemy', ref: copy });
            } else if ((it.kind === 'tr_a' || it.kind === 'tr_b') && !dupedTrRefs.has(it.ref)) {
                dupedTrRefs.add(it.ref);
                let copy = Object.assign({}, it.ref, {
                    id: 'tr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
                    ax: it.ref.ax + 40, ay: it.ref.ay - 30,
                    bx: it.ref.bx + 40, by: it.ref.by - 30
                });
                trs.push(copy);
                newSel.push({ kind: 'tr_a', ref: copy });
            } else if (it.kind === 'portal' && !dupedTrRefs.has(it.ref)) {
                dupedTrRefs.add(it.ref);
                let copy = Object.assign({}, it.ref, {
                    id: 'pt_' + Date.now() + '_' + Math.floor(Math.random() * 999),
                    x: it.ref.x + 40, y: it.ref.y - 30
                });
                trs.push(copy);
                newSel.push({ kind: 'portal', ref: copy });
            }
        });

        if (newSel.length > 0) {
            ed.selectedItems = newSel;
            saveWorldOverrides();
            updateInspectorUI();
            renderEditor();
            setStatus(`📋 Продублировано объектов: ${newSel.length}`, '#38bdf8');
        }
    }

    function deleteSelected() {
        if (ed.selectedItems.length === 0) return;
        let deletables = ed.selectedItems.filter(it => ['platform', 'spike', 'tr_a', 'tr_b', 'portal', 'background', 'pickup', 'enemy', 'npc', 'zone'].includes(it.kind));
        if (deletables.length === 0) return;

        pushUndo();
        let plats = getLivePlatforms();
        let spikes = getLiveSpikes();
        let trs = getLiveTransitions();
        let bgs = getLiveBackgrounds();
        let pks = getLivePickups();
        let ens = getLiveEnemies();
        let npcs = getLiveNpcs();
        let zones = getLiveZones();

        deletables.forEach(it => {
            if (it.kind === 'platform') { let idx = plats.indexOf(it.ref); if (idx >= 0) plats.splice(idx, 1); }
            else if (it.kind === 'spike') { let idx = spikes.indexOf(it.ref); if (idx >= 0) spikes.splice(idx, 1); }
            else if (it.kind === 'background') { let idx = bgs.indexOf(it.ref); if (idx >= 0) bgs.splice(idx, 1); }
            else if (it.kind === 'pickup') { let idx = pks.indexOf(it.ref); if (idx >= 0) pks.splice(idx, 1); }
            else if (it.kind === 'enemy') { let idx = ens.indexOf(it.ref); if (idx >= 0) ens.splice(idx, 1); }
            else if (it.kind === 'npc') { let idx = npcs.indexOf(it.ref); if (idx >= 0) npcs.splice(idx, 1); }
            else if (it.kind === 'zone') { let idx = zones.indexOf(it.ref); if (idx >= 0) zones.splice(idx, 1); }
            else { let idx = trs.indexOf(it.ref); if (idx >= 0) trs.splice(idx, 1); }
        });

        ed.selectedItems = [];
        saveWorldOverrides();
        updateInspectorUI();
        renderEditor();
        setStatus(`🗑️ Удалено объектов: ${deletables.length}`, '#f87171');
    }

    function syncHeroRoomFromPos(p) {
        if (!window.storyState) return;
        let rn = detectRoomNumberAt(p.x, p.y);
        window.storyState.currentRoom = rn === 0 ? 1 : rn;
        p.lastSafeX = p.x; p.lastSafeY = p.y;
    }

    // =========================================================================
    // 9. EVENTS
    // =========================================================================
    function setupEventListeners() {
        let cv = document.getElementById('editorCanvas');
        let container = document.getElementById('ed-canvas-container');

        document.getElementById('tool-select').onclick = () => setTool('select');
        document.getElementById('tool-marquee').onclick = () => setTool('marquee');
        document.getElementById('tool-draw').onclick = () => setTool('draw');
        document.getElementById('tool-teleport').onclick = () => setTool('teleport');
        document.getElementById('tool-erase').onclick = () => setTool('erase');

        document.getElementById('ed-btn-undo').onclick = undo;
        document.getElementById('ed-btn-redo').onclick = redo;
        document.getElementById('ed-btn-zoom-in').onclick = () => changeZoom(1.2);
        document.getElementById('ed-btn-zoom-out').onclick = () => changeZoom(1 / 1.2);
        document.getElementById('ed-btn-reset').onclick = resetWorldToOriginal;
        document.getElementById('ed-btn-export').onclick = openExportModal;
        let approveBtn = document.getElementById('ed-btn-approve-official');
        if (approveBtn) approveBtn.onclick = approveCurrentMapToOfficial;
        document.getElementById('ed-btn-test').onclick = launchLivePlaytest;
        document.getElementById('ed-btn-close').onclick = closeMapEditor;
        document.getElementById('ed-btn-focus-hero').onclick = focusOnHero;
        let resetMireBtn = document.getElementById('ed-btn-reset-mire-boss');
        if (resetMireBtn) {
            resetMireBtn.onclick = () => {
                if (!window.storyState) {
                    setStatus('⚠️ Запустите Сюжетный режим, чтобы сбросить Босса Топи', '#f59e0b');
                    return;
                }
                if (!confirm('Сбросить Босса Топи (Теневой Ловчий), Незнакомца и Свиток Хила, чтобы переиграть этот участок сюжета? (Остальной прогресс и карта сохранятся!)')) return;
                let ss = window.storyState;
                ss.mireBossDefeated = false;
                ss.mireBossTriggered = false;
                ss.mireBoss = null;
                ss.mireBossFighters = [];
                ss.mirePurified = false;
                ss.mireScrollHealDropped = false;
                ss.healUnlocked = false;
                ss.healMaster = null;
                ss.healRitualStage = 'IDLE';
                ss.healRitualTimer = 0;
                ss.spokeToStranger = false;
                ss.mireLockUnlocked = false;
                if (typeof window.syncAllStoryPlayersQi === 'function') window.syncAllStoryPlayersQi(false);
                if (Array.isArray(ss.backpack)) {
                    ss.backpack = ss.backpack.filter(it => it && it.id !== 'scroll_heal');
                }
                if (Array.isArray(window.storyPlatforms)) {
                    for (let pf of window.storyPlatforms) {
                        if (pf && pf.isMireHoleBlock) pf.solid = true;
                    }
                }
                if (typeof window.stopMireBossMusic === 'function') window.stopMireBossMusic();
                if (typeof window.autoSaveStoryProgress === 'function') window.autoSaveStoryProgress();
                setStatus('🔁 Босс Топи, Незнакомец и Свиток Хила сброшены — можно переиграть!', '#fb7185');
            };
        }

        document.getElementById('ed-snap-select').onchange = e => { ed.snap = parseInt(e.target.value, 10) || 1; };
        document.getElementById('ed-draw-color-picker').onchange = e => { ed.customDrawColor = e.target.value; };
        let tplSel = document.getElementById('ed-enemy-tpl-select');
        if (tplSel) {
            tplSel.onchange = e => {
                ed.selectedEnemyTplId = e.target.value;
                ed.drawPreset = 'enemy_place';
                document.querySelectorAll('.ed-pal-btn').forEach(x => x.classList.toggle('active', x.dataset.presetId === 'enemy_place'));
                setTool('draw');
            };
        }

        // =====================================================================
        // INTERACTIVE 64x64 ENEMY SPRITE PAINTER & CREATOR STUDIO (v95.0)
        // =====================================================================
        const paintCv = document.getElementById('ec-paint-canvas');
        const paintCtx = paintCv ? paintCv.getContext('2d', { willReadFrequently: true }) : null;
        const painter = {
            tool: 'brush', // 'brush' | 'eraser' | 'fill' | 'pick'
            color: '#f8fafc',
            size: 3,
            symX: false,
            activeFrame: 0, // 0 or 1
            frames: [null, null], // ImageData snapshots for Frame 1 & Frame 2
            undoStacks: [[], []],
            drawing: false,
            lastX: -1,
            lastY: -1,
            editingEnemy: null, // if non-null, saving updates this existing placed enemy!
            previewTimer: null
        };

        const SILKSONG_SWATCHES = [
            '#f8fafc', '#cbd5e1', '#64748b', '#0f172a',
            '#020617', '#ef4444', '#f97316', '#facc15',
            '#4ade80', '#15803d', '#22d3ee', '#3b82f6',
            '#a855f7', '#ec4899', '#78350f', '#fde68a'
        ];

        function isCanvasEmpty(cvEl) {
            if (!cvEl) return true;
            let c = cvEl.getContext('2d', { willReadFrequently: true });
            let d = c.getImageData(0, 0, cvEl.width, cvEl.height).data;
            for (let i = 3; i < d.length; i += 4) {
                if (d[i] > 5) return false;
            }
            return true;
        }

        function exportFrameDataUrl(frameIdx) {
            if (!paintCv || !paintCtx) return null;
            // Save currently visible frame first
            painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
            let imgData = painter.frames[frameIdx];
            if (!imgData) return null;
            let hasPixels = false;
            for (let i = 3; i < imgData.data.length; i += 4) {
                if (imgData.data[i] > 5) { hasPixels = true; break; }
            }
            if (!hasPixels) return null;
            let tmp = document.createElement('canvas');
            tmp.width = 64; tmp.height = 64;
            tmp.getContext('2d').putImageData(imgData, 0, 0);
            return tmp.toDataURL('image/png');
        }

        function loadDataUrlIntoFrame(frameIdx, dataUrl, cb) {
            if (!dataUrl) {
                painter.frames[frameIdx] = paintCtx ? paintCtx.createImageData(64, 64) : null;
                if (frameIdx === painter.activeFrame && paintCtx) paintCtx.clearRect(0, 0, 64, 64);
                if (cb) cb();
                return;
            }
            let img = new Image();
            img.onload = () => {
                let tmp = document.createElement('canvas');
                tmp.width = 64; tmp.height = 64;
                let tc = tmp.getContext('2d', { willReadFrequently: true });
                tc.imageSmoothingEnabled = false;
                tc.clearRect(0, 0, 64, 64);
                tc.drawImage(img, 0, 0, 64, 64);
                painter.frames[frameIdx] = tc.getImageData(0, 0, 64, 64);
                if (frameIdx === painter.activeFrame && paintCtx) {
                    paintCtx.putImageData(painter.frames[frameIdx], 0, 0);
                }
                if (cb) cb();
            };
            img.src = dataUrl;
        }

        function pushPaintUndo() {
            if (!paintCtx) return;
            let stack = painter.undoStacks[painter.activeFrame];
            stack.push(paintCtx.getImageData(0, 0, 64, 64));
            if (stack.length > 22) stack.shift();
        }

        function hexToRgbArr(hex) {
            let h = (hex || '#ffffff').replace('#', '');
            if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
            let n = parseInt(h, 16) || 0;
            return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }

        function rgbToHex(r, g, b) {
            return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
        }

        function paintDotAt(x, y) {
            if (!paintCtx) return;
            let r = painter.size;
            let half = Math.floor(r / 2);
            const applyAt = (px, py) => {
                if (painter.tool === 'eraser') {
                    paintCtx.clearRect(px - half, py - half, r, r);
                } else {
                    paintCtx.fillStyle = painter.color;
                    if (r <= 2) {
                        paintCtx.fillRect(px - half, py - half, r, r);
                    } else {
                        paintCtx.beginPath();
                        paintCtx.arc(px + 0.5, py + 0.5, r * 0.5, 0, Math.PI * 2);
                        paintCtx.fill();
                    }
                }
            };
            applyAt(x, y);
            if (painter.symX) applyAt(63 - x, y);
        }

        function paintLine(x0, y0, x1, y1) {
            let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
            let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
            let err = dx - dy;
            while (true) {
                paintDotAt(x0, y0);
                if (x0 === x1 && y0 === y1) break;
                let e2 = 2 * err;
                if (e2 > -dy) { err -= dy; x0 += sx; }
                if (e2 < dx)  { err += dx; y0 += sy; }
            }
        }

        function paintFloodFill(sx, sy) {
            if (!paintCtx || sx < 0 || sx >= 64 || sy < 0 || sy >= 64) return;
            let img = paintCtx.getImageData(0, 0, 64, 64);
            let d = img.data;
            let startIdx = (sy * 64 + sx) * 4;
            let sr = d[startIdx], sg = d[startIdx + 1], sb = d[startIdx + 2], sa = d[startIdx + 3];
            let [fr, fg, fb] = hexToRgbArr(painter.color);
            let fa = 255;
            if (sr === fr && sg === fg && sb === fb && sa === fa) return;

            let stack = [[sx, sy]];
            let visited = new Uint8Array(64 * 64);
            while (stack.length > 0) {
                let [cx, cy] = stack.pop();
                if (cx < 0 || cx >= 64 || cy < 0 || cy >= 64) continue;
                let pos = cy * 64 + cx;
                if (visited[pos]) continue;
                let idx = pos * 4;
                if (Math.abs(d[idx] - sr) > 18 || Math.abs(d[idx + 1] - sg) > 18 || Math.abs(d[idx + 2] - sb) > 18 || Math.abs(d[idx + 3] - sa) > 18) continue;
                visited[pos] = 1;
                d[idx] = fr; d[idx + 1] = fg; d[idx + 2] = fb; d[idx + 3] = fa;
                stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
            }
            paintCtx.putImageData(img, 0, 0);
        }

        function updatePainterToolButtons() {
            const tools = {
                brush: 'ec-tool-brush',
                eraser: 'ec-tool-eraser',
                fill: 'ec-tool-fill',
                pick: 'ec-tool-pick'
            };
            Object.keys(tools).forEach(k => {
                let b = document.getElementById(tools[k]);
                if (!b) return;
                let active = (painter.tool === k);
                b.style.background = active ? '#0284c7' : '';
                b.style.borderColor = active ? '#38bdf8' : '';
                b.style.color = active ? '#fff' : '';
                b.style.fontWeight = active ? '800' : '';
            });
        }

        function switchPainterFrame(nextIdx) {
            if (!paintCtx) return;
            painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
            painter.activeFrame = nextIdx;
            if (painter.frames[nextIdx]) {
                paintCtx.putImageData(painter.frames[nextIdx], 0, 0);
            } else {
                paintCtx.clearRect(0, 0, 64, 64);
                painter.frames[nextIdx] = paintCtx.getImageData(0, 0, 64, 64);
            }
            let b1 = document.getElementById('ec-frame-1');
            let b2 = document.getElementById('ec-frame-2');
            if (b1) {
                b1.style.background = nextIdx === 0 ? '#14532d' : '';
                b1.style.borderColor = nextIdx === 0 ? '#4ade80' : '';
                b1.style.color = nextIdx === 0 ? '#fff' : '';
            }
            if (b2) {
                b2.style.background = nextIdx === 1 ? '#14532d' : '';
                b2.style.borderColor = nextIdx === 1 ? '#4ade80' : '';
                b2.style.color = nextIdx === 1 ? '#fff' : '';
            }
        }

        // Populate quick color swatches
        let swatchWrap = document.getElementById('ec-swatches');
        if (swatchWrap) {
            swatchWrap.innerHTML = '';
            SILKSONG_SWATCHES.forEach(col => {
                let sw = document.createElement('button');
                sw.type = 'button';
                sw.style.cssText = `width: 100%; height: 14px; border-radius: 3px; border: 1px solid #475569; background: ${col}; cursor: pointer; padding: 0;`;
                sw.title = col;
                sw.onclick = () => {
                    painter.color = col;
                    let colInp = document.getElementById('ec-paint-color');
                    if (colInp) colInp.value = col;
                    if (painter.tool === 'eraser' || painter.tool === 'pick') {
                        painter.tool = 'brush';
                        updatePainterToolButtons();
                    }
                };
                swatchWrap.appendChild(sw);
            });
        }

        let paintColorInp = document.getElementById('ec-paint-color');
        if (paintColorInp) {
            paintColorInp.oninput = e => {
                painter.color = e.target.value;
                if (painter.tool === 'eraser' || painter.tool === 'pick') {
                    painter.tool = 'brush';
                    updatePainterToolButtons();
                }
            };
        }
        let brushSizeInp = document.getElementById('ec-brush-size');
        if (brushSizeInp) {
            brushSizeInp.oninput = e => {
                painter.size = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 3));
                let v = document.getElementById('ec-brush-size-val');
                if (v) v.textContent = painter.size;
            };
        }
        let symXInp = document.getElementById('ec-sym-x');
        if (symXInp) {
            symXInp.onchange = e => {
                painter.symX = !!e.target.checked;
                let g = document.getElementById('ec-sym-guide');
                if (g) g.style.display = painter.symX ? 'block' : 'none';
            };
        }

        const bindPaintTool = (id, t) => {
            let b = document.getElementById(id);
            if (b) b.onclick = () => { painter.tool = t; updatePainterToolButtons(); };
        };
        bindPaintTool('ec-tool-brush', 'brush');
        bindPaintTool('ec-tool-eraser', 'eraser');
        bindPaintTool('ec-tool-fill', 'fill');
        bindPaintTool('ec-tool-pick', 'pick');

        let f1Btn = document.getElementById('ec-frame-1');
        let f2Btn = document.getElementById('ec-frame-2');
        let cp12Btn = document.getElementById('ec-copy-f1-f2');
        if (f1Btn) f1Btn.onclick = () => switchPainterFrame(0);
        if (f2Btn) f2Btn.onclick = () => switchPainterFrame(1);
        if (cp12Btn) cp12Btn.onclick = () => {
            if (!paintCtx) return;
            painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
            let src = painter.frames[0];
            if (src) {
                painter.frames[1] = new ImageData(new Uint8ClampedArray(src.data), 64, 64);
                switchPainterFrame(1);
                renderEnemyCreatorPreview();
            }
        };

        let pUndoBtn = document.getElementById('ec-paint-undo');
        if (pUndoBtn) pUndoBtn.onclick = () => {
            if (!paintCtx) return;
            let st = painter.undoStacks[painter.activeFrame];
            if (st.length > 0) {
                let prev = st.pop();
                paintCtx.putImageData(prev, 0, 0);
                painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
                renderEnemyCreatorPreview();
            }
        };
        let pFlipBtn = document.getElementById('ec-paint-flip');
        if (pFlipBtn) pFlipBtn.onclick = () => {
            if (!paintCtx) return;
            pushPaintUndo();
            let tmp = document.createElement('canvas');
            tmp.width = 64; tmp.height = 64;
            tmp.getContext('2d').drawImage(paintCv, 0, 0);
            paintCtx.clearRect(0, 0, 64, 64);
            paintCtx.save();
            paintCtx.translate(64, 0);
            paintCtx.scale(-1, 1);
            paintCtx.drawImage(tmp, 0, 0);
            paintCtx.restore();
            painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
            renderEnemyCreatorPreview();
        };
        let pClearBtn = document.getElementById('ec-paint-clear');
        if (pClearBtn) pClearBtn.onclick = () => {
            if (!paintCtx) return;
            pushPaintUndo();
            paintCtx.clearRect(0, 0, 64, 64);
            painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
            renderEnemyCreatorPreview();
        };
        let pUploadInp = document.getElementById('ec-paint-upload');
        if (pUploadInp) pUploadInp.onchange = e => {
            let file = e.target.files && e.target.files[0];
            if (!file || !paintCtx) return;
            let reader = new FileReader();
            reader.onload = ev => {
                pushPaintUndo();
                loadDataUrlIntoFrame(painter.activeFrame, ev.target.result, () => {
                    let sh = document.getElementById('ec-shape');
                    if (sh) sh.value = 'custom';
                    renderEnemyCreatorPreview();
                });
            };
            reader.readAsDataURL(file);
            e.target.value = '';
        };

        // Pointer events on 64x64 sprite painter canvas
        if (paintCv && paintCtx) {
            const getPaintCoords = (e) => {
                let rect = paintCv.getBoundingClientRect();
                let cx = Math.floor(((e.clientX - rect.left) / rect.width) * 64);
                let cy = Math.floor(((e.clientY - rect.top) / rect.height) * 64);
                return [Math.max(0, Math.min(63, cx)), Math.max(0, Math.min(63, cy))];
            };
            paintCv.addEventListener('pointerdown', e => {
                e.preventDefault();
                paintCv.setPointerCapture(e.pointerId);
                let [px, py] = getPaintCoords(e);
                if (painter.tool === 'pick') {
                    let pix = paintCtx.getImageData(px, py, 1, 1).data;
                    if (pix[3] > 0) {
                        painter.color = rgbToHex(pix[0], pix[1], pix[2]);
                        let ci = document.getElementById('ec-paint-color');
                        if (ci) ci.value = painter.color;
                        painter.tool = 'brush';
                        updatePainterToolButtons();
                    }
                    return;
                }
                pushPaintUndo();
                let sh = document.getElementById('ec-shape');
                if (sh && sh.value !== 'custom') sh.value = 'custom';

                if (painter.tool === 'fill') {
                    paintFloodFill(px, py);
                    if (painter.symX) paintFloodFill(63 - px, py);
                    painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
                    renderEnemyCreatorPreview();
                    return;
                }
                painter.drawing = true;
                painter.lastX = px;
                painter.lastY = py;
                paintDotAt(px, py);
                painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
                renderEnemyCreatorPreview();
            });
            paintCv.addEventListener('pointermove', e => {
                if (!painter.drawing) return;
                e.preventDefault();
                let [px, py] = getPaintCoords(e);
                paintLine(painter.lastX, painter.lastY, px, py);
                painter.lastX = px;
                painter.lastY = py;
                painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
                renderEnemyCreatorPreview();
            });
            const stopPaint = () => {
                if (!painter.drawing) return;
                painter.drawing = false;
                painter.frames[painter.activeFrame] = paintCtx.getImageData(0, 0, 64, 64);
                renderEnemyCreatorPreview();
            };
            paintCv.addEventListener('pointerup', stopPaint);
            paintCv.addEventListener('pointercancel', stopPaint);
        }

        // Enemy Creator Modal Live Animated Preview & Save
        let cachedPreviewSprite1 = null;
        let cachedPreviewSprite2 = null;
        const renderEnemyCreatorPreview = () => {
            let pcv = document.getElementById('ed-enemy-preview-canvas');
            if (!pcv) return;
            let pctx = pcv.getContext('2d');
            pctx.clearRect(0, 0, pcv.width, pcv.height);
            let w = Math.min(76, Math.max(18, parseFloat(document.getElementById('ec-w').value) || 44));
            let h = Math.min(72, Math.max(18, parseFloat(document.getElementById('ec-h').value) || 44));
            cachedPreviewSprite1 = exportFrameDataUrl(0);
            cachedPreviewSprite2 = exportFrameDataUrl(1);
            let mock = {
                x: (pcv.width - w) / 2, y: (pcv.height - h) / 2, w, h,
                shape: document.getElementById('ec-shape').value,
                ai: document.getElementById('ec-ai').value,
                color: document.getElementById('ec-color').value,
                glowColor: document.getElementById('ec-glow').value,
                customSprite: cachedPreviewSprite1,
                customSprite2: cachedPreviewSprite2,
                dir: 1, hitTimer: 0, phase: 0
            };
            if (typeof window.drawCustomEnemySprite === 'function') {
                window.drawCustomEnemySprite(pctx, mock, Date.now());
            }
        };

        // Keep live animation preview ticking softly while studio modal is open
        setInterval(() => {
            let modal = document.getElementById('ed-modal-enemy-creator');
            if (!modal || modal.style.display === 'none') return;
            let pcv = document.getElementById('ed-enemy-preview-canvas');
            if (!pcv) return;
            let pctx = pcv.getContext('2d');
            pctx.clearRect(0, 0, pcv.width, pcv.height);
            let w = Math.min(76, Math.max(18, parseFloat(document.getElementById('ec-w').value) || 44));
            let h = Math.min(72, Math.max(18, parseFloat(document.getElementById('ec-h').value) || 44));
            let mock = {
                x: (pcv.width - w) / 2, y: (pcv.height - h) / 2, w, h,
                shape: document.getElementById('ec-shape').value,
                ai: document.getElementById('ec-ai').value,
                color: document.getElementById('ec-color').value,
                glowColor: document.getElementById('ec-glow').value,
                customSprite: cachedPreviewSprite1,
                customSprite2: cachedPreviewSprite2,
                dir: 1, hitTimer: 0, phase: 0
            };
            if (typeof window.drawCustomEnemySprite === 'function') {
                window.drawCustomEnemySprite(pctx, mock, Date.now());
            }
        }, 80);

        function openEnemyPainterStudio(existingEnemy) {
            let modal = document.getElementById('ed-modal-enemy-creator');
            let titleEl = document.getElementById('ec-modal-title');
            let saveBtn = document.getElementById('ec-btn-save-place');
            painter.editingEnemy = existingEnemy || null;
            painter.undoStacks = [[], []];
            painter.activeFrame = 0;

            if (existingEnemy) {
                if (titleEl) titleEl.textContent = '🎨 РЕДАКТИРОВАНИЕ ВРАГА: ' + (existingEnemy.name || 'Монстр');
                if (saveBtn) saveBtn.textContent = '✅ Применить рисунок и настройки к врагу';
                document.getElementById('ec-name').value = existingEnemy.name || 'Монстр';
                document.getElementById('ec-shape').value = existingEnemy.customSprite ? 'custom' : (existingEnemy.shape || 'custom');
                document.getElementById('ec-ai').value = existingEnemy.ai || 'patrol';
                document.getElementById('ec-hp').value = existingEnemy.maxHp || 4;
                document.getElementById('ec-dmg').value = existingEnemy.dmg || 1;
                document.getElementById('ec-spd').value = existingEnemy.speed || 1.8;
                document.getElementById('ec-w').value = existingEnemy.w || 44;
                document.getElementById('ec-h').value = existingEnemy.h || 44;
                document.getElementById('ec-range').value = existingEnemy.patrolRange || 180;
                document.getElementById('ec-color').value = existingEnemy.color || '#1e1b4b';
                document.getElementById('ec-glow').value = existingEnemy.glowColor || '#4ade80';
                document.getElementById('ec-pogo').checked = existingEnemy.pogoable !== false;
                let ecDem = document.getElementById('ec-demon');
                if (ecDem) ecDem.checked = !!existingEnemy.isDemon;
                let ecBos = document.getElementById('ec-boss');
                if (ecBos) ecBos.checked = !!existingEnemy.isBoss;
                loadDataUrlIntoFrame(0, existingEnemy.customSprite || null, () => {
                    loadDataUrlIntoFrame(1, existingEnemy.customSprite2 || null, () => {
                        switchPainterFrame(0);
                        renderEnemyCreatorPreview();
                    });
                });
            } else {
                if (titleEl) titleEl.textContent = '🎨 СТУДИЯ РИСОВАНИЯ И СОЗДАНИЯ ВРАГОВ';
                if (saveBtn) saveBtn.textContent = '✅ Сохранить и поставить на карту';
                document.getElementById('ec-shape').value = 'custom';
                let ecDem = document.getElementById('ec-demon');
                if (ecDem) ecDem.checked = false;
                let ecBos = document.getElementById('ec-boss');
                if (ecBos) ecBos.checked = false;
                if (paintCtx && !painter.frames[0]) {
                    paintCtx.clearRect(0, 0, 64, 64);
                    painter.frames[0] = paintCtx.getImageData(0, 0, 64, 64);
                    painter.frames[1] = paintCtx.createImageData(64, 64);
                }
                switchPainterFrame(0);
                renderEnemyCreatorPreview();
            }
            updatePainterToolButtons();
            modal.style.display = 'flex';
        }
        window._openEnemyPainterStudio = openEnemyPainterStudio;

        document.getElementById('ed-btn-enemy-creator').onclick = () => openEnemyPainterStudio(null);
        ['ec-shape', 'ec-ai', 'ec-color', 'ec-glow', 'ec-w', 'ec-h'].forEach(id => {
            let inp = document.getElementById(id);
            if (inp) inp.oninput = renderEnemyCreatorPreview;
        });
        document.getElementById('ec-btn-save-place').onclick = () => {
            let sprite1 = exportFrameDataUrl(0);
            let sprite2 = exportFrameDataUrl(1);
            let chosenShape = document.getElementById('ec-shape').value;
            if (chosenShape === 'custom' && !sprite1) {
                alert('🎨 Нарисуй что-нибудь на холсте слева (или выбери готовую форму в списке «Форма / Вид»)!');
                return;
            }
            let ecDemEl = document.getElementById('ec-demon');
            let ecBosEl = document.getElementById('ec-boss');
            let payload = {
                name: (document.getElementById('ec-name').value || 'Мой Монстр').trim(),
                shape: sprite1 ? chosenShape : (chosenShape === 'custom' ? 'crawler' : chosenShape),
                ai: document.getElementById('ec-ai').value,
                hp: Math.max(1, parseFloat(document.getElementById('ec-hp').value) || 4),
                dmg: Math.max(0.5, parseFloat(document.getElementById('ec-dmg').value) || 1),
                speed: Math.max(0.2, parseFloat(document.getElementById('ec-spd').value) || 1.8),
                w: Math.max(18, parseFloat(document.getElementById('ec-w').value) || 44),
                h: Math.max(18, parseFloat(document.getElementById('ec-h').value) || 44),
                patrolRange: Math.max(40, parseFloat(document.getElementById('ec-range').value) || 180),
                color: document.getElementById('ec-color').value,
                glowColor: document.getElementById('ec-glow').value,
                pogoable: document.getElementById('ec-pogo').checked,
                isDemon: !!(ecDemEl && ecDemEl.checked),
                isBoss: !!(ecBosEl && ecBosEl.checked),
                customSprite: (chosenShape === 'custom' && sprite1) ? sprite1 : null,
                customSprite2: (chosenShape === 'custom' && sprite1 && sprite2) ? sprite2 : null
            };

            if (painter.editingEnemy) {
                // Live update the existing placed enemy!
                pushUndo();
                let en = painter.editingEnemy;
                en.name = payload.name;
                en.shape = payload.shape;
                en.ai = payload.ai;
                en.maxHp = payload.hp;
                en.hp = payload.hp;
                en.dead = false;
                en.dmg = payload.dmg;
                en.speed = payload.speed;
                en.w = payload.w;
                en.h = payload.h;
                en.patrolRange = payload.patrolRange;
                en.color = payload.color;
                en.glowColor = payload.glowColor;
                en.pogoable = payload.pogoable;
                en.isDemon = payload.isDemon;
                en.isBoss = payload.isBoss;
                en.customSprite = payload.customSprite;
                en.customSprite2 = payload.customSprite2;
                saveWorldOverrides();
                updateInspectorUI();
                renderEditor();
                document.getElementById('ed-modal-enemy-creator').style.display = 'none';
                setStatus(`🎨 Враг «${en.name}» обновлён!`, '#4ade80');
                return;
            }

            if (typeof window.saveUserEnemyTemplate !== 'function') return;
            let tpl = Object.assign({ tplId: 'tpl_user_' + Date.now().toString(36) }, payload);
            let saved = window.saveUserEnemyTemplate(tpl);
            ed.selectedEnemyTplId = saved.tplId;
            refreshEnemyTemplateSelect();
            ed.drawPreset = 'enemy_place';
            document.querySelectorAll('.ed-pal-btn').forEach(x => x.classList.toggle('active', x.dataset.presetId === 'enemy_place'));
            setTool('draw');
            document.getElementById('ed-modal-enemy-creator').style.display = 'none';
            setStatus(`🎨 Враг «${saved.name}» готов! Кликни по карте, чтобы поставить его.`, '#4ade80');
        };

        document.getElementById('ed-btn-copy-all').onclick = () => {
            let note = document.getElementById('ed-note-input').value.trim();
            let json = document.getElementById('ed-json-output').value.trim();
            let text = `[ПРАВКИ КАРТЫ И ОБЪЕКТОВ v92.1]\nЗаметка: ${note || '(нет заметок)'}\n\nКод карты:\n${json}`;
            navigator.clipboard.writeText(text).then(() => {
                alert('✅ Скопировано! Вставь это сообщение в чат.');
                document.getElementById('ed-modal-export').style.display = 'none';
            });
        };

        window.addEventListener('resize', () => { if (ed.active) resizeCanvas(); });
        cv.addEventListener('contextmenu', e => e.preventDefault());

        cv.addEventListener('mousedown', e => {
            let w = screenToWorld(e.clientX, e.clientY);

            // Pan
            if (e.button === 1 || e.button === 2 || (e.button === 0 && ed.spaceDown)) {
                ed.dragMode = 'pan';
                ed.dragStartScreen = { x: e.clientX, y: e.clientY };
                ed.origRect = { camX: ed.camX, camY: ed.camY };
                cv.style.cursor = 'grabbing';
                return;
            }
            if (e.button !== 0) return;

            // Pick Point Mode (Portal target OR Transition side A/B placement)
            if (ed.tool === 'pick_point' && ed.pickContext) {
                pushUndo();
                let { mode, ref } = ed.pickContext;
                let wx = snapVal(w.x), wy = snapVal(w.y);
                let rn = detectRoomNumberAt(wx, wy);

                if (mode === 'portal_target') {
                    ref.targetX = wx; ref.targetY = wy;
                    if (rn > 0) ref.targetRoom = rn;
                    ed.selectedItems = [{ kind: 'portal', ref }];
                    setStatus(`🎯 Выход портала установлен в (${wx}, ${wy})`, '#4ade80');
                } else if (mode === 'place_side_a') {
                    ref.ax = wx - Math.round(ref.aw / 2);
                    ref.ay = wy - Math.round(ref.ah / 2);
                    ref.roomA = rn;
                    ed.selectedItems = [{ kind: 'tr_a', ref }];
                    setStatus(`🟦 Сторона A переставлена в (${ref.ax}, ${ref.ay})`, '#38bdf8');
                } else if (mode === 'place_side_b') {
                    ref.bx = wx - Math.round(ref.bw / 2);
                    ref.by = wy - Math.round(ref.bh / 2);
                    ref.roomB = rn;
                    ed.selectedItems = [{ kind: 'tr_b', ref }];
                    setStatus(`🟩 Сторона B переставлена в (${ref.bx}, ${ref.by})`, '#34d399');
                }
                saveWorldOverrides();
                setTool('select');
                updateInspectorUI();
                renderEditor();
                return;
            }

            if (ed.tool === 'teleport') { teleportHeroTo(snapVal(w.x), snapVal(w.y)); return; }

            if (ed.tool === 'erase') {
                let hit = hitTestObject(w.x, w.y);
                if (hit && ['platform', 'spike', 'tr_a', 'tr_b', 'portal', 'background', 'pickup', 'enemy'].includes(hit.kind)) {
                    ed.selectedItems = [hit];
                    deleteSelected();
                }
                return;
            }

            if (ed.tool === 'draw') {
                let sx = snapVal(w.x), sy = snapVal(w.y);
                let preset = DRAW_PRESETS.find(p => p.id === ed.drawPreset) || DRAW_PRESETS[0];

                // Instant 1-click placement for Keys, HP Hearts, Masks & Enemies!
                if (preset.isPickup) {
                    pushUndo();
                    let k = preset.pickupKind;
                    let pk = {
                        id: 'pk_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999),
                        kind: k,
                        x: sx, y: sy,
                        name: k === 'key' ? 'Золотой Ключ'
                            : (k === 'mask' ? 'Маска Жизни'
                            : (k === 'bench_fire' ? 'Лавочка с костром'
                            : (k === 'bench_nofire' ? 'Лавочка без костра' : 'Сердце ОЗ'))),
                        keyId: k === 'key' ? ('key_' + Date.now().toString(36).slice(-4)) : undefined,
                        amount: k === 'mask' ? 1 : 2,
                        respawnOnBench: k === 'hp',
                        color: preset.color,
                        collected: false
                    };
                    getLivePickups().push(pk);
                    ed.selectedItems = [{ kind: 'pickup', ref: pk }];
                    saveWorldOverrides();
                    updateInspectorUI();
                    renderEditor();
                    setStatus(`${preset.icon} Поставлено: ${pk.name}`, preset.color);
                    return;
                }
                if (preset.isEnemy) {
                    pushUndo();
                    let tpls = window.CUSTOM_ENEMY_TEMPLATES || [];
                    let tpl = tpls.find(t => t.tplId === ed.selectedEnemyTplId) || tpls[0];
                    let en = (typeof window.createEnemyFromTemplate === 'function')
                        ? window.createEnemyFromTemplate(tpl, sx - ((tpl && tpl.w) || 36) / 2, sy - ((tpl && tpl.h) || 28) / 2)
                        : { id: 'en_' + Date.now(), name: 'Враг', ai: 'patrol', shape: 'crawler', x: sx, y: sy, spawnX: sx, spawnY: sy, w: 36, h: 28, hp: 3, maxHp: 3, dmg: 1, speed: 1.5, patrolRange: 180, color: '#15803d', glowColor: '#4ade80', pogoable: true, projectiles: [] };
                    getLiveEnemies().push(en);
                    ed.selectedItems = [{ kind: 'enemy', ref: en }];
                    saveWorldOverrides();
                    updateInspectorUI();
                    renderEditor();
                    setStatus(`👾 Поставлен враг: ${en.name} (${en.maxHp} HP)`, en.glowColor || '#4ade80');
                    return;
                }

                if (preset.isNpc) {
                    pushUndo();
                    let isTab = (preset.npcKind === 'tablet');
                    let npc = {
                        id: 'npc_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999),
                        kind: isTab ? 'tablet' : 'npc',
                        name: isTab ? 'Древняя Скрижаль' : 'Загадочный Путник',
                        x: Math.round(sx - 17),
                        y: Math.round(sy - 48),
                        w: 34, h: 48,
                        color: isTab ? '#334155' : '#1e3a5f',
                        glowColor: isTab ? '#38bdf8' : '#facc15',
                        dialogue: isTab
                            ? 'Древние руны гласят: свет Синей Силы сокрушает демонов Бездны...'
                            : 'Привет, путник!\nБудь осторожен — впереди таится опасность.',
                        rewardType: 'none',
                        rewardGiven: false
                    };
                    getLiveNpcs().push(npc);
                    ed.selectedItems = [{ kind: 'npc', ref: npc }];
                    saveWorldOverrides();
                    updateInspectorUI();
                    renderEditor();
                    setStatus(`${preset.icon} Поставлено: ${npc.name} — настрой диалог и награду справа!`, preset.color);
                    return;
                }

                ed.dragMode = 'draw';
                ed.dragStartWorld = { x: sx, y: sy };
                ed.drawPreview = { x: sx, y: sy, w: (preset.isBackground || preset.isZone) ? 240 : 60, h: (preset.isBackground || preset.isZone) ? 160 : 40 };
                renderEditor();
                return;
            }

            if (ed.tool === 'marquee') {
                ed.dragMode = 'marquee';
                ed.dragStartWorld = { x: w.x, y: w.y };
                ed.marqueeRect = { x: w.x, y: w.y, w: 1, h: 1 };
                if (!e.shiftKey) ed.selectedItems = [];
                renderEditor();
                return;
            }

            // Select Tool:
            let handle = hitTestResizeHandle(w.x, w.y);
            if (handle) {
                let primary = getPrimarySelected();
                pushUndo();
                ed.dragMode = 'resize';
                ed.resizeHandle = handle;
                ed.dragStartWorld = { x: w.x, y: w.y };
                ed.origRect = Object.assign({}, getItemRect(primary));
                return;
            }

            let hit = hitTestObject(w.x, w.y);
            if (hit) {
                if (e.shiftKey) {
                    let idx = ed.selectedItems.findIndex(it => it.kind === hit.kind && it.ref === hit.ref);
                    if (idx >= 0) ed.selectedItems.splice(idx, 1);
                    else ed.selectedItems.push(hit);
                    updateInspectorUI();
                    renderEditor();
                    return;
                } else {
                    if (!isSelected(hit.kind, hit.ref)) ed.selectedItems = [hit];
                    updateInspectorUI();
                }

                if (ed.selectedItems.some(it => it.kind !== 'hero')) pushUndo();
                ed.dragMode = 'move';
                ed.dragStartWorld = { x: w.x, y: w.y };
                ed.origPositions = ed.selectedItems.map(it => {
                    if (it.kind === 'marker' && window.STORY_CONFIG) return { x: window.STORY_CONFIG[it.ref.xKey], y: window.STORY_CONFIG[it.ref.yKey] };
                    if (it.kind === 'portal_target') return { x: it.ref.targetX, y: it.ref.targetY };
                    if (it.kind === 'tr_a') return { x: it.ref.ax, y: it.ref.ay };
                    if (it.kind === 'tr_b') return { x: it.ref.bx, y: it.ref.by };
                    return { x: it.ref.x, y: it.ref.y };
                });
                renderEditor();
            } else {
                // Dragging on empty space starts Marquee selection automatically
                ed.dragMode = 'marquee';
                ed.dragStartWorld = { x: w.x, y: w.y };
                ed.marqueeRect = { x: w.x, y: w.y, w: 1, h: 1 };
                if (!e.shiftKey) ed.selectedItems = [];
                updateInspectorUI();
                renderEditor();
            }
        });

        window.addEventListener('mousemove', e => {
            if (!ed.active) return;
            let w = screenToWorld(e.clientX, e.clientY);

            let hud = document.getElementById('ed-coords-hud');
            if (hud) {
                let rn = detectRoomNumberAt(w.x, w.y);
                let roomTxt = rn === 0 ? 'Общий мир / Лес' : `Комната ${rn}`;
                hud.textContent = `X: ${Math.round(w.x)} | Y: ${Math.round(w.y)}  •  ${roomTxt}  •  Блоков: ${getLivePlatforms().length} | Врагов: ${getLiveEnemies().length} | Предм: ${getLivePickups().length} | Фонов: ${getLiveBackgrounds().length}`;
            }

            if (ed.dragMode === 'pan') {
                ed.camX = ed.origRect.camX - (e.clientX - ed.dragStartScreen.x) / ed.zoom;
                ed.camY = ed.origRect.camY - (e.clientY - ed.dragStartScreen.y) / ed.zoom;
                renderEditor();
                return;
            }

            if (ed.dragMode === 'marquee' && ed.marqueeRect) {
                ed.marqueeRect = {
                    x: Math.min(ed.dragStartWorld.x, w.x),
                    y: Math.min(ed.dragStartWorld.y, w.y),
                    w: Math.abs(w.x - ed.dragStartWorld.x),
                    h: Math.abs(w.y - ed.dragStartWorld.y)
                };
                renderEditor();
                return;
            }

            if (ed.dragMode === 'move' && ed.selectedItems.length > 0) {
                let dx = snapVal(w.x - ed.dragStartWorld.x);
                let dy = snapVal(w.y - ed.dragStartWorld.y);

                for (let i = 0; i < ed.selectedItems.length; i++) {
                    let it = ed.selectedItems[i];
                    let o = ed.origPositions[i];
                    if (!o) continue;
                    let nx = snapVal(o.x + dx), ny = snapVal(o.y + dy);

                    if (it.kind === 'marker' && window.STORY_CONFIG) {
                        window.STORY_CONFIG[it.ref.xKey] = nx; window.STORY_CONFIG[it.ref.yKey] = ny;
                    } else if (it.kind === 'portal_target') {
                        it.ref.targetX = nx; it.ref.targetY = ny;
                    } else if (it.kind === 'tr_a') {
                        it.ref.ax = nx; it.ref.ay = ny;
                    } else if (it.kind === 'tr_b') {
                        it.ref.bx = nx; it.ref.by = ny;
                    } else {
                        it.ref.x = nx; it.ref.y = ny;
                        if (it.kind === 'enemy') { it.ref.spawnX = nx; it.ref.spawnY = ny; }
                        if (it.kind === 'hero') syncHeroRoomFromPos(it.ref);
                    }
                }
                updateInspectorNumbersLive();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'resize') {
                let primary = getPrimarySelected();
                if (!primary) return;
                let o = ed.origRect;
                let dx = w.x - ed.dragStartWorld.x, dy = w.y - ed.dragStartWorld.y;
                let h = ed.resizeHandle;
                let left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
                if (h.includes('w')) left = Math.min(right - 12, snapVal(o.x + dx));
                if (h.includes('e')) right = Math.max(left + 12, snapVal(o.x + o.w + dx));
                if (h.includes('n')) top = Math.min(bottom - 12, snapVal(o.y + dy));
                if (h.includes('s')) bottom = Math.max(top + 12, snapVal(o.y + o.h + dy));
                setItemRect(primary, left, top, right - left, bottom - top);
                updateInspectorNumbersLive();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'draw' && ed.drawPreview) {
                let ex = snapVal(w.x), ey = snapVal(w.y);
                ed.drawPreview = {
                    x: Math.min(ed.dragStartWorld.x, ex),
                    y: Math.min(ed.dragStartWorld.y, ey),
                    w: Math.max(24, Math.abs(ex - ed.dragStartWorld.x)),
                    h: Math.max(20, Math.abs(ey - ed.dragStartWorld.y))
                };
                renderEditor();
                return;
            }

            if (ed.tool === 'select') {
                let handle = hitTestResizeHandle(w.x, w.y);
                if (handle) {
                    const cursors = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
                    cv.style.cursor = cursors[handle] || 'pointer';
                } else {
                    cv.style.cursor = hitTestObject(w.x, w.y) ? 'move' : 'crosshair';
                }
            }
        });

        window.addEventListener('mouseup', () => {
            if (!ed.active) return;

            if (ed.dragMode === 'pan') { ed.dragMode = null; setTool(ed.tool); return; }

            if (ed.dragMode === 'marquee' && ed.marqueeRect) {
                let m = ed.marqueeRect;
                ed.dragMode = null; ed.marqueeRect = null;
                if (m.w > 6 || m.h > 6) {
                    getLivePlatforms().forEach(p => {
                        if (rectsOverlap(m.x, m.y, m.w, m.h, p.x, p.y, p.w, p.h || 24) && !isSelected('platform', p)) {
                            ed.selectedItems.push({ kind: 'platform', ref: p });
                        }
                    });
                    if (ed.mode === 'story') {
                        getLiveSpikes().forEach(sp => {
                            if (rectsOverlap(m.x, m.y, m.w, m.h, sp.x, sp.y, sp.w, sp.h || 26) && !isSelected('spike', sp)) {
                                ed.selectedItems.push({ kind: 'spike', ref: sp });
                            }
                        });
                        getLivePickups().forEach(pk => {
                            if (rectsOverlap(m.x, m.y, m.w, m.h, pk.x - 16, pk.y - 16, 32, 32) && !isSelected('pickup', pk)) {
                                ed.selectedItems.push({ kind: 'pickup', ref: pk });
                            }
                        });
                        getLiveEnemies().forEach(en => {
                            if (rectsOverlap(m.x, m.y, m.w, m.h, en.x, en.y, en.w || 36, en.h || 28) && !isSelected('enemy', en)) {
                                ed.selectedItems.push({ kind: 'enemy', ref: en });
                            }
                        });
                        getLiveNpcs().forEach(n => {
                            if (rectsOverlap(m.x, m.y, m.w, m.h, n.x, n.y, n.w || 34, n.h || 48) && !isSelected('npc', n)) {
                                ed.selectedItems.push({ kind: 'npc', ref: n });
                            }
                        });
                        getLiveZones().forEach(z => {
                            if (rectsOverlap(m.x, m.y, m.w, m.h, z.x, z.y, z.w, z.h) && !isSelected('zone', z)) {
                                ed.selectedItems.push({ kind: 'zone', ref: z });
                            }
                        });
                        getLiveTransitions().forEach(tr => {
                            if (tr.kindType === 'transition') {
                                if (rectsOverlap(m.x, m.y, m.w, m.h, tr.ax, tr.ay, tr.aw, tr.ah) && !isSelected('tr_a', tr)) ed.selectedItems.push({ kind: 'tr_a', ref: tr });
                                if (rectsOverlap(m.x, m.y, m.w, m.h, tr.bx, tr.by, tr.bw, tr.bh) && !isSelected('tr_b', tr)) ed.selectedItems.push({ kind: 'tr_b', ref: tr });
                            } else {
                                if (rectsOverlap(m.x, m.y, m.w, m.h, tr.x, tr.y, tr.w, tr.h) && !isSelected('portal', tr)) ed.selectedItems.push({ kind: 'portal', ref: tr });
                            }
                        });
                    }
                    if (ed.selectedItems.length > 0) {
                        setStatus(`📦 Выделено объектов: ${ed.selectedItems.length} — хватай и перетаскивай целиком!`, '#38bdf8');
                    }
                }
                if (ed.tool === 'marquee') setTool('select');
                updateInspectorUI();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'move' || ed.dragMode === 'resize') {
                ed.dragMode = null;
                saveWorldOverrides();
                updateInspectorUI();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'draw' && ed.drawPreview) {
                let box = ed.drawPreview;
                ed.dragMode = null; ed.drawPreview = null;

                let preset = DRAW_PRESETS.find(p => p.id === ed.drawPreset) || DRAW_PRESETS[0];
                pushUndo();

                if (preset.isZone) {
                    let isQuickClick = (box.w < 35 && box.h < 35);
                    let zw = isQuickClick ? 520 : Math.max(80, box.w);
                    let zh = isQuickClick ? 300 : Math.max(80, box.h);
                    let zx = isQuickClick ? Math.round(box.x - zw / 2) : box.x;
                    let zy = isQuickClick ? Math.round(box.y - zh / 2) : box.y;
                    let zone = {
                        id: 'zn_' + Date.now().toString(36),
                        title: '',
                        x: zx, y: zy, w: zw, h: zh,
                        weather: 'rain',
                        intensity: 1.0,
                        music: 'none'
                    };
                    getLiveZones().push(zone);
                    ed.selectedItems = [{ kind: 'zone', ref: zone }];
                    setStatus('🌦️ Зона погоды/музыки создана! Выбери дождь, снег, пепел или музыку справа.', '#38bdf8');
                } else if (preset.isBackground) {
                    let isQuickClick = (box.w < 35 && box.h < 35);
                    let bw = isQuickClick ? 960 : Math.max(100, box.w);
                    let bh = isQuickClick ? 520 : Math.max(80, box.h);
                    let bx = isQuickClick ? Math.round(box.x - bw / 2) : box.x;
                    let by = isQuickClick ? Math.round(box.y - bh / 2) : box.y;
                    let bg = {
                        id: 'bg_' + Date.now().toString(36),
                        name: 'Мшистый Грот',
                        x: bx, y: by,
                        w: bw, h: bh,
                        theme: 'gradient',
                        topColor: '#061614',
                        bottomColor: '#10342b',
                        accentColor: '#4ade80',
                        pattern: 'forest_deep',
                        atmosphere: 'spores',
                        parallax: 0.22,
                        softEdges: true,
                        opacity: 0.96,
                        zIndex: 0
                    };
                    getLiveBackgrounds().push(bg);
                    ed.selectedItems = [{ kind: 'background', ref: bg }];
                    setStatus('🖼️ Фон создан! Справа 10 готовых стилей Silksong, загрузка картинки и «Растянуть на экран».', '#818cf8');
                } else if (preset.isLink && preset.kindType === 'transition') {
                    let rn = detectRoomNumberAt(box.x + box.w / 2, box.y + box.h / 2);
                    let tr = {
                        id: 'tr_' + Date.now(),
                        kindType: 'transition',
                        name: 'Переход (A ↔ B)',
                        ax: box.x, ay: box.y, aw: Math.max(45, box.w), ah: Math.max(70, box.h),
                        roomA: rn, exitDirA: 'left',
                        bx: box.x + Math.max(45, box.w) + 180, by: box.y, bw: Math.max(45, box.w), bh: Math.max(70, box.h),
                        roomB: rn, exitDirB: 'right',
                        fadeEffect: true, noEffects: false, requireFlag: 'none', color: preset.color
                    };
                    getLiveTransitions().push(tr);
                    ed.selectedItems = [{ kind: 'tr_b', ref: tr }];
                    setStatus('↔️ Создан переход A ↔ B! Перетащи сторону B куда нужно (или нажми «📍 Кликом» справа).', '#38bdf8');
                } else if (preset.isLink && preset.kindType === 'portal') {
                    let rn = detectRoomNumberAt(box.x + box.w / 2, box.y + box.h / 2);
                    let pt = {
                        id: 'pt_' + Date.now(),
                        kindType: 'portal',
                        name: preset.name,
                        x: box.x, y: box.y, w: Math.max(45, box.w), h: Math.max(60, box.h),
                        targetX: box.x + Math.max(45, box.w) + 160,
                        targetY: box.y + Math.max(60, box.h),
                        room: rn, targetRoom: 0,
                        triggerType: preset.triggerType, style: preset.style,
                        fadeEffect: preset.fadeEffect !== undefined ? preset.fadeEffect : true,
                        noEffects: !!preset.noEffects,
                        requireFlag: 'none', color: preset.color
                    };
                    getLiveTransitions().push(pt);
                    ed.selectedItems = [{ kind: 'portal', ref: pt }];
                    setStatus(`${preset.icon} Добавлен ${preset.name}! Перетащи 🎯 ВЫХОД или укажи его кликом справа.`, '#e879f9');
                } else if (preset.isSpike) {
                    let sp = { x: box.x, y: box.y, w: Math.max(24, box.w), h: Math.max(20, box.h) };
                    getLiveSpikes().push(sp);
                    ed.selectedItems = [{ kind: 'spike', ref: sp }];
                    setStatus('▲ Шипы добавлены на карту', '#f87171');
                } else {
                    let plat = Object.assign({ x: box.x, y: box.y, w: Math.max(20, box.w), h: Math.max(16, box.h), isEditorAdded: true }, preset.props);
                    if (preset.id === 'custom_col') plat.customColor = ed.customDrawColor;
                    if (plat.isVineWall || (plat.lockType && plat.lockType !== 'none')) {
                        plat.wallId = 'wall_' + Date.now() + '_' + Math.floor(Math.random() * 999);
                    }
                    if (ed.mode === 'story') applyRoomFlag(plat, detectRoomNumberAt(plat.x + plat.w / 2, plat.y + plat.h / 2));
                    getLivePlatforms().push(plat);
                    ed.selectedItems = [{ kind: 'platform', ref: plat }];
                    setStatus(`➕ Добавлено: ${preset.name}`, '#4ade80');
                }

                saveWorldOverrides();
                updateInspectorUI();
                renderEditor();
            }
        });

        container.addEventListener('wheel', e => {
            e.preventDefault();
            changeZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);
        }, { passive: false });

        window.addEventListener('keydown', e => {
            if (e.key === 'F2' && isCreatorRyba()) {
                e.preventDefault();
                if (ed.active) closeMapEditor();
                else openMapEditor();
                return;
            }
            if (!ed.active) return;

            let tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                if (e.key === 'Escape') document.activeElement.blur();
                return;
            }

            if (e.code === 'Space') { e.preventDefault(); ed.spaceDown = true; document.getElementById('editorCanvas').style.cursor = 'grab'; }
            else if (e.key === 'Escape') { e.preventDefault(); if (ed.tool === 'pick_point') setTool('select'); else closeMapEditor(); }
            else if (e.key === 'F5') { e.preventDefault(); launchLivePlaytest(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); }
            else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
            else if (e.key === '1' || e.key.toLowerCase() === 'v') setTool('select');
            else if (e.key.toLowerCase() === 'm') setTool('marquee');
            else if (e.key === '2' || e.key.toLowerCase() === 'b') setTool('draw');
            else if (e.key === '3' || e.key.toLowerCase() === 't') setTool('teleport');
            else if (e.key === '4' || e.key.toLowerCase() === 'e') setTool('erase');
            else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { ed.camX -= 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { ed.camX += 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { ed.camY -= 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { ed.camY += 120 / ed.zoom; renderEditor(); }
        });

        window.addEventListener('keyup', e => {
            if (e.code === 'Space' && ed.active) { ed.spaceDown = false; setTool(ed.tool); }
        });
    }

    function updateInspectorNumbersLive() {
        let primary = getPrimarySelected();
        if (!primary || !primary.ref) return;
        const setVal = (id, v) => { let el = document.getElementById(id); if (el) el.value = Math.round(v); };

        if (primary.kind === 'tr_a' || primary.kind === 'tr_b') {
            setVal('tr-ax', primary.ref.ax); setVal('tr-ay', primary.ref.ay); setVal('tr-aw', primary.ref.aw); setVal('tr-ah', primary.ref.ah);
            setVal('tr-bx', primary.ref.bx); setVal('tr-by', primary.ref.by); setVal('tr-bw', primary.ref.bw); setVal('tr-bh', primary.ref.bh);
        } else if (primary.kind === 'portal' || primary.kind === 'portal_target') {
            setVal('ins-x', primary.ref.x); setVal('ins-y', primary.ref.y); setVal('ins-w', primary.ref.w); setVal('ins-h', primary.ref.h);
            setVal('pt-tx', primary.ref.targetX); setVal('pt-ty', primary.ref.targetY);
        } else if (primary.kind === 'marker' && window.STORY_CONFIG) {
            setVal('ins-x', window.STORY_CONFIG[primary.ref.xKey]); setVal('ins-y', window.STORY_CONFIG[primary.ref.yKey]);
        } else {
            setVal('ins-x', primary.ref.x); setVal('ins-y', primary.ref.y);
            if (primary.ref.w !== undefined) setVal('ins-w', primary.ref.w);
            if (primary.ref.h !== undefined) setVal('ins-h', primary.ref.h || 24);
        }
    }

    function changeZoom(factor, mouseX, mouseY) {
        let cv = document.getElementById('editorCanvas');
        if (!cv) return;
        let prevZoom = ed.zoom;
        let newZoom = Math.max(0.15, Math.min(3.0, prevZoom * factor));
        if (Math.abs(newZoom - prevZoom) < 0.001) return;

        if (mouseX !== undefined && mouseY !== undefined) {
            let before = screenToWorld(mouseX, mouseY);
            ed.zoom = newZoom;
            let after = screenToWorld(mouseX, mouseY);
            ed.camX += (before.x - after.x);
            ed.camY += (before.y - after.y);
        } else {
            ed.zoom = newZoom;
        }
        updateZoomUI();
        renderEditor();
    }

    function resizeCanvas() {
        let container = document.getElementById('ed-canvas-container');
        let cv = document.getElementById('editorCanvas');
        if (!container || !cv) return;
        let rect = container.getBoundingClientRect();
        let w = Math.max(100, Math.round(rect.width || container.clientWidth));
        let h = Math.max(100, Math.round(rect.height || container.clientHeight));
        cv.width = w;
        cv.height = h;
        cv.style.width = w + 'px';
        cv.style.height = h + 'px';
        renderEditor();
    }

    // =========================================================================
    // 10. TELEPORT HERO & LIVE PLAYTEST
    // =========================================================================
    function teleportHeroTo(wx, wy) {
        if (typeof players !== 'undefined' && players[0]) {
            let p = players[0];
            p.x = wx - (p.width || 30) / 2;
            p.y = wy - (p.height || 45);
            p.vx = 0; p.vy = 0;
            syncHeroRoomFromPos(p);
            for (let i = 1; i < players.length; i++) {
                if (players[i]) { players[i].x = p.x - 35 * i; players[i].y = p.y; players[i].vx = 0; players[i].vy = 0; }
            }
            setStatus(`👤 Герой перенесен в (${Math.round(p.x)}, ${Math.round(p.y)})`, '#67e8f9');
            renderEditor();
        } else {
            setStatus('Нажми ▶ ИГРАТЬ — герой появится в этой точке!', '#67e8f9');
            ed._pendingSpawn = { x: wx, y: wy };
            renderEditor();
        }
    }

    function launchLivePlaytest() {
        saveWorldOverrides();
        ed.active = false;
        let overlay = document.getElementById('map-editor-overlay');
        if (overlay) overlay.style.display = 'none';

        let mainMenu = document.getElementById('overlay');
        let inLiveGame = mainMenu && mainMenu.style.display === 'none' && typeof players !== 'undefined' && players.length > 0;
        if (inLiveGame) {
            if (typeof isPaused !== 'undefined') isPaused = false;
            if (typeof players !== 'undefined' && players[0] && typeof camX !== 'undefined') {
                let p = players[0];
                if (window.isStoryMode && window.storyState && window.storyState.currentRoom === 5) { camX = 1420; camY = 4530; }
                else {
                    camX = p.x - (typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000) / 2;
                    camY = p.y - (typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400) / 2;
                }
            }
            if (typeof showTutorialAlert === 'function') showTutorialAlert("🛠 Карта обновлена! [F2] — снова открыть редактор.");
            return;
        }

        if (mainMenu) mainMenu.style.display = 'none';
        if (typeof window.initStoryPrologue === 'function') {
            window.initStoryPrologue({
                slot: 1, checkpointId: 'bench_2_underground',
                guardianDefeated: true, bluePowerUnlocked: true, dashUnlocked: true,
                healUnlocked: true, airMet: true, earthMet: true
            });
            let targetX = ed._pendingSpawn ? ed._pendingSpawn.x : ed.camX;
            let targetY = ed._pendingSpawn ? ed._pendingSpawn.y : ed.camY;
            ed._pendingSpawn = null;

            if (window.storyState) {
                window.storyState.step = 'FREE_ROAM';
                window.storyState.isLyingDown = false;
                window.storyState.blackAlpha = 0;
                window.storyState.jumpUnlocked = true;
                window.storyState.attackUnlocked = true;
                window.storyState.comboUnlocked = true;
                window.storyState.stanceUnlocked = true;
                window.storyState.dashUnlocked = true;
            }
            if (typeof players !== 'undefined' && players[0]) {
                let p = players[0];
                p.x = targetX; p.y = targetY - 25; p.vx = 0; p.vy = 0;
                syncHeroRoomFromPos(p);
                for (let i = 1; i < players.length; i++) {
                    if (players[i]) { players[i].x = p.x - 30 * i; players[i].y = p.y; }
                }
            }
            if (typeof isPaused !== 'undefined') isPaused = false;
        }
    }

    // =========================================================================
    // 11. EDITOR CANVAS RENDERER
    // =========================================================================
    function renderEditor() {
        let cv = document.getElementById('editorCanvas');
        if (!cv || !ed.active) return;
        let ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, cv.width, cv.height);

        ctx.save();
        ctx.translate(cv.width / 2, cv.height / 2);
        ctx.scale(ed.zoom, ed.zoom);
        ctx.translate(-ed.camX, -ed.camY);

        let viewL = ed.camX - (cv.width / 2) / ed.zoom;
        let viewR = ed.camX + (cv.width / 2) / ed.zoom;
        let viewT = ed.camY - (cv.height / 2) / ed.zoom;
        let viewB = ed.camY + (cv.height / 2) / ed.zoom;

        // 1. Grid
        let step = ed.zoom < 0.3 ? 100 : (ed.zoom < 0.6 ? 50 : (ed.snap >= 10 ? ed.snap : 20));
        ctx.lineWidth = 1 / ed.zoom;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        for (let gx = Math.floor(viewL / step) * step; gx <= viewR; gx += step) { ctx.moveTo(gx, viewT); ctx.lineTo(gx, viewB); }
        for (let gy = Math.floor(viewT / step) * step; gy <= viewB; gy += step) { ctx.moveTo(viewL, gy); ctx.lineTo(viewR, gy); }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.beginPath();
        for (let gx = Math.floor(viewL / 500) * 500; gx <= viewR; gx += 500) { ctx.moveTo(gx, viewT); ctx.lineTo(gx, viewB); }
        for (let gy = Math.floor(viewT / 500) * 500; gy <= viewB; gy += 500) { ctx.moveTo(viewL, gy); ctx.lineTo(viewR, gy); }
        ctx.stroke();

        // 2. Room Zones (Unified Monolith Map v92.0)
        if (ed.mode === 'story') {
            drawRoomFrame(ctx, -520, -380, 5080, 1300, 'ЛЕС / ПРУД / ВЕРХ', 'rgba(34, 197, 94, 0.18)');
            drawRoomFrame(ctx, 4780, 420, 2940, 510, 'ИСПЫТАНИЯ И ЗАЛ ТЁТИ', 'rgba(250, 204, 21, 0.18)');
            drawRoomFrame(ctx, 1040, 880, 1450, 1140, 'КОМНАТА 1 (ПАРКУР)', 'rgba(56, 189, 248, 0.22)');
            drawRoomFrame(ctx, 1150, 2000, 1410, 1380, 'КОМНАТА 2 (СВИТОК)', 'rgba(168, 85, 247, 0.22)');
            drawRoomFrame(ctx, 1330, 3340, 2040, 1210, 'КОМНАТА 3 (МРАЧНАЯ ТОПЬ)', 'rgba(16, 185, 129, 0.22)');
            drawRoomFrame(ctx, 3370, 3220, 1590, 810, 'КОМНАТА 4 (РЕЛЬСЫ / КЛЮЧ)', 'rgba(245, 158, 11, 0.22)');
            drawRoomFrame(ctx, 1420, 4530, 1000, 400, 'КОМНАТА 5 (АРЕНА БОССА)', 'rgba(236, 72, 153, 0.28)');
        }

        // 2B. Custom Background Zones (rendered live with full Silksong details behind platforms!)
        if (ed.mode === 'story') {
            let sortedBgs = getLiveBackgrounds().slice().sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
            let nowMs = Date.now();
            for (let bg of sortedBgs) {
                if (!bg || bg.x + bg.w < viewL - 50 || bg.x > viewR + 50 || bg.y + bg.h < viewT - 50 || bg.y > viewB + 50) continue;
                let sel = isSelected('background', bg);
                ctx.save();
                if (typeof window.drawSingleCustomBackground === 'function') {
                    window.drawSingleCustomBackground(ctx, bg, viewL, viewT, viewR - viewL, viewB - viewT, nowMs);
                } else {
                    ctx.globalAlpha = Math.max(0.25, Math.min(0.85, bg.opacity || 0.8));
                    ctx.fillStyle = bg.topColor || '#07101f';
                    ctx.fillRect(bg.x, bg.y, bg.w, bg.h);
                }
                ctx.globalAlpha = 1;
                ctx.strokeStyle = sel ? '#ffffff' : 'rgba(129, 140, 248, 0.72)';
                ctx.lineWidth = (sel ? 3 : 1.5) / ed.zoom;
                ctx.setLineDash([8 / ed.zoom, 5 / ed.zoom]);
                ctx.strokeRect(bg.x, bg.y, bg.w, bg.h);
                ctx.setLineDash([]);
                ctx.fillStyle = sel ? '#ffffff' : '#c7d2fe';
                ctx.font = `bold ${Math.round(11 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText(`🖼️ ${bg.name || 'Фон'} (${bg.pattern || 'none'})`, bg.x + 8 / ed.zoom, bg.y + 16 / ed.zoom);
                ctx.restore();
            }
        }

        // 3. Platforms
        for (let p of getLivePlatforms()) {
            let ph = p.h || 24;
            if (p.x + p.w < viewL - 50 || p.x > viewR + 50 || p.y + ph < viewT - 50 || p.y > viewB + 50) continue;
            let sel = isSelected('platform', p);

            let fill = p.customColor || '#1e293b';
            let stroke = '#475569';
            if (!p.customColor) {
                if (p.isMireRailPlatform) { fill = 'rgba(245, 158, 11, 0.35)'; stroke = '#f59e0b'; }
                else if (p.isSecretWall || p.isVineBarrier || p.isMireSecretWall || p.isMireHpSecretWall || p.isGuardianVineBarrier || p.isCatacombsGate || p.isMireArenaGate || p.isMireHoleBlock) {
                    fill = 'rgba(192, 132, 252, 0.25)'; stroke = '#c084fc';
                } else if (p.canJumpThrough) { fill = 'rgba(56, 189, 248, 0.28)'; stroke = '#38bdf8'; }
                else if (p.isWall) { fill = '#0f172a'; stroke = '#64748b'; }
                else if (p.isCeiling) { fill = '#111827'; stroke = '#64748b'; }
                else if (p.mossy) { fill = '#132a23'; stroke = '#22c55e'; }
            }

            let drawnPro = (typeof window.drawProPlatform === 'function') && window.drawProPlatform(ctx, p, { isEditorPreview: true });
            if (!drawnPro) {
                ctx.fillStyle = fill; ctx.fillRect(p.x, p.y, p.w, ph);
                if (p.canJumpThrough) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph)); }
                else if (p.mossy && !p.isWall && !p.isCeiling) { ctx.fillStyle = '#22c55e'; ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph)); }
            }

            let specialStroke = (p.lockType === 'key') ? '#facc15' : (p.lockType === 'boss' ? '#c084fc' : (p.isVineWall ? '#4ade80' : null));
            ctx.lineWidth = (sel ? 3 : (specialStroke ? 1.8 : 1.2)) / ed.zoom;
            ctx.strokeStyle = sel ? '#ffffff' : (specialStroke || (drawnPro ? 'rgba(148, 163, 184, 0.32)' : stroke));
            if (p.solid === false && !p.canJumpThrough && !specialStroke) ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
            ctx.strokeRect(p.x, p.y, p.w, ph);
            ctx.setLineDash([]);
            if (specialStroke) {
                let badge = (p.isVineWall ? '🌿' : '') + (p.lockType === 'key' ? '🔑' : (p.lockType === 'boss' ? '💀' : ''));
                ctx.fillStyle = '#ffffff';
                ctx.font = `bold ${Math.round(12 / Math.max(0.55, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(badge, p.x + p.w * 0.5, p.y - 5 / ed.zoom);
                ctx.textAlign = 'left';
            }
            if (sel && ed.selectedItems.length > 1) { ctx.fillStyle = 'rgba(56, 189, 248, 0.20)'; ctx.fillRect(p.x, p.y, p.w, ph); }
        }

        // 4. Spikes
        if (ed.mode === 'story') {
            for (let sp of getLiveSpikes()) {
                let sh = sp.h || 26;
                if (sp.x + sp.w < viewL - 50 || sp.x > viewR + 50 || sp.y + sh < viewT - 50 || sp.y > viewB + 50) continue;
                let sel = isSelected('spike', sp);
                ctx.fillStyle = 'rgba(239, 68, 68, 0.28)'; ctx.fillRect(sp.x, sp.y, sp.w, sh);
                let tw = 14, cnt = Math.max(1, Math.floor(sp.w / tw));
                ctx.fillStyle = '#ef4444';
                for (let t = 0; t < cnt; t++) {
                    let tx = sp.x + t * tw;
                    ctx.beginPath(); ctx.moveTo(tx, sp.y + sh); ctx.lineTo(tx + tw / 2, sp.y - 12); ctx.lineTo(tx + tw, sp.y + sh); ctx.closePath(); ctx.fill();
                }
                ctx.lineWidth = (sel ? 3 : 1.5) / ed.zoom;
                ctx.strokeStyle = sel ? '#ffffff' : '#f87171';
                ctx.strokeRect(sp.x, sp.y, sp.w, sh);
            }
        }

        // 5. TWO-WAY TRANSITIONS (A <-> B) & PORTALS (Entry -> Target)
        if (ed.mode === 'story') {
            for (let item of getLiveTransitions()) {
                let col = item.color || '#38bdf8';

                if (item.kindType === 'transition') {
                    let selA = isSelected('tr_a', item);
                    let selB = isSelected('tr_b', item);
                    let anySel = selA || selB;
                    let axm = item.ax + item.aw / 2, aym = item.ay + item.ah / 2;
                    let bxm = item.bx + item.bw / 2, bym = item.by + item.bh / 2;

                    ctx.save();
                    ctx.strokeStyle = col;
                    ctx.globalAlpha = anySel ? 0.92 : 0.35;
                    ctx.lineWidth = (anySel ? 2.5 : 1.5) / ed.zoom;
                    ctx.setLineDash([10 / ed.zoom, 6 / ed.zoom]);
                    ctx.beginPath();
                    ctx.moveTo(axm, aym); ctx.lineTo(bxm, bym);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.restore();

                    let noFxTag = item.noEffects ? ' 👻' : '';
                    drawTransitionSideBox(ctx, item.ax, item.ay, item.aw, item.ah, `A ${DIR_ARROWS[item.exitDirA] || '→'}${noFxTag}`, item.name, '#38bdf8', selA);
                    drawTransitionSideBox(ctx, item.bx, item.by, item.bw, item.bh, `B ${DIR_ARROWS[item.exitDirB] || '←'}${noFxTag}`, '', '#34d399', selB);
                } else {
                    let sel = isSelected('portal', item) || isSelected('portal_target', item);
                    let midX = item.x + item.w / 2, midY = item.y + item.h / 2;

                    ctx.save();
                    ctx.strokeStyle = col;
                    ctx.globalAlpha = sel ? 0.95 : 0.42;
                    ctx.lineWidth = (sel ? 2.5 : 1.5) / ed.zoom;
                    ctx.setLineDash([10 / ed.zoom, 6 / ed.zoom]);
                    ctx.beginPath(); ctx.moveTo(midX, midY); ctx.lineTo(item.targetX, item.targetY); ctx.stroke();
                    ctx.setLineDash([]);

                    let ang = Math.atan2(item.targetY - midY, item.targetX - midX);
                    let ah = 14 / Math.max(0.45, ed.zoom);
                    ctx.fillStyle = col;
                    ctx.beginPath();
                    ctx.moveTo(item.targetX, item.targetY);
                    ctx.lineTo(item.targetX - Math.cos(ang - 0.4) * ah, item.targetY - Math.sin(ang - 0.4) * ah);
                    ctx.lineTo(item.targetX - Math.cos(ang + 0.4) * ah, item.targetY - Math.sin(ang + 0.4) * ah);
                    ctx.closePath(); ctx.fill();
                    ctx.restore();

                    let tag = (item.noEffects || item.style === 'invisible')
                        ? '👻 БЕЗ ЭФФ.'
                        : (item.triggerType === 'down' ? '⬇️ НАЖАТЬ ↓' : (item.triggerType === 'up' ? '⬆️ НАЖАТЬ ↑' : '🌀 ПОРТАЛ'));
                    drawTransitionSideBox(ctx, item.x, item.y, item.w, item.h, tag, item.name, col, sel);

                    ctx.save();
                    let tRad = 13 / Math.max(0.5, ed.zoom);
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
                    ctx.beginPath(); ctx.arc(item.targetX, item.targetY, tRad, 0, Math.PI * 2); ctx.fill();
                    ctx.strokeStyle = sel ? '#ffffff' : col;
                    ctx.lineWidth = (sel ? 3 : 2) / ed.zoom;
                    ctx.stroke();
                    ctx.fillStyle = '#ffffff';
                    ctx.font = `${Math.round(12 / Math.max(0.5, ed.zoom))}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText('🎯', item.targetX, item.targetY);
                    if (sel) {
                        ctx.fillStyle = '#e879f9';
                        ctx.font = `bold ${Math.round(10 / Math.max(0.55, ed.zoom))}px sans-serif`;
                        ctx.fillText('ВЫХОД', item.targetX, item.targetY - tRad - 8 / ed.zoom);
                    }
                    ctx.restore();
                }
            }
        }

        // 5B. Custom Pickups (Keys, HP Hearts, Max-HP Masks)
        if (ed.mode === 'story') {
            for (let pk of getLivePickups()) {
                if (!pk || pk.x < viewL - 60 || pk.x > viewR + 60 || pk.y < viewT - 60 || pk.y > viewB + 60) continue;
                let sel = isSelected('pickup', pk);
                let col = pk.color || (pk.kind === 'key' ? '#facc15' : (pk.kind === 'mask' ? '#38bdf8' : '#ef4444'));
                let icon = pk.kind === 'key' ? '🔑' : (pk.kind === 'mask' ? '🎭' : '❤️');
                let rad = 16 / Math.max(0.5, ed.zoom);
                ctx.save();
                ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
                ctx.beginPath(); ctx.arc(pk.x, pk.y, rad, 0, Math.PI * 2); ctx.fill();
                ctx.lineWidth = (sel ? 3 : 2) / ed.zoom;
                ctx.strokeStyle = sel ? '#ffffff' : col;
                ctx.stroke();
                ctx.font = `${Math.round(15 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(icon, pk.x, pk.y);
                ctx.fillStyle = col;
                ctx.font = `bold ${Math.round(10 / Math.max(0.5, ed.zoom))}px sans-serif`;
                let lbl = pk.kind === 'key' ? (pk.name || pk.keyId || 'Ключ') : (pk.kind === 'mask' ? `+${pk.amount || 1} Маска` : `+${pk.amount || 2} ХП`);
                ctx.fillText(lbl, pk.x, pk.y - rad - 8 / ed.zoom);
                ctx.restore();
            }

            // 5C. Custom Enemies
            let nowMs = Date.now();
            for (let en of getLiveEnemies()) {
                if (!en || en.x + (en.w || 36) < viewL - 100 || en.x > viewR + 100 || en.y + (en.h || 28) < viewT - 100 || en.y > viewB + 100) continue;
                let sel = isSelected('enemy', en);
                let ew = en.w || 36, eh = en.h || 28;
                ctx.save();
                if (sel && en.patrolRange) {
                    ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
                    ctx.lineWidth = 1.5 / ed.zoom;
                    ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
                    ctx.beginPath();
                    ctx.moveTo(en.x + ew / 2 - en.patrolRange, en.y + eh / 2);
                    ctx.lineTo(en.x + ew / 2 + en.patrolRange, en.y + eh / 2);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
                if (typeof window.drawCustomEnemySprite === 'function') {
                    window.drawCustomEnemySprite(ctx, en, nowMs);
                } else {
                    ctx.fillStyle = en.color || '#15803d';
                    ctx.fillRect(en.x, en.y, ew, eh);
                }
                ctx.strokeStyle = sel ? '#ffffff' : (en.isBoss ? '#f43f5e' : (en.isDemon ? '#c084fc' : (en.glowColor || '#4ade80')));
                ctx.lineWidth = (sel ? 2.5 : (en.isBoss ? 2.0 : 1.2)) / ed.zoom;
                ctx.strokeRect(en.x - 2, en.y - 2, ew + 4, eh + 4);
                ctx.fillStyle = en.isBoss ? '#fda4af' : (en.isDemon ? '#e9d5ff' : (en.glowColor || '#4ade80'));
                ctx.font = `bold ${Math.round(10 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center';
                let badges = (en.isBoss ? '👑 ' : '') + (en.isDemon ? '😈 ' : '');
                ctx.fillText(`${badges}${en.name || 'Враг'} (${en.maxHp || 3}❤️)`, en.x + ew / 2, en.y - 8 / ed.zoom);
                ctx.restore();
            }

            // 5D. Custom NPCs & Stone Lore Tablets
            for (let n of getLiveNpcs()) {
                if (!n || n.x + (n.w || 34) < viewL - 100 || n.x > viewR + 100 || n.y + (n.h || 48) < viewT - 100 || n.y > viewB + 100) continue;
                let sel = isSelected('npc', n);
                let nw = n.w || 34, nh = n.h || 48;
                ctx.save();
                if (typeof window.drawSingleCustomNpc === 'function') {
                    window.drawSingleCustomNpc(ctx, n, nowMs);
                } else {
                    ctx.fillStyle = n.color || '#1e3a5f';
                    ctx.fillRect(n.x, n.y, nw, nh);
                }
                ctx.strokeStyle = sel ? '#ffffff' : (n.glowColor || '#38bdf8');
                ctx.lineWidth = (sel ? 2.5 : 1.3) / ed.zoom;
                ctx.strokeRect(n.x - 3, n.y - 3, nw + 6, nh + 6);
                ctx.fillStyle = n.glowColor || '#38bdf8';
                ctx.font = `bold ${Math.round(10 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(`${n.kind === 'tablet' ? '🗿' : '🧙'} ${n.name || 'NPC'}`, n.x + nw / 2, n.y - 9 / ed.zoom);
                ctx.restore();
            }

            // 5E. Weather & Music Atmosphere Zones
            const weatherIcons = { rain: '🌧️ Дождь', snow: '❄️ Снег', ash: '🔥 Пепел', leaves: '🍃 Листья', spores: '✨ Споры', fog: '🌫️ Туман', none: '🎵 Музыка' };
            for (let z of getLiveZones()) {
                if (!z || z.x + z.w < viewL - 100 || z.x > viewR + 100 || z.y + z.h < viewT - 100 || z.y > viewB + 100) continue;
                let sel = isSelected('zone', z);
                ctx.save();
                ctx.fillStyle = sel ? 'rgba(56, 189, 248, 0.18)' : 'rgba(14, 165, 233, 0.08)';
                ctx.fillRect(z.x, z.y, z.w, z.h);
                ctx.strokeStyle = sel ? '#ffffff' : '#38bdf8';
                ctx.lineWidth = (sel ? 2.5 : 1.6) / ed.zoom;
                ctx.setLineDash([8 / ed.zoom, 5 / ed.zoom]);
                ctx.strokeRect(z.x, z.y, z.w, z.h);
                ctx.setLineDash([]);
                ctx.fillStyle = '#bae6fd';
                ctx.font = `bold ${Math.round(11 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'left';
                let zLabel = (weatherIcons[z.weather || 'none'] || '🌦️ Зона') + (z.title ? ` • ${z.title}` : '') + (z.music && z.music !== 'none' ? ` [🎵 ${z.music}]` : '');
                ctx.fillText(zLabel, z.x + 8 / ed.zoom, z.y + 16 / ed.zoom);
                ctx.restore();
            }
        }

        // 6. Story Markers
        if (ed.mode === 'story' && window.STORY_CONFIG) {
            WORLD_MARKERS.forEach(m => {
                let mx = window.STORY_CONFIG[m.xKey], my = window.STORY_CONFIG[m.yKey];
                if (mx < viewL - 100 || mx > viewR + 100 || my < viewT - 100 || my > viewB + 100) return;
                let sel = isSelected('marker', m);
                let rad = 18 / Math.max(0.5, ed.zoom);
                ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                ctx.beginPath(); ctx.arc(mx, my - 22, rad, 0, Math.PI * 2); ctx.fill();
                ctx.lineWidth = (sel ? 3 : 2) / ed.zoom;
                ctx.strokeStyle = sel ? '#ffffff' : m.color;
                ctx.stroke();
                ctx.font = `${Math.round(16 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(m.icon, mx, my - 22);
                ctx.fillStyle = m.color;
                ctx.font = `bold ${Math.round(11 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.fillText(m.label, mx, my - 22 - rad - 8 / ed.zoom);
            });
        }

        // 7. Hero Position
        let heroPos = (typeof players !== 'undefined' && players[0]) ? players[0] : ed._pendingSpawn;
        if (heroPos) {
            let hx = heroPos.x, hy = heroPos.y, hw = heroPos.width || 30, hh = heroPos.height || 45;
            ctx.fillStyle = 'rgba(0, 229, 255, 0.35)'; ctx.fillRect(hx, hy, hw, hh);
            ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2.5 / ed.zoom; ctx.strokeRect(hx, hy, hw, hh);
            ctx.fillStyle = '#00e5ff';
            ctx.font = `bold ${Math.round(12 / Math.max(0.55, ed.zoom))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('👤 ГЕРОЙ', hx + hw / 2, hy - 10 / ed.zoom);
        }

        // 8. Resize Handles (Single Selected Rect)
        let primary = getPrimarySelected();
        let pRect = getItemRect(primary);
        if (pRect) {
            let hs = 8 / ed.zoom;
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2 / ed.zoom;
            getHandlesForRect(pRect).forEach(h => {
                ctx.fillRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
                ctx.strokeRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
            });
        }

        // 9. Draw Preview Box
        if (ed.drawPreview) {
            let dp = ed.drawPreview;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.30)'; ctx.fillRect(dp.x, dp.y, dp.w, dp.h);
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2 / ed.zoom;
            ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]); ctx.strokeRect(dp.x, dp.y, dp.w, dp.h); ctx.setLineDash([]);
            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.round(12 / Math.max(0.55, ed.zoom))}px monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.round(dp.w)} × ${Math.round(dp.h)}`, dp.x + dp.w / 2, dp.y - 8 / ed.zoom);
        }

        // 10. Marquee Box
        if (ed.marqueeRect) {
            let m = ed.marqueeRect;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'; ctx.fillRect(m.x, m.y, m.w, m.h);
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2 / ed.zoom;
            ctx.setLineDash([8 / ed.zoom, 4 / ed.zoom]); ctx.strokeRect(m.x, m.y, m.w, m.h); ctx.setLineDash([]);
        }

        ctx.restore();
    }

    function drawTransitionSideBox(ctx, x, y, w, h, centerLabel, topLabel, color, isSel) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.globalAlpha = isSel ? 0.36 : 0.22;
        ctx.fillRect(x, y, w, h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isSel ? '#ffffff' : color;
        ctx.lineWidth = (isSel ? 3 : 2) / ed.zoom;
        ctx.strokeRect(x, y, w, h);

        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.round(12 / Math.max(0.55, ed.zoom))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(centerLabel, x + w / 2, y + h / 2);

        if (topLabel) {
            ctx.fillStyle = color;
            ctx.font = `bold ${Math.round(10 / Math.max(0.55, ed.zoom))}px sans-serif`;
            ctx.fillText(topLabel, x + w / 2, y - 10 / ed.zoom);
        }
        ctx.restore();
    }

    function drawRoomFrame(ctx, x, y, w, h, title, color) {
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = 2 / ed.zoom;
        ctx.setLineDash([12 / ed.zoom, 8 / ed.zoom]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
        ctx.fillStyle = color.replace(/0\.\d+\)/, '0.85)');
        ctx.font = `900 ${Math.round(14 / Math.max(0.45, ed.zoom))}px sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(title, x + 12, y - 10 / ed.zoom);
        ctx.restore();
    }

    // =========================================================================
    // 12. EXPORT & OPEN / CLOSE
    // =========================================================================
    function openExportModal() {
        let modal = document.getElementById('ed-modal-export');
        let out = document.getElementById('ed-json-output');
        modal.style.display = 'flex';
        out.value = JSON.stringify({
            version: '96.0',
            mode: ed.mode,
            platforms: getLivePlatforms(),
            spikes: getLiveSpikes(),
            transitions: getLiveTransitions(),
            backgrounds: getLiveBackgrounds(),
            pickups: getLivePickups(),
            enemies: getLiveEnemies().map(serializeEnemy),
            npcs: getLiveNpcs(),
            zones: getLiveZones(),
            config: window.STORY_CONFIG || {}
        }, null, 2);
    }

    function openMapEditor() {
        initEditorUI();
        let mainMenu = document.getElementById('overlay');
        let inMenu = !mainMenu || mainMenu.style.display !== 'none';
        if (!inMenu && !window.isStoryMode) {
            ed.mode = 'arena';
        } else {
            ed.mode = 'story';
            if (getLivePlatforms().length < 5 && typeof window.setupStoryPlatforms === 'function') {
                window.setupStoryPlatforms();
            }
        }

        let badge = document.getElementById('ed-mode-badge');
        if (badge) badge.textContent = ed.mode === 'story' ? 'СЮЖЕТНЫЙ МИР (ВСЕ КОМНАТЫ)' : 'ТЕКУЩАЯ БОСС-АРЕНА';
        let zoneBar = document.getElementById('ed-zone-bar');
        if (zoneBar) zoneBar.style.display = ed.mode === 'story' ? 'flex' : 'none';
        let approveBtn = document.getElementById('ed-btn-approve-official');
        if (approveBtn) approveBtn.style.display = (ed.mode === 'story' && isOfficialMapApprover()) ? 'inline-block' : 'none';

        if (typeof isPaused !== 'undefined') { ed.wasPausedBefore = isPaused; isPaused = true; }

        ed.active = true;
        ed.selectedItems = [];
        document.getElementById('map-editor-overlay').style.display = 'flex';
        resizeCanvas();
        requestAnimationFrame(resizeCanvas);

        if (typeof players !== 'undefined' && players[0] && !inMenu) focusOnHero();
        else if (ed.mode === 'arena') { ed.camX = (typeof ARENA_W !== 'undefined' ? ARENA_W : 1000) / 2; ed.camY = 200; ed.zoom = 0.85; updateZoomUI(); renderEditor(); }
        else jumpToZone(ed.activeZoneId || 'forest');

        updateInspectorUI();
    }

    function closeMapEditor() {
        ed.active = false;
        let overlay = document.getElementById('map-editor-overlay');
        if (overlay) overlay.style.display = 'none';
        if (typeof isPaused !== 'undefined') isPaused = ed.wasPausedBefore;
    }

    window.openMapEditor = openMapEditor;
    window.closeMapEditor = closeMapEditor;
    window.isCreatorRyba = isCreatorRyba;

    // =========================================================================
    // 13. CREATOR / CO-DEV BUTTON
    // =========================================================================
    function checkAndShowCreatorButton() {
        let btn = document.getElementById('ryba-editor-btn');
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'ryba-editor-btn';
            btn.style.cssText = `
                display: none; position: fixed; bottom: 12px; left: 12px; z-index: 9000;
                background: rgba(15, 23, 42, 0.72);
                border: 1px solid rgba(148, 163, 184, 0.35); color: #cbd5e1;
                font-weight: 700; font-size: 11px; padding: 5px 10px;
                border-radius: 6px; cursor: pointer; font-family: sans-serif;
                opacity: 0.22; transition: opacity 0.2s ease;
            `;
            btn.onmouseenter = () => { btn.style.opacity = '0.95'; };
            btn.onmouseleave = () => { btn.style.opacity = '0.22'; };
            btn.innerHTML = `F2 • Редактор`;
            btn.onclick = () => { if (ed.active) closeMapEditor(); else openMapEditor(); };
            document.body.appendChild(btn);
        }
        setInterval(() => {
            if (btn) btn.style.display = (isCreatorRyba() && !ed.active) ? 'block' : 'none';
        }, 1000);
    }

    document.addEventListener('DOMContentLoaded', checkAndShowCreatorButton);
    window.checkAndShowCreatorButton = checkAndShowCreatorButton;
})();
