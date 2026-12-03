// =============================================================================
// SILKSONG v90.1: LIVE GAME WORLD MAP EDITOR (РЫБА / CREATOR ONLY)
// Directly inspect, move, resize, add, delete, and playtest ANY part of the live game map!
// =============================================================================

(function() {
    'use strict';

    const STORAGE_KEY = 'silksong_live_world_v91';

    // Quick-jump zones across the real Story Mode world
    const ZONES = [
        { id: 'forest',   label: '🌲 Лес / Старт',       x: 1200,  y: 180,  zoom: 0.45, room: 1, spawnX: 300,   spawnY: 300 },
        { id: 'pond',     label: '💧 Пруд / Верх',        x: 3900,  y: 150,  zoom: 0.50, room: 1, spawnX: 3600,  spawnY: 300 },
        { id: 'trials',   label: '⚔️ Испытания / Тётя',  x: 6100,  y: 650,  zoom: 0.42, room: 1, spawnX: 5000,  spawnY: 790 },
        { id: 'room1',    label: '🕳️ Комн. 1 (Паркур)',   x: 1750,  y: 1450, zoom: 0.48, room: 1, spawnX: 2050,  spawnY: 880 },
        { id: 'room2',    label: '📜 Комн. 2 (Свиток)',   x: 8880,  y: 1350, zoom: 0.55, room: 2, spawnX: 9350,  spawnY: 1060 },
        { id: 'room3',    label: '🌧️ Комн. 3 (Топь)',     x: 12050, y: 1480, zoom: 0.48, room: 3, spawnX: 11210, spawnY: 1495 },
        { id: 'room4',    label: '🔑 Комн. 4 (Рельсы)',   x: 14800, y: 1400, zoom: 0.55, room: 4, spawnX: 14120, spawnY: 1565 },
        { id: 'room5',    label: '😈 Комн. 5 (Босс)',     x: 17500, y: 1200, zoom: 0.85, room: 5, spawnX: 17120, spawnY: 1310 }
    ];

    // Palette of new objects you can draw directly on the real map
    const DRAW_PRESETS = [
        { id: 'mossy',      icon: '🌿', name: 'Мшистая платформа',  props: { solid: true, mossy: true } },
        { id: 'jumpthrough',icon: '🪜', name: 'Уступ (Прыжок снизу)', props: { solid: false, canJumpThrough: true, mossy: true } },
        { id: 'stone',      icon: '🪨', name: 'Каменный блок/пол',  props: { solid: true, isEditorAdded: true } },
        { id: 'wall',       icon: '🧱', name: 'Стена (Wall-Jump)',  props: { solid: true, isWall: true, isEditorAdded: true } },
        { id: 'ceiling',    icon: '🪨', name: 'Потолок',            props: { solid: true, isCeiling: true, isEditorAdded: true } },
        { id: 'spike',      icon: '▲',  name: 'Шипы (Опасность)',   isSpike: true },
        { id: 'rail',       icon: '🚝', name: 'Подвижная платформа',props: { solid: true, mossy: true, isMireRailPlatform: true } },
        { id: 'custom_col', icon: '🎨', name: 'Цветной блок',       props: { solid: true, isEditorAdded: true, customColor: '#3b82f6' } }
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

    let ed = {
        active: false,
        mode: 'story',       // 'story' or 'arena'
        tool: 'select',      // 'select', 'draw', 'teleport', 'erase'
        drawPreset: 'mossy',
        snap: 10,            // 1, 10, 20, 32
        zoom: 0.65,
        camX: 0,
        camY: 0,
        selected: null,      // { kind: 'platform'|'spike'|'marker'|'hero', index, ref }
        dragMode: null,      // 'pan', 'move', 'resize', 'draw'
        resizeHandle: null,  // 'nw','n','ne','e','se','s','sw','w'
        dragStartWorld: { x: 0, y: 0 },
        dragStartScreen: { x: 0, y: 0 },
        origRect: null,
        drawPreview: null,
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
    // 2. LIVE WORLD OVERRIDE PERSISTENCE (Auto-loads inside Story Mode!)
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

    function saveWorldOverrides() {
        if (ed.mode !== 'story') return;
        try {
            let plats = getLivePlatforms().map(p => Object.assign({}, p));
            let spikes = getLiveSpikes().map(s => Object.assign({}, s));
            let cfg = {};
            if (window.STORY_CONFIG) {
                WORLD_MARKERS.forEach(m => {
                    cfg[m.xKey] = window.STORY_CONFIG[m.xKey];
                    cfg[m.yKey] = window.STORY_CONFIG[m.yKey];
                });
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                v: '90.1',
                savedAt: Date.now(),
                platforms: plats,
                spikes: spikes,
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
            if (liveP) {
                liveP.length = 0;
                data.platforms.forEach(p => liveP.push(Object.assign({}, p)));
            }
            let liveS = getLiveSpikes();
            if (liveS && Array.isArray(data.spikes)) {
                liveS.length = 0;
                data.spikes.forEach(s => liveS.push(Object.assign({}, s)));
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
        if (!confirm('Сбросить ВСЕ изменения текущей карты игры к оригиналу?')) return;
        pushUndo();
        localStorage.removeItem(STORAGE_KEY);
        if (window._ORIGINAL_STORY_CONFIG && window.STORY_CONFIG) {
            Object.assign(window.STORY_CONFIG, window._ORIGINAL_STORY_CONFIG);
        }
        if (window._ORIGINAL_STORY_SPIKES && window.STORY_SPIKES) {
            window.STORY_SPIKES.length = 0;
            window._ORIGINAL_STORY_SPIKES.forEach(s => window.STORY_SPIKES.push(Object.assign({}, s)));
        }
        if (typeof window.setupStoryPlatforms === 'function') {
            window.setupStoryPlatforms();
        }
        ed.selected = null;
        updateInspectorUI();
        setStatus('🔄 Карта сброшена к оригиналу', '#facc15');
        renderEditor();
    }

    // =========================================================================
    // 3. UNDO / REDO SNAPSHOTS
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
            config: cfg
        };
    }

    function restoreSnapshot(snap) {
        if (!snap) return;
        let liveP = getLivePlatforms();
        liveP.length = 0;
        snap.platforms.forEach(p => liveP.push(Object.assign({}, p)));

        let liveS = getLiveSpikes();
        liveS.length = 0;
        snap.spikes.forEach(s => liveS.push(Object.assign({}, s)));

        if (snap.config && window.STORY_CONFIG) {
            for (let k in snap.config) window.STORY_CONFIG[k] = snap.config[k];
        }
        ed.selected = null;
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
        let snap = ed.undoStack.pop();
        restoreSnapshot(snap);
        setStatus('↩️ Отменено', '#38bdf8');
    }

    function redo() {
        if (ed.redoStack.length === 0) return;
        ed.undoStack.push(createSnapshot());
        let snap = ed.redoStack.pop();
        restoreSnapshot(snap);
        setStatus('↪️ Повторено', '#38bdf8');
    }

    // =========================================================================
    // 4. COORDINATE HELPERS & ROOM AUTO-TAGGING
    // =========================================================================
    function snapVal(v) {
        if (ed.snap <= 1) return Math.round(v);
        return Math.round(v / ed.snap) * ed.snap;
    }

    function screenToWorld(sx, sy) {
        let cv = document.getElementById('editorCanvas');
        let rect = cv.getBoundingClientRect();
        let mx = sx - rect.left;
        let my = sy - rect.top;
        return {
            x: ed.camX + (mx - cv.width / 2) / ed.zoom,
            y: ed.camY + (my - cv.height / 2) / ed.zoom
        };
    }

    function worldToScreen(wx, wy) {
        let cv = document.getElementById('editorCanvas');
        return {
            x: (wx - ed.camX) * ed.zoom + cv.width / 2,
            y: (wy - ed.camY) * ed.zoom + cv.height / 2
        };
    }

    function detectRoomNumberAt(x, y) {
        if (x >= 16900) return 5;
        if (x >= 13900) return 4;
        if (x >= 10900) return 3;
        if (x >= 8100 && x <= 9700) return 2;
        if (x >= 1000 && x <= 2550 && y >= 890) return 1;
        return 0; // Forest / Upper / Trials / General
    }

    function applyRoomFlag(plat, roomNum) {
        delete plat.isRoom1;
        delete plat.isRoom2;
        delete plat.isRoom3;
        delete plat.isRoom4;
        delete plat.isRoom5;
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

    // =========================================================================
    // 5. HIT-TESTING & RESIZE HANDLES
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
        if (!ed.selected || (ed.selected.kind !== 'platform' && ed.selected.kind !== 'spike')) return null;
        let r = ed.selected.ref;
        if (!r) return null;
        let hitRadius = Math.max(8, 11 / ed.zoom);
        let handles = getHandlesForRect(r);
        for (let h of handles) {
            if (Math.abs(wx - h.x) <= hitRadius && Math.abs(wy - h.y) <= hitRadius) {
                return h.id;
            }
        }
        return null;
    }

    function hitTestObject(wx, wy) {
        // 1. Hero marker
        if (typeof players !== 'undefined' && players[0]) {
            let p = players[0];
            let pw = p.width || 30, ph = p.height || 45;
            if (wx >= p.x - 10 && wx <= p.x + pw + 10 && wy >= p.y - 10 && wy <= p.y + ph + 10) {
                return { kind: 'hero', index: 0, ref: p };
            }
        }

        // 2. Story world markers (Benches, Altar, NPCs, Gates)
        if (ed.mode === 'story' && window.STORY_CONFIG) {
            let r = Math.max(22, 20 / ed.zoom);
            for (let i = 0; i < WORLD_MARKERS.length; i++) {
                let m = WORLD_MARKERS[i];
                let mx = window.STORY_CONFIG[m.xKey];
                let my = window.STORY_CONFIG[m.yKey] - 22;
                if (Math.hypot(wx - mx, wy - my) <= r) {
                    return { kind: 'marker', index: i, ref: m };
                }
            }
        }

        // 3. Spikes (reverse order = topmost first)
        if (ed.mode === 'story') {
            let spikes = getLiveSpikes();
            for (let i = spikes.length - 1; i >= 0; i--) {
                let sp = spikes[i];
                if (wx >= sp.x && wx <= sp.x + sp.w && wy >= sp.y - 14 && wy <= sp.y + (sp.h || 26)) {
                    return { kind: 'spike', index: i, ref: sp };
                }
            }
        }

        // 4. Platforms (reverse order = topmost/newest first)
        let plats = getLivePlatforms();
        for (let i = plats.length - 1; i >= 0; i--) {
            let p = plats[i];
            let ph = p.h || 24;
            if (wx >= p.x && wx <= p.x + p.w && wy >= p.y && wy <= p.y + ph) {
                return { kind: 'platform', index: i, ref: p };
            }
        }

        return null;
    }

    // =========================================================================
    // 6. UI CONSTRUCTION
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
                    <span style="font-size: 15px; font-weight: 900; color: #38bdf8; letter-spacing: 0.5px;">🛠 РЕДАКТОР ТЕКУЩЕЙ КАРТЫ (РЫБА)</span>
                    <span id="ed-mode-badge" style="font-size: 11px; font-weight: 800; background: #1e3a8a; color: #bae6fd; padding: 3px 8px; border-radius: 5px;">СЮЖЕТНЫЙ МИР</span>
                    <span id="ed-status" style="font-size: 11px; color: #94a3b8;">Готов</span>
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
                    <button id="ed-btn-export" class="ed-ctrl-btn" style="border-color: #a855f7; color: #d8b4fe;" title="Экспорт изменений и заметка для ИИ">📋 Экспорт / Заметка</button>
                    <button id="ed-btn-test" class="ed-ctrl-btn" style="background: #0284c7; border-color: #38bdf8; color: #fff; font-weight: 800; padding: 6px 14px;" title="Закрыть редактор и сразу играть на этой карте! (F5)">▶ ИГРАТЬ / ТЕСТ [F5]</button>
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
                <div style="width: 235px; background: #0f172a; border-right: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; flex-shrink: 0;">
                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Режим работы</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                            <button id="tool-select" class="ed-tool-btn active" title="Выбирать, двигать и растягивать любые блоки (1 / V)">👆 Двигать</button>
                            <button id="tool-draw" class="ed-tool-btn" title="Рисовать новые блоки/шипы (2 / B)">➕ Рисовать</button>
                            <button id="tool-teleport" class="ed-tool-btn" title="Кликни на карту — герой переместится туда (3 / T)">👤 Герой сюда</button>
                            <button id="tool-erase" class="ed-tool-btn" title="Кликни по блоку или шипам, чтобы удалить (4 / E)">🧹 Удалить</button>
                        </div>
                    </div>

                    <div>
                        <div style="font-size: 10.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Что рисовать (при ➕)</div>
                        <div id="ed-draw-palette" style="display: flex; flex-direction: column; gap: 5px;"></div>
                        <div id="ed-custom-color-row" style="display: flex; align-items: center; justify-content: space-between; margin-top: 6px; background: #1e293b; padding: 5px 8px; border-radius: 6px; font-size: 11px;">
                            <span>Цвет блока:</span>
                            <input type="color" id="ed-draw-color-picker" value="#3b82f6" style="width: 34px; height: 22px; border: none; background: transparent; cursor: pointer;">
                        </div>
                    </div>

                    <div style="margin-top: auto; background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 8px; font-size: 10.5px; color: #cbd5e1; line-height: 1.45;">
                        <b>Управление:</b><br>
                        • <b>ЛКМ</b> — выбрать / тянуть углы / рисовать<br>
                        • <b>ПКМ / Колесико / Пробел</b> — двигать камеру<br>
                        • <b>Колесико</b> — приблизить / отдалить<br>
                        • <b>Ctrl+D</b> — дублировать блок<br>
                        • <b>Del</b> — удалить выбранное<br>
                        • <b>Ctrl+Z / Ctrl+Y</b> — отмена / повтор<br>
                        • <b>F5</b> — сразу играть!
                    </div>
                </div>

                <!-- CENTER CANVAS -->
                <div id="ed-canvas-container" style="flex: 1; position: relative; overflow: hidden; background: #040711;">
                    <canvas id="editorCanvas" style="display: block; cursor: default;"></canvas>
                    <div id="ed-coords-hud" style="position: absolute; bottom: 8px; left: 10px; background: rgba(15, 23, 42, 0.85); border: 1px solid #334155; padding: 4px 10px; border-radius: 5px; font-family: monospace; font-size: 11px; color: #94a3b8; pointer-events: none;">
                        X: 0 | Y: 0
                    </div>
                </div>

                <!-- RIGHT SIDEBAR: LIVE OBJECT INSPECTOR -->
                <div style="width: 245px; background: #0f172a; border-left: 1px solid #334155; padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex-shrink: 0;">
                    <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; border-bottom: 1px solid #1e293b; padding-bottom: 6px;">📐 Свойства объекта</div>
                    <div id="ed-inspector-body" style="font-size: 12px; color: #94a3b8;">
                        Нажми на любую платформу, стену, шипы или скамейку на карте, чтобы изменить её размер, положение или свойства.
                    </div>
                </div>
            </div>

            <!-- EXPORT / AI NOTE MODAL -->
            <div id="ed-modal-export" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 100000; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: #0f172a; border: 2px solid #a855f7; border-radius: 12px; max-width: 680px; width: 100%; padding: 20px; box-shadow: 0 0 35px rgba(168,85,247,0.4); display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 15px; font-weight: 900; color: #d8b4fe;">💬 ЭКСПОРТ ТЕКУЩЕЙ КАРТЫ И ЗАМЕТКА ДЛЯ ИИ</span>
                        <button class="ed-ctrl-btn" onclick="document.getElementById('ed-modal-export').style.display='none'">✕</button>
                    </div>
                    <div style="font-size: 12px; color: #cbd5e1;">
                        Все твои правки уже работают в игре и сохраняются автоматически. Если хочешь, чтобы я <b>навсегда вшил их в код игры</b> или добавил новый объект — напиши заметку и скопируй сообщение для чата:
                    </div>
                    <div>
                        <label style="font-size: 11px; color: #a5f3fc; font-weight: bold;">ТВОЯ ЗАМЕТКА / ПОЖЕЛАНИЕ:</label>
                        <textarea id="ed-note-input" rows="3" style="width: 100%; background: #1e293b; border: 1px solid #475569; color: #fff; padding: 8px; border-radius: 6px; box-sizing: border-box; resize: vertical;" placeholder="Например: Вшей эти изменения в Комнату 3 и добавь туда движущуюся платформу..."></textarea>
                    </div>
                    <div>
                        <label style="font-size: 11px; color: #94a3b8; font-weight: bold;">ЭКСПОРТ КАРТЫ (JSON):</label>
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

        // Populate Draw Palette
        let palBox = document.getElementById('ed-draw-palette');
        DRAW_PRESETS.forEach(pr => {
            let b = document.createElement('button');
            b.className = `ed-pal-btn ${pr.id === ed.drawPreset ? 'active' : ''}`;
            b.dataset.presetId = pr.id;
            b.innerHTML = `<span style="font-size: 15px;">${pr.icon}</span><span style="font-size: 11.5px;">${pr.name}</span>`;
            b.onclick = () => {
                ed.drawPreset = pr.id;
                document.querySelectorAll('.ed-pal-btn').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                setTool('draw');
            };
            palBox.appendChild(b);
        });

        setupEventListeners();
    }

    function setStatus(msg, color = '#94a3b8') {
        let s = document.getElementById('ed-status');
        if (s) {
            s.textContent = msg;
            s.style.color = color;
        }
    }

    function setTool(t) {
        ed.tool = t;
        document.querySelectorAll('.ed-tool-btn').forEach(b => b.classList.remove('active'));
        let btn = document.getElementById(`tool-${t}`);
        if (btn) btn.classList.add('active');
        let cv = document.getElementById('editorCanvas');
        if (cv) {
            cv.style.cursor = (t === 'draw' || t === 'teleport') ? 'crosshair' : (t === 'erase' ? 'not-allowed' : 'default');
        }
        renderEditor();
    }

    function jumpToZone(zoneId) {
        let z = ZONES.find(item => item.id === zoneId);
        if (!z) return;
        ed.activeZoneId = z.id;
        ed.camX = z.x;
        ed.camY = z.y;
        ed.zoom = z.zoom;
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
    // 7. RIGHT-SIDE LIVE INSPECTOR UI
    // =========================================================================
    function updateInspectorUI() {
        let box = document.getElementById('ed-inspector-body');
        if (!box) return;

        if (!ed.selected || !ed.selected.ref) {
            box.innerHTML = `<div style="color:#64748b; line-height:1.5;">Кликни на любой блок, стену, шипы, скамейку или героя на карте.<br><br>Можно двигать мышкой, тянуть за 8 белых точек по краям, дублировать (<b>Ctrl+D</b>) или удалять (<b>Del</b>).</div>`;
            return;
        }

        let sel = ed.selected;
        if (sel.kind === 'hero') {
            let p = sel.ref;
            box.innerHTML = `
                <div style="font-weight:800; color:#38bdf8; margin-bottom:8px;">👤 Герой (Игрок 1)</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(p.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(p.y)}" class="ed-num-inp"></label>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Перетащи героя в любое место карты — при нажатии <b>▶ ИГРАТЬ</b> ты окажешься прямо здесь!</div>
            `;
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
                <div style="font-size:11px; color:#94a3b8;">Передвигает реальную точку <code>STORY_CONFIG.${m.xKey}</code> в игре!</div>
            `;
            bindNumberInput('ins-x', v => { if (window.STORY_CONFIG) { pushUndo(); window.STORY_CONFIG[m.xKey] = v; saveWorldOverrides(); renderEditor(); } });
            bindNumberInput('ins-y', v => { if (window.STORY_CONFIG) { pushUndo(); window.STORY_CONFIG[m.yKey] = v; saveWorldOverrides(); renderEditor(); } });
            return;
        }

        if (sel.kind === 'spike') {
            let sp = sel.ref;
            box.innerHTML = `
                <div style="font-weight:800; color:#f87171; margin-bottom:8px;">▲ Шипы #${sel.index + 1}</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
                    <label style="font-size:11px;">X <input id="ins-x" type="number" value="${Math.round(sp.x)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Y <input id="ins-y" type="number" value="${Math.round(sp.y)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Ширина <input id="ins-w" type="number" value="${Math.round(sp.w)}" class="ed-num-inp"></label>
                    <label style="font-size:11px;">Высота <input id="ins-h" type="number" value="${Math.round(sp.h || 26)}" class="ed-num-inp"></label>
                </div>
                <div style="display:flex; gap:6px; margin-top:8px;">
                    <button id="ins-dup" class="ed-ctrl-btn" style="flex:1;">📋 Дубль</button>
                    <button id="ins-del" class="ed-ctrl-btn" style="flex:1; border-color:#ef4444; color:#fca5a5;">🗑️ Удалить</button>
                </div>
            `;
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
                <div style="font-weight:800; color:#38bdf8; margin-bottom:8px;">🧱 Платформа #${sel.index + 1}</div>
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
                        <option value="0" ${roomNum === 0 ? 'selected' : ''}>Общий мир (Лес / Испытания)</option>
                        <option value="1" ${roomNum === 1 ? 'selected' : ''}>Комната 1 (Паркур)</option>
                        <option value="2" ${roomNum === 2 ? 'selected' : ''}>Комната 2 (Свиток)</option>
                        <option value="3" ${roomNum === 3 ? 'selected' : ''}>Комната 3 (Мрачная Топь)</option>
                        <option value="4" ${roomNum === 4 ? 'selected' : ''}>Комната 4 (Рельсы)</option>
                        <option value="5" ${roomNum === 5 ? 'selected' : ''}>Комната 5 (Арена Босса)</option>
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

    function bindNumberInput(id, cb) {
        let el = document.getElementById(id);
        if (!el) return;
        el.style.cssText = 'width:100%; background:#1e293b; border:1px solid #475569; color:#fff; padding:4px 6px; border-radius:4px; box-sizing:border-box; margin-top:2px; font-family:monospace;';
        el.onchange = () => {
            let v = parseFloat(el.value);
            if (!isNaN(v)) cb(v);
        };
    }

    function duplicateSelected() {
        if (!ed.selected || !ed.selected.ref) return;
        if (ed.selected.kind === 'platform') {
            pushUndo();
            let copy = Object.assign({}, ed.selected.ref, { x: ed.selected.ref.x + 30, y: ed.selected.ref.y - 30, isEditorAdded: true });
            let plats = getLivePlatforms();
            plats.push(copy);
            ed.selected = { kind: 'platform', index: plats.length - 1, ref: copy };
            saveWorldOverrides();
            updateInspectorUI();
            renderEditor();
            setStatus('📋 Платформа продублирована', '#38bdf8');
        } else if (ed.selected.kind === 'spike') {
            pushUndo();
            let copy = Object.assign({}, ed.selected.ref, { x: ed.selected.ref.x + 40, y: ed.selected.ref.y });
            let spikes = getLiveSpikes();
            spikes.push(copy);
            ed.selected = { kind: 'spike', index: spikes.length - 1, ref: copy };
            saveWorldOverrides();
            updateInspectorUI();
            renderEditor();
            setStatus('📋 Шипы продублированы', '#f87171');
        }
    }

    function deleteSelected() {
        if (!ed.selected) return;
        if (ed.selected.kind === 'platform') {
            pushUndo();
            getLivePlatforms().splice(ed.selected.index, 1);
            ed.selected = null;
            saveWorldOverrides();
            updateInspectorUI();
            renderEditor();
            setStatus('🗑️ Платформа удалена', '#f87171');
        } else if (ed.selected.kind === 'spike') {
            pushUndo();
            getLiveSpikes().splice(ed.selected.index, 1);
            ed.selected = null;
            saveWorldOverrides();
            updateInspectorUI();
            renderEditor();
            setStatus('🗑️ Шипы удалены', '#f87171');
        }
    }

    function syncHeroRoomFromPos(p) {
        if (!window.storyState) return;
        let rn = detectRoomNumberAt(p.x, p.y);
        window.storyState.currentRoom = rn === 0 ? 1 : rn;
        p.lastSafeX = p.x;
        p.lastSafeY = p.y;
    }

    // =========================================================================
    // 8. EVENTS (MOUSE, DRAG, RESIZE, ZOOM, PAN, HOTKEYS)
    // =========================================================================
    function setupEventListeners() {
        let cv = document.getElementById('editorCanvas');
        let container = document.getElementById('ed-canvas-container');

        document.getElementById('tool-select').onclick = () => setTool('select');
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

        document.getElementById('ed-snap-select').onchange = e => {
            ed.snap = parseInt(e.target.value, 10) || 1;
        };

        document.getElementById('ed-draw-color-picker').onchange = e => {
            ed.customDrawColor = e.target.value;
        };

        document.getElementById('ed-btn-copy-all').onclick = () => {
            let note = document.getElementById('ed-note-input').value.trim();
            let json = document.getElementById('ed-json-output').value.trim();
            let text = `[ПРАВКИ КАРТЫ ИГРЫ РЫБА v90.1]\nЗаметка Создателя: ${note || '(нет заметок)'}\n\nКод карты:\n${json}`;
            navigator.clipboard.writeText(text).then(() => {
                alert('✅ Скопировано! Вставь это сообщение в чат, и я вошью твои правки в код игры.');
                document.getElementById('ed-modal-export').style.display = 'none';
            });
        };

        window.addEventListener('resize', () => { if (ed.active) resizeCanvas(); });

        cv.addEventListener('contextmenu', e => e.preventDefault());

        cv.addEventListener('mousedown', e => {
            let w = screenToWorld(e.clientX, e.clientY);

            // Pan with Right Click, Middle Click, or Space+Left Click
            if (e.button === 1 || e.button === 2 || (e.button === 0 && ed.spaceDown)) {
                ed.dragMode = 'pan';
                ed.dragStartScreen = { x: e.clientX, y: e.clientY };
                ed.origRect = { camX: ed.camX, camY: ed.camY };
                cv.style.cursor = 'grabbing';
                return;
            }

            if (e.button !== 0) return;

            if (ed.tool === 'teleport') {
                teleportHeroTo(snapVal(w.x), snapVal(w.y));
                return;
            }

            if (ed.tool === 'erase') {
                let hit = hitTestObject(w.x, w.y);
                if (hit && (hit.kind === 'platform' || hit.kind === 'spike')) {
                    ed.selected = hit;
                    deleteSelected();
                }
                return;
            }

            if (ed.tool === 'draw') {
                ed.dragMode = 'draw';
                let sx = snapVal(w.x), sy = snapVal(w.y);
                ed.dragStartWorld = { x: sx, y: sy };
                ed.drawPreview = { x: sx, y: sy, w: ed.snap > 1 ? ed.snap : 30, h: 24 };
                renderEditor();
                return;
            }

            // Tool === 'select'
            let handle = hitTestResizeHandle(w.x, w.y);
            if (handle && ed.selected) {
                pushUndo();
                ed.dragMode = 'resize';
                ed.resizeHandle = handle;
                ed.dragStartWorld = { x: w.x, y: w.y };
                let r = ed.selected.ref;
                ed.origRect = { x: r.x, y: r.y, w: r.w, h: r.h || 24 };
                return;
            }

            let hit = hitTestObject(w.x, w.y);
            ed.selected = hit;
            updateInspectorUI();

            if (hit) {
                if (hit.kind !== 'hero') pushUndo();
                ed.dragMode = 'move';
                ed.dragStartWorld = { x: w.x, y: w.y };
                if (hit.kind === 'marker') {
                    ed.origRect = {
                        x: window.STORY_CONFIG[hit.ref.xKey],
                        y: window.STORY_CONFIG[hit.ref.yKey]
                    };
                } else {
                    ed.origRect = { x: hit.ref.x, y: hit.ref.y };
                }
            }
            renderEditor();
        });

        window.addEventListener('mousemove', e => {
            if (!ed.active) return;
            let w = screenToWorld(e.clientX, e.clientY);

            let hud = document.getElementById('ed-coords-hud');
            if (hud) {
                let rn = detectRoomNumberAt(w.x, w.y);
                let roomTxt = rn === 0 ? 'Общий мир / Лес' : `Комната ${rn}`;
                hud.textContent = `X: ${Math.round(w.x)} | Y: ${Math.round(w.y)}  •  ${roomTxt}  •  Платформ: ${getLivePlatforms().length} | Шипов: ${getLiveSpikes().length}`;
            }

            if (ed.dragMode === 'pan') {
                let dx = (e.clientX - ed.dragStartScreen.x) / ed.zoom;
                let dy = (e.clientY - ed.dragStartScreen.y) / ed.zoom;
                ed.camX = ed.origRect.camX - dx;
                ed.camY = ed.origRect.camY - dy;
                renderEditor();
                return;
            }

            if (ed.dragMode === 'move' && ed.selected && ed.selected.ref) {
                let dx = w.x - ed.dragStartWorld.x;
                let dy = w.y - ed.dragStartWorld.y;
                let nx = snapVal(ed.origRect.x + dx);
                let ny = snapVal(ed.origRect.y + dy);

                if (ed.selected.kind === 'marker' && window.STORY_CONFIG) {
                    window.STORY_CONFIG[ed.selected.ref.xKey] = nx;
                    window.STORY_CONFIG[ed.selected.ref.yKey] = ny;
                } else {
                    ed.selected.ref.x = nx;
                    ed.selected.ref.y = ny;
                    if (ed.selected.kind === 'hero') syncHeroRoomFromPos(ed.selected.ref);
                }
                updateInspectorNumbersLive();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'resize' && ed.selected && ed.selected.ref) {
                let r = ed.selected.ref;
                let o = ed.origRect;
                let dx = w.x - ed.dragStartWorld.x;
                let dy = w.y - ed.dragStartWorld.y;
                let h = ed.resizeHandle;

                let left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
                if (h.includes('w')) left = Math.min(right - 12, snapVal(o.x + dx));
                if (h.includes('e')) right = Math.max(left + 12, snapVal(o.x + o.w + dx));
                if (h.includes('n')) top = Math.min(bottom - 12, snapVal(o.y + dy));
                if (h.includes('s')) bottom = Math.max(top + 12, snapVal(o.y + o.h + dy));

                r.x = left;
                r.y = top;
                r.w = right - left;
                r.h = bottom - top;
                updateInspectorNumbersLive();
                renderEditor();
                return;
            }

            if (ed.dragMode === 'draw' && ed.drawPreview) {
                let ex = snapVal(w.x), ey = snapVal(w.y);
                let x1 = Math.min(ed.dragStartWorld.x, ex);
                let y1 = Math.min(ed.dragStartWorld.y, ey);
                let rw = Math.max(20, Math.abs(ex - ed.dragStartWorld.x));
                let rh = Math.max(16, Math.abs(ey - ed.dragStartWorld.y));
                ed.drawPreview = { x: x1, y: y1, w: rw, h: rh };
                renderEditor();
                return;
            }

            // Hover cursor feedback for resize handles
            if (ed.tool === 'select') {
                let handle = hitTestResizeHandle(w.x, w.y);
                if (handle) {
                    const cursors = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
                    cv.style.cursor = cursors[handle] || 'pointer';
                } else {
                    cv.style.cursor = hitTestObject(w.x, w.y) ? 'move' : 'default';
                }
            }
        });

        window.addEventListener('mouseup', () => {
            if (!ed.active) return;

            if (ed.dragMode === 'pan') {
                ed.dragMode = null;
                setTool(ed.tool);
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
                ed.dragMode = null;
                ed.drawPreview = null;

                let preset = DRAW_PRESETS.find(p => p.id === ed.drawPreset) || DRAW_PRESETS[0];
                pushUndo();

                if (preset.isSpike) {
                    let sp = { x: box.x, y: box.y, w: Math.max(24, box.w), h: Math.max(20, box.h) };
                    let spikes = getLiveSpikes();
                    spikes.push(sp);
                    ed.selected = { kind: 'spike', index: spikes.length - 1, ref: sp };
                    setStatus('▲ Шипы добавлены на карту', '#f87171');
                } else {
                    let plat = Object.assign({ x: box.x, y: box.y, w: Math.max(20, box.w), h: Math.max(16, box.h), isEditorAdded: true }, preset.props);
                    if (preset.id === 'custom_col') plat.customColor = ed.customDrawColor;
                    if (ed.mode === 'story') {
                        let rn = detectRoomNumberAt(plat.x + plat.w / 2, plat.y + plat.h / 2);
                        applyRoomFlag(plat, rn);
                    }
                    let plats = getLivePlatforms();
                    plats.push(plat);
                    ed.selected = { kind: 'platform', index: plats.length - 1, ref: plat };
                    setStatus(`➕ Добавлено: ${preset.name}`, '#4ade80');
                }

                saveWorldOverrides();
                updateInspectorUI();
                renderEditor();
            }
        });

        container.addEventListener('wheel', e => {
            e.preventDefault();
            let factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
            changeZoom(factor, e.clientX, e.clientY);
        }, { passive: false });

        window.addEventListener('keydown', e => {
            // Global F2 toggle for РЫБА!
            if (e.key === 'F2' && isCreatorRyba()) {
                e.preventDefault();
                if (ed.active) closeMapEditor();
                else openMapEditor();
                return;
            }
            if (!ed.active) return;

            // Ignore hotkeys while typing in inputs/textareas
            let tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                if (e.key === 'Escape') document.activeElement.blur();
                return;
            }

            if (e.code === 'Space') { e.preventDefault(); ed.spaceDown = true; document.getElementById('editorCanvas').style.cursor = 'grab'; }
            else if (e.key === 'Escape') { e.preventDefault(); closeMapEditor(); }
            else if (e.key === 'F5') { e.preventDefault(); launchLivePlaytest(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); }
            else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
            else if (e.key === '1' || e.key.toLowerCase() === 'v') setTool('select');
            else if (e.key === '2' || e.key.toLowerCase() === 'b') setTool('draw');
            else if (e.key === '3' || e.key.toLowerCase() === 't') setTool('teleport');
            else if (e.key === '4' || e.key.toLowerCase() === 'e') setTool('erase');
            else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { ed.camX -= 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { ed.camX += 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { ed.camY -= 120 / ed.zoom; renderEditor(); }
            else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { ed.camY += 120 / ed.zoom; renderEditor(); }
        });

        window.addEventListener('keyup', e => {
            if (e.code === 'Space' && ed.active) {
                ed.spaceDown = false;
                setTool(ed.tool);
            }
        });
    }

    function updateInspectorNumbersLive() {
        if (!ed.selected || !ed.selected.ref) return;
        let ix = document.getElementById('ins-x');
        let iy = document.getElementById('ins-y');
        let iw = document.getElementById('ins-w');
        let ih = document.getElementById('ins-h');
        if (ed.selected.kind === 'marker' && window.STORY_CONFIG) {
            if (ix) ix.value = Math.round(window.STORY_CONFIG[ed.selected.ref.xKey]);
            if (iy) iy.value = Math.round(window.STORY_CONFIG[ed.selected.ref.yKey]);
        } else {
            if (ix) ix.value = Math.round(ed.selected.ref.x);
            if (iy) iy.value = Math.round(ed.selected.ref.y);
            if (iw && ed.selected.ref.w !== undefined) iw.value = Math.round(ed.selected.ref.w);
            if (ih && ed.selected.ref.h !== undefined) ih.value = Math.round(ed.selected.ref.h || 24);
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
        cv.width = container.clientWidth;
        cv.height = container.clientHeight;
        renderEditor();
    }

    // =========================================================================
    // 9. TELEPORT HERO & LIVE PLAYTEST (▶ ИГРАТЬ / ТЕСТ)
    // =========================================================================
    function teleportHeroTo(wx, wy) {
        if (typeof players !== 'undefined' && players[0]) {
            let p = players[0];
            p.x = wx - (p.width || 30) / 2;
            p.y = wy - (p.height || 45);
            p.vx = 0;
            p.vy = 0;
            syncHeroRoomFromPos(p);
            // Move AI companions too so they don't stay miles away
            for (let i = 1; i < players.length; i++) {
                if (players[i]) {
                    players[i].x = p.x - 35 * i;
                    players[i].y = p.y;
                    players[i].vx = 0;
                    players[i].vy = 0;
                }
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

        // Case 1: Already playing (Story Mode or Boss Arena) -> just unpause & snap camera!
        let mainMenu = document.getElementById('overlay');
        let inLiveGame = mainMenu && mainMenu.style.display === 'none' && typeof players !== 'undefined' && players.length > 0;
        if (inLiveGame) {
            if (typeof isPaused !== 'undefined') isPaused = false;
            if (typeof players !== 'undefined' && players[0] && typeof camX !== 'undefined') {
                let p = players[0];
                if (window.isStoryMode && window.storyState && window.storyState.currentRoom === 5) {
                    camX = 17000;
                    camY = 1000;
                } else {
                    camX = p.x - (typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000) / 2;
                    camY = p.y - (typeof GAME_HEIGHT !== 'undefined' ? GAME_HEIGHT : 400) / 2;
                }
            }
            if (typeof showTutorialAlert === 'function') {
                showTutorialAlert("🛠 Карта обновлена! Нажми [F2] в любой момент, чтобы снова открыть редактор.");
            }
            return;
        }

        // Case 2: Opened from Main Menu -> launch Story Mode right at the edited zone!
        if (mainMenu) mainMenu.style.display = 'none';
        if (typeof window.initStoryPrologue === 'function') {
            window.initStoryPrologue({
                slot: 1,
                checkpointId: 'bench_2_underground',
                guardianDefeated: true,
                bluePowerUnlocked: true,
                dashUnlocked: true,
                healUnlocked: true,
                airMet: true,
                earthMet: true
            });
            // Place hero at pending spawn or active camera center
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
                p.x = targetX;
                p.y = targetY - 25;
                p.vx = 0;
                p.vy = 0;
                syncHeroRoomFromPos(p);
                for (let i = 1; i < players.length; i++) {
                    if (players[i]) {
                        players[i].x = p.x - 30 * i;
                        players[i].y = p.y;
                    }
                }
            }
            if (typeof isPaused !== 'undefined') isPaused = false;
            if (typeof showTutorialAlert === 'function') {
                showTutorialAlert("▶ Тест текущей карты запущен! Нажми [F2], чтобы вернуться в редактор.");
            }
        }
    }

    // =========================================================================
    // 10. RENDERER (Draws the REAL live world cleanly with grid, zones, handles)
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

        // Visible world bounds
        let viewL = ed.camX - (cv.width / 2) / ed.zoom;
        let viewR = ed.camX + (cv.width / 2) / ed.zoom;
        let viewT = ed.camY - (cv.height / 2) / ed.zoom;
        let viewB = ed.camY + (cv.height / 2) / ed.zoom;

        // 1. Adaptive Grid
        let step = ed.zoom < 0.3 ? 100 : (ed.zoom < 0.6 ? 50 : (ed.snap >= 10 ? ed.snap : 20));
        let gx0 = Math.floor(viewL / step) * step;
        let gy0 = Math.floor(viewT / step) * step;
        ctx.lineWidth = 1 / ed.zoom;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        for (let gx = gx0; gx <= viewR; gx += step) {
            ctx.moveTo(gx, viewT); ctx.lineTo(gx, viewB);
        }
        for (let gy = gy0; gy <= viewB; gy += step) {
            ctx.moveTo(viewL, gy); ctx.lineTo(viewR, gy);
        }
        ctx.stroke();

        // Major 500px grid lines
        let major = 500;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.beginPath();
        for (let gx = Math.floor(viewL / major) * major; gx <= viewR; gx += major) {
            ctx.moveTo(gx, viewT); ctx.lineTo(gx, viewB);
        }
        for (let gy = Math.floor(viewT / major) * major; gy <= viewB; gy += major) {
            ctx.moveTo(viewL, gy); ctx.lineTo(viewR, gy);
        }
        ctx.stroke();

        // 2. Room Area Reference Frames (Story Mode)
        if (ed.mode === 'story') {
            drawRoomFrame(ctx, -520, -380, 5080, 1300, 'ЛЕС / ПРУД / ВЕРХ', 'rgba(34, 197, 94, 0.18)');
            drawRoomFrame(ctx, 4780, 420, 2940, 510, 'ИСПЫТАНИЯ И ЗАЛ ТЁТИ', 'rgba(250, 204, 21, 0.18)');
            drawRoomFrame(ctx, 1040, 880, 1450, 1150, 'КОМНАТА 1 (ПАРКУР)', 'rgba(56, 189, 248, 0.22)');
            drawRoomFrame(ctx, 8170, 480, 1410, 1380, 'КОМНАТА 2 (СВИТОК)', 'rgba(168, 85, 247, 0.22)');
            drawRoomFrame(ctx, 11000, 1000, 2150, 960, 'КОМНАТА 3 (МРАЧНАЯ ТОПЬ)', 'rgba(16, 185, 129, 0.22)');
            drawRoomFrame(ctx, 14000, 1000, 1600, 810, 'КОМНАТА 4 (РЕЛЬСЫ / КЛЮЧ)', 'rgba(245, 158, 11, 0.22)');
            drawRoomFrame(ctx, 17000, 1000, 1000, 400, 'КОМНАТА 5 (АРЕНА БОССА)', 'rgba(236, 72, 153, 0.28)');
        }

        // 3. Draw ALL Live Platforms
        let plats = getLivePlatforms();
        for (let i = 0; i < plats.length; i++) {
            let p = plats[i];
            let ph = p.h || 24;
            if (p.x + p.w < viewL - 50 || p.x > viewR + 50 || p.y + ph < viewT - 50 || p.y > viewB + 50) continue;

            let isSel = ed.selected && ed.selected.kind === 'platform' && ed.selected.index === i;

            // Color coding by real platform properties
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

            ctx.fillStyle = fill;
            ctx.fillRect(p.x, p.y, p.w, ph);

            // Top moss / jump-through rim
            if (p.canJumpThrough) {
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph));
            } else if (p.mossy && !p.isWall && !p.isCeiling) {
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(p.x, p.y, p.w, Math.min(5, ph));
            }

            ctx.lineWidth = (isSel ? 3 : 1.5) / ed.zoom;
            ctx.strokeStyle = isSel ? '#ffffff' : stroke;
            if (p.solid === false && !p.canJumpThrough) ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
            ctx.strokeRect(p.x, p.y, p.w, ph);
            ctx.setLineDash([]);
        }

        // 4. Draw ALL Live Spikes
        if (ed.mode === 'story') {
            let spikes = getLiveSpikes();
            for (let i = 0; i < spikes.length; i++) {
                let sp = spikes[i];
                let sh = sp.h || 26;
                if (sp.x + sp.w < viewL - 50 || sp.x > viewR + 50 || sp.y + sh < viewT - 50 || sp.y > viewB + 50) continue;

                let isSel = ed.selected && ed.selected.kind === 'spike' && ed.selected.index === i;
                ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
                ctx.fillRect(sp.x, sp.y, sp.w, sh);

                // Jagged spike teeth
                let tw = 14;
                let cnt = Math.max(1, Math.floor(sp.w / tw));
                ctx.fillStyle = '#ef4444';
                for (let t = 0; t < cnt; t++) {
                    let tx = sp.x + t * tw;
                    ctx.beginPath();
                    ctx.moveTo(tx, sp.y + sh);
                    ctx.lineTo(tx + tw / 2, sp.y - 12);
                    ctx.lineTo(tx + tw, sp.y + sh);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.lineWidth = (isSel ? 3 : 1.5) / ed.zoom;
                ctx.strokeStyle = isSel ? '#ffffff' : '#f87171';
                ctx.strokeRect(sp.x, sp.y, sp.w, sh);
            }
        }

        // 5. Draw Movable Story Markers (Benches, Altar, Gates, NPCs)
        if (ed.mode === 'story' && window.STORY_CONFIG) {
            WORLD_MARKERS.forEach((m, i) => {
                let mx = window.STORY_CONFIG[m.xKey];
                let my = window.STORY_CONFIG[m.yKey];
                if (mx < viewL - 100 || mx > viewR + 100 || my < viewT - 100 || my > viewB + 100) return;

                let isSel = ed.selected && ed.selected.kind === 'marker' && ed.selected.index === i;
                let rad = 18 / Math.max(0.5, ed.zoom);
                ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                ctx.beginPath();
                ctx.arc(mx, my - 22, rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.lineWidth = (isSel ? 3 : 2) / ed.zoom;
                ctx.strokeStyle = isSel ? '#ffffff' : m.color;
                ctx.stroke();

                ctx.font = `${Math.round(16 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(m.icon, mx, my - 22);

                ctx.fillStyle = m.color;
                ctx.font = `bold ${Math.round(11 / Math.max(0.5, ed.zoom))}px sans-serif`;
                ctx.fillText(m.label, mx, my - 22 - rad - 8 / ed.zoom);
            });
        }

        // 6. Draw Live Hero Position Marker
        let heroPos = (typeof players !== 'undefined' && players[0]) ? players[0] : ed._pendingSpawn;
        if (heroPos) {
            let hx = heroPos.x, hy = heroPos.y;
            let hw = heroPos.width || 30, hh = heroPos.height || 45;
            ctx.fillStyle = 'rgba(0, 229, 255, 0.35)';
            ctx.fillRect(hx, hy, hw, hh);
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = 2.5 / ed.zoom;
            ctx.strokeRect(hx, hy, hw, hh);

            ctx.fillStyle = '#00e5ff';
            ctx.font = `bold ${Math.round(12 / Math.max(0.55, ed.zoom))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('👤 ГЕРОЙ', hx + hw / 2, hy - 10 / ed.zoom);
        }

        // 7. Draw Resize Handles on Selected Platform / Spike
        if (ed.selected && (ed.selected.kind === 'platform' || ed.selected.kind === 'spike') && ed.selected.ref) {
            let handles = getHandlesForRect(ed.selected.ref);
            let hs = 8 / ed.zoom;
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2 / ed.zoom;
            handles.forEach(h => {
                ctx.fillRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
                ctx.strokeRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
            });
        }

        // 8. Draw New Box Preview
        if (ed.drawPreview) {
            let dp = ed.drawPreview;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
            ctx.fillRect(dp.x, dp.y, dp.w, dp.h);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2 / ed.zoom;
            ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
            ctx.strokeRect(dp.x, dp.y, dp.w, dp.h);
            ctx.setLineDash([]);

            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.round(12 / Math.max(0.55, ed.zoom))}px monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.round(dp.w)} × ${Math.round(dp.h)}`, dp.x + dp.w / 2, dp.y - 8 / ed.zoom);
        }

        ctx.restore();
    }

    function drawRoomFrame(ctx, x, y, w, h, title, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 / ed.zoom;
        ctx.setLineDash([12 / ed.zoom, 8 / ed.zoom]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
        ctx.fillStyle = color.replace(/0\.\d+\)/, '0.85)');
        ctx.font = `900 ${Math.round(14 / Math.max(0.45, ed.zoom))}px sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(title, x + 12, y - 10 / ed.zoom);
        ctx.restore();
    }

    // =========================================================================
    // 11. EXPORT MODAL
    // =========================================================================
    function openExportModal() {
        let modal = document.getElementById('ed-modal-export');
        let out = document.getElementById('ed-json-output');
        modal.style.display = 'flex';
        out.value = JSON.stringify({
            author: 'РЫБа',
            version: '90.1',
            mode: ed.mode,
            platformsCount: getLivePlatforms().length,
            spikesCount: getLiveSpikes().length,
            platforms: getLivePlatforms(),
            spikes: getLiveSpikes(),
            config: window.STORY_CONFIG || {}
        }, null, 2);
    }

    // =========================================================================
    // 12. OPEN / CLOSE EDITOR
    // =========================================================================
    function openMapEditor() {
        initEditorUI();

        // Determine if we're in Boss Arena vs Story World
        let mainMenu = document.getElementById('overlay');
        let inMenu = !mainMenu || mainMenu.style.display !== 'none';
        if (!inMenu && !window.isStoryMode) {
            ed.mode = 'arena';
        } else {
            ed.mode = 'story';
            // Ensure real Story Map is loaded into `platforms` even from Main Menu!
            if (getLivePlatforms().length < 5 && typeof window.setupStoryPlatforms === 'function') {
                window.setupStoryPlatforms();
            }
        }

        let badge = document.getElementById('ed-mode-badge');
        if (badge) badge.textContent = ed.mode === 'story' ? 'СЮЖЕТНЫЙ МИР (ВСЕ КОМНАТЫ)' : 'ТЕКУЩАЯ БОСС-АРЕНА';
        let zoneBar = document.getElementById('ed-zone-bar');
        if (zoneBar) zoneBar.style.display = ed.mode === 'story' ? 'flex' : 'none';

        if (typeof isPaused !== 'undefined') {
            ed.wasPausedBefore = isPaused;
            isPaused = true;
        }

        ed.active = true;
        ed.selected = null;
        document.getElementById('map-editor-overlay').style.display = 'flex';
        resizeCanvas();

        // Center camera right on the player if playing, otherwise Room 3 or Forest
        if (typeof players !== 'undefined' && players[0] && !inMenu) {
            focusOnHero();
        } else if (ed.mode === 'arena') {
            ed.camX = (typeof ARENA_W !== 'undefined' ? ARENA_W : 1000) / 2;
            ed.camY = 200;
            ed.zoom = 0.85;
            updateZoomUI();
            renderEditor();
        } else {
            jumpToZone(ed.activeZoneId || 'forest');
        }

        updateInspectorUI();
    }

    function closeMapEditor() {
        ed.active = false;
        let overlay = document.getElementById('map-editor-overlay');
        if (overlay) overlay.style.display = 'none';
        if (typeof isPaused !== 'undefined') {
            isPaused = ed.wasPausedBefore;
        }
    }

    window.openMapEditor = openMapEditor;
    window.closeMapEditor = closeMapEditor;
    window.isCreatorRyba = isCreatorRyba;

    // =========================================================================
    // 13. CREATOR BUTTON (Works BOTH in Menu AND Live during Gameplay!)
    // =========================================================================
    function checkAndShowCreatorButton() {
        let btn = document.getElementById('ryba-editor-btn');
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'ryba-editor-btn';
            btn.style.cssText = `
                display: none;
                position: fixed;
                bottom: 14px;
                left: 14px;
                z-index: 9000;
                background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
                border: 2px solid #38bdf8;
                color: #e0f2fe;
                box-shadow: 0 0 18px rgba(56, 189, 248, 0.45);
                font-weight: 900;
                font-size: 12.5px;
                padding: 8px 14px;
                border-radius: 8px;
                cursor: pointer;
                font-family: sans-serif;
            `;
            btn.innerHTML = `🛠 РЕДАКТОР КАРТЫ [F2]`;
            btn.onclick = () => {
                if (ed.active) closeMapEditor();
                else openMapEditor();
            };
            document.body.appendChild(btn);
        }

        setInterval(() => {
            if (btn) {
                btn.style.display = (isCreatorRyba() && !ed.active) ? 'block' : 'none';
            }
        }, 1000);
    }

    document.addEventListener('DOMContentLoaded', checkAndShowCreatorButton);
    window.checkAndShowCreatorButton = checkAndShowCreatorButton;
})();
