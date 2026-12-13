// ============================================================================
// SILKSONG v94.0: PRO HAND-PAINTED MOSSY & CAVE ASSET ENGINE
// Uses all 47 crisp sliced sprites in `assets/pro/` (from Mossy Cavern + Cave
// Maaot packs) to render AAA Hollow-Knight / Silksong platforms, stone slabs,
// walls, mossy boulders, hanging ferns, thorny vines, and parallax backdrops!
// ============================================================================
(function () {
    'use strict';

    const ASSET_NAMES = [
        // Mossy floating platforms & tufts
        'moss_plat_short', 'moss_plat_med', 'moss_plat_wide', 'moss_plat_long',
        'moss_pillar', 'moss_tuft_1', 'moss_tuft_2',
        // Hanging ferns & mossy stalactites
        'hang_fern_1', 'hang_fern_2', 'hang_fern_3', 'hang_fern_4',
        'hang_moss_1', 'hang_moss_2',
        // Boulders, thorns, flora & vine pillars
        'moss_boulder_1', 'moss_boulder_2', 'moss_boulder_3',
        'thorn_wave_1', 'thorn_arch_1',
        'plant_bush_1', 'plant_palm_1', 'plant_fern_1', 'plant_grass_1', 'plant_stalks_1',
        'vine_pillar_1', 'vine_pillar_2',
        // Mossy hills & huge background columns
        'moss_hill_1', 'moss_hill_2', 'bg_moss_col_1', 'bg_moss_col_2', 'bg_moss_mound',
        // Cave pro stone slabs, walls, blocks & big rocks
        'cave_slab_1', 'cave_slab_2', 'cave_slab_long', 'cave_slab_wide', 'cave_ridge_long',
        'cave_stone_wall_1', 'cave_stone_block',
        'cave_plat_block', 'cave_plat_top', 'cave_plat_beam', 'cave_plat_beam2',
        'cave_plat_col', 'cave_plat_wall',
        'cave_bg_rock_1', 'cave_bg_rock_2', 'cave_bg_spire', 'cave_bg_mound'
    ];

    const IMG = {};
    let loadedCount = 0;

    for (const name of ASSET_NAMES) {
        const im = new Image();
        im.onload = () => { loadedCount++; };
        im.src = 'assets/pro/' + name + '.png';
        IMG[name] = im;
    }

    function ready(name) {
        const im = IMG[name];
        return (im && im.complete && im.naturalWidth > 0) ? im : null;
    }

    function hashNum(a, b) {
        let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
        return h - Math.floor(h);
    }

    // Tile a sprite horizontally along [x, x + w] at height h without distortion
    function drawTiledX(ctx, im, x, y, w, h, overlap) {
        const ov = overlap || 0;
        const tileW = Math.max(24, Math.round(im.naturalWidth * (h / im.naturalHeight)));
        if (w <= tileW * 1.28) {
            ctx.drawImage(im, x, y, w, h);
            return;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 2, y - 4, w + 4, h + 8);
        ctx.clip();
        const step = Math.max(16, tileW - ov);
        for (let dx = x; dx < x + w; dx += step) {
            ctx.drawImage(im, dx, y, tileW, h);
        }
        ctx.restore();
    }

    // Tile a sprite vertically along [y, y + h] at width w without distortion
    function drawTiledY(ctx, im, x, y, w, h, overlap) {
        const ov = overlap || 0;
        const tileH = Math.max(24, Math.round(im.naturalHeight * (w / im.naturalWidth)));
        if (h <= tileH * 1.28) {
            ctx.drawImage(im, x, y, w, h);
            return;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 6, y - 2, w + 12, h + 4);
        ctx.clip();
        const step = Math.max(16, tileH - ov);
        for (let dy = y; dy < y + h; dy += step) {
            ctx.drawImage(im, x, dy, w, tileH);
        }
        ctx.restore();
    }

    // Fill a large rectangular block using tiled hand-painted stone blocks
    function fillStoneBlock(ctx, x, y, w, h, seed) {
        const blk = ready(seed > 0.5 ? 'cave_plat_block' : 'cave_plat_wall') || ready('cave_plat_block');
        if (!blk) return false;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();

        // Dark bedrock base behind stones
        ctx.fillStyle = '#09090d';
        ctx.fillRect(x, y, w, h);

        const tw = Math.min(260, Math.max(96, Math.round(w < 220 ? w : 210)));
        const th = Math.max(64, Math.round(tw * (blk.naturalHeight / blk.naturalWidth)));
        for (let dy = y; dy < y + h; dy += th - 6) {
            for (let dx = x; dx < x + w; dx += tw - 6) {
                ctx.drawImage(blk, dx, dy, tw, th);
            }
        }
        ctx.restore();
        return true;
    }

    // =========================================================================
    // 1. PRO PLATFORM / WALL / SLAB RENDERER
    // Returns true if drawn using Pro hand-painted sprites, false otherwise.
    // =========================================================================
    function drawProPlatform(ctx, plat, opts) {
        if (!ctx || !plat) return false;
        if ((plat.isVineWall || (plat.lockType && plat.lockType !== 'none')) &&
            typeof window.drawCustomSpecialWall === 'function') {
            return window.drawCustomSpecialWall(ctx, plat, !!(opts && opts.isEditorPreview));
        }
        if (plat.proStyle === 'none') return false;
        // Respect custom user colors unless a proStyle was explicitly chosen
        if (plat.customColor && (!plat.proStyle || plat.proStyle === 'auto')) return false;
        if (plat.isOneWayWall || plat.isSecretWall || plat.isVineBarrier || plat.isMireSecretWall ||
            plat.isMireHpSecretWall || plat.isGuardianVineBarrier || plat.isCatacombsGate ||
            plat.isMireArenaGate || plat.isMireHoleBlock || plat.isMireRailPlatform) {
            return false;
        }

        const x = plat.x;
        const y = plat.y;
        const w = plat.w || 40;
        const h = plat.h || 24;
        const seed = hashNum(Math.round(x), Math.round(y));

        // Decide visual material style (NO green moss in Gloomy Mire Room 3, Room 4, or Room 5 unless explicitly set!)
        const isMireOrDeep = !!(plat.isRoom3 || plat.isRoom4 || plat.isRoom5 || (!plat.isRoom2 && !plat.isRoom1 && y >= 3340));
        let style = plat.proStyle || 'auto';
        if (style === 'auto') {
            if (plat.isCeiling) {
                style = 'stone';
            } else if (plat.isWall || (h > w * 1.35 && w <= 90)) {
                style = (plat.mossy && !isMireOrDeep) ? 'moss_pillar' : 'pillar';
            } else if (plat.mossy && !isMireOrDeep) {
                style = 'moss';
            } else if (plat.canJumpThrough || h <= 36) {
                style = 'slab';
            } else {
                style = 'stone';
            }
        }

        // --- STYLE A: THORNS (Prickly green vines) ---
        if (style === 'thorns') {
            const th = ready(seed > 0.45 ? 'thorn_wave_1' : 'thorn_arch_1');
            if (!th) return false;
            drawTiledX(ctx, th, x - 4, y - 6, w + 8, Math.max(28, h + 10), 18);
            return true;
        }

        // --- STYLE B: MOSSY VERTICAL PILLAR ---
        if (style === 'moss_pillar') {
            const mp = ready('moss_pillar');
            if (!mp) return false;
            drawTiledY(ctx, mp, x - 7, y - 4, w + 14, h + 8, 22);
            return true;
        }

        // --- STYLE C: LUSH MOSSY PLATFORMS & FLOORS (HOLLOW KNIGHT GREENPATH!) ---
        if (style === 'moss') {
            if (w <= 280 && h <= 85) {
                // Floating mossy platform with organic overhang around the hitbox
                const pick = (w < 110) ? 'moss_plat_short'
                    : (w < 175) ? 'moss_plat_med'
                    : (w < 230) ? 'moss_plat_wide'
                    : 'moss_plat_long';
                const im = ready(pick) || ready('moss_plat_wide');
                if (!im) return false;
                const padX = Math.min(12, w * 0.08);
                const drawH = Math.max(h + 14, Math.min(68, Math.round((w + padX * 2) * (im.naturalHeight / im.naturalWidth))));
                ctx.drawImage(im, x - padX, y - 7, w + padX * 2, drawH);
                return true;
            }
            // Wide mossy ground / cliff: hand-painted rock body + lush mossy top cap!
            const hasBody = fillStoneBlock(ctx, x, y + 6, w, Math.max(10, h - 6), seed);
            const cap = ready('moss_plat_long') || ready('moss_plat_wide');
            if (!hasBody && !cap) return false;
            if (cap) {
                const capH = Math.min(46, Math.max(26, h + 10));
                drawTiledX(ctx, cap, x - 4, y - 7, w + 8, capH, 22);
            }
            return true;
        }

        // --- STYLE D: PRO STONE PILLAR / WALL ---
        if (style === 'pillar') {
            if (h > w * 1.2 && w <= 115) {
                const col = ready(seed > 0.5 ? 'cave_plat_col' : 'cave_stone_wall_1') || ready('cave_plat_col');
                if (!col) return false;
                drawTiledY(ctx, col, x - 3, y - 2, w + 6, h + 4, 14);
                return true;
            }
            return fillStoneBlock(ctx, x, y, w, h, seed);
        }

        // --- STYLE E: PRO STONE SLAB / LEDGE ---
        if (style === 'slab') {
            const pick = (w > 220) ? (seed > 0.5 ? 'cave_slab_long' : 'cave_slab_wide')
                : (h > 26 ? 'cave_plat_beam2' : (seed > 0.5 ? 'cave_plat_beam' : 'cave_slab_1'));
            const im = ready(pick) || ready('cave_slab_1');
            if (!im) return false;
            const drawH = Math.max(h + 4, 18);
            drawTiledX(ctx, im, x - 2, y - 2, w + 4, drawH, 12);
            if (plat.canJumpThrough) {
                // Subtle luminous edge hint so jump-through platforms stay readable
                ctx.save();
                ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
                ctx.fillRect(x + 4, y, Math.max(0, w - 8), 2);
                ctx.restore();
            }
            return true;
        }

        // --- STYLE F: PRO CARVED STONE BLOCK / FLOOR / CEILING ---
        if (style === 'stone') {
            const ok = fillStoneBlock(ctx, x, y, w, h, seed);
            if (!ok) return false;
            // Top carved slab lip for floors/platforms (not ceilings)
            if (!plat.isCeiling && h >= 22) {
                const slab = ready(w > 240 ? 'cave_slab_long' : 'cave_slab_2') || ready('cave_slab_1');
                if (slab) {
                    drawTiledX(ctx, slab, x - 2, y - 3, w + 4, Math.min(26, Math.max(14, h * 0.45)), 10);
                }
            }
            return true;
        }

        return false;
    }
    window.drawProPlatform = drawProPlatform;

    // =========================================================================
    // 2. PRO WORLD BACKDROP SILHOUETTES (BEHIND PLATFORMS, PARALLAXED!)
    // =========================================================================
    function drawProWorldBackdrop(ctx, cx, cy, biome) {
        if (!ctx) return;
        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;

        let b = biome;
        if (!b) {
            if (window.isFireBossMode) b = 'CAVE';
            else if (window.isStoryMode) {
                // Surface Forest, Room 1 (Mossy Underground Cavern), and Room 2 (Mossy Scroll Cavern)
                // get Lush Hand-Painted Mossy Backdrop!
                // Gloomy Mire (Room 3), Monolith (Room 4), and Boss (Room 5) get Dark Cave Rocks & Spires (NO green)!
                const rm = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
                b = ((rm === 1 || rm === 2) && cy < 3280) ? 'MOSS' : 'CAVE';
            } else {
                b = 'CAVE';
            }
        }

        ctx.save();
        if (b === 'MOSS') {
            const col1 = ready('bg_moss_col_1');
            const col2 = ready('bg_moss_col_2');
            const mound = ready('bg_moss_mound');
            const hill1 = ready('moss_hill_1');
            const hill2 = ready('moss_hill_2');
            const vp1 = ready('vine_pillar_1');
            const vp2 = ready('vine_pillar_2');
            if (!col1 && !hill1) { ctx.restore(); return; }

            const isUndergroundMoss = (cy >= 550);

            // Layer 1: Far ancient mossy cavern columns (0.38x world parallax)
            const parX = cx * 0.62;
            const span = isUndergroundMoss ? 340 : 420;
            const startI = Math.floor((cx - parX - 240) / span);
            const endI = Math.ceil((cx + gw - parX + 240) / span);

            ctx.globalAlpha = isUndergroundMoss ? 0.28 : 0.22;
            for (let i = startI; i <= endI; i++) {
                const r = hashNum(i * 19, 7);
                const wx = i * span + parX + r * 110;
                const im = (i % 2 === 0 ? col1 : col2) || col1;
                if (im) {
                    const ch = Math.max(380, gh * 1.18);
                    const cw = Math.round(im.naturalWidth * (ch / im.naturalHeight));
                    ctx.drawImage(im, wx, cy - 34, cw, ch);
                }
            }

            // Layer 2 (Mid-depth): Mossy cavern mounds & distant vine-wrapped silhouettes
            if (isUndergroundMoss && (mound || vp1)) {
                const mParX = cx * 0.48;
                const mSpan = 360;
                const mStart = Math.floor((cx - mParX - 220) / mSpan);
                const mEnd = Math.ceil((cx + gw - mParX + 220) / mSpan);
                ctx.globalAlpha = 0.25;
                for (let i = mStart; i <= mEnd; i++) {
                    const r = hashNum(i * 29, 53);
                    const wx = i * mSpan + mParX + r * 95;
                    if (i % 2 === 0 && mound) {
                        const mw = 280 + r * 130;
                        const mh = Math.round(mw * (mound.naturalHeight / mound.naturalWidth));
                        ctx.drawImage(mound, wx, cy + gh - mh + 36, mw, mh);
                    } else if (vp1 || vp2) {
                        const vim = (i % 3 === 0 ? vp1 : vp2) || vp1;
                        const vh = Math.max(320, gh * 0.96);
                        const vw = Math.round(vim.naturalWidth * (vh / vim.naturalHeight));
                        ctx.drawImage(vim, wx, cy + gh - vh + 24, vw, vh);
                    }
                }
            }

            // Layer 3: Rolling hand-painted mossy hills along lower horizon (0.65x parallax)
            ctx.globalAlpha = isUndergroundMoss ? 0.34 : 0.28;
            const hParX = cx * 0.35;
            const hSpan = 320;
            const hStart = Math.floor((cx - hParX - 200) / hSpan);
            const hEnd = Math.ceil((cx + gw - hParX + 200) / hSpan);
            for (let i = hStart; i <= hEnd; i++) {
                const im = (i % 2 === 0 ? hill1 : hill2) || hill1;
                if (!im) continue;
                const r = hashNum(i * 31, 13);
                const wx = i * hSpan + hParX + r * 60;
                const hw = 300 + r * 120;
                const hh = Math.round(hw * (im.naturalHeight / im.naturalWidth));
                ctx.drawImage(im, wx, cy + gh - hh + 28, hw, hh);
            }

            // Layer 4 (Underground Mossy Grotto canopy): Soft distant hanging moss along top shadow
            if (isUndergroundMoss) {
                const hm1 = ready('hang_moss_1');
                const hm2 = ready('hang_moss_2');
                const hf1 = ready('hang_fern_1');
                const hf3 = ready('hang_fern_3');
                const cParX = cx * 0.45;
                const cSpan = 210;
                const cStart = Math.floor((cx - cParX - 160) / cSpan);
                const cEnd = Math.ceil((cx + gw - cParX + 160) / cSpan);
                ctx.globalAlpha = 0.24;
                for (let i = cStart; i <= cEnd; i++) {
                    const r = hashNum(i * 41, 19);
                    if (r < 0.25) continue;
                    const pick = (i % 4 === 0 ? hm1 : (i % 4 === 1 ? hf1 : (i % 4 === 2 ? hm2 : hf3))) || hm1;
                    if (!pick) continue;
                    const wx = i * cSpan + cParX + r * 70;
                    const sc = 0.34 + r * 0.24;
                    const dw = Math.round(pick.naturalWidth * sc);
                    const dh = Math.round(pick.naturalHeight * sc);
                    ctx.drawImage(pick, wx, cy - 8, dw, dh);
                }
            }
        } else {
            // Deep Cave / Gloomy Mire massive hand-painted dark stone spires & mounds (NO green!)
            const r1 = ready('cave_bg_rock_1');
            const r2 = ready('cave_bg_rock_2');
            const sp = ready('cave_bg_spire');
            const md = ready('cave_bg_mound');
            if (!r1 && !sp) { ctx.restore(); return; }

            const parX = cx * 0.45;
            const span = 350;
            const startI = Math.floor((cx - parX - 200) / span);
            const endI = Math.ceil((cx + gw - parX + 200) / span);

            ctx.globalAlpha = 0.36;
            for (let i = startI; i <= endI; i++) {
                const r = hashNum(i * 23, 41);
                const wx = i * span + parX + r * 90;
                const pick = (i % 3 === 0) ? sp : (i % 3 === 1 ? r1 : md);
                const im = pick || r2 || r1;
                if (!im) continue;
                const scale = 0.72 + r * 0.45;
                const dw = Math.round(im.naturalWidth * scale);
                const dh = Math.round(im.naturalHeight * scale);
                ctx.drawImage(im, wx, cy + gh - dh + 22, dw, dh);
            }
        }
        ctx.restore();
    }
    window.drawProWorldBackdrop = drawProWorldBackdrop;

    // =========================================================================
    // 3. PRO SURFACE PROPS & HANGING FERNS ON PLATFORMS (DETERMINISTIC, 60 FPS)
    // =========================================================================
    let cachedPropSig = '';
    let worldProps = []; // { type, imgName, x, y, w, h, flip, phase, isHanging }

    function rebuildProPropsIfNeeded() {
        if (typeof platforms === 'undefined' || !Array.isArray(platforms)) return;
        const isStory = !!window.isStoryMode;
        const curRoom = (isStory && typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 0;
        let sig = isStory + ':' + curRoom + ':' + platforms.length;
        if (platforms.length > 0) {
            sig += ':' + Math.round(platforms[0].x) + ',' + Math.round(platforms[platforms.length - 1].x);
        }
        if (sig === cachedPropSig) return;
        cachedPropSig = sig;
        worldProps = [];

        const boulders = ['moss_boulder_1', 'moss_boulder_2', 'moss_boulder_3'];
        const plants = ['plant_bush_1', 'plant_palm_1', 'plant_fern_1', 'plant_grass_1', 'plant_stalks_1', 'moss_tuft_1', 'moss_tuft_2'];
        const hangs = ['hang_fern_1', 'hang_fern_2', 'hang_fern_3', 'hang_fern_4', 'hang_moss_1', 'hang_moss_2'];

        for (let i = 0; i < platforms.length; i++) {
            const p = platforms[i];
            if (!p || !p.solid) continue;
            if (p.isMireHoleBlock && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked) continue;
            const pw = p.w || 0, ph = p.h || 24;
            if (pw < 70) continue;

            // STRICT NO-GREENERY RULE FOR GLOOMY MIRE (Room 3), MONOLITH (Room 4), AND BOSS (Room 5)!
            const isMireOrDeep = !!(p.isRoom3 || p.isRoom4 || p.isRoom5 || (!p.isRoom2 && !p.isRoom1 && p.y >= 3340));
            const isMossyArea = !isMireOrDeep && (!!p.mossy || p.proStyle === 'moss' || (isStory && p.y < 920));
            if (!isMossyArea) continue;

            // Top surface props (only on walkable horizontal surfaces, not walls/ceilings)
            if (!p.isWall && !p.isCeiling && !(ph > pw * 1.2)) {
                // Lush flora & mossy boulders spaced tastefully
                for (let gx = p.x + 28; gx < p.x + pw - 36; gx += 125) {
                    const r = hashNum(gx, p.y);
                    if (r < 0.34) continue;

                    if (isMossyArea && r > 0.80 && pw >= 180) {
                        // Pro Mossy Boulder!
                        const bName = boulders[Math.floor(hashNum(gx + 9, p.y) * boulders.length)];
                        const sc = 0.34 + hashNum(gx + 17, p.y) * 0.16;
                        worldProps.push({
                            imgName: bName,
                            x: gx, y: p.y + 4,
                            scale: sc,
                            flip: hashNum(gx + 3, p.y) > 0.5,
                            phase: r * 6.28,
                            isHanging: false,
                            alpha: 0.72
                        });
                    } else if (isMossyArea) {
                        // Pro Hand-Painted Ferns / Bushes / Moss Tufts
                        const pName = plants[Math.floor(hashNum(gx + 21, p.y) * plants.length)];
                        const sc = 0.28 + hashNum(gx + 37, p.y) * 0.20;
                        worldProps.push({
                            imgName: pName,
                            x: gx, y: p.y + 3,
                            scale: sc,
                            flip: hashNum(gx + 5, p.y) > 0.5,
                            phase: r * 6.28,
                            isHanging: false,
                            alpha: 0.74
                        });
                    }
                }

                // Occasional background vine-wrapped pillar rising behind wide mossy floors
                if (isMossyArea && pw >= 380) {
                    for (let px = p.x + 140; px < p.x + pw - 140; px += 460) {
                        const r = hashNum(px, p.y + 99);
                        if (r < 0.45) continue;
                        worldProps.push({
                            imgName: r > 0.72 ? 'vine_pillar_1' : 'vine_pillar_2',
                            x: px, y: p.y + 8,
                            scale: 0.82 + (r - 0.45) * 0.5,
                            flip: r > 0.6,
                            phase: r * 6.28,
                            isHanging: false,
                            alpha: 0.34
                        });
                    }
                }
            }

            // Hanging Ferns & Mossy Stalactites under ceilings and wide platforms!
            if (pw >= 110 && (p.isCeiling || isMossyArea)) {
                for (let hx = p.x + 36; hx < p.x + pw - 36; hx += 130) {
                    const r = hashNum(hx, p.y + ph);
                    if (r < 0.48) continue;
                    const hName = hangs[Math.floor(hashNum(hx + 43, p.y) * hangs.length)];
                    const sc = 0.26 + hashNum(hx + 61, p.y) * 0.20;
                    worldProps.push({
                        imgName: hName,
                        x: hx, y: p.y + ph - 5,
                        scale: sc,
                        flip: hashNum(hx + 11, p.y) > 0.5,
                        phase: r * 6.28,
                        isHanging: true,
                        alpha: 0.72
                    });
                }
            }
        }
    }

    function drawProWorldProps(ctx, cx, cy) {
        if (!ctx) return;
        if (window.WORLD_EDITOR && window.WORLD_EDITOR.active) return;
        rebuildProPropsIfNeeded();
        if (worldProps.length === 0) return;

        const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
        const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
        const t = performance.now() * 0.001;

        ctx.save();
        for (let i = 0; i < worldProps.length; i++) {
            const pr = worldProps[i];
            if (pr.x < cx - 140 || pr.x > cx + gw + 140 || pr.y < cy - 220 || pr.y > cy + gh + 160) continue;
            const im = ready(pr.imgName);
            if (!im) continue;

            const dw = im.naturalWidth * pr.scale;
            const dh = im.naturalHeight * pr.scale;

            ctx.save();
            ctx.globalAlpha = pr.alpha;
            if (pr.isHanging) {
                const sway = Math.sin(t * 1.5 + pr.phase) * 0.06;
                ctx.translate(pr.x, pr.y);
                ctx.rotate(sway);
                if (pr.flip) ctx.scale(-1, 1);
                ctx.drawImage(im, -dw * 0.5, 0, dw, dh);
            } else {
                ctx.translate(pr.x, pr.y);
                if (pr.flip) ctx.scale(-1, 1);
                ctx.drawImage(im, -dw * 0.5, -dh, dw, dh);
            }
            ctx.restore();
        }
        ctx.restore();
    }
    window.drawProWorldProps = drawProWorldProps;

    // Pro Thorny Vine Hazard Renderer
    function drawProThornHazard(ctx, x, y, w, h) {
        const im = ready('thorn_wave_1');
        if (!im) return false;
        drawTiledX(ctx, im, x - 4, y - 6, w + 8, Math.max(24, h + 10), 16);
        return true;
    }
    window.drawProThornHazard = drawProThornHazard;

    // Expose sprite dictionary for world_custom.js Background Studio & editor.js!
    window.PRO_ASSETS = {
        get: ready,
        drawPlatform: drawProPlatform,
        drawBackdrop: drawProWorldBackdrop,
        drawProps: drawProWorldProps,
        drawThorn: drawProThornHazard,
        get loadedCount() { return loadedCount; },
        totalCount: ASSET_NAMES.length
    };
})();
