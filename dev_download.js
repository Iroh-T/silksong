// ============================================================================
// SILKSONG v92.2: DEVELOPER CODE & ASSETS BUNDLE DOWNLOADER (РЫБа & Ярослав)
// Lets Timur & Yaroslav download the full `silksong` + `стороние модельки`
// folders directly onto PC (File System Access API) or as a single UTF-8 ZIP.
// ============================================================================
(function () {
    'use strict';

    const GITHUB_TREE_API = 'https://api.github.com/repos/Iroh-T/silksong/git/trees/main?recursive=1';
    const FALLBACK_PAGES_BASE = 'https://iroh-t.github.io/silksong/';
    const MODELS_REPO_PREFIX = 'dev_models/';
    const MODELS_FOLDER_NAME = 'стороние модельки';
    const SILKSONG_FOLDER_NAME = 'silksong';

    let cachedManifest = null;
    let activeAbortController = null;
    let isDownloading = false;

    // --- 1. ACCESS CHECK (ONLY TIMUR & YAROSLAV) ---
    function isDevCodeDownloadAllowed(name) {
        let cur = name;
        if (!cur && typeof getCurrentUser === 'function') cur = getCurrentUser();
        if (!cur) return false;
        let low = String(cur).toLowerCase().trim();
        let isTimur = (typeof isCreatorUser === 'function' && isCreatorUser(cur)) ||
                      low === 'рыба' || low === 'admin' || low === 'тимур' || low === 'creator' || low === '降卋神通';
        let isYaroslav = (typeof isCarrotsUser === 'function' && isCarrotsUser(cur)) ||
                         low.includes('carrots') || low.includes('ярослав') || low.includes('yaroslav');
        return isTimur || isYaroslav;
    }
    window.isDevCodeDownloadAllowed = isDevCodeDownloadAllowed;

    function updateDevDownloadButtonVisibility() {
        let btn = document.getElementById('dev-download-code-btn');
        if (!btn) return;
        btn.style.display = isDevCodeDownloadAllowed() ? 'block' : 'none';
    }
    window.updateDevDownloadButtonVisibility = updateDevDownloadButtonVisibility;

    // --- 2. HELPERS ---
    function formatBytes(bytes) {
        if (!bytes || bytes <= 0) return '0 Б';
        if (bytes < 1024) return bytes + ' Б';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ';
        return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
    }

    function encodeRepoPath(relPath) {
        return relPath.split('/').map(seg => encodeURIComponent(seg)).join('/');
    }

    function getDownloadBaseUrl() {
        if (typeof window !== 'undefined' && window.location &&
            (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
            return './';
        }
        return FALLBACK_PAGES_BASE;
    }

    // --- 3. CRC32 & PURE-JS UTF-8 ZIP WRITER (STORE MODE, WINDOWS-SAFE) ---
    const CRC32_TABLE = (function () {
        const tbl = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            }
            tbl[i] = c >>> 0;
        }
        return tbl;
    })();

    function crc32Bytes(uint8) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < uint8.length; i++) {
            c = CRC32_TABLE[(c ^ uint8[i]) & 0xFF] ^ (c >>> 8);
        }
        return (c ^ 0xFFFFFFFF) >>> 0;
    }

    function getDosDateTime(date) {
        const d = date || new Date();
        const year = Math.max(1980, d.getFullYear());
        const dosTime = ((d.getHours() & 0x1F) << 11) |
                        ((d.getMinutes() & 0x3F) << 5) |
                        ((d.getSeconds() >> 1) & 0x1F);
        const dosDate = (((year - 1980) & 0x7F) << 9) |
                        (((d.getMonth() + 1) & 0x0F) << 5) |
                        (d.getDate() & 0x1F);
        return { dosTime, dosDate };
    }

    class DevZipWriter {
        constructor() {
            this.parts = [];
            this.centralDir = [];
            this.offset = 0;
            this.encoder = new TextEncoder();
            const dt = getDosDateTime(new Date());
            this.dosTime = dt.dosTime;
            this.dosDate = dt.dosDate;
        }

        addFile(zipPath, uint8) {
            const nameBytes = this.encoder.encode(zipPath.replace(/\\/g, '/'));
            const crc = crc32Bytes(uint8);
            const size = uint8.byteLength;

            // Local File Header (30 bytes + filename)
            const localHeader = new ArrayBuffer(30 + nameBytes.length);
            const lv = new DataView(localHeader);
            lv.setUint32(0, 0x04034b50, true); // Local file header signature
            lv.setUint16(4, 20, true);         // Version needed (2.0)
            lv.setUint16(6, 0x0800, true);     // General purpose bit 11 = UTF-8 filenames
            lv.setUint16(8, 0, true);          // Compression method = 0 (STORE)
            lv.setUint16(10, this.dosTime, true);
            lv.setUint16(12, this.dosDate, true);
            lv.setUint32(14, crc, true);
            lv.setUint32(18, size, true);      // Compressed size
            lv.setUint32(22, size, true);      // Uncompressed size
            lv.setUint16(26, nameBytes.length, true);
            lv.setUint16(28, 0, true);         // Extra field length
            new Uint8Array(localHeader, 30).set(nameBytes);

            const localOffset = this.offset;
            this.parts.push(new Uint8Array(localHeader), uint8);
            this.offset += 30 + nameBytes.length + size;

            // Central Directory Header (46 bytes + filename)
            const cdHeader = new ArrayBuffer(46 + nameBytes.length);
            const cv = new DataView(cdHeader);
            cv.setUint32(0, 0x02014b50, true); // Central directory signature
            cv.setUint16(4, 20, true);         // Version made by
            cv.setUint16(6, 20, true);         // Version needed
            cv.setUint16(8, 0x0800, true);     // UTF-8 flag
            cv.setUint16(10, 0, true);         // Method = STORE
            cv.setUint16(12, this.dosTime, true);
            cv.setUint16(14, this.dosDate, true);
            cv.setUint32(16, crc, true);
            cv.setUint32(20, size, true);
            cv.setUint32(24, size, true);
            cv.setUint16(28, nameBytes.length, true);
            cv.setUint16(30, 0, true);         // Extra len
            cv.setUint16(32, 0, true);         // Comment len
            cv.setUint16(34, 0, true);         // Disk number
            cv.setUint16(36, 0, true);         // Internal attrs
            cv.setUint32(38, 0, true);         // External attrs
            cv.setUint32(42, localOffset, true);
            new Uint8Array(cdHeader, 46).set(nameBytes);

            this.centralDir.push(new Uint8Array(cdHeader));
        }

        toBlob() {
            const cdOffset = this.offset;
            let cdSize = 0;
            for (const cd of this.centralDir) {
                this.parts.push(cd);
                cdSize += cd.byteLength;
            }
            const count = this.centralDir.length;

            // End of Central Directory Record (22 bytes)
            const eocd = new ArrayBuffer(22);
            const ev = new DataView(eocd);
            ev.setUint32(0, 0x06054b50, true);
            ev.setUint16(4, 0, true);
            ev.setUint16(6, 0, true);
            ev.setUint16(8, count, true);
            ev.setUint16(10, count, true);
            ev.setUint32(12, cdSize, true);
            ev.setUint32(16, cdOffset, true);
            ev.setUint16(20, 0, true);
            this.parts.push(new Uint8Array(eocd));

            return new Blob(this.parts, { type: 'application/zip' });
        }
    }
    window.DevZipWriter = DevZipWriter;

    // --- 4. MANIFEST LOADING (LIVE GITHUB TREE + LOCAL MANIFEST FALLBACK) ---
    async function loadDevBundleManifest(forceRefresh) {
        if (cachedManifest && !forceRefresh) return cachedManifest;

        const base = getDownloadBaseUrl();
        let manifest = null;

        // 1) Try local dev_bundle_manifest.json first when on localhost, or live GitHub API when on github.io
        const isLocal = (typeof window !== 'undefined' && window.location &&
                        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));

        if (!isLocal) {
            try {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 4500);
                const res = await fetch(GITHUB_TREE_API, { signal: ctrl.signal });
                clearTimeout(timer);
                if (res.ok) {
                    const data = await res.json();
                    if (data && Array.isArray(data.tree)) {
                        const silksong = [];
                        const models = [];
                        for (const item of data.tree) {
                            if (item.type !== 'blob' || !item.path) continue;
                            if (item.path === 'dev_bundle_manifest.json') continue;
                            if (item.path.startsWith(MODELS_REPO_PREFIX)) {
                                models.push({
                                    path: item.path.slice(MODELS_REPO_PREFIX.length),
                                    size: item.size || 0
                                });
                            } else {
                                silksong.push({
                                    path: item.path,
                                    size: item.size || 0
                                });
                            }
                        }
                        if (silksong.length > 0 && models.length > 0) {
                            manifest = { source: 'github-live', silksong, models };
                        }
                    }
                }
            } catch (e) {
                // Silent fallback to local manifest
            }
        }

        // 2) Fallback to bundled dev_bundle_manifest.json
        if (!manifest) {
            const mUrl = base + 'dev_bundle_manifest.json?t=' + Date.now();
            const res = await fetch(mUrl);
            if (!res.ok) throw new Error('Не удалось загрузить список файлов (HTTP ' + res.status + ')');
            const json = await res.json();
            manifest = {
                source: 'manifest',
                silksong: Array.isArray(json.silksong) ? json.silksong : [],
                models: Array.isArray(json.models) ? json.models : []
            };
        }

        cachedManifest = manifest;
        return manifest;
    }

    // --- 5. FETCH WITH RETRIES & STREAMING PROGRESS ---
    async function fetchFileBytes(url, signal, onChunkBytes) {
        let lastErr = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
            if (signal && signal.aborted) throw new DOMException('Aborted', 'AbortError');
            let reportedForAttempt = 0;
            try {
                const res = await fetch(url, { signal, cache: 'no-cache' });
                if (!res.ok) throw new Error('HTTP ' + res.status);

                if (res.body && typeof res.body.getReader === 'function') {
                    const reader = res.body.getReader();
                    const chunks = [];
                    let total = 0;
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        chunks.push(value);
                        total += value.byteLength;
                        reportedForAttempt += value.byteLength;
                        if (onChunkBytes) onChunkBytes(value.byteLength);
                    }
                    const merged = new Uint8Array(total);
                    let pos = 0;
                    for (const ch of chunks) {
                        merged.set(ch, pos);
                        pos += ch.byteLength;
                    }
                    return merged;
                } else {
                    const buf = await res.arrayBuffer();
                    const u8 = new Uint8Array(buf);
                    reportedForAttempt = u8.byteLength;
                    if (onChunkBytes) onChunkBytes(u8.byteLength);
                    return u8;
                }
            } catch (err) {
                if (reportedForAttempt > 0 && onChunkBytes) onChunkBytes(-reportedForAttempt);
                if (err && err.name === 'AbortError') throw err;
                lastErr = err;
                await new Promise(r => setTimeout(r, 400 * attempt));
            }
        }
        throw lastErr || new Error('Ошибка загрузки файла');
    }

    // --- 6. FILE SYSTEM DIRECTORY WRITE HELPER (RACE-SAFE) ---
    async function getOrCreateDir(rootDirHandle, dirParts, dirCache) {
        if (!dirParts.length) return rootDirHandle;
        const key = dirParts.join('/');
        if (dirCache && dirCache.has(key)) {
            return await dirCache.get(key);
        }
        const promise = (async () => {
            const parent = await getOrCreateDir(rootDirHandle, dirParts.slice(0, -1), dirCache);
            return await parent.getDirectoryHandle(dirParts[dirParts.length - 1], { create: true });
        })();
        if (dirCache) dirCache.set(key, promise);
        return await promise;
    }

    async function writeToDirectoryPath(rootDirHandle, parts, bytes, dirCache) {
        const dirParts = parts.slice(0, -1);
        const dir = await getOrCreateDir(rootDirHandle, dirParts, dirCache);
        const fileName = parts[parts.length - 1];
        const fileHandle = await dir.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        try {
            await writable.write(bytes);
        } finally {
            await writable.close();
        }
    }

    // --- 7. BUILD DOWNLOAD TASK LIST ---
    function buildTaskList(manifest, scope) {
        const base = getDownloadBaseUrl();
        const tasks = [];

        if (scope === 'all' || scope === 'silksong') {
            for (const f of manifest.silksong) {
                tasks.push({
                    url: base + encodeRepoPath(f.path),
                    destPath: SILKSONG_FOLDER_NAME + '/' + f.path,
                    size: f.size || 0
                });
            }
        }
        if (scope === 'all' || scope === 'models') {
            for (const f of manifest.models) {
                tasks.push({
                    url: base + encodeRepoPath(MODELS_REPO_PREFIX + f.path),
                    destPath: MODELS_FOLDER_NAME + '/' + f.path,
                    size: f.size || 0
                });
            }
        }
        return tasks;
    }

    // --- 8. MODAL UI CONTROLLER ---
    function setModalProgress(visible, percent, statusText, detailText, isError, isDone) {
        const box = document.getElementById('dev-dl-progress-box');
        const bar = document.getElementById('dev-dl-progress-bar');
        const st = document.getElementById('dev-dl-status');
        const det = document.getElementById('dev-dl-detail');
        const cancelBtn = document.getElementById('dev-dl-cancel-btn');
        const actions = document.getElementById('dev-dl-actions');

        if (box) box.style.display = visible ? 'block' : 'none';
        if (bar) {
            const p = Math.max(0, Math.min(100, percent || 0));
            bar.style.width = p.toFixed(1) + '%';
            bar.style.background = isError
                ? 'linear-gradient(90deg, #ef4444, #f97316)'
                : isDone
                    ? 'linear-gradient(90deg, #22c55e, #00ffcc)'
                    : 'linear-gradient(90deg, #06b6d4, #38bdf8, #a855f7)';
        }
        if (st) {
            st.textContent = statusText || '';
            st.style.color = isError ? '#fca5a5' : (isDone ? '#4ade80' : '#e0f2fe');
        }
        if (det) det.textContent = detailText || '';
        if (cancelBtn) cancelBtn.style.display = isDownloading ? 'inline-block' : 'none';
        if (actions) {
            actions.style.opacity = isDownloading ? '0.45' : '1';
            actions.style.pointerEvents = isDownloading ? 'none' : 'auto';
        }
    }

    async function openDevDownloadModal() {
        if (!isDevCodeDownloadAllowed()) return;
        const modal = document.getElementById('dev-download-modal');
        if (!modal) return;
        modal.style.display = 'flex';

        // Show/hide File System Access button depending on browser capability
        const supportsDir = (typeof window.showDirectoryPicker === 'function');
        const folderBtn = document.getElementById('dev-dl-folder-btn');
        const folderNote = document.getElementById('dev-dl-folder-unsupported');
        if (folderBtn) folderBtn.style.display = supportsDir ? 'block' : 'none';
        if (folderNote) folderNote.style.display = supportsDir ? 'none' : 'block';

        const silkMeta = document.getElementById('dev-dl-silksong-meta');
        const modMeta = document.getElementById('dev-dl-models-meta');
        if (silkMeta) silkMeta.textContent = 'Подсчёт файлов...';
        if (modMeta) modMeta.textContent = 'Подсчёт файлов...';

        if (!isDownloading) setModalProgress(false);

        try {
            const m = await loadDevBundleManifest(true);
            const sBytes = m.silksong.reduce((a, b) => a + (b.size || 0), 0);
            const mBytes = m.models.reduce((a, b) => a + (b.size || 0), 0);
            if (silkMeta) silkMeta.textContent = `${m.silksong.length} файлов • ${formatBytes(sBytes)}`;
            if (modMeta) modMeta.textContent = `${m.models.length} файлов • ${formatBytes(mBytes)}`;
        } catch (e) {
            if (silkMeta) silkMeta.textContent = 'Ошибка загрузки списка';
            if (modMeta) modMeta.textContent = e.message || '';
        }
    }
    window.openDevDownloadModal = openDevDownloadModal;

    function closeDevDownloadModal() {
        if (isDownloading) {
            if (!confirm('Загрузка ещё идёт! Остановить её и закрыть окно?')) return;
            cancelDevDownload();
        }
        const modal = document.getElementById('dev-download-modal');
        if (modal) modal.style.display = 'none';
    }
    window.closeDevDownloadModal = closeDevDownloadModal;

    function cancelDevDownload() {
        if (activeAbortController) {
            try { activeAbortController.abort(); } catch (e) {}
            activeAbortController = null;
        }
        isDownloading = false;
        setModalProgress(true, 0, '⛔ Загрузка отменена', 'Можно нажать кнопку снова в любой момент.', true, false);
    }
    window.cancelDevDownload = cancelDevDownload;

    // --- 9. MAIN DOWNLOAD RUNNER ---
    async function startDevDownload(mode, scope) {
        if (!isDevCodeDownloadAllowed()) return;
        if (isDownloading) return;

        // If folder mode requested, open picker IMMEDIATELY inside user gesture!
        let rootDirHandle = null;
        if (mode === 'folder') {
            if (typeof window.showDirectoryPicker !== 'function') {
                mode = 'zip';
            } else {
                try {
                    rootDirHandle = await window.showDirectoryPicker({
                        id: 'silksong-dev-code',
                        mode: 'readwrite'
                    });
                } catch (err) {
                    if (err && err.name === 'AbortError') return; // User clicked Cancel in folder dialog
                    alert('Не удалось открыть выбор папки: ' + err.message + '\nПопробуй скачать ZIP-архивом!');
                    return;
                }
            }
        }

        isDownloading = true;
        activeAbortController = new AbortController();
        const signal = activeAbortController.signal;

        setModalProgress(true, 2, '🔍 Получаем актуальный список файлов...', 'Подготовка к загрузке...', false, false);

        try {
            const manifest = await loadDevBundleManifest(false);
            const tasks = buildTaskList(manifest, scope || 'all');
            if (!tasks.length) {
                throw new Error('Список файлов пуст! Убедись, что файлы запушены на GitHub.');
            }

            const totalBytes = Math.max(1, tasks.reduce((a, t) => a + (t.size || 0), 0));
            let loadedBytes = 0;
            let doneCount = 0;
            let failedFiles = [];
            const zipWriter = (mode === 'zip') ? new DevZipWriter() : null;
            const dirCache = (mode === 'folder') ? new Map() : null;

            let lastUiUpdate = 0;
            function refreshUI(currentPath, force) {
                const now = performance.now();
                if (!force && now - lastUiUpdate < 90) return;
                lastUiUpdate = now;
                const pct = Math.min(99, (loadedBytes / totalBytes) * 100);
                const actionWord = (mode === 'folder') ? 'Устанавливаем папки' : 'Скачиваем и собираем ZIP';
                setModalProgress(
                    true,
                    pct,
                    `⏳ ${actionWord}: ${doneCount} / ${tasks.length} файлов (${pct.toFixed(0)}%)`,
                    `${formatBytes(loadedBytes)} / ${formatBytes(totalBytes)} • ${currentPath}`,
                    false,
                    false
                );
            }

            // Concurrency pool (5 parallel downloads keeps browser responsive & fast)
            const CONCURRENCY = 5;
            let nextIndex = 0;

            async function worker() {
                while (true) {
                    if (signal.aborted) return;
                    const idx = nextIndex++;
                    if (idx >= tasks.length) return;
                    const task = tasks[idx];

                    try {
                        const bytes = await fetchFileBytes(task.url, signal, (delta) => {
                            loadedBytes = Math.max(0, loadedBytes + delta);
                            refreshUI(task.destPath, false);
                        });
                        if (signal.aborted) return;

                        if (mode === 'folder' && rootDirHandle) {
                            const parts = task.destPath.split('/').filter(Boolean);
                            await writeToDirectoryPath(rootDirHandle, parts, bytes, dirCache);
                        } else if (zipWriter) {
                            zipWriter.addFile(task.destPath, bytes);
                        }
                        doneCount++;
                        refreshUI(task.destPath, false);
                    } catch (err) {
                        if (err && err.name === 'AbortError') return;
                        failedFiles.push(task.destPath + ' (' + (err ? err.message : 'err') + ')');
                        doneCount++;
                        refreshUI(task.destPath, true);
                    }
                }
            }

            const workers = [];
            for (let i = 0; i < Math.min(CONCURRENCY, tasks.length); i++) {
                workers.push(worker());
            }
            await Promise.all(workers);

            if (signal.aborted) return;

            // Finalize ZIP download if in zip mode
            if (mode === 'zip' && zipWriter) {
                setModalProgress(true, 99, '📦 Сохраняем ZIP-архив...', 'Осталась пара секунд...', false, false);
                const blob = zipWriter.toBlob();
                const zipName = (scope === 'silksong')
                    ? 'silksong.zip'
                    : (scope === 'models')
                        ? 'стороние_модельки.zip'
                        : 'silksong_and_models.zip';

                const objUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = objUrl;
                a.download = zipName;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    try { document.body.removeChild(a); } catch (e) {}
                    try { URL.revokeObjectURL(objUrl); } catch (e) {}
                }, 4000);
            }

            isDownloading = false;
            activeAbortController = null;

            const whatText = (scope === 'silksong')
                ? 'папка «silksong»'
                : (scope === 'models')
                    ? 'папка «стороние модельки»'
                    : 'папки «silksong» и «стороние модельки»';

            if (failedFiles.length === 0) {
                const doneMsg = (mode === 'folder')
                    ? `✅ ГОТОВО! ${whatText} установлены на твой ПК!`
                    : `✅ ГОТОВО! Архив скачан — распакуй его и там будут ${whatText}!`;
                setModalProgress(
                    true,
                    100,
                    doneMsg,
                    `Всего загружено: ${doneCount} файлов (${formatBytes(loadedBytes)})`,
                    false,
                    true
                );
            } else {
                setModalProgress(
                    true,
                    100,
                    `⚠️ Загружено с пропусками: ${doneCount - failedFiles.length} / ${tasks.length}`,
                    `Не скачалось (${failedFiles.length}): ` + failedFiles.slice(0, 3).join(', '),
                    true,
                    false
                );
            }

            // Notify Timur & Yaroslav in Telegram bot
            if (typeof sendTelegramNotification === 'function') {
                const who = (typeof getCurrentUser === 'function' && getCurrentUser()) || 'Разработчик';
                const modeLabel = (mode === 'folder') ? 'напрямую папками на ПК' : 'ZIP-архивом';
                sendTelegramNotification(
                    `📦 <b>${who} скачал код проекта!</b>\n` +
                    `📁 <b>Состав:</b> ${whatText}\n` +
                    `💾 <b>Способ:</b> ${modeLabel}\n` +
                    `📊 <b>Файлов:</b> ${doneCount - failedFiles.length}/${tasks.length} (${formatBytes(loadedBytes)})\n` +
                    `⏰ <i>${new Date().toLocaleTimeString()}</i>`
                );
            }
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            isDownloading = false;
            activeAbortController = null;
            setModalProgress(
                true,
                0,
                '❌ Ошибка при скачивании',
                (err && err.message) ? err.message : String(err),
                true,
                false
            );
        }
    }
    window.startDevDownload = startDevDownload;

    // Auto-sync button visibility after DOM ready
    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            updateDevDownloadButtonVisibility();
        });
    }
})();
