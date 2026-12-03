// ============================================================================
// DYNAMIC 2D LIGHTING ENGINE (Silksong Subtle Atmospheric Lighting & Bloom)
// ============================================================================
// Features:
// - Gentle, non-dystopian ambient tone: keeps the lush forest & background visible
// - Soft, natural glow around campfires, heroes, abilities, and spells
// - Dynamic weapon strike aura: swinging blades illuminate the area of the slash
// - Hardware-accelerated two-pass composite without harsh spotlight circles

(function() {
    let lightCanvas = null;
    let lightCtx = null;

    function getLightmapCanvas() {
        if (!lightCanvas) {
            lightCanvas = document.createElement('canvas');
            lightCanvas.width = GAME_WIDTH;
            lightCanvas.height = GAME_HEIGHT;
            lightCtx = lightCanvas.getContext('2d');
        }
        if (lightCanvas.width !== GAME_WIDTH || lightCanvas.height !== GAME_HEIGHT) {
            lightCanvas.width = GAME_WIDTH;
            lightCanvas.height = GAME_HEIGHT;
        }
        return { canvas: lightCanvas, ctx: lightCtx };
    }

    /**
     * Main dynamic lighting render pass.
     * @param {'STORY' | 'ARENA'} mode 
     */
    function renderDynamicLighting(mode) {
        if (!ctx || !canvas) return;
        if (window.enableDynamicLighting === false) return;

        // Skip lighting during full-screen transitions or blackouts
        if (typeof storyState !== 'undefined' && storyState.active) {
            if (storyState.blackAlpha >= 0.90 || storyState.flashAlpha >= 0.90) return;
        }

        const { canvas: lCanvas, ctx: lCtx } = getLightmapCanvas();
        const now = Date.now();
        const flicker = Math.sin(now * 0.009) * 6 + Math.cos(now * 0.021) * 3;

        // 1. Subtle Ambient Tone (Atmospheric Silksong depth, keeping background visible)
        let ambientDarkness = 'rgba(10, 16, 28, 0.085)';

        if (mode === 'STORY' && typeof storyState !== 'undefined') {
            let cy = typeof camY !== 'undefined' ? camY : 0;
            let cx = typeof camX !== 'undefined' ? camX : 0;

            if (cx >= 11000) {
                // Gloomy Mire & Boss Pit (Rooms 3, 4, 5): Clear cavern tone so platforms are crisp
                ambientDarkness = 'rgba(8, 14, 24, 0.12)';
            } else if (cy >= 1200) {
                // Catacombs (Rooms 1 & 2): Soft Dungeon Tone
                ambientDarkness = 'rgba(8, 8, 18, 0.16)';
            } else if (cy >= 400) {
                // Underground Caverns & Trials: Soft Twilight
                ambientDarkness = 'rgba(10, 8, 22, 0.14)';
            } else if (cx >= 3600) {
                // Sacred Lake & Shore: Gentle Night Tone
                ambientDarkness = 'rgba(8, 18, 34, 0.09)';
            } else {
                // Surface Night Forest / Grove: Clear, atmospheric nocturnal tone
                ambientDarkness = 'rgba(10, 16, 28, 0.085)';
            }

            // Dissolve ambient darkness during flashes
            if (storyState.flashAlpha > 0) {
                let red = Math.min(1, storyState.flashAlpha);
                ambientDarkness = `rgba(10, 8, 20, ${(1 - red) * 0.18})`;
            }
        } else {
            // Boss Arenas: Subtle atmospheric tone
            if (window.isFireBossMode) {
                ambientDarkness = 'rgba(24, 8, 4, 0.14)';
            } else if (typeof secretMode !== 'undefined' && secretMode) {
                ambientDarkness = 'rgba(10, 4, 16, 0.30)';
            } else if (typeof boss !== 'undefined' && boss && boss.phase === 3) {
                ambientDarkness = 'rgba(14, 8, 18, 0.18)';
            } else {
                ambientDarkness = 'rgba(16, 10, 8, 0.10)';
            }
        }

        // 2. Prepare Lightmap Canvas
        lCtx.globalCompositeOperation = 'source-over';
        lCtx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        lCtx.fillStyle = ambientDarkness;
        lCtx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        const lights = [];

        function addLight(worldX, worldY, radius, intensity, bloomRgba, bloomMidRgba) {
            let sx = worldX - camX;
            let sy = worldY - camY;
            if (sx < -radius || sx > GAME_WIDTH + radius || sy < -radius || sy > GAME_HEIGHT + radius) {
                return;
            }
            lights.push({
                x: sx,
                y: sy,
                radius: Math.max(10, radius),
                intensity: Math.min(1.0, Math.max(0.1, intensity)),
                bloom: bloomRgba,
                bloomMid: bloomMidRgba
            });
        }

        // --------------------------------------------------------------------
        // 3. World Elements & Benches
        // --------------------------------------------------------------------
        if (mode === 'STORY') {
            // Campfire at Bench 1 (Forest: X = 3600, Y = 350) - Warm gentle hearth
            addLight(
                3600, 345,
                200 + flicker * 0.4,
                0.65,
                'rgba(255, 185, 75, 0.24)',
                'rgba(245, 158, 11, 0.07)'
            );

            // Campfire at Bench 2 (Underground: X = 1450, Y = 850)
            addLight(
                1450, 845,
                200 + flicker * 0.4,
                0.65,
                'rgba(255, 185, 75, 0.24)',
                'rgba(245, 158, 11, 0.07)'
            );

            // Campfire at Bench 3 (Gloomy Mire Arena: X = 11210, Y = 1550)
            if (typeof storyState !== 'undefined' && storyState.mireArenaCleared) {
                addLight(
                    11210, 1545,
                    200 + flicker * 0.4,
                    0.65,
                    'rgba(255, 185, 75, 0.24)',
                    'rgba(245, 158, 11, 0.07)'
                );
            }

            // Stranger Lantern in Gloomy Mire (X = 12770, Y = 1095)
            if (typeof storyState !== 'undefined' && !storyState.mireBossDefeated) {
                addLight(
                    12770, 1095,
                    160 + flicker * 0.3,
                    0.58,
                    'rgba(250, 204, 21, 0.22)',
                    'rgba(245, 158, 11, 0.06)'
                );
            }

            // Ancient Altar (X = 2000, Y = 350) - Soft purple rune light
            let altarPulse = Math.sin(now * 0.005) * 8;
            addLight(
                2000, 340,
                150 + altarPulse,
                0.52,
                'rgba(192, 132, 252, 0.20)',
                'rgba(168, 85, 247, 0.06)'
            );

            // Chamber of Ancient Power Chest & Portal (X = 7200 & 7520)
            if (typeof storyState !== 'undefined') {
                let chestPulse = Math.sin(now * 0.006) * 8;
                addLight(
                    7200, 780,
                    160 + chestPulse,
                    0.55,
                    'rgba(56, 189, 248, 0.22)',
                    'rgba(14, 165, 233, 0.06)'
                );

                if (storyState.bluePowerUnlocked) {
                    let portalPulse = Math.sin(now * 0.008) * 10;
                    addLight(
                        7520, 760,
                        170 + portalPulse,
                        0.60,
                        'rgba(56, 189, 248, 0.24)',
                        'rgba(168, 85, 247, 0.08)'
                    );
                }
            }

            // Water Guardian
            if (storyState.guardian) {
                addLight(
                    storyState.guardian.x + 23,
                    storyState.guardian.y + 25,
                    135,
                    0.58,
                    'rgba(45, 212, 191, 0.24)',
                    'rgba(13, 148, 136, 0.06)'
                );
            }

            // Subtle bioluminescent spore spitters
            if (storyState.sporeSpitters) {
                for (let sp of storyState.sporeSpitters) {
                    if (sp.hp > 0) {
                        addLight(sp.x + 16, sp.y + 16, 60, 0.42, 'rgba(163, 230, 53, 0.18)', 'rgba(101, 163, 13, 0.04)');
                    }
                }
            }
        }

        // --------------------------------------------------------------------
        // 4. Heroes, Weapon Strikes, Abilities & Spells
        // --------------------------------------------------------------------
        if (typeof players !== 'undefined' && players) {
            for (let p of players) {
                if (!p || p.hp <= 0 || p.isDowned) continue;

                let px = p.x + p.width / 2;
                let py = p.y + p.height / 2;

                // Subtle Hero Living Aura
                let auraRadius = 72;
                let auraIntensity = 0.46;
                let auraBloom = 'rgba(56, 189, 248, 0.16)';
                let auraMid = 'rgba(56, 189, 248, 0.04)';

                if (p.type === 'WATER') {
                    if (p.stance === 'DEMON') {
                        auraRadius = 82;
                        auraBloom = 'rgba(192, 38, 211, 0.22)';
                        auraMid = 'rgba(168, 85, 247, 0.06)';
                    } else {
                        auraBloom = 'rgba(56, 189, 248, 0.16)';
                        auraMid = 'rgba(56, 189, 248, 0.04)';
                    }
                } else if (p.type === 'EARTH') {
                    auraBloom = 'rgba(251, 191, 36, 0.16)';
                    auraMid = 'rgba(245, 158, 11, 0.04)';
                } else if (p.type === 'AIR') {
                    auraBloom = 'rgba(52, 211, 153, 0.16)';
                    auraMid = 'rgba(52, 211, 153, 0.04)';
                } else if (p.type === 'FIRE') {
                    auraRadius = 88;
                    auraBloom = 'rgba(249, 115, 22, 0.22)';
                    auraMid = 'rgba(239, 68, 68, 0.05)';
                }

                addLight(px, py, auraRadius, auraIntensity, auraBloom, auraMid);

                // --- WEAPON STRIKE LIGHT AURA ---
                // Swinging a weapon illuminates the arc of the strike!
                if (p.attackTimer > 0) {
                    let atkDist = 34;
                    let atkX = px + (p.facingRight ? atkDist : -atkDist);
                    let atkY = py;

                    if (p.attackType === 'DOWN') {
                        atkX = px;
                        atkY = py + 30;
                    } else if (p.attackType === 'UP') {
                        atkX = px;
                        atkY = py - 30;
                    }

                    let wpnBloom = 'rgba(224, 242, 254, 0.38)';
                    let wpnMid = 'rgba(56, 189, 248, 0.12)';

                    if (p.type === 'FIRE') {
                        wpnBloom = 'rgba(254, 215, 170, 0.42)';
                        wpnMid = 'rgba(249, 115, 22, 0.14)';
                    } else if (p.type === 'EARTH') {
                        wpnBloom = 'rgba(253, 230, 138, 0.38)';
                        wpnMid = 'rgba(245, 158, 11, 0.12)';
                    } else if (p.type === 'AIR') {
                        wpnBloom = 'rgba(167, 243, 208, 0.38)';
                        wpnMid = 'rgba(52, 211, 153, 0.12)';
                    } else if (p.stance === 'DEMON') {
                        wpnBloom = 'rgba(232, 121, 249, 0.40)';
                        wpnMid = 'rgba(168, 85, 247, 0.14)';
                    }

                    addLight(atkX, atkY, 105, 0.72, wpnBloom, wpnMid);
                }

                // Healing Aura (gentle emerald restoration sphere)
                if (p.isHealing) {
                    let healPulse = Math.sin(now * 0.02) * 10;
                    addLight(
                        px, py,
                        115 + healPulse,
                        0.65,
                        'rgba(134, 239, 172, 0.30)',
                        'rgba(34, 197, 94, 0.08)'
                    );
                }

                // Hunter Stance / Light Blade Charging
                if (p.lightCharge > 0 || (p.stance === 'LIGHT' && p.type === 'WATER' && p.isParrying)) {
                    addLight(
                        px, py,
                        135,
                        0.72,
                        'rgba(255, 255, 255, 0.38)',
                        'rgba(56, 189, 248, 0.14)'
                    );
                }

                // Silk Running
                if (p.isSilkRunning) {
                    addLight(
                        px, py,
                        115,
                        0.60,
                        'rgba(192, 132, 252, 0.26)',
                        'rgba(147, 51, 234, 0.07)'
                    );
                }

                // Water Droplet (Капелька воды) - Soft, beautiful flying water glow!
                if (p.waterDropActive && p.waterDrop) {
                    let dropPulse = Math.sin(now * 0.025) * 5;
                    addLight(
                        p.waterDrop.x,
                        p.waterDrop.y,
                        105 + dropPulse,
                        0.65,
                        'rgba(56, 189, 248, 0.32)',
                        'rgba(14, 165, 233, 0.09)'
                    );
                }
            }
        }

        // --------------------------------------------------------------------
        // 5. Bosses & Combat Hazards
        // --------------------------------------------------------------------
        if (typeof boss !== 'undefined' && boss && boss.hp > 0 && !boss.state.startsWith("CINEMATIC")) {
            let bx = boss.x + boss.width / 2;
            let by = boss.y + boss.height / 2;

            if (window.isFireBossMode) {
                addLight(
                    bx, by,
                    220 + flicker,
                    0.65,
                    'rgba(251, 146, 60, 0.28)',
                    'rgba(239, 68, 68, 0.08)'
                );
            } else if (typeof secretMode !== 'undefined' && secretMode) {
                let voidPulse = Math.sin(now * 0.01) * 10;
                addLight(
                    bx, by,
                    150 + voidPulse,
                    0.60,
                    'rgba(216, 180, 254, 0.24)',
                    'rgba(168, 85, 247, 0.06)'
                );
            } else if (boss.phase === 3) {
                addLight(
                    bx, by,
                    135,
                    0.55,
                    'rgba(248, 113, 113, 0.22)',
                    'rgba(220, 38, 38, 0.05)'
                );
            } else {
                addLight(
                    bx, by,
                    90,
                    0.40,
                    'rgba(254, 240, 138, 0.12)',
                    'rgba(234, 179, 8, 0.02)'
                );
            }
        }

        // Projectiles & Explosions
        if (typeof voidExplosions !== 'undefined' && voidExplosions) {
            for (let exp of voidExplosions) {
                let expRadius = (exp.r || 30) * 1.8;
                let bCol = exp.isWhite 
                    ? 'rgba(255, 255, 255, 0.35)' 
                    : (exp.isOrange ? 'rgba(249, 115, 22, 0.30)' : 'rgba(168, 85, 247, 0.25)');
                addLight(exp.x, exp.y, expRadius, 0.60, bCol, 'rgba(0,0,0,0)');
            }
        }

        // --------------------------------------------------------------------
        // 6. PASS 1: Soft Smooth Cutout (No harsh spotlight borders!)
        // --------------------------------------------------------------------
        lCtx.globalCompositeOperation = 'destination-out';
        for (let l of lights) {
            let grad = lCtx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
            grad.addColorStop(0, `rgba(0, 0, 0, ${l.intensity})`);
            grad.addColorStop(0.40, `rgba(0, 0, 0, ${l.intensity * 0.45})`);
            grad.addColorStop(0.75, `rgba(0, 0, 0, ${l.intensity * 0.15})`);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            lCtx.fillStyle = grad;
            lCtx.beginPath();
            lCtx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
            lCtx.fill();
        }

        // --------------------------------------------------------------------
        // 7. Composite Ambient Mask onto Main Canvas
        // --------------------------------------------------------------------
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(lCanvas, 0, 0, GAME_WIDTH, GAME_HEIGHT);

        // --------------------------------------------------------------------
        // 8. PASS 2: Delicate Colored Bloom (Lighter blend, pleasant atmospheric tint)
        // --------------------------------------------------------------------
        ctx.globalCompositeOperation = 'lighter';
        for (let l of lights) {
            if (!l.bloom) continue;
            let bloomR = l.radius * 0.80;
            let bGrad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, bloomR);
            bGrad.addColorStop(0, l.bloom);
            bGrad.addColorStop(0.40, l.bloomMid || 'rgba(0,0,0,0)');
            bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = bGrad;
            ctx.beginPath();
            ctx.arc(l.x, l.y, bloomR, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Export to window
    window.renderDynamicLighting = renderDynamicLighting;
})();
