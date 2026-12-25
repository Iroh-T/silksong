// Zero-dependency offline QR Code generator (Byte mode, ECC Level M, Versions 1-6)
// Exposes window.renderOfflineQRCode(canvas, text, size)
(function (global) {
    'use strict';

    // GF(256) tables for QR Reed-Solomon (primitive poly 0x11d)
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    (function initGF() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
            EXP[i] = x;
            LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11d;
        }
        for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    })();

    function gfMul(a, b) {
        if (a === 0 || b === 0) return 0;
        return EXP[LOG[a] + LOG[b]];
    }

    function rsGeneratorPoly(degree) {
        let poly = [1];
        for (let i = 0; i < degree; i++) {
            const next = new Array(poly.length + 1).fill(0);
            const root = EXP[i];
            for (let j = 0; j < poly.length; j++) {
                next[j] ^= poly[j];
                next[j + 1] ^= gfMul(poly[j], root);
            }
            poly = next;
        }
        return poly;
    }

    function rsEncode(data, ecCount) {
        const gen = rsGeneratorPoly(ecCount);
        const msg = new Uint8Array(data.length + ecCount);
        msg.set(data, 0);
        for (let i = 0; i < data.length; i++) {
            const factor = msg[i];
            if (factor !== 0) {
                for (let j = 0; j < gen.length; j++) {
                    msg[i + j] ^= gfMul(gen[j], factor);
                }
            }
        }
        return msg.slice(data.length);
    }

    // Version specs for ECC Level M (1-6)
    // { totalData, ecPerBlock, blocks, align: [] }
    const VERSION_M = {
        1: { data: 16, ec: 10, blocks: 1, align: [] },
        2: { data: 28, ec: 16, blocks: 1, align: [6, 18] },
        3: { data: 44, ec: 26, blocks: 1, align: [6, 22] },
        4: { data: 64, ec: 18, blocks: 2, align: [6, 26] },
        5: { data: 86, ec: 24, blocks: 2, align: [6, 30] },
        6: { data: 108, ec: 16, blocks: 4, align: [6, 34] }
    };

    // Format info strings for ECC M (00), masks 0-7 (already XORed with 0x5412)
    const FORMAT_M = [
        0x5412, 0x5125, 0x5e7c, 0x5b4b,
        0x45f9, 0x40ce, 0x4f97, 0x4aa0
    ];

    function utf8Bytes(str) {
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(str));
        }
        const out = [];
        for (let i = 0; i < str.length; i++) {
            out.push(str.charCodeAt(i) & 0xff);
        }
        return out;
    }

    function chooseVersion(byteLen) {
        for (let v = 1; v <= 6; v++) {
            const spec = VERSION_M[v];
            // 4 bits mode + 8 bits len (v <= 9) + data*8 bits <= spec.data*8
            if (byteLen + 2 <= spec.data) return v;
        }
        return 6;
    }

    function buildCodewords(bytes, version) {
        const spec = VERSION_M[version];
        const bits = [];
        const pushBits = (val, len) => {
            for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        };

        // Mode indicator: Byte = 0100
        pushBits(0b0100, 4);
        // Character count indicator (8 bits for versions 1-9)
        const capped = bytes.slice(0, spec.data - 2);
        pushBits(capped.length, 8);
        for (let i = 0; i < capped.length; i++) pushBits(capped[i], 8);

        // Terminator (up to 4 zero bits)
        const maxBits = spec.data * 8;
        for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);

        const data = [];
        for (let i = 0; i < bits.length; i += 8) {
            let b = 0;
            for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
            data.push(b);
        }
        let padToggle = true;
        while (data.length < spec.data) {
            data.push(padToggle ? 0xec : 0x11);
            padToggle = !padToggle;
        }

        // Split into equal blocks (all ECC-M versions 1-6 have equal block sizes)
        const blockSize = spec.data / spec.blocks;
        const dataBlocks = [];
        const ecBlocks = [];
        for (let b = 0; b < spec.blocks; b++) {
            const slice = data.slice(b * blockSize, (b + 1) * blockSize);
            dataBlocks.push(slice);
            ecBlocks.push(Array.from(rsEncode(slice, spec.ec)));
        }

        const result = [];
        for (let i = 0; i < blockSize; i++) {
            for (let b = 0; b < spec.blocks; b++) result.push(dataBlocks[b][i]);
        }
        for (let i = 0; i < spec.ec; i++) {
            for (let b = 0; b < spec.blocks; b++) result.push(ecBlocks[b][i]);
        }
        return result;
    }

    function createMatrix(version) {
        const size = version * 4 + 17;
        const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
        const fixed = Array.from({ length: size }, () => new Uint8Array(size));

        const setFixed = (r, c, val) => {
            if (r < 0 || c < 0 || r >= size || c >= size) return;
            mat[r][c] = val ? 1 : 0;
            fixed[r][c] = 1;
        };

        const placeFinder = (tr, tc) => {
            for (let r = -1; r <= 7; r++) {
                for (let c = -1; c <= 7; c++) {
                    const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
                    const border = r === 0 || r === 6 || c === 0 || c === 6;
                    const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                    setFixed(tr + r, tc + c, inside && (border || center));
                }
            }
        };

        placeFinder(0, 0);
        placeFinder(0, size - 7);
        placeFinder(size - 7, 0);

        // Alignment patterns
        const align = VERSION_M[version].align;
        for (let i = 0; i < align.length; i++) {
            for (let j = 0; j < align.length; j++) {
                const ar = align[i];
                const ac = align[j];
                if (fixed[ar][ac]) continue;
                for (let dr = -2; dr <= 2; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
                        setFixed(ar + dr, ac + dc, dark);
                    }
                }
            }
        }

        // Timing patterns
        for (let i = 8; i < size - 8; i++) {
            if (!fixed[6][i]) setFixed(6, i, i % 2 === 0);
            if (!fixed[i][6]) setFixed(i, 6, i % 2 === 0);
        }

        // Dark module
        setFixed(size - 8, 8, true);

        // Reserve format info modules
        for (let i = 0; i < 9; i++) {
            if (!fixed[8][i]) setFixed(8, i, false);
            if (!fixed[i][8]) setFixed(i, 8, false);
        }
        for (let i = 0; i < 8; i++) {
            if (!fixed[8][size - 1 - i]) setFixed(8, size - 1 - i, false);
            if (!fixed[size - 1 - i][8]) setFixed(size - 1 - i, 8, false);
        }

        return { mat, fixed, size };
    }

    function placeData(mat, fixed, size, codewords) {
        let bitIdx = 0;
        const totalBits = codewords.length * 8;
        let up = true;
        for (let c = size - 1; c > 0; c -= 2) {
            if (c === 6) c--;
            for (let i = 0; i < size; i++) {
                const r = up ? size - 1 - i : i;
                for (let dc = 0; dc < 2; dc++) {
                    const col = c - dc;
                    if (!fixed[r][col]) {
                        let bit = 0;
                        if (bitIdx < totalBits) {
                            bit = (codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
                            bitIdx++;
                        }
                        mat[r][col] = bit;
                    }
                }
            }
            up = !up;
        }
    }

    function maskFn(mask, r, c) {
        switch (mask) {
            case 0: return (r + c) % 2 === 0;
            case 1: return r % 2 === 0;
            case 2: return c % 3 === 0;
            case 3: return (r + c) % 3 === 0;
            case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
            case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
            case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
            case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
            default: return false;
        }
    }

    function writeFormat(mat, size, mask) {
        const fmt = FORMAT_M[mask];
        for (let i = 0; i < 15; i++) {
            const bit = (fmt >>> i) & 1;
            // Around top-left
            if (i < 6) mat[i][8] = bit;
            else if (i < 8) mat[i + 1][8] = bit;
            else mat[size - 15 + i][8] = bit;
            // Horizontal
            if (i < 8) mat[8][size - i - 1] = bit;
            else if (i < 9) mat[8][15 - i] = bit;
            else mat[8][14 - i] = bit;
        }
    }

    function penaltyScore(mat, size) {
        let score = 0;
        // Rule 1: runs of 5+
        for (let r = 0; r < size; r++) {
            let run = 1;
            for (let c = 1; c < size; c++) {
                if (mat[r][c] === mat[r][c - 1]) run++;
                else {
                    if (run >= 5) score += 3 + (run - 5);
                    run = 1;
                }
            }
            if (run >= 5) score += 3 + (run - 5);
        }
        for (let c = 0; c < size; c++) {
            let run = 1;
            for (let r = 1; r < size; r++) {
                if (mat[r][c] === mat[r - 1][c]) run++;
                else {
                    if (run >= 5) score += 3 + (run - 5);
                    run = 1;
                }
            }
            if (run >= 5) score += 3 + (run - 5);
        }
        // Rule 2: 2x2 blocks
        for (let r = 0; r < size - 1; r++) {
            for (let c = 0; c < size - 1; c++) {
                const v = mat[r][c];
                if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
                    score += 3;
                }
            }
        }
        // Rule 4: balance
        let dark = 0;
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) if (mat[r][c]) dark++;
        }
        const pct = (dark * 100) / (size * size);
        score += Math.floor(Math.abs(pct - 50) / 5) * 10;
        return score;
    }

    function encodeQR(text) {
        const bytes = utf8Bytes(String(text || ''));
        const version = chooseVersion(bytes.length);
        const codewords = buildCodewords(bytes, version);
        const base = createMatrix(version);
        placeData(base.mat, base.fixed, base.size, codewords);

        let bestMat = null;
        let bestScore = Infinity;
        for (let mask = 0; mask < 8; mask++) {
            const copy = base.mat.map((row) => Int8Array.from(row));
            for (let r = 0; r < base.size; r++) {
                for (let c = 0; c < base.size; c++) {
                    if (!base.fixed[r][c] && maskFn(mask, r, c)) {
                        copy[r][c] ^= 1;
                    }
                }
            }
            writeFormat(copy, base.size, mask);
            const s = penaltyScore(copy, base.size);
            if (s < bestScore) {
                bestScore = s;
                bestMat = copy;
            }
        }
        return { mat: bestMat, size: base.size };
    }

    global.renderOfflineQRCode = function (canvas, text, pxSize) {
        if (!canvas) return false;
        const sizePx = pxSize || 220;
        const { mat, size } = encodeQR(text);
        const quiet = 3;
        const total = size + quiet * 2;
        const scale = Math.max(2, Math.floor(sizePx / total));
        const realPx = total * scale;
        canvas.width = realPx;
        canvas.height = realPx;
        canvas.style.width = sizePx + 'px';
        canvas.style.height = sizePx + 'px';
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, realPx, realPx);
        ctx.fillStyle = '#000000';
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (mat[r][c]) {
                    ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
                }
            }
        }
        return true;
    };
})(window);
