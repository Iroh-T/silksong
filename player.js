// --- PLAYER MODULE ---

function applyBadgesToPlayer(p, isP1, targetKey = null) {
    p.badges = [];
    if (!configBadges || typeof configBadges !== 'object') {
        configBadges = { team: 'none', p1: ['none', 'none', 'none'], p2: ['none', 'none', 'none'], ai: ['none', 'none', 'none'] };
    }
    if (!Array.isArray(configBadges.p1)) configBadges.p1 = ['none', 'none', 'none'];
    if (!Array.isArray(configBadges.p2)) configBadges.p2 = ['none', 'none', 'none'];
    if (!Array.isArray(configBadges.ai)) configBadges.ai = ['none', 'none', 'none'];

    let rawSlots = (targetKey === 'ai' || p.isAi) ? configBadges.ai : (isP1 ? configBadges.p1 : configBadges.p2);
    let slots = Array.isArray(rawSlots) 
        ? rawSlots.map(b => (typeof b === 'string' ? b : 'none'))
        : ['none', 'none', 'none'];
    p.badges.push(...slots);
    // Огонь — одиночка: использует 3 серых слота и не получает командный (синий) знак
    if (p.type !== 'FIRE') {
        if (configBadges.team && typeof configBadges.team === 'string' && configBadges.team !== 'none') {
            p.badges.push(configBadges.team); 
        }
    }
    if (p.badges.includes('accel')) p.healFramesTotal = 96;
    if (p.badges.includes('multi')) { p.isMultiHeal = true; p.healFramesTotal = 120; } 
    if (p.badges.includes('glass')) { p.dmgDealtMod = 1.75; p.glassDebuff = true; } else { p.dmgDealtMod = 1; }
    if (p.badges.includes('wings')) p.maxJumps = 2;
    if (p.badges.includes('sharp')) p.hasSharpening = true;
    if (p.badges.includes('bracelet')) p.recoilResist = true;
    if (p.badges.includes('sneakers')) { p.speedMod = 1.33; p.hasSneakers = true; p.runTimer = 0; } else { p.speedMod = 1; p.hasSneakers = false; p.runTimer = 0; }
    if (p.badges.includes('shield')) p.hasAegisShield = true;
    if (p.badges.includes('fish_scale')) { p.maxHp += 1; p.hp = p.maxHp; p.hasFishScale = true; }
    if (p.badges.includes('cracked_life')) { p.hasCrackedLife = true; p.crackedShieldBroken = false; }
    if (p.badges.includes('light_amulet') && secretMode) { p.hasLightAmulet = true; p.lightAmuletBroken = false; p.lightAmuletStreak = 0; }
    if (p.badges.includes('water_heal_team')) p.hasWaterHealTeam = true;
    if (p.badges.includes('heal_reserve')) { p.hasHealReserve = true; p.healReserveUsed = false; p.healingWithReserve = false; }
    if (p.badges.includes('saver')) p.hasSaverBadge = true;
    if (p.badges.includes('abyss_shield') || (typeof storyState !== 'undefined' && storyState.mireBadgesCollected)) {
        p.hasAbyssShield = true;
        if (p.abyssShieldReady === undefined) p.abyssShieldReady = true;
    }
    if (p.badges.includes('rage_thorns') || (typeof storyState !== 'undefined' && storyState.mireBadgesCollected)) {
        p.hasRageThorns = true;
    }
    if (p.inputType === 'TOUCH') { p.dmgDealtMod += 0.5; p.isMobile = true; } else { p.isMobile = false; }
}

function createPlayer(id, type, keysObj, inputType, startX) {
    let p = { 
        id: id, x: startX, y: FLOOR - 50, width: 30, height: 50, vx: 0, vy: 0, facingRight: true, attackTimer: 0, attackCooldown: 0, attackType: "NORMAL", 
        invuln: 0, healTimer: 0, isHealing: false, isAoEHealing: false, prevHealKey: false, prevDaggerKey: false, prevAttackKey: false, prevComboKey: false, prevJumpKey: false, prevDashKey: false, prevStanceKey: false,
        prevWaterDropKey: false, prevUltKey: false, prevLightKey: false,
        wallJumpCooldown: 0, bleedTimer: 0, tied: false, tieClicks: 0, hasPressedTie: false, keys: keysObj, inputType: inputType, isDowned: false, downedTimer: 0, 
        isDashing: false, purpleHp: 0, tpCooldown: 0, tpDebuffTimer: 0, jumps: 0, maxJumps: 1, healFramesTotal: 120, isMultiHeal: false, glassDebuff: false, hasSharpening: false, dmgDealtMod: 1, genTimer: 0, lightCharge: 0, saHit: false, pendingDmgTimer: 0, pendingDmg: 0, healCost: 1,
        recoilResist: false, lastSafeX: startX, lastSafeY: FLOOR - 50, badges: [], abilities: {}, chillBrews: 0, invigBrews: 0, chillTimer: 0, invigTimer: 0,
        speedMod: 1, hasSneakers: false, runTimer: 0, voidDamageTimer: 0,
        coyoteTimer: 0, jumpBufferTimer: 0, squashX: 1, squashY: 1, prevLandingVy: 0, lastSpikePogoTimer: 0, hazardCooldown: 0,
        stance: 'LIGHT', weaponMode: 'PINK', comboHits: 0, comboTimer: 0,
        heatBladeTimer: 0, heatBladeIgniteTimer: 0, heatHitCount: 0,
        demonRageTimer: 0, isUnderFloor: false, underFloorTimer: 0, holdDownSpecTimer: 0,
        hallucinationHits: 0, shadowStepCooldown: 0, delayedBleedArr: [],
        hasCrackedLife: false, crackedShieldBroken: false, crackedImmuneTimer: 0, hasLuckyCharm: false,
        hasLightAmulet: false, lightAmuletBroken: false, lightAmuletStreak: 0,
        hasWaterHealTeam: false, hasHealReserve: false, healReserveUsed: false, healingWithReserve: false, hasSaverBadge: false,
        hasAbyssShield: false, abyssShieldReady: true, hasRageThorns: false,
        gooLightAmuletTimer: 0,
        dodgeFlashTimer: 0, crackedBreakFlash: 0,
        dashBurstTimer: 0, dashDir: 0, airDashed: false, fireLungeTimer: 0, fireLungeHit: false,
        // v74 fields
        jumpHoldTimer: 0, waterDrop: null, waterDropActive: false, waterDropCooldown: 0, holdingScrollWeapon: false, isSilkRunning: false, silkRunTimer: 0,
        ropeUltAttempts: 3, staminaUltAttempts: 2, halberdVaultTimer: 0, halberdVaultSwinging: false,
        airAttackTimer: 0, fireBlastTimer: 0, fireBadgeSlot: null,
        earthFlipTimer: 0, earthFlipDir: 0, holdingBossRope: false, ropeHarpoon: null,
        // v75 Fire Boss Duel fields
        burnGauge: 0, burnTimer: 0,
        // v98 Story Energy & Solid-Light Weapon fields
        energy: 100, maxEnergy: 100,
        lightWeaponActive: false, weaponSummonTimer: 0, weaponDissolveTimer: 0, _justDespawnedWeapon: false,
        _xDoubleTapTimer: 0,
        isUnarmedStrike: false,
        demonCalmed: false, demonCalmIdleTimer: 0, demonRelapseDashes: 0, demonRelapseDrops: 0
    };
    let isL = (typeof secretMode !== 'undefined' && !!secretMode) || (typeof window !== 'undefined' && !!window.secretMode);
    let isFireDuel = (typeof isFireBossMode !== 'undefined' && !!isFireBossMode) || (typeof window !== 'undefined' && !!window.isFireBossMode);
    let baseHp = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.hp3) ? 3 : (isFireDuel ? 8 : (isL ? 8 : ((typeof storyState !== 'undefined' && storyState.mireHpShardCollected) ? 6 : (window.isStoryMode ? 5 : 6))));
    if (type === 'WATER') { Object.assign(p, { speed: 5, hp: baseHp, maxHp: baseHp, color: "#3366ff", atkCdBase: 28, atkRange: 95, jumpPowerBase: -12, type: 'WATER', dmgMulti: 1 }); } 
    else if (type === 'EARTH') { Object.assign(p, { speed: 5.6, hp: baseHp, maxHp: baseHp, color: "#33cc33", atkCdBase: 9, atkRange: 65, jumpPowerBase: -12, type: 'EARTH', dmgMulti: 0.75 }); } 
    else if (type === 'AIR') { Object.assign(p, { speed: 5.5, hp: baseHp, maxHp: baseHp, color: "#ffdd00", atkCdBase: 70, atkRange: 80, jumpPowerBase: -13, type: 'AIR', dmgMulti: 1.0 }); } 
    else if (type === 'STAMINA') { Object.assign(p, { speed: 5, hp: baseHp, maxHp: baseHp, color: "#b35959", atkCdBase: 28, atkRange: 95, jumpPowerBase: -12, type: 'STAMINA', dmgMulti: 1.5, stamina: 5, maxStamina: 9, isCharging: false, chargeTimer: 0, chargeProjectiles: [] }); }
    else if (type === 'FIRE') { Object.assign(p, { speed: 5.25, hp: baseHp, maxHp: baseHp, color: "#ff5500", atkCdBase: 21, atkRange: 80, jumpPowerBase: -12.5, type: 'FIRE', dmgMulti: 1.25, isParrying: false, parryTimer: 0, orangeHp: 0, orangeHpTimer: 0, isFieryHealing: false, fireDashTimer: 0 }); }
    else if (type === 'FIRE_HALBERD') { Object.assign(p, { speed: 5.1, hp: baseHp, maxHp: baseHp, color: "#ff3322", atkCdBase: 33, atkRange: 130, jumpPowerBase: -12.2, type: 'FIRE_HALBERD', dmgMulti: 1.0, halberdBuffTimer: 0, halberdVampiricReady: false, halberdCombos: 0, halberdComboTimer: 0, whirlwindTimer: 0 }); }
    else if (type === 'WATER_ROPE') { let rHp = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.hp3) ? 3 : (isL ? 6 : 4); Object.assign(p, { width: 22, height: 38, speed: 5.4, hp: rHp, maxHp: rHp, color: "#00e5ff", atkCdBase: 21, atkRange: 58, jumpPowerBase: -11.8, type: 'WATER_ROPE', dmgMulti: 0.75, concentrateTimer: 0, concentrateReady: false, ropeA: null, ropeB: null, ropeActive: false, ropeDrainTimer: 0, ropeSlideTimer: 0, isRopeSliding: false, ropeT: 0, ropeUltAttempts: 3 }); }
    return p;
}

// =============================================================================
// STORY MODE ENERGY, SOLID-LIGHT WEAPONS & WATER DEMON THRESHOLD HELPERS
// =============================================================================
function isStoryEnergyActive() {
    return !!(typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState && storyState.bluePowerUnlocked);
}
window.isStoryEnergyActive = isStoryEnergyActive;

function usesSolidLightWeapon(p) {
    if (!p) return false;
    if (p.type === 'WATER') return p.stance !== 'DEMON';
    if (p.type === 'EARTH' || p.type === 'WATER_ROPE' || p.type === 'FIRE_HALBERD') return true;
    if (p.type === 'STAMINA') return p.weaponMode === 'BLUE'; // 4th hero: metal sword in mode 1, solid-light daggers in mode 2
    return false; // AIR uses weighted trap (no S toggle), FIRE uses metal rapier
}
window.usesSolidLightWeapon = usesSolidLightWeapon;

function hasStoryActiveWeapon(p) {
    if (!p) return false;
    if (!isStoryEnergyActive()) return true;
    if (p.type === 'WATER' && p.stance === 'DEMON') return true; // Uses Demonic Dagger
    if (!usesSolidLightWeapon(p)) return true; // Air weighted trap or metal weapon is always ready
    return !!p.lightWeaponActive;
}
window.hasStoryActiveWeapon = hasStoryActiveWeapon;

// Determines how a hero's held weapon is rendered in Story Mode vs Arena:
// - 'CLASSIC': Arena/non-story modes (standard physical weapons)
// - 'TRIAL': Story Mode strictly during active Trials (physical trial sword / twin hunting daggers)
// - 'SOLID_LIGHT': Story Mode after Blue Power when lightWeaponActive === true
// - 'DEMON_DAGGER': Story Mode WATER in DEMON stance
// - 'NONE': Story Mode unarmed (before Trials, or after Blue Power when weapon is put away, or AIR)
function getStoryHeroWeaponVisualMode(p) {
    if (!p) return 'NONE';
    if (typeof window === 'undefined' || !window.isStoryMode) return 'CLASSIC';
    if (p.type === 'AIR') return 'NONE';
    if (p.type === 'WATER' && p.stance === 'DEMON') return 'DEMON_DAGGER';

    if (isStoryEnergyActive()) {
        if (usesSolidLightWeapon(p)) {
            return p.lightWeaponActive ? 'SOLID_LIGHT' : 'NONE';
        }
        return 'CLASSIC';
    }

    // Before Blue Power in Story Mode: physical steel sword / hunting daggers ONLY during active Trials!
    let inActiveTrial = !!(typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active && !storyTrials.trialsCleared && typeof storyState !== 'undefined' && storyState && storyState.trialsWeaponGranted);
    if (p.type === 'WATER' || p.type === 'EARTH') {
        return inActiveTrial ? 'TRIAL' : 'NONE';
    }
    return 'CLASSIC';
}
window.getStoryHeroWeaponVisualMode = getStoryHeroWeaponVisualMode;

// Story Mode Air Hero [F]: Forward Wind Gust — 0.5 dmg, strong knockback, blows projectiles, costs 5% energy after Blue Power
function triggerStoryAirWindGust(p) {
    if (!p) return;
    p.airAttackTimer = 18;
    p.attackCooldown = 26;
    let facing = p.facingRight ? 1 : -1;
    let reach = 220;
    let windBox = {
        x: p.facingRight ? p.x + p.width : p.x - reach,
        y: p.y - 22,
        width: reach,
        height: p.height + 44
    };

    if (typeof playSound === 'function') {
        playSound('wind');
        playSound('throw');
    }
    if (typeof triggerVibration === 'function') triggerVibration('attack');
    if (typeof triggerShake === 'function') triggerShake(4, 8);
    if (typeof applyPhysicsPushToLeaves === 'function') {
        applyPhysicsPushToLeaves(p.x + (p.facingRight ? reach * 0.5 : -reach * 0.5), p.y + p.height * 0.5, 22);
    }

    let hitAny = false;
    const spawnWindHitFx = (ex, ey) => {
        if (typeof voidExplosions !== 'undefined') {
            voidExplosions.push({ x: ex, y: ey, timer: 14, isWhite: true, isOrange: false, r: 24 });
        }
    };

    if (typeof storyState !== 'undefined' && storyState) {
        // Blow away spore projectiles in front of Air
        if (Array.isArray(storyState.sporeProjectiles)) {
            for (let i = storyState.sporeProjectiles.length - 1; i >= 0; i--) {
                let pr = storyState.sporeProjectiles[i];
                if (pr && rectIntersect(windBox, { x: pr.x - 8, y: pr.y - 8, width: 16, height: 16 })) {
                    spawnWindHitFx(pr.x, pr.y);
                    storyState.sporeProjectiles.splice(i, 1);
                }
            }
        }
        // 1. Moss Crawlers
        if (Array.isArray(storyState.mossCrawlers)) {
            for (let mc of storyState.mossCrawlers) {
                if (!mc || mc.hp <= 0) continue;
                if (rectIntersect(windBox, { x: mc.x, y: mc.y, width: mc.w, height: mc.h })) {
                    mc.hp -= 0.5;
                    mc.hitTimer = 14;
                    let pushedX = mc.x + facing * 48;
                    if (mc.startX !== undefined && mc.endX !== undefined) {
                        pushedX = Math.max(mc.startX, Math.min(mc.endX, pushedX));
                    }
                    mc.x = pushedX;
                    mc.vx = facing * Math.abs(mc.vx || 1.2);
                    mc.facingRight = facing > 0;
                    spawnWindHitFx(mc.x + mc.w * 0.5, mc.y + mc.h * 0.5);
                    hitAny = true;
                }
            }
        }
        // 2. Silk Flies
        if (Array.isArray(storyState.silkFlies)) {
            for (let sf of storyState.silkFlies) {
                if (!sf || sf.hp <= 0) continue;
                if (rectIntersect(windBox, { x: sf.x, y: sf.y, width: sf.w, height: sf.h })) {
                    sf.hp -= 0.5;
                    sf.hitTimer = 14;
                    sf.x += facing * 55;
                    sf.vx = facing * 6;
                    spawnWindHitFx(sf.x + sf.w * 0.5, sf.y + sf.h * 0.5);
                    hitAny = true;
                }
            }
        }
        // 3. Spore Spitters
        if (Array.isArray(storyState.sporeSpitters)) {
            for (let sp of storyState.sporeSpitters) {
                if (!sp || sp.hp <= 0) continue;
                if (rectIntersect(windBox, { x: sp.x, y: sp.y, width: sp.w, height: sp.h })) {
                    sp.hp -= 0.5;
                    sp.hitTimer = 14;
                    sp.x += facing * 34;
                    spawnWindHitFx(sp.x + sp.w * 0.5, sp.y + sp.h * 0.5);
                    hitAny = true;
                }
            }
        }
        // 4. Mire Arena Enemies & their projectiles
        if (Array.isArray(storyState.mireArenaEnemies)) {
            for (let en of storyState.mireArenaEnemies) {
                if (!en || en.hp <= 0) continue;
                if (Array.isArray(en.spitProjectiles)) {
                    for (let j = en.spitProjectiles.length - 1; j >= 0; j--) {
                        let spP = en.spitProjectiles[j];
                        if (spP && rectIntersect(windBox, { x: spP.x - 8, y: spP.y - 8, width: 16, height: 16 })) {
                            spawnWindHitFx(spP.x, spP.y);
                            en.spitProjectiles.splice(j, 1);
                        }
                    }
                }
                if (rectIntersect(windBox, { x: en.x, y: en.y, width: en.w, height: en.h })) {
                    en.hp -= 0.5;
                    en.hitTimer = 14;
                    en.vx = facing * 10;
                    en.x += facing * 36;
                    spawnWindHitFx(en.x + en.w * 0.5, en.y + en.h * 0.5);
                    hitAny = true;
                }
            }
        }
        // 5. Mire Boss (boss poise: light nudge instead of flying across the arena!)
        if (storyState.mireBoss && storyState.mireBoss.hp > 0 && (storyState.mireBoss.invuln || 0) <= 0) {
            let b = storyState.mireBoss;
            if (rectIntersect(windBox, { x: b.x, y: b.y, width: b.w, height: b.h })) {
                b.hp -= 0.5;
                b.hitTimer = 14;
                if (b.state !== 'DASH' && b.state !== 'WINDUP' && b.state !== 'LEAP') {
                    b.vx = facing * 1.8;
                    b.x += facing * 5;
                }
                spawnWindHitFx(b.x + b.w * 0.5, b.y + b.h * 0.5);
                hitAny = true;
            }
        }
        // 6. Prologue Guardian (boss poise)
        if (storyState.guardian && storyState.guardian.hp > 0) {
            let g = storyState.guardian;
            if (rectIntersect(windBox, { x: g.x - g.w / 2, y: g.y, width: g.w, height: g.h })) {
                g.hp -= 0.5;
                g.hitFlash = 14;
                g.x += facing * 8;
                spawnWindHitFx(g.x, g.y + g.h * 0.5);
                hitAny = true;
            }
        }
    }

    // 7. Trials Enemies (Mannequins, Stage 3 Targets, Stage 4 Demon)
    if (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active) {
        if (Array.isArray(storyTrials.mannequins)) {
            for (let m of storyTrials.mannequins) {
                if (!m || m.hp <= 0) continue;
                let mBox = { x: m.x - 18, y: m.y - 50, width: 36, height: 50 };
                if (rectIntersect(windBox, mBox)) {
                    m.hp -= 0.5;
                    m.hitFlash = 14;
                    m.vx = facing * 10;
                    m.x = Math.max(4850, Math.min(6250, m.x + facing * 44));
                    spawnWindHitFx(m.x, m.y - 25);
                    hitAny = true;
                }
            }
        }
        if (storyTrials.stage === 3 && Array.isArray(storyTrials.targets)) {
            for (let i = storyTrials.targets.length - 1; i >= 0; i--) {
                let trg = storyTrials.targets[i];
                let tBox = { x: trg.x - trg.r, y: trg.y - trg.r, width: trg.r * 2, height: trg.r * 2 };
                if (rectIntersect(windBox, tBox)) {
                    spawnWindHitFx(trg.x, trg.y);
                    storyTrials.targets.splice(i, 1);
                    hitAny = true;
                }
            }
        }
        if (storyTrials.stage === 4 && storyTrials.demon && storyTrials.demon.hp > 0) {
            let d = storyTrials.demon;
            let dBox = { x: d.x - 30, y: d.y, width: 60, height: 85 };
            if (rectIntersect(windBox, dBox)) {
                d.hp -= 0.5;
                d.hitFlash = 14;
                d.x = Math.max(4860, Math.min(6240, d.x + facing * 36));
                spawnWindHitFx(d.x, d.y + 40);
                hitAny = true;
            }
        }
    }

    // 8. Custom World Enemies (world_custom.js)
    if (typeof window.applyStoryWindGustToCustomEnemies === 'function') {
        if (window.applyStoryWindGustToCustomEnemies(windBox, facing, p)) {
            hitAny = true;
        }
    }

    if (hitAny) {
        if (typeof grantStoryTeamHealHit === 'function') grantStoryTeamHealHit();
        if (typeof playSound === 'function') playSound('hitBoss');
    }
}
window.triggerStoryAirWindGust = triggerStoryAirWindGust;

function getStoryMaxHealPoints() {
    let n = (typeof players !== 'undefined' && Array.isArray(players)) ? players.filter(Boolean).length : 1;
    n = Math.max(1, n);
    // 1 player -> 1.5 charges (12 pts: 1 full + 4/8)
    // 2 players -> 2.0 charges (16 pts: 2 full)
    // 3 players -> 2.5 charges (20 pts: 2 full + 4/8)
    // +0.5 charge (+4 pts) per each additional player
    return 8 + n * 4;
}
window.getStoryMaxHealPoints = getStoryMaxHealPoints;

function triggerWaterStoryDemonManifest(p) {
    if (!p || p.type !== 'WATER') return;
    p.demonCalmed = false;
    p.demonCalmIdleTimer = 0;
    p.demonRelapseDashes = 0;
    p.demonRelapseDrops = 0;
    p.lightWeaponActive = false;
    p.weaponSummonTimer = 0;
    if (p.stance !== 'DEMON') {
        p.stance = 'DEMON';
        if (typeof playSound === 'function') playSound('demonRoar');
        if (typeof triggerShake === 'function') triggerShake(4, 10);
    }
}
window.triggerWaterStoryDemonManifest = triggerWaterStoryDemonManifest;

function computeStoryHeroQiStats(heroType) {
    let lightQi = 0; // +Ци (светлая энергия)
    let negQi = 0;   // -Ци (демоническая энергия, у Воды)
    if (typeof storyState !== 'undefined' && storyState) {
        // 1. Рывок: всем +5%, мастеру +8% (у Воды: +5 в +Ци, а дополнительные +3 мастера — в демоническую -Ци)
        if (storyState.dashUnlocked) {
            const isDashMaster = (storyState.dashMaster === heroType);
            if (heroType === 'WATER') {
                lightQi += 5;
                if (isDashMaster) negQi += 3;
            } else {
                lightQi += isDashMaster ? 8 : 5;
            }
        }
        // 2. Победа над Боссом Топи: +5% участникам победного боя (сбрасывается при сбросе босса!)
        if (storyState.mireBossDefeated) {
            const fighters = Array.isArray(storyState.mireBossFighters)
                ? storyState.mireBossFighters
                : ((storyState.bossFightHistory && storyState.bossFightHistory.lastBossId === 'MIRE_BOSS' && Array.isArray(storyState.bossFightHistory.foughtHeroes))
                    ? storyState.bossFightHistory.foughtHeroes
                    : []);
            if (fighters.includes(heroType)) {
                lightQi += 5;
            }
        }
        // 3. Свиток Исцеления: всем +7%, мастеру +12% (у Воды-мастера 2% из них идёт в -Ци)
        if (storyState.healUnlocked) {
            const isHealMaster = (storyState.healMaster === heroType);
            if (heroType === 'WATER' && isHealMaster) {
                lightQi += 10;
                negQi += 2;
            } else {
                lightQi += isHealMaster ? 12 : 7;
            }
        }
    }
    const maxEnergy = 100 + lightQi + negQi;
    const demonThreshold = 33 + negQi;
    return { lightQi, negQi, maxEnergy, demonThreshold };
}
window.computeStoryHeroQiStats = computeStoryHeroQiStats;

function applyStoryQiEnergyToPlayer(p, refillDiff = false) {
    if (!p) return;
    const stats = computeStoryHeroQiStats(p.type);
    const oldMax = p.maxEnergy || 100;
    p.lightQiBonus = stats.lightQi;
    p.negQiBonus = stats.negQi;
    p.maxEnergy = stats.maxEnergy;
    p.demonThreshold = stats.demonThreshold;
    if (p.energy === undefined) {
        p.energy = stats.maxEnergy;
    } else if (refillDiff && stats.maxEnergy > oldMax) {
        p.energy = Math.min(stats.maxEnergy, p.energy + (stats.maxEnergy - oldMax));
    } else {
        p.energy = Math.min(stats.maxEnergy, p.energy);
    }
}
window.applyStoryQiEnergyToPlayer = applyStoryQiEnergyToPlayer;

function syncAllStoryPlayersQi(refillDiff = false) {
    if (typeof players === 'undefined' || !Array.isArray(players)) return;
    for (let pl of players) {
        if (pl) applyStoryQiEnergyToPlayer(pl, refillDiff);
    }
}
window.syncAllStoryPlayersQi = syncAllStoryPlayersQi;

function spendStoryEnergy(p, amount) {
    if (!p || !isStoryEnergyActive() || amount <= 0) return true;
    const maxE = p.maxEnergy || 100;
    const dThresh = (p.demonThreshold !== undefined) ? p.demonThreshold : 33;
    if (p.energy === undefined) p.energy = maxE;
    p.energy = Math.max(0, p.energy - amount);
    if (p.energy <= 0 && p.lightWeaponActive && usesSolidLightWeapon(p)) {
        p.lightWeaponActive = false;
        p.weaponDissolveTimer = 18;
        p.weaponSummonTimer = 0;
    }
    if (p.type === 'WATER' && p.energy < dThresh && !p.demonCalmed && p.stance !== 'DEMON') {
        triggerWaterStoryDemonManifest(p);
    }
    return true;
}
window.spendStoryEnergy = spendStoryEnergy;

function restoreStoryEnergy(p, amount) {
    if (!p) return;
    let maxE = p.maxEnergy || 100;
    const dThresh = (p.demonThreshold !== undefined) ? p.demonThreshold : 33;
    if (p.energy === undefined) p.energy = maxE;
    p.energy = Math.min(maxE, p.energy + amount);
    if (p.type === 'WATER' && p.energy >= dThresh) {
        if (p.stance === 'DEMON') {
            p.stance = 'LIGHT';
            if (typeof playSound === 'function') playSound('lightChime');
        }
        p.demonCalmed = false;
        p.demonCalmIdleTimer = 0;
        p.demonRelapseDashes = 0;
        p.demonRelapseDrops = 0;
    }
}
window.restoreStoryEnergy = restoreStoryEnergy;

function addPlayerBurnGauge(p, amount) {
    if (!p) return;
    if (p.burnGauge === undefined) p.burnGauge = 0;
    p.burnGauge = Math.min(3, p.burnGauge + amount);
    if (p.burnGauge >= 3) {
        p.burnGauge = 0;
        p.burnTimer = 60; // 1 second of burning animation
        if (typeof playSound === 'function') playSound('heatIgnite');
        if (typeof triggerShake === 'function') triggerShake(5, 8);
    }
}
window.addPlayerBurnGauge = addPlayerBurnGauge;

function takeDamage(p, amount, isBleed = false, isStaminaBleed = false, bypassInvuln = false, isVoidPuddle = false, isBoulder = false, isFallGoo = false) {
    if (p && p.isAi && p.isWispMode) return;
    if (godModeActive || window.godModeActive) return;
    if (p.isSilkRunning && !bypassInvuln && !isFallGoo) return; // Герой во время шелкового бега находится в безопасности от обычных атак!
    if (p.crackedImmuneTimer > 0) return; // 100% immune during Cracked Life multi-tick survival window
    if (!isBleed && !boss.state.startsWith("CINEMATIC") && !activeCinematic && !bypassInvuln && !boss.state.startsWith("L_SCREAM") && !boss.state.startsWith("L_INTRO")) { 
        boss.directAttackHit = true; 
        boss.missCount = 0; 
    }
    
    if (boss.hunterInfected > 0 && !isBleed && !isStaminaBleed && amount > 0) amount = Math.max(0.5, amount - 1.5);
    if (p.isMobile && !isBleed && amount > 0) amount = Math.max(0, amount - 0.5);
    // Вода в демоническом состоянии в L-режиме получает на 0.5 меньше урона!
    if (p.type === 'WATER' && p.stance === 'DEMON' && secretMode && !isBleed && !isStaminaBleed && amount > 0) {
        amount = Math.max(0.5, amount - 0.5);
    }

    if (p.isParrying && !isBleed && !isStaminaBleed && !bypassInvuln && !isFallGoo) {
        p.isParrying = false; 
        p.parryTimer = 0;
        triggerVibration('clash'); 
        triggerShake(10, 16); 
        playSound('parry');
        playSound('slash');
        playSound('rockCrit');
        // AoE counter-strike: around player, above, below, left, right!
        let parryAoE = { x: p.x + p.width/2 - 130, y: p.y + p.height/2 - 110, width: 260, height: 220 };
        if (rectIntersect(parryAoE, boss)) { 
            tryDamageBoss(3.0, p); 
        }
        // Destroy boss projectiles in parry AoE
        if (typeof blackDaggers !== 'undefined') {
            blackDaggers = blackDaggers.filter(d => !rectIntersect(parryAoE, { x: d.x - 10, y: d.y - 10, width: 20, height: 20 }));
        }
        if (typeof chaosBalls !== 'undefined') {
            chaosBalls = chaosBalls.filter(b => !rectIntersect(parryAoE, { x: b.x - 12, y: b.y - 12, width: 24, height: 24 }));
        }
        if (typeof boss !== 'undefined' && boss && boss.sa1Arr) {
            boss.sa1Arr = boss.sa1Arr.filter(ph => !rectIntersect(parryAoE, { x: ph.x - 15, y: ph.y - 25, width: 30, height: 50 }));
        }
        voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 25, isWhite: false, isOrange: true, r: 130 });
        p.invuln = 45;
        return; 
    }

    if (p.invuln <= 0 || isBleed || bypassInvuln || isFallGoo) {
        // Lucky Charm (5% dodge) & Earth Hero at 4-5 heals (5% dodge + 2% Lucky Charm synergy)
        let dodgeChance = 0;
        if (p.hasLuckyCharm) dodgeChance += 0.05;
        if (p.type === 'EARTH' && sharedHeals >= 4) {
            dodgeChance += 0.05;
            if (p.hasLuckyCharm) dodgeChance += 0.02; // +2% synergy!
        }
        if (dodgeChance > 0 && Math.random() < dodgeChance && !isBleed && !isStaminaBleed && !bypassInvuln && !isFallGoo) {
            p.invuln = 30;
            p.dodgeFlashTimer = 16;
            playSound('parry');
            triggerVibration('clash');
            triggerShake(4, 8);
            return;
        }

        // Light Amulet («Амулет света»): шанс смягчить входящий удар на 1 за каждый целый хил команды
        if (p.hasLightAmulet && !p.lightAmuletBroken && !isBleed && !isStaminaBleed && !bypassInvuln && !isFallGoo && amount > 0) {
            let blockChance = Math.floor(sharedHeals) * 0.05 + (p.hasLuckyCharm ? 0.02 : 0);
            if (Math.random() < blockChance) {
                amount = Math.max(0, amount - 1);
                p.lightAmuletStreak = (p.lightAmuletStreak || 0) + 1;
                playSound('parry');
                triggerVibration('clash');
                triggerShake(6, 10);
                lightAmuletWaves.push({ x: p.x + p.width/2, y: p.y + p.height/2, r: 10, maxR: 85, timer: 20 });
                if (p.lightAmuletStreak >= 3) {
                    p.lightAmuletBroken = true;
                    playSound('parry');
                    triggerShake(14, 22);
                    battleAnnouncements.push({ text: "«Амулет света сломан»", color: "#00ffff", timer: 150 });
                }
            } else {
                p.lightAmuletStreak = 0;
            }
        }

        // Shield Badge: Blocks the first incoming attack cleanly!
        if (p.badges && p.badges.includes('shield') && p.hasAegisShield && !isBleed && !isStaminaBleed && !bypassInvuln && !isFallGoo) {
            p.hasAegisShield = false;
            p.invuln = 50;
            playSound('parry');
            triggerShake(6, 12);
            triggerVibration('clash');
            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 20, isWhite: true, isOrange: false, r: 55 });
            return;
        }

        // Thorns Badge: Inflicts 1.5 retribution damage to the boss when player is hit
        if (p.badges && p.badges.includes('thorns') && !isBleed && !isStaminaBleed && amount > 0) {
            tryDamageBoss(1.5, p);
            triggerShake(5, 10);
            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 18, isWhite: false, isOrange: true, r: 60 });
        }

        let isSimplifiedOrTouch = (typeof easyBossMode !== 'undefined' && easyBossMode) || 
                                  (typeof p1InputType !== 'undefined' && p1InputType === 'TOUCH') || 
                                  (p.inputType === 'TOUCH');
        if (isSimplifiedOrTouch && !isBleed && !isStaminaBleed) {
            amount = Math.max(0.5, amount - 0.5);
        }

        // Water Dash Master Perk: incoming damage reduced by 0.5 during dash
        if (p.isDashing && p.type === 'WATER' && typeof storyState !== 'undefined' && storyState.dashMaster === 'WATER' && !isBleed && !isStaminaBleed) {
            amount = Math.max(0.5, amount - 0.5);
        }

        // «Щит Бездны» (Предмет на знак): поглощает 1 удар за бой
        if (p.hasAbyssShield && p.abyssShieldReady && amount > 0 && !isBleed) {
            p.abyssShieldReady = false;
            p.invuln = 75;
            if (typeof playSound === 'function') {
                playSound('parry');
                playSound('lightChime');
            }
            if (typeof triggerShake === 'function') triggerShake(6, 12);
            if (typeof voidExplosions !== 'undefined') {
                voidExplosions.push({ x: p.x + p.width / 2, y: p.y + p.height / 2, timer: 25, isWhite: true, r: 50 });
            }
            if (typeof showStoryBanner === 'function') showStoryBanner("🔷 «Щит Бездны» поглотил удар!");
            return;
        }

        if (p.isDashing && !isBleed) {
            let curU = (p.id === 1) ? getCurrentUser() : getP2User();
            if (curU) unlockAchievement('dash_into_danger', curU);
        }

        if (p.glassDebuff && !isStaminaBleed && !(p.type === 'WATER' && p.stance === 'DEMON')) amount *= 2; 
        
        if (p.carrotHp > 0 && !isBleed && !isStaminaBleed) { let absorb = Math.min(p.carrotHp, amount); p.carrotHp -= absorb; amount -= absorb; }
        if (p.orangeHp > 0 && !isBleed && !isStaminaBleed) { let absorb = Math.min(p.orangeHp, amount); p.orangeHp -= absorb; amount -= absorb; }
        if (p.purpleHp > 0 && !isBleed) { let absorb = Math.min(p.purpleHp, amount); p.purpleHp -= absorb; amount -= absorb; }
        let skipSharedHitLoss = Boolean(isBoulder || isFallGoo);
        if (secretMode && !isBleed && !boss.state.startsWith("L_FAKE") && !skipSharedHitLoss) sharedHitCount = Math.max(0, sharedHitCount - 1);
        
        // In L-mode: hits increase team hallucination counter (unless Water in Demon form)
        if (secretMode && !isBleed && !isStaminaBleed) {
            if (!(p.type === 'WATER' && p.stance === 'DEMON')) {
                p.hallucinationHits = (p.hallucinationHits || 0) + 1;
                teamHallucinationHits = (typeof teamHallucinationHits !== 'undefined' ? teamHallucinationHits : 0) + 1;
            }
            // Boss Qi absorption when player has purpleHp > 2
            if (p.purpleHp > 2) {
                p.purpleHp = Math.max(0, p.purpleHp - 1);
                boss.hp = Math.min(boss.maxHp, boss.hp + 1);
                playSound('hitBoss');
                voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 15, isWhite: false, isOrange: false, r: 40 });
            }
        }

        // --- Cracked Life Badge («Треснувшая жизнь»): защита от ваншота и щит на 1 HP ---
        if (p.hasCrackedLife && !p.crackedShieldBroken && amount > 0) {
            let isLastCinematicHit = activeCinematic && (
                (activeCinematic.type === 'SA1' && activeCinematic.tick >= 60) ||
                (activeCinematic.type === 'SA2' && activeCinematic.tick >= 16) ||
                (activeCinematic.type === 'SA3' && activeCinematic.tick >= 24)
            );
            let isInCinematic = !!activeCinematic;

            if (p.hp <= 1) {
                if (isInCinematic && !isLastCinematicHit) {
                    // Щит держит удар в серии: урон 0, только сотрясение ("вообще ничего кроме тряски")
                    playSound('parry');
                    triggerShake(14, 18);
                    triggerVibration('sa_hit');
                    return;
                } else {
                    // Финальный удар серии или одиночный удар: щит ломается, оставляя 1 HP!
                    p.crackedShieldBroken = true;
                    p.hp = 1;
                    p.crackedImmuneTimer = 120; // 2 секунды абсолютной защиты от любых последующих тиков этой атаки!
                    p.invuln = Math.max(p.invuln || 0, 120);
                    playSound('break');
                    playSound('parry');
                    triggerShake(16, 24);
                    triggerVibration('sa_hit');
                    // При ломке щита - маленький взрыв, наносящий 1 урон боссу!
                    tryDamageBoss(1, p);
                    p.crackedBreakFlash = 25;
                    if (typeof battleAnnouncements !== 'undefined') {
                        battleAnnouncements.push({ text: "«ЩИТ ТРЕСНУВШЕЙ ЖИЗНИ РАСКОЛОТ!»", color: "#00e5ff", timer: 120 });
                    }
                    return;
                }
            } else if (p.hp - amount < 1) {
                // Предотвращает ваншот: оставляет ровно 1 HP и раскалывается
                p.hp = 1;
                p.crackedShieldBroken = true;
                p.crackedImmuneTimer = 120; // 2 секунды абсолютной защиты от всех тиков
                p.invuln = Math.max(p.invuln || 0, 120);
                playSound('break');
                playSound('parry');
                triggerShake(16, 24);
                triggerVibration('sa_hit');
                // При ломке щита - маленький взрыв, наносящий 1 урон боссу!
                tryDamageBoss(1, p);
                p.crackedBreakFlash = 25;
                if (typeof battleAnnouncements !== 'undefined') {
                    battleAnnouncements.push({ text: "«ЩИТ ТРЕСНУВШЕЙ ЖИЗНИ РАСКОЛОТ!»", color: "#00e5ff", timer: 120 });
                }
                return;
            } else {
                amount = Math.round(amount * 2) / 2;
                p.hp = Math.max(0, Math.round((p.hp - amount) * 2) / 2);
            }
        } else {
            if (amount > 0) {
                amount = Math.round(amount * 2) / 2;
                p.hp = Math.max(0, Math.round((p.hp - amount) * 2) / 2);
            }
        } 
        if (!isBleed && !bypassInvuln) {
            p.invuln = 60; 
            if (secretMode) p.voidDamageTimer = 45;
        }
        if (amount > 0 && typeof spawnImpactParticles === 'function') {
            spawnImpactParticles(p.x + p.width / 2, p.y + p.height / 2, {
                count: 14, color: p.color || '#ef4444', coreColor: '#ffffff', speed: 5.5, dirY: -2.4, kind: 'spark'
            });
            spawnImpactParticles(p.x + p.width / 2, p.y + p.height / 2, {
                count: 6, color: '#ef4444', coreColor: '#fecaca', speed: 3.8, dirY: -2.0, kind: 'droplet', glow: false
            });
        }

        // «Шипы Ярости» (Предмет на знак): урон врагам при получении удара
        if (p.hasRageThorns && amount > 0 && typeof triggerRageThornsBurst === 'function') {
            triggerRageThornsBurst(p);
        }

        // Возврат очков исцеления при сбивании хила Мастеру (1 очко, а Земле 2 очка)
        if (p.isHealing) {
            if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.healUnlocked) {
                let isMaster = (storyState.healMaster === p.type);
                if (isMaster) {
                    let refundPts = (p.type === 'EARTH') ? 2 : 1;
                    sharedHitCount = Math.min(8, (sharedHitCount || 0) + refundPts);
                    if (sharedHitCount >= 8 && sharedHeals < 3) {
                        sharedHitCount -= 8;
                        sharedHeals++;
                    }
                    if (typeof playSound === 'function') playSound('lightChime');
                }
            }
        }
        p.isHealing = false; 
        p.isAoEHealing = false; 
        p.isFieryHealing = false; 
        p.healingWithReserve = false;
        p.healTimer = 0; 
        if (p.type === 'STAMINA') p.isCharging = false; 
        playSound('hitPlayer'); 
        if (p.hp <= 0) {
            if (typeof window !== 'undefined' && window.isStoryMode) {
                // В сюжете НЕТ механики воскрешения! Если умирает хоть один - сразу смерть всей команды и скамейка!
                p.hp = 0;
                p.isDowned = false;
                p.downedTimer = 0;
            } else {
                let activeAllies = players.filter(pl => pl.id !== p.id && pl.hp > 0 && !pl.isDowned);
                if (players.length > 1 && activeAllies.length > 0 && !p.isDowned) { 
                    p.isDowned = true; 
                    p.hp = 0.1; 
                    p.downedTimer = 600; // 10 секунд (600 кадров при 60 FPS)
                } else { 
                    p.hp = 0; 
                }
            }
        }

        // Achievement: «Любитель пола» (Упасть лицом в пол от первой же атаки Босса)
        if (typeof boss !== 'undefined' && boss && (boss.attackCount <= 1 || !boss.attackCount) && !boss.firstAttackAwarded && boss.phase === 1 && !isBleed && !isStaminaBleed) {
            if (p.hp <= 0 || p.isDowned || (amount >= 1 && p.y >= FLOOR - 55)) {
                boss.firstAttackAwarded = true;
                let curU = (p.id === 1) ? getCurrentUser() : getP2User();
                if (curU && typeof unlockAchievement === 'function') {
                    unlockAchievement('floor_hugger', curU);
                }
            }
        }
    }
}
window.takeDamage = takeDamage;

function damagePlayer(arg1, arg2, isBleed = false, isFall = false) {
    let p = (typeof arg1 === 'object' && arg1 !== null) ? arg1 : arg2;
    let amt = (typeof arg1 === 'number') ? arg1 : ((typeof arg2 === 'number') ? arg2 : 1);
    if (!p) return;
    takeDamage(p, amt, isBleed, false, isFall, false, false, isFall);
}
window.damagePlayer = damagePlayer;

// --- SILKSONG-GRADE POGO BOUNCE (Мощный отскок с обновлением рывков и прыжков) ---
function triggerPlayerPogoBounce(pl, targetY, isSpike = false) {
    if (!pl) return;
    let kJump = (pl.keys && (checkKeyInput(pl.keys, 'jump') || pl.keys.jump || isKeyPressed(pl.keys.jump))) ||
                keys['ArrowUp'] || keys['KeyW'] || keys['Space'] ||
                (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.jump);
    // Мощный взлёт: в сюжетном режиме высокий Silksong-отскок для паркура (-20.5/-18.0), а на боевой арене с низким потолком комфортный сбалансированный (-13.2/-11.2)
    let force = (!window.isStoryMode)
        ? (kJump ? -13.2 : -11.2)
        : (kJump ? -20.5 : -18.0);

    // Дополнительная защита: на боевых аренах ограничиваем силу, чтобы персонаж гарантированно оставался в кадре
    if (!window.isStoryMode) {
        let safeMinY = (typeof camY !== 'undefined' ? camY : 0) + 38;
        if (pl.y < safeMinY) pl.y = safeMinY;
        if (pl.y + force < safeMinY) {
            let availRise = Math.max(0, pl.y - safeMinY);
            let safeForce = -Math.min(Math.abs(force), Math.sqrt(2 * 0.48 * availRise));
            force = Math.min(-2, safeForce);
        }
    }

    pl.vy = force;
    pl.jumps = 1;              // Восстанавливает двойной прыжок в воздухе!
    pl.airDashed = false;       // Восстанавливает воздушный рывок!
    pl.dashBurstTimer = 0;
    pl.jumpHoldTimer = 0;
    pl.squashX = 0.62;
    pl.squashY = 1.48;

    // В духе Silksong: даём игроку кадры неуязвимости (i-frames) при любом успешном пого, чтобы не получать мгновенный контактный урон от хитбокса босса/шипов!
    pl.invuln = Math.max(pl.invuln || 0, isSpike ? 24 : 18);
    if (isSpike) {
        pl.lastSpikePogoTimer = 26;
    }

    freezeFrames = Math.max(freezeFrames || 0, 5); // Сочный hitstop на 5 кадров!

    if (typeof playSound === 'function') {
        playSound('clash');
        playSound('bladeSpin');
    }
    if (typeof triggerVibration === 'function') triggerVibration('clash');
    if (typeof triggerShake === 'function') triggerShake(4, 7, 0, 1);

    let hitY = (targetY !== undefined && targetY > -200) ? targetY : (pl.y + pl.height);
    if (typeof clashFlash !== 'undefined') {
        clashFlash = { x: pl.x + pl.width / 2, y: hitY, timer: 14 };
    }
    if (typeof voidExplosions !== 'undefined') {
        voidExplosions.push({ x: pl.x + pl.width / 2, y: hitY, timer: 14, isWhite: true, isOrange: false, r: 32 });
    }
    if (typeof stepPuffs !== 'undefined') {
        for (let k = 0; k < 8; k++) {
            let angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
            let spd = 3.5 + Math.random() * 5.5;
            stepPuffs.push({
                x: pl.x + pl.width / 2,
                y: hitY,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                r: 5.5,
                alpha: 0.85
            });
        }
    }
}
window.triggerPlayerPogoBounce = triggerPlayerPogoBounce;

function recordHit(p) { 
    if (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal) {
        let hitsPerCharge = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
        sharedHealPoints = Math.min(MAX_HEAL_POINTS, sharedHealPoints + 1);
        sharedHitCount = sharedHealPoints % hitsPerCharge;
        sharedHeals = Math.floor(sharedHealPoints / hitsPerCharge);
        if (sharedHealPoints % hitsPerCharge === 0) {
            for (let pl of players) { 
                if (pl.type === 'STAMINA' && !pl.isDowned) pl.stamina = Math.min(pl.maxStamina, pl.stamina + 1); 
            }
            playSound('leaf');
        }
    } else {
        let reqHits = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
        sharedHitCount++; 
        if (sharedHitCount >= reqHits) { 
            sharedHitCount = 0; 
            sharedHeals = Math.min(maxSharedHeals, sharedHeals + 1); 
            for (let pl of players) { 
                if (pl.type === 'STAMINA' && !pl.isDowned) pl.stamina = Math.min(pl.maxStamina, pl.stamina + 1); 
            }
            playSound('leaf'); 
        }
    }
    let sharpChance = (p && p.hasLuckyCharm) ? 0.10 : 0.08;
    if (p && p.hasSharpening && Math.random() < sharpChance && boss.heroBleedTimer <= 0) { 
        boss.heroBleedTimer = 60; 
        boss.heroBleedTicks = 2; 
    }
    if (p && p.badges && p.badges.includes('vampire')) {
        p.vampireHits = (p.vampireHits || 0) + 1;
        if (p.vampireHits >= 6) {
            p.vampireHits = 0;
            if (p.hp < p.maxHp) {
                p.hp = Math.min(p.maxHp, p.hp + 1);
                playSound('heal');
                voidExplosions.push({ x: p.x + 15, y: p.y + 25, timer: 15, isWhite: true, isOrange: false, r: 35 });
            }
        }
    }
}

function applyBleed(p) { 
    if (boss.phase >= 2 && p.bleedTimer <= 0 && !p.isHealing && !p.tied && !p.isDowned) { 
        p.bleedTimer = 120; 
    } 
}

function getNearestPlayer(srcX) { 
    let activePlayers = players.filter(p => !p.isDowned && p.hp > 0);
    if (activePlayers.length === 0) return players[0] || { x: ARENA_W/2, y: FLOOR-50, width: 30, height: 50 };
    if (activePlayers.length === 1) return activePlayers[0];
    let d1 = Math.abs(srcX - (activePlayers[0].x + activePlayers[0].width/2)); 
    let d2 = Math.abs(srcX - (activePlayers[1].x + activePlayers[1].width/2)); 
    return d1 < d2 ? activePlayers[0] : activePlayers[1]; 
}

function fireCharge(p) { 
    let ticks = Math.floor(p.chargeTimer / 30); 
    let damage = 0.5 + ticks * 1.0; 
    p.chargeProjectiles.push({ x: p.x + p.width/2, y: p.y + p.height/2, vx: (p.facingRight ? 1 : -1) * 12, dmg: damage, pId: p.id }); 
    p.isCharging = false; 
    playSound('wind'); 
    p.attackCooldown = 15; 
    p.chargeTimer = 0; 
}

function executeAbility(p, ab) {
    let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
    let canAfford = (halfCost) => {
        let pts = halfCost ? 4 : 8;
        return isLimited ? (sharedHealPoints >= pts) : (sharedHeals >= (halfCost ? 0.5 : 1));
    };
    let spendCost = (halfCost) => {
        if (isLimited) {
            let pts = halfCost ? 4 : 8;
            sharedHealPoints -= pts;
            sharedHitCount = sharedHealPoints % 8;
            sharedHeals = Math.floor(sharedHealPoints / 8);
        } else {
            sharedHeals -= (halfCost ? 0.5 : 1);
        }
    };

    if (ab === 'banana_snack') {
        if (p.bananaSnackUses === undefined) p.bananaSnackUses = 3;
        if (p.bananaSnackUses > 0 && p.hp < p.maxHp) {
            p.bananaSnackUses--;
            p.hp = Math.min(p.maxHp, p.hp + 1);
            p.attackCooldown = 15;
            playSound('tasty_banana');
            if (typeof triggerVibration === 'function') triggerVibration('heal');
            if (typeof spawnFallingBananaPeel === 'function') {
                spawnFallingBananaPeel(p.x + p.width / 2, p.y + 12, p.facingRight);
            }
            for (let i = 0; i < 8; i++) {
                voidExplosions.push({
                    x: p.x + 15 + (Math.random() - 0.5) * 35,
                    y: p.y + 15 + (Math.random() - 0.5) * 35,
                    timer: 20,
                    isWhite: Math.random() > 0.4,
                    isOrange: true,
                    r: 25
                });
            }
        } else if (p.bananaSnackUses > 0 && p.hp >= p.maxHp) {
            playSound('leaf');
        } else {
            playSound('throw');
        }
    }
    else if (ab === 'shuriken') {
        if (canAfford(true)) {
            spendCost(true); p.attackCooldown = 15; playSound('throw');
            let targetX = boss.x + boss.width/2;
            let targetY = boss.y + boss.height/2;

            if (typeof isTutorial !== 'undefined' && isTutorial && typeof tutorialTargets !== 'undefined' && tutorialTargets.length > 0) {
                let minD = Infinity;
                let closest = null;
                for (let trg of tutorialTargets) {
                    let d = Math.hypot(trg.x - (p.x + p.width/2), trg.y - (p.y + p.height/2));
                    if (d < minD) { minD = d; closest = trg; }
                }
                if (closest) {
                    targetX = closest.x;
                    targetY = closest.y;
                }
            } else if (boss.x < -500 || boss.y < -500 || boss.state === "INACTIVE" || boss.state === "DEFEATED") {
                targetX = (p.x + p.width/2) + (p.facingRight ? 300 : -300);
                targetY = p.y + p.height/2;
            }

            let dx = targetX - (p.x + p.width/2); 
            let dy = targetY - (p.y + p.height/2); 
            let dist = Math.hypot(dx, dy) || 1; 
            let isFireDagger = (p.type === 'FIRE' || p.type === 'FIRE_HALBERD');
            playerDaggers.push({ x: p.x + p.width/2, y: p.y + p.height/2, vx: (dx/dist) * 14, vy: (dy/dist) * 14, active: true, pId: p.id, isFire: isFireDagger, dmg: isFireDagger ? 1.25 : 1 });
        }
    }
    else if (ab === 'chill') {
        if (p.chillBrews > 0) {
            p.chillBrews--; p.chillTimer = 540; playSound('heal');
        }
    }
    else if (ab === 'invig') {
        if (p.invigBrews > 0) {
            p.invigBrews--; p.invigTimer = 300; playSound('heal');
        }
    }
    else if (ab === 'wind') {
        if (canAfford(true)) {
            spendCost(true); p.attackCooldown = 30; playSound('wind'); applyPhysicsPushToLeaves(p.x, p.y, 15); boss.voidWindDisabled = 1200;
            let windBox = {x: p.facingRight ? p.x+p.width : p.x - 150, y: p.y - 20, width: 150, height: 100};
            if (rectIntersect(windBox, boss)) { 
                if (tryDamageBoss(1, p)) { 
                    boss.vx = p.facingRight ? 15 : -15; 
                    if (["CAST_WIND", "WIND_FLY", "CAST_VERTICAL_WIND", "CAST_ANGLED_WIND"].includes(boss.state)) { 
                        boss.state = "IDLE"; boss.color = "#e6c800"; boss.stateTimer = 30; 
                    } 
                }
            }
        }
    }
    else if (ab === 'supertrap') {
        if (canAfford(false)) {
            spendCost(false); p.attackCooldown = 45; playSound('throw');
            let dx = (boss.x + boss.width/2) - (p.x + p.width/2); 
            let dy = (boss.y + boss.height/2) - (p.y + p.height/2); 
            let dist = Math.hypot(dx, dy);
            airComboTraps.push({ x: p.x + p.width/2, y: p.y + p.height/2, vx: (dx/dist)*16, vy: (dy/dist)*16, pId: p.id });
        }
    }
    else if (ab === 'trap') {
        if (canAfford(true)) {
            spendCost(true); p.attackCooldown = 15; playSound('trap'); 
            p2Traps.push({ x: p.x, y: FLOOR - 5, width: 35, height: 10, timer: 300, hits: 2, cd: 0, pId: p.id });
        }
    }
    else if (ab === 'charge') {
        if (canAfford(true)) { p.isCharging = true; p.chargeTimer = 0; }
    }
    else if (ab === 'loom_thread') {
        if (!secretMode) return;
        if (canAfford(true)) {
            spendCost(true); p.attackCooldown = 30; playSound('throw');
            let spawnX = ARENA_W / 2;
            let spawnY = FLOOR - 20;
            let trgX = boss.x + boss.width / 2;
            let trgY = boss.y + boss.height / 2;
            let dx = trgX - spawnX;
            let dy = trgY - spawnY;
            let dist = Math.hypot(dx, dy) || 1;
            loomThreads.push({
                x: spawnX,
                y: spawnY,
                vx: (dx / dist) * 20,
                vy: (dy / dist) * 20,
                active: true,
                pId: p.id,
                trail: []
            });
        }
    }
    else if (ab === 'parry') {
        if (canAfford(true)) {
            spendCost(true);
            p.isParrying = true;
            p.parryTimer = 40;
            p.attackCooldown = 40;
            playSound('parry');
            triggerVibration('attack');
        }
    }
    else if (ab === 'ignite') {
        if (canAfford(true)) {
            spendCost(true);
            p.heatBladeTimer = 600; // 10 seconds flaming blade buff
            p.attackCooldown = 20;
            playSound('heatIgnite');
            triggerVibration('attack');
            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 20, isWhite: false, isOrange: true, r: 50 });
        }
    }
    else if (ab === 'whirlwind') {
        if (canAfford(true)) {
            spendCost(true);
            p.whirlwindTimer = 16;
            p.attackCooldown = 28;
            playSound('slash');
            playSound('heatIgnite');
            triggerShake(6, 12);
            let whirlBox = { x: p.x + p.width/2 - 130, y: p.y + p.height/2 - 130, width: 260, height: 260 };
            if (rectIntersect(whirlBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                tryDamageBoss(2.0, p);
            }
            for (let i = airBlades.length - 1; i >= 0; i--) {
                if (rectIntersect(whirlBox, { x: airBlades[i].x - 10, y: airBlades[i].y - 10, width: 20, height: 20 })) airBlades.splice(i, 1);
            }
            for (let i = blackDaggers.length - 1; i >= 0; i--) {
                if (rectIntersect(whirlBox, { x: blackDaggers[i].x - 10, y: blackDaggers[i].y - 10, width: 20, height: 20 })) blackDaggers.splice(i, 1);
            }
            for (let i = chaosBalls.length - 1; i >= 0; i--) {
                if (rectIntersect(whirlBox, { x: chaosBalls[i].x - 12, y: chaosBalls[i].y - 12, width: 24, height: 24 })) chaosBalls.splice(i, 1);
            }
            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 20, isWhite: false, isOrange: true, r: 130 });
        }
    }
}

function updatePlayers() {
    for (let p of players) {
        // Online Guest Mode: P1 (Host) is smoothly interpolated from Host's 60 FPS packets!
        if (window.isOnlineMatch && window.onlineNet && window.onlineNet.isActive && !window.onlineNet.isHost && p.id === 1) {
            if (window.onlineNet.targetP1) {
                let tp = window.onlineNet.targetP1;
                p.x += (tp.x - p.x) * 0.45;
                p.y += (tp.y - p.y) * 0.45;
                p.vx = tp.vx || 0;
                p.vy = tp.vy || 0;
                p.facingRight = tp.facingRight;
                p.attackType = tp.attackType;
                p.attackTimer = tp.attackTimer;
                p.isDashing = tp.isDashing;
                p.isDowned = tp.isDowned;
                p.isHealing = tp.isHealing;
                p.hp = tp.hp;
                p.onGround = (p.y + p.height >= FLOOR - 3);
                if (p.onGround && Math.abs(p.vx) > 0.3) {
                    p.walkDist = (p.walkDist || 0) + Math.abs(p.vx);
                }
            }
            continue;
        }

        if (p.voidDamageTimer > 0) p.voidDamageTimer--;
        if (p.crackedImmuneTimer > 0) p.crackedImmuneTimer--;
        if (p.fireLungeTimer > 0) p.fireLungeTimer--;

        // Fire Boss Duel: Burn Gauge timer and burning effect
        if (p.burnTimer > 0) {
            p.burnTimer--;
            if (Math.random() < 0.45 && typeof voidExplosions !== 'undefined') {
                voidExplosions.push({
                    x: p.x + Math.random() * p.width,
                    y: p.y + Math.random() * p.height,
                    timer: 12,
                    isWhite: false,
                    isOrange: true,
                    r: 10 + Math.random() * 8
                });
            }
            if (p.burnTimer === 1) {
                p.hp = Math.max(0, Math.round((p.hp - 0.5) * 4) / 4);
                if (typeof triggerShake === 'function') triggerShake(6, 10);
                if (typeof playSound === 'function') {
                    playSound('hitBoss');
                    playSound('heatIgnite');
                }
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({
                        x: p.x + p.width / 2,
                        y: p.y + p.height / 2,
                        timer: 20,
                        isWhite: false,
                        isOrange: true,
                        r: 45
                    });
                }
            }
        }
        
        let onPlatform = false;
        if (p.vy >= 0) {
            for (let plat of platforms) {
                let isJumpThrough = plat.canJumpThrough || (!plat.solid && !plat.isWall && !plat.isCeiling);
                if (isJumpThrough) {
                    if (p.y + p.height <= plat.y + Math.max(16, p.vy + 4) && p.y + p.height + p.vy >= plat.y && p.x + p.width > plat.x && p.x < plat.x + plat.w) {
                        p.y = plat.y - p.height; p.vy = 0; onPlatform = true; 
                        if (typeof isPositionNearSpikes !== 'function' || !isPositionNearSpikes(plat.x + plat.w / 2 - p.width / 2, plat.y - p.height, p.width, p.height)) {
                            p.lastSafeX = plat.x + plat.w / 2 - p.width / 2; 
                            p.lastSafeY = plat.y - p.height;
                        }
                        if (plat.num) p.highestPlatReached = Math.max(p.highestPlatReached || 1, plat.num);
                        break;
                    }
                } else if (plat.solid) {
                    // Твёрдая платформа или верх стены: посадка сверху (исключаем зацеп сбоку, если игрок уже ниже верха)
                    let landingTol = Math.max(12, p.vy + 4);
                    if (p.y + p.height <= plat.y + landingTol && p.y + p.height + p.vy >= plat.y && p.x + p.width > plat.x + 2 && p.x < plat.x + plat.w - 2) {
                        p.y = plat.y - p.height; p.vy = 0; onPlatform = true; 
                        if (typeof isPositionNearSpikes !== 'function' || !isPositionNearSpikes(plat.x + plat.w / 2 - p.width / 2, plat.y - p.height, p.width, p.height)) {
                            p.lastSafeX = plat.x + plat.w / 2 - p.width / 2; 
                            p.lastSafeY = plat.y - p.height;
                        }
                        if (plat.num) p.highestPlatReached = Math.max(p.highestPlatReached || 1, plat.num);
                        break;
                    }
                }
            }
        } else if (p.vy < 0) {
            // Твёрдые платформы и потолки: удар головой снизу
            for (let plat of platforms) {
                if (plat.canJumpThrough || !plat.solid) continue;
                let platH = plat.h || 20;
                if (p.y >= plat.y + platH - 14 && p.y + p.vy <= plat.y + platH && p.x + p.width > plat.x + 2 && p.x < plat.x + plat.w - 2) {
                    p.y = plat.y + platH;
                    p.vy = 2.0;
                    p.jumpHoldTimer = 99;
                    if (typeof playSound === 'function') playSound('step');
                    break;
                }
            }
        }
        if (!onPlatform && typeof arenaBarricadeBoulders !== 'undefined' && arenaBarricadeBoulders.length > 0 && p.vy >= 0) {
            for (let b of arenaBarricadeBoulders) {
                if (p.y + p.height <= b.y + 15 && p.y + p.height + p.vy >= b.y && p.x + p.width > b.x && p.x < b.x + b.w) {
                    p.y = b.y - p.height; p.vy = 0; onPlatform = true;
                    p.lastSafeX = b.x + b.w / 2 - p.width / 2;
                    p.lastSafeY = b.y - p.height;
                    break;
                }
            }
        }
        // Story Mode Water Pond check (X: 3820..4500, Y: 350..445)
        p.inStoryWater = false;
        if (typeof window !== 'undefined' && window.isStoryMode) {
            if (p.x + p.width > 3816 && p.x < 4500 && p.y + p.height > 354 && p.y < 455) {
                if (!p.wasInStoryWater && p.vy > 1.2) {
                    if (typeof playSound === 'function') playSound('waterSplash');
                    if (typeof createWaterSplash === 'function') {
                        createWaterSplash(p.x + p.width / 2, 356, p.vy);
                    }
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: p.x + p.width / 2, y: 358, timer: 16, isWhite: true, isOrange: false, r: 28 });
                    }
                }
                p.inStoryWater = true;
                // Водные круги и пена при плавании
                if (Math.abs(p.vx) > 0.4 && (!p.waterRippleTimer || p.waterRippleTimer <= 0)) {
                    p.waterRippleTimer = 7;
                    if (typeof addWaterSwimmingRipple === 'function') {
                        addWaterSwimmingRipple(p.x + p.width / 2, 356, p.vx);
                    }
                }
                if (p.waterRippleTimer > 0) p.waterRippleTimer--;

                // Плавучесть в воде: мягкое покачивание у поверхности, возможность плыть и выпрыгивать
                if (p.y + p.height > 386) {
                    p.vy -= 0.75;
                    if (p.vy > 2.0) p.vy = 2.0;
                } else {
                    if (p.vy > 1.6) p.vy *= 0.8;
                }
                // Защита дна пруда (Y = 445) и левого берега (X = 3820):
                if (p.y + p.height > 442) {
                    p.y = 442 - p.height;
                    if (p.vy > 0) p.vy = 0;
                }
                if (p.x < 3822 && p.vx <= 0) {
                    // Если плывём влево к берегу у поверхности — плавно выходим на берег (Y = 350)!
                    if (p.y + p.height <= 402) {
                        p.y = FLOOR - p.height;
                        p.vy = 0;
                        p.inStoryWater = false;
                    } else {
                        // Если глубоко под водой — упираемся в каменный берег пруда
                        p.x = 3822;
                        p.vx = 0;
                    }
                }
                onPlatform = true;
                p.jumps = 0;
            } else if (p.wasInStoryWater && p.vy < -1.8) {
                // Выпрыгивание из воды наружу с фонтанчиком брызг!
                if (typeof createWaterExitSplash === 'function') {
                    createWaterExitSplash(p.x + p.width / 2, 356, p.vy);
                }
            }
            p.wasInStoryWater = p.inStoryWater;
        }
        let onFloor = false;
        // На среднем ярусе (X: 0..3820) земля сплошная (провалиться сквозь неё у берега пруда нельзя; обрыв вниз находится только слева при X < 0!)
        let canHitMainFloor = !(typeof window !== 'undefined' && window.isStoryMode) || (p.x + p.width > 4 && p.x < 3824 && p.y + p.height <= FLOOR + 125 && p.vy >= -2);
        if (!onPlatform && canHitMainFloor && p.y + p.height >= FLOOR && !p.isUnderFloor) {
            if (abyssGooFloorActive && !abyssGooSolidified) {
                // Пол залит черной густой жижей Бездны!
                let hitsPerCharge = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;

                let triggerFallGoo = (targetP) => {
                    targetP.invuln = 0; // Защита от урона не спасает от падения
                    targetP.gooLightAmuletTimer = 0;
                    takeDamage(targetP, 2, false, false, true, true, false, true); // 2 урона падения (bypassInvuln=true)
                    let respawnX = targetP.lastSafeX;
                    let respawnY = targetP.lastSafeY;
                    if (abyssGooFloorActive && !abyssGooSolidified && (respawnY >= FLOOR - 40 || !respawnY)) {
                        if (typeof platforms !== 'undefined' && platforms.length > 0) {
                            let bestPlat = platforms.reduce((closest, pl) => {
                                return Math.abs((pl.x + pl.w / 2) - targetP.x) < Math.abs((closest.x + closest.w / 2) - targetP.x) ? pl : closest;
                            }, platforms[0]);
                            if (bestPlat) {
                                respawnX = bestPlat.x + bestPlat.w / 2 - targetP.width / 2;
                                respawnY = bestPlat.y - targetP.height;
                            }
                        }
                    }
                    targetP.x = respawnX || 380;
                    targetP.y = respawnY || (FLOOR - 120);
                    targetP.lastSafeX = targetP.x;
                    targetP.lastSafeY = targetP.y;
                    targetP.vx = 0;
                    targetP.vy = 0;
                    targetP.invuln = 70; // После падения дается время неуязвимости
                    playSound('fall');
                    triggerShake(12, 16);
                    voidExplosions.push({ x: targetP.x + targetP.width/2, y: targetP.y + targetP.height/2, timer: 20, isWhite: true, r: 40 });
                };

                if (p.type === 'WATER' && p.stance === 'DEMON') {
                    // Вода в демоническом режиме плавает в жиже: тратит 1 очко из 8 каждые 0.4 сек (24 кадра)
                    p.y = FLOOR - p.height + 6;
                    p.vy = Math.min(1.5, p.vy * 0.75);
                    p.gooSwimTimer = (p.gooSwimTimer || 0) + 1;
                    if (p.gooSwimTimer >= 24) { // 0.4 сек
                        p.gooSwimTimer = 0;
                        let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
                        if (isLimited) {
                            if (sharedHealPoints > 0) {
                                sharedHealPoints = Math.max(0, sharedHealPoints - 1);
                                sharedHeals = Math.floor(sharedHealPoints / hitsPerCharge);
                                sharedHitCount = sharedHealPoints % hitsPerCharge;
                                playSound('waterDrop');
                                voidExplosions.push({ x: p.x + p.width/2, y: FLOOR - 6, timer: 15, isWhite: false, r: 18 });
                            } else {
                                takeDamage(p, 0.5, false, false, false, true);
                            }
                        } else {
                            let totalHits = Math.floor(sharedHeals * hitsPerCharge + sharedHitCount);
                            if (totalHits > 0) {
                                totalHits--;
                                sharedHeals = Math.floor(totalHits / hitsPerCharge);
                                sharedHitCount = totalHits % hitsPerCharge;
                                playSound('waterDrop');
                                voidExplosions.push({ x: p.x + p.width/2, y: FLOOR - 6, timer: 15, isWhite: false, r: 18 });
                            } else {
                                // Хилы закончились: получает урон в жиже!
                                takeDamage(p, 0.5, false, false, false, true);
                            }
                        }
                    }
                    onFloor = true;
                } else if (p.badges && p.badges.includes('light_amulet')) {
                    // Амулет света: позволяет плавать в жиже 1.5 сек (90 кадров) без урона!
                    p.y = FLOOR - p.height + 6;
                    p.vy = Math.min(1.5, p.vy * 0.75);
                    p.gooLightAmuletTimer = (p.gooLightAmuletTimer || 0) + 1;

                    // Светящиеся искры света вокруг героя
                    if (p.gooLightAmuletTimer % 5 === 0) {
                        voidExplosions.push({
                            x: p.x + p.width/2 + (Math.random() - 0.5) * 20,
                            y: FLOOR - 4,
                            timer: 14,
                            isWhite: true,
                            r: 10
                        });
                    }

                    if (p.gooLightAmuletTimer >= 90) { // 1.5 секунды истекли: происходит падение!
                        triggerFallGoo(p);
                    } else {
                        onFloor = true;
                    }
                } else {
                    // Обычный герой падает в жижу: 2 урона падения и респавн на безопасной платформе!
                    triggerFallGoo(p);
                }
            } else {
                p.gooLightAmuletTimer = 0;
                p.y = FLOOR - p.height; p.vy = 0; onFloor = true;
                if (!abyssGooFloorActive || abyssGooSolidified) {
                    p.lastSafeX = p.x; p.lastSafeY = p.y;
                }
            }
        } else {
            p.gooLightAmuletTimer = 0;
        }
        p.onGround = (onFloor || onPlatform);

        // Silksong Juice: Coyote Time & Hard Landing Squash / Dust & Wet Floor Splashes
        if (onFloor || onPlatform) {
            p.coyoteTimer = 6;
            if (p.prevLandingVy > 7) {
                p.squashX = 1.25;
                p.squashY = 0.75;
                if (typeof stepPuffs !== 'undefined') {
                    stepPuffs.push({ x: p.x + p.width / 2 - 8, y: p.y + p.height, vx: -2.2, vy: -0.5, r: 6, alpha: 0.65 });
                    stepPuffs.push({ x: p.x + p.width / 2 + 8, y: p.y + p.height, vx: 2.2, vy: -0.5, r: 6, alpha: 0.65 });
                }
                // Silksong Damp Floor Landing Water Micro-Splashes
                if (typeof storyState !== 'undefined' && storyState && storyState.waterDrops) {
                    let landX = p.x + p.width / 2;
                    let landY = p.y + p.height;
                    for (let s = 0; s < 4; s++) {
                        let lDir = (s % 2 === 0 ? -1 : 1);
                        storyState.waterDrops.push({
                            x: landX + lDir * (3 + Math.random() * 5),
                            y: landY - 1,
                            vx: lDir * (1.6 + Math.random() * 2.2),
                            vy: -1.2 - Math.random() * 1.8,
                            r: 1.3 + Math.random() * 1.0,
                            alpha: 0.85,
                            life: 16 + Math.random() * 8
                        });
                    }
                    if (storyState.waterRipples) {
                        storyState.waterRipples.push({
                            x: landX,
                            y: landY,
                            rx: 3.5,
                            ry: 1.1,
                            maxRx: 16,
                            alpha: 0.7,
                            timer: 16
                        });
                    }
                }
                if (typeof playSound === 'function') playSound('step');
            }
        } else {
            if (p.coyoteTimer > 0) p.coyoteTimer--;
        }
        p.prevLandingVy = p.vy;

        // Running dust puffs & wet floor water micro-splashes (Silksong atmospheric feel)
        if ((onFloor || onPlatform) && Math.abs(p.vx) > 2) {
            p.runDustTimer = (p.runDustTimer || 0) + 1;
            if (p.runDustTimer % 10 === 0 && typeof stepPuffs !== 'undefined') {
                stepPuffs.push({
                    x: p.x + (p.vx > 0 ? 2 : p.width - 2),
                    y: p.y + p.height,
                    vx: -Math.sign(p.vx) * 1.0,
                    vy: -0.3,
                    r: 4.5,
                    alpha: 0.45
                });
            }
            // Continuous subtle water flick from wet soles
            if (p.runDustTimer % 8 === 0 && typeof storyState !== 'undefined' && storyState && storyState.waterDrops) {
                let splashX = p.x + (p.vx > 0 ? 3 : p.width - 3);
                let splashY = p.y + p.height;
                let kickDir = -Math.sign(p.vx);
                storyState.waterDrops.push({
                    x: splashX + (Math.random() - 0.5) * 4,
                    y: splashY - 1,
                    vx: kickDir * (1.1 + Math.random() * 1.6),
                    vy: -0.8 - Math.random() * 1.2,
                    r: 1.2 + Math.random() * 0.8,
                    alpha: 0.8,
                    life: 14 + Math.random() * 6
                });
            }
        } else {
            p.runDustTimer = 0;
        }

        // Squash & stretch elastic decay
        if (p.squashX) p.squashX += (1 - p.squashX) * 0.2;
        if (p.squashY) p.squashY += (1 - p.squashY) * 0.2;
        if (p.lastSpikePogoTimer > 0) p.lastSpikePogoTimer--;
        if (p.hazardCooldown > 0) p.hazardCooldown--;

        if (p.hasSneakers && Math.abs(p.vx) > 0 && (onFloor || onPlatform) && !p.isDashing && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
            p.runTimer++;
            if (p.runTimer >= 180) {
                p.runTimer = 0;
                sharedHitCount = Math.max(0, sharedHitCount - 1);
            }
        } else {
            p.runTimer = 0;
        }

        if (p.chillTimer > 0) p.chillTimer--;
        if (p.invigTimer > 0) p.invigTimer--;

        if (p.pendingDmgTimer > 0) { 
            p.pendingDmgTimer--; 
            if (p.pendingDmgTimer <= 0) { 
                takeDamage(p, p.pendingDmg, false, false, true); 
                triggerVibration('damage'); 
                freezeFrames = 2; 
            } 
        }

        if (p.badges.includes('generator') && !p.isDowned && p.hp > 0 && !boss.state.startsWith("CINEMATIC") && boss.state !== "FREE_ROAM") { 
            p.genTimer++; 
            if (p.genTimer >= 120) { p.genTimer = 0; recordHit(p); } 
        }
        
        if (p.isDowned) { 
            p.vx = 0; p.vy = 0; p.isHealing = false; p.isAoEHealing = false; 
            p.downedTimer--; 
            if (p.downedTimer <= 0) p.hp = 0; 
            continue; 
        }
        if (p.hp <= 0) continue; 

        // Fire Boss interactive cinematic finale: lock Water in cinematic state
        if (window.isFireBossMode && typeof boss !== 'undefined' && boss && boss.state === "FIRE_FINALE") {
            continue;
        }

        // Heal Scroll interactive ritual: stabbing hero holds weapon embedded in the scroll and cannot move
        if (window.isStoryMode && typeof storyState !== 'undefined' && storyState &&
            storyState.currentRoom === 5 && storyState.healRitualStage === 'PROMPT_HEAL' &&
            storyState.healRitualHeroId === p.id) {
            p.holdingScrollWeapon = true;
            p.vx = 0;
            p.vy = 0;
            p.attackTimer = 0;
            p.isDashing = false;
            p.dashTimer = 0;
            p.waterDropActive = false;
            p.waterDrop = null;
            continue;
        } else {
            p.holdingScrollWeapon = false;
        }

        let kLeft=false, kRight=false, kDown=false, kUp=false, kJump=false, kAttack=false, kHeal=false, kSpec=false, kDash=false, kLight=false, kStance=false, kUlt=false, kWaterDrop=false;

        let isDuoKeyboard = (typeof p1InputType !== 'undefined' && typeof p2InputType !== 'undefined' && (p1InputType === 'DUO_KEYBOARD_P1' || p2InputType === 'DUO_KEYBOARD_P2')) || (p.inputType === 'DUO_KEYBOARD_P1' || p.inputType === 'DUO_KEYBOARD_P2');

        if (p.inputType === 'AI' || p.isAi) {
            let aiIn = ((typeof runAiCompanion === 'function') ? runAiCompanion(p) : null) || {};
            kLeft = !!aiIn.left; kRight = !!aiIn.right; kUp = !!aiIn.up; kDown = !!aiIn.down;
            kJump = !!aiIn.jump; kAttack = !!aiIn.attack; kHeal = !!aiIn.heal; kDash = !!aiIn.dash;
            kSpec = !!aiIn.special; kStance = !!aiIn.stance; kLight = !!aiIn.light;
            kUlt = !!aiIn.ult; kWaterDrop = !!aiIn.waterDrop;
        } else if (p.inputType === 'ONLINE_REMOTE' && window.onlineNet && window.onlineNet.remoteInputs) {
            let ri = window.onlineNet.remoteInputs;
            kLeft = !!ri.left; kRight = !!ri.right; kUp = !!ri.up; kDown = !!ri.down;
            kJump = !!ri.jump; kAttack = !!ri.attack; kHeal = !!ri.heal; kDash = !!ri.dash;
            kSpec = !!ri.special; kStance = !!ri.stance; kLight = !!ri.light;
            kUlt = !!ri.ult; kWaterDrop = !!ri.waterDrop;
        } else if (p.inputType === 'GAMEPAD') {
            let targetIndex = p.id === 1 ? 0 : 1;
            if (numPlayers === 2 && p1InputType.startsWith('KEYBOARD') && p.id === 2) targetIndex = 0;
            if (numPlayers === 2 && p2InputType.startsWith('KEYBOARD') && p.id === 1) targetIndex = 0;
            let gpIn = getGamepadInput(targetIndex);
            if (gpIn) { 
                kLeft=gpIn.left; kRight=gpIn.right; kUp=gpIn.up; kDown=gpIn.down; 
                kJump=gpIn.jump; kHeal=gpIn.heal; kDash=gpIn.dash; kSpec=gpIn.special; 
                kAttack=gpIn.attack; kLight=gpIn.light; kStance=gpIn.stance; 
            }
        } else if (p.inputType === 'TOUCH') {
            kLeft = touchInputs.left; kRight = touchInputs.right; kDown = touchInputs.down; kUp = touchInputs.up;
            kJump = touchInputs.jump; kAttack = touchInputs.atk; kDash = touchInputs.dash; kSpec = touchInputs.spec; 
            kHeal = touchInputs.heal; kLight = touchInputs.light; kStance = touchInputs.stance;
        } else if (p.inputType === 'PHONE_PAD' && window.phonePadInputs && window.phonePadInputs[p.id]) {
            const pp = window.phonePadInputs[p.id];
            kLeft = !!pp.left; kRight = !!pp.right; kDown = !!pp.down; kUp = !!pp.up;
            kJump = !!pp.jump; kAttack = !!pp.atk; kDash = !!pp.dash; kSpec = !!pp.spec;
            kHeal = !!pp.heal; kLight = !!pp.light; kStance = !!pp.stance;
        } else {
            const evalKb = (act) => (typeof isSchemeActionPressed === 'function' && p.keys)
                ? isSchemeActionPressed(p.keys, act)
                : isKeyPressed(p.keys && p.keys[act]);
            kLeft = evalKb('left'); kRight = evalKb('right'); kDown = evalKb('down'); kUp = evalKb('up');
            kJump = evalKb('jump'); kAttack = evalKb('attack'); kHeal = evalKb('heal'); kSpec = evalKb('special');

            let dashPressed = (p.keys && p.keys.dash) ? evalKb('dash') : false;
            if (!dashPressed && p.id === 1 && (!p.keys || p.keys.dash === 'KeyC' || p.keys.dash === 'KeyE')) {
                if (isKeyPressed(['KeyC', 'KeyE', 'KeyС', 'KeyУ', 'с', 'С', 'у', 'У'])) {
                    dashPressed = true;
                }
            } else if (!dashPressed && p.id === 2 && isDuoKeyboard && (!p.keys || p.keys.dash === 'Slash')) {
                if (isKeyPressed(['Slash', 'Backslash'])) {
                    dashPressed = true;
                }
            }
            kDash = dashPressed;
            kLight = (p.keys && p.keys.light && evalKb('light')) || (!isDuoKeyboard && (!p.keys || p.keys.light === 'ShiftLeft') && isKeyPressed(['ShiftLeft', 'ShiftRight', 'KeyL'])) || ((p.inputType === 'KEYBOARD_SHOOTER' || p.inputType === 'KEYBOARD_2') ? (isKeyPressed(['MouseLeft']) && isKeyPressed(['MouseRight'])) : false);
            kStance = (p.keys && p.keys.stance) ? evalKb('stance') : isKeyPressed((p.inputType === 'KEYBOARD_SHOOTER' || p.inputType === 'KEYBOARD_2') ? 'KeyR' : 'KeyS');
        }

        let rawHealKey = kHeal;
        if (typeof window !== 'undefined' && window.isStoryMode) {
            kHeal = (typeof storyState !== 'undefined' && !!storyState.healUnlocked) && rawHealKey;

            // Determine if THIS SPECIFIC PLAYER pressed their own dash input:
            let rawDashKey = kDash;
            if (p.isAi || p.inputType === 'AI') {
                rawDashKey = kDash; // AI decides its own dash
            }

            if (typeof storyState === 'undefined' || !storyState.dashUnlocked) {
                kDash = false;
            } else {
                kDash = rawDashKey;
            }
            if (p.id === 1 && typeof storyState !== 'undefined') {
                if (!storyState.jumpUnlocked) kJump = false;
                if (!storyState.attackUnlocked) kAttack = false;
                if (!storyState.comboUnlocked) kSpec = false;
                if (!storyState.stanceUnlocked) kStance = false;
            }
            // Freeze all movement and actions during dialogue or ritual cutscenes
            if (typeof storyDialogue !== 'undefined' && storyDialogue.active) {
                kLeft = false; kRight = false; kUp = false; kDown = false;
                kJump = false; kAttack = false; kSpec = false; kStance = false;
            }
            if (typeof storyRitual !== 'undefined' && storyRitual.active && storyRitual.phase !== 'IDLE') {
                kLeft = false; kRight = false; kUp = false; kDown = false;
                kJump = false; kAttack = false; kSpec = false; kStance = false;
            }
        }

        let rawAttack = kAttack;
        let rawStance = kStance;
        let rawSpec = kSpec;

        // 1. Проверка одновременного нажатия C и F:
        // Если игрок нажал одновременно C и F, спец-способность слота F (сюрикен / парирование) блокируется!
        if (p.inputType !== 'AI' && !p.isAi && p.inputType !== 'ONLINE_REMOTE') {
            let isKeyCPressed = !isDuoKeyboard && isKeyPressed(['KeyC', 'KeyС']);
            let isKeyFPressed = !isDuoKeyboard && isKeyPressed(['KeyF', 'KeyА']);
            let isCFSimultaneous = !isDuoKeyboard && ((isKeyCPressed && isKeyFPressed) || (kDash && isKeyFPressed) || (kDash && kSpec));
            if (isCFSimultaneous) {
                p.prevDaggerKey = true; // предотвращает срабатывание способности (сюрикен, парирование)
            }

            // 2. Комбинации:
            // Действие Q = Атака + Смена стойки (X + S) -> Ультимейт (Вода с тросом / Выносливость в розовом режиме)
            // Действие W = Атака + Способность (X + F) -> Капелька воды (Вода в светлом режиме)
            let inTutorial = (typeof isTutorial !== 'undefined' && isTutorial);
            if (!inTutorial) {
                if (p.comboBufferAtkTimer === undefined) p.comboBufferAtkTimer = 0;
                if (p.comboBufferStanceTimer === undefined) p.comboBufferStanceTimer = 0;
                if (p.comboBufferSpecTimer === undefined) p.comboBufferSpecTimer = 0;

                if (rawAttack && !p.prevAttackKey) p.comboBufferAtkTimer = 5;
                else if (p.comboBufferAtkTimer > 0) p.comboBufferAtkTimer--;

                if (rawStance && !p.prevStanceKey) p.comboBufferStanceTimer = 5;
                else if (p.comboBufferStanceTimer > 0) p.comboBufferStanceTimer--;

                if (rawSpec && !p.prevDaggerKey && !isCFSimultaneous) p.comboBufferSpecTimer = 5;
                else if (p.comboBufferSpecTimer > 0) p.comboBufferSpecTimer--;

                let canDoComboQ = (p.type === 'WATER_ROPE') || (p.type === 'STAMINA' && p.weaponMode === 'PINK');
                let isStoryDropletUnlocked = (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && (storyState.comboUnlocked || storyState.guardianDefeated || storyState.bluePowerUnlocked));
                let canDoWaterDrop = (p.type === 'WATER') && (p.stance === 'LIGHT' || isStoryDropletUnlocked);

                // Прямые одноклавишные шорткаты:
                // - В сюжетке: Капелька воды на одну кнопку F (kSpec / KeyF)
                // - В обычной игре: Капелька воды на одну кнопку W (KeyW), без необходимости жать 2 кнопки!
                let directQ = !isDuoKeyboard && isKeyPressed(['KeyQ', 'KeyЙ']);
                let directW = !isDuoKeyboard && isKeyPressed(['KeyW', 'KeyЦ', 'w', 'W', 'ц', 'Ц']);
                let directStoryF = !!(typeof window !== 'undefined' && window.isStoryMode) &&
                    (kSpec || isKeyPressed(['KeyF', 'KeyА', 'f', 'F', 'а', 'А']));

                let wantComboQ = canDoComboQ && (directQ || (kAttack && kStance) || (p.comboBufferAtkTimer > 0 && kStance) || (p.comboBufferStanceTimer > 0 && kAttack));
                let wantWaterDrop = canDoWaterDrop && !isCFSimultaneous && (
                    (typeof window !== 'undefined' && window.isStoryMode)
                        ? (directStoryF || directW)
                        : (directW || (kAttack && kSpec) || (p.comboBufferAtkTimer > 0 && kSpec) || (p.comboBufferSpecTimer > 0 && kAttack))
                );

                if (wantComboQ) {
                    kUlt = true;
                    kAttack = false;
                    kStance = false;
                    p.comboBufferAtkTimer = 0;
                    p.comboBufferStanceTimer = 0;
                    p.prevAttackKey = true;
                    p.prevStanceKey = true;
                    p.attackTimer = 0;
                } else if (wantWaterDrop) {
                    kWaterDrop = true;
                    if (!directStoryF && !directW) {
                        kAttack = false;
                        p.prevAttackKey = true;
                        p.attackTimer = 0;
                    }
                    kSpec = false;
                    p.comboBufferAtkTimer = 0;
                    p.comboBufferSpecTimer = 0;
                    p.prevDaggerKey = true;
                }
            }
        }

        // Tutorial Input Restrictions
        if (typeof isTutorial !== 'undefined' && isTutorial) {
            if (tutorialStep === 'WALK') {
                kJump = false; kAttack = false; kHeal = false; kSpec = false; kDash = false; kLight = false; kStance = false; kUp = false; kDown = false;
            } else if (tutorialStep === 'JUMP') {
                kAttack = false; kHeal = false; kSpec = false; kDash = false; kLight = false; kStance = false;
            } else if (tutorialStep === 'DASH') {
                kAttack = false; kHeal = false; kSpec = false; kLight = false; kStance = false;
            } else if (tutorialStep === 'WALL') {
                kAttack = false; kHeal = false; kSpec = false; kLight = false; kStance = false;
            } else if (tutorialStep === 'ATTACK') {
                kHeal = false; kSpec = false; kLight = false; kStance = false;
            } else if (tutorialStep === 'HEAL') {
                kSpec = false; kLight = false; kStance = false;
            } else if (tutorialStep === 'SPECIAL') {
                kLight = false; kStance = false;
            }
        }

        // =========================================================================
        // STORY MODE: SOLID-LIGHT WEAPON [S] (Tap = Despawn, Hold = Gather Clots -> Create)
        // + 1%/sec Passive Upkeep + Water <33% Purple Energy Demon & 4s Stillness Calm
        // =========================================================================
        if (p.weaponDissolveTimer > 0) p.weaponDissolveTimer--;
        if (p.airAttackTimer > 0) p.airAttackTimer--;

        if (isStoryEnergyActive()) {
            let inBenchOrCutscene = (typeof storyState !== 'undefined' && storyState &&
                (storyState.step === 'BENCH_REST' || storyState.step === 'SCROLL_RITUAL' || storyState.step === 'DEATH_FADE_OUT'));

            if (!inBenchOrCutscene) {
                // 1. AI Companion smart weapon conservation
                if ((p.isAi || p.inputType === 'AI') && usesSolidLightWeapon(p)) {
                    if (p.isWispMode) {
                        p.lightWeaponActive = false;
                        p._aiIdleWeaponTick = 0;
                    } else {
                        let enemyNear = false;
                        let checkList = []
                            .concat((typeof storyState !== 'undefined' && storyState.mossCrawlers) || [])
                            .concat((typeof storyState !== 'undefined' && storyState.silkFlies) || [])
                            .concat((typeof storyState !== 'undefined' && storyState.sporeSpitters) || [])
                            .concat((typeof storyState !== 'undefined' && storyState.mireArenaEnemies) || [])
                            .concat((typeof storyState !== 'undefined' && storyState.castleEnemies) || [])
                            .concat((typeof window !== 'undefined' && window.STORY_CUSTOM_ENEMIES) || []);
                        for (let en of checkList) {
                            if (en && !en.dead && (en.hp === undefined || en.hp > 0) && Math.hypot((en.x || 0) - p.x, (en.y || 0) - p.y) < 340) {
                                enemyNear = true;
                                break;
                            }
                        }
                        if (!enemyNear && typeof storyState !== 'undefined' && (
                            (storyState.mireBoss && storyState.mireBoss.hp > 0 && Math.hypot(storyState.mireBoss.x - p.x, storyState.mireBoss.y - p.y) < 520) ||
                            (storyState.guardian && storyState.guardian.hp > 0 && Math.hypot(storyState.guardian.x - p.x, storyState.guardian.y - p.y) < 520) ||
                            (typeof storyTrials !== 'undefined' && storyTrials.demon && storyTrials.demon.hp > 0)
                        )) {
                            enemyNear = true;
                        }
                        if (enemyNear && !p.lightWeaponActive && (p.energy ?? 100) >= 16) {
                            spendStoryEnergy(p, 2.0);
                            p.lightWeaponActive = true;
                        } else if (!enemyNear && p.lightWeaponActive) {
                            p._aiIdleWeaponTick = (p._aiIdleWeaponTick || 0) + 1;
                            if (p._aiIdleWeaponTick >= 90 || (p.energy ?? 100) < 12) {
                                p.lightWeaponActive = false;
                                p.weaponDissolveTimer = 14;
                                p._aiIdleWeaponTick = 0;
                            }
                        } else {
                            p._aiIdleWeaponTick = 0;
                        }
                    }
                } else if (usesSolidLightWeapon(p) && !p.isHealing) {
                    // 2. Human Player [S] Key: Tap S -> Despawn weapon | Hold S -> Materialize from light clots (2% energy)
                    if (!kStance) {
                        p._justDespawnedWeapon = false;
                        p.weaponSummonTimer = 0;
                    } else if (p.lightWeaponActive) {
                        if (!p.prevStanceKey && !p._justDespawnedWeapon) {
                            p.lightWeaponActive = false;
                            p.weaponDissolveTimer = 18;
                            p.weaponSummonTimer = 0;
                            p._justDespawnedWeapon = true;
                            if (typeof storyState !== 'undefined' && storyState && storyState.solidLightWeaponSummonedOnce) {
                                storyState.solidLightPromptActive = false;
                            }
                            if (typeof playSound === 'function') playSound('lightChime');
                        }
                    } else if (!p._justDespawnedWeapon) {
                        if ((p.energy ?? 100) >= 2.0) {
                            p.weaponSummonTimer = (p.weaponSummonTimer || 0) + 1;
                            if (p.weaponSummonTimer >= 22) {
                                p.weaponSummonTimer = 0;
                                p._justDespawnedWeapon = true;
                                spendStoryEnergy(p, 2.0);
                                p.lightWeaponActive = true;
                                if (typeof storyState !== 'undefined' && storyState) storyState.solidLightWeaponSummonedOnce = true;
                                if (typeof playSound === 'function') {
                                    playSound('lightChime');
                                    playSound('slash');
                                }
                                // Water relapse rule: spawning solid-light weapon while <33% energy brings Demon back!
                                if (p.type === 'WATER' && (p.energy ?? 100) < 33) {
                                    triggerWaterStoryDemonManifest(p);
                                }
                            }
                        } else {
                            p.weaponSummonTimer = 0;
                        }
                    }
                } else {
                    p.weaponSummonTimer = 0;
                }

                // 3. Passive 1% per second Energy Drain while Solid-Light Weapon exists
                if (p.lightWeaponActive && usesSolidLightWeapon(p)) {
                    spendStoryEnergy(p, 1.0 / 60);
                }

                // 4. Water <33% Purple Energy Demon Manifestation & 4-Second Stillness Calm Rule
                if (p.type === 'WATER') {
                    let curE = (p.energy !== undefined) ? p.energy : 100;
                    if (curE >= 33) {
                        if (p.stance === 'DEMON') {
                            p.stance = 'LIGHT';
                            if (typeof playSound === 'function') playSound('lightChime');
                        }
                        p.demonCalmed = false;
                        p.demonCalmIdleTimer = 0;
                        p.demonRelapseDashes = 0;
                        p.demonRelapseDrops = 0;
                    } else {
                        if (p.stance !== 'DEMON' && !p.demonCalmed) {
                            triggerWaterStoryDemonManifest(p);
                        }
                        if (p.stance === 'DEMON') {
                            p.lightWeaponActive = false; // Uses Demonic Dagger instead of Solid-Light Sword
                            p.weaponSummonTimer = 0;
                            let doingNothing = !kLeft && !kRight && !kJump && !kAttack && !kDash &&
                                !kWaterDrop && !kHeal && !kStance &&
                                Math.abs(p.vx) < 0.35 && Math.abs(p.vy) < 1.2 &&
                                p.attackTimer <= 0 && !p.waterDropActive && !p.isHealing && !p.lightWeaponActive;
                            if (doingNothing) {
                                p.demonCalmIdleTimer = (p.demonCalmIdleTimer || 0) + 1;
                                if (p.demonCalmIdleTimer >= 240) { // 4.0 seconds standing still without solid-light weapon
                                    p.stance = 'LIGHT';
                                    p.demonCalmed = true;
                                    p.demonCalmIdleTimer = 0;
                                    p.demonRelapseDashes = 0;
                                    p.demonRelapseDrops = 0;
                                    if (typeof playSound === 'function') playSound('lightChime');
                                }
                            } else {
                                p.demonCalmIdleTimer = 0;
                            }
                        }
                    }
                }

                // 5. Breather / Rest Mechanic (Передышка): standing still 2s (120f) without Solid-Light Weapon restores +1% Energy every 0.33s (20f)
                let breatherStill = !p.lightWeaponActive && !p.isDowned && p.hp > 0 &&
                    !kLeft && !kRight && !kJump && !kAttack && !kDash &&
                    !kWaterDrop && !kHeal && !kStance &&
                    Math.abs(p.vx) < 0.35 && Math.abs(p.vy) < 1.2 &&
                    p.attackTimer <= 0 && !p.waterDropActive && !p.isHealing &&
                    !(typeof storyState !== 'undefined' && storyState && storyState.step === 'BENCH_REST');
                if (breatherStill) {
                    p.breatherIdleTimer = (p.breatherIdleTimer || 0) + 1;
                    if (p.breatherIdleTimer >= 120) {
                        p.isBreatherActive = true;
                        p.breatherTickTimer = (p.breatherTickTimer || 0) + 1;
                        if (p.breatherTickTimer >= 20) { // 0.33 sec at 60 FPS
                            p.breatherTickTimer = 0;
                            if ((p.energy ?? 100) < (p.maxEnergy || 100)) {
                                restoreStoryEnergy(p, 1);
                            }
                        }
                    } else {
                        p.isBreatherActive = false;
                        p.breatherTickTimer = 0;
                    }
                } else {
                    p.breatherIdleTimer = 0;
                    p.breatherTickTimer = 0;
                    p.isBreatherActive = false;
                }
            }
            if (p.type === 'STAMINA' && kStance && !p.prevStanceKey && !p.lightWeaponActive) {
                p.weaponMode = (p.weaponMode === 'BLUE') ? 'PINK' : 'BLUE';
                p.comboHits = 0;
                p.comboTimer = 0;
                playSound(p.weaponMode === 'PINK' ? 'slash' : 'bladeSpin');
            }
        } else if (kStance && !p.prevStanceKey && !boss.state.startsWith("CINEMATIC")) {
            let isStory = (typeof window !== 'undefined' && window.isStoryMode);
            let cost = isStory ? 0 : ((p.type === 'FIRE') ? 2 : ((p.type === 'FIRE_HALBERD') ? 6 : ((p.type === 'AIR') ? 3 : 1)));
            let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
            let canAfford = isStory ? true : (isLimited ? (sharedHealPoints >= cost) : ((sharedHeals * 8 + sharedHitCount) >= cost));

            if (canAfford) {
                let actionTaken = false;
                if (p.type === 'WATER') {
                    let allowed = isStory ? (typeof storyState !== 'undefined' && storyState.stanceUnlocked) : ((numPlayers === 1) || (secretMode));
                    if (allowed) {
                        p.stance = (p.stance === 'DEMON') ? 'LIGHT' : 'DEMON';
                        if (p.stance === 'DEMON') {
                            playSound('demonRoar');
                            triggerShake(4, 10);
                        } else {
                            playSound('lightChime');
                        }
                        actionTaken = true;
                    }
                } else if (p.type === 'STAMINA') {
                    p.weaponMode = (p.weaponMode === 'BLUE') ? 'PINK' : 'BLUE';
                    p.comboHits = 0;
                    p.comboTimer = 0;
                    if (p.weaponMode === 'PINK') {
                        playSound('slash');
                    } else {
                        playSound('bladeSpin');
                    }
                    actionTaken = true;
                } else if (p.type === 'FIRE') {
                    // Physical LUNGE (Выпад) on Key S!
                    p.fireLungeTimer = 11;
                    p.fireLungeHit = false;
                    p.invuln = Math.max(p.invuln || 0, 18);
                    p.vx = (p.facingRight ? 1 : -1) * 20;
                    if (!onFloor && !onPlatform) p.vy = 0;
                    p.attackCooldown = 22;
                    p.isDashing = true;
                    playSound('dash');
                    playSound('slash');
                    triggerVibration('attack');
                    applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 12);
                    actionTaken = true;
                } else if (p.type === 'FIRE_HALBERD') {
                    // Огненная алебарда S-комбо: полукруговой прыжок на алебарде как на шесте, замах со спины и удар через голову при приземлении (3.0 урона, 6 очков хила)
                    p.halberdVaultTimer = 26;
                    p.halberdVaultSwinging = false;
                    p.invuln = Math.max(p.invuln || 0, 26);
                    let facing = p.facingRight ? 1 : -1;
                    p.vx = facing * 9.5;
                    p.vy = -11.5;
                    p.attackCooldown = 32;
                    playSound('wind');
                    playSound('bladeSpin');
                    applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 14);
                    actionTaken = true;
                } else if (p.type === 'AIR' && !isStory) {
                    // Воздух S-способность: «Воздушные атаки» (урон 0.5, 3 очка хила, 1.75 алебарды = 227.5 px, отменяет атаки босса воздух/ветер, сбивает сюрикены, отбрасывает)
                    p.airAttackTimer = 18;
                    p.attackCooldown = 24;
                    p.invuln = Math.max(p.invuln || 0, 18);
                    let facing = p.facingRight ? 1 : -1;
                    let reach = 227.5;
                    let windBox = {
                        x: p.facingRight ? p.x + p.width : p.x - reach,
                        y: p.y - 20,
                        width: reach,
                        height: p.height + 40
                    };
                    playSound('wind');
                    playSound('throw');
                    triggerVibration('attack');
                    triggerShake(5, 10);
                    applyPhysicsPushToLeaves(p.x + (p.facingRight ? reach / 2 : -reach / 2), p.y + p.height / 2, 22);

                    // Моментально прерывает вертикальные ветра вверх и вниз, влияющие на гравитацию
                    if (typeof globalWindMode !== 'undefined' && globalWindMode !== "NONE") {
                        globalWindMode = "NONE";
                        globalWindTimer = 0;
                    }

                    // Моментально прерывает и уничтожает все сюрикены в обычном режиме
                    if (!secretMode) {
                        airBlades = [];
                        blackDaggers = [];
                    }

                    let isBossWindAttack = [
                        "CAST_WIND", "CAST_VERTICAL_WIND", "WIND_FLY", "WIND_LINE_WINDUP", "WIND_LINE_ACTIVE"
                    ].includes(boss.state);
                    if (isBossWindAttack || (rectIntersect(windBox, boss) && boss.invuln <= 0)) {
                        if (isBossWindAttack) {
                            boss.state = "IDLE";
                            boss.stateTimer = 25;
                            boss.windLineY = undefined;
                            playSound('parry');
                            playSound('slash');
                            triggerShake(8, 14);
                            triggerVibration('clash');
                            voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: true, r: 75 });
                        }
                        if (rectIntersect(windBox, boss)) {
                            tryDamageBoss(0.5, p);
                            boss.vx = facing * 10;
                            playSound('hitBoss');
                        }
                    }
                    actionTaken = true;
                } else if (p.type === 'WATER_ROPE') {
                    if (p.ropeActive) {
                        p.ropeActive = false;
                        p.ropeA = null;
                        p.ropeB = null;
                        p.isRopeSliding = false;
                        p.ropeGracePeriod = 0;
                        playSound('break');
                    } else if (!p.ropeA) {
                        p.ropeA = { x: p.x + p.width/2, y: p.y + p.height/2 };
                        playSound('slash');
                        triggerVibration('attack');
                        let whipBox = { x: p.facingRight ? p.x : p.x - 90, y: p.y - 20, width: p.width + 90, height: 80 };
                        if (rectIntersect(whipBox, boss)) {
                            if (tryDamageBoss(1.25, p)) {
                                playSound('hitBoss');
                                triggerShake(6, 10);
                            }
                            voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 15, isWhite: false, isOrange: false, r: 40 });
                        }
                        voidExplosions.push({ x: p.ropeA.x, y: p.ropeA.y, timer: 15, isWhite: true, isOrange: false, r: 25 });
                    } else if (p.ropeA && !p.ropeActive) {
                        p.ropeB = { x: p.x + p.width/2, y: p.y + p.height/2 };
                        p.ropeActive = true;
                        p.ropeDrainTimer = 180;
                        p.ropeGracePeriod = 180;
                        p.ropeSlideTimer = 0;
                        p.isRopeSliding = false;
                        playSound('teleport');
                        voidExplosions.push({ x: p.ropeB.x, y: p.ropeB.y, timer: 15, isWhite: true, isOrange: false, r: 25 });
                        actionTaken = true;
                    }
                }

                if (actionTaken && !isStory) {
                    if (isLimited) {
                        sharedHealPoints -= cost;
                        sharedHitCount = sharedHealPoints % 8;
                        sharedHeals = Math.floor(sharedHealPoints / 8);
                    } else {
                        let totalHits = sharedHeals * 8 + sharedHitCount - cost;
                        sharedHeals = Math.floor(totalHits / 8);
                        sharedHitCount = totalHits % 8;
                    }
                }
            }
        }
        p.prevStanceKey = kStance;

        // Timers for stances and buffs
        if (p.halberdComboTimer > 0) {
            p.halberdComboTimer--;
            if (p.halberdComboTimer <= 0) p.halberdCombos = 0;
        }
        if (p.halberdBuffTimer > 0) p.halberdBuffTimer--;
        if (p.whirlwindTimer > 0) p.whirlwindTimer--;
        if (p.heatBladeIgniteTimer > 0) {
            p.heatBladeIgniteTimer--;
            p.vx = 0;
            if (p.heatBladeIgniteTimer % 10 === 0) {
                voidExplosions.push({ x: p.x + (p.facingRight ? 25 : 5), y: p.y + 25, timer: 12, isWhite: false, isOrange: true, r: 25 });
            }
            if (p.heatBladeIgniteTimer <= 0) {
                p.heatBladeTimer = 600; // 10s buff
                p.heatHitCount = 0;
                playSound('slash');
                triggerShake(4, 10);
            }
        }
        if (p.heatBladeTimer > 0) p.heatBladeTimer--;
        if (p.demonRageTimer > 0) p.demonRageTimer--;
        if (p.shadowStepCooldown > 0) p.shadowStepCooldown--;

        // Water Demon delayed bleed
        if (p.delayedBleedArr && p.delayedBleedArr.length > 0) {
            for (let i = p.delayedBleedArr.length - 1; i >= 0; i--) {
                let b = p.delayedBleedArr[i];
                b.timer--;
                if (b.timer <= 0) {
                    tryDamageBoss(b.dmg, p);
                    playSound('hitBoss');
                    voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 15, isWhite: false, isOrange: false, r: 40 });
                    p.delayedBleedArr.splice(i, 1);
                }
            }
        }

        // Water Demon L-mode Abyss Plunge (F + Down): мгновенное погружение под пол арены (ТОЛЬКО в бою L-режима Бездны, не в сюжете!)
        if (typeof window !== 'undefined' && window.isStoryMode) {
            p.isUnderFloor = false;
        } else if (p.type === 'WATER' && p.stance === 'DEMON' && secretMode) {
            if (kDown && kSpec && !p.isHealing && !p.isUnderFloor) {
                p.isUnderFloor = true;
                p.y = FLOOR + 70;
                p.vy = 0;
                p.prevDaggerKey = true; // блокирует параллельный каст способности слота F
                playSound('teleport');
                triggerShake(6, 12);
                voidExplosions.push({ x: p.x + 15, y: FLOOR, timer: 20, isWhite: false, isOrange: false, r: 80 });
            }
            if (p.isUnderFloor) {
                p.underFloorTimer = (p.underFloorTimer || 0) + 1;
                if (p.underFloorTimer >= 120) { // каждые 2 секунды тратит 0.25 хила
                    p.underFloorTimer = 0;
                    if (sharedHeals >= 0.25) {
                        sharedHeals -= 0.25;
                    } else {
                        takeDamage(p, 0.5, true);
                    }
                }
                if (p.y + p.height <= FLOOR) {
                    p.isUnderFloor = false; // выход при прыжке выше пола
                }
            }
        }

        // Hallucinations in L-Mode (>= 3 hits without heal, or >= 4 with Light Amulet)
        let hallThreshold = (p.hasLightAmulet && !p.lightAmuletBroken) ? 4 : 3;
        if (secretMode && p.hallucinationHits >= hallThreshold && !(p.type === 'WATER' && p.stance === 'DEMON')) {
            let beatInterval = Math.floor(Date.now() / 650);
            if (beatInterval % 2 === 0 && !p.lastHeartbeat) {
                playSound('heartbeat');
                p.lastHeartbeat = true;
            } else if (beatInterval % 2 !== 0) {
                p.lastHeartbeat = false;
            }
            if (Math.random() < 0.02) {
                p.vx *= 0.3; // brief micro control slip
            }
        }

        if (p.tpDebuffTimer > 0) { p.tpDebuffTimer--; kSpec = false; kHeal = false; rawHealKey = false; if (p.tpDebuffTimer <= 0) p.purpleHp = 0; }
        if (p.tpCooldown > 0) p.tpCooldown--;
        p.isDashing = false;

        if (boss.state.includes("SCREAM") || boss.state === "L_INTRO_FALL" || boss.state === "L_INTRO_RISE" || boss.state === "L_PHASE3_RISE" || boss.state === "L_CLIMB_START") {
            kJump = false; kAttack = false; kDash = false; kSpec = false; kLight = false; 
            if (boss.state.includes("SCREAM") || boss.state === "L_CLIMB_START") { kLeft = false; kRight = false; kHeal = false; rawHealKey = false; }
        }

        if (boss.state.startsWith("CINEMATIC") || boss.state === "DEFEATED" || boss.state === "FREE_ROAM") {
            if (boss.state === "CINEMATIC_TIE_WAIT") { 
                if (kSpec && !p.prevDaggerKey && !p.hasPressedTie && sharedHeals >= 0.5) { 
                    sharedHeals -= 0.5; p.hasPressedTie = true; playSound('throw'); 
                    // При нажатии F человеком, ИИ-напарник автоматически бросает свои нити за компанию!
                    for (let pl of players) {
                        if (pl.isAi && !pl.isDowned && pl.hp > 0 && !pl.hasPressedTie) {
                            pl.hasPressedTie = true;
                            playSound('throw');
                        }
                    }
                } 
            }
            p.prevDaggerKey = kSpec; p.vx = 0; p.vy = 0; p.isHealing = false; p.isAoEHealing = false; 
            if (p.type === 'STAMINA'){ p.isCharging = false; p.chargeTimer = 0; }
            
            if (boss.state === "FREE_ROAM") {
                let moveSpd = p.speed; if (p.invigTimer > 0) moveSpd *= 1.4;
                if (kLeft) { p.vx = -moveSpd; p.facingRight = false; } else if (kRight) { p.vx = moveSpd; p.facingRight = true; }
                if (kJump && !p.prevJumpKey && (onFloor || onPlatform)) { p.vy = p.jumpPowerBase; }
                p.prevJumpKey = kJump; p.vy += GRAVITY;
            }
        } else if (p.tied) {
            if (boss.state !== "SCARF_PULL") { p.vx = 0; p.vy = 0; } 
            p.isHealing = false; p.isAoEHealing = false; p.healTimer = 0; 
            if (p.type === 'STAMINA'){ p.isCharging = false; p.chargeTimer = 0; }
        } else {
            // --- БЛИЖНЕЕ ВОСКРЕШЕНИЕ НА [A] (Отдать 1 HP или 0.5 HP тяжело раненому союзнику) ---
            let nearbyDownedAlly = (!window.isStoryMode) ? players.find(pl => pl.id !== p.id && pl.isDowned && pl.hp > 0 && Math.hypot((pl.x + pl.width / 2) - (p.x + p.width / 2), (pl.y + pl.height / 2) - (p.y + p.height / 2)) <= 75) : null;
            if (nearbyDownedAlly && rawHealKey && !p.prevHealKey && !p.isHealing && !p.isParrying && p.hp > 0.5) {
                let giveHp = (p.hp > 1.0) ? 1.0 : 0.5;
                p.hp = Math.max(0.5, Math.round((p.hp - giveHp) * 2) / 2);
                nearbyDownedAlly.isDowned = false;
                nearbyDownedAlly.hp = giveHp;
                nearbyDownedAlly.stamina = 2;
                nearbyDownedAlly.downedTimer = 0;
                nearbyDownedAlly.invuln = 90;
                kHeal = false;
                playSound('heal');
                playSound('lightChime');
                triggerShake(4, 8);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: nearbyDownedAlly.x + nearbyDownedAlly.width / 2, y: nearbyDownedAlly.y + nearbyDownedAlly.height / 2, timer: 22, isWhite: true, isOrange: false, r: 45 });
                }
                if (giveHp === 0.5 && numPlayers === 2) {
                    let curU = (p.id === 1) ? getCurrentUser() : getP2User();
                    if (curU && typeof unlockAchievement === 'function') unlockAchievement('brother_for_brother', curU);
                }
            }

            let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
            let hitsPerCharge = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
            let healCost = (p.type === 'FIRE' && kUp) ? 1.5 : (p.isAoEHealing ? 1 : 1);
            let pointCost = (p.type === 'FIRE' && kUp) ? Math.round(hitsPerCharge * 1.5) : hitsPerCharge;
            let canAffordHeal = (typeof window !== 'undefined' && window.isStoryMode) ? (typeof storyState !== 'undefined' && !!storyState.healUnlocked && sharedHeals >= 1) : (isLimited ? (sharedHealPoints >= pointCost) : (sharedHeals >= healCost));

            // Резерв хила: синее деление используется ИСКЛЮЧИТЕЛЬНО для хила (A),
            // только если нет заряда обычного зеленого хила, и только тем, кто экипировал знак!
            let usingReserve = false;
            if (!canAffordHeal && p.hasHealReserve && !p.healReserveUsed) {
                canAffordHeal = true;
                usingReserve = true;
            }

            if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.inTrials && (!storyTrials || !storyTrials.trialsCleared)) {
                canAffordHeal = false;
                if (kHeal && !p.prevHealKey && !p.isAi) {
                    if (typeof showStoryTrialNotice === 'function') {
                        showStoryTrialNotice("Лечение запрещено правилами Испытаний!");
                    }
                }
            }

            if (kHeal && !p.prevHealKey && !p.isHealing && !p.isParrying && canAffordHeal) {
                let isAoE = (p.type === 'WATER' && p.stance !== 'DEMON' && numPlayers === 2 && kUp); 
                let isFiery = (p.type === 'FIRE' && kUp);
                let needsHeal = p.hp < p.maxHp || isFiery || (p.type === 'WATER' && p.stance === 'DEMON'); 
                let canRangedRevive = (p.type === 'WATER' || p.type === 'WATER_ROPE');
                let hasDownedAlly = canRangedRevive && players.some(pl => pl.isDowned);
                if (isAoE) needsHeal = players.some(pl => pl.hp < pl.maxHp) || hasDownedAlly;
                // Story Mode: player can ALWAYS heal regardless of anything (e.g. to replenish Energy!)
                if (typeof window !== 'undefined' && window.isStoryMode) {
                    needsHeal = (p.isAi || p.inputType === 'AI') ? (p.hp < p.maxHp || (p.energy ?? 100) < 35) : true;
                }
                if (needsHeal || (p.type === 'STAMINA' && p.stamina < p.maxStamina) || hasDownedAlly) {
                    p.isHealing = true; 
                    p.healingWithReserve = usingReserve;
                    p.healTimer = 0; 
                    p.bleedTimer = 0; 
                    p.isAoEHealing = isAoE; 
                    p.isFieryHealing = isFiery; 
                    p.healCost = healCost; 
                    playSound('heal');
                    if (usingReserve) {
                        playSound('lightChime');
                    }
                    if (p.hasLightAmulet && !p.lightAmuletBroken) {
                        p.hallucinationHits = 0; // Амулет света сбрасывает счетчик галлюцинаций сразу в момент начала хила!
                    }
                    if (!usingReserve && p.type === 'FIRE') {
                        if (isLimited) {
                            sharedHealPoints -= pointCost;
                            sharedHitCount = sharedHealPoints % hitsPerCharge;
                            sharedHeals = Math.floor(sharedHealPoints / hitsPerCharge);
                        } else {
                            sharedHeals -= healCost; 
                        }
                        if (typeof healsUsedInBattle !== 'undefined') healsUsedInBattle++;
                    } 
                    if (numPlayers === 2 && !secretMode && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                        if (Math.random() < 0.75 && (boss.state === "IDLE" || boss.state === "WALK" || boss.state === "CHASE" || boss.state === "VULN_STANCE")) {
                            boss.state = "HEAL_PUNISH_DASH"; boss.stateTimer = 6; boss.vx = boss.x < p.x ? 80 : -80; boss.color = "#aaaaaa"; playSound('parry'); boss.directAttackActive = true; boss.directAttackHit = false; boss.comboCount = 0;
                        }
                    }
                }
            }
            p.prevHealKey = rawHealKey;

            let isLightStun = (boss.state === "VOID_SINK_STUN");
            let reqCharge = isLightStun ? 15 : 60;

            // Light dagger: disabled for FIRE and for WATER in Demon form
            let canUseLightDagger = (p.type !== 'FIRE') && !(p.type === 'WATER' && p.stance === 'DEMON');
            let hasLightDaggerCost = isLimited ? (sharedHealPoints >= 4) : (sharedHeals >= 0.5);
            if (secretMode && kLight && canUseLightDagger && hasLightDaggerCost && p.attackCooldown <= 0 && !p.isHealing) {
                if (p.lightCharge === 0) {
                    if (isLimited) {
                        sharedHealPoints -= 4;
                        sharedHitCount = sharedHealPoints % 8;
                        sharedHeals = Math.floor(sharedHealPoints / 8);
                    } else {
                        sharedHeals -= 0.5;
                    }
                }
                p.lightCharge++;
                if (p.lightCharge === reqCharge) {
                    playSound('lightChime');
                }
            } else if (p.lightCharge >= reqCharge && !kLight) {
                p.lightCharge = 0; p.attackCooldown = 35; playSound('slash'); p.attackTimer = 16; p.attackType = "LIGHT";
                let hitW = Math.max(p.atkRange, 120);
                let sHit = { x: p.facingRight ? p.x + p.width : p.x - hitW, y: p.y - 20, width: hitW, height: 70 };
                
                // Phase 4: Destroy Void Orbs only by Light Dagger!
                if (boss.phase === 4 && boss.lPhase4Orbs) {
                    for (let orb of boss.lPhase4Orbs) {
                        if (orb.alive && rectIntersect(sHit, { x: orb.x - orb.r, y: orb.y - orb.r, width: orb.r * 2, height: orb.r * 2 })) {
                            orb.alive = false;
                            if (orb.isMonolith) {
                                abyssGooSolidifying = true;
                                abyssGooSolidifyTimer = 60;
                            }
                            playSound('break');
                            playSound('lightChime');
                            playSound('hitBoss');
                            triggerShake(14, 20);
                            triggerVibration('sa_hit');
                            freezeFrames = 8;
                            for (let i = 0; i < 30; i++) {
                                voidExplosions.push({
                                    x: orb.x,
                                    y: orb.y,
                                    vx: (Math.random() - 0.5) * 16,
                                    vy: (Math.random() - 0.5) * 16,
                                    timer: 35,
                                    isWhite: Math.random() > 0.5
                                });
                            }
                            if (!boss.lPhase4Orbs.some(o => o.alive)) {
                                boss.superQueue = [];
                                boss.sa1Arr = [];
                                boss.state = "L_PHASE4_FALL";
                                boss.vx = 0;
                                boss.vy = 12;
                                boss.invuln = 0;
                                playSound('break');
                                triggerShake(18, 25);
                            }
                            break;
                        }
                    }
                }

                if (boss.state === "VOID_SINK_STUN") {
                    let stunHitbox = { x: boss.x - 60, y: boss.y - 30, width: boss.width + 120, height: boss.height + 60 };
                    if (rectIntersect(sHit, stunHitbox)) {
                        triggerVibration('sa_hit'); 
                        triggerShake(12, 18); 
                        freezeFrames = 8;
                        boss.hp -= 2; // -2 HP сразу
                        boss.lightInfected = 300; // заражение светом на 5 сек (300 кадров)
                        boss.lightInfectedDmgRed = 1.0;
                        boss.hunterInfected = 300;
                        boss.color = "#00ffff";
                        boss.state = "IDLE"; 
                        boss.stateTimer = 30;
                        boss.y = FLOOR - boss.height;
                        playSound('hitBoss');
                        recordHit(p);
                        checkPhaseTransition();
                    }
                } else if (boss.state === "SA1_ACTIVE" && !boss.halfHpSeqActive) {
                    for (let ph of boss.sa1Arr) {
                        if (ph.active && ph.timer >= ph.startDelay && rectIntersect(sHit, {x: ph.x - 15, y: ph.y - 25, width: 30, height: 50})) {
                            if (ph.isReal) {
                                triggerVibration('sa_hit'); triggerShake(10, 15); freezeFrames = 6; boss.hp -= 4; 
                                boss.lightInfected = 300; boss.lightInfectedDmgRed = 1.0; boss.hunterInfected = 300;
                                boss.state = "IDLE"; boss.color = "#00ffff"; boss.stateTimer = 30; boss.sa1Arr = []; 
                                boss.y = Math.min(ph.y, FLOOR - boss.height); boss.x = ph.x; 
                                checkPhaseTransition();
                                break;
                            }
                        }
                    }
                } else if ((boss.state === "VULN_STANCE" || boss.color === "#ff8800" || (boss.invuln > 0 && boss.state !== "TRANSITION" && boss.state !== "DEFEATED")) && boss.phase !== 4) {
                    if (rectIntersect(sHit, boss)) {
                        triggerVibration('sa_hit'); 
                        triggerShake(16, 22); 
                        freezeFrames = 10;
                        boss.hp -= 4; // Прямо сейчас наносит 4 урона!
                        boss.lightInfected = 480; // 8 секунд терзания светом (480 кадров, по 0.5 урона/сек = еще 4 урона)
                        boss.lightInfectedDmgRed = 1.0; // босс наносит на 1 хп меньше
                        boss.hunterInfected = 480;
                        boss.color = "#00ffff";
                        boss.state = "HIDDEN_PAUSE"; 
                        boss.stateTimer = 35; 
                        boss.y = -1000;
                        playSound('hitBoss');
                        playSound('lightChime');
                        recordHit(p);
                        checkPhaseTransition();
                    }
                } else if (rectIntersect(sHit, boss) && (boss.phase !== 4 || boss.state === "L_PHASE4_STUNNED") && (boss.invuln <= 0 || boss.state === "L_PHASE4_STUNNED") && boss.state !== "TRANSITION") {
                    if (tryDamageBoss(3, p)) { freezeFrames = 6; }
                }
            } else if (!kLight) { 
                if (p.lightCharge > 0 && p.lightCharge < reqCharge) {
                    if (isLimited) {
                        sharedHealPoints = Math.min(MAX_HEAL_POINTS, sharedHealPoints + 4);
                        sharedHitCount = sharedHealPoints % 8;
                        sharedHeals = Math.floor(sharedHealPoints / 8);
                    } else {
                        sharedHeals = Math.min(maxSharedHeals, sharedHeals + 0.5); // Возврат потраченного хила, если игрок не завершил зарядку
                    }
                }
                p.lightCharge = 0; 
            }

            // Fire Hero: Shift attack (in Normal and L-mode)
            // Стоимость: 2 очка шкалы хила. Дальность: 1.5 алебарды (195 px). Урон: 0.75.
            // Эффект: +1 к поджогу (при 3 стаках босс горит) и отбрасывает босса.
            if (p.type === 'FIRE') {
                if (kLight && !p.prevLightKey && p.attackCooldown <= 0 && !p.isHealing) {
                    let cost = 2;
                    let canAfford = isLimited ? (sharedHealPoints >= cost) : ((sharedHeals * 8 + sharedHitCount) >= cost);
                    if (canAfford) {
                        if (isLimited) {
                            sharedHealPoints -= cost;
                            sharedHitCount = sharedHealPoints % 8;
                            sharedHeals = Math.floor(sharedHealPoints / 8);
                        } else {
                            let totalHits = sharedHeals * 8 + sharedHitCount - cost;
                            sharedHitCount = totalHits % 8;
                            sharedHeals = Math.floor(totalHits / 8);
                        }
                        p.attackCooldown = 26;
                        p.attackTimer = 16;
                        p.attackType = "FIRE_BLAST";
                        p.fireBlastTimer = 16;
                        playSound('fireCast');
                        playSound('slash');
                        triggerShake(6, 10);
                        triggerVibration('attack');
                        let range = 195; // 1.5 алебарды
                        let blastBox = {
                            x: p.facingRight ? p.x + p.width : p.x - range,
                            y: p.y - 15,
                            width: range,
                            height: p.height + 30
                        };
                        for (let i = 0; i < 16; i++) {
                            voidExplosions.push({
                                x: p.facingRight ? p.x + p.width + (i / 16) * range : p.x - (i / 16) * range,
                                y: p.y + p.height / 2 + (Math.random() - 0.5) * 30,
                                timer: 18,
                                isWhite: false,
                                isOrange: true,
                                r: 22 + Math.random() * 14
                            });
                        }
                        applyPhysicsPushToLeaves(p.x + (p.facingRight ? range / 2 : -range / 2), p.y + p.height / 2, 16);
                        if (rectIntersect(blastBox, boss)) {
                            tryDamageBoss(0.75, p);
                            boss.bossIgniteStacks = (boss.bossIgniteStacks || 0) + 1;
                            if (boss.bossIgniteStacks >= 3) {
                                boss.bossBurnTimer = 180;
                                boss.bossBurnTicks = 3;
                                boss.bossIgniteStacks = 0;
                                playSound('heatIgnite');
                            }
                            boss.vx = (p.facingRight ? 1 : -1) * 6; // умеренное отбрасывание огня (между 0 и воздухом 10)
                            playSound('hitBoss');
                            triggerShake(8, 14);
                        }
                    }
                }
            }
            p.prevLightKey = kLight;

            // «Шелковый бег» на C + F (Вода и Огонь):
            // Зажатие C + F при наличии хила. Тратит 1 очко шкалы хила за каждые 0.25 сек (15 кадров).
            // Мир замедляется в 2 раза (0.5x), герой бежит в 2.5 раза быстрее обычного.
            // Полупрозрачный силуэт, урона врагам не наносит.
            if ((p.type === 'WATER' || p.type === 'FIRE') && kDash && kSpec && !p.isHealing && !p.tied) {
                let totalPts = isLimited ? sharedHealPoints : (sharedHeals * 8 + sharedHitCount);
                if (totalPts >= 1) {
                    p.isSilkRunning = true;
                    slowMoTimer = Math.max(slowMoTimer, 2);
                    p.silkRunTimer = (p.silkRunTimer || 0) + 1;
                    if (p.silkRunTimer >= 15) {
                        p.silkRunTimer = 0;
                        if (isLimited) {
                            sharedHealPoints = Math.max(0, sharedHealPoints - 1);
                            sharedHitCount = sharedHealPoints % 8;
                            sharedHeals = Math.floor(sharedHealPoints / 8);
                        } else {
                            let curHits = sharedHeals * 8 + sharedHitCount - 1;
                            sharedHeals = Math.max(0, Math.floor(curHits / 8));
                            sharedHitCount = Math.max(0, curHits % 8);
                        }
                    }
                } else {
                    p.isSilkRunning = false;
                    p.silkRunTimer = 0;
                }
            } else {
                p.isSilkRunning = false;
                p.silkRunTimer = 0;
            }

            // Вода: Светлый режим W (Капелька воды)
            // Стоимость: 3 очка хила. Замедление времени мира: 0.75x.
            // Тело героя стоит на месте, игрок рулит полетом капли стрелками.
            // Двойная концентрация: Z или X заставляет тело реагировать, расходуя 1 очко хила.
            // Капля: босс -> 1.0 урона (без накопления хита шкалы хила); союзник -> +0.5 HP; пол/стена -> брызги.
            if (p.waterDropCooldown > 0 && !p.waterDropActive) {
                p.waterDropCooldown--;
            }
            if (p.type === 'WATER' && (p.stance === 'LIGHT' || (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && (storyState.comboUnlocked || storyState.guardianDefeated || storyState.bluePowerUnlocked)))) {
                if (p.waterDropActive && !p.waterDrop) p.waterDropActive = false;
                if (kWaterDrop && !p.prevWaterDropKey && !p.waterDropActive && (p.waterDropCooldown || 0) <= 0 && !p.isHealing) {
                    let cost = window.isStoryMode ? 0 : 3;
                    let canAfford = window.isStoryMode
                        ? (!isStoryEnergyActive() || (p.energy ?? 100) >= 10.0)
                        : (isLimited ? (sharedHealPoints >= cost) : ((sharedHeals * 8 + sharedHitCount) >= cost));
                    if (canAfford) {
                        if (window.isStoryMode && isStoryEnergyActive()) {
                            let wasCalmed = !!(p.type === 'WATER' && p.demonCalmed && (p.energy ?? 100) < 33);
                            spendStoryEnergy(p, 10.0);
                            if (wasCalmed) {
                                p.demonRelapseDrops = (p.demonRelapseDrops || 0) + 1;
                                if (p.demonRelapseDrops >= 2) {
                                    triggerWaterStoryDemonManifest(p);
                                }
                            }
                        } else if (!window.isStoryMode) {
                            if (isLimited) {
                                sharedHealPoints -= cost;
                                sharedHitCount = sharedHealPoints % 8;
                                sharedHeals = Math.floor(sharedHealPoints / 8);
                            } else {
                                let totalHits = sharedHeals * 8 + sharedHitCount - cost;
                                sharedHitCount = totalHits % 8;
                                sharedHeals = Math.floor(totalHits / 8);
                            }
                        }
                        p.waterDropActive = true;
                        p.waterDrop = {
                            x: p.x + p.width/2,
                            y: p.y + p.height/2,
                            vx: (p.facingRight ? 1 : -1) * 5,
                            vy: -1,
                            timer: 300
                        };
                        playSound('waterSplash');
                    }
                }
            }
            p.prevWaterDropKey = kWaterDrop;

            // Обновление Капельки воды
            let wasWaterDropActive = !!p.waterDropActive;
            if (p.waterDropActive && p.waterDrop) {
                slowMoTimer = Math.max(slowMoTimer, 2);
                p.waterDrop.timer--;
                let dropSpd = 5.5;
                if (kLeft) p.waterDrop.vx = -dropSpd;
                else if (kRight) p.waterDrop.vx = dropSpd;
                else p.waterDrop.vx *= 0.94;

                if (kUp) p.waterDrop.vy = -dropSpd;
                else if (kDown) p.waterDrop.vy = dropSpd;
                else p.waterDrop.vy *= 0.94;

                p.waterDrop.x += p.waterDrop.vx;
                p.waterDrop.y += p.waterDrop.vy;

                let pressedBodyAction = (kJump && !p.prevJumpKey) || (kAttack && !p.prevAttackKey);
                if (pressedBodyAction) {
                    if (window.isStoryMode) {
                        // In Story mode, controlling the water drop and body action is free!
                    } else {
                        let pts = isLimited ? sharedHealPoints : (sharedHeals * 8 + sharedHitCount);
                        if (pts >= 1) {
                            if (isLimited) {
                                sharedHealPoints -= 1;
                                sharedHitCount = sharedHealPoints % 8;
                                sharedHeals = Math.floor(sharedHealPoints / 8);
                            } else {
                                let totalHits = sharedHeals * 8 + sharedHitCount - 1;
                                sharedHitCount = totalHits % 8;
                                sharedHeals = Math.floor(totalHits / 8);
                            }
                            triggerShake(2, 4);
                        } else {
                            kJump = false;
                            kAttack = false;
                        }
                    }
                } else {
                    p.vx = 0;
                }

                let dropHitBox = { x: p.waterDrop.x - 14, y: p.waterDrop.y - 14, width: 28, height: 28 };
                let storyBonus = (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.waterDropBonusDmg) ? storyState.waterDropBonusDmg : 0;

                // 1. First priority: heal any damaged ally, or heal self if damaged after 15-frame launch delay
                let injuredTarget = players.find(pl => pl && pl.id !== p.id && !pl.isDowned && pl.hp > 0 && pl.hp < pl.maxHp && rectIntersect(dropHitBox, pl));
                if (!injuredTarget && p.hp < p.maxHp && p.waterDrop.timer < 285 && rectIntersect(dropHitBox, p)) {
                    injuredTarget = p;
                }
                if (injuredTarget) {
                    injuredTarget.hp = Math.min(injuredTarget.maxHp, injuredTarget.hp + 0.5);
                    playSound('heal');
                    playSound('waterSplash');
                    voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: true, isOrange: false, r: 30 });
                    p.waterDropActive = false;
                    p.waterDrop = null;
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.inTrials && typeof checkStoryTrialWaterDropHit === 'function') {
                    if (checkStoryTrialWaterDropHit(p.waterDrop, p, dropHitBox)) {
                        p.waterDropActive = false;
                        p.waterDrop = null;
                    }
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.guardian) {
                    let g = storyState.guardian;
                    let gBox = { x: g.x - g.w/2, y: g.y, width: g.w, height: g.h };
                    if (rectIntersect(dropHitBox, gBox)) {
                        g.hp -= (2.5 + storyBonus);
                        g.hitFlash = 20;
                        playSound('hitBoss');
                        playSound('waterSplash');
                        triggerShake(5, 8);
                        voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: false, isOrange: false, r: 35 });
                        p.waterDropActive = false;
                        p.waterDrop = null;
                    }
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.mossCrawlers && storyState.mossCrawlers.some(mc => mc && mc.hp > 0 && rectIntersect(dropHitBox, { x: mc.x, y: mc.y, width: mc.w, height: mc.h }))) {
                    let mc = storyState.mossCrawlers.find(m => m && m.hp > 0 && rectIntersect(dropHitBox, { x: m.x, y: m.y, width: m.w, height: m.h }));
                    if (mc) {
                        mc.hp -= (2.0 + storyBonus);
                        mc.hitTimer = 16;
                        mc.vx = Math.sign(p.waterDrop.vx || (p.facingRight ? 1 : -1)) * 3;
                        playSound('hitBoss');
                        playSound('waterSplash');
                        triggerShake(4, 8);
                        voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: false, isOrange: false, r: 32 });
                        p.waterDropActive = false;
                        p.waterDrop = null;
                    }
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.sporeSpitters && storyState.sporeSpitters.some(sp => sp && sp.hp > 0 && rectIntersect(dropHitBox, { x: sp.x, y: sp.y, width: sp.w, height: sp.h }))) {
                    let sp = storyState.sporeSpitters.find(s => s && s.hp > 0 && rectIntersect(dropHitBox, { x: s.x, y: s.y, width: s.w, height: s.h }));
                    if (sp) {
                        sp.hp -= (2.0 + storyBonus);
                        sp.hitTimer = 16;
                        playSound('hitBoss');
                        playSound('waterSplash');
                        triggerShake(4, 8);
                        voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: false, isOrange: false, r: 32 });
                        p.waterDropActive = false;
                        p.waterDrop = null;
                    }
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.mireArenaEnemies && storyState.mireArenaEnemies.some(en => en && en.hp > 0 && rectIntersect(dropHitBox, { x: en.x, y: en.y, width: en.w, height: en.h }))) {
                    let en = storyState.mireArenaEnemies.find(e => e && e.hp > 0 && rectIntersect(dropHitBox, { x: e.x, y: e.y, width: e.w, height: e.h }));
                    if (en) {
                        en.hp -= (2.5 + storyBonus);
                        en.hitTimer = 16;
                        grantStoryTeamHealHit();
                        playSound('hitBoss');
                        playSound('waterSplash');
                        triggerShake(4, 8);
                        voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: false, isOrange: false, r: 32 });
                        p.waterDropActive = false;
                        p.waterDrop = null;
                    }
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.mireBoss && rectIntersect(dropHitBox, { x: storyState.mireBoss.x, y: storyState.mireBoss.y, width: storyState.mireBoss.w, height: storyState.mireBoss.h })) {
                    let b = storyState.mireBoss;
                    b.hp -= (2.0 + storyBonus);
                    b.hitTimer = 16;
                    grantStoryTeamHealHit();
                    playSound('hitBoss');
                    playSound('waterSplash');
                    triggerShake(5, 9);
                    voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 20, isWhite: false, isOrange: false, r: 35 });
                    p.waterDropActive = false;
                    p.waterDrop = null;
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && !storyState.mireSecretWallBroken && rectIntersect(dropHitBox, { x: 1470, y: 4070, width: 55, height: 200 })) {
                    storyState.mireSecretWallHp = (storyState.mireSecretWallHp || 3) - 1;
                    playSound('rockCrit');
                    playSound('waterSplash');
                    triggerShake(4, 8);
                    if (storyState.mireSecretWallHp <= 0) {
                        storyState.mireSecretWallBroken = true;
                        let pSec = platforms.find(pl => pl.isMireSecretWall);
                        if (pSec) pSec.solid = false;
                        playSound('groundSlam');
                        showStoryBanner("💥 Треснувшая стена тайника разрушена!");
                    }
                    p.waterDropActive = false;
                    p.waterDrop = null;
                } else if (window.isStoryMode && typeof storyState !== 'undefined' && !storyState.mireHpSecretWallBroken && rectIntersect(dropHitBox, { x: 3470, y: 3340, width: 55, height: 170 })) {
                    storyState.mireHpSecretWallHp = (storyState.mireHpSecretWallHp || 3) - 1;
                    playSound('rockCrit');
                    playSound('waterSplash');
                    triggerShake(4, 8);
                    if (storyState.mireHpSecretWallHp <= 0) {
                        storyState.mireHpSecretWallBroken = true;
                        let pWall = platforms.find(pl => pl.isMireHpSecretWall);
                        if (pWall) pWall.solid = false;
                        playSound('groundSlam');
                        showStoryBanner("💥 Стена тайника разрушена!");
                    }
                    p.waterDropActive = false;
                    p.waterDrop = null;
                } else if (rectIntersect(dropHitBox, boss) && boss.invuln <= 0) {
                    tryDamageBoss(1.0 + storyBonus, null);
                    playSound('hitBoss');
                    playSound('waterSplash');
                    triggerShake(5, 8);
                    voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 18, isWhite: false, isOrange: false, r: 35 });
                    p.waterDropActive = false;
                    p.waterDrop = null;
                }

                // Check collision with floor, platforms, or walls
                let dropExpired = false;
                if (p.waterDrop) {
                    if (p.waterDrop.timer <= 0) {
                        dropExpired = true;
                    }

                    // Check solid platforms, walls, ceilings across entire Monolith
                    let plats = platforms || [];
                    for (let plat of plats) {
                        if (!plat.solid && !plat.canJumpThrough) continue;
                        let pw = plat.w;
                        let ph = plat.h || 20;
                        if (p.waterDrop.x >= plat.x && p.waterDrop.x <= plat.x + pw &&
                            p.waterDrop.y >= plat.y && p.waterDrop.y <= plat.y + ph) {
                            dropExpired = true;
                            break;
                        }
                    }

                    if (!window.isStoryMode && p.waterDrop.y >= FLOOR) {
                        dropExpired = true;
                    } else if (window.isStoryMode) {
                        // Impact with story floors
                        if (p.waterDrop.x >= 0 && p.waterDrop.x <= 3820 && p.waterDrop.y >= STORY_CONFIG.FLOOR && p.waterDrop.y <= STORY_CONFIG.FLOOR + 25) {
                            dropExpired = true;
                        } else if (p.waterDrop.x >= -480 && p.waterDrop.x <= 1960 && p.waterDrop.y >= STORY_CONFIG.LOWER_FLOOR && p.waterDrop.y <= STORY_CONFIG.LOWER_FLOOR + 25) {
                            dropExpired = true;
                        } else if (p.waterDrop.x >= 4780 && p.waterDrop.x <= 7700 && p.waterDrop.y >= STORY_CONFIG.LOWER_FLOOR && p.waterDrop.y <= STORY_CONFIG.LOWER_FLOOR + 25) {
                            dropExpired = true;
                        } else if (p.waterDrop.x < -600 || p.waterDrop.x > 19000 || p.waterDrop.y < -600 || p.waterDrop.y > 5400) {
                            dropExpired = true;
                        }
                    }
                }
                if (p.waterDrop && dropExpired) {
                    playSound('waterSplash');
                    voidExplosions.push({ x: p.waterDrop.x, y: p.waterDrop.y, timer: 15, isWhite: false, isOrange: false, r: 25 });
                    p.waterDropActive = false;
                    p.waterDrop = null;
                }
            }
            if (wasWaterDropActive && !p.waterDropActive) {
                p.waterDropCooldown = 90; // 1.5 seconds at 60 FPS
            }

            // Вода с тросом: Ультимейт на Q (Кинжал с тросом и захват босса)
            if (p.type === 'WATER_ROPE') {
                if (kUlt && !p.prevUltKey && (p.ropeUltAttempts || 0) > 0 && !p.isHealing && !p.ropeHarpoon) {
                    p.ropeUltAttempts--;
                    p.ropeActive = false;
                    p.ropeA = null;
                    p.ropeB = null;
                    p.isRopeSliding = false;
                    playSound('throw');
                    playSound('bladeSpin');
                    triggerVibration('attack');
                    let targetX = boss.x + boss.width / 2;
                    let targetY = boss.y + boss.height / 2;
                    let originX = p.x + (p.facingRight ? p.width : 0);
                    let originY = p.y + 20;
                    let dx = targetX - originX;
                    let dy = targetY - originY;
                    let dist = Math.hypot(dx, dy) || 1;
                    let spd = 28;
                    p.ropeHarpoon = {
                        x: originX,
                        y: originY,
                        vx: (dx / dist) * spd,
                        vy: (dy / dist) * spd,
                        active: true
                    };
                }

                // Полет кинжала-гарпуна с тросом
                if (p.ropeHarpoon && p.ropeHarpoon.active) {
                    p.ropeHarpoon.x += p.ropeHarpoon.vx;
                    p.ropeHarpoon.y += p.ropeHarpoon.vy;

                    let hHitBox = { x: p.ropeHarpoon.x - 12, y: p.ropeHarpoon.y - 12, width: 24, height: 24 };
                    if (rectIntersect(hHitBox, boss) && boss.invuln <= 0) {
                        p.ropeHarpoon.active = false;
                        boss.state = "TIED";
                        let bindSeconds = secretMode ? Math.ceil(p.hp / 0.75) : Math.ceil(p.hp);
                        boss.stateTimer = Math.max(60, bindSeconds * 60);
                        boss.tiedFromWaterRope = true;
                        boss.tiedDamageHero = p;
                        p.holdingBossRope = true; // Держит трос — сам бить не может!
                        playSound('parry');
                        playSound('hitBoss');
                        triggerShake(8, 14);
                        triggerVibration('sa_hit');
                        voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 30, isWhite: true, isOrange: false, r: 85 });
                    } else if (p.ropeHarpoon.x < -100 || p.ropeHarpoon.x > ARENA_W + 100 || p.ropeHarpoon.y < -100 || p.ropeHarpoon.y > FLOOR + 50) {
                        p.ropeHarpoon = null;
                    }
                }

                // Проверка удержания троса: пока босс связан этим тросом, игрок держит трос и не может бить
                if (boss.state === "TIED" && boss.tiedFromWaterRope && boss.tiedDamageHero === p) {
                    p.holdingBossRope = true;
                } else if (p.holdingBossRope) {
                    p.holdingBossRope = false;
                    p.ropeHarpoon = null;
                }
            }

            // 4-й герой (STAMINA): в розовом режиме Ультимейт на Q
            if (p.type === 'STAMINA' && p.weaponMode === 'PINK') {
                if (kUlt && !p.prevUltKey && (p.staminaUltAttempts || 0) > 0 && p.hp > 0.5 && !p.isHealing) {
                    p.staminaUltAttempts--;
                    let spentStamina = p.stamina || 0;
                    p.stamina = 0;
                    p.maxHp = Math.max(0.5, p.maxHp - 1);
                    p.hp = Math.min(p.hp, p.maxHp);
                    let ultDmg = Math.round(spentStamina * 2.5 * 4) / 4;
                    playSound('demonRoar');
                    playSound('rockCrit');
                    playSound('slash');
                    triggerShake(16, 25);
                    triggerVibration('sa_hit');
                    freezeFrames = 10;
                    voidExplosions.push({
                        x: boss.x + boss.width/2,
                        y: boss.y + boss.height/2,
                        timer: 35,
                        isWhite: false,
                        isOrange: false,
                        isPink: true,
                        r: 125
                    });
                    tryDamageBoss(ultDmg, p);
                }
            }
            p.prevUltKey = kUlt;

            let wallDir = 0; 
            let isClimbPhase = boss.state.startsWith("L_CLIMB") || boss.phase === 2.5;
            let topWallLimit = isClimbPhase ? -2000 : (secretMode ? FLOOR/2 - 100 : FLOOR/2);
            let onWall = false;
            
            // В сюжетном режиме способности карабкаться по стенам пока нет!
            if (!isClimbPhase && !window.isFireBossMode && !window.isStoryMode) {
                if (p.x <= 5 && kLeft && p.y >= topWallLimit && !onPlatform) { onWall = true; wallDir = -1; p.facingRight = true; } 
                else if (p.x >= ARENA_W - p.width - 5 && kRight && p.y >= topWallLimit && !onPlatform) { onWall = true; wallDir = 1; p.facingRight = false; }
            }

            // Reset airDashed when touching floor, platform, or wall
            if (onFloor || onPlatform || onWall) {
                p.airDashed = false;
            }

            // Dash burst trigger on Key C press
            let canStoryDash = !isStoryEnergyActive() || (p.energy ?? 100) >= 2.0;
            if (kDash && !p.prevDashKey && !p.tied && canStoryDash) {
                let canBurst = false;
                if (onFloor || onPlatform || onWall) {
                    canBurst = true;
                    p.airDashed = false;
                } else if (!p.airDashed) {
                    canBurst = true;
                    p.airDashed = true;
                    p.vy = 0;
                }

                if (canBurst) {
                    if (isStoryEnergyActive()) {
                        let wasCalmed = !!(p.type === 'WATER' && p.demonCalmed && (p.energy ?? 100) < 33);
                        spendStoryEnergy(p, 2.0);
                        if (wasCalmed) {
                            p.demonRelapseDashes = (p.demonRelapseDashes || 0) + 1;
                            if (p.demonRelapseDashes >= 3) {
                                triggerWaterStoryDemonManifest(p);
                            }
                        }
                    }
                    let burstFrames = (p.type === 'WATER_ROPE') ? 14 : 10;
                    let isDashMaster = (typeof storyState !== 'undefined' && storyState.dashMaster === p.type);
                    if (isDashMaster) burstFrames = Math.round(burstFrames * 1.2);
                    p.dashBurstTimer = burstFrames;
                    p.dashDir = (kLeft ? -1 : (kRight ? 1 : (p.facingRight ? 1 : -1)));
                    p.facingRight = p.dashDir > 0;
                    playSound('dash');
                    applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 8);

                    // Air Dash Master: unleash forward air wave that knocks back enemies
                    if (isDashMaster && p.type === 'AIR') {
                        if (typeof triggerAirDashWave === 'function') {
                            triggerAirDashWave(p);
                        }
                    }
                }

                // Dash Backstab Shadow Teleport for Water Demon & Earth facing boss / story enemies
                let isEarthMaster = (typeof storyState !== 'undefined' && storyState.dashMaster === 'EARTH');
                if ((p.type === 'WATER' && p.stance === 'DEMON') || p.type === 'EARTH') {
                    let facingBoss = (typeof boss !== 'undefined' && boss && boss.hp > 0) && ((p.facingRight && boss.x > p.x) || (!p.facingRight && boss.x < p.x));
                    let dist = (typeof boss !== 'undefined' && boss) ? Math.abs(boss.x - p.x) : 9999;
                    if (facingBoss && dist < 450 && p.shadowStepCooldown <= 0 && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED" && !p.tied) {
                        p.shadowStepCooldown = 90;
                        let targetX = boss.facingRight ? boss.x - 35 : boss.x + boss.width + 5;
                        targetX = Math.max(10, Math.min(ARENA_W - 40, targetX));
                        p.x = targetX;
                        p.y = boss.y;
                        p.facingRight = boss.x > p.x;
                        playSound('teleport');
                        triggerShake(3, 6);
                    } else if (isEarthMaster && p.type === 'EARTH' && p.shadowStepCooldown <= 0 && typeof triggerEarthBehindBackDash === 'function') {
                        triggerEarthBehindBackDash(p);
                    }
                }
            }
            p.prevDashKey = kDash;

            let baseSpd = { 'WATER': 5.5, 'EARTH': 5.2, 'AIR': 5.5, 'STAMINA': 5.0, 'FIRE': 5.25, 'FIRE_HALBERD': 5.1, 'WATER_ROPE': 5.4 }[p.type] || 5.5;
            let sprintSpd = { 'WATER': 8.2, 'EARTH': 7.8, 'AIR': 8.2, 'STAMINA': 7.2, 'FIRE': 7.6, 'FIRE_HALBERD': 7.8, 'WATER_ROPE': 8.2 }[p.type] || 8.2;

            // Scroll Dash Master receives permanent +20% movement speed (walking + sprint)
            let isDashMaster = (typeof storyState !== 'undefined' && storyState.dashUnlocked && storyState.dashMaster === p.type);
            if (isDashMaster) {
                baseSpd *= 1.2;
                sprintSpd *= 1.2;
            }

            let hasSprintEnergy = !isStoryEnergyActive() || (p.energy ?? 100) > 0;
            if (!hasSprintEnergy && p.dashBurstTimer > 0) p.dashBurstTimer = 0;
            let isSprinting = kDash && hasSprintEnergy && (onFloor || onPlatform) && p.dashBurstTimer <= 0;
            p.speed = (isSprinting ? sprintSpd : baseSpd) * p.speedMod;
            p.isDashing = isSprinting || (p.dashBurstTimer > 0);
            if (p.isDashing && isStoryEnergyActive()) {
                spendStoryEnergy(p, 1.5 / 60); // 1.5% energy per second of dashing/sprinting
            }

            // Dash Strike Badge: Dashing through boss inflicts 1.5 damage
            if (p.isDashing && p.badges && p.badges.includes('dash_strike')) {
                if (!p.dashStrikeCooldown) p.dashStrikeCooldown = 0;
                if (p.dashStrikeCooldown <= 0 && rectIntersect(p, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                    p.dashStrikeCooldown = 35;
                    tryDamageBoss(1.5, p);
                    playSound('slash');
                    triggerShake(6, 12);
                    triggerVibration('attack');
                    voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 16, isWhite: true, isOrange: false, r: 55 });
                }
            }
            if (p.dashStrikeCooldown > 0) p.dashStrikeCooldown--;

            if (p.type === 'WATER' && p.stance === 'LIGHT' && kDash && kUp && p.tpCooldown <= 0 && (isLimited ? sharedHealPoints >= 4 : sharedHeals >= 0.5) && (numPlayers === 1 || secretMode)) { 
                if (isLimited) {
                    sharedHealPoints -= 4;
                    sharedHitCount = sharedHealPoints % 8;
                    sharedHeals = Math.floor(sharedHealPoints / 8);
                } else {
                    sharedHeals -= 0.5;
                }
                p.tpCooldown = 420; p.tpDebuffTimer = 180; p.purpleHp = 2; p.x = Math.random() * (ARENA_W - p.width); playSound('teleport'); applyPhysicsPushToLeaves(p.x, p.y, 20); 
            }

            if (p.type === 'FIRE') {
                if (kSpec && !p.prevDaggerKey && !p.isHealing && p.attackCooldown <= 0) {
                    let intendedSlot = 'mid';
                    if (kUp) intendedSlot = 'top';
                    else if (kAttack) intendedSlot = 'bot';

                    let ab = p.abilities[intendedSlot];
                    if (ab && ab !== 'none') {
                        executeAbility(p, ab);
                    } else {
                        // Defaults if slot is none:
                        if (intendedSlot === 'top') {
                            executeAbility(p, 'shuriken');
                        } else if (intendedSlot === 'bot') {
                            // F + X default Ignite!
                            executeAbility(p, 'ignite');
                        } else {
                            // F default Parry!
                            executeAbility(p, 'parry');
                        }
                    }
                    p.prevDaggerKey = true;
                }
                if (p.orangeHpTimer > 0) { p.orangeHpTimer--; if (p.orangeHpTimer <= 0) p.orangeHp = 0; }
            } else if (p.type === 'FIRE_HALBERD') {
                if (kSpec && !p.prevDaggerKey && !p.isHealing && p.attackCooldown <= 0) {
                    let intendedSlot = kUp ? 'top' : 'mid';
                    let ab = p.abilities[intendedSlot] || (intendedSlot === 'top' ? 'shuriken' : 'whirlwind');
                    if (ab && ab !== 'none') {
                        executeAbility(p, ab);
                    }
                    p.prevDaggerKey = true;
                }
            } else if (p.type === 'AIR' && typeof window !== 'undefined' && window.isStoryMode) {
                // Story Mode Air [F]: Forward Wind Gust (0.5 dmg, strong knockback, costs 5% energy after Blue Power)
                let airFKey = kSpec || ((p.inputType !== 'AI' && !p.isAi && p.inputType !== 'ONLINE_REMOTE' && !isDuoKeyboard) && isKeyPressed(['KeyF', 'KeyА', 'f', 'F', 'а', 'А']));
                if (airFKey && !p.prevDaggerKey && !p.isHealing && p.attackCooldown <= 0 && (p.airAttackTimer || 0) <= 0) {
                    let canAffordWind = !isStoryEnergyActive() || (p.energy ?? 100) >= 5.0;
                    if (canAffordWind) {
                        if (isStoryEnergyActive()) {
                            spendStoryEnergy(p, 5.0);
                        }
                        triggerStoryAirWindGust(p);
                    }
                    p.prevDaggerKey = true;
                }
            } else {
                let intendedSlot = 'mid';
                if (kUp) intendedSlot = 'top';
                else if (kAttack) intendedSlot = 'bot';

                let ab = p.abilities[intendedSlot];
                if (!ab && intendedSlot !== 'mid') ab = p.abilities['mid'];

                if (kSpec && !p.prevDaggerKey && !p.isHealing && p.attackCooldown <= 0 && ab && ab !== 'none') {
                    executeAbility(p, ab);
                    p.prevDaggerKey = true;
                }

                if (p.isCharging) {
                    if (!kSpec) { fireCharge(p); } 
                    else { 
                        let canPayCharge = isLimited ? (sharedHealPoints >= 4) : (sharedHeals >= 0.5);
                        let payCharge = () => {
                            if (isLimited) {
                                sharedHealPoints -= 4;
                                sharedHitCount = sharedHealPoints % 8;
                                sharedHeals = Math.floor(sharedHealPoints / 8);
                            } else {
                                sharedHeals -= 0.5;
                            }
                        };
                        if (p.chargeTimer === 0 && canPayCharge) payCharge(); 
                        p.chargeTimer++; 
                        if (p.chargeTimer % 60 === 0) { 
                            if (canPayCharge) payCharge(); else fireCharge(p); 
                        } 
                    }
                }
            }
            
            if (!kSpec) p.prevDaggerKey = false;
            
            let isFallingTransition = (boss.state === "L_CLIMB_TRANSITION" && boss.transitionTimer < 120);
            if (!window.isStoryMode && !isFallingTransition && !p.isUnderFloor && (p.y > camY + GAME_HEIGHT + 150 || p.y > FLOOR + 250)) {
                if (isClimbPhase && p.invuln > 0) {
                    // Во время подъема по платформам при неуязвимости (например, после SA2) игрок не получает урон от бездны!
                    p.x = p.lastSafeX || (ARENA_W / 2); 
                    p.y = p.lastSafeY !== undefined ? p.lastSafeY : (FLOOR - 50); 
                    p.vy = 0; 
                    p.vx = 0;
                } else {
                    takeDamage(p, 1, false, false, false); // НЕ пробиваем неуязвимость, чтобы исключить мгновенную мультисмерть!
                    p.invuln = 90; // Честное окно неуязвимости после падения
                    p.x = p.lastSafeX || (ARENA_W / 2); 
                    p.y = p.lastSafeY !== undefined ? p.lastSafeY : (FLOOR - 50); 
                    p.vy = 0; 
                    p.vx = 0;
                    triggerShake(6, 12);
                    if (isClimbPhase) {
                        camY = Math.min(Math.max(p.y - GAME_HEIGHT / 2, -2000), FLOOR - GAME_HEIGHT + 100);
                    }
                }
            }

            if (onFloor || onWall || onPlatform || p.isUnderFloor) {
                p.jumps = 0;
                p.airDashed = false;
            }

            if (p.isParrying) {
                p.vx = 0; p.vy = 0; p.parryTimer--;
                if (p.parryTimer <= 0) p.isParrying = false;
            } else if (p.isHealing) {
                p.vx = 0; p.vy = 0; p.healTimer++; 

                // Air Master: непрерывный барьер ветра отталкивает врагов вокруг во время всего хила
                if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.healMaster === 'AIR' && p.type === 'AIR') {
                    if (storyState.mireArenaEnemies) {
                        for (let en of storyState.mireArenaEnemies) {
                            let d = Math.hypot(en.x + en.w / 2 - (p.x + p.width / 2), en.y + en.h / 2 - (p.y + p.height / 2));
                            if (d < 110) en.vx += (en.x > p.x ? 0.8 : -0.8);
                        }
                    }
                    if (storyState.mireBoss) {
                        let b = storyState.mireBoss;
                        let d = Math.hypot(b.x + b.w / 2 - (p.x + p.width / 2), b.y + b.h / 2 - (p.y + p.height / 2));
                        if (d < 110) b.vx += (b.x > p.x ? 0.5 : -0.5);
                    }
                }

                let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
                let consumeCompletedHeal = () => {
                    if (typeof window !== 'undefined' && window.isStoryMode) {
                        let isMaster = !!(typeof storyState !== 'undefined' && storyState && storyState.healMaster === p.type);
                        restoreStoryEnergy(p, isMaster ? 40 : 33);
                    }
                    if (p.healingWithReserve) {
                        p.healReserveUsed = true;
                        p.healingWithReserve = false;
                        playSound('lightChime');
                        return;
                    }
                    let hitsPerCharge = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
                    if (typeof window !== 'undefined' && window.isStoryMode) {
                        let curTotal = Math.max(0, Math.floor(sharedHeals) * 8 + (sharedHitCount || 0) - 8);
                        sharedHeals = Math.floor(curTotal / 8);
                        sharedHitCount = curTotal % 8;
                    } else if (isLimited) {
                        sharedHealPoints = Math.max(0, sharedHealPoints - hitsPerCharge);
                        sharedHitCount = sharedHealPoints % hitsPerCharge;
                        sharedHeals = Math.floor(sharedHealPoints / hitsPerCharge);
                    } else {
                        sharedHeals--;
                    }
                };
                
                if (p.isMultiHeal && !p.isAoEHealing && !(p.type === 'WATER' && p.stance === 'DEMON')) {
                    let half = Math.floor(120 / 2);
                    let baseAmt = p.type === 'EARTH' ? 2 : (p.type === 'AIR' || p.type === 'STAMINA' ? 2.5 : 3);
                    let amt = baseAmt - 0.75;
                    if (p.healTimer === half) { 
                        p.hp = Math.min(p.maxHp, p.hp + amt); 
                        p.healMaskFlashTimer = 30;
                        playSound('heal'); 
                        if (p.type === 'STAMINA' && !p.isDowned) p.stamina = Math.min(p.maxStamina, p.stamina + 2); 
                    }
                    if (p.healTimer >= 120) { 
                        p.hp = Math.min(p.maxHp, p.hp + amt); 
                        p.healMaskFlashTimer = 30;
                        if (p.type === 'STAMINA' && !p.isDowned) p.stamina = Math.min(p.maxStamina, p.stamina + 2); 
                        if (p.type !== 'FIRE') consumeCompletedHeal(); 
                        if (typeof healsUsedInBattle !== 'undefined') healsUsedInBattle++;

                        // Дистанционно воскрешать союзников завершением хила могут ТОЛЬКО оба героя Воды (WATER и WATER_ROPE)!
                        let didRevive = false;
                        if (p.type === 'WATER' || p.type === 'WATER_ROPE') {
                            for (let pl of players) {
                                if (pl.isDowned) {
                                    pl.isDowned = false;
                                    pl.hp = 1.5;
                                    pl.stamina = 2;
                                    pl.downedTimer = 0;
                                    didRevive = true;
                                }
                            }
                        }
                        if (didRevive) playSound('lightChime');

                        // Живительный прилив: успешный хил водного героя восстанавливает всей команде по +1 HP!
                        if (p.hasWaterHealTeam && (p.type === 'WATER' || p.type === 'WATER_ROPE')) {
                            for (let pl of players) {
                                if (pl !== p && !pl.isDowned && pl.hp > 0) {
                                    pl.hp = Math.min(pl.maxHp, pl.hp + 1);
                                    voidExplosions.push({ x: pl.x + pl.width / 2, y: pl.y + pl.height / 2, timer: 20, isWhite: true, r: 35 });
                                }
                            }
                            playSound('lightChime');
                        }

                        p.isHealing = false; 
                        p.healingWithReserve = false;
                        p.healTimer = 0; 
                        p.burnGauge = 0;
                        p.hallucinationHits = 0; 
                        teamHallucinationHits = 0;
                        for (let pl of players) pl.hallucinationHits = 0;
                    }
                } else {
                    let targetTime = (p.type === 'WATER' && p.stance === 'DEMON') ? 60 : (p.isAoEHealing ? 240 : p.healFramesTotal);
                    if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.healUnlocked) {
                        let isMaster = (storyState.healMaster === p.type);
                        let inMireOrWater = (storyState.currentRoom === 3 || storyState.currentRoom === 4 || (p.y >= 3340 && p.y <= 4550));
                        let onGround = (p.y >= (p.floorY || 350) - 10 || Math.abs(p.vy) < 0.1);
                        if (p.type === 'WATER') {
                            targetTime = isMaster ? (inMireOrWater ? 84 : 108) : (inMireOrWater ? 96 : 120);
                        } else if (p.type === 'AIR') {
                            targetTime = isMaster ? 84 : 102;
                        } else if (p.type === 'EARTH') {
                            targetTime = isMaster ? (onGround ? 84 : 108) : (onGround ? 96 : 120);
                        }
                    }
                    if (p.healTimer >= targetTime) { 
                        // Дистанционно воскрешать союзников завершением хила могут ТОЛЬКО оба героя Воды (WATER и WATER_ROPE)!
                        let didRevive = false;
                        if (p.type === 'WATER' || p.type === 'WATER_ROPE') {
                            for (let pl of players) {
                                if (pl.isDowned) {
                                    pl.isDowned = false;
                                    pl.hp = 1.5;
                                    pl.stamina = 2;
                                    pl.downedTimer = 0;
                                    didRevive = true;
                                }
                            }
                        }
                        let revivingHp = p.hp;
                        if (typeof healsUsedInBattle !== 'undefined') healsUsedInBattle++;
                        if (p.type === 'WATER' && p.stance === 'DEMON' && !window.isStoryMode) {
                            p.hp = Math.min(p.maxHp, p.hp + 1);
                            p.purpleHp = Math.min(6, p.purpleHp + 1);
                            p.demonRageTimer = 300; // 5 seconds +25% damage!
                            consumeCompletedHeal();
                            playSound('heal');
                        } else if (p.isAoEHealing) { 
                            for(let pl of players) { 
                                if (pl.isDowned && (p.type === 'WATER' || p.type === 'WATER_ROPE')) { pl.isDowned = false; pl.hp = 3; pl.stamina = 3; pl.downedTimer=0; didRevive = true; } 
                                else if (!pl.isDowned) { pl.hp = Math.min(pl.maxHp, pl.hp + 2); } 
                            } 
                            consumeCompletedHeal();
                        } 
                        else if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.healUnlocked) {
                            let isMaster = (storyState.healMaster === p.type);
                            let healAmt = 2.0;
                            if (p.type === 'WATER') {
                                healAmt = isMaster ? 3.0 : 2.5;
                                if (isMaster && Math.random() < 0.5) {
                                    for (let pl of players) {
                                        if (pl !== p && pl.hp > 0 && !pl.isDowned) {
                                            pl.hp = Math.min(pl.maxHp, pl.hp + 1);
                                            if (typeof voidExplosions !== 'undefined') {
                                                voidExplosions.push({ x: pl.x + pl.width / 2, y: pl.y + pl.height / 2, timer: 20, isWhite: true, r: 30 });
                                            }
                                        }
                                    }
                                }
                            } else if (p.type === 'AIR') {
                                healAmt = isMaster ? 2.5 : 2.0;
                                if (storyState.mireArenaEnemies) {
                                    for (let en of storyState.mireArenaEnemies) {
                                        if (Math.hypot(en.x + en.w / 2 - (p.x + p.width / 2), en.y + en.h / 2 - (p.y + p.height / 2)) < 130) {
                                            en.vx += (en.x > p.x ? 5 : -5);
                                        }
                                    }
                                }
                            } else if (p.type === 'EARTH') {
                                healAmt = isMaster ? 2.5 : 2.0;
                            }
                            p.hp = Math.min(p.maxHp, p.hp + healAmt);
                            consumeCompletedHeal();
                            playSound('heal');
                            if (isMaster && typeof triggerStoryAzureWave === 'function') {
                                triggerStoryAzureWave(p.x + p.width / 2, p.y + p.height / 2);
                            }
                        }
                        else if (p.type === 'WATER') {
                            p.hp = Math.min(p.maxHp, p.hp + 3);
                            consumeCompletedHeal();
                        }
                        else if (p.type === 'FIRE') {
                            p.hp = Math.min(p.maxHp, p.hp + 2.5);
                            if (p.isFieryHealing) {
                                // Massive fire pillar eruption across half the arena
                                let fPillar = { x: p.x - (ARENA_W / 4), y: -1000, width: ARENA_W / 2, height: 3000 };
                                if (rectIntersect(fPillar, boss)) { tryDamageBoss(3.5, p); }
                                p.orangeHp = 1; p.orangeHpTimer = 180;
                                triggerShake(16, 25);
                                playSound('heatIgnite');
                                voidExplosions.push({ x: p.x, y: FLOOR - 100, timer: 30, isWhite: false, isOrange: true, r: 250 });
                            }
                            consumeCompletedHeal();
                        }
                        else if (p.type === 'FIRE_HALBERD') {
                            p.hp = Math.min(p.maxHp, p.hp + 1.5);
                            p.halberdBuffTimer = 300; // 5s buff: +0.5 dmg, attack cd as water (24)
                            p.halberdVampiricReady = true; // next hit vampiric heal +1 HP
                            consumeCompletedHeal();
                            playSound('heatIgnite');
                            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 20, isWhite: true, isOrange: true, r: 60 });
                        }
                        else if (p.type === 'WATER_ROPE') {
                            p.hp = Math.min(p.maxHp, p.hp + 2.5);
                            consumeCompletedHeal();
                            let reqHits = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
                            if (isLimited) {
                                sharedHealPoints = Math.min(MAX_HEAL_POINTS, sharedHealPoints + 1);
                                sharedHitCount = sharedHealPoints % reqHits;
                                sharedHeals = Math.floor(sharedHealPoints / reqHits);
                            } else {
                                sharedHitCount++;
                                if (sharedHitCount >= reqHits) {
                                    sharedHitCount -= reqHits;
                                    sharedHeals = Math.min(maxSharedHeals, sharedHeals + 1);
                                }
                            }
                            playSound('heal');
                        }
                        else { 
                            let amt = p.type === 'EARTH' ? 2 : (p.type === 'AIR' || p.type === 'STAMINA' ? 2.5 : 3); 
                            p.hp = Math.min(p.maxHp, p.hp + amt); 
                            p.healMaskFlashTimer = 30;
                            if (p.type === 'STAMINA' && !p.isDowned) p.stamina = Math.min(p.maxStamina, p.stamina + 2); 
                            consumeCompletedHeal();
                        }

                        // Achievement: «Брат за брата» (Поднять напарника в коопе, когда у вас осталось всего 1 HP)
                        if (didRevive && revivingHp <= 1.05 && numPlayers === 2) {
                            let curU = (p.id === 1) ? getCurrentUser() : getP2User();
                            if (curU && typeof unlockAchievement === 'function') {
                                unlockAchievement('brother_for_brother', curU);
                            }
                        }

                        // Живительный прилив: успешный хил водного героя восстанавливает всей команде по +1 HP!
                        if (p.hasWaterHealTeam && (p.type === 'WATER' || p.type === 'WATER_ROPE')) {
                            for (let pl of players) {
                                if (pl !== p && !pl.isDowned && pl.hp > 0) {
                                    pl.hp = Math.min(pl.maxHp, pl.hp + 1);
                                    voidExplosions.push({ x: pl.x + pl.width / 2, y: pl.y + pl.height / 2, timer: 20, isWhite: true, r: 35 });
                                }
                            }
                            playSound('lightChime');
                        }

                        p.isHealing = false; p.isAoEHealing = false; p.isFieryHealing = false; p.healingWithReserve = false; p.healTimer = 0;
                        p.burnGauge = 0;
                        p.hallucinationHits = 0;
                        teamHallucinationHits = 0;
                        for (let pl of players) pl.hallucinationHits = 0;
                        if (p.badges && p.badges.includes('shield')) p.hasAegisShield = true;
                    }
                }
            } else {
                if (p.wallJumpCooldown > 0) p.wallJumpCooldown--;
                else if (p.isRopeSliding) {
                    // Handled in rope slide logic
                } else if (p.dashBurstTimer > 0) {
                    p.dashBurstTimer--;
                    let burstVelocity = (p.type === 'WATER_ROPE') ? 13.5 : 11.5;
                    let isDashMaster = (typeof storyState !== 'undefined' && storyState.dashUnlocked && storyState.dashMaster === p.type);
                    if (isDashMaster) burstVelocity *= 1.2;
                    p.vx = p.dashDir * burstVelocity * p.speedMod;
                    if (!onFloor && !onPlatform) p.vy = Math.min(p.vy, 0.4);
                    p.isDashing = true;
                    if (typeof stepPuffs !== 'undefined') {
                        let trailCol = (p.type === 'WATER') ? 'rgba(56, 189, 248, 0.75)' : (p.type === 'AIR' ? 'rgba(250, 204, 21, 0.75)' : 'rgba(74, 222, 128, 0.75)');
                        stepPuffs.push({
                            x: p.x + p.width / 2 + (Math.random() - 0.5) * 8,
                            y: p.y + p.height / 2 + (Math.random() - 0.5) * 12,
                            vx: -p.vx * 0.2 + (Math.random() - 0.5) * 2,
                            vy: (Math.random() - 0.5) * 2,
                            radius: isDashMaster ? 7 : 4,
                            life: 14,
                            maxLife: 14,
                            alpha: 0.8,
                            color: trailCol
                        });
                    }
                } else if (p.type === 'FIRE' && p.fireLungeTimer > 0) {
                    p.vx = (p.facingRight ? 1 : -1) * 20;
                    if (!onFloor && !onPlatform) p.vy = Math.min(p.vy, 0.2);
                    p.isDashing = true;

                    // Physical Lunge Strike collision with boss during forward rush
                    if (!p.fireLungeHit) {
                        let lReach = 55;
                        let lBox = {
                            x: p.facingRight ? p.x : p.x - lReach,
                            y: p.y - 10,
                            width: p.width + lReach,
                            height: p.height + 20
                        };

                        // Phase 4: Fire Lunge destroys purple monoliths/orbs!
                        if (boss.phase === 4 && boss.lPhase4Orbs) {
                            for (let orb of boss.lPhase4Orbs) {
                                if (orb.alive && rectIntersect(lBox, { x: orb.x - orb.r, y: orb.y - orb.r, width: orb.r * 2, height: orb.r * 2 })) {
                                    orb.alive = false;
                                    playSound('break');
                                    playSound('heatIgnite');
                                    playSound('hitBoss');
                                    triggerShake(14, 20);
                                    triggerVibration('sa_hit');
                                    freezeFrames = 8;
                                    for (let i = 0; i < 30; i++) {
                                        voidExplosions.push({
                                            x: orb.x,
                                            y: orb.y,
                                            vx: (Math.random() - 0.5) * 16,
                                            vy: (Math.random() - 0.5) * 16,
                                            timer: 35,
                                            isWhite: false,
                                            isOrange: true
                                        });
                                    }
                                    if (!boss.lPhase4Orbs.some(o => o.alive)) {
                                        boss.superQueue = [];
                                        boss.sa1Arr = [];
                                        boss.state = "L_PHASE4_FALL";
                                        boss.vx = 0;
                                        boss.vy = 12;
                                        boss.invuln = 0;
                                        playSound('break');
                                        triggerShake(18, 25);
                                    }
                                }
                            }
                        }

                        if (rectIntersect(lBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                            p.fireLungeHit = true;
                            p.invuln = Math.max(p.invuln || 0, 22);
                            let lungeDmg = (p.heatBladeTimer > 0) ? 2.5 : 1.0;
                            tryDamageBoss(lungeDmg, p);
                            if (p.heatBladeTimer > 0) {
                                boss.bossBurnTimer = 180;
                                boss.bossBurnTicks = 3;
                                boss.bossIgniteStacks = 0;
                                playSound('heatIgnite');
                            }
                            playSound('rockCrit');
                            playSound('slash');
                            triggerShake(8, 14);
                            triggerVibration('attack');
                            voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 18, isWhite: false, isOrange: true, r: 75 });
                            // Refund 1 hit charge:
                            let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
                            if (isLimited) {
                                sharedHealPoints = Math.min(MAX_HEAL_POINTS, sharedHealPoints + 1);
                                sharedHitCount = sharedHealPoints % 8;
                                sharedHeals = Math.floor(sharedHealPoints / 8);
                            } else {
                                sharedHitCount++;
                                if (sharedHitCount >= 8) {
                                    sharedHitCount -= 8;
                                    sharedHeals = Math.min(maxSharedHeals, sharedHeals + 1);
                                }
                            }
                        }
                    }
                } else if (p.type === 'FIRE_HALBERD' && p.halberdVaultTimer > 0) {
                    p.halberdVaultTimer--;
                    p.isDashing = true;
                    if (p.halberdVaultTimer === 12) {
                        p.halberdVaultSwinging = true;
                        playSound('bladeSpin');
                    }
                    let shouldLand = (p.halberdVaultTimer <= 12 && (onFloor || onPlatform)) || p.halberdVaultTimer === 0;
                    if (shouldLand) {
                        p.halberdVaultTimer = 0;
                        p.halberdVaultSwinging = false;
                        let slamReach = 110;
                        let slamBox = {
                            x: p.facingRight ? p.x : p.x - slamReach,
                            y: p.y - 10,
                            width: p.width + slamReach,
                            height: p.height + 25
                        };
                        playSound('slash');
                        playSound('rockCrit');
                        triggerShake(10, 16);
                        triggerVibration('sa_hit');
                        voidExplosions.push({
                            x: p.x + (p.facingRight ? 45 : -45),
                            y: p.y + p.height - 10,
                            timer: 22,
                            isWhite: false,
                            isOrange: true,
                            r: 85
                        });
                        applyPhysicsPushToLeaves(p.x + 15, p.y + p.height - 10, 22);
                        if (rectIntersect(slamBox, boss) && boss.invuln <= 0) {
                            tryDamageBoss(3.0, p);
                            playSound('hitBoss');
                        }
                    }
                } else if (p.isSilkRunning) {
                    let sprintSpd = (p.type === 'WATER' ? 7.8 : 7.6) * p.speedMod;
                    let silkSpeed = sprintSpd * 2.5;
                    if (kLeft) { p.vx = -silkSpeed; p.facingRight = false; }
                    else if (kRight) { p.vx = silkSpeed; p.facingRight = true; }
                    else { p.vx = (p.facingRight ? 1 : -1) * silkSpeed; }
                    p.isDashing = true;
                    if (Math.random() < 0.6) {
                        stepPuffs.push({
                            x: p.x + p.width/2 + (Math.random() - 0.5) * 10,
                            y: p.y + p.height/2,
                            vx: -p.vx * 0.15,
                            vy: 0,
                            r: 16,
                            alpha: 0.5,
                            color: p.type === 'WATER' ? "rgba(0, 229, 255, 0.4)" : "rgba(255, 85, 0, 0.4)"
                        });
                    }
                } else if (p.type === 'FIRE' && p.fireDashTimer > 0) {
                    p.vx = (p.facingRight ? 1 : -1) * 12; p.fireDashTimer--;
                } else {
                    let moveSpd = p.speed; if (p.invigTimer > 0) moveSpd *= 1.4;
                    let onMireIce = (onFloor || onPlatform) && (typeof window !== 'undefined' && typeof window.isNewYearMireIceActive === 'function' && window.isNewYearMireIceActive(p));
                    if (p.waterDropActive && p.waterDrop) {
                        // Стрелки во время управления капелькой относятся именно на капельку, а сам игрок стоит на месте!
                        p.vx = onMireIce ? (p.vx * 0.86) : 0;
                        if (Math.abs(p.vx) < 0.12) p.vx = 0;
                    } else if (isSprinting && !kLeft && !kRight) {
                        p.vx = (p.facingRight ? 1 : -1) * moveSpd;
                    } else if (kLeft) {
                        if (onMireIce) {
                            p.vx += (-moveSpd - p.vx) * 0.24;
                        } else {
                            p.vx = -moveSpd;
                        }
                        p.facingRight = false;
                    } else if (kRight) {
                        if (onMireIce) {
                            p.vx += (moveSpd - p.vx) * 0.24;
                        } else {
                            p.vx = moveSpd;
                        }
                        p.facingRight = true;
                    } else {
                        if (onMireIce) {
                            p.vx *= 0.87;
                            if (Math.abs(p.vx) < 0.14) p.vx = 0;
                        } else {
                            p.vx = 0;
                        }
                    }
                }

                if (kJump && !p.prevJumpKey) {
                    p.jumpBufferTimer = 6; // 6 frames (~100ms) Jump Buffer
                }
                let canGroundJump = (onFloor || onPlatform || p.isUnderFloor || (p.coyoteTimer > 0));
                if (p.jumpBufferTimer > 0) {
                    if (canGroundJump) { 
                        p.vy = p.jumpPowerBase * jumpMod; 
                        p.jumps = 1; 
                        p.jumpHoldTimer = 0;
                        p.coyoteTimer = 0;
                        p.jumpBufferTimer = 0;
                        p.squashX = 0.82;
                        p.squashY = 1.25;
                        applyPhysicsPushToLeaves(p.x + 15, p.y + 50, 5); 
                        if (typeof stepPuffs !== 'undefined') {
                            stepPuffs.push({ x: p.x + p.width / 2, y: p.y + p.height, vx: -1.5, vy: -0.4, r: 5, alpha: 0.5 });
                            stepPuffs.push({ x: p.x + p.width / 2, y: p.y + p.height, vx: 1.5, vy: -0.4, r: 5, alpha: 0.5 });
                        }
                    }
                    else if (onWall) { 
                        p.vy = p.jumpPowerBase * jumpMod; 
                        p.vx = (wallDir === -1 ? 1 : -1) * (globalWindMode === "DOWN" ? 2 : 5); 
                        p.wallJumpCooldown = globalWindMode === "DOWN" ? 2 : 6; 
                        p.jumpHoldTimer = 0;
                        p.jumpBufferTimer = 0;
                        p.squashX = 0.85;
                        p.squashY = 1.2;
                        applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 4); 
                        if (typeof stepPuffs !== 'undefined') {
                            stepPuffs.push({ x: p.x + (wallDir === -1 ? 0 : p.width), y: p.y + p.height / 2, vx: -wallDir * 1.5, vy: -0.4, r: 5, alpha: 0.5 });
                        }
                    }
                    else if (p.jumps < p.maxJumps && !p.prevJumpKey) { 
                        p.vy = p.jumpPowerBase * jumpMod; 
                        p.jumps++; 
                        p.jumpHoldTimer = 0;
                        p.jumpBufferTimer = 0;
                        p.squashX = 0.85;
                        p.squashY = 1.2;
                        applyPhysicsPushToLeaves(p.x + 15, p.y + 50, 5); 
                    }
                }
                if (kJump) {
                    if (p.prevJumpKey) {
                        // Air Hero: удерживая кнопку прыжка чуть дольше в первые 12-14 кадров, взлетает выше!
                        if (p.type === 'AIR' && p.jumpHoldTimer < 14 && p.vy < 0) {
                            p.jumpHoldTimer++;
                            p.vy -= 0.38;
                        }
                    }
                    p.prevJumpKey = true;
                } else {
                    p.prevJumpKey = false;
                    p.jumpHoldTimer = 99;
                    if (p.vy < 0) p.vy *= 0.5; 
                }
                if (p.jumpBufferTimer > 0) p.jumpBufferTimer--;

                if (p.attackCooldown > 0) p.attackCooldown--;
                if (p.attackTimer > 0) {
                    if (!p._attackVfxDone) {
                        p._attackVfxDone = true;
                        let sx = p.x + p.width / 2 + (p.attackType === 'UP' || p.attackType === 'DOWN' ? 0 : (p.facingRight ? 36 : -36));
                        let sy = p.y + p.height / 2 + (p.attackType === 'DOWN' ? 30 : (p.attackType === 'UP' ? -30 : 4));
                        let atkCol = (p.type === 'FIRE' || p.type === 'FIRE_HALBERD') ? '#fb923c' : (p.type === 'EARTH' ? '#4ade80' : (p.type === 'AIR' ? '#fde047' : (p.stance === 'DEMON' ? '#c084fc' : '#38bdf8')));
                        if (typeof spawnSurfaceDecal === 'function') {
                            spawnSurfaceDecal(sx, sy, 'slash', { radius: 26, color: atkCol, maxDist: 42 });
                        }
                        if (typeof spawnImpactParticles === 'function') {
                            spawnImpactParticles(sx, sy, {
                                count: 6, color: atkCol, coreColor: '#ffffff', dirX: p.facingRight ? 2.4 : -2.4, dirY: -1.2, speed: 3.6, size: 2.0, kind: 'spark'
                            });
                        }
                    }
                    p.attackTimer--;
                } else {
                    p._attackVfxDone = false;
                }

                // Water Rope: Concentration in air & Rope Riding
                if (p.type === 'WATER_ROPE') {
                    if (p.ropeActive && p.ropeA && p.ropeB) {
                        let pCenter = { x: p.x + p.width/2, y: p.y + p.height/2 };
                        let dist = distToSegment(pCenter, p.ropeA, p.ropeB);
                        
                        // Grab rope with Attack key (X) when close (< 70px)
                        if (kAttack && !p.prevAttackKey && !p.isRopeSliding) {
                            if (dist < 70) {
                                p.isRopeSliding = true;
                                p.ropeSlideTimer = 180; // 3 sec slide
                                let l2 = (p.ropeB.x - p.ropeA.x)**2 + (p.ropeB.y - p.ropeA.y)**2;
                                if (l2 > 0) {
                                    p.ropeT = Math.max(0, Math.min(1, ((pCenter.x - p.ropeA.x)*(p.ropeB.x - p.ropeA.x) + (pCenter.y - p.ropeA.y)*(p.ropeB.y - p.ropeA.y)) / l2));
                                } else {
                                    p.ropeT = 0.5;
                                }
                                playSound('parry');
                                playSound('teleport');
                                triggerVibration('attack');
                            }
                        }

                        if (p.isRopeSliding) {
                            p.ropeSlideTimer--;
                            let jumpDismount = kJump && !p.prevJumpKey;
                            if (p.ropeSlideTimer <= 0 || jumpDismount) {
                                p.isRopeSliding = false;
                                if (jumpDismount) {
                                    p.vy = -12; // Responsive jump dismount
                                    p.airDashed = false;
                                    playSound('dash');
                                }
                            } else {
                                let dx = p.ropeB.x - p.ropeA.x;
                                let dy = p.ropeB.y - p.ropeA.y;
                                let ropeLen = Math.hypot(dx, dy) || 1;
                                let dt = 8.5 / ropeLen;

                                let moveForward = false;
                                let moveBackward = false;

                                if (kRight && dx >= 0) moveForward = true;
                                if (kRight && dx < 0) moveBackward = true;
                                if (kLeft && dx <= 0) moveForward = true;
                                if (kLeft && dx > 0) moveBackward = true;
                                if (kDown && dy >= 0) moveForward = true;
                                if (kDown && dy < 0) moveBackward = true;
                                if (kUp && dy <= 0) moveForward = true;
                                if (kUp && dy > 0) moveBackward = true;

                                if (moveForward && !moveBackward) {
                                    p.ropeT = Math.min(1, p.ropeT + dt);
                                    if (dx !== 0) p.facingRight = dx > 0;
                                } else if (moveBackward && !moveForward) {
                                    p.ropeT = Math.max(0, p.ropeT - dt);
                                    if (dx !== 0) p.facingRight = dx < 0;
                                }

                                p.x = p.ropeA.x + dx * p.ropeT - p.width / 2;
                                p.y = p.ropeA.y + dy * p.ropeT - p.height / 2;
                                p.vx = 0;
                                p.vy = 0;
                            }
                        }
                    }

                    let pCenter = { x: p.x + p.width/2, y: p.y + p.height/2 };
                    let nearRope = (p.ropeActive && p.ropeA && p.ropeB && distToSegment(pCenter, p.ropeA, p.ropeB) < 95);

                    if (!p.isRopeSliding && !nearRope) {
                        if (kAttack) {
                            p.concentrateTimer = (p.concentrateTimer || 0) + 1;
                            if (!onFloor && !onPlatform) {
                                p.vy = Math.min(p.vy, 0.4);
                                p.vx *= 0.85;
                            } else {
                                p.vx *= 0.8;
                            }
                            if (p.concentrateTimer % 8 === 0) {
                                voidExplosions.push({
                                    x: p.x + p.width/2 + (Math.random() - 0.5) * 25,
                                    y: p.y + p.height/2 + (Math.random() - 0.5) * 25,
                                    timer: 10,
                                    isWhite: true,
                                    isOrange: false,
                                    r: 16
                                });
                            }
                            if (p.concentrateTimer === 60) {
                                slowMoTimer = 60; // 1 second slow-mo
                                p.concentrateReady = true;
                                playSound('lightChime');
                                triggerVibration('clash');
                                triggerShake(4, 8);
                            }
                        } else {
                            if (p.concentrateReady) {
                                p.concentrateReady = false;
                                p.concentrateTimer = 0;
                                p.attackCooldown = 28;

                                if (kDash) {
                                    // Release X + C combo: Rushing Tidal Surge Strike!
                                    p.attackType = "TIDAL_SURGE";
                                    p.attackTimer = 22;
                                    p.dashBurstTimer = 16;
                                    p.dashDir = p.facingRight ? 1 : -1;
                                    p.vx = (p.facingRight ? 1 : -1) * 22;
                                    playSound('dash');
                                    playSound('slash');
                                    playSound('bladeSpin');
                                    triggerShake(12, 18);
                                    triggerVibration('sa_hit');
                                    let surgeBox = { x: p.facingRight ? p.x : p.x - 170, y: p.y - 30, width: p.width + 170, height: p.height + 60 };
                                    if (rectIntersect(surgeBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                                        let isFlankAmbush = false;
                                        if (typeof players !== 'undefined' && players.length > 1 && boss) {
                                            let ally = players.find(pl => pl.id !== p.id && !pl.isDowned && pl.hp > 0);
                                            if (ally && Math.hypot(ally.x - boss.x, ally.y - boss.y) < 220) isFlankAmbush = true;
                                        }
                                        let surgeDmg = 3.25 + (isFlankAmbush ? 1.0 : 0.0);
                                        if (isFlankAmbush && typeof battleAnnouncements !== 'undefined') {
                                            battleAnnouncements.push({ text: "«НЕОЖИДАННАЯ АТАКА +1!»", color: "#00e5ff", timer: 80 });
                                            triggerShake(14, 20);
                                        }
                                        tryDamageBoss(surgeDmg, p);
                                        boss.state = "STUN";
                                        boss.stateTimer = 60;
                                        boss.vx = 0; boss.vy = 0;
                                        freezeFrames = 8;
                                        playSound('rockCrit');
                                        voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 25, isWhite: true, isOrange: false, r: 100 });
                                    }
                                } else if (kDown) {
                                    if (!onFloor && !onPlatform) {
                                        p.attackType = "SUPER_POGO";
                                        p.attackTimer = 18;
                                        p.vy = 18;
                                        playSound('rockCrit');
                                        triggerShake(8, 14);
                                    } else {
                                        // Ground Down Slam: heavy downward strike on ground!
                                        p.attackType = "GROUND_SLAM";
                                        p.attackTimer = 22;
                                        playSound('slash');
                                        playSound('rockCrit');
                                        triggerShake(12, 18);
                                        triggerVibration('attack');
                                        let slamRange = 90;
                                        let slamBox = { x: p.facingRight ? p.x + p.width : p.x - slamRange, y: p.y - 15, width: slamRange, height: p.height + 30 };
                                        if (rectIntersect(slamBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                                            let isFlankAmbush = false;
                                            if (typeof players !== 'undefined' && players.length > 1 && boss) {
                                                let ally = players.find(pl => pl.id !== p.id && !pl.isDowned && pl.hp > 0);
                                                if (ally && Math.hypot(ally.x - boss.x, ally.y - boss.y) < 220) isFlankAmbush = true;
                                            }
                                            let slamDmg = 3.0 + (isFlankAmbush ? 1.0 : 0.0);
                                            if (isFlankAmbush && typeof battleAnnouncements !== 'undefined') {
                                                battleAnnouncements.push({ text: "«НЕОЖИДАННАЯ АТАКА +1!»", color: "#00e5ff", timer: 80 });
                                                triggerShake(14, 20);
                                            }
                                            tryDamageBoss(slamDmg, p);
                                            boss.state = "STUN";
                                            boss.stateTimer = 50;
                                            boss.vx = (p.facingRight ? 1 : -1) * 8;
                                            freezeFrames = 6;
                                            voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: true, isOrange: false, r: 85 });
                                        }
                                    }
                                } else {
                                    // Release X alone: One Crushing Strike (Сокрушительный удар на 2.5 урона)
                                    p.attackType = "CRUSHING_STRIKE";
                                    p.attackTimer = 22;
                                    playSound('slash');
                                    playSound('rockCrit');
                                    triggerShake(10, 16);
                                    triggerVibration('attack');
                                    let crushRange = 90;
                                    let crushBox = { x: p.facingRight ? p.x + p.width : p.x - crushRange, y: p.y - 15, width: crushRange, height: p.height + 30 };
                                    if (rectIntersect(crushBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                                        let isFlankAmbush = false;
                                        if (typeof players !== 'undefined' && players.length > 1 && boss) {
                                            let ally = players.find(pl => pl.id !== p.id && !pl.isDowned && pl.hp > 0);
                                            if (ally && Math.hypot(ally.x - boss.x, ally.y - boss.y) < 220) isFlankAmbush = true;
                                        }
                                        let crushDmg = 2.5 + (isFlankAmbush ? 1.0 : 0.0);
                                        if (isFlankAmbush && typeof battleAnnouncements !== 'undefined') {
                                            battleAnnouncements.push({ text: "«НЕОЖИДАННАЯ АТАКА +1!»", color: "#00e5ff", timer: 80 });
                                            triggerShake(14, 20);
                                        }
                                        tryDamageBoss(crushDmg, p);
                                        boss.state = "STUN";
                                        boss.stateTimer = 45;
                                        boss.vx = (p.facingRight ? 1 : -1) * 10;
                                        freezeFrames = 6;
                                        voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: true, isOrange: false, r: 85 });
                                    }
                                }
                            } else {
                                p.concentrateReady = false;
                                p.concentrateTimer = 0;
                            }
                        }
                    } else if (nearRope) {
                        p.concentrateReady = false;
                        p.concentrateTimer = 0;
                    }
                }

                // Super Pogo Dive Collision with Boss
                if (p.attackType === "SUPER_POGO") {
                    let spBox = { x: p.x - 20, y: p.y + p.height - 5, width: p.width + 40, height: 50 };
                    if (rectIntersect(spBox, boss) && boss.invuln <= 0 && boss.state !== "TRANSITION" && !boss.state.startsWith("CINEMATIC") && boss.state !== "DEFEATED") {
                        let isFlankAmbush = false;
                        if (typeof players !== 'undefined' && players.length > 1 && boss) {
                            let ally = players.find(pl => pl.id !== p.id && !pl.isDowned && pl.hp > 0);
                            if (ally && Math.hypot(ally.x - boss.x, ally.y - boss.y) < 220) isFlankAmbush = true;
                        }
                        let pogoDmg = 3.0 + (isFlankAmbush ? 1.0 : 0.0);
                        if (isFlankAmbush && typeof battleAnnouncements !== 'undefined') {
                            battleAnnouncements.push({ text: "«НЕОЖИДАННАЯ АТАКА +1!»", color: "#00e5ff", timer: 80 });
                            triggerShake(16, 22);
                        }
                        tryDamageBoss(pogoDmg, p);
                        boss.state = "STUN";
                        boss.stateTimer = 60; // 1s stun
                        boss.vx = 0; boss.vy = 0;
                        p.vy = -15;
                        p.jumps = 1;
                        p.airDashed = false;
                        p.attackType = "NORMAL";
                        playSound('rockCrit');
                        playSound('parry');
                        triggerShake(12, 18);
                        freezeFrames = 8;
                        voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: true, isOrange: false, r: 90 });
                    }
                    if (onFloor || onPlatform) {
                        p.attackType = "NORMAL";
                    }
                }

                let swordHitbox = null;
                let nearRopeForAttack = (p.type === 'WATER_ROPE' && p.ropeActive && p.ropeA && p.ropeB && distToSegment({ x: p.x + p.width/2, y: p.y + p.height/2 }, p.ropeA, p.ropeB) < 95);

                let canAttackNow = kAttack && !p.prevAttackKey && p.attackCooldown <= 0 && p.lightCharge === 0 && !p.isRopeSliding && !nearRopeForAttack && !p.holdingBossRope;
                if (canAttackNow) {
                    let doUnarmedPunch = false;
                    if (isStoryEnergyActive()) {
                        let isDemonDagger = (p.type === 'WATER' && p.stance === 'DEMON');
                        let atkEnergyCost = (p.type === 'EARTH') ? 0.75 : ((p.type === 'AIR') ? 4.0 : 1.5);
                        let canUseWeapon = isDemonDagger || (hasStoryActiveWeapon(p) && (p.energy ?? 100) >= atkEnergyCost);
                        if (!isDemonDagger && p.lightWeaponActive && usesSolidLightWeapon(p) && (p.energy ?? 100) < atkEnergyCost) {
                            p.lightWeaponActive = false;
                            p.weaponDissolveTimer = 14;
                        }
                        if (canUseWeapon) {
                            p.isUnarmedStrike = false;
                            spendStoryEnergy(p, atkEnergyCost);
                        } else {
                            p.isUnarmedStrike = true;
                            doUnarmedPunch = true;
                        }
                    } else {
                        p.isUnarmedStrike = false;
                    }

                    if (doUnarmedPunch) {
                        // Bare-handed close-quarters punch (0% energy, 0.33 dmg, +1 heal point!)
                        p.attackTimer = 9;
                        p.attackCooldown = 16;
                        playSound('step');
                        triggerVibration('attack');
                        let isUpAtk = kUp && !kDown;
                        if (isUpAtk) {
                            p.attackType = "UP";
                            swordHitbox = { x: p.x - 6, y: p.y - 26, width: p.width + 12, height: 30 };
                        } else if (kDown && !onFloor) {
                            p.attackType = "DOWN";
                            swordHitbox = { x: p.x - 8, y: p.y + p.height - 6, width: p.width + 16, height: 32 };
                        } else {
                            p.attackType = "NORMAL";
                            swordHitbox = { x: p.facingRight ? p.x + p.width - 4 : p.x - 28, y: p.y + 8, width: 32, height: 22 };
                        }
                    } else if (p.type === 'AIR') {
                        p.attackTimer = 12;
                        p.attackCooldown = 70; 
                        playSound('throw'); 
                        let facing = p.facingRight ? 1 : -1;
                        let vx = facing * 15;
                        let vy = 0;
                        if (kUp && !kDown) {
                            vy = -12;
                            vx = facing * 9;
                        } else if (kDown && !onFloor) {
                            vy = 12;
                            vx = facing * 9;
                        } else {
                            let tx = null, ty = null;
                            if (typeof window !== 'undefined' && window.isStoryMode) {
                                if (typeof storyState !== 'undefined' && storyState.inTrials && typeof getNearestStoryTrialTarget === 'function') {
                                    let tgt = getNearestStoryTrialTarget(p);
                                    if (tgt) { tx = tgt.x; ty = tgt.y; }
                                } else if (typeof window.getNearestStoryEnemyForAim === 'function') {
                                    let tgt = window.getNearestStoryEnemyForAim(p.x + p.width / 2, p.y + p.height / 2);
                                    if (tgt) { tx = tgt.x; ty = tgt.y; }
                                }
                            } else if (typeof boss !== 'undefined' && boss && boss.x > -1000) {
                                tx = boss.x + boss.width / 2;
                                ty = boss.y + boss.height / 2;
                            }
                            if (tx !== null && ty !== null) {
                                p.facingRight = (tx > p.x);
                                let dx = tx - (p.x + p.width/2);
                                let dy = ty - (p.y + p.height/2);
                                let dist = Math.hypot(dx, dy) || 1;
                                vx = (dx / dist) * 15;
                                vy = (dy / dist) * 15;
                            }
                        }
                        airTraps.push({ x: p.x + p.width/2, y: p.y + p.height/2, vx: vx, vy: vy, pId: p.id });
                        // Point-blank razor wind gust: Air ALWAYS repels and hits enemies touching him!
                        swordHitbox = { x: p.facingRight ? p.x : p.x - 45, y: p.y - 10, width: p.width + 45, height: p.height + 20 };
                        p.attackType = "NORMAL";
                    } else {
                        p.attackTimer = 12; 
                        let cdBase = (p.type === 'STAMINA' && p.weaponMode === 'BLUE') ? 14 : p.atkCdBase;
                        if (p.type === 'FIRE_HALBERD' && p.halberdBuffTimer > 0) cdBase = 28;
                        p.attackCooldown = cdBase; 
                        playSound('slash'); 
                        triggerVibration('attack');
                        
                        // Удар Воды в состоянии Демона короче его обычной атаки (55 вместо 95)
                        let currentAtkRange = (p.type === 'WATER' && p.stance === 'DEMON') ? 55 : p.atkRange;
                        let isUpAtk = kUp && !kDown;
                        
                        if (isUpAtk) {
                            // Upward Attack (X + Up) for all heroes
                            p.attackType = "UP";
                            swordHitbox = { x: p.x - 15, y: p.y - currentAtkRange, width: p.width + 30, height: currentAtkRange + 15 };
                            applyPhysicsPushToLeaves(p.x + 15, p.y - 20, 6);
                        } else if (p.type === 'FIRE') {
                            if (kDown && !onFloor) { p.attackType = "DIVE"; p.vy = 15; p.vx = (p.facingRight ? 1 : -1) * 15; p.attackTimer = 20; swordHitbox = { x: p.facingRight ? p.x : p.x - 30, y: p.y + p.height, width: p.width + 30, height: 40 }; } 
                            else if (kDash) { p.attackType = "HEAVY"; p.attackTimer = 18; p.attackCooldown = 35; currentAtkRange += 15; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - currentAtkRange, y: p.y + 10, width: currentAtkRange, height: 20 }; } 
                            else { p.attackType = "NORMAL"; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - p.atkRange, y: p.y + 10, width: p.atkRange, height: 20 }; }
                        } else if (p.type === 'FIRE_HALBERD') {
                            if (kDown && !onFloor) { p.attackType = "DOWN"; swordHitbox = { x: p.x - 22, y: p.y + p.height - 8, width: 74, height: 140 }; applyPhysicsPushToLeaves(p.x + 15, p.y + 50, 6); }
                            else { p.attackType = "NORMAL"; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - 130, y: p.y + 5, width: 130, height: 30 }; applyPhysicsPushToLeaves(swordHitbox.x + 65, swordHitbox.y + 10, 5); }
                        } else if (p.type === 'WATER_ROPE') {
                            if (kDown && !onFloor) { p.attackType = "DOWN"; swordHitbox = { x: p.x - 18, y: p.y + p.height - 8, width: 60, height: 68 }; applyPhysicsPushToLeaves(p.x + 11, p.y + 38, 5); }
                            else { p.attackType = "NORMAL"; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - 58, y: p.y + 8, width: 58, height: 20 }; applyPhysicsPushToLeaves(swordHitbox.x + 29, swordHitbox.y + 10, 3); }
                        } else if (p.type === 'EARTH') {
                            if (kDown && !onFloor) { p.attackType = "DOWN"; swordHitbox = { x: p.x - 22, y: p.y + p.height - 8, width: 76, height: 68 }; applyPhysicsPushToLeaves(p.x + 15, p.y + 50, 6); }
                            else if (kDash) {
                                // Earth Hero: комбо X + C (разгон + удар: 1.25 урона, акробатический кувырок назад под 45°)
                                p.attackType = "EARTH_SPRINT_STRIKE"; 
                                p.attackTimer = 16; 
                                p.attackCooldown = 21; 
                                swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - (p.atkRange + 20), y: p.y + 5, width: p.atkRange + 20, height: 25 }; 
                                applyPhysicsPushToLeaves(swordHitbox.x + (p.atkRange + 20)/2, swordHitbox.y + 10, 8); 
                            }
                            else { p.attackType = "NORMAL"; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - p.atkRange, y: p.y + 10, width: p.atkRange, height: 20 }; applyPhysicsPushToLeaves(swordHitbox.x + p.atkRange/2, swordHitbox.y + 10, 4); }
                        } else {
                            if (kDown && !onFloor) { p.attackType = "DOWN"; swordHitbox = { x: p.x - 22, y: p.y + p.height - 8, width: 76, height: 68 }; applyPhysicsPushToLeaves(p.x + 15, p.y + 50, 6); } 
                            else { p.attackType = "NORMAL"; swordHitbox = { x: p.facingRight ? p.x + p.width : p.x - currentAtkRange, y: p.y + 10, width: currentAtkRange, height: 20 }; applyPhysicsPushToLeaves(swordHitbox.x + currentAtkRange/2, swordHitbox.y + 10, 4); }
                        }
                    }

                        // Tutorial targets hit check
                        if (typeof isTutorial !== 'undefined' && isTutorial && typeof tutorialTargets !== 'undefined') {
                            for (let ti = tutorialTargets.length - 1; ti >= 0; ti--) {
                                let trg = tutorialTargets[ti];
                                let trgBox = { x: trg.x - trg.r, y: trg.y - trg.r, width: trg.r * 2, height: trg.r * 2 };
                                if (rectIntersect(swordHitbox, trgBox)) {
                                    playSound('hitBoss');
                                    playSound('leaf');
                                    playSound('parry');
                                    triggerShake(4, 7);
                                    voidExplosions.push({ x: trg.x, y: trg.y, timer: 22, isWhite: false, isOrange: true, r: 35 });
                                    tutorialTargets.splice(ti, 1);
                                }
                            }
                        }

                        for(let i=airBlades.length-1; i>=0; i--) { 
                            let b = airBlades[i];
                            if (b.state === "SHOOT" && rectIntersect(swordHitbox, {x: b.x-10, y: b.y-10, width: 20, height: 20})) { 
                                b.vx = -b.vx * 1.5; b.vy = -b.vy * 1.5; b.deflected = 1; triggerVibration('clash'); triggerShake(2, 5); playSound('parry'); freezeFrames = 5;
                            } 
                        }
                        for(let i=blackDaggers.length-1; i>=0; i--) { 
                            let d = blackDaggers[i];
                            if (rectIntersect(swordHitbox, {x: d.x-10, y: d.y-10, width: 20, height: 20})) { 
                                d.vx = -d.vx * 1.5; d.vy = -d.vy * 1.5; d.deflected = 1; triggerVibration('clash'); triggerShake(2, 5); playSound('parry'); freezeFrames = 5;
                            } 
                        }

                        if (boss.state === "SA1_ACTIVE" && !boss.halfHpSeqActive) {
                            for (let ph of boss.sa1Arr) {
                                if (ph.active && ph.timer >= ph.startDelay && rectIntersect(swordHitbox, {x: ph.x - 15, y: ph.y - 25, width: 30, height: 50})) {
                                    if (ph.isReal) {
                                        triggerVibration('sa_hit'); triggerShake(10, 15); boss.hp -= 3; freezeFrames = 8;
                                        boss.state = "IDLE"; boss.color = "#e6c800"; boss.stateTimer = 30; boss.sa1Arr = []; boss.y = Math.min(ph.y, FLOOR - boss.height); boss.x = ph.x; break;
                                    }
                                }
                            }
                        } else {
                            let clashHappened = false;
                            if (boss.state === "LUNGE" && rectIntersect(swordHitbox, boss)) {
                                playSound('parry'); boss.state = "IDLE"; boss.color = "#e6c800"; boss.stateTimer = 30; boss.vx = boss.x < p.x ? -15 : 15; p.vx = boss.x < p.x ? 15 : -15; p.vy = -5; p.invuln = 30; boss.invuln = 10; clashFlash = {x: p.x + 15, y: p.y + 25, timer: 15}; clashHappened = true; applyPhysicsPushToLeaves(clashFlash.x, clashFlash.y, 20); triggerVibration('clash'); triggerShake(3, 5); freezeFrames = 6;
                            }

                            if (!clashHappened && rectIntersect(swordHitbox, boss)) {
                                // Calculate base damage multiplier for this hit
                                let dmgToDeal = p.dmgMulti;
                                let isFarHalberdHit = false;

                                if (p.type === 'FIRE_HALBERD') {
                                    let farBox;
                                    if (p.attackType === "UP") {
                                        farBox = { x: p.x - 15, y: p.y - 130, width: p.width + 30, height: 65 };
                                    } else if (p.attackType === "DOWN") {
                                        farBox = { x: p.x - 20, y: p.y + p.height + 55, width: 70, height: 75 };
                                    } else {
                                        farBox = { x: p.facingRight ? p.x + p.width + 65 : p.x - 130, y: p.y - 5, width: 65, height: 45 };
                                    }
                                    if (rectIntersect(farBox, boss)) {
                                        isFarHalberdHit = true;
                                        dmgToDeal = 1.5;
                                    } else {
                                        dmgToDeal = 1.0;
                                    }
                                    if (p.halberdBuffTimer > 0) dmgToDeal += 0.5;
                                    if (p.heatBladeTimer > 0) dmgToDeal += 1.25; // +1.25 Fire Wave damage when ignited!
                                } else if (p.type === 'WATER_ROPE') {
                                    if (p.attackType === "TIDAL_SURGE") dmgToDeal = 3.25;
                                    else if (p.attackType === "CRUSHING_STRIKE") dmgToDeal = 2.5;
                                    else if (p.attackType === "SUPER_POGO" || p.attackType === "GROUND_SLAM") dmgToDeal = 3.0;
                                    else if (p.attackType === "DOWN") dmgToDeal = 1.25;
                                    else dmgToDeal = 0.75;
                                }

                                
                                let isStory = (typeof window !== 'undefined' && window.isStoryMode);
                                let blueUnlocked = isStory && (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked);
                                let isPreBlueStory = isStory && !blueUnlocked;

                                let isTargetDemon = (typeof window.isDemonTarget === 'function')
                                    ? window.isDemonTarget(boss)
                                    : (boss && (boss.isDemon || boss.demonAura || (typeof storyState !== 'undefined' && storyState.inTrials)));

                                if (p.type === 'WATER') {
                                    if (p.stance === 'DEMON') {
                                        if (secretMode) dmgToDeal = 0.75;
                                        if (p.demonRageTimer > 0) dmgToDeal *= 1.25;
                                    } else if (isPreBlueStory) {
                                        dmgToDeal = 0.75;
                                    } else {
                                        dmgToDeal = isTargetDemon ? 1.2 : 1.0;
                                    }
                                } else if (p.type === 'AIR') {
                                    if (isPreBlueStory) {
                                        dmgToDeal = 0.75;
                                    } else {
                                        dmgToDeal = isTargetDemon ? 1.35 : 1.0;
                                    }
                                } else if (p.type === 'EARTH') {
                                    if (isPreBlueStory) {
                                        dmgToDeal = (p.attackType === "EARTH_SPRINT_STRIKE") ? 0.75 : 0.5;
                                    } else {
                                        if (p.attackType === "EARTH_SPRINT_STRIKE") {
                                            dmgToDeal = isTargetDemon ? 1.5 : 1.25;
                                        } else {
                                            dmgToDeal = isTargetDemon ? 1.0 : 0.75;
                                        }
                                    }
                                    let critChance = 0;
                                    if (sharedHeals >= 5) critChance = 0.15;
                                    else if (sharedHeals >= 4) critChance = 0.125;
                                    else if (sharedHeals >= 3) critChance = 0.10;
                                    else if (sharedHeals >= 2) critChance = 0.075;
                                    else if (sharedHeals >= 1) critChance = 0.05;

                                    if (p.hasLuckyCharm) critChance += 0.02; // +2% синергия от Талисмана удачи!

                                    if (Math.random() < critChance) {
                                        dmgToDeal *= 3; // *3 CRIT!
                                        playSound('rockCrit');
                                        triggerShake(12, 16);
                                        triggerVibration('sa_hit');
                                        freezeFrames = 8;
                                        voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: true, isOrange: false, r: 90 });
                                    }
                                }

                                if (tryDamageBoss(dmgToDeal, p)) {
                                    let recoilForce = 6; if (p.recoilResist) recoilForce /= 2;
                                    p.vx = p.facingRight ? -recoilForce : recoilForce;
                                    
                                    // Earth Hero X + C backflip combo (атака с уходом: отбилась и отлетела от босса)
                                    if (p.type === 'EARTH' && p.attackType === "EARTH_SPRINT_STRIKE") {
                                        let facing = p.facingRight ? 1 : -1;
                                        p.vx = -facing * 12;
                                        p.vy = -9;
                                        p.jumps = 1;
                                        p.earthFlipTimer = 18;
                                        p.earthFlipDir = -facing;
                                        p.invuln = Math.max(p.invuln || 0, 18);
                                        playSound('bladeSpin');
                                        playSound('parry');
                                        triggerShake(6, 12);
                                        voidExplosions.push({
                                            x: p.x + (p.facingRight ? 35 : -10),
                                            y: p.y + 20,
                                            timer: 16,
                                            isWhite: true,
                                            isOrange: false,
                                            r: 45
                                        });
                                        applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 16);
                                    }
                                    
                                    // FIRE_HALBERD combo and vampiric heal
                                    if (p.type === 'FIRE_HALBERD') {
                                        if (p.heatBladeTimer > 0) {
                                            // Ignite Fire Wave: +2 combo count towards boss burn and fire wave shockwave
                                            p.halberdCombos = (p.halberdCombos || 0) + 2;
                                            p.halberdComboTimer = 180;
                                            voidExplosions.push({
                                                x: p.facingRight ? p.x + p.width + 60 : p.x - 60,
                                                y: p.y + 15,
                                                timer: 20,
                                                isWhite: false,
                                                isOrange: true,
                                                r: 75
                                            });
                                            playSound('heatIgnite');
                                            if (p.halberdCombos >= 3) {
                                                p.halberdCombos = 0;
                                                boss.bossBurnTimer = 180;
                                                boss.bossBurnTicks = 3;
                                                playSound('heatIgnite');
                                                triggerShake(8, 14);
                                                voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: false, isOrange: true, r: 85 });
                                            }
                                        } else if (isFarHalberdHit) {
                                            p.halberdCombos = (p.halberdCombos || 0) + 1;
                                            p.halberdComboTimer = 180; // 3 sec window
                                            if (p.halberdCombos >= 3) {
                                                p.halberdCombos = 0;
                                                boss.bossBurnTimer = 180;
                                                boss.bossBurnTicks = 3;
                                                playSound('heatIgnite');
                                                triggerShake(8, 14);
                                                voidExplosions.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, timer: 20, isWhite: false, isOrange: true, r: 85 });
                                            }
                                        }
                                        if (p.halberdVampiricReady) {
                                            p.halberdVampiricReady = false;
                                            p.hp = Math.min(p.maxHp, p.hp + 1.0);
                                            playSound('heal');
                                            voidExplosions.push({ x: p.x + p.width/2, y: p.y + p.height/2, timer: 15, isWhite: true, isOrange: true, r: 40 });
                                        }
                                    }

                                    // 4G Stamina vs Combo logic
                                    if (p.type === 'STAMINA') { 
                                        if (p.weaponMode === 'PINK') {
                                            if (p.stamina >= 1) p.stamina -= 1; 
                                            else { let wasH = p.isHealing; takeDamage(p, 0.5, true, true); if (wasH) triggerVibration('heal_interrupt'); else triggerVibration('damage'); }
                                        } else {
                                            // Blue combo tracking (3 hits in succession)
                                            p.comboHits = (p.comboHits || 0) + 1;
                                            p.comboTimer = 50;
                                            if (p.comboHits >= 3) {
                                                p.comboHits = 0;
                                                playSound('bladeSpin');
                                                triggerShake(10, 16);
                                                triggerVibration('sa_hit');
                                                freezeFrames = 6;
                                                let flurryBox = { x: p.x - 120, y: p.y - 100, width: 270, height: 250 };
                                                if (rectIntersect(flurryBox, boss)) { tryDamageBoss(3.5, p); }
                                                for (let i = airBlades.length - 1; i >= 0; i--) {
                                                    if (rectIntersect(flurryBox, { x: airBlades[i].x - 10, y: airBlades[i].y - 10, width: 20, height: 20 })) airBlades.splice(i, 1);
                                                }
                                                for (let i = blackDaggers.length - 1; i >= 0; i--) {
                                                    if (rectIntersect(flurryBox, { x: blackDaggers[i].x - 10, y: blackDaggers[i].y - 10, width: 20, height: 20 })) blackDaggers.splice(i, 1);
                                                }
                                                voidExplosions.push({ x: p.x + 15, y: p.y + 25, timer: 20, isWhite: true, isOrange: false, r: 120 });
                                            }
                                        }
                                    }

                                    // Water Demon delayed bleed & purple HP vampirism
                                    if (p.type === 'WATER' && p.stance === 'DEMON') {
                                        p.purpleHp = Math.min(6, p.purpleHp + 0.25);
                                        p.delayedBleedArr.push({ timer: 30, dmg: 0.75 });
                                    }

                                    // Fire Heat Blade burn stack
                                    if (p.type === 'FIRE' && p.heatBladeTimer > 0) {
                                        p.heatHitCount = (p.heatHitCount || 0) + 1;
                                        if (p.heatHitCount >= 3) {
                                            p.heatHitCount = 0;
                                            boss.bossBurnTimer = 180;
                                            boss.bossBurnTicks = 3;
                                            playSound('heatIgnite');
                                        }
                                    }

                                    if (p.attackType === "DOWN" || p.attackType === "DIVE") {
                                        let bHitY = (boss.y > -200) ? (boss.y + 15) : (p.y + p.height);
                                        triggerPlayerPogoBounce(p, bHitY);
                                        if (boss.state === "WIND_FLY") {
                                            boss.vy = 2; // Прерываем бесконечный взлёт босса вверх, отдавая отдачу вниз
                                            boss.stateTimer = Math.min(boss.stateTimer, 5);
                                        }
                                    }
                                }
                            }
                        }

                        for (let ph of phantoms) {
                            if (p.attackType === "DOWN" && rectIntersect(swordHitbox, ph)) {
                                triggerPlayerPogoBounce(p, ph.y + 10);
                            }
                        }

                        // --- SILKSONG SPIKE POGO & MOVING SPIKE BALL POGO ---
                        if (swordHitbox && (p.attackType === "DOWN" || p.attackType === "DIVE" || p.attackType === "SUPER_POGO")) {
                            // 1. Static Spike Pits
                            if (typeof STORY_SPIKES !== 'undefined') {
                                for (let sp of STORY_SPIKES) {
                                    let spBox = { x: sp.x - 8, y: sp.y - 10, width: sp.w + 16, height: sp.h + 20 };
                                    if (rectIntersect(swordHitbox, spBox)) {
                                        triggerPlayerPogoBounce(p, sp.y + 4, true);
                                        break;
                                    }
                                }
                            }
                            // 2. Moving Rail Spike Balls (Room 4)
                            if (window.isStoryMode && typeof storyState !== 'undefined' && storyState.currentRoom === 4) {
                                let balls = [
                                    { x: 4650, y: storyState.mireRailSpikeBall1Y || 3480, r: 24 },
                                    { x: 4220, y: storyState.mireRailSpikeBall2Y || 3300, r: 24 }
                                ];
                                for (let b of balls) {
                                    let bBox = { x: b.x - b.r - 8, y: b.y - b.r - 8, width: (b.r + 8) * 2, height: (b.r + 8) * 2 };
                                    if (rectIntersect(swordHitbox, bBox)) {
                                        triggerPlayerPogoBounce(p, b.y, true);
                                        if (typeof playSound === 'function') {
                                            playSound('parry');
                                            playSound('clash');
                                        }
                                        if (typeof triggerShake === 'function') triggerShake(6, 12);
                                        if (typeof voidExplosions !== 'undefined') {
                                            voidExplosions.push({ x: b.x, y: b.y, timer: 14, isWhite: true, r: 35 });
                                        }
                                        break;
                                    }
                                }
                            }
                        }

                        // Interactive Grass Slicing & Water Slashes
                        if (typeof checkStoryGrassSlashHitbox === 'function' && swordHitbox) {
                            checkStoryGrassSlashHitbox(swordHitbox, p);
                        }
                        if (typeof checkStoryWaterAttackHitbox === 'function' && swordHitbox) {
                            checkStoryWaterAttackHitbox(swordHitbox, p);
                        }

                        if (typeof window !== 'undefined' && window.isStoryMode && typeof checkStoryTrialHitbox === 'function' && swordHitbox) {
                            checkStoryTrialHitbox(swordHitbox, p);
                        }
                    }
                p.prevAttackKey = rawAttack;
                if (p.type === 'FIRE') p.prevDashKey = kDash;
                if (!p.isRopeSliding) {
                    let grav = (p.badges && p.badges.includes('bracelet')) ? (currentGravity * 1.07) : currentGravity;
                    p.vy = Math.min(18, p.vy + grav);
                }
                if (p.badges && p.badges.includes('feather') && kJump && p.vy > 1.2 && !onFloor && !onPlatform && !onWall) {
                    p.vy = 1.2;
                    if (Math.random() < 0.2) applyPhysicsPushToLeaves(p.x + 15, p.y + p.height, 2);
                }
                let maxWallSlide = globalWindMode === "DOWN" ? 8 : 2; 
                if (onWall && p.vy > maxWallSlide) p.vy = maxWallSlide; 
            }
        }

        if (p.bleedTimer > 0) { p.bleedTimer--; if (p.bleedTimer <= 0) { let wasH = p.isHealing; takeDamage(p, 0.5, true); if(wasH) triggerVibration('heal_interrupt'); else triggerVibration('damage'); } }
        // =========================================================================
        // AIRTIGHT SUB-STEPPED AXIS-SEPARATED SWEPT COLLISION (ZERO WALL-CLIPPING!)
        // =========================================================================
        let pw = p.width;
        let ph = p.height;
        if (p.ledgeMantleCooldown > 0) p.ledgeMantleCooldown--;

        if (p.ledgeMantle) {
            if (p.isDowned || p.hp <= 0 || p.tied) {
                p.ledgeMantle = null;
            } else {
                let m = p.ledgeMantle;
                m.frame++;
                let t = Math.min(1, m.frame / m.duration);
                if (t <= 0.55) {
                    let u = t / 0.55;
                    let easeY = 1 - (1 - u) * (1 - u);
                    p.x = m.startX + (m.endX - m.startX) * (u * 0.25);
                    p.y = m.startY + ((m.endY - 3) - m.startY) * easeY;
                } else {
                    let u = (t - 0.55) / 0.45;
                    let easeX = u * (2 - u);
                    p.x = m.startX + (m.endX - m.startX) * (0.25 + 0.75 * easeX);
                    p.y = (m.endY - 3) + 3 * u;
                }
                p.vx = 0;
                p.vy = 0;
                p.dashBurstTimer = 0;
                p.airDashed = false;
                p.facingRight = (m.dir > 0);
                if (m.frame >= m.duration) {
                    p.x = m.endX;
                    p.y = m.endY;
                    p.vx = m.dir * 1.2;
                    p.vy = 0;
                    p.onGround = true;
                    onPlatform = true;
                    p.jumps = 0;
                    p.airDashed = false;
                    p.ledgeMantle = null;
                    p.ledgeMantleCooldown = 10;
                    if (typeof playSound === 'function') playSound('step');
                    if (typeof stepPuffs !== 'undefined') {
                        stepPuffs.push({ x: p.x + pw / 2, y: p.y + ph - 1, vx: -m.dir * 1.2, vy: -0.6, r: 3.5, alpha: 0.65 });
                    }
                }
            }
        } else if (typeof platforms !== 'undefined' && platforms.length > 0) {
            // 1. Horizontal X-axis sweep in <= 4px sub-steps (stops tunneling through even thin 12px walls on dash!)
            let totalDx = p.vx || 0;
            let stepsX = Math.max(1, Math.ceil(Math.abs(totalDx) / 4));
            let stepX = totalDx / stepsX;
            let hitSolidX = false;
            for (let sx = 0; sx < stepsX && !hitSolidX; sx++) {
                p.x += stepX;
                for (let plat of platforms) {
                    if (!plat || !plat.solid || plat.canJumpThrough) continue;
                    let platW = plat.w;
                    let platH = plat.h || 20;
                    if (p.x + pw > plat.x && p.x < plat.x + platW && p.y + ph > plat.y + 3 && p.y < plat.y + platH - 3) {
                        if (stepX > 0) {
                            p.x = plat.x - pw;
                            p.vx = 0;
                            if (p.dashTimer > 0) p.dashTimer = 0;
                            hitSolidX = true;
                            break;
                        } else if (stepX < 0) {
                            p.x = plat.x + platW;
                            p.vx = 0;
                            if (p.dashTimer > 0) p.dashTimer = 0;
                            hitSolidX = true;
                            break;
                        } else {
                            let penL = (p.x + pw) - plat.x;
                            let penR = (plat.x + platW) - p.x;
                            if (penL < penR) { p.x = plat.x - pw; if (p.vx > 0) p.vx = 0; }
                            else { p.x = plat.x + platW; if (p.vx < 0) p.vx = 0; }
                        }
                    }
                }
            }

            // 2. Vertical Y-axis sweep in <= 4px sub-steps
            let totalDy = p.vy || 0;
            let stepsY = Math.max(1, Math.ceil(Math.abs(totalDy) / 4));
            let stepY = totalDy / stepsY;
            let hitSolidY = false;
            for (let sy = 0; sy < stepsY && !hitSolidY; sy++) {
                let subPrevY = p.y;
                p.y += stepY;
                for (let plat of platforms) {
                    if (!plat) continue;
                    let platW = plat.w;
                    let platH = plat.h || 20;
                    let isJumpThrough = plat.canJumpThrough || (!plat.solid && !plat.isWall && !plat.isCeiling);
                    if (isJumpThrough) {
                        if (stepY >= 0 && subPrevY + ph <= plat.y + 6 && p.y + ph >= plat.y && p.x + pw > plat.x + 1 && p.x < plat.x + platW - 1) {
                            p.y = plat.y - ph;
                            p.vy = 0;
                            p.onGround = true;
                            onPlatform = true;
                            if (typeof isPositionNearSpikes !== 'function' || !isPositionNearSpikes(plat.x + platW / 2 - pw / 2, plat.y - ph, pw, ph)) {
                                p.lastSafeX = plat.x + platW / 2 - pw / 2;
                                p.lastSafeY = plat.y - ph;
                            }
                            if (plat.num) p.highestPlatReached = Math.max(p.highestPlatReached || 1, plat.num);
                            hitSolidY = true;
                            break;
                        }
                        continue;
                    }
                    if (!plat.solid) continue;
                    if (p.x + pw > plat.x + 1 && p.x < plat.x + platW - 1 && p.y + ph > plat.y && p.y < plat.y + platH) {
                        if (stepY >= 0) {
                            p.y = plat.y - ph;
                            p.vy = 0;
                            p.onGround = true;
                            onPlatform = true;
                            if (typeof isPositionNearSpikes !== 'function' || !isPositionNearSpikes(plat.x + platW / 2 - pw / 2, plat.y - ph, pw, ph)) {
                                p.lastSafeX = plat.x + platW / 2 - pw / 2;
                                p.lastSafeY = plat.y - ph;
                            }
                            if (plat.num) p.highestPlatReached = Math.max(p.highestPlatReached || 1, plat.num);
                            hitSolidY = true;
                            break;
                        } else {
                            p.y = plat.y + platH;
                            p.vy = 2.0;
                            p.jumpHoldTimer = 99;
                            if (typeof playSound === 'function') playSound('step');
                            hitSolidY = true;
                            break;
                        }
                    }
                }
            }

            // 3. Final 3-pass Anti-Penetration Guard (handles teleports, moving rails, knockback)
            for (let pass = 0; pass < 3; pass++) {
                let anyFixed = false;
                for (let plat of platforms) {
                    if (!plat || !plat.solid || plat.canJumpThrough) continue;
                    let platW = plat.w;
                    let platH = plat.h || 20;
                    if (p.x + pw > plat.x && p.x < plat.x + platW && p.y + ph > plat.y && p.y < plat.y + platH) {
                        let penLeft = (p.x + pw) - plat.x;
                        let penRight = (plat.x + platW) - p.x;
                        let penTop = (p.y + ph) - plat.y;
                        let penBottom = (plat.y + platH) - p.y;
                        let minPen = Math.min(penLeft, penRight, penTop, penBottom);
                        if (minPen === penTop) {
                            p.y = plat.y - ph;
                            if (p.vy > 0) p.vy = 0;
                            p.onGround = true;
                            onPlatform = true;
                        } else if (minPen === penBottom) {
                            p.y = plat.y + platH;
                            if (p.vy < 0) p.vy = 2.0;
                        } else if (minPen === penLeft) {
                            p.x = plat.x - pw;
                            if (p.vx > 0) p.vx = 0;
                            if (p.dashTimer > 0) p.dashTimer = 0;
                        } else {
                            p.x = plat.x + platW;
                            if (p.vx < 0) p.vx = 0;
                            if (p.dashTimer > 0) p.dashTimer = 0;
                        }
                        anyFixed = true;
                    }
                }
                if (!anyFixed) break;
            }

            // 4. SILKSONG LEDGE GRAB & CLIMB-UP (MANTLE) ON PLATFORM/WALL LIPS
            if (!onFloor && !onPlatform && !p.onGround && !p.isDowned && !p.tied && !kDown && (p.ledgeMantleCooldown || 0) <= 0 && p.vy >= -12.5 && p.vy <= 9.0) {
                let wantDir = kRight ? 1 : (kLeft ? -1 : (Math.abs(p.vx) > 0.5 ? Math.sign(p.vx) : ((kJump || kUp) ? (p.facingRight ? 1 : -1) : 0)));
                if (wantDir !== 0) {
                    for (let plat of platforms) {
                        if (!plat || (plat.w || 0) < 14) continue;
                        if (plat.isMireHoleBlock && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked) continue;
                        let isJT = plat.canJumpThrough || (!plat.solid && !plat.isWall && !plat.isCeiling);
                        if (isJT && p.vy < -2.5) continue; // Don't grab semi-solid while rising through it
                        if (!isJT && !plat.solid) continue;

                        let nearLip = (wantDir === 1)
                            ? (p.x + pw >= plat.x - 10 && p.x + pw <= plat.x + 10)
                            : (p.x <= plat.x + plat.w + 10 && p.x >= plat.x + plat.w - 10);
                        if (!nearLip) continue;

                        // Generous vertical grab window: feet below lip, hands/head within 26px below top edge
                        if (p.y + ph <= plat.y + 3 || p.y > plat.y + 26 || p.y < plat.y - ph + 4) continue;

                        let endX = (wantDir === 1)
                            ? Math.min(plat.x + 4, plat.x + Math.max(0, plat.w - pw))
                            : Math.max(plat.x + plat.w - pw - 4, plat.x);
                        if (plat.w < pw) endX = plat.x + (plat.w - pw) / 2;
                        let endY = plat.y - ph;

                        // Strict anti-clip clearance check: landing box & vertical lift shaft must be clear of all solid blocks
                        let blocked = false;
                        let shaftTop = Math.min(p.y, endY) + 2;
                        let shaftH = Math.max(4, p.y - endY);
                        for (let other of platforms) {
                            if (!other || !other.solid || other.canJumpThrough) continue;
                            if (other.isMireHoleBlock && typeof storyState !== 'undefined' && storyState && storyState.mireLockUnlocked) continue;
                            let ow = other.w, oh = other.h || 20;
                            // Check landing footprint
                            if (endX + pw - 1 > other.x && endX + 1 < other.x + ow && endY + ph - 1 > other.y && endY + 1 < other.y + oh) {
                                blocked = true;
                                break;
                            }
                            // Check vertical headroom above current position
                            if (other !== plat && p.x + pw - 2 > other.x && p.x + 2 < other.x + ow && shaftTop + shaftH > other.y && shaftTop < other.y + oh) {
                                blocked = true;
                                break;
                            }
                        }
                        if (blocked) continue;

                        p.ledgeMantle = {
                            startX: p.x,
                            startY: p.y,
                            endX: endX,
                            endY: endY,
                            dir: wantDir,
                            frame: 0,
                            duration: 9
                        };
                        p.vx = 0;
                        p.vy = 0;
                        p.dashBurstTimer = 0;
                        p.airDashed = false;
                        p.facingRight = (wantDir === 1);
                        if (typeof playSound === 'function') playSound('step');
                        if (typeof stepPuffs !== 'undefined') {
                            let lipX = (wantDir === 1) ? plat.x : (plat.x + plat.w);
                            for (let k = 0; k < 4; k++) {
                                stepPuffs.push({
                                    x: lipX + (Math.random() - 0.5) * 6,
                                    y: plat.y + (Math.random() - 0.5) * 4,
                                    vx: -wantDir * (0.8 + Math.random() * 1.4),
                                    vy: -0.6 - Math.random() * 1.2,
                                    r: 2.5 + Math.random() * 2,
                                    alpha: 0.7
                                });
                            }
                        }
                        break;
                    }
                }
            }
        } else {
            p.x += p.vx;
            p.y += p.vy;
        }

        if (window.isFireBossMode) {
            let domeRx = 700;
            let domeRy = 480;
            let domeFloor = FLOOR || 520;
            let domeCenterX = 750;
            let minX = domeCenterX - domeRx + 15;
            let maxX = domeCenterX + domeRx - p.width - 15;
            if (p.x < minX) { p.x = minX; if (p.vx < 0) p.vx = 0; }
            if (p.x > maxX) { p.x = maxX; if (p.vx > 0) p.vx = 0; }
            let dx = Math.abs((p.x + p.width / 2) - domeCenterX);
            let normX = Math.min(0.999, dx / domeRx);
            let domeCeilY = domeFloor - domeRy * Math.sqrt(Math.max(0, 1 - normX * normX));
            if (p.y < domeCeilY) {
                p.y = domeCeilY;
                if (p.vy < 0) p.vy = 0;
            }
        } else if (window.isStoryMode) {
            if (p.y < -2000) { p.y = -2000; if (p.vy < 0) p.vy = 0; }
            let inTrials = (typeof storyState !== 'undefined' && storyState.inTrials) || (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active);
            if (inTrials) {
                if (p.x < 4810) { p.x = 4810; if (p.vx < 0) p.vx = 0; }
                let rightBound = (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared) ? (ARENA_W - p.width) : (6290 - p.width);
                if (p.x > rightBound) { p.x = rightBound; if (p.vx > 0) p.vx = 0; }
                // Fall into pit in Trials arena (Floor is at Y = 850)
                if (p.y > 1100 && p.invuln <= 0) {
                    damagePlayer(1, p, false, true); // 1 fall damage
                    p.x = p.lastSafeX || ((typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared) ? 6400 : 4960);
                    p.y = (p.lastSafeY || 800) - 10;
                    p.vx = 0;
                    p.vy = 0;
                    p.invuln = 60;
                }
            } else if (typeof storyState !== 'undefined' && storyState.currentRoom === 5) {
                if (p.x < 1450) { p.x = 1450; if (p.vx < 0) p.vx = 0; }
                if (p.x > 2390 - p.width) { p.x = 2390 - p.width; if (p.vx > 0) p.vx = 0; }
            } else {
                let storyMaxX = Math.max(ARENA_W, 8500);
                if (p.x < -480) { p.x = -480; if (p.vx < 0) p.vx = 0; }
                if (p.x > storyMaxX - p.width) { p.x = storyMaxX - p.width; if (p.vx > 0) p.vx = 0; }
                // Monolith Map vertical depth spans Y: -380..4930! Only respawn on true out-of-bounds abyss (Y > 5250)
                let inDropShaft = (p.x >= 2280 && p.x <= 2520 && p.y >= 1920 && p.y <= 2300) ||
                                  (typeof storyState !== 'undefined' && storyState.roomTransitioning);
                if (!inDropShaft && p.y > 5250) {
                    if (p.isAi) {
                        let lead = players.find(pl => !pl.isAi) || players[0];
                        if (lead) { p.x = lead.x; p.y = lead.y; p.vx = 0; p.vy = 0; }
                    } else {
                        if (typeof window !== 'undefined' && typeof window.handleStoryHazardDamage === 'function') {
                            window.handleStoryHazardDamage(p);
                        } else if (typeof handleStoryHazardDamage === 'function') {
                            handleStoryHazardDamage(p);
                        } else {
                            damagePlayer(1, p, false, true);
                            let fallbackX = (typeof storyState !== 'undefined' && storyState.currentRoom === 2) ? 1480 : 1350;
                            let fallbackY = (typeof storyState !== 'undefined' && storyState.currentRoom === 2) ? 3300 : 1940;
                            p.x = p.lastSafeX || fallbackX;
                            p.y = (p.lastSafeY || fallbackY) - 10;
                            p.vx = 0;
                            p.vy = 0;
                            p.invuln = 60;
                        }
                    }
                }
            }
        } else {
            let isClimbPhase = boss.state.startsWith("L_CLIMB") || boss.phase === 2.5;
            let ceilingLimit = isClimbPhase ? -2000 : (secretMode ? Math.max(35, FLOOR - 540) : 35);
            if (p.x < 0) p.x = 0; if (p.x > ARENA_W - p.width) p.x = ARENA_W - p.width;
        }

        // v90.0: Custom Map Playtest Hazards & Pogo Handling
        if (window.isCustomMapTest && window.customHazards && window.customHazards.length > 0) {
            for (let hz of window.customHazards) {
                if (p.x + p.width > hz.x && p.x < hz.x + hz.w && p.y + p.height > hz.y && p.y < hz.y + hz.h) {
                    if (p.vy > 0 && (p.attackTimer > 0) && (p.isDownSlashing || (typeof keys !== 'undefined' && (keys['ArrowDown'] || keys['KeyS'])))) {
                        // Crisp Pogo Bounce!
                        p.vy = -10.5;
                        p.jumps = 0;
                        p.canAirDash = true;
                        p.dashCooldown = 0;
                        p.lastSpikePogoTimer = 14;
                        if (typeof playSound === 'function') playSound('parry');
                        if (typeof triggerShake === 'function') triggerShake(4, 6);
                    } else if (!p.invuln || p.invuln <= 0) {
                        damagePlayer(1, p, false, true);
                        p.x = p.lastSafeX || 100;
                        p.y = (p.lastSafeY || 400) - 10;
                        p.vx = 0;
                        p.vy = 0;
                        p.invuln = 60;
                    }
                }
            }
        }
        if (Math.abs(p.vx) > 0 && (onFloor || onPlatform) && !boss.state.startsWith("CINEMATIC")) applyPhysicsPushToLeaves(p.x + 15, p.y + 25, 1);
        let isGrounded = (onFloor || onPlatform || (!window.isStoryMode && p.y + p.height >= FLOOR - 2));
        p.onGround = isGrounded;
        if (isGrounded && Math.abs(p.vx) > 0.3 && !boss.state.startsWith("CINEMATIC") && !p.isDowned) {
            p.walkDist = (p.walkDist || 0) + Math.abs(p.vx);
            p.stepCounter = (p.stepCounter || 0) + Math.abs(p.vx);
            if (p.stepCounter >= 18) {
                p.stepCounter = 0;
                playSound('step');
                if (typeof stepPuffs !== 'undefined') {
                    let puffDir = p.vx > 0 ? -1 : 1;
                    stepPuffs.push({
                        x: p.x + p.width / 2 + puffDir * 6,
                        y: p.y + p.height - 1,
                        vx: puffDir * (0.3 + Math.random() * 0.4),
                        vy: -(0.25 + Math.random() * 0.3),
                        r: 2.8 + Math.random() * 1.5,
                        alpha: 0.55
                    });
                }
            }
        }
        if (p.invuln > 0) p.invuln--;
    }

    for (let p of players) { 
        if (p.type === 'STAMINA' || Object.values(p.abilities).includes('charge')) { 
            for (let i = p.chargeProjectiles.length - 1; i >= 0; i--) { 
                let cp = p.chargeProjectiles[i]; cp.x += cp.vx; 
                if (cp.x < 0 || cp.x > ARENA_W) { p.chargeProjectiles.splice(i, 1); continue; } 
                if (rectIntersect({x: cp.x-10, y: cp.y-10, width: 20, height: 20}, boss)) { 
                    if (tryDamageBoss(cp.dmg, p)) { p.chargeProjectiles.splice(i, 1); } 
                } 
            } 
        } 
    }
}

// --- EXCLUSIVE BANANA SKIN RENDERING ---
function drawBananaBody(p, bodyColor, cloakColor) {
    let cx = p.x + p.width / 2;
    let cy = p.y + p.height / 2;
    let runSpeed = Math.abs(p.vx);
    let tilt = (p.facingRight ? 1 : -1) * (runSpeed * 0.04) + (p.vy * 0.015);
    if (p.isDashing) tilt = (p.facingRight ? 1 : -1) * 0.35;

    let w = p.width * 0.95;
    let h = p.height * 0.95;
    let hw = w / 2;
    let hh = h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(p.facingRight ? 1 : -1, 1);
    ctx.rotate(tilt);

    // 1. Banana Body Silhouette
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(hw * 0.3, -hh * 0.85);
    // Outer back curve
    ctx.bezierCurveTo(-hw * 0.3, -hh * 0.8, -hw * 1.15, -hh * 0.3, -hw * 1.15, 0);
    ctx.bezierCurveTo(-hw * 1.15, hh * 0.3, -hw * 0.3, hh * 0.8, hw * 0.35, hh * 0.88);
    // Bottom tip curve
    ctx.lineTo(hw * 0.38, hh * 0.92);
    ctx.lineTo(hw * 0.32, hh * 0.95);
    // Inner belly curve
    ctx.bezierCurveTo(-hw * 0.05, hh * 0.6, -hw * 0.2, hh * 0.2, -hw * 0.2, 0);
    ctx.bezierCurveTo(-hw * 0.2, -hh * 0.2, -hw * 0.05, -hh * 0.6, hw * 0.3, -hh * 0.85);
    ctx.closePath();
    ctx.fill();

    // Outline
    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 2. Peel Facet Ribs (рёбра банана для 3D объёма)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(hw * 0.15, -hh * 0.75);
    ctx.bezierCurveTo(-hw * 0.5, -hh * 0.4, -hw * 0.65, 0, -hw * 0.65, 0);
    ctx.bezierCurveTo(-hw * 0.65, hh * 0.2, -hw * 0.45, hh * 0.5, hw * 0.15, hh * 0.8);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hw * 0.05, -hh * 0.7);
    ctx.bezierCurveTo(-hw * 0.7, -hh * 0.4, -hw * 0.95, 0, -hw * 0.95, 0);
    ctx.bezierCurveTo(-hw * 0.95, hh * 0.2, -hw * 0.65, hh * 0.5, hw * 0.05, hh * 0.75);
    ctx.stroke();

    // 3. Banana Stem (стебель на макушке)
    ctx.fillStyle = "#3e2714";
    ctx.beginPath();
    ctx.moveTo(hw * 0.22, -hh * 0.85);
    ctx.lineTo(hw * 0.12, -hh * 1.05);
    ctx.lineTo(hw * 0.28, -hh * 1.08);
    ctx.lineTo(hw * 0.36, -hh * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#6d542d";
    ctx.beginPath();
    ctx.ellipse(hw * 0.2, -hh * 1.06, 2.5, 1.5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // 4. Banana Bottom Tip (тёмный кончик банана)
    ctx.fillStyle = "#2d1b0d";
    ctx.beginPath();
    ctx.arc(hw * 0.35, hh * 0.92, 3, 0, Math.PI * 2);
    ctx.fill();

    // 5. Heroic Ninja Headband
    ctx.fillStyle = cloakColor;
    ctx.beginPath();
    ctx.ellipse(-hw * 0.22, -hh * 0.32, hw * 0.55, 4.5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    let wave = Math.sin(Date.now() / 90) * 3;
    ctx.strokeStyle = cloakColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.75, -hh * 0.32);
    ctx.quadraticCurveTo(-hw * 1.1, -hh * 0.28 + wave, -hw * 1.35, -hh * 0.22 + wave * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-hw * 0.75, -hh * 0.30);
    ctx.quadraticCurveTo(-hw * 1.05, -hh * 0.22 - wave, -hw * 1.25, -hh * 0.12 - wave * 1.2);
    ctx.stroke();

    // 6. Expressive Eyes
    if (p.invuln > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.15, -hh * 0.34);
        ctx.lineTo(-hw * 0.05, -hh * 0.31);
        ctx.lineTo(-hw * 0.15, -hh * 0.28);
        ctx.stroke();
    } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-hw * 0.12, -hh * 0.31, 4.5, 5, 0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(-hw * 0.07, -hh * 0.31, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-hw * 0.09, -hh * 0.34, 1.2, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// --- EXCLUSIVE BLUE GNOME SKIN HAT RENDERING ---
function drawGnomeHat(p) {
    ctx.save();
    let runSpeed = Math.abs(p.vx);
    let hDir = p.facingRight ? 1 : -1;
    let headX = p.facingRight ? p.x + 11 : p.x + 19;
    let headY = p.y + 5;

    // Hat bending physics based on velocity and direction
    let lagX = -p.vx * 1.5;
    let lagY = -p.vy * 0.8;
    let flutter = Math.sin(Date.now() / 110) * (2 + runSpeed * 0.8);
    let tipX = headX + (hDir * -6) + lagX + flutter;
    let tipY = p.y - 20 + lagY;

    // Base of triangular cap
    let baseL_X = headX - 10;
    let baseL_Y = headY;
    let baseR_X = headX + 10;
    let baseR_Y = headY;

    // 1. Triangular Gnome Cone Hat (Rich Gnome Blue)
    ctx.fillStyle = "#1e40af"; // Deep vibrant blue
    ctx.beginPath();
    ctx.moveTo(baseL_X, baseL_Y);
    ctx.quadraticCurveTo(headX - 5 + lagX * 0.3, headY - 11, tipX, tipY);
    ctx.quadraticCurveTo(headX + 5 + lagX * 0.3, headY - 11, baseR_X, baseR_Y);
    ctx.closePath();
    ctx.fill();

    // 2. 3D shading on back half
    ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
    ctx.beginPath();
    let midBaseX = headX + (hDir * -2);
    ctx.moveTo(baseL_X, baseL_Y);
    ctx.quadraticCurveTo(headX - 5 + lagX * 0.3, headY - 11, tipX, tipY);
    ctx.lineTo(midBaseX, baseL_Y);
    ctx.closePath();
    ctx.fill();

    // 3. Crisp outline
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(baseL_X, baseL_Y);
    ctx.quadraticCurveTo(headX - 5 + lagX * 0.3, headY - 11, tipX, tipY);
    ctx.quadraticCurveTo(headX + 5 + lagX * 0.3, headY - 11, baseR_X, baseR_Y);
    ctx.stroke();

    // 4. Folded cloth rim / brim at base of hat
    ctx.fillStyle = "#38bdf8"; // Bright sky-blue rim
    ctx.beginPath();
    ctx.ellipse(headX, headY, 11, 3.5, (hDir * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 5. Cute fluffy pom-pom / bell on the tip of the triangle
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
}

// ==========================================
// DETAILED VECTOR WEAPON MODELS (Silksong & Hollow Knight Style)
// ==========================================

// 1. Water Hero's Ancient Needle-Sword (Стальной Игловидный Меч)
function drawDetailedSword(ctx, x, y, angle, len = 28, isDemon = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    let bladeLen = len;
    let bladeW = 4.8;
    let guardW = 11;
    let hiltLen = 7.5;
    let pommelR = 2.4;

    let edgeGlow   = isDemon ? "#d946ef" : "#38bdf8";
    let edgeShadow = isDemon ? "#701a75" : "#0284c7";
    let steelLight = isDemon ? "#475569" : "#f8fafc";
    let steelMid   = isDemon ? "#334155" : "#cbd5e1";
    let steelDark  = isDemon ? "#0f172a" : "#475569";

    // 1. Pommel with Embedded Gem
    ctx.fillStyle = isDemon ? "#a855f7" : "#0284c7";
    ctx.beginPath();
    ctx.arc(-hiltLen - 1, 0, pommelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Gem highlight core
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-hiltLen - 1.5, -0.6, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // 2. Leather Wrapped Grip
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-hiltLen, -1.5, hiltLen, 3);
    // Wire wrap rings
    ctx.strokeStyle = isDemon ? "#c084fc" : "#94a3b8";
    ctx.lineWidth = 0.9;
    for (let gx = -hiltLen + 2; gx < 0; gx += 2) {
        ctx.beginPath();
        ctx.moveTo(gx, -1.5);
        ctx.lineTo(gx - 0.5, 1.5);
        ctx.stroke();
    }

    // 3. Forged Crossguard with swept quillons
    ctx.fillStyle = isDemon ? "#3b0764" : "#1e293b";
    ctx.strokeStyle = isDemon ? "#c084fc" : "#94a3b8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -guardW / 2);
    ctx.quadraticCurveTo(1.5, 0, 0, guardW / 2);
    ctx.lineTo(2.2, guardW / 2 - 1.5);
    ctx.quadraticCurveTo(3.2, 0, 2.2, -guardW / 2 + 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Guard runic gem
    ctx.fillStyle = edgeGlow;
    ctx.beginPath();
    ctx.arc(1.5, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // 4. Double-beveled 3D Steel Blade
    // Top reflective facet
    ctx.fillStyle = steelLight;
    ctx.beginPath();
    ctx.moveTo(2.2, 0);
    ctx.lineTo(2.2, -bladeW / 2);
    ctx.lineTo(bladeLen - 4, -bladeW * 0.3);
    ctx.lineTo(bladeLen, 0);
    ctx.closePath();
    ctx.fill();

    // Bottom shadow facet
    ctx.fillStyle = steelDark;
    ctx.beginPath();
    ctx.moveTo(2.2, 0);
    ctx.lineTo(2.2, bladeW / 2);
    ctx.lineTo(bladeLen - 4, bladeW * 0.3);
    ctx.lineTo(bladeLen, 0);
    ctx.closePath();
    ctx.fill();

    // Blade ridge line
    ctx.strokeStyle = steelMid;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Central Fuller with Runic Shimmer
    ctx.strokeStyle = edgeGlow;
    ctx.lineWidth = 1.1;
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(3.5, 0);
    ctx.lineTo(bladeLen - 5, 0);
    ctx.stroke();

    ctx.restore();
}

// 2. Earth Hero's Twin Hunting Daggers (Изогнутые боевые клыки)
function drawDetailedDagger(ctx, x, y, angle, len = 20, glowColor = "#22c55e") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    let dLen = len;
    let dW = 4.2;
    let hiltLen = 6.5;

    // 1. Pommel Ring (Кольцевое навершие)
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-hiltLen - 2, 0, 2.2, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Cord-wrapped Hilt
    ctx.fillStyle = "#14532d";
    ctx.fillRect(-hiltLen, -1.4, hiltLen, 2.8);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 0.8;
    for (let gx = -hiltLen + 2; gx < 0; gx += 2) {
        ctx.beginPath();
        ctx.moveTo(gx, -1.4);
        ctx.lineTo(gx, 1.4);
        ctx.stroke();
    }

    // 3. Compact Guard with parrying quillon
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(0, -dW - 1);
    ctx.lineTo(2, -dW * 0.5);
    ctx.lineTo(2, dW * 0.5);
    ctx.lineTo(0, dW + 1);
    ctx.lineTo(-1, 0);
    ctx.closePath();
    ctx.fill();

    // 4. Curved Hunting Blade with spine parrying notch
    // Spine face (Темная грань обуха с зубцом)
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.moveTo(2, -dW * 0.5);
    ctx.lineTo(dLen * 0.35, -dW * 0.7);
    ctx.lineTo(dLen * 0.45, -dW * 0.3); // Hook notch
    ctx.lineTo(dLen * 0.55, -dW * 0.6);
    ctx.lineTo(dLen, 0);
    ctx.lineTo(2, 0);
    ctx.closePath();
    ctx.fill();

    // Razor belly face (Светлая острая грань)
    ctx.fillStyle = "#86efac";
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(2, dW * 0.5);
    ctx.quadraticCurveTo(dLen * 0.6, dW * 0.85, dLen, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing Razor Edge
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.2;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(2, dW * 0.5);
    ctx.quadraticCurveTo(dLen * 0.6, dW * 0.85, dLen, 0);
    ctx.stroke();

    ctx.restore();
}

// 3. Legendary Dagger of Light (Кинжал Света)
function drawDetailedLightDagger(ctx, x, y, angle, chargeProg = 1.0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    let dLen = 22 + chargeProg * 6;
    let dW = 4.8 + chargeProg * 2;
    let hiltLen = 7;

    // Prismatic Light Halo
    let pulse = Math.sin(Date.now() * 0.01) * 0.2 + 0.8;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12 * pulse;

    // Sacred Hilt of pure light
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-hiltLen, -1.4, hiltLen, 2.8);

    // Radiant Crossguard
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -dW - 2);
    ctx.lineTo(2.5, 0);
    ctx.lineTo(0, dW + 2);
    ctx.stroke();

    // Crystalline Light Blade (Facet 1: White brilliant crystal)
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(dLen * 0.3, -dW * 0.6);
    ctx.lineTo(dLen, 0);
    ctx.closePath();
    ctx.fill();

    // Crystalline Light Blade (Facet 2: Cyan prism crystal)
    ctx.fillStyle = "rgba(186, 230, 253, 0.9)";
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(dLen * 0.3, dW * 0.6);
    ctx.lineTo(dLen, 0);
    ctx.closePath();
    ctx.fill();

    // Brilliant Photon Spine Core
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(dLen - 2, 0);
    ctx.stroke();

    // Orbiting sacred light particles
    if (chargeProg > 0.3) {
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 3; i++) {
            let sparkOff = ((Date.now() * 0.04 + i * 8) % dLen);
            let sparkY = Math.sin(Date.now() * 0.01 + i) * 3;
            ctx.beginPath();
            ctx.arc(sparkOff, sparkY, 1.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.restore();
}

// 4. Fire Hero's Ember Rapier (Огненная Рапира)
function drawDetailedRapier(ctx, x, y, angle, len = 34, isHeat = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    let hiltLen = 8;
    let rLen = len;

    // Swept Pommel
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(-hiltLen - 1, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Grip
    ctx.fillStyle = "#451a03";
    ctx.fillRect(-hiltLen, -1.2, hiltLen, 2.4);

    // Swept Bell Guard (Витая чашеобразная гарда)
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-2, 0, 5.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 5.5);
    ctx.quadraticCurveTo(-hiltLen * 0.6, 6, -hiltLen, 1);
    ctx.stroke();

    // Slender Stiletto / Rapier Blade (Тонкий граненый клинок)
    let bladeColor = isHeat ? "#ff4400" : "#f1f5f9";
    ctx.fillStyle = bladeColor;
    ctx.beginPath();
    ctx.moveTo(0, -1.4);
    ctx.lineTo(rLen, 0);
    ctx.lineTo(0, 1.4);
    ctx.closePath();
    ctx.fill();

    // Glowing core
    let glow = isHeat ? "#ffaa00" : "#ffffff";
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1;
    ctx.shadowColor = glow;
    ctx.shadowBlur = isHeat ? 8 : 4;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(rLen, 0);
    ctx.stroke();

    ctx.restore();
}

// 5. Fire Halberd (Алебарда Ярости)
function drawDetailedHalberd(ctx, x, y, angle, poleLen = 48) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    let tailLen = poleLen * 0.35;
    let headLen = poleLen * 0.65;

    // Hardwood Ash Shaft
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-tailLen, 0);
    ctx.lineTo(headLen, 0);
    ctx.stroke();

    // Steel Collars / Langets
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(headLen - 12, -2, 10, 4);
    ctx.fillRect(-tailLen + 2, -2, 4, 4);

    // Spear Point (Копейное острие)
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.moveTo(headLen, -2);
    ctx.lineTo(headLen + 14, 0);
    ctx.lineTo(headLen, 2);
    ctx.closePath();
    ctx.fill();

    // Crescent Axe Blade (Секира)
    ctx.fillStyle = "#ea580c";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(headLen - 10, -2);
    ctx.bezierCurveTo(headLen - 8, -12, headLen + 6, -12, headLen + 8, -3);
    ctx.quadraticCurveTo(headLen, -5, headLen - 10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rear Piercing Hook
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(headLen - 8, 2);
    ctx.lineTo(headLen - 4, 8);
    ctx.lineTo(headLen - 2, 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// --- SOLID-LIGHT & DEMON WEAPON RENDERERS (Story Mode Post-Blue Power) ---
function drawSolidLightSword(ctx, x, y, angle, len = 28, glowColor = "#38bdf8") {
    let shimmer = 0.78 + 0.22 * Math.sin(Date.now() * 0.009);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Pure condensed light diamond focus at grip (no metal hilt/crossguard!)
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 11 * shimmer;
    ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(1, -3.2);
    ctx.lineTo(4.5, 0);
    ctx.lineTo(1, 3.2);
    ctx.closePath();
    ctx.fill();

    // Translucent faceted solid-light blade
    ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(4, -3.4);
    ctx.lineTo(len - 5, -2.0);
    ctx.lineTo(len, 0);
    ctx.lineTo(len - 5, 2.0);
    ctx.lineTo(4, 3.4);
    ctx.closePath();
    ctx.fill();

    // Luminous edge outline
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Brilliant pure-white crystal core
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(len - 1.5, 0);
    ctx.stroke();
    ctx.restore();
}

// Earth Hero's Twin Short Fast Solid-Light Daggers (distinct compact faceted emerald blades)
function drawSolidLightDagger(ctx, x, y, angle, len = 14, glowColor = "#4ade80") {
    let shimmer = 0.8 + 0.2 * Math.sin(Date.now() * 0.012);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10 * shimmer;

    // Tiny emerald light focus ring at palm
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-2.5, 0, 2.0, 0, Math.PI * 2);
    ctx.stroke();

    // Short, sleek curved solid-light fang blade
    ctx.fillStyle = "rgba(74, 222, 128, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, -1.8);
    ctx.quadraticCurveTo(len * 0.55, -3.2, len, -0.4);
    ctx.quadraticCurveTo(len * 0.55, 2.4, 0, 1.8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Crisp mint-white razor core
    ctx.strokeStyle = "#f0fdf4";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.quadraticCurveTo(len * 0.5, -0.6, len - 1, -0.3);
    ctx.stroke();
    ctx.restore();
}

// Water Hero in Demon Form: Curved Violet Demonic Dagger
function drawDemonDagger(ctx, x, y, angle, len = 18) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.shadowColor = "#d946ef";
    ctx.shadowBlur = 11;

    // Dark violet hilt nub
    ctx.strokeStyle = "#701a75";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(1, 0);
    ctx.stroke();

    // Wicked curved demonic blade
    ctx.fillStyle = "rgba(192, 132, 252, 0.72)";
    ctx.strokeStyle = "#d946ef";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(1, -2.2);
    ctx.quadraticCurveTo(len * 0.55, -4.4, len, -1.5);
    ctx.quadraticCurveTo(len * 0.58, 1.8, 1, 2.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#fae8ff";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(2, -0.3);
    ctx.quadraticCurveTo(len * 0.55, -2.0, len - 1, -1.3);
    ctx.stroke();
    ctx.restore();
}

// --- ARTICULATED STICKMAN HERO SYSTEM (v73) ---
function drawStickmanWeaponStrike(p, shX, shY, facing, atkProg, patternColor, bodyColor) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = bodyColor;

    // Bare-handed close-quarters punch (when weapon is put away / 0 energy after Blue Power)
    if (p.isUnarmedStrike) {
        let punchReach = 8 + Math.sin(atkProg * Math.PI) * 12;
        let handX = shX + facing * punchReach;
        let handY = shY + 2;
        if (p.attackType === 'UP') {
            handX = shX + facing * 3;
            handY = shY - 8 - Math.sin(atkProg * Math.PI) * 10;
        } else if (p.attackType === 'DOWN') {
            handX = shX + facing * 3;
            handY = shY + 10 + Math.sin(atkProg * Math.PI) * 8;
        }
        // Rear guard arm
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX - facing * 5, shY + 5);
        ctx.stroke();
        // Front punching arm
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();
        ctx.restore();
        return;
    }

    let wMode = getStoryHeroWeaponVisualMode(p);

    if (p.type === 'FIRE') {
        // Fire Rapier Thrust (Fencer lunge)
        let thrustReach = 10 + Math.sin(atkProg * Math.PI) * 14;
        let elX = shX + facing * (6 + thrustReach * 0.4);
        let elY = shY + 2;
        let handX = shX + facing * (12 + thrustReach);
        let handY = shY + 2;

        // Rear arm raised for balance
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX - facing * 8, shY - 6);
        ctx.lineTo(shX - facing * 12, shY - 12);
        ctx.stroke();

        // Front arm thrusting forward
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(elX, elY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        drawDetailedRapier(ctx, handX, handY, facing > 0 ? 0 : Math.PI, 34, p.heatBladeTimer > 0);

    } else if (p.type === 'AIR') {
        // Air Hero: Кидает ветряные ловушки с грузиками! Меча у него нет!
        let throwAng = -Math.PI * 0.35 + atkProg * Math.PI * 0.65;
        let armReach = 16 + Math.sin(atkProg * Math.PI) * 4;
        let elX = shX + facing * Math.cos(throwAng - 0.2) * (armReach * 0.55);
        let elY = shY + Math.sin(throwAng - 0.2) * (armReach * 0.55);
        let handX = shX + facing * Math.cos(throwAng) * armReach;
        let handY = shY + Math.sin(throwAng) * armReach;

        // Front Arm
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(elX, elY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        // Spinning Wind Trap Orb / Vortex released from hand
        ctx.save();
        let trapDist = atkProg * 28;
        let trapX = handX + facing * trapDist;
        let trapY = handY + (atkProg * 4) - 2;
        ctx.translate(trapX, trapY);
        let spin = Date.now() * 0.02 + atkProg * 8;
        ctx.rotate(spin);
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(7, 7);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fillStyle = "#ffdd00";
        ctx.shadowColor = "#ffdd00";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();

    } else if (p.type === 'EARTH') {
        // Earth Hero: 2 short fast daggers (Trial/Arena = physical hunting daggers; Post-Blue = twin short solid-light daggers)
        let isFirstStrike = atkProg < 0.5;
        let subProg = isFirstStrike ? (atkProg * 2) : ((atkProg - 0.5) * 2);

        // Arm 1 (First dagger slash)
        let ang1 = -0.4 + (isFirstStrike ? subProg * 0.9 : 0.9);
        let h1X = shX + facing * (12 + Math.cos(ang1) * 8);
        let h1Y = shY + 2 + Math.sin(ang1) * 12;
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX + facing * 6, shY - 2);
        ctx.lineTo(h1X, h1Y);
        ctx.stroke();

        let d1Ang = facing > 0 ? ang1 : (Math.PI - ang1);
        if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
            drawDetailedDagger(ctx, h1X, h1Y, d1Ang, 20, "#22c55e");
        } else if (wMode === 'SOLID_LIGHT') {
            drawSolidLightDagger(ctx, h1X, h1Y, d1Ang, 15, "#4ade80");
        }

        // Arm 2 (Second dagger follow-up slash)
        let ang2 = 0.5 - (isFirstStrike ? 0 : subProg * 0.9);
        let h2X = shX + facing * (10 + Math.cos(ang2) * 8);
        let h2Y = shY + 6 + Math.sin(ang2) * 10;
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX + facing * 5, shY + 4);
        ctx.lineTo(h2X, h2Y);
        ctx.stroke();

        let d2Ang = facing > 0 ? ang2 : (Math.PI - ang2);
        if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
            drawDetailedDagger(ctx, h2X, h2Y, d2Ang, 18, "#4ade80");
        } else if (wMode === 'SOLID_LIGHT') {
            drawSolidLightDagger(ctx, h2X, h2Y, d2Ang, 13.5, "#86efac");
        }

    } else if (p.type === 'FIRE_HALBERD') {
        // Fire Halberd: Two-handed polearm sweep
        let spinAng = atkProg * Math.PI * 2;
        let h1X = shX + facing * 6, h1Y = shY + 2;
        let h2X = shX + facing * 14, h2Y = shY;

        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(h1X, h1Y);
        ctx.moveTo(shX, shY);
        ctx.lineTo(h2X, h2Y);
        ctx.stroke();

        drawDetailedHalberd(ctx, h2X, h2Y, spinAng, 48);

    } else if (p.type === 'WATER_ROPE') {
        // Water Rope: Harpoon Thrust / Cast
        let castX = shX + facing * (12 + Math.sin(atkProg * Math.PI) * 16);
        let castY = shY + 4;
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX + facing * 6, shY);
        ctx.lineTo(castX, castY);
        ctx.stroke();

        // Harpoon Barbed Head
        ctx.fillStyle = "#00f0ff";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        let hTipX = castX + facing * 24;
        ctx.beginPath();
        ctx.moveTo(castX, castY);
        ctx.lineTo(hTipX, castY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(hTipX + facing * 6, castY);
        ctx.lineTo(hTipX - facing * 4, castY - 4);
        ctx.lineTo(hTipX - facing * 2, castY);
        ctx.lineTo(hTipX - facing * 4, castY + 4);
        ctx.closePath();
        ctx.fill();

    } else if (p.type === 'STAMINA') {
        // Stamina Hero: Whip or Pink Blade
        if (p.weaponMode === 'PINK') {
            let slashProg = Math.sin(atkProg * Math.PI);
            let hX = shX + facing * (10 + slashProg * 14);
            let hY = shY + (atkProg - 0.5) * 14;

            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(shX + facing * 6, shY);
            ctx.lineTo(hX, hY);
            ctx.stroke();

            // Pink curved sickle blade
            ctx.strokeStyle = "#ff0088";
            ctx.lineWidth = 3;
            ctx.shadowColor = "#ff0077";
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(hX, hY, 14, -Math.PI * 0.4, Math.PI * 0.4);
            ctx.stroke();
        } else {
            // Whip lash
            let hX = shX + facing * 12;
            let hY = shY + 2;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(hX, hY);
            ctx.stroke();

            // Undulating energy whip
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(hX, hY);
            let wEnd = hX + facing * (24 + Math.sin(atkProg * Math.PI) * 20);
            let wMidY = hY + Math.sin(atkProg * Math.PI * 3) * 6;
            ctx.quadraticCurveTo(hX + facing * 12, wMidY, wEnd, hY);
            ctx.stroke();
        }

    } else {
        // Water Hero (Default) or Light Dagger Slash
        if (p.attackType === "LIGHT") {
            // Light Dagger Radiant Slash
            let swingAng = -Math.PI * 0.35 + atkProg * Math.PI * 0.7;
            let handX = shX + facing * Math.cos(swingAng) * 14;
            let handY = shY + Math.sin(swingAng) * 14;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(handX, handY);
            ctx.stroke();

            let dAng = facing > 0 ? swingAng : (Math.PI - swingAng);
            drawDetailedLightDagger(ctx, handX, handY, dAng, 1.0);

        } else if (p.attackType === "DOWN" || p.attackType === "DIVE" || p.attackType === "SUPER_POGO") {
            // Downward Pogo / Plunge Attack
            let handX = shX + facing * 4;
            let handY = shY + 12 + atkProg * 6;

            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(handX, handY);
            ctx.stroke();

            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedSword(ctx, handX, handY, Math.PI * 0.5, 30, (p.stance === 'DEMON'));
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightSword(ctx, handX, handY, Math.PI * 0.5, 29, "#38bdf8");
            } else if (wMode === 'DEMON_DAGGER') {
                drawDemonDagger(ctx, handX, handY, Math.PI * 0.5, 19);
            }

        } else {
            // Horizontal / Upward Sword Slash (Меч Воды)
            let swingAng = -Math.PI * 0.4 + atkProg * Math.PI * 0.75;
            let armReach = 14;
            let elX = shX + facing * Math.cos(swingAng - 0.2) * (armReach * 0.55);
            let elY = shY + Math.sin(swingAng - 0.2) * (armReach * 0.55);
            let handX = shX + facing * Math.cos(swingAng) * armReach;
            let handY = shY + Math.sin(swingAng) * armReach;

            // Front arm swinging
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(elX, elY);
            ctx.lineTo(handX, handY);
            ctx.stroke();

            let sAng = facing > 0 ? swingAng : (Math.PI - swingAng);
            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedSword(ctx, handX, handY, sAng, 30, (p.stance === 'DEMON'));
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightSword(ctx, handX, handY, sAng, 29, "#38bdf8");
            } else if (wMode === 'DEMON_DAGGER') {
                drawDemonDagger(ctx, handX, handY, sAng, 19);
            }
        }
    }

    ctx.restore();
}

function drawStickmanIdleArms(p, shX, shY, facing, bodyColor, patternColor) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = bodyColor;

    let isMoving = (p.onGround || p.y + p.height >= FLOOR - 3) && Math.abs(p.vx) > 0.3;
    let walkPhase = (p.walkDist || 0) * 0.22;
    let armSwing = -Math.sin(walkPhase) * 6.5;
    let breath = Math.sin(Date.now() / 300) * 0.8;
    let wMode = getStoryHeroWeaponVisualMode(p);

    if (p.isDashing) {
        // Ninja dash: arms swept back
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(shX - facing * 10, shY + 5);
        ctx.lineTo(shX - facing * 18, shY + 7);
        ctx.stroke();

        // Weapon trailing behind during dash
        if (p.type === 'EARTH') {
            let dAng = facing > 0 ? Math.PI * 0.9 : Math.PI * 0.1;
            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedDagger(ctx, shX - facing * 18, shY + 7, dAng, 18, "#22c55e");
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightDagger(ctx, shX - facing * 18, shY + 6, dAng, 14, "#4ade80");
                drawSolidLightDagger(ctx, shX - facing * 14, shY + 10, dAng, 13, "#86efac");
            }
        } else if (p.type !== 'AIR') {
            let swordAng = facing > 0 ? Math.PI * 0.85 : Math.PI * 0.15;
            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedSword(ctx, shX - facing * 18, shY + 7, swordAng, 26, (p.stance === 'DEMON'));
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightSword(ctx, shX - facing * 18, shY + 7, swordAng, 26, "#38bdf8");
            } else if (wMode === 'DEMON_DAGGER') {
                drawDemonDagger(ctx, shX - facing * 18, shY + 7, swordAng, 17);
            }
        }

    } else if (p.lightCharge > 0) {
        // Charging the Dagger of Light (Кинжал Света)
        let req = (typeof boss !== 'undefined' && boss && boss.state === "VOID_SINK_STUN") ? 15 : 60;
        let prog = Math.min(1, p.lightCharge / req);
        let handX = shX + facing * 8, handY = shY - 10 - prog * 4;

        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        let dAng = facing > 0 ? -Math.PI * 0.25 : -Math.PI * 0.75;
        drawDetailedLightDagger(ctx, handX, handY, dAng, prog);

    } else if (p.type === 'FIRE' && p.isParrying) {
        // Parry ready stance: rapier held forward
        let handX = shX + facing * 10, handY = shY;
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        drawDetailedRapier(ctx, handX, handY, facing > 0 ? -0.15 : Math.PI + 0.15, 32, p.heatBladeTimer > 0);

    } else if (p.type === 'EARTH') {
        // Earth Hero: agile combat guard (Trial/Arena = 2 hunting daggers; Post-Blue = 2 short solid-light daggers; Unarmed = empty hands)
        let h1X = shX + facing * 8, h1Y = shY + 6 + breath;
        let h2X = shX - facing * 5, h2Y = shY + 7 + breath;
        ctx.beginPath(); ctx.moveTo(shX, shY); ctx.lineTo(h1X, h1Y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(shX, shY); ctx.lineTo(h2X, h2Y); ctx.stroke();

        if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
            drawDetailedDagger(ctx, h1X, h1Y, facing > 0 ? 0.35 : Math.PI - 0.35, 18, "#22c55e");
            drawDetailedDagger(ctx, h2X, h2Y, facing > 0 ? -Math.PI * 0.75 : -Math.PI * 0.25, 16, "#4ade80");
        } else if (wMode === 'SOLID_LIGHT') {
            drawSolidLightDagger(ctx, h1X, h1Y, facing > 0 ? 0.28 : Math.PI - 0.28, 14, "#4ade80");
            drawSolidLightDagger(ctx, h2X, h2Y, facing > 0 ? -Math.PI * 0.78 : -Math.PI * 0.22, 13, "#86efac");
        }

    } else if (p.type === 'FIRE') {
        // Fire Hero: holds rapier forward in fencing guard
        let handX = shX + facing * 8, handY = shY + 6 + (isMoving ? armSwing * 0.6 : breath);
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        let rAng = facing > 0 ? (0.2 + (isMoving ? armSwing * 0.03 : 0)) : (Math.PI - 0.2 - (isMoving ? armSwing * 0.03 : 0));
        drawDetailedRapier(ctx, handX, handY, rAng, 30, p.heatBladeTimer > 0);

    } else if (p.type === 'FIRE_HALBERD') {
        // Fire Halberd: holds polearm upright across shoulder
        let handX = shX + facing * 7, handY = shY + 6 + (isMoving ? armSwing * 0.6 : breath);
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        let hAng = facing > 0 ? -0.55 : Math.PI + 0.55;
        drawDetailedHalberd(ctx, handX, handY, hAng, 42);

    } else if (p.type === 'AIR') {
        // Air Hero: ninja posture with empty hand ready to throw traps
        let handX = shX + facing * 6, handY = shY + 8 + (isMoving ? armSwing : breath);
        ctx.beginPath();
        ctx.moveTo(shX, shY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

    } else {
        // Water Hero (Default):
        // - Arena / Active Trial: detailed steel sword
        // - Story Post-Blue Power (weapon active): radiant solid-light sword
        // - Story Demon form: curved violet demonic dagger
        // - Story Unarmed (before Trial, or weapon put away after Blue Power): clean empty hands!
        if (isMoving) {
            let handX = shX + facing * 8 + armSwing * 1.4;
            let handY = shY + 11;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(shX + facing * 4 + armSwing, shY + 6);
            ctx.lineTo(handX, handY);
            ctx.stroke();

            let runSwordAng = facing > 0 ? (0.35 + armSwing * 0.04) : (Math.PI - 0.35 - armSwing * 0.04);
            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedSword(ctx, handX, handY, runSwordAng, 26, (p.stance === 'DEMON'));
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightSword(ctx, handX, handY, runSwordAng, 27, "#38bdf8");
            } else if (wMode === 'DEMON_DAGGER') {
                drawDemonDagger(ctx, handX, handY, runSwordAng, 17);
            }
        } else {
            let handX = shX + facing * 7;
            let handY = shY + 9 + breath;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(shX + facing * 4, shY + 5 + breath);
            ctx.lineTo(handX, handY);
            ctx.stroke();

            let idleSwordAng = facing > 0 ? (0.42 + breath * 0.03) : (Math.PI - 0.42 - breath * 0.03);
            if (wMode === 'TRIAL' || wMode === 'CLASSIC') {
                drawDetailedSword(ctx, handX, handY, idleSwordAng, 28, (p.stance === 'DEMON'));
            } else if (wMode === 'SOLID_LIGHT') {
                drawSolidLightSword(ctx, handX, handY, idleSwordAng, 28, "#38bdf8");
            } else if (wMode === 'DEMON_DAGGER') {
                drawDemonDagger(ctx, handX, handY, idleSwordAng, 18);
            }
        }
    }

    ctx.restore();
}

function drawStickmanBody(p, bodyColor, cloakColor, patternColor) {
    if (p.bananaSkin) {
        drawBananaBody(p, bodyColor, cloakColor);
        return;
    }

    ctx.save();
    let facing = p.facingRight ? 1 : -1;
    let cx = p.x + p.width / 2;
    let cy = p.y + p.height / 2;

    // Акробатический кувырок назад Земли (X + C комбо)
    if (p.earthFlipTimer > 0) {
        let flipProg = 1 - (p.earthFlipTimer / 18);
        let rot = (p.earthFlipDir || -facing) * flipProg * Math.PI * 2;
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.translate(-cx, -cy);
    }
    // Прыжок на шесте/алебарде Огненной Алебарды
    else if (p.halberdVaultTimer > 0) {
        let vaultProg = 1 - (p.halberdVaultTimer / 24);
        let rot = facing * (vaultProg * Math.PI - Math.PI * 0.25);
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.translate(-cx, -cy);
    }

    let isGrounded = !!(p.onGround || (p.y + p.height >= FLOOR - 3));
    let isDash = !!p.isDashing;
    let isAir = !isGrounded && !isDash;
    let isMoving = isGrounded && !isDash && Math.abs(p.vx) > 0.3;
    let isAtk = p.attackTimer > 0;
    let atkProg = isAtk ? (1 - p.attackTimer / 12) : 0;

    let walkPhase = (p.walkDist || 0) * 0.22;
    let stepDip = isMoving ? Math.abs(Math.sin(walkPhase)) * 2.5 : 0;
    let sprintLean = isMoving ? facing * 3.5 : 0;

    // Head
    let headR = 7;
    let headOffX = isDash ? facing * 8 : (sprintLean + (isAtk ? facing * 3 : 0));
    let headOffY = isDash ? 6 : (stepDip + (isMoving ? 0 : Math.sin(Date.now() / 60) * 0.5));
    let headX = cx + headOffX;
    let headY = p.y + 11 + headOffY;

    // Neck & Pelvis
    let neckX = headX - facing * 1;
    let neckY = headY + headR;
    let pelvisX = isDash ? (cx - facing * 6) : (cx - (isMoving ? facing * 1.5 : 0));
    let pelvisY = isDash ? (p.y + 32) : (p.y + 31 + stepDip);

    // Legs
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isDash) {
        // Dashing: front leg bent, rear leg trailing
        let fKneeX = cx + facing * 8, fKneeY = pelvisY + 7;
        let fFootX = cx + facing * 14, fFootY = pelvisY + 16;
        let bKneeX = cx - facing * 12, bKneeY = pelvisY + 6;
        let bFootX = cx - facing * 20, bFootY = pelvisY + 14;

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(bKneeX, bKneeY);
        ctx.lineTo(bFootX, bFootY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(fKneeX, fKneeY);
        ctx.lineTo(fFootX, fFootY);
        ctx.stroke();
    } else if (isAir) {
        // Airborne: tucked knees
        let fKneeX = cx + facing * 6, fKneeY = pelvisY + 7;
        let fFootX = cx + facing * 5, fFootY = pelvisY + 17;
        let bKneeX = cx - facing * 5, bKneeY = pelvisY + 6;
        let bFootX = cx - facing * 3, bFootY = pelvisY + 16;

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(bKneeX, bKneeY);
        ctx.lineTo(bFootX, bFootY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(fKneeX, fKneeY);
        ctx.lineTo(fFootX, fFootY);
        ctx.stroke();
    } else if (isMoving) {
        // Expressive step animation with knee lifting, heel strike, and foot sole
        let s1 = Math.sin(walkPhase);
        let s2 = Math.sin(walkPhase + Math.PI);
        let c1 = Math.cos(walkPhase);
        let c2 = Math.cos(walkPhase + Math.PI);

        // Leg 1 (Front phase)
        let kneeLift1 = Math.max(0, -c1) * 7;
        let footLift1 = Math.max(0, -s1) * 6;
        let k1X = pelvisX + facing * (s1 * 9);
        let k1Y = pelvisY + 9 - kneeLift1;
        let f1X = pelvisX + facing * (s1 * 14);
        let f1Y = (p.y + p.height) - footLift1;

        // Leg 2 (Rear phase)
        let kneeLift2 = Math.max(0, -c2) * 7;
        let footLift2 = Math.max(0, -s2) * 6;
        let k2X = pelvisX + facing * (s2 * 9);
        let k2Y = pelvisY + 9 - kneeLift2;
        let f2X = pelvisX + facing * (s2 * 14);
        let f2Y = (p.y + p.height) - footLift2;

        // Draw rear leg first (depth)
        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(k2X, k2Y);
        ctx.lineTo(f2X, f2Y);
        ctx.lineTo(f2X + facing * (footLift2 > 1 ? 2 : 6), f2Y);
        ctx.stroke();

        // Draw front leg
        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(k1X, k1Y);
        ctx.lineTo(f1X, f1Y);
        ctx.lineTo(f1X + facing * (footLift1 > 1 ? 2 : 6), f1Y);
        ctx.stroke();
    } else {
        // Idle grounded stance
        let breath = Math.sin(Date.now() / 300) * 0.8;
        let k1X = pelvisX - 3, k1Y = pelvisY + 9 + breath;
        let f1X = pelvisX - 5, f1Y = p.y + p.height;
        let k2X = pelvisX + 4, k2Y = pelvisY + 9 + breath;
        let f2X = pelvisX + 6, f2Y = p.y + p.height;

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(k1X, k1Y);
        ctx.lineTo(f1X, f1Y);
        ctx.lineTo(f1X - facing * 3, f1Y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pelvisX, pelvisY);
        ctx.lineTo(k2X, k2Y);
        ctx.lineTo(f2X, f2Y);
        ctx.lineTo(f2X + facing * 4, f2Y);
        ctx.stroke();
    }

    // Spine
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(neckX, neckY);
    ctx.lineTo(pelvisX, pelvisY);
    ctx.stroke();

    // Shoulders
    let shX = neckX;
    let shY = neckY + 2;

    // Arms & Weapon (Attack or Idle)
    if (isAtk) {
        drawStickmanWeaponStrike(p, shX, shY, facing, atkProg, patternColor, bodyColor);
    } else {
        drawStickmanIdleArms(p, shX, shY, facing, bodyColor, patternColor);
    }

    // Head
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(headX, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ninja Visor / Glowing Eye Slit
    ctx.strokeStyle = patternColor;
    ctx.lineWidth = 2;
    ctx.shadowColor = patternColor;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(headX + facing * 0.5, headY - 0.5);
    ctx.lineTo(headX + facing * 5.5, headY - 0.5);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.restore();
}

function drawPlayer(p) {
    if (p && p.isAi && p.isWispMode && !p.isDowned) return;
    if (p.isDowned) {
        ctx.save(); 
        ctx.translate(p.x + 15, p.y + 50); 
        ctx.rotate(Math.PI / 2); 
        ctx.fillStyle = "rgba(179, 89, 89, 0.6)"; 
        ctx.fillRect(-15, -50, 30, 50); 
        ctx.restore();
        ctx.fillStyle = "red"; 
        ctx.font = "bold 15px Arial"; 
        ctx.textAlign = "center"; 
        ctx.fillText(Math.ceil(p.downedTimer / 60) + " сек", p.x + 15, p.y - 10); 

        // Подсказка [A] при подходе любого живого союзника с > 0.5 HP
        if (typeof players !== 'undefined') {
            let rescuer = players.find(pl => pl.id !== p.id && !pl.isDowned && pl.hp > 0.5 && Math.hypot((pl.x + pl.width / 2) - (p.x + p.width / 2), (pl.y + pl.height / 2) - (p.y + p.height / 2)) <= 75);
            if (rescuer) {
                let costStr = (rescuer.hp > 1.0) ? "1 HP" : "0.5 HP";
                ctx.save();
                ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
                ctx.strokeStyle = "#4ade80";
                ctx.lineWidth = 1.8;
                let bw = 220, bh = 26;
                let bx = p.x + 15 - bw / 2, by = p.y - 46;
                ctx.fillRect(bx, by, bw, bh);
                ctx.strokeRect(bx, by, bw, bh);
                ctx.fillStyle = "#4ade80";
                ctx.font = "bold 12px Arial";
                ctx.textAlign = "center";
                ctx.fillText(`[A] Лечение: Воскресить (-${costStr})`, p.x + 15, by + 17);
                ctx.restore();
            }
        }
        ctx.textAlign = "left";
        return; 
    }
    if (p.hp <= 0) return;

    let hasSquash = (p.squashX && p.squashX !== 1) || (p.squashY && p.squashY !== 1);
    if (hasSquash) {
        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height);
        ctx.scale(p.squashX, p.squashY);
        ctx.translate(-(p.x + p.width / 2), -(p.y + p.height));
    }

    if (p.lightCharge > 0) { 
        let req = (boss.state === "VOID_SINK_STUN") ? 15 : 60;
        let prog = Math.min(1, p.lightCharge / req);
        ctx.save();
        ctx.beginPath(); 
        ctx.arc(p.x + 15, p.y + 25, 25 + prog * 15, 0, Math.PI * 2); 
        ctx.fillStyle = `rgba(0, 229, 255, ${0.15 + prog * 0.35})`; 
        ctx.fill(); 
        ctx.strokeStyle = (prog >= 1) ? "#ffffff" : "#00ffff";
        ctx.lineWidth = 2 + prog * 2.5;
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 10 + prog * 15;
        ctx.stroke();
        ctx.restore();
    }

    if (p.isDashing) { 
        ctx.shadowColor = (p.type === 'WATER' && p.stance === 'DEMON') ? "#9900ff" : p.color; 
        ctx.shadowBlur = 20; 
    }

    // Demon rage purple aura
    if (p.demonRageTimer > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(180, 0, 255, 0.6)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x + 15, p.y + 25, 32 + Math.sin(Date.now() / 60) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // Lucky Charm / Earth Dodge golden flash
    if (p.dodgeFlashTimer > 0) {
        p.dodgeFlashTimer--;
        ctx.save();
        ctx.fillStyle = `rgba(255, 230, 100, ${p.dodgeFlashTimer / 16})`;
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(p.x + 15, p.y + 25, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Cracked Life Shield aura at 1 HP
    if (p.hasCrackedLife && !p.crackedShieldBroken && p.hp <= 1) {
        ctx.save();
        let pulse = 0.5 + 0.3 * Math.sin(Date.now() / 100);
        ctx.strokeStyle = `rgba(0, 229, 255, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(p.x + 15, p.y + 25, 26 + Math.sin(Date.now() / 80) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // Cracked Life Shield break shatter flash
    if (p.crackedBreakFlash > 0) {
        p.crackedBreakFlash--;
        ctx.save();
        ctx.strokeStyle = `rgba(0, 255, 255, ${p.crackedBreakFlash / 25})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(p.x + 15, p.y + 25, 45 * (1 - p.crackedBreakFlash / 25), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    let baseColor = p.color;
    if (p.type === 'WATER' && p.stance === 'DEMON') baseColor = "#3a0055";

    let cloakColor = "#2952cc";
    let patternColor = "#00ffff";
    if (p.type === 'WATER') {
        if (p.stance === 'DEMON') {
            cloakColor = "#25003b";
            patternColor = "#d000ff";
        } else {
            cloakColor = "#2255cc";
            patternColor = "#00ffff";
        }
    } else if (p.type === 'EARTH') {
        cloakColor = "#1f7a1f";
        patternColor = "#44cc44";
    } else if (p.type === 'AIR') {
        cloakColor = "#d4af37";
        patternColor = "#00e5ff";
    } else if (p.type === 'STAMINA') {
        cloakColor = "#661426";
        patternColor = "#00f0ff";
    } else if (p.type === 'FIRE') {
        cloakColor = "#bb1b00";
        patternColor = "#ff7700";
    } else if (p.type === 'FIRE_HALBERD') {
        cloakColor = "#9e1500";
        patternColor = "#ffcc00";
    } else if (p.type === 'WATER_ROPE') {
        cloakColor = "#0077aa";
        patternColor = "#00ffff";
    }

    let bodyColor = p.invuln > 0 && Math.floor(Date.now() / 50) % 2 === 0 ? "lightblue" : baseColor;
    if (p.gnomeSkin) {
        bodyColor = p.invuln > 0 && Math.floor(Date.now() / 50) % 2 === 0 ? "lightblue" : "#1d4ed8";
    }
    ctx.fillStyle = bodyColor;
    
    // --- MAIN BODY SHAPE (OR BANANA SKIN) ---
    if (p.bananaSkin) {
        drawBananaBody(p, bodyColor, cloakColor);
    }

    // --- CLOAKS & PATTERNS (Hidden when Banana Skin is equipped!) ---
    if (!p.bananaSkin) {
        ctx.save();

        // --- DYNAMIC BILLOWING CLOAK WITH CLOTH PHYSICS ---
        let trailDir = p.facingRight ? -1 : 1; // Плащ развевается позади персонажа
        let runSpeed = Math.abs(p.vx);
        let velLagX = -p.vx * 3.5; // Отклоняется назад от скорости бега
        let velLagY = -p.vy * 1.8; // Взлетает при падении, опускается при прыжке
        let time = Date.now();
        let pIdx = (typeof players !== 'undefined' && players[1] === p) ? 2 : 1;
        let waveTime = time / 110 + pIdx * 3;

        // Многочастотные волновые колебания для живого извивания ткани
        let flutter1 = Math.sin(waveTime) * (5 + runSpeed * 1.5);
        let flutter2 = Math.cos(waveTime * 1.4) * (6 + runSpeed * 1.8);
        let flap = Math.sin(waveTime * 1.8) * (4 + runSpeed);

        let anchorX = p.facingRight ? p.x + 8 : p.x + p.width - 8;
        let shoulderX = anchorX;
        let shoulderY = p.y + 10;

        // Ключевые точки извивающегося края плаща
        let tipX = anchorX + (trailDir * (24 + runSpeed * 4)) + (velLagX * 0.5) + flutter1;
        let tipY = p.y + p.height + flutter2 * 0.8 + (velLagY * 0.4);
        let midX = anchorX + (trailDir * (28 + runSpeed * 4.5)) + (velLagX * 0.6) + flutter2;
        let midY = p.y + 24 + flutter1 * 0.7;
        let hemMidX = anchorX + (trailDir * (13 + runSpeed * 2)) + flap;
        let hemMidY = p.y + p.height - 2 - flap * 0.5;

        // 1. Тень складок плаща для 3D глубины
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 2);
        ctx.quadraticCurveTo(midX * 0.9, midY, tipX - trailDir * 4, tipY);
        ctx.quadraticCurveTo(hemMidX, hemMidY + 2, anchorX, p.y + p.height);
        ctx.closePath();
        ctx.fill();

        // 2. Основная развевающаяся ткань плаща
        ctx.fillStyle = cloakColor;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        // Верхняя волна плаща
        ctx.quadraticCurveTo(shoulderX + (trailDir * (13 + runSpeed * 2)), shoulderY + 4 + flap, midX, midY);
        // Внешний колышущийся край к кончику
        ctx.quadraticCurveTo(midX + trailDir * 4, midY + (p.height * 0.4), tipX, tipY);
        // Нижняя волнистая кромка плаща
        ctx.quadraticCurveTo(hemMidX, hemMidY, anchorX, p.y + p.height - 4);
        ctx.lineTo(shoulderX, shoulderY);
        ctx.closePath();
        ctx.fill();

        // 3. Извивающиеся узоры на плаще
        ctx.strokeStyle = patternColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shoulderX + (trailDir * 4), shoulderY + 6);
        ctx.quadraticCurveTo(midX - (trailDir * 4), midY + 4, tipX - (trailDir * 3), tipY - 4);
        ctx.stroke();

        // Вторая линия узора
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(shoulderX + (trailDir * 7), shoulderY + 12);
        ctx.quadraticCurveTo(midX - (trailDir * 8), midY + 12, hemMidX, hemMidY - 3);
        ctx.stroke();
        ctx.restore();
    }

    // --- ARTICULATED STICKMAN BODY (v73) ---
    if (!p.bananaSkin) {
        drawStickmanBody(p, bodyColor, cloakColor, patternColor);
    }

    // --- EARTH HERO: BLACK-PURPLE HAIR ---
    if (p.type === 'EARTH') {
        ctx.save();
        ctx.fillStyle = "#1e0b29";
        ctx.beginPath();
        let hx = p.facingRight ? p.x + 8 : p.x + p.width - 8;
        let hDir = p.facingRight ? -1 : 1;
        ctx.arc(hx, p.y + 10, 9, 0, Math.PI * 2);
        ctx.fill();
        // Flowing locks with violet sheen
        ctx.strokeStyle = "#6b289c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(hx, p.y + 8);
        ctx.quadraticCurveTo(hx + (hDir * 12), p.y + 22, hx + (hDir * 16), p.y + 36);
        ctx.stroke();
        ctx.strokeStyle = "#1a0824";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(hx + 2, p.y + 6);
        ctx.quadraticCurveTo(hx + (hDir * 8), p.y + 20, hx + (hDir * 12), p.y + 34);
        ctx.stroke();
        ctx.restore();
    }

    // --- FIRE HERO: WOODEN STICK ON BACK ---
    if (p.type === 'FIRE') {
        ctx.save(); 
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2); 
        ctx.rotate((p.facingRight ? -25 : 25) * Math.PI / 180);
        ctx.fillStyle = "#8b4513"; // Childhood wooden stick
        ctx.fillRect(-p.width / 2 - 2, -4, p.width + 4, 6); 
        ctx.strokeStyle = "#5c2d0c";
        ctx.lineWidth = 1;
        ctx.strokeRect(-p.width / 2 - 2, -4, p.width + 4, 6);
        ctx.restore();

        if (p.isParrying) { 
            // 0.66s Ready stance: steel rapier presented forward!
            ctx.save();
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#ff7700";
            ctx.lineWidth = 2;
            let px = p.facingRight ? p.x + p.width + 5 : p.x - 12; 
            ctx.fillRect(px, p.y + 10, 6, p.height - 15);
            ctx.strokeRect(px, p.y + 10, 6, p.height - 15);
            ctx.restore();
        }

        if (p.fireLungeTimer > 0) {
            // Forward physical lunge rapier thrust!
            ctx.save();
            let flip = p.facingRight ? 1 : -1;
            let lx = p.facingRight ? p.x + p.width - 2 : p.x + 2;
            let ly = p.y + 24;
            ctx.strokeStyle = (p.heatBladeTimer > 0) ? "#ff3300" : "#ffaa00";
            ctx.lineWidth = 4;
            ctx.shadowColor = (p.heatBladeTimer > 0) ? "#ff2200" : "#ff8800";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + flip * 55, ly);
            ctx.stroke();

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + flip * 55, ly);
            ctx.stroke();
            ctx.restore();
        }
    }

    // --- FIRE_HALBERD: LONG HALBERD ON BACK & WHIRLWIND ---
    if (p.type === 'FIRE_HALBERD') {
        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
        ctx.rotate((p.facingRight ? -35 : 35) * Math.PI / 180);
        ctx.fillStyle = "#5c2d0c";
        ctx.fillRect(-2, -35, 4, 65);
        ctx.fillStyle = "#e0e0e0";
        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.lineTo(-7, -42);
        ctx.lineTo(0, -48);
        ctx.lineTo(7, -42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ff5500";
        ctx.beginPath();
        ctx.arc(4, -40, 8, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.restore();

        if (p.halberdBuffTimer > 0) {
            ctx.save();
            let glowR = 26 + Math.sin(Date.now() / 80) * 3;
            ctx.strokeStyle = "rgba(255, 60, 0, 0.75)";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#ff3300";
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(p.x + p.width/2, p.y + p.height/2, glowR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        if (p.whirlwindTimer > 0) {
            ctx.save();
            let prog = 1 - (p.whirlwindTimer / 16);
            ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
            ctx.rotate(prog * Math.PI * 4);
            ctx.beginPath();
            ctx.arc(0, 0, 130, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 68, 0, 0.85)";
            ctx.lineWidth = 10;
            ctx.shadowColor = "#ff7700";
            ctx.shadowBlur = 18;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, 130, 0, Math.PI * 2);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();
        }
    }

    // --- WATER_ROPE: ROPE COIL ON BACK & AIR CONCENTRATION GAUGE ---
    if (p.type === 'WATER_ROPE') {
        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2 + 2);
        ctx.rotate((p.facingRight ? -20 : 20) * Math.PI / 180);
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (p.concentrateTimer > 0) {
            let prog = Math.min(1, p.concentrateTimer / 60);
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
            ctx.fillRect(p.x + p.width/2 - 16, p.y - 14, 32, 6);
            ctx.fillStyle = p.concentrateReady ? "#ffffff" : "#00e5ff";
            ctx.shadowColor = "#00ffff";
            ctx.shadowBlur = p.concentrateReady ? 12 : 6;
            ctx.fillRect(p.x + p.width/2 - 15, p.y - 13, 30 * prog, 4);
            if (p.concentrateReady) {
                ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(p.x + p.width/2, p.y + p.height/2, 22 + Math.sin(Date.now() / 60) * 3, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    // --- 4TH HERO: PINK VIRAL BLADE SHEATH ---
    if (p.type === 'STAMINA' && p.weaponMode === 'PINK') {
        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2 + 5);
        ctx.rotate((p.facingRight ? -30 : 30) * Math.PI / 180);
        ctx.fillStyle = "#4a0b2b";
        ctx.fillRect(-8, -3, 24, 6);
        ctx.strokeStyle = "#ff0088";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-8, -3, 24, 6);
        ctx.restore();
    }

    // --- AIR HERO: WIND PARTICLES (Weapon materializes only on swing) ---
    if (p.type === 'AIR' && p.attackTimer === 0) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 229, 255, 0.4)";
        let t = Date.now() / 200;
        let wx = p.facingRight ? p.x + p.width + 2 : p.x - 2;
        ctx.beginPath();
        ctx.arc(wx + Math.sin(t) * 4, p.y + 25 + Math.cos(t) * 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    ctx.shadowBlur = 0; 

    // Aegis Shield Badge Visual Bubble
    if (p.hasAegisShield && !p.isDowned) {
        ctx.save();
        let t = Date.now() / 250;
        let pulseR = 30 + Math.sin(t) * 2;
        ctx.strokeStyle = "rgba(0, 225, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x + p.width/2, p.y + p.height/2, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(0, 225, 255, 0.12)";
        ctx.fill();
        ctx.restore();
    }

    // Water Rope Surfing Wave Effect
    if (p.isRopeSliding && !p.isDowned) {
        ctx.save();
        let t = Date.now() / 120;
        let surfR = 18 + Math.sin(t) * 3;
        ctx.strokeStyle = "#00ffff";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(p.x + p.width/2, p.y + p.height - 2, surfR, surfR * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(0, 229, 255, 0.4)";
        ctx.fill();
        ctx.restore();
    }

    // Blue Gnome Pointy Hat OR New Year Santa Hat (🎅)
    if (p.gnomeSkin && !p.isDowned) {
        drawGnomeHat(p);
    } else if (!p.isDowned && typeof window.drawSantaHat === 'function') {
        let nyHeadX = p.facingRight ? p.x + 12 : p.x + 18;
        let nyHeadY = p.y + 5;
        window.drawSantaHat(ctx, nyHeadX, nyHeadY, {
            facingRight: p.facingRight,
            vx: p.vx || 0,
            vy: p.vy || 0,
            scale: 0.96
        });
    }

    // Fish Scale Badge Crown
    if (p.hasFishScale && !p.isDowned) {
        ctx.save();
        ctx.fillStyle = "#ffd700";
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        let crownY = p.gnomeSkin ? p.y - 26 : p.y - 6;
        ctx.fillText("👑", p.x + p.width / 2, crownY);
        ctx.restore();
    }

    // Light Amulet Badge: Glowing Divine Blue Aura
    if (p.hasLightAmulet && !p.lightAmuletBroken && !p.isDowned) {
        ctx.save();
        let pulse = 0.35 + 0.15 * Math.sin(Date.now() / 220);
        ctx.strokeStyle = `rgba(56, 189, 248, ${pulse + 0.25})`;
        ctx.fillStyle = `rgba(56, 189, 248, ${pulse * 0.22})`;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(p.x + p.width / 2, p.y + p.height / 2, p.width * 0.85, p.height * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
    }

    // Thunder Dash Badge: Crackling mini lightning trail during dash
    if (p.isDashing && p.badges && p.badges.includes('dash_strike') && !p.isDowned) {
        ctx.save();
        ctx.strokeStyle = (Math.random() < 0.5) ? "#00ffff" : "#fef08a";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 8;
        let bDir = p.facingRight ? -1 : 1;
        let startX = p.x + (p.facingRight ? 4 : p.width - 4);
        let startY = p.y + p.height * 0.55;
        for (let l = 0; l < 3; l++) {
            let lx = startX + bDir * (4 + l * 8) + (Math.random() * 6 - 3);
            let ly = startY + (Math.random() * 14 - 7);
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            let midX = lx + bDir * (6 + Math.random() * 6);
            let midY = ly + (Math.random() * 10 - 5);
            ctx.lineTo(midX, midY);
            let endX = midX + bDir * (5 + Math.random() * 6);
            let endY = midY + (Math.random() * 8 - 4);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Healing Auras
    if (p.isAoEHealing || p.isFieryHealing) { 
        ctx.beginPath(); 
        ctx.arc(p.x + 15, p.y + 25, 50, 0, Math.PI * 2); 
        ctx.fillStyle = p.isFieryHealing ? "rgba(255, 100, 0, 0.3)" : "rgba(0, 150, 255, 0.3)"; 
        ctx.fill(); 
    }
    if (p.tied && boss.state !== "SCARF_PULL" && !boss.state.startsWith("CINEMATIC")) { 
        ctx.strokeStyle = "cyan"; 
        ctx.lineWidth = 2; 
        ctx.beginPath(); 
        ctx.moveTo(p.x, p.y + 10); 
        ctx.lineTo(p.x + 30, p.y + 20); 
        ctx.moveTo(p.x, p.y + 30); 
        ctx.lineTo(p.x + 30, p.y + 40); 
        ctx.stroke(); 
        ctx.fillStyle = "cyan"; 
        ctx.font = "12px Arial"; 
        ctx.fillText((secretMode ? 7 : 5) - p.tieClicks, p.x - 10, p.y - 10); 
    }

    if (p.isHealing) {
        let target = (p.type === 'WATER' && p.stance === 'DEMON') ? 60 : (p.isMultiHeal ? (p.healFramesTotal / 2) : p.healFramesTotal);
        let progress = Math.min(1, (p.healTimer % target) / target);
        
        ctx.save();
        let centerX = p.x + p.width / 2;
        let centerY = p.y + p.height / 2;
        let t = Date.now() / 1000;

        // 1. Silksong Binding Ribbons (3 glowing cyan/white silk threads wrapping around the hero's body)
        let threadCount = 3;
        for (let i = 0; i < threadCount; i++) {
            let offsetAngle = (i * (Math.PI * 2 / threadCount)) + t * 9;
            let radiusX = 22 + Math.sin(t * 8 + i) * 6;
            let radiusY = 32 - progress * 14; // threads tighten closer to body as heal completes
            let rot = Math.sin(t * 5 + i * 1.5) * 0.45;

            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX, radiusY, offsetAngle, 0, Math.PI * 2);
            ctx.strokeStyle = i === 0 ? "rgba(255, 255, 255, 0.95)" : "rgba(56, 189, 248, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 12;
            ctx.stroke();
            ctx.restore();
        }

        // 2. Central Silk Gathering Core (pulsing needle aura)
        let corePulse = 0.5 + 0.5 * Math.sin(t * 16);
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8 + corePulse * 6 + progress * 8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, " + (0.2 + progress * 0.35) + ")";
        ctx.fill();

        // 3. Motes of solid light spiraling inward to chest
        for (let j = 0; j < 5; j++) {
            let pAngle = t * 7 + j * (Math.PI * 2 / 5);
            let pDist = (35 * (1 - progress)) + 6;
            let mx = centerX + Math.cos(pAngle) * pDist;
            let my = centerY + Math.sin(pAngle) * pDist * 0.8;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        }
        ctx.restore();
    }

    // --- TRANSLUCENT SWORD SLASH ARCS, UNARMED PUNCHES & WEAPONS ---
    if (p.attackTimer > 0 && p.lightCharge === 0) {
        if (!p.isUnarmedStrike && typeof window.drawCarrotWeaponTrail === 'function') {
            window.drawCarrotWeaponTrail(ctx, p);
        }
        if (p.isUnarmedStrike) {
            // Close-quarters hand-to-hand punch flash (0.33 dmg, point-blank!)
            let atkProg = 1 - Math.min(1, p.attackTimer / 9);
            let flip = p.facingRight ? 1 : -1;
            let fx = p.x + (p.width || 30) * 0.5 + flip * (10 + atkProg * 14);
            let fy = p.y + 20;
            if (p.attackType === 'UP') { fx = p.x + (p.width || 30) * 0.5; fy = p.y - 6 - atkProg * 12; }
            else if (p.attackType === 'DOWN') { fx = p.x + (p.width || 30) * 0.5; fy = p.y + (p.height || 45) + 4 + atkProg * 12; }
            ctx.save();
            ctx.strokeStyle = `rgba(241, 245, 249, ${0.9 - atkProg * 0.65})`;
            ctx.fillStyle = `rgba(255, 255, 255, ${0.75 - atkProg * 0.6})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(fx, fy, 5 + atkProg * 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        } else if (p.type === 'AIR') {
            // Air Hero throws wind traps, not sword slashes!
            let atkProgress = 1 - (p.attackTimer / 12);
            let flip = p.facingRight ? 1 : -1;
            let originX = p.x + 15 + flip * (8 + atkProgress * 22);
            let originY = p.y + 22;
            ctx.save();
            ctx.strokeStyle = "rgba(0, 240, 255, " + (0.85 - atkProgress * 0.65) + ")";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#00ffff";
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(originX, originY, 8 + atkProgress * 16, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            ctx.strokeStyle = "rgba(255, 255, 255, " + (0.8 - atkProgress * 0.6) + ")";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(originX, originY, 4 + atkProgress * 10, -Math.PI * 0.3, Math.PI * 0.3);
            ctx.stroke();
            ctx.restore();
        } else {
            let atkProgress = 1 - (p.attackTimer / 12); 
            let currentRange = (p.type === 'WATER' && p.stance === 'DEMON') ? 55 : p.atkRange;
            let slashColor = p.color;
            
            if (p.attackType === "LIGHT") {
                slashColor = "#00ffff";
                currentRange = Math.max(p.atkRange, 125);
            }
            else if (p.attackType === "TIDAL_SURGE") {
                slashColor = "#00ffff";
                currentRange = 160;
            }
            else if (p.attackType === "CRUSHING_STRIKE") {
                slashColor = "#00e5ff";
                currentRange = 110;
            }
            else if (p.type === 'WATER') slashColor = (p.stance === 'DEMON') ? "#d000ff" : "#00d4ff";
            else if (p.type === 'EARTH') slashColor = "#33ff55";
            else if (p.type === 'STAMINA') slashColor = (p.weaponMode === 'BLUE') ? "#44d4ff" : "#ff0077";
            else if (p.type === 'FIRE') slashColor = (p.heatBladeTimer > 0) ? "#ff3300" : "#ffaa00";
            else if (p.type === 'FIRE_HALBERD') slashColor = (p.halberdBuffTimer > 0) ? "#ff2200" : (p.heatBladeTimer > 0 ? "#ff4400" : "#ff5500");
            else if (p.type === 'WATER_ROPE') slashColor = "#00f0ff";

            ctx.save();
            let flip = p.facingRight ? 1 : -1;
            let originX = p.x + 15;
            let originY = p.y + 25;

            if (p.attackType === "UP") {
                // Sweeping overhead vertical arc
                ctx.beginPath();
                let startAng = -Math.PI * 0.85;
                let endAng = -Math.PI * 0.15;
                ctx.arc(originX, originY, currentRange, startAng, endAng);
                ctx.strokeStyle = slashColor;
                ctx.lineWidth = 14;
                ctx.globalAlpha = 0.5;
                ctx.stroke();
                // Core white line
                ctx.beginPath();
                ctx.arc(originX, originY, currentRange, startAng, endAng);
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 4;
                ctx.globalAlpha = 0.9;
                ctx.stroke();
            } else if (p.attackType === "DOWN" || p.attackType === "DIVE") {
                // Sweeping downwards arc
                ctx.beginPath();
                let startAng = Math.PI * 0.15;
                let endAng = Math.PI * 0.85;
                ctx.arc(originX, originY, currentRange, startAng, endAng);
                ctx.strokeStyle = slashColor;
                ctx.lineWidth = 14;
                ctx.globalAlpha = 0.5;
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(originX, originY, currentRange, startAng, endAng);
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 4;
                ctx.globalAlpha = 0.9;
                ctx.stroke();
            } else {
                // Forward horizontal sweeping crescent arc
                ctx.translate(originX, originY);
                ctx.scale(flip, 1);
                let sweepAngle = -Math.PI * 0.35 + (atkProgress * Math.PI * 0.7);
                
                ctx.beginPath();
                ctx.arc(0, 0, currentRange, -Math.PI * 0.35, sweepAngle);
                ctx.strokeStyle = slashColor;
                ctx.lineWidth = 16;
                ctx.globalAlpha = 0.55;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(0, 0, currentRange, -Math.PI * 0.35, sweepAngle);
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 5;
                ctx.globalAlpha = 0.9;
                ctx.stroke();

                // Additional blade trail / dagger flourish
                if (p.type === 'EARTH' || (p.type === 'STAMINA' && p.weaponMode === 'BLUE')) {
                    // Secondary dagger trail
                    ctx.beginPath();
                    ctx.arc(0, 5, currentRange * 0.7, -Math.PI * 0.25, sweepAngle);
                    ctx.strokeStyle = slashColor;
                    ctx.lineWidth = 8;
                    ctx.globalAlpha = 0.4;
                    ctx.stroke();
                }
            }
            ctx.restore();
        }
    }

    // --- V74 VISUAL OVERLAYS FOR PLAYER ---
    // 1. Water Droplet
    if (p.waterDropActive && p.waterDrop) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.waterDrop.x, p.waterDrop.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#00f0ff";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.waterDrop.x - p.waterDrop.vx * 2, p.waterDrop.y - p.waterDrop.vy * 2);
        ctx.lineTo(p.waterDrop.x, p.waterDrop.y);
        ctx.strokeStyle = "rgba(0, 240, 255, 0.6)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    // 2. Air Hero Wind Cone (Story [F] Forward Wind Gust & Arena S-Ability)
    if (p.airAttackTimer > 0) {
        ctx.save();
        let facing = p.facingRight ? 1 : -1;
        let windAlpha = Math.min(1, p.airAttackTimer / 14);
        let prog = 1 - Math.min(1, p.airAttackTimer / 18);
        let reach = (window.isStoryMode ? 220 : 227.5) * (0.45 + 0.55 * Math.min(1, prog * 2.4));
        let originX = p.facingRight ? p.x + p.width : p.x;
        let originY = p.y + p.height / 2;
        ctx.globalAlpha = windAlpha;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(originX + facing * reach, originY - 40);
        ctx.lineTo(originX + facing * reach, originY + 40);
        ctx.closePath();
        ctx.fillStyle = "rgba(255, 240, 140, 0.24)";
        ctx.shadowColor = "#ffea00";
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
        let baseA = p.facingRight ? 0 : Math.PI;
        for (let k = 1; k <= 3; k++) {
            let rWave = reach * ((k + prog * 0.6) / 3.4);
            ctx.beginPath();
            ctx.arc(originX, originY, rWave, baseA - 0.26, baseA + 0.26);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
            ctx.lineWidth = 1.8;
            ctx.stroke();
        }
        ctx.restore();
    }

    // 3. Fire Halberd Pole Vault & Overhead Slam (совершаешь полукруг и на половине начинаешь замах со спины)
    if (p.halberdVaultTimer > 0) {
        ctx.save();
        let facing = p.facingRight ? 1 : -1;
        let prog = 1 - (p.halberdVaultTimer / 24);
        let cx = p.x + p.width / 2;
        let cy = p.y + p.height / 2;
        let hLen = 78;

        // В первой половине полукруга: алебарда направлена вперед-вниз как опора/шест
        // На половине полукруга (prog >= 0.5): замах со спины и удар через голову при приземлении!
        let angle;
        if (prog < 0.5) {
            angle = facing * (-0.4 + prog * 1.8);
        } else {
            angle = facing * (Math.PI * 0.75 + (prog - 0.5) * Math.PI * 1.5);
        }

        ctx.translate(cx, cy);
        ctx.rotate(angle);

        // Древко алебарды
        ctx.beginPath();
        ctx.moveTo(0, 18);
        ctx.lineTo(0, -hLen);
        ctx.strokeStyle = "#4a2a10";
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Золотые кольца/крепления
        ctx.strokeStyle = "#ffcc00";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(0, -18);
        ctx.stroke();

        // Огненное острие
        ctx.shadowColor = "#ff3300";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#ff4400";
        ctx.beginPath();
        ctx.moveTo(0, -hLen - 22);
        ctx.lineTo(7, -hLen);
        ctx.lineTo(-7, -hLen);
        ctx.closePath();
        ctx.fill();

        // Полулунное лезвие топора
        ctx.beginPath();
        ctx.arc(facing * 9, -hLen + 10, 15, -Math.PI / 2, Math.PI / 2, facing < 0);
        ctx.strokeStyle = "#ff6600";
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.restore();

        // Огненный шлейф замаха со спины через голову (на половине полукруга)
        if (prog >= 0.45) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, hLen + 12, angle - 1.2, angle + 0.2);
            ctx.strokeStyle = "rgba(255, 68, 0, 0.75)";
            ctx.lineWidth = 6;
            ctx.shadowColor = "#ffaa00";
            ctx.shadowBlur = 20;
            ctx.stroke();
            ctx.restore();
        }
    }

    // 4. Earth Hero Backflip Afterimage Blur Trail
    if (p.earthFlipTimer > 0) {
        p.earthFlipTimer--;
        ctx.save();
        ctx.fillStyle = "rgba(51, 255, 85, 0.35)";
        ctx.shadowColor = "#33ff55";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(p.x + p.width/2, p.y + p.height/2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 5. Water Rope Harpoon & Tied Boss Tether
    if (p.type === 'WATER_ROPE') {
        let pHandX = p.x + (p.facingRight ? p.width - 2 : 2);
        let pHandY = p.y + 20;

        // Полет кинжала-гарпуна с тросом
        if (p.ropeHarpoon && p.ropeHarpoon.active) {
            ctx.save();
            // Натянутый трос позади кинжала
            ctx.strokeStyle = "rgba(0, 229, 255, 0.85)";
            ctx.lineWidth = 3;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(pHandX, pHandY);
            ctx.lineTo(p.ropeHarpoon.x, p.ropeHarpoon.y);
            ctx.stroke();

            // Белый внутренний сердечник троса
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pHandX, pHandY);
            ctx.lineTo(p.ropeHarpoon.x, p.ropeHarpoon.y);
            ctx.stroke();

            // Летящий кинжал
            let hAngle = Math.atan2(p.ropeHarpoon.vy, p.ropeHarpoon.vx);
            ctx.translate(p.ropeHarpoon.x, p.ropeHarpoon.y);
            ctx.rotate(hAngle);
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(-6, -5);
            ctx.lineTo(-6, 5);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }

        // Босс связан тросом, который держит игрок
        if (p.holdingBossRope && boss.state === "TIED" && boss.tiedFromWaterRope) {
            ctx.save();
            let bTargetX = boss.x + boss.width / 2;
            let bTargetY = boss.y + boss.height / 2;

            // Воткнутый кинжал в боссе
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(bTargetX, bTargetY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Натянутый светящийся трос между руками героя и боссом
            ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
            ctx.lineWidth = 3.5;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(pHandX, pHandY);
            let midX = (pHandX + bTargetX) / 2;
            let midY = (pHandY + bTargetY) / 2 + Math.sin(Date.now() / 80) * 3;
            ctx.quadraticCurveTo(midX, midY, bTargetX, bTargetY);
            ctx.stroke();

            // Яркий сердечник нити
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(pHandX, pHandY);
            ctx.quadraticCurveTo(midX, midY, bTargetX, bTargetY);
            ctx.stroke();
            ctx.restore();
        }
    }

    if (p.burnTimer > 0) {
        ctx.save();
        let flameH = 14 + Math.sin(Date.now() / 60) * 6;
        ctx.fillStyle = "rgba(255, 68, 0, 0.4)";
        ctx.shadowColor = "#ff4400";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height / 2, p.width * 0.7, 0, Math.PI * 2);
        ctx.fill();
        for (let f = 0; f < 3; f++) {
            let fx = p.x + 6 + f * 9;
            let fy = p.y + 10;
            ctx.beginPath();
            ctx.moveTo(fx - 4, fy);
            ctx.quadraticCurveTo(fx, fy - flameH - f * 2, fx + 4, fy);
            ctx.fillStyle = f === 1 ? "rgba(255, 230, 80, 0.75)" : "rgba(255, 90, 0, 0.75)";
            ctx.fill();
        }
        ctx.restore();
    }
    // Hero holding weapon stabbed directly into the Heal Scroll (two-handed ritual grip)
    if (p.holdingScrollWeapon && typeof storyState !== 'undefined' && storyState && storyState.healRitualStage === 'PROMPT_HEAL') {
        let now = Date.now();
        let hx = storyState.mireScrollHealX || 1918;
        let hy = storyState.mireScrollHealY || 4846;
        let glow = Math.min(1, storyState.healStabGlow || 1);
        let bondProg = Math.min(1, (storyState.healHoldTimer || 0) / 30);
        let pxCenter = p.x + (p.width || 30) * 0.5;
        let dir = (hx >= pxCenter) ? 1 : -1;
        let shoulderX = pxCenter + dir * 4;
        let shoulderY = p.y + 18;

        // Hilt sits slightly above and toward the hero from the scroll center so blade plunges straight into scroll
        let hiltX = hx - dir * 13;
        let hiltY = hy - 22;
        let tipX = hx;
        let tipY = hy + 3;

        let bladeColor = (p.type === 'WATER') ? '#38bdf8'
            : (p.type === 'AIR') ? '#facc15'
            : (p.type === 'EARTH') ? '#4ade80'
            : (p.type === 'FIRE' || p.type === 'FIRE_HALBERD') ? '#fb923c'
            : '#e2e8f0';
        let armColor = p.color || '#cbd5e1';

        ctx.save();
        // 1. Blade plunged straight into the scroll
        ctx.shadowColor = bladeColor;
        ctx.shadowBlur = 12 + glow * 14 + bondProg * 14;
        ctx.strokeStyle = bladeColor;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hiltX, hiltY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Bright silver-white core along the blade
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hiltX, hiltY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Crossguard perpendicular to blade
        let ang = Math.atan2(tipY - hiltY, tipX - hiltX);
        let perpX = -Math.sin(ang);
        let perpY = Math.cos(ang);
        let guardX = hiltX + Math.cos(ang) * 5;
        let guardY = hiltY + Math.sin(ang) * 5;
        let pommelX = hiltX - Math.cos(ang) * 9;
        let pommelY = hiltY - Math.sin(ang) * 9;

        ctx.shadowBlur = 6;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(guardX - perpX * 8, guardY - perpY * 8);
        ctx.lineTo(guardX + perpX * 8, guardY + perpY * 8);
        ctx.stroke();

        // Handle grip
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(guardX, guardY);
        ctx.lineTo(pommelX, pommelY);
        ctx.stroke();

        // Pommel jewel
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(pommelX, pommelY, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // 2. Hero's two arms reaching forward and gripping the hilt with both hands!
        ctx.shadowBlur = 0;
        let hand1X = hiltX - Math.cos(ang) * 2;
        let hand1Y = hiltY - Math.sin(ang) * 2;
        let hand2X = hiltX - Math.cos(ang) * 6.5;
        let hand2Y = hiltY - Math.sin(ang) * 6.5;

        // Back arm
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 5.0;
        ctx.beginPath();
        ctx.moveTo(shoulderX - dir * 3, shoulderY + 1);
        ctx.quadraticCurveTo((shoulderX + hand2X) * 0.5, shoulderY + 7, hand2X, hand2Y);
        ctx.stroke();
        ctx.strokeStyle = armColor;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Front arm
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.moveTo(shoulderX + dir * 2, shoulderY + 2);
        ctx.quadraticCurveTo((shoulderX + hand1X) * 0.5, shoulderY + 9, hand1X, hand1Y);
        ctx.stroke();
        ctx.strokeStyle = armColor;
        ctx.lineWidth = 3.0;
        ctx.stroke();

        // Both hands clasped tightly around the sword handle
        ctx.fillStyle = "#f1f5f9";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hand2X, hand2Y, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hand1X, hand1Y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Luminous energy flowing from the scroll up the blade into the hero's hands
        let pulse = 0.5 + 0.5 * Math.sin(now * 0.01);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(0.35 + pulse * 0.35 + bondProg * 0.3) * glow})`;
        ctx.lineWidth = 1.8 + bondProg * 1.4;
        ctx.shadowColor = "#7dd3fc";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        let midX = (tipX + hand1X) * 0.5 + perpX * Math.sin(now * 0.018) * 5;
        let midY = (tipY + hand1Y) * 0.5 + perpY * Math.sin(now * 0.018) * 5;
        ctx.quadraticCurveTo(midX, midY, hand1X, hand1Y);
        ctx.stroke();
        ctx.restore();
    }

    // Subtle minimal water droplet cooldown indicator arc (1.5s = 90 frames, Silksong minimal)
    if (p.waterDropCooldown > 0 && !p.waterDropActive && p.hp > 0 && !p.isDowned) {
        let ratio = 1 - Math.min(1, p.waterDropCooldown / 90);
        let cx = p.x + (p.width || 30) * 0.5;
        let cy = p.y - 10;
        ctx.save();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy, 5.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
        ctx.restore();
    }

    // =========================================================================
    // SOLID-LIGHT WEAPON MATERIALIZATION CLOTS, DISSOLVE MOTES & WATER CALM RING
    // (Held Solid-Light Sword / Twin Short Daggers / Demon Dagger are drawn directly in articulated arms)
    // =========================================================================
    if (isStoryEnergyActive() && !p.holdingScrollWeapon && p.hp > 0 && !p.isDowned) {
        let nowMs = Date.now();
        let dir = p.facingRight ? 1 : -1;
        let handX = p.x + (p.width || 30) * 0.5 + dir * 11;
        let handY = p.y + 24;
        let offHandX = p.x + (p.width || 30) * 0.5 - dir * 7;
        let offHandY = p.y + 25;
        let wCol = (p.type === 'WATER') ? '#38bdf8'
            : (p.type === 'EARTH') ? '#4ade80'
            : (p.type === 'STAMINA') ? '#22d3ee'
            : '#7dd3fc';

        // 1. Holding [S]: Clots of solid light ('сгустки света') swirl into hand(s) and condense into weapon!
        if (p.weaponSummonTimer > 0 && usesSolidLightWeapon(p)) {
            let prog = Math.min(1, p.weaponSummonTimer / 22);
            ctx.save();
            ctx.shadowColor = wCol;
            ctx.shadowBlur = 12 + prog * 10;
            for (let ci = 0; ci < 6; ci++) {
                let targetX = (p.type === 'EARTH' && ci % 2 === 1) ? offHandX : handX;
                let targetY = (p.type === 'EARTH' && ci % 2 === 1) ? offHandY : handY;
                let ang = nowMs * 0.016 + (ci * Math.PI * 2) / 6;
                let dist = (1 - prog) * 22 + 2;
                let cx = targetX + Math.cos(ang) * dist;
                let cy = targetY + Math.sin(ang) * dist * 0.85 - prog * (ci * 1.6);
                let r = 2.1 + (ci % 2) * 1.0 + prog * 0.7;
                ctx.fillStyle = (ci % 2 === 0) ? '#ffffff' : wCol;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.fill();
            }
            // Emerging blade core(s) forming out of the clots
            if (prog > 0.3) {
                let bProg = (prog - 0.3) / 0.7;
                ctx.strokeStyle = wCol;
                ctx.lineCap = 'round';
                if (p.type === 'EARTH') {
                    // Two short emerging emerald solid-light daggers
                    ctx.lineWidth = 2.6 * bProg;
                    ctx.beginPath();
                    ctx.moveTo(handX, handY);
                    ctx.lineTo(handX + dir * (11 * bProg), handY - 9 * bProg);
                    ctx.moveTo(offHandX, offHandY);
                    ctx.lineTo(offHandX - dir * (9 * bProg), offHandY - 8 * bProg);
                    ctx.stroke();
                } else {
                    ctx.lineWidth = 3.2 * bProg;
                    ctx.beginPath();
                    ctx.moveTo(handX, handY);
                    ctx.lineTo(handX + dir * (16 * bProg), handY - 18 * bProg);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // 2. Despawning [S]: Dissolving light motes drifting away from hand(s)
        if (p.weaponDissolveTimer > 0) {
            let dProg = 1 - (p.weaponDissolveTimer / 18);
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - dProg);
            ctx.fillStyle = wCol;
            ctx.shadowColor = wCol;
            ctx.shadowBlur = 10;
            for (let di = 0; di < 6; di++) {
                let ox = (p.type === 'EARTH' && di % 2 === 1) ? offHandX : handX;
                let oy = (p.type === 'EARTH' && di % 2 === 1) ? offHandY : handY;
                let ang = di * 1.15 + 0.4;
                let mx = ox + Math.cos(ang) * (4 + dProg * 18);
                let my = oy + Math.sin(ang) * (4 + dProg * 14) - dProg * 10;
                ctx.beginPath();
                ctx.arc(mx, my, 2.2 * (1 - dProg * 0.5), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // 3. Water in Demon Form (<33% purple energy): 4s stillness calm ring
        if (p.type === 'WATER' && p.stance === 'DEMON' && (p.demonCalmIdleTimer || 0) > 15) {
            let cRatio = Math.min(1, p.demonCalmIdleTimer / 240);
            let cx = p.x + (p.width || 30) * 0.5;
            let cy = p.y + (p.height || 45) - 2;
            ctx.save();
            ctx.strokeStyle = `rgba(192, 132, 252, ${0.35 + cRatio * 0.55})`;
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 16 * (1 - cRatio * 0.35), 4.5, 0, 0, Math.PI * 2 * cRatio);
            ctx.stroke();
            ctx.restore();
        }

        // 4. Breather (Передышка) subtle calm light motes when regenerating energy
        if (p.isBreatherActive && (p.energy ?? 100) < (p.maxEnergy || 100)) {
            let cx = p.x + (p.width || 30) * 0.5;
            let cy = p.y + (p.height || 45) * 0.5;
            let nowT = Date.now() * 0.004;
            ctx.save();
            for (let m = 0; m < 3; m++) {
                let phase = (nowT + m * 2.1) % (Math.PI * 2);
                let prog = phase / (Math.PI * 2);
                let mx = cx + Math.sin(phase * 1.5 + m) * 14;
                let my = (p.y + (p.height || 45) - 4) - prog * 34;
                let alpha = Math.sin(prog * Math.PI) * 0.65;
                ctx.fillStyle = (p.type === 'WATER' && (p.energy ?? 100) < 33)
                    ? `rgba(192, 132, 252, ${alpha})`
                    : `rgba(125, 211, 252, ${alpha})`;
                ctx.beginPath();
                ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    if (hasSquash) {
        ctx.restore();
    }
}

window.applyBadgesToPlayer = applyBadgesToPlayer;
window.createPlayer = createPlayer;
window.takeDamage = takeDamage;
window.drawPlayer = drawPlayer;
window.drawBananaBody = drawBananaBody;
window.drawGnomeHat = drawGnomeHat;
window.drawStickmanBody = drawStickmanBody;
window.drawStickmanWeaponStrike = drawStickmanWeaponStrike;
