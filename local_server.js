// Tiny zero-dependency local dev server for Silksong (supports WebGL2, Dev Download & C++ WASM)
const http = require('http');
const fs = require('fs');
const path = require('path');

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

http.createServer((req, res) => {
    // Allow 1-click local map bake into official_map.js from the Map Editor!
    if (req.method === 'POST' && (req.url || '').split('?')[0] === '/api/approve-map') {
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

    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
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
}).listen(PORT, '127.0.0.1', () => {
    console.log('Silksong local server running at http://localhost:' + PORT);
});
