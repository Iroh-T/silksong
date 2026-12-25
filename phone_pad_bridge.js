// Host-side bridge for Phone-Gamepad:
//   - Offline LAN mode via local_server.js WebSocket (when launched with play_local.bat)
//   - Cloud mode via Firebase Realtime DB SSE/REST (when opened directly on GitHub Pages!)
(function (global) {
    'use strict';

    const FIREBASE_DB = (typeof FIREBASE_URL !== 'undefined' && FIREBASE_URL)
        ? FIREBASE_URL
        : 'https://silksong-shelter-default-rtdb.europe-west1.firebasedatabase.app';

    const DEFAULT_PAD_LAYOUT = {
        'joy-base': { xPct: 5, yPct: 48, scale: 1 },
        'm-jmp': { xPct: 84, yPct: 68, scale: 1.05 },
        'm-atk': { xPct: 72, yPct: 58, scale: 1.05 },
        'm-dash': { xPct: 76, yPct: 35, scale: 0.95 },
        'm-spec': { xPct: 62, yPct: 72, scale: 0.95 },
        'm-heal': { xPct: 64, yPct: 42, scale: 0.9 },
        'm-light': { xPct: 86, yPct: 38, scale: 0.85 },
        'm-stance': { xPct: 54, yPct: 56, scale: 0.85 }
    };

    function createEmptyInputs() {
        return {
            left: false, right: false, up: false, down: false,
            jump: false, atk: false, dash: false, spec: false,
            heal: false, light: false, stance: false
        };
    }

    global.phonePadInputs = {
        1: createEmptyInputs(),
        2: createEmptyInputs()
    };
    global.phonePadStatus = { 1: false, 2: false };

    let transportMode = null; // 'lan' | 'cloud' | null
    let hostWs = null;
    let lanInfo = null;
    let activeModalSlot = 2;
    let selectedIp = null;
    let testingState = { 1: false, 2: false };

    // Cloud mode state
    let cloudRoomCode = null;
    const cloudSources = { 1: null, 2: null };
    const cloudLastSeen = { 1: 0, 2: 0 };
    let cloudWatchTimer = null;

    function getCloudRoomCode() {
        if (cloudRoomCode) return cloudRoomCode;
        try {
            const saved = sessionStorage.getItem('shelter_pad_room');
            if (saved && /^[A-Z0-9]{4,8}$/.test(saved)) {
                cloudRoomCode = saved;
                return cloudRoomCode;
            }
        } catch (e) {}
        const code = String(Math.floor(1000 + Math.random() * 9000));
        cloudRoomCode = code;
        try { sessionStorage.setItem('shelter_pad_room', code); } catch (e) {}
        return code;
    }

    function cloudSlotUrl(slot) {
        return `${FIREBASE_DB}/phone_pads/${encodeURIComponent(getCloudRoomCode())}/slot_${slot}`;
    }

    function isHttpOrigin() {
        return location.protocol === 'http:' || location.protocol === 'https:';
    }

    function resetSlotInputs(slot) {
        if (global.phonePadInputs[slot]) {
            Object.assign(global.phonePadInputs[slot], createEmptyInputs());
        }
    }

    function getHostFallbackLayout() {
        try {
            const raw = localStorage.getItem('shelter_mobile_layout_v1');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                    return Object.assign({}, DEFAULT_PAD_LAYOUT, parsed);
                }
            }
        } catch (e) {}
        return Object.assign({}, DEFAULT_PAD_LAYOUT);
    }

    function getLayoutForProfile(profileName) {
        const clean = (profileName || '').trim();
        if (clean && clean !== 'Гость') {
            try {
                const raw = localStorage.getItem('shelter_phone_pad_layout_' + clean);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                        return Object.assign({}, getHostFallbackLayout(), parsed);
                    }
                }
            } catch (e) {}
        }
        return getHostFallbackLayout();
    }
    global.getPhonePadLayoutForProfile = getLayoutForProfile;

    function saveLayoutForProfile(profileName, layoutObj) {
        const clean = (profileName || '').trim();
        if (!clean || clean === 'Гость') return;
        try {
            localStorage.setItem('shelter_phone_pad_layout_' + clean, JSON.stringify(layoutObj));
        } catch (e) {}
    }
    global.savePhonePadLayoutForProfile = saveLayoutForProfile;

    function resolveSlotProfile(slot) {
        try {
            if (slot === 1 && typeof getCurrentUser === 'function') return getCurrentUser() || '';
            if (slot === 2 && typeof getP2User === 'function') return getP2User() || '';
        } catch (e) {}
        return '';
    }

    function wsSendHost(obj) {
        if (hostWs && hostWs.readyState === WebSocket.OPEN) {
            hostWs.send(JSON.stringify(obj));
            return true;
        }
        return false;
    }

    function sendPhonePadLayout(slot, profileName) {
        const s = slot === 1 ? 1 : 2;
        const prof = profileName !== undefined ? profileName : resolveSlotProfile(s);
        const layout = getLayoutForProfile(prof);
        const cleanProf = prof && prof !== 'Гость' ? prof : '';

        if (transportMode === 'lan') {
            wsSendHost({ type: 'layout', slot: s, profile: cleanProf, layout });
        } else if (transportMode === 'cloud') {
            fetch(`${cloudSlotUrl(s)}/state.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profile: cleanProf, layout })
            }).catch(() => {});
        }
    }
    global.sendPhonePadLayout = sendPhonePadLayout;

    function setPhonePadActive(slot, active) {
        const s = slot === 1 ? 1 : 2;
        if (active) {
            sendPhonePadLayout(s);
        } else {
            resetSlotInputs(s);
        }
        if (transportMode === 'lan') {
            wsSendHost({ type: 'state', slot: s, active: !!active });
        } else if (transportMode === 'cloud') {
            fetch(`${cloudSlotUrl(s)}/state.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ active: !!active })
            }).catch(() => {});
        }
    }
    global.setPhonePadActive = setPhonePadActive;

    function refreshStatusBadges() {
        for (const s of [1, 2]) {
            const ok = !!global.phonePadStatus[s];
            const el = document.getElementById('phone-pad-badge-' + s);
            if (el) {
                el.textContent = ok ? '● Подключён' : '○ Ожидание QR';
                el.style.color = ok ? '#4ade80' : '#f59e0b';
            }
        }
        const modalStatus = document.getElementById('phone-pad-modal-status');
        if (modalStatus) {
            const ok = !!global.phonePadStatus[activeModalSlot];
            modalStatus.textContent = ok
                ? '✅ Телефон подключён (Игрок ' + activeModalSlot + ')'
                : '⏳ Ожидание сканирования QR-кода...';
            modalStatus.style.color = ok ? '#4ade80' : '#fbbf24';
        }
        const testBtn = document.getElementById('phone-pad-test-btn');
        if (testBtn) {
            testBtn.textContent = testingState[activeModalSlot]
                ? '⏹ Выключить тест (выйти из чёрного экрана)'
                : '📱 Тест кнопок (чёрный экран)';
        }
    }

    function notifyDuoUi() {
        refreshStatusBadges();
        if (typeof global.updateDuoSubOptions === 'function') {
            const duoEl = document.getElementById('input-2p');
            if (duoEl && duoEl.style.display !== 'none') {
                global.updateDuoSubOptions();
            }
        }
    }

    // --- LAN Mode (local_server.js WebSocket, zero internet) ---
    function connectHostWs() {
        if (!isHttpOrigin()) return;
        if (hostWs && (hostWs.readyState === WebSocket.OPEN || hostWs.readyState === WebSocket.CONNECTING)) return;
        const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        try {
            hostWs = new WebSocket(`${proto}//${location.host}/ws?role=host`);
        } catch (e) {
            return;
        }
        hostWs.onopen = () => refreshStatusBadges();
        hostWs.onmessage = (ev) => {
            let msg;
            try { msg = JSON.parse(ev.data); } catch (e) { return; }
            const slot = msg.slot === 1 ? 1 : 2;
            if (msg.type === 'pad_status') {
                global.phonePadStatus[slot] = !!msg.connected;
                if (!msg.connected) {
                    resetSlotInputs(slot);
                    testingState[slot] = false;
                } else {
                    sendPhonePadLayout(slot);
                }
                notifyDuoUi();
            } else if (msg.type === 'stick') {
                const inp = global.phonePadInputs[slot];
                if (inp) {
                    inp.left = !!msg.left;
                    inp.right = !!msg.right;
                    inp.up = !!msg.up;
                    inp.down = !!msg.down;
                }
            } else if (msg.type === 'input') {
                const inp = global.phonePadInputs[slot];
                if (inp && msg.btn && Object.prototype.hasOwnProperty.call(inp, msg.btn)) {
                    inp[msg.btn] = !!msg.down;
                }
            }
        };
        hostWs.onclose = () => {
            hostWs = null;
            if (transportMode === 'lan') setTimeout(connectHostWs, 2000);
        };
        hostWs.onerror = () => {
            try { hostWs.close(); } catch (e) {}
        };
    }

    // --- Cloud Mode (GitHub Pages via Firebase SSE / REST) ---
    function ensureCloudListener(slot) {
        const s = slot === 1 ? 1 : 2;
        if (cloudSources[s]) return;

        const es = new EventSource(`${cloudSlotUrl(s)}.json`);
        cloudSources[s] = es;

        const handleInputObj = (data) => {
            const inp = global.phonePadInputs[s];
            if (!inp || !data || typeof data !== 'object') return;
            for (const k of Object.keys(inp)) {
                if (Object.prototype.hasOwnProperty.call(data, k)) {
                    inp[k] = !!data[k];
                }
            }
        };

        const handleMetaObj = (meta) => {
            if (!meta || typeof meta !== 'object') return;
            const prev = !!global.phonePadStatus[s];
            if (meta.connected === false) {
                global.phonePadStatus[s] = false;
                cloudLastSeen[s] = 0;
                resetSlotInputs(s);
                testingState[s] = false;
            } else if (meta.connected === true) {
                cloudLastSeen[s] = Date.now();
                global.phonePadStatus[s] = true;
                if (!prev) sendPhonePadLayout(s);
            }
            if (prev !== global.phonePadStatus[s]) notifyDuoUi();
        };

        es.addEventListener('put', (ev) => {
            try {
                const parsed = JSON.parse(ev.data);
                if (!parsed) return;
                if (parsed.path === '/' && parsed.data && typeof parsed.data === 'object') {
                    if (parsed.data.meta) handleMetaObj(parsed.data.meta);
                    if (parsed.data.input) handleInputObj(parsed.data.input);
                } else if (parsed.path === '/meta') {
                    handleMetaObj(parsed.data);
                } else if (parsed.path === '/input') {
                    handleInputObj(parsed.data);
                }
            } catch (e) {}
        });

        es.addEventListener('patch', (ev) => {
            try {
                const parsed = JSON.parse(ev.data);
                if (!parsed || !parsed.data) return;
                if (parsed.path === '/') {
                    if (parsed.data.meta) handleMetaObj(parsed.data.meta);
                    if (parsed.data.input) handleInputObj(parsed.data.input);
                } else if (parsed.path === '/meta') {
                    handleMetaObj(parsed.data);
                } else if (parsed.path === '/input') {
                    handleInputObj(parsed.data);
                }
            } catch (e) {}
        });

        if (!cloudWatchTimer) {
            cloudWatchTimer = setInterval(() => {
                const now = Date.now();
                for (const id of [1, 2]) {
                    if (global.phonePadStatus[id] && cloudLastSeen[id] > 0 && now - cloudLastSeen[id] > 12000) {
                        global.phonePadStatus[id] = false;
                        resetSlotInputs(id);
                        testingState[id] = false;
                        notifyDuoUi();
                    }
                }
            }, 3000);
        }
    }

    async function detectTransportMode() {
        if (transportMode) return transportMode;
        if (isHttpOrigin()) {
            try {
                const resp = await fetch('/api/lan-info', { cache: 'no-store' });
                if (resp.ok) {
                    const data = await resp.json();
                    if (data && data.ok) {
                        lanInfo = data;
                        transportMode = 'lan';
                        connectHostWs();
                        return 'lan';
                    }
                }
            } catch (e) {}
        }
        // GitHub Pages (or any static host): use Firebase Cloud Relay!
        transportMode = 'cloud';
        ensureCloudListener(1);
        ensureCloudListener(2);
        return 'cloud';
    }

    function getCurrentPadBaseUrl() {
        if (isHttpOrigin()) {
            return location.href.split('?')[0].split('#')[0].replace(/\/[^/]*$/, '/');
        }
        return '';
    }

    function ensureModal() {
        let modal = document.getElementById('phone-pad-qr-modal');
        if (modal) return modal;
        modal = document.createElement('div');
        modal.id = 'phone-pad-qr-modal';
        modal.style.cssText = [
            'position:fixed', 'inset:0', 'background:rgba(0,0,0,0.82)',
            'display:none', 'align-items:center', 'justify-content:center',
            'z-index:9999', 'padding:16px'
        ].join(';');

        modal.innerHTML = `
            <div style="background:#0b1220; border:2px solid #00ffff; border-radius:12px; padding:18px 20px; max-width:390px; width:100%; text-align:center; color:#f1f5f9; box-shadow:0 0 28px rgba(0,255,255,0.28);">
                <div style="font-size:18px; font-weight:800; color:#00ffff; margin-bottom:2px;" id="phone-pad-modal-title">📱 ТЕЛЕФОН-ДЖОЙСТИК</div>
                <div id="phone-pad-mode-pill" style="display:inline-block; font-size:11px; font-weight:700; padding:2px 10px; border-radius:999px; margin-bottom:8px; border:1px solid #38bdf8; color:#7dd3fc;">Определение режима...</div>
                <div id="phone-pad-modal-status" style="font-size:13px; color:#fbbf24; margin-bottom:10px; font-weight:bold;">⏳ Ожидание сканирования QR-кода...</div>

                <div id="phone-pad-file-warning" style="display:none; background:rgba(245,158,11,0.12); border:1px solid #f59e0b; border-radius:8px; padding:10px; font-size:12.5px; color:#fde68a; line-height:1.45; margin-bottom:12px;">
                    Сейчас игра открыта как файл (<code>file://</code>).<br><br>
                    Открой её через <b>GitHub Pages</b> (для игры по QR через интернет) или запусти <b>play_local.bat</b> (для игры без интернета).
                </div>

                <div id="phone-pad-qr-wrap" style="display:flex; flex-direction:column; align-items:center;">
                    <canvas id="phone-pad-qr-canvas" style="background:#fff; padding:8px; border-radius:10px; margin-bottom:8px;"></canvas>
                    <div id="phone-pad-ip-wrap" style="display:none; margin-bottom:8px; width:100%;">
                        <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:3px;">Выбор сети (Wi-Fi / Точка доступа / USB-модем):</label>
                        <select id="phone-pad-ip-select" style="width:100%; padding:5px 8px; border-radius:6px; background:#0f172a; color:#e2e8f0; border:1px solid #334155; font-size:12px;"></select>
                    </div>
                    <div id="phone-pad-url-text" style="font-size:11px; color:#7dd3fc; word-break:break-all; background:#0f172a; padding:6px 10px; border-radius:6px; border:1px solid #1e293b; width:100%; margin-bottom:10px;"></div>
                    <button id="phone-pad-test-btn" class="menu-btn" style="width:100%; font-size:12.5px; padding:7px 10px; margin:4px 0; border-color:#22c55e; color:#86efac;" type="button">📱 Тест кнопок (чёрный экран)</button>
                </div>

                <button id="phone-pad-close-btn" class="menu-btn" style="width:100%; font-size:13px; padding:7px 10px; margin-top:6px; border-color:#64748b; color:#cbd5e1;" type="button">Закрыть</button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('phone-pad-close-btn').addEventListener('click', () => {
            modal.style.display = 'none';
        });
        document.getElementById('phone-pad-test-btn').addEventListener('click', () => {
            testingState[activeModalSlot] = !testingState[activeModalSlot];
            setPhonePadActive(activeModalSlot, testingState[activeModalSlot]);
            refreshStatusBadges();
        });
        document.getElementById('phone-pad-ip-select').addEventListener('change', (e) => {
            selectedIp = e.target.value;
            renderModalQr();
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });

        return modal;
    }

    function renderModalQr() {
        const canvas = document.getElementById('phone-pad-qr-canvas');
        const urlText = document.getElementById('phone-pad-url-text');
        const pill = document.getElementById('phone-pad-mode-pill');
        let url = '';

        if (transportMode === 'lan') {
            const port = (lanInfo && lanInfo.port) || location.port || '8080';
            const ip = selectedIp || (lanInfo && lanInfo.primaryIp) || location.hostname || '127.0.0.1';
            url = `http://${ip}:${port}/phone_pad.html?slot=${activeModalSlot}`;
            if (pill) {
                pill.textContent = '📶 Локальная сеть (без интернета)';
                pill.style.borderColor = '#22c55e';
                pill.style.color = '#86efac';
            }
        } else {
            const code = getCloudRoomCode();
            const base = getCurrentPadBaseUrl();
            url = `${base}phone_pad.html?slot=${activeModalSlot}&mode=cloud&room=${code}`;
            if (pill) {
                pill.textContent = `☁️ GitHub / Онлайн • Код: ${code}`;
                pill.style.borderColor = '#38bdf8';
                pill.style.color = '#7dd3fc';
            }
        }

        if (urlText) urlText.textContent = url;
        if (canvas && typeof global.renderOfflineQRCode === 'function') {
            global.renderOfflineQRCode(canvas, url, 210);
        }
    }

    async function openPhonePadModal(slot) {
        activeModalSlot = slot === 1 ? 1 : 2;
        const modal = ensureModal();
        const title = document.getElementById('phone-pad-modal-title');
        if (title) title.textContent = '📱 ТЕЛЕФОН-ДЖОЙСТИК (ИГРОК ' + activeModalSlot + ')';
        modal.style.display = 'flex';

        const warn = document.getElementById('phone-pad-file-warning');
        const qrWrap = document.getElementById('phone-pad-qr-wrap');
        const ipWrap = document.getElementById('phone-pad-ip-wrap');

        if (!isHttpOrigin()) {
            if (warn) warn.style.display = 'block';
            if (qrWrap) qrWrap.style.display = 'none';
            const pill = document.getElementById('phone-pad-mode-pill');
            if (pill) {
                pill.textContent = '⚠️ Открыт как file://';
                pill.style.borderColor = '#f59e0b';
                pill.style.color = '#fde68a';
            }
            const st = document.getElementById('phone-pad-modal-status');
            if (st) {
                st.textContent = 'Открой через GitHub Pages или play_local.bat';
                st.style.color = '#f59e0b';
            }
            return;
        }

        if (warn) warn.style.display = 'none';
        if (qrWrap) qrWrap.style.display = 'flex';

        const mode = await detectTransportMode();
        if (mode === 'lan' && lanInfo) {
            if (lanInfo.ips && lanInfo.ips.length) {
                if (!selectedIp || !lanInfo.ips.some(i => i.address === selectedIp)) {
                    selectedIp = lanInfo.primaryIp;
                }
                const ipSel = document.getElementById('phone-pad-ip-select');
                if (ipWrap && ipSel) {
                    ipSel.innerHTML = '';
                    for (const item of lanInfo.ips) {
                        const opt = document.createElement('option');
                        opt.value = item.address;
                        opt.textContent = `${item.name} — ${item.address}`;
                        if (item.address === selectedIp) opt.selected = true;
                        ipSel.appendChild(opt);
                    }
                    ipWrap.style.display = lanInfo.ips.length > 1 ? 'block' : 'none';
                }
            }
            if (lanInfo.padCount) {
                global.phonePadStatus[1] = lanInfo.padCount[1] > 0;
                global.phonePadStatus[2] = lanInfo.padCount[2] > 0;
            }
        } else {
            if (ipWrap) ipWrap.style.display = 'none';
            ensureCloudListener(activeModalSlot);
        }

        renderModalQr();
        refreshStatusBadges();
    }
    global.openPhonePadModal = openPhonePadModal;

    // Auto-detect transport on page load
    if (isHttpOrigin()) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', detectTransportMode);
        } else {
            detectTransportMode();
        }
    }
})(window);
