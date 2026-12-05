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

    const STORAGE_KEY = 'silksong_live_world_v92';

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

    // Default transparent Story Mode links (Timur's Monolith Map v92.0):
    // - kindType === 'transition': Two-Way Screen Transition (Side A <-> Side B, NO target dot!)
    // - kindType === 'portal':     Portal with custom configurable target exit (targetX, targetY)
    const DEFAULT_TRANSITIONS = [
        {
            id: 'tr_r1_r2_pit', kindType: 'transition', name: 'Комната 1 (Яма) ↔ Комната 2 (Шахта)',
            ax: 2310, ay: 1935, aw: 140, ah: 70, roomA: 1, exitDirA: 'left',
            bx: 2320, by: 2170, bw: 120, bh: 70, roomB: 2, exitDirB: 'down',
            fadeEffect: true, requireFlag: 'none', color: '#38bdf8'
        },
        {
            id: 'tr_r2_r3', kindType: 'transition', name: 'Комната 2 ↔ Мрачная Топь (Комн. 3)',
            ax: 2370, ay: 3310, aw: 165, ah: 30, roomA: 2, exitDirA: 'left',
            bx: 2350, by: 3340, bw: 190, bh: 60, roomB: 3, exitDirB: 'left',
            fadeEffect: true, requireFlag: 'none', color: '#34d399'
        },
        {
            id: 'tr_r3_r4', kindType: 'transition', name: 'Мрачная Топь ↔ Паркур за Ключом',
            ax: 3290, ay: 3700, aw: 55, ah: 150, roomA: 3, exitDirA: 'left',
            bx: 3370, by: 3700, bw: 55, bh: 140, roomB: 4, exitDirB: 'right',
            fadeEffect: true, requireFlag: 'none', color: '#f59e0b'
        },
        {
            id: 'pt_r3_to_r5', kindType: 'portal', name: 'Люк к Боссу (Топь → Арена)',
            x: 1850, y: 4510, w: 160, h: 30,
            targetX: 1920, targetY: 4600,
            room: 3, targetRoom: 5,
            triggerType: 'touch', style: 'portal', fadeEffect: true,
            requireFlag: 'mireLockUnlocked', color: '#ec4899'
        },
        {
            id: 'pt_r5_to_r3', kindType: 'portal', name: 'Выход из Арены Босса → Топь',
            x: 1840, y: 4540, w: 160, h: 20,
            targetX: 1810, targetY: 4480,
            room: 5, targetRoom: 3,
            triggerType: 'touch', style: 'door', fadeEffect: true,
            requireFlag: 'mireBossDefeated', color: '#ec4899'
        }
    ];

    window.STORY_TRANSITIONS = DEFAULT_TRANSITIONS.map(t => Object.assign({}, t));
    window._ORIGINAL_STORY_TRANSITIONS = DEFAULT_TRANSITIONS.map(t => Object.assign({}, t));

    const DIR_ARROWS = { left: '←', right: '→', up: '↑', down: '↓' };

    // Palette of new objects you can draw directly on the real map
    const DRAW_PRESETS = [
        { id: 'mossy',        icon: '🌿', name: 'Мшистая платформа',     props: { solid: true, mossy: true } },
        { id: 'jumpthrough',  icon: '🪜', name: 'Уступ (Прыжок снизу)',  props: { solid: false, canJumpThrough: true, mossy: true } },
        { id: 'stone',        icon: '🪨', name: 'Каменный блок/пол',     props: { solid: true, isEditorAdded: true } },
        { id: 'wall',         icon: '🧱', name: 'Стена (Wall-Jump)',     props: { solid: true, isWall: true, isEditorAdded: true } },
        { id: 'ceiling',      icon: '🪨', name: 'Потолок',               props: { solid: true, isCeiling: true, isEditorAdded: true } },
        { id: 'spike',        icon: '▲',  name: 'Шипы (Опасность)',      isSpike: true },
        { id: 'rail',         icon: '🚝', name: 'Подвижная платформа',   props: { solid: true, mossy: true, isMireRailPlatform: true } },
        { id: 'custom_col',   icon: '🎨', name: 'Цветной блок',          props: { solid: true, isEditorAdded: true, customColor: '#3b82f6' } },
        // --- TRANSITIONS (A <-> B) & PORTALS (Entry -> Target) ---
        { id: 'tr_ab',        icon: '↔️', name: 'Переход (Сторона A ↔ B)', isLink: true, kindType: 'transition', color: '#38bdf8' },
        { id: 'pt_touch',     icon: '🌀', name: 'Портал (Касание)',        isLink: true, kindType: 'portal', triggerType: 'touch', style: 'portal', color: '#a855f7' },
        { id: 'pt_down',      icon: '⬇️', name: 'Портал (Нажать ↓)',       isLink: true, kindType: 'portal', triggerType: 'down',  style: 'portal', color: '#facc15' }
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
        // { kind: 'platform'|'spike'|'tr_a'|'tr_b'|'portal'|'portal_target'|'marker'|'hero', ref }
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
        customDrawColor: '#3b82f6'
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
        return true;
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
            if (pay.facingRight !== undefined) pl.facingRight = pay.facingRight;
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

        if (typeof spawnImpactParticles === 'function') {
            spawnImpactParticles(pay.destX + 15, pay.destY + 22, {
                count: 14, color: pay.color || '#38bdf8', coreColor: '#ffffff', speed: 4.2, dirY: -1.4, kind: 'spark'
            });
        }
        if (typeof playSound === 'function') {
            playSound(pay.sound || 'step');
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

        let curRoom = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
        let pw = p1.width || 30, ph = p1.height || 45;
        let px1 = p1.x, py1 = p1.y, px2 = p1.x + pw, py2 = p1.y + ph;

        let downPressed = (typeof keys !== 'undefined' && (keys['ArrowDown'] || keys['KeyS'] || keys['ы'] || keys['Ы'])) ||
                          (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down);
        let upPressed = (typeof keys !== 'undefined' && (keys['ArrowUp'] || keys['KeyW'] || keys['ц'] || keys['Ц'])) ||
                        (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.up);

        let list = window.STORY_TRANSITIONS || [];
        for (let i = 0; i < list.length; i++) {
            let item = list[i];
            if (!item || !isLinkConditionMet(item)) continue;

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
                        color: item.color, sound: 'step'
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
                        color: item.color, sound: 'step'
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
                        color: item.color, sound: 'teleport'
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
                v: '92.0',
                savedAt: Date.now(),
                platforms: getLivePlatforms().map(p => Object.assign({}, p)),
                spikes: getLiveSpikes().map(s => Object.assign({}, s)),
                transitions: getLiveTransitions().map(t => Object.assign({}, t)),
                config: cfg
            }));
            setStatus('💾 Сохранено в текущей карте игры', '#4ade80');
        } catch (e) {
            console.warn('Live world save error:', e);
        }
    }

    function applyEditorWorldOverrides() {
        try {
            let raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return false;
            let data = JSON.parse(raw);
            if (!data || !Array.isArray(data.platforms)) return false;

            let liveP = getLivePlatforms();
            liveP.length = 0;
            data.platforms.forEach(p => liveP.push(Object.assign({}, p)));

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

            if (data.config && window.STORY_CONFIG) {
                for (let k in data.config) {
                    if (typeof data.config[k] === 'number' && !isNaN(data.config[k])) {
                        window.STORY_CONFIG[k] = data.config[k];
                    }
                }
            }
            return true;
        } catch (e) {
            console.warn('Error applying editor overrides:', e);
            return false;
        }
    }
    window.applyEditorWorldOverrides = applyEditorWorldOverrides;

    function resetWorldToOriginal() {
        if (!confirm('Сбросить ВСЕ изменения текущей карты (платформы, шипы, переходы и порталы) к оригиналу?')) return;
        pushUndo();
        localStorage.removeItem(STORAGE_KEY);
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
        if (typeof window.setupStoryPlatforms === 'function') {
            window.setupStoryPlatforms();
        }
        ed.selectedItems = [];
        updateInspectorUI();
        setStatus('🔄 Карта сброшена к оригиналу', '#facc15');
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
        if (item.kind === 'platform' || item.kind === 'spike' || item.kind === 'portal') {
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
                    <span style="font-size: 15px; font-weight: 900; color: #38bdf8; letter-spacing: 0.5px;">🛠 РЕДАКТОР КАРТЫ [v92.0]</span>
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
                    <button id="ed-btn-test" class="ed-ctrl-btn" style="background: #0284c7; border-color: #38bdf8; color: #fff; font-weight: 800; padding: 6px 14px;" title="Закрыть редактор и сразу играть! (F5)">▶ ИГРАТЬ [F5]</button>
                    <button id="ed-btn-close" class="ed-ctrl-btn" style="border-color: #64748b; color: #cbd5e1;" title="Закрыть редактор (Esc)">✕</button>
                </div>
            </div>

            <!-- ZONE TELEPORT BAR -->
            <div id="ed-zone-bar" style="background: #0b1120; border-bottom: 1px solid #1e293b; padding: 5px 12px; display: flex; align-items: center; gap: 6px; overflow-x: auto;">
                <button id="ed-btn-focus-hero" class="ed-ctrl-btn" style="border-color: #22d3ee; color: #67e8f9; font-weight: 700; white-space: nowrap;">🎯 К герою</button>
                <div style="width: 1px; height: 18px; background: #334155; margin: 0 2px;"></div>
                <div id="ed-zone-buttons" style="display: flex; gap: 5px;"></div>
            </div>

            <!-- MAIN BODY -->
            <div style="flex: 1; display: flex; position: relative; overflow: hidden;">

                <!-- LEFT SIDEBAR: TOOLS & CREATE PALETTE -->
                <div style="width: 248px; background: #0f172a; border-right: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex-shrink: 0;">
                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Инструменты</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                            <button id="tool-select" class="ed-tool-btn active" title="Выбирать, выделять рамкой, двигать и растягивать (1 / V)">👆 Выбор / Двиг</button>
                            <button id="tool-marquee" class="ed-tool-btn" title="Выделить прямоугольником целую часть карты и перетащить её (M)">⬚ Выделить часть</button>
                            <button id="tool-draw" class="ed-tool-btn" title="Рисовать блоки, шипы, переходы или порталы (2 / B)">➕ Добавить</button>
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
                        <div style="font-size: 10.5px; font-weight: 800; color: #c084fc; text-transform: uppercase; margin-bottom: 5px;">↔️ Переходы (A↔B) и 🌀 Порталы</div>
                        <div id="ed-draw-palette-transitions" style="display: flex; flex-direction: column; gap: 4px;"></div>
                    </div>

                    <div style="margin-top: auto; background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 7px; font-size: 10.5px; color: #cbd5e1; line-height: 1.45;">
                        <b>Разница:</b><br>
                        • <b>↔️ Переход (A↔B)</b>: вошёл в <b>A</b> → вышел из <b>B</b>, вошёл в <b>B</b> → вышел из <b>A</b>.<br>
                        • <b>🌀 Портал</b>: телепорт со сдвигом в настраиваемую точку <b>🎯 ВЫХОД</b>.<br>
                        • <b>Рамка</b>: тяни по пустому месту → двигай выделенный кусок целиком!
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
                <div style="width: 270px; background: #0f172a; border-left: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex-shrink: 0;">
                    <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; border-bottom: 1px solid #1e293b; padding-bottom: 6px;">📐 Настройка объекта</div>
                    <div id="ed-inspector-body" style="font-size: 12px; color: #94a3b8;"></div>
                </div>
            </div>

            <!-- EXPORT / AI NOTE MODAL -->
            <div id="ed-modal-export" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 100000; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: #0f172a; border: 2px solid #a855f7; border-radius: 12px; max-width: 680px; width: 100%; padding: 20px; box-shadow: 0 0 35px rgba(168,85,247,0.4); display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 15px; font-weight: 900; color: #d8b4fe;">💬 ЭКСПОРТ ТЕКУЩЕЙ КАРТЫ И ПЕРЕХОДОВ ДЛЯ ИИ</span>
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
            (pr.isLink ? trBox : blockBox).appendChild(b);
        });

        setupEventListeners();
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

                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11.5px;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="tr-fade" ${tr.fadeEffect !== false ? 'checked' : ''}> Затемнение экрана</label>
                    <input type="color" id="tr-color" value="${tr.color || '#38bdf8'}" style="width:28px; height:20px; border:none; background:transparent; cursor:pointer;">
                </div>

                <div style="display:flex; gap:6px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
            styleNumInputs();

            document.getElementById('tr-name').onchange = e => { pushUndo(); tr.name = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('tr-fade').onchange = e => { pushUndo(); tr.fadeEffect = e.target.checked; saveWorldOverrides(); };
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

                <label style="font-size:11px; color:#94a3b8;">Внешний вид:</label>
                <select id="pt-style" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:3px 0 8px 0;">
                    <option value="portal" ${pt.style === 'portal' ? 'selected' : ''}>Светящийся вихрь (Портал)</option>
                    <option value="door"   ${pt.style === 'door'   ? 'selected' : ''}>Светящаяся арка / дверь</option>
                </select>

                <label style="font-size:11px; color:#94a3b8;">Условие работы:</label>
                <select id="pt-req" style="width:100%; background:#1e293b; color:#e2e8f0; border:1px solid #475569; border-radius:5px; padding:5px; font-size:11.5px; margin:3px 0 8px 0;">
                    <option value="none"             ${(!pt.requireFlag || pt.requireFlag === 'none') ? 'selected' : ''}>✅ Всегда работает</option>
                    <option value="mireLockUnlocked" ${pt.requireFlag === 'mireLockUnlocked' ? 'selected' : ''}>🔑 После открытия замка Топи</option>
                    <option value="mireBossDefeated" ${pt.requireFlag === 'mireBossDefeated' ? 'selected' : ''}>😈 После победы над Боссом</option>
                </select>

                <div style="display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-size:11.5px;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="pt-fade" ${pt.fadeEffect !== false ? 'checked' : ''}> Плавное затемнение</label>
                    <input type="color" id="pt-color" value="${pt.color || '#a855f7'}" style="width:28px; height:20px; border:none; background:transparent; cursor:pointer;">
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
            document.getElementById('pt-style').onchange = e => { pushUndo(); pt.style = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-req').onchange = e => { pushUndo(); pt.requireFlag = e.target.value; saveWorldOverrides(); renderEditor(); };
            document.getElementById('pt-fade').onchange = e => { pushUndo(); pt.fadeEffect = e.target.checked; saveWorldOverrides(); };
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
            document.getElementById('ins-room').onchange = e => { pushUndo(); applyRoomFlag(p, parseInt(e.target.value, 10)); saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-color').onchange = e => { pushUndo(); p.customColor = e.target.value; p.isEditorAdded = true; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-color-clear').onclick = () => { pushUndo(); delete p.customColor; saveWorldOverrides(); renderEditor(); };
            document.getElementById('ins-dup').onclick = duplicateSelected;
            document.getElementById('ins-del').onclick = deleteSelected;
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
            if (it.kind === 'platform' || it.kind === 'spike' || it.kind === 'portal') {
                it.ref.x += dx; it.ref.y += dy;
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
        let deletables = ed.selectedItems.filter(it => ['platform', 'spike', 'tr_a', 'tr_b', 'portal'].includes(it.kind));
        if (deletables.length === 0) return;

        pushUndo();
        let plats = getLivePlatforms();
        let spikes = getLiveSpikes();
        let trs = getLiveTransitions();

        deletables.forEach(it => {
            if (it.kind === 'platform') { let idx = plats.indexOf(it.ref); if (idx >= 0) plats.splice(idx, 1); }
            else if (it.kind === 'spike') { let idx = spikes.indexOf(it.ref); if (idx >= 0) spikes.splice(idx, 1); }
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
        document.getElementById('ed-btn-test').onclick = launchLivePlaytest;
        document.getElementById('ed-btn-close').onclick = closeMapEditor;
        document.getElementById('ed-btn-focus-hero').onclick = focusOnHero;

        document.getElementById('ed-snap-select').onchange = e => { ed.snap = parseInt(e.target.value, 10) || 1; };
        document.getElementById('ed-draw-color-picker').onchange = e => { ed.customDrawColor = e.target.value; };

        document.getElementById('ed-btn-copy-all').onclick = () => {
            let note = document.getElementById('ed-note-input').value.trim();
            let json = document.getElementById('ed-json-output').value.trim();
            let text = `[ПРАВКИ КАРТЫ И ПЕРЕХОДОВ v92.0]\nЗаметка: ${note || '(нет заметок)'}\n\nКод карты:\n${json}`;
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
                if (hit && ['platform', 'spike', 'tr_a', 'tr_b', 'portal'].includes(hit.kind)) {
                    ed.selectedItems = [hit];
                    deleteSelected();
                }
                return;
            }

            if (ed.tool === 'draw') {
                ed.dragMode = 'draw';
                let sx = snapVal(w.x), sy = snapVal(w.y);
                ed.dragStartWorld = { x: sx, y: sy };
                ed.drawPreview = { x: sx, y: sy, w: 60, h: 40 };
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
                hud.textContent = `X: ${Math.round(w.x)} | Y: ${Math.round(w.y)}  •  ${roomTxt}  •  Платформ: ${getLivePlatforms().length} | Шипов: ${getLiveSpikes().length} | Связей: ${getLiveTransitions().length}`;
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

                if (preset.isLink && preset.kindType === 'transition') {
                    let rn = detectRoomNumberAt(box.x + box.w / 2, box.y + box.h / 2);
                    let tr = {
                        id: 'tr_' + Date.now(),
                        kindType: 'transition',
                        name: 'Переход (A ↔ B)',
                        ax: box.x, ay: box.y, aw: Math.max(45, box.w), ah: Math.max(70, box.h),
                        roomA: rn, exitDirA: 'left',
                        bx: box.x + Math.max(45, box.w) + 180, by: box.y, bw: Math.max(45, box.w), bh: Math.max(70, box.h),
                        roomB: rn, exitDirB: 'right',
                        fadeEffect: true, requireFlag: 'none', color: preset.color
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
                        fadeEffect: true, requireFlag: 'none', color: preset.color
                    };
                    getLiveTransitions().push(pt);
                    ed.selectedItems = [{ kind: 'portal', ref: pt }];
                    setStatus(`🌀 Добавлен ${preset.name}! Перетащи 🎯 ВЫХОД или укажи его кликом справа.`, '#e879f9');
                } else if (preset.isSpike) {
                    let sp = { x: box.x, y: box.y, w: Math.max(24, box.w), h: Math.max(20, box.h) };
                    getLiveSpikes().push(sp);
                    ed.selectedItems = [{ kind: 'spike', ref: sp }];
                    setStatus('▲ Шипы добавлены на карту', '#f87171');
                } else {
                    let plat = Object.assign({ x: box.x, y: box.y, w: Math.max(20, box.w), h: Math.max(16, box.h), isEditorAdded: true }, preset.props);
                    if (preset.id === 'custom_col') plat.customColor = ed.customDrawColor;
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

            ctx.fillStyle = fill; ctx.fillRect(p.x, p.y, p.w, ph);
            if (p.canJumpThrough) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph)); }
            else if (p.mossy && !p.isWall && !p.isCeiling) { ctx.fillStyle = '#22c55e'; ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph)); }

            ctx.lineWidth = (sel ? 3 : 1.5) / ed.zoom;
            ctx.strokeStyle = sel ? '#ffffff' : stroke;
            if (p.solid === false && !p.canJumpThrough) ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
            ctx.strokeRect(p.x, p.y, p.w, ph);
            ctx.setLineDash([]);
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

                    // Double-headed dashed link line A <-> B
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

                    // Side A box
                    drawTransitionSideBox(ctx, item.ax, item.ay, item.aw, item.ah, `A ${DIR_ARROWS[item.exitDirA] || '→'}`, item.name, '#38bdf8', selA);
                    // Side B box
                    drawTransitionSideBox(ctx, item.bx, item.by, item.bw, item.bh, `B ${DIR_ARROWS[item.exitDirB] || '←'}`, '', '#34d399', selB);
                } else {
                    // Portal (Entry -> Target)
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

                    let tag = item.triggerType === 'down' ? '⬇️ НАЖАТЬ ↓' : (item.triggerType === 'up' ? '⬆️ НАЖАТЬ ↑' : '🌀 ПОРТАЛ');
                    drawTransitionSideBox(ctx, item.x, item.y, item.w, item.h, tag, item.name, col, sel);

                    // Draggable Target Bullseye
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
            version: '92.0',
            mode: ed.mode,
            platforms: getLivePlatforms(),
            spikes: getLiveSpikes(),
            transitions: getLiveTransitions(),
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
                display: none; position: fixed; bottom: 14px; left: 14px; z-index: 9000;
                background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
                border: 2px solid #38bdf8; color: #e0f2fe;
                box-shadow: 0 0 18px rgba(56, 189, 248, 0.45);
                font-weight: 900; font-size: 12.5px; padding: 8px 14px;
                border-radius: 8px; cursor: pointer; font-family: sans-serif;
            `;
            btn.innerHTML = `🛠 РЕДАКТОР КАРТЫ [F2]`;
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
