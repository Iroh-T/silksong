// Tiny zero-dependency local dev server for Silksong (supports WebGL2, Dev Download, C++ WASM & Phone-Gamepad WS relay)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = 8080;
const ROOT = __dirname;
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.zip': 'application/zip',
    '.wasm': 'application/wasm'
};

function getLanIps() {
    const ifaces = os.networkInterfaces();
    const list = [];
    for (const name of Object.keys(ifaces)) {
        for (const info of ifaces[name] || []) {
            if (info.family === 'IPv4' && !info.internal) {
                list.push({ name, address: info.address });
            }
        }
    }
    // Prefer common Wi-Fi / Hotspot / USB-tethering subnets first
    list.sort((a, b) => {
        const score = (item) => {
            const n = item.name.toLowerCase();
            if (n.includes('wi-fi') || n.includes('wlan') || n.includes('bespr')) return 0;
            if (item.address.startsWith('192.168.137.')) return 1; // Windows Mobile Hotspot
            if (item.address.startsWith('192.168.')) return 2;
            if (item.address.startsWith('172.')) return 3;
            if (item.address.startsWith('10.')) return 4;
            return 5;
        };
        return score(a) - score(b);
    });
    return list;
}

// --- Minimal zero-dependency RFC 6455 WebSocket helper ---
const wsHosts = new Set();
const wsPads = new Map(); // slot (1|2) -> Set<socket>

function wsEncodeFrame(text, opcode = 0x1) {
    const payload = Buffer.from(text, 'utf8');
    const len = payload.length;
    let header;
    if (len < 126) {
        header = Buffer.alloc(2);
        header[0] = 0x80 | opcode;
        header[1] = len;
    } else if (len < 65536) {
        header = Buffer.alloc(4);
        header[0] = 0x80 | opcode;
        header[1] = 126;
        header.writeUInt16BE(len, 2);
    } else {
        header = Buffer.alloc(10);
        header[0] = 0x80 | opcode;
        header[1] = 127;
        header.writeBigUInt64BE(BigInt(len), 2);
    }
    return Buffer.concat([header, payload]);
}

function wsSend(socket, obj) {
    if (!socket || socket.destroyed || !socket.writable) return;
    try {
        socket.write(wsEncodeFrame(typeof obj === 'string' ? obj : JSON.stringify(obj)));
    } catch (e) {}
}

function broadcastPadStatus(slot) {
    const set = wsPads.get(slot);
    const count = set ? set.size : 0;
    const msg = { type: 'pad_status', slot, connected: count > 0, count };
    for (const h of wsHosts) wsSend(h, msg);
}

const server = http.createServer((req, res) => {
    const parsedUrl = (req.url || '/').split('?')[0];

    // LAN info endpoint for QR code generation (zero internet needed)
    if (req.method === 'GET' && parsedUrl === '/api/lan-info') {
        const ips = getLanIps();
        const primaryIp = ips.length ? ips[0].address : '127.0.0.1';
        res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        });
        res.end(JSON.stringify({
            ok: true,
            port: PORT,
            primaryIp,
            ips,
            padCount: {
                1: wsPads.get(1) ? wsPads.get(1).size : 0,
                2: wsPads.get(2) ? wsPads.get(2).size : 0
            }
        }));
        return;
    }

    // Allow 1-click local map bake into official_map.js from the Map Editor!
    if (req.method === 'POST' && parsedUrl === '/api/approve-map') {
        let chunks = [];
        let total = 0;
        req.on('data', chunk => {
            total += chunk.length;
            if (total <= 25 * 1024 * 1024) chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                const raw = Buffer.concat(chunks).toString('utf8');
                const parsed = JSON.parse(raw);
                if (!parsed || !Array.isArray(parsed.platforms)) {
                    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
                    res.end(JSON.stringify({ ok: false, error: 'Invalid map payload' }));
                    return;
                }
                const outContent = '// Auto-baked Official Story Map via Map Editor [👑 В оригинал]\n'
                    + 'window.OFFICIAL_BAKED_MAP = ' + JSON.stringify(parsed) + ';\n';
                const target = path.join(ROOT, 'official_map.js');
                fs.writeFileSync(target, outContent, 'utf8');
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: true, file: 'official_map.js', bytes: Buffer.byteLength(outContent, 'utf8') }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) }));
            }
        });
        return;
    }

    const cleanUrl = decodeURIComponent(parsedUrl);
    const rel = cleanUrl === '/' ? '/index.html' : cleanUrl;
    const full = path.normalize(path.join(ROOT, rel));
    if (!full.startsWith(ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    fs.readFile(full, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
    });
});

server.on('upgrade', (req, socket) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    if (reqUrl.pathname !== '/ws') {
        socket.destroy();
        return;
    }
    const key = req.headers['sec-websocket-key'];
    if (!key) {
        socket.destroy();
        return;
    }
    const accept = crypto
        .createHash('sha1')
        .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
        .digest('base64');

    socket.write(
        'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
    );
    socket.setNoDelay(true);

    const role = reqUrl.searchParams.get('role') || 'pad';
    const slot = parseInt(reqUrl.searchParams.get('slot') || '2', 10) === 1 ? 1 : 2;

    if (role === 'host') {
        wsHosts.add(socket);
        // Send current pad connection status right away
        for (const s of [1, 2]) {
            const count = wsPads.get(s) ? wsPads.get(s).size : 0;
            wsSend(socket, { type: 'pad_status', slot: s, connected: count > 0, count });
        }
    } else {
        if (!wsPads.has(slot)) wsPads.set(slot, new Set());
        wsPads.get(slot).add(socket);
        wsSend(socket, { type: 'hello', role: 'pad', slot });
        broadcastPadStatus(slot);
    }

    let buffer = Buffer.alloc(0);

    const handleMessage = (rawText) => {
        let msg;
        try {
            msg = JSON.parse(rawText);
        } catch (e) {
            return;
        }
        if (role === 'host') {
            const targetSlot = msg.slot === 1 || msg.slot === 2 ? msg.slot : null;
            if (targetSlot) {
                const pads = wsPads.get(targetSlot);
                if (pads) {
                    for (const p of pads) wsSend(p, msg);
                }
            } else {
                for (const [, pads] of wsPads) {
                    for (const p of pads) wsSend(p, msg);
                }
            }
        } else {
            msg.slot = slot;
            for (const h of wsHosts) wsSend(h, msg);
        }
    };

    socket.on('data', (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        while (buffer.length >= 2) {
            const byte1 = buffer[0];
            const byte2 = buffer[1];
            const opcode = byte1 & 0x0f;
            const masked = (byte2 & 0x80) !== 0;
            let payloadLen = byte2 & 0x7f;
            let offset = 2;

            if (payloadLen === 126) {
                if (buffer.length < 4) return;
                payloadLen = buffer.readUInt16BE(2);
                offset = 4;
            } else if (payloadLen === 127) {
                if (buffer.length < 10) return;
                payloadLen = Number(buffer.readBigUInt64BE(2));
                offset = 10;
            }

            if (payloadLen > 1024 * 1024) {
                socket.destroy();
                return;
            }

            const maskLen = masked ? 4 : 0;
            if (buffer.length < offset + maskLen + payloadLen) return;

            let maskKey = null;
            if (masked) {
                maskKey = buffer.subarray(offset, offset + 4);
                offset += 4;
            }

            const payload = Buffer.from(buffer.subarray(offset, offset + payloadLen));
            buffer = buffer.subarray(offset + payloadLen);

            if (masked && maskKey) {
                for (let i = 0; i < payload.length; i++) {
                    payload[i] ^= maskKey[i & 3];
                }
            }

            if (opcode === 0x8) {
                // Close
                socket.end();
                return;
            } else if (opcode === 0x9) {
                // Ping -> Pong
                try {
                    const pong = Buffer.alloc(2 + payload.length);
                    pong[0] = 0x8a;
                    pong[1] = payload.length < 126 ? payload.length : 0;
                    if (payload.length < 126) payload.copy(pong, 2);
                    socket.write(pong);
                } catch (e) {}
            } else if (opcode === 0x1) {
                handleMessage(payload.toString('utf8'));
            }
        }
    });

    const cleanup = () => {
        if (role === 'host') {
            wsHosts.delete(socket);
        } else {
            const set = wsPads.get(slot);
            if (set) {
                set.delete(socket);
                broadcastPadStatus(slot);
            }
        }
    };
    socket.on('close', cleanup);
    socket.on('error', cleanup);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('Silksong local server running at http://localhost:' + PORT);
    const ips = getLanIps();
    if (ips.length) {
        console.log('Phone-Gamepad LAN addresses (no internet required):');
        for (const item of ips) {
            console.log(`  [${item.name}] http://${item.address}:${PORT}/phone_pad.html?slot=2`);
        }
    }
});

