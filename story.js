// --- STORY CAMPAIGN: PROLOGUE "FOREST" (ЛЕС) ---
// Authentic Silksong-like adventure mode crafted for Timur (РЫБа)

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (!r) r = 0;
        this.beginPath();
        this.moveTo(x + r, y);
        this.lineTo(x + w - r, y);
        this.quadraticCurveTo(x + w, y, x + w, y + r);
        this.lineTo(x + w, y + h - r);
        this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        this.lineTo(x + r, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r);
        this.lineTo(x, y + r);
        this.quadraticCurveTo(x, y, x + r, y);
        this.closePath();
        return this;
    };
}

const STORY_CONFIG = {
    ARENA_W: 19500,
    ARENA_H: 5400,
    FLOOR: 350,
    UPPER_FLOOR: -25,
    LOWER_FLOOR: 850,
    ALTAR_X: 2000,
    BENCH_X: 3600,
    POND_X1: 3820,
    POND_X2: 4500,
    AIR_NPC_X: 1800,
    AIR_NPC_Y: -25,
    EARTH_NPC_X: 1100,
    EARTH_NPC_Y: 850,
    BENCH_2_X: 1450,
    BENCH_2_Y: 850,
    BENCH_3_X: 1520,
    BENCH_3_Y: 3940,
    TRIALS_GATE_X: 1850,
    TRIALS_GATE_Y: 850,
    START_X: 120
};

let storyState = {
    active: false,
    slotNum: 1,
    step: 'DARK_FADE', // DARK_FADE, WALK_PROMPT, JUMP_PROMPT, SEEK_ALTAR, LIGHTNING_WINDUP, LIGHTNING, TITLE_PAUSE, TITLE_1, TITLE_2, TITLE_FADE, WAKE_DEMON, SPAWN_GUARDIAN, GUARDIAN_FIGHT, GUARDIAN_DEFEATED, GO_TO_BENCH, BENCH_REST
    stepTimer: 0,
    blackAlpha: 1.0,
    title1Alpha: 0.0,
    title2Alpha: 0.0,
    lightningTimer: 0,
    flashAlpha: 0.0,
    altarActive: true,
    altarPulse: 0,
    jumpUnlocked: false,
    attackUnlocked: false,
    comboUnlocked: false,
    stanceUnlocked: false,
    isLyingDown: true,
    guardian: null,
    guardianDefeated: false,
    waterDropBonusDmg: 0,
    airMet: false,
    airDialogueTimer: 0,
    earthMet: false,
    earthDialogueTimer: 0,
    activeBenchId: 1, // 1 = Forest Bench (3600, 350), 2 = Underground Trials Bench (1450, 850)
    inTrials: false,
    trialsStage: 0,
    trialsWarnings: 0,
    trialsWeaponGranted: false,
    trialsGateY: 420,
    trialsGateOpen: false,
    explored: {
        startForest: true,
        altar: false,
        bench1: false,
        pond: false,
        upperTier: false,
        airZone: false,
        cliffShaft: false,
        lowerTier: false,
        earthZone: false,
        bench2: false,
        trialsGates: false,
        trialsArena: false,
        rewardRoom: false
    },
    bluePowerUnlocked: false,
    tetyaSceneStarted: false,
    tetyaDialogueTriggered: false,
    solidLightPromptActive: false,
    solidLightPromptTick: 0,
    solidLightWeaponSummonedOnce: false,
    checkpoint: { x: 120, y: 350, stance: 'WATER', hp: 5, benchId: 0 },
    leaves: [],
    grassBlades: [],
    cutGrassParticles: [],
    waterRipples: [],
    waterDrops: [],
    ambientDrips: [],
    ambientDripTimer: 0,
    silkFlies: [],
    sporeSpitters: [],
    sporeProjectiles: [],
    stars: [],
    campfireFlames: [],
    backpackSlots: 6,
    backpack: [],
    backpackSelectedIndex: 0,
    dashUnlocked: false,
    dashMaster: null, // 'WATER', 'AIR', 'EARTH'
    flaskDewCollected: false,
    dashScrollCollected: false,
    room1VinesBroken: false,
    room1SecretWallHp: 2,
    room1SecretWallBroken: false,
    secretRoomAnnounce: 0,
    guardianVineTimer: 0,
    guardianVineProgress: 0, // 0 = fully closed, 1 = fully retracted
    guardianVineRetracting: false,
    guardianVineParticles: [],
    farFirTrees: [],
    midFirTrees: [],
    room2OneWayWallHp: 1,
    room2OneWayBroken: true,
    currentRoom: 1, // 1 = Descent & Spikes, 2 = Scroll Cavern
    roomTransitioning: false,
    roomFadeAlpha: 0.0,
    room2BannerTimer: 0,
    deathFadeAlpha: 0.0,
    deathTimer: 0,
    hazardFlash: 0,
    scrollRitual: null, // { active: false, stage: 'PROMPT_ATTACK', hero: null, timer: 0 }
    mossCrawlers: [],
    mossCrawlerDefeated: false,
    restMenuOpen: false,
    backpackOpen: false,
    heroSelectOpen: false,
    heroAssignments: { WATER: 'P1', AIR: 'AI', EARTH: 'AI' },
    // --- GLOOMY MIRE (МРАЧНАЯ ТОПЬ - ROOM 3 & ROOM 4) ---
    mireTitleTimer: 0,
    mireTitleAlpha: 0,
    mireTitleFirstVisitDone: false,
    mireRainDrops: [],
    mireRainSplashes: [],
    mirePurified: false,
    spokeToStranger: false,
    waterRainBuffActive: false,
    waterChargeTimer: 0,
    waterSlashes: [],
    mireArenaActive: false,
    mireArenaCleared: false,
    mireArenaGatesSolid: false,
    mireArenaEnemies: [],
    mireKeyCollected: false,
    mireHpSecretWallHp: 3,
    mireHpSecretWallBroken: false,
    mireHpShardCollected: false,
    mireSecretWallHp: 3,
    mireSecretWallBroken: false,
    mireBadgesCollected: false,
    castleGateUnlocked: false,
    castleEnemies: [],
    // Rail mechanics (Room 4 - Monolith)
    mireRailPlatformX: 3820,
    mireRailPlatformVx: 1.8,
    mireRailSpikeBall1Y: 3480,
    mireRailSpikeBall2Y: 3300,
    // Boss in Castle
    mireBoss: null,
    mireBossActive: false,
    mireBossDefeated: false,
    mireScrollHealDropped: false,
    mireScrollHealY: 0,
    mireScrollHealVy: 0,
    healRitualStage: 'IDLE',
    healMaster: null,
    healUnlocked: false,
    healPoints: 0,
    maxHealPoints: 8,
    azureWaveActive: false,
    azureWaveX: 0,
    azureWaveY: 0,
    azureWaveRadius: 0
};

function setupStoryPlatforms() {
    platforms = [
        // 1. Middle Tier (Floor 1: X = 0..3820, Y = 350)
        { x: 0, y: STORY_CONFIG.FLOOR, w: 3820, h: 48, solid: true, tier: 1 },
        // Guardian Vine Barrier blocking passage to Bench 1 (X = 3380, Y = -25..350)
        // Stays solid until Guardian is defeated + 2 seconds, then smoothly retracts into walls
        { 
            x: 3380, 
            y: STORY_CONFIG.UPPER_FLOOR, 
            w: 32, 
            h: STORY_CONFIG.FLOOR - STORY_CONFIG.UPPER_FLOOR, 
            solid: !(storyState.guardianDefeated && (storyState.guardianVineProgress >= 1 || storyState.guardianVineProgress === undefined)), 
            isGuardianVineBarrier: true, 
            isWall: true 
        },
        // Left boundary wall of Floor 1 (separating Floor 1 from the Left Cliff Shaft X: -480..-40)
        { x: -42, y: 0, w: 42, h: 398, solid: true, isWall: true },
        // Water Pond basin floor & right wall (X = 3820..4500)
        { x: 3820, y: 445, w: 680, h: 45, solid: true, isPondBottom: true },
        { x: 4500, y: -380, w: 60, h: 870, solid: true, isWall: true },

        // 2. Three Solid Green Mossy Platforms above the Water Pond (cannot jump through from below!)
        { x: 3960, y: 265, w: 130, h: 20, solid: true, mossy: true },
        { x: 4210, y: 165, w: 130, h: 20, solid: true, mossy: true },
        { x: 3950, y: 65,  w: 130, h: 20, solid: true, mossy: true },

        // 3. Upper Tier (Floor 2 / Roof above Floor 1: X = -150..3820, Y = -25)
        { x: -150, y: STORY_CONFIG.UPPER_FLOOR, w: 3970, h: 26, solid: true, mossy: true, tier: 2 },

        // 4. Far-Left Shaft Wall (X = -520) guiding the drop down to the Underground Tier
        { x: -520, y: -380, w: 40, h: 1290, solid: true, isWall: true },

        // 5. Lower Underground Tier (Floor 3: X = -480..1960 or 2440, Y = 850) - Bench 2 & Trials Gate Corridor
        // До получения Голубой Силы: "там просто пол, без ничего" (сплошной непрерывный пол X: -480..2440)
        { 
            x: -480, 
            y: STORY_CONFIG.LOWER_FLOOR, 
            w: storyState.bluePowerUnlocked ? 2440 : 2920, 
            h: 140, 
            solid: true, 
            tier: 3,
            proStyle: 'moss'
        },

        // Shaft 1 Ancient Descent (X = 1960..2440, Y = 840) - Открывается только после получения Голубой Силы!
        ...(storyState.bluePowerUnlocked ? [] : [
            { 
                x: 1960, 
                y: STORY_CONFIG.LOWER_FLOOR, 
                w: 480, 
                h: 65, 
                solid: true, 
                isCatacombsGate: true 
            }
        ]),

        // --- ROOM 1: 3-TIER PARKOUR DESCENT & SPIKES ---
        { x: 1040, y: 960, w: 40, h: 1060, solid: true, isWall: true, canJumpThrough: false, proStyle: 'moss' },
        { x: 2440, y: 390, w: 40, h: 1630, solid: true, isWall: true },

        // Shaft 1: Top Tier (Bench 2 at Y=850) <-> Middle Tier (Y=1400)
        { x: 1980, y: 930,  w: 160, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 2260, y: 1030, w: 140, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 2020, y: 1120, w: 140, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 2260, y: 1210, w: 140, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 2020, y: 1305, w: 140, h: 24, solid: true, mossy: true, isRoom1: true },

        // Middle Tier (Y = 1400)
        { x: 1960, y: 1400, w: 420, h: 40, solid: true, mossy: true, isRoom1: true },
        { x: 2380, y: 1410, w: 100, h: 40, solid: true, isFloor: true, isRoom1: true },
        { x: 1720, y: 1350, w: 200, h: 24, canJumpThrough: true, solid: false, mossy: true, isRoom1: true },
        { x: 1680, y: 1410, w: 280, h: 40, solid: true, isFloor: true, isRoom1: true },
        { x: 1420, y: 1400, w: 260, h: 40, solid: true, mossy: true, isRoom1: true },
        { x: 1420, y: 960,  w: 30,  h: 440, solid: !storyState.room1VinesBroken, isVineBarrier: true, isRoom1: true },
        { x: 1200, y: 1400, w: 220, h: 40, solid: true, mossy: true, isRoom1: true },

        // Shaft 2: Middle Tier <-> Bottom Tier
        { x: 1080, y: 1490, w: 110, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 1270, y: 1580, w: 110, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 1080, y: 1670, w: 110, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 1270, y: 1760, w: 110, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 1080, y: 1855, w: 110, h: 24, solid: true, mossy: true, isRoom1: true },

        // Bottom Tier (Y = 1950)
        { x: 1040, y: 1950, w: 1280, h: 60, solid: true, mossy: true, tier: 3, isRoom1: true, proStyle: 'moss' },
        { x: 1680, y: 1850, w: 120, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 1840, y: 1750, w: 120, h: 24, solid: true, mossy: true, isRoom1: true },
        { x: 2000, y: 1650, w: 120, h: 24, solid: true, mossy: true, isRoom1: true },

        // Secret Room
        { x: 2120, y: 1520, w: 30,  h: 130, solid: !storyState.room1SecretWallBroken, isSecretWall: true, isRoom1: true },
        { x: 2120, y: 1650, w: 340, h: 30,  solid: true, mossy: true, isRoom1: true },
        { x: 2120, y: 1500, w: 340, h: 24,  solid: true, isWall: true, isRoom1: true },
        { x: 2440, y: 1500, w: 30,  h: 180, solid: true, isWall: true, isRoom1: true },

        // --- ROOM 2: SCROLL CAVERN (TIMUR'S APPROVED MOSSY LAYOUT) ---
        { x: 1180, y: 2220, w: 1120, h: 30, solid: true, isWall: true, isRoom2: true },
        { x: 2440, y: 2220, w: 120,  h: 30, solid: true, isWall: true, isRoom2: true },
        { x: 2300, y: 2000, w: 24,   h: 220, solid: true, isWall: true, isRoom2: true },
        { x: 2440, y: 2000, w: 24,   h: 220, solid: true, isWall: true, isRoom2: true },
        { x: 1150, y: 2220, w: 30,   h: 820, solid: true, isWall: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1150, y: 3040, w: 30,   h: 340, solid: true, isWall: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 2530, y: 2220, w: 30,   h: 960, solid: true, isWall: true, isRoom2: true },
        { x: 2230, y: 2660, w: 260,  h: 26, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1150, y: 3040, w: 130,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1500, y: 3070, w: 160,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1420, y: 3230, w: 100,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1310, y: 3120, w: 100,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1150, y: 3320, w: 1220, h: 60, solid: true, tier: 3, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 2210, y: 3240, w: 120,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 2340, y: 3150, w: 110,  h: 24, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1660, y: 3060, w: 660,  h: 30, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1660, y: 2880, w: 860,  h: 30, solid: true, isCeiling: false, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1660, y: 2880, w: 35,   h: 180, solid: false, isOneWayWall: true, isRoom2: true },
        // Room 2 Timur's additional mossy parkour ledges
        { x: 1450, y: 2930, w: 130,  h: 20, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 1980, y: 2770, w: 130,  h: 22, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 2180, y: 2550, w: 80,   h: 20, solid: true, mossy: true, isRoom2: true, canJumpThrough: false, proStyle: 'moss' },
        { x: 2400, y: 2450, w: 80,   h: 20, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },
        { x: 2220, y: 2380, w: 100,  h: 20, solid: true, mossy: true, isRoom2: true, proStyle: 'moss' },

        // Dedicated Isolated Trials Arena Chamber (X = 4780..6320, Y = 430..915)
        { x: 4780, y: STORY_CONFIG.LOWER_FLOOR, w: 1540, h: 65, solid: true, isTrialsArenaFloor: true },
        { x: 4780, y: 440, w: 25, h: 420, solid: true, isWall: true, isTrialsArenaWall: true },
        { x: 6295, y: 440, w: 25, h: 420, solid: !(typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared), isWall: !(typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared), isTrialsArenaWall: true },
        { x: 4780, y: 430, w: 1540, h: 20, solid: true, isTrialsCeiling: true },
        { x: 4960, y: 720, w: 180, h: 18, solid: true, isArenaLedge: true },
        { x: 5960, y: 720, w: 180, h: 18, solid: true, isArenaLedge: true },
        { x: 5440, y: 720, w: 80, h: 16, solid: false, isMazeBase1: true },
        { x: 5580, y: 720, w: 80, h: 16, solid: false, isMazeBase2: true },
        { x: 5440, y: 530, w: 220, h: 16, solid: false, isMazeRoof: true },

        // 6. Chamber of Ancient Power / Reward Room (X = 6295..7720, Y = 430..915)
        { x: 6295, y: STORY_CONFIG.LOWER_FLOOR, w: 1405, h: 65, solid: true, isRewardFloor: true },
        { x: 6295, y: 430, w: 1405, h: 20, solid: true, isRewardCeiling: true },
        { x: 7680, y: 430, w: 40, h: 440, solid: true, isWall: true },

        // =========================================================================
        // --- ROOM 3: GLOOMY MIRE (MONOLITH: BELOW ROOM 2, X: 1330..3370, Y: 3340..4550) ---
        // =========================================================================
        { x: 1330, y: 3390, w: 1020, h: 30, solid: true, isCeiling: true, isRoom3: true },
        { x: 1500, y: 3610, w: 1070, h: 26, solid: true, mossy: false, isRoom3: true },
        { x: 1330, y: 3390, w: 30,   h: 1450, solid: true, isWall: true, isRoom3: true },
        { x: 1500, y: 3620, w: 830,  h: 86, solid: true, isCeiling: true, isRoom3: true },
        { x: 1360, y: 3940, w: 190,  h: 35, solid: true, mossy: false, isRoom3: true },
        { x: 1550, y: 3940, w: 850,  h: 35, solid: true, mossy: false, isRoom3: true },
        // Запирающиеся решетки боевой арены
        { x: 1550, y: 3710, w: 26,   h: 230, solid: !!(storyState && storyState.mireArenaActive && storyState.mireArenaGatesSolid), isMireArenaGate: true, isWall: true, isRoom3: true },
        { x: 2300, y: 3710, w: 26,   h: 230, solid: !!(storyState && storyState.mireArenaActive && storyState.mireArenaGatesSolid), isMireArenaGate: true, isRoom3: true },
        // Платформы-лесенка справа
        { x: 2530, y: 3830, w: 130,  h: 22, solid: true, mossy: false, isRoom3: true },
        { x: 2760, y: 3720, w: 130,  h: 22, solid: true, mossy: false, isRoom3: true },
        { x: 2920, y: 3860, w: 140,  h: 22, solid: true, mossy: false, isRoom3: true },
        // Верхний уступ Незнакомца
        { x: 2920, y: 3590, w: 420,  h: 28, solid: true, mossy: false, isRoom3: true },
        { x: 2550, y: 3430, w: 790,  h: 24, solid: true, isCeiling: true, isRoom3: true },
        { x: 3340, y: 3430, w: 30,   h: 260, solid: true, isWall: true, isRoom3: true },
        // Порог перехода в Room 4
        { x: 3230, y: 3840, w: 120,  h: 24, solid: true, mossy: false, isRoom3: true },
        // Нижний коридор под ареной & тайник & замок
        { x: 1490, y: 4070, w: 26,   h: 270, solid: !storyState.mireSecretWallBroken, isMireSecretWall: true, isRoom3: true },
        { x: 2710, y: 4030, w: 120,  h: 22, solid: true, mossy: false, isRoom3: true },
        { x: 1360, y: 4330, w: 910,  h: 35, solid: true, mossy: false, isRoom3: true },
        { x: 1850, y: 4510, w: 150,  h: 35, solid: !(storyState && storyState.mireLockUnlocked), isMireHoleBlock: true, isRoom3: true },
        { x: 1360, y: 3980, w: 970,  h: 84, solid: true, isCeiling: true, isWall: true, isRoom3: true },
        { x: 2470, y: 4310, w: 880,  h: 35, solid: true, isRoom3: true },
        // Соединительные стены и уступы Монолита (Комната 3)
        { x: 2530, y: 3180, w: 30,   h: 430, solid: true, isWall: true, isRoom3: true, isCeiling: false },
        { x: 2450, y: 3500, w: 80,   h: 20,  solid: true, isRoom3: true, isCeiling: false },
        { x: 3350, y: 3860, w: 12,   h: 670, solid: true, isWall: true, isRoom3: true },
        { x: 2410, y: 4140, w: 200,  h: 20,  solid: true, isRoom3: true },
        { x: 1360, y: 4510, w: 490,  h: 30,  solid: true, isWall: true, isRoom3: true },
        { x: 2000, y: 4510, w: 1360, h: 40,  solid: true, isWall: true, isRoom3: true },
        // Room 3 Timur's additional ledges
        { x: 1350, y: 3830, w: 90,   h: 20,  solid: true, isWall: false, isRoom3: true },
        { x: 1440, y: 3720, w: 60,   h: 20,  solid: true, isRoom3: true },
        { x: 2410, y: 4400, w: 80,   h: 20,  solid: true, isRoom3: true },
        { x: 2220, y: 4210, w: 70,   h: 20,  solid: true, isRoom3: true },
        { x: 2770, y: 3610, w: 40,   h: 20,  solid: true, isRoom3: true },

        // =========================================================================
        // --- ROOM 4: MIRE RAIL PARKOUR (MONOLITH: RIGHT OF ROOM 3, X: 3370..4960, Y: 3220..4025) ---
        // =========================================================================
        { x: 3370, y: 3220, w: 30,   h: 750, solid: true, isWall: true, isRoom4: true },
        { x: 4920, y: 3220, w: 40,   h: 750, solid: true, isWall: true, isRoom4: true },
        { x: 3370, y: 3220, w: 1590, h: 30,  solid: true, isCeiling: true, isRoom4: true },
        { x: 3410, y: 3840, w: 180,  h: 24,  solid: true, mossy: false, isRoom4: true },
        { x: 3820, y: 3860, w: 130,  h: 20,  solid: true, mossy: false, isMireRailPlatform: true, isRoom4: true },
        { x: 4150, y: 3730, w: 140,  h: 22,  solid: true, mossy: false, isRoom4: true },
        { x: 4390, y: 3630, w: 140,  h: 22,  solid: true, mossy: false, isRoom4: true },
        { x: 4090, y: 3540, w: 120,  h: 22,  solid: true, mossy: false, isRoom4: true },
        { x: 3800, y: 3520, w: 110,  h: 22,  solid: true, mossy: false, isRoom4: true },
        { x: 3400, y: 3510, w: 260,  h: 26,  solid: true, mossy: false, isRoom4: true },
        { x: 3490, y: 3320, w: 26,   h: 100, solid: !storyState.mireHpSecretWallBroken, isMireHpSecretWall: true, isRoom4: true },
        { x: 3390, y: 3320, w: 100,  h: 22,  solid: true, isCeiling: true, isRoom4: true },
        { x: 3370, y: 3990, w: 1540, h: 35,  solid: true, isRoom4: true },
        // Room 4 Timur's additional walls & shelf
        { x: 3330, y: 3690, w: 24,   h: 170, solid: true, isWall: true, isRoom4: true },
        { x: 3400, y: 3430, w: 100,  h: 80,  solid: true, isWall: true, isRoom4: true },
        { x: 3400, y: 3418, w: 100,  h: 12,  solid: true, isRoom4: true },

        // =========================================================================
        // --- ROOM 5: BOSS ARENA (MONOLITH: BELOW ROOM 3 LOCK, X: 1420..2420, Y: 4530..4930) ---
        // =========================================================================
        { x: 1420, y: 4890, w: 1000, h: 40,  solid: true, isMireFloor: true, isRoom5: true },
        { x: 1420, y: 4530, w: 420,  h: 26,  solid: true, isCeiling: true, isRoom5: true },
        { x: 2000, y: 4530, w: 420,  h: 26,  solid: true, isCeiling: true, isRoom5: true },
        { x: 1420, y: 4530, w: 30,   h: 400, solid: true, isWall: true, isRoom5: true },
        { x: 2390, y: 4530, w: 30,   h: 400, solid: true, isWall: true, isRoom5: true },
        { x: 1450, y: 4760, w: 190,  h: 20,  solid: true, mossy: false, isRoom5: true },
        { x: 2200, y: 4760, w: 190,  h: 20,  solid: true, mossy: false, isRoom5: true },
        { x: 1840, y: 4680, w: 160,  h: 20,  solid: true, mossy: false, isRoom5: true }
    ];

    // Save pristine snapshot for Live World Editor reset capability
    if (!window._ORIGINAL_STORY_PLATFORMS) {
        window._ORIGINAL_STORY_PLATFORMS = platforms.map(p => Object.assign({}, p));
    }
    if (!window._ORIGINAL_STORY_CONFIG) {
        window._ORIGINAL_STORY_CONFIG = Object.assign({}, STORY_CONFIG);
    }

    // Auto-apply any Live World Editor overrides saved by РЫБа
    if (typeof window.applyEditorWorldOverrides === 'function') {
        window.applyEditorWorldOverrides();
    }
}
window.setupStoryPlatforms = setupStoryPlatforms;
window.STORY_CONFIG = STORY_CONFIG;
window.storyState = storyState;

// --- UNIVERSAL STORY DIALOGUE SYSTEM ---
// Styled with glowing neon banner and top-center heraldic crest badge (matching Timur's sketch)
let storyDialogue = {
    active: false,
    queue: [],
    currentIndex: 0,
    charIndex: 0,
    isFullyRevealed: false,
    onComplete: null
};

function startStoryDialogue(lines, onComplete) {
    if (!lines || !lines.length) return;
    storyDialogue.active = true;
    storyDialogue.queue = lines;
    storyDialogue.currentIndex = 0;
    storyDialogue.charIndex = 0;
    storyDialogue.isFullyRevealed = false;
    storyDialogue.onComplete = onComplete || null;
    if (typeof playSound === 'function') playSound('select');
}

function updateStoryDialogue() {
    if (!storyDialogue.active) return;
    let cur = storyDialogue.queue[storyDialogue.currentIndex];
    if (!cur) {
        storyDialogue.active = false;
        if (storyDialogue.onComplete) {
            let cb = storyDialogue.onComplete;
            storyDialogue.onComplete = null;
            cb();
        }
        return;
    }
    if (!storyDialogue.isFullyRevealed) {
        storyDialogue.charIndex += 1;
        if (storyDialogue.charIndex >= cur.text.length) {
            storyDialogue.charIndex = cur.text.length;
            storyDialogue.isFullyRevealed = true;
        }
    }
}

function advanceStoryDialogue() {
    if (!storyDialogue.active) return;
    let cur = storyDialogue.queue[storyDialogue.currentIndex];
    if (!cur) return;
    if (!storyDialogue.isFullyRevealed) {
        storyDialogue.charIndex = cur.text.length;
        storyDialogue.isFullyRevealed = true;
        if (typeof playSound === 'function') playSound('select');
    } else {
        storyDialogue.currentIndex++;
        if (storyDialogue.currentIndex < storyDialogue.queue.length) {
            storyDialogue.charIndex = 0;
            storyDialogue.isFullyRevealed = false;
            if (typeof playSound === 'function') playSound('select');
        } else {
            storyDialogue.active = false;
            let cb = storyDialogue.onComplete;
            storyDialogue.onComplete = null;
            if (cb) cb();
        }
    }
}

function wrapStoryDialogueText(context, text, maxWidth) {
    let words = text.split(' ');
    let lines = [];
    let currentLine = '';
    for (let i = 0; i < words.length; i++) {
        let testLine = currentLine ? (currentLine + ' ' + words[i]) : words[i];
        if (context.measureText(testLine).width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = words[i];
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function drawStoryDialogue() {
    if (!storyDialogue.active) return;
    let cur = storyDialogue.queue[storyDialogue.currentIndex];
    if (!cur) return;

    ctx.save();
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let boxW = Math.min(880, canvas.width - 48);
    let boxH = 135;
    let boxX = (canvas.width - boxW) / 2;
    let boxY = 26;

    // 1. Dark translucent glass background
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "rgba(8, 14, 26, 0.94)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 16);
    ctx.fill();

    // 2. Thick luminous white border with cyan glow
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // 3. Top-Center Crest Badge
    let badgeW = 76;
    let badgeH = 34;
    let badgeX = canvas.width / 2 - badgeW / 2;
    let badgeY = boxY - badgeH / 2;

    let speakerCol = '#00e5ff';
    let speakerIcon = '💧';
    if (cur.speaker === 'AIR') {
        speakerCol = '#facc15';
        speakerIcon = '💨';
    } else if (cur.speaker === 'EARTH') {
        speakerCol = '#4ade80';
        speakerIcon = '🌿';
    } else if (cur.speaker === 'TETYA') {
        speakerCol = '#f8fafc';
        speakerIcon = '⚜️';
    } else if (cur.speaker === 'GUARDIAN') {
        speakerCol = '#f43f5e';
        speakerIcon = '⚔️';
    }

    // Badge pill container
    ctx.save();
    ctx.fillStyle = "#020617";
    ctx.shadowColor = speakerCol;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = speakerCol;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 17);
    ctx.fill();
    ctx.stroke();

    // Emblem inside badge
    ctx.shadowBlur = 8;
    ctx.font = "20px 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(speakerIcon, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
    ctx.restore();

    // 4. Speaker Name Header
    ctx.save();
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillStyle = speakerCol;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.shadowColor = speakerCol;
    ctx.shadowBlur = 8;
    ctx.fillText(cur.name || cur.speaker, boxX + 28, boxY + 22);
    ctx.restore();

    // 5. Text content with typewriter reveal & word wrap
    ctx.save();
    ctx.font = "bold 15.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    let revealedText = cur.text.slice(0, storyDialogue.charIndex);
    let wrappedLines = wrapStoryDialogueText(ctx, revealedText, boxW - 56);
    let lineY = boxY + 48;
    for (let line of wrappedLines) {
        ctx.fillText(line, boxX + 28, lineY);
        lineY += 23;
    }
    ctx.restore();

    // 6. Next prompt in bottom right
    ctx.save();
    let promptAlpha = storyDialogue.isFullyRevealed ? (0.5 + 0.5 * Math.sin(Date.now() * 0.007)) : 0.4;
    ctx.fillStyle = `rgba(224, 242, 254, ${promptAlpha})`;
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    let promptStr = storyDialogue.isFullyRevealed ? "[X / Space / E] ▶ Далее" : "[X / Space] Быстро ⏩";
    ctx.fillText(promptStr, boxX + boxW - 22, boxY + boxH - 12);
    ctx.restore();

    ctx.restore();
}
window.startStoryDialogue = startStoryDialogue;
window.advanceStoryDialogue = advanceStoryDialogue;

// --- ANCIENT POWER RITUAL CUTSCENE SYSTEM ---
// The light-cyan thread emerges from chest, weaves in air, splits in 3, infuses heroes,
// flashes white-blue, then cuts to iconic black screen with floating thread: "получена голубая сила"
let storyRitual = {
    active: false,
    timer: 0,
    phase: 'IDLE', // GESTURE, THREAD_RISE, THREAD_DANCE, THREAD_SPLIT, INFUSE, FLASH, BLACK_SCREEN
    cyanFlashAlpha: 0,
    blackScreenTimer: 0,
    particles: []
};

function startAncientRitualCutscene() {
    storyRitual.active = true;
    storyRitual.timer = 0;
    storyRitual.phase = 'GESTURE';
    storyRitual.cyanFlashAlpha = 0;
    storyRitual.blackScreenTimer = 0;
    storyRitual.particles = [];
    if (typeof playSound === 'function') playSound('lightChime');
}

function updateAncientRitual() {
    if (!storyRitual.active) return;
    storyRitual.timer++;

    // Freeze heroes in position facing chest during ritual
    let waterPl = players[0];
    let airPl = players.find(pl => pl && pl.type === 'AIR');
    let earthPl = players.find(pl => pl && pl.type === 'EARTH');

    if (waterPl) { waterPl.x = 6850; waterPl.y = 800; waterPl.vx = 0; waterPl.vy = 0; waterPl.facingRight = true; }
    if (airPl) { airPl.x = 6790; airPl.y = 800; airPl.vx = 0; airPl.vy = 0; airPl.facingRight = true; }
    if (earthPl) { earthPl.x = 6730; earthPl.y = 800; earthPl.vx = 0; earthPl.vy = 0; earthPl.facingRight = true; }

    // Phase transitions
    if (storyRitual.timer === 70) {
        storyRitual.phase = 'THREAD_RISE';
        if (typeof playSound === 'function') playSound('shuriken');
    } else if (storyRitual.timer === 170) {
        storyRitual.phase = 'THREAD_DANCE';
        if (typeof playSound === 'function') playSound('bladeSpin');
    } else if (storyRitual.timer === 280) {
        storyRitual.phase = 'THREAD_SPLIT';
        if (typeof playSound === 'function') {
            playSound('parry');
            playSound('lightChime');
        }
        if (typeof triggerShake === 'function') triggerShake(5, 12);
    } else if (storyRitual.timer === 370) {
        storyRitual.phase = 'INFUSE';
        if (typeof playSound === 'function') {
            playSound('lightChime');
            playSound('shuriken');
        }
    } else if (storyRitual.timer === 470) {
        storyRitual.phase = 'FLASH';
        storyRitual.cyanFlashAlpha = 1.0;
        if (typeof playSound === 'function') {
            playSound('lightChime');
            playSound('parry');
        }
        if (typeof triggerShake === 'function') triggerShake(8, 20);
    } else if (storyRitual.timer === 530) {
        storyRitual.phase = 'BLACK_SCREEN';
        storyRitual.blackScreenTimer = 0;
        storyRitual.cyanFlashAlpha = 0;
        if (typeof playSound === 'function') playSound('lightChime');
    }

    if (storyRitual.phase === 'FLASH') {
        storyRitual.cyanFlashAlpha = Math.max(0.7, 1.0 - (storyRitual.timer - 470) / 120);
    }

    if (storyRitual.phase === 'BLACK_SCREEN') {
        storyRitual.blackScreenTimer++;
        if (storyRitual.blackScreenTimer >= 300) {
            finishAncientRitual();
        }
    }
}

function finishAncientRitual() {
    if (!storyRitual.active) return;
    storyRitual.active = false;
    storyRitual.phase = 'IDLE';
    storyRitual.cyanFlashAlpha = 0;
    storyState.bluePowerUnlocked = true;
    storyState.guardianDefeated = true;
    storyState.comboUnlocked = true;
    sharedHeals = 3;
    maxSharedHeals = 3;
    sharedHealPoints = 12;

    // Fully heal all party members, grant full initial Energy (100%), sheathe weapons, and reset any active droplet!
    for (let pl of players) {
        if (pl) {
            pl.hp = pl.maxHp || 5;
            pl.isDowned = false;
            pl.downedTimer = 0;
            pl.waterDropActive = false;
            pl.waterDrop = null;
            pl.maxEnergy = 100;
            pl.energy = 100;
            pl.lightWeaponActive = false;
            pl.weaponSummonTimer = 0;
            pl.weaponDissolveTimer = 0;
        }
    }
    storyState.savedHeroEnergies = { WATER: 100, AIR: 100, EARTH: 100 };
    storyState.solidLightPromptActive = false;
    storyState.solidLightPromptTick = 0;
    storyState.solidLightWeaponSummonedOnce = false;

    if (typeof playSound === 'function') playSound('lightChime');
    if (typeof triggerShake === 'function') triggerShake(3, 6);

    // Launch post-ritual dialogue with Тётя
    setTimeout(() => {
        startPostRitualDialogue();
    }, 150);
}
window.finishAncientRitual = finishAncientRitual;

// --- POST-RITUAL CONVERSATIONS WITH ТЁТЯ ---
let tetyaTalkCycle = 0;

function startPostRitualDialogue() {
    let earthPl = players.find(pl => pl && pl.type === 'EARTH');
    let airPl = players.find(pl => pl && pl.type === 'AIR');
    let waterPl = players[0];

    if (earthPl) { earthPl.x = 6730; earthPl.y = 800; earthPl.vx = 0; earthPl.facingRight = true; }
    if (airPl) { airPl.x = 6790; airPl.y = 800; airPl.vx = 0; airPl.facingRight = true; }
    if (waterPl) { waterPl.x = 6850; waterPl.y = 800; waterPl.vx = 0; waterPl.facingRight = true; }

    startStoryDialogue([
        { speaker: 'TETYA', name: 'Тётя', text: 'Свершилось. Теперь древняя связанная сила течёт в ваших сердцах. Вы больше не просто союзники — ваши судьбы неразрывно сплетены.' },
        { speaker: 'WATER', name: 'Вода', text: 'Я чувствую... тепло. Но и странную тяжесть. Как будто мы дышим в один такт.' },
        { speaker: 'TETYA', name: 'Тётя', text: 'Именно так. Эта связь изменила саму природу вашей жизни. Отныне, если вы потерпите поражение в бою, сила не позволит вашим душам рассеяться. Она притянет вас обратно к покою — к костру и скамейке, на которой вы отдыхали.' },
        { speaker: 'EARTH', name: 'Земля', text: 'Значит, скамейка у костра теперь наше убежище?' },
        { speaker: 'TETYA', name: 'Тётя', text: 'Да. Огонь костра стабилизирует силу. Но будьте осторожны: если один из вас окажется на волоске от гибели, сила попытается спасти его, забрав энергию у остальных. Берегите друг друга.' },
        { speaker: 'AIR', name: 'Воздух', text: 'А что дальше? Испытание пройдено, монстров здесь больше нет...' },
        { speaker: 'TETYA', name: 'Тётя', text: 'Впереди, в конце зала, открылся портал возвращения. Ступайте через него. Наш мир огромен, и где-то там настоящие демоны уже пробуждаются ото сна.' },
        { speaker: 'TETYA', name: 'Тётя', text: 'И последнее, но очень важное: отныне ваше испытательное оружие осталось позади — теперь вы сами создаёте оружие из твёрдого света своей энергией. Но пока оно призвано, оно постоянно расходует силы.' },
        { speaker: 'TETYA', name: 'Тётя', text: 'Экономьте энергию и убирайте оружие, когда рядом нет врагов! Восстановить силы всегда можно на скамейке у костра. А если понадобится совет — возвращайтесь, я всегда буду ждать вас в этом зале.' }
    ], () => {
        storyState.tetyaPostRitualTalkDone = true;
        storyState.solidLightPromptActive = true;
        storyState.solidLightPromptTick = 0;
        storyState.solidLightWeaponSummonedOnce = false;
    });
}

function triggerTetyaFollowupDialogue() {
    let earthPl = players.find(pl => pl && pl.type === 'EARTH');
    let airPl = players.find(pl => pl && pl.type === 'AIR');
    let waterPl = players[0];

    if (waterPl) { waterPl.facingRight = true; waterPl.vx = 0; }
    if (airPl) { airPl.facingRight = true; airPl.vx = 0; }
    if (earthPl) { earthPl.facingRight = true; earthPl.vx = 0; }

    let dialogues = [
        [
            { speaker: 'TETYA', name: 'Тётя', text: 'Демоны черпают мощь из страха и ярости. Ваша связанная сила — их прямая противоположность. Наносите удары в согласии, и ни один демон не устоит перед вами.' },
            { speaker: 'WATER', name: 'Вода', text: 'Мы будем помнить это, Тётя.' }
        ],
        [
            { speaker: 'TETYA', name: 'Тётя', text: 'Никогда не проходите мимо костров. Отдых на скамейке не только залечивает раны — пламя обновляет связующую силу между вашими сердцами.' },
            { speaker: 'AIR', name: 'Воздух', text: 'И там так приятно потрескивает огонь!' }
        ],
        [
            { speaker: 'TETYA', name: 'Тётя', text: 'Я вижу в ваших глазах решимость. Ступайте вперёд, мир за пределами этого зала ждёт своих защитников.' },
            { speaker: 'EARTH', name: 'Земля', text: 'Мы справимся. Теперь мы единая команда.' }
        ]
    ];

    let currentLines = dialogues[tetyaTalkCycle % dialogues.length];
    tetyaTalkCycle++;
    startStoryDialogue(currentLines);
}

// World-Space Cutscene Rendering (Draws in world coordinates inside camera transform)
function drawAncientRitualWorld() {
    if (!storyRitual.active) return;
    let t = storyRitual.timer;
    let chestX = 6952;
    let chestY = 818;
    let tetyaX = 7060;
    let tetyaY = 780;

    let heroes = [
        { type: 'WATER', name: 'Вода', x: 6850, y: 775, color: '#38bdf8' },
        { type: 'AIR', name: 'Воздух', x: 6790, y: 775, color: '#93c5fd' },
        { type: 'EARTH', name: 'Земля', x: 6730, y: 775, color: '#67e8f9' }
    ];

    ctx.save();

    // 1. GESTURE: Energy crackles and sparks between chest and Тётя
    if (storyRitual.phase === 'GESTURE') {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 15;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            let startX = chestX + Math.sin(t * 0.1 + i) * 12;
            let startY = chestY - 10;
            let endX = tetyaX - 25;
            let endY = tetyaY - 15;
            ctx.moveTo(startX, startY);
            let midX = (startX + endX) / 2;
            let midY = Math.min(startY, endY) - 20 - Math.sin(t * 0.15 + i * 2) * 18;
            ctx.quadraticCurveTo(midX, midY, endX, endY);
            ctx.stroke();
        }
    }

    // 2. THREAD_RISE: Glowing light-blue thread emerges upwards from the chest!
    else if (storyRitual.phase === 'THREAD_RISE') {
        let p = Math.min(1.0, (t - 70) / 90);
        let topY = chestY - p * 125; // Rises from 818 up to 693

        // Wide cyan aura
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
        ctx.lineWidth = 10;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(chestX, chestY);
        for (let y = chestY; y >= topY; y -= 5) {
            let wave = Math.sin(Date.now() * 0.008 + y * 0.06) * 7;
            ctx.lineTo(chestX + wave, y);
        }
        ctx.stroke();

        // Brilliant inner white-cyan core
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Tip glowing energy bead
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 26;
        ctx.beginPath();
        let tipWave = Math.sin(Date.now() * 0.008 + topY * 0.06) * 7;
        ctx.arc(chestX + tipWave, topY, 9, 0, Math.PI * 2);
        ctx.fill();
    }

    // 3. THREAD_DANCE: Тётя weaves the thread in the air with hand motions!
    else if (storyRitual.phase === 'THREAD_DANCE') {
        let loopT = Date.now() * 0.005;
        let p1X = chestX - 10 + Math.sin(loopT * 1.5) * 25;
        let p1Y = 705 + Math.cos(loopT * 1.5) * 22;
        let p2X = 7010 + Math.cos(loopT * 1.2) * 20;
        let p2Y = 695 + Math.sin(loopT * 1.2) * 20;

        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 22;

        // Outer glow
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(chestX, chestY);
        ctx.bezierCurveTo(p1X, p1Y + 30, p2X, p2Y + 30, tetyaX - 25, tetyaY - 18);
        ctx.stroke();

        // Mid ribbon
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.stroke();

        // Core line
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Harmonic winding spiral helix around the main ribbon
        ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let steps = 30;
        for (let i = 0; i <= steps; i++) {
            let u = i / steps;
            let buX = Math.pow(1 - u, 3) * chestX + 3 * Math.pow(1 - u, 2) * u * p1X + 3 * (1 - u) * Math.pow(u, 2) * p2X + Math.pow(u, 3) * (tetyaX - 25);
            let buY = Math.pow(1 - u, 3) * chestY + 3 * Math.pow(1 - u, 2) * u * (p1Y + 30) + 3 * (1 - u) * Math.pow(u, 2) * (p2Y + 30) + Math.pow(u, 3) * (tetyaY - 18);
            let spiralWave = Math.sin(loopT * 3 + u * 12) * 8;
            if (i === 0) ctx.moveTo(buX, buY + spiralWave);
            else ctx.lineTo(buX, buY + spiralWave);
        }
        ctx.stroke();
    }

    // 4. THREAD_SPLIT: Divided into 3 distinct glowing pieces in the air!
    else if (storyRitual.phase === 'THREAD_SPLIT') {
        let p = Math.min(1.0, (t - 280) / 75);
        let ease = p * p * (3 - 2 * p);
        let centerX = 6935;
        let centerY = 715;

        let branchTargets = [
            { x: centerX - 55 * ease, y: centerY + 10 * ease, label: 'WATER' },
            { x: centerX, y: centerY - 45 * ease, label: 'AIR' },
            { x: centerX + 55 * ease, y: centerY + 10 * ease, label: 'EARTH' }
        ];

        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 20;

        for (let b of branchTargets) {
            // Radiant branch from center
            ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            let cpx = (centerX + b.x) / 2 + Math.sin(Date.now() * 0.01) * 6;
            let cpy = (centerY + b.y) / 2 - 8;
            ctx.quadraticCurveTo(cpx, cpy, b.x, b.y);
            ctx.stroke();

            // Core
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Luminous orb node at the tip of each piece
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
            ctx.fill();

            // Glowing ring around each tip node
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 14 + Math.sin(Date.now() * 0.01) * 3, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Connecting triad triangle of light
        ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(branchTargets[0].x, branchTargets[0].y);
        ctx.lineTo(branchTargets[1].x, branchTargets[1].y);
        ctx.lineTo(branchTargets[2].x, branchTargets[2].y);
        ctx.closePath();
        ctx.stroke();
    }

    // 5. INFUSE: The 3 pieces fly through the air into the 3 heroes!
    else if (storyRitual.phase === 'INFUSE') {
        let p = Math.min(1.0, (t - 370) / 85);
        let ease = p * p * (3 - 2 * p);
        let startX = 6935;
        let startY = 705;

        for (let h of heroes) {
            let curX = startX + (h.x - startX) * ease;
            let curY = startY + (h.y - startY) * ease;
            let midX = (startX + h.x) / 2;
            let midY = Math.min(startY, h.y) - 45;

            // Stream of starlight arc
            ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
            ctx.lineWidth = 7;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(midX, midY, curX, curY);
            ctx.stroke();

            // Core brilliant white beam
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Leading projectile tip
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(curX, curY, 7, 0, Math.PI * 2);
            ctx.fill();

            // Hero absorption auras when power penetrates them
            if (ease > 0.45) {
                let absorbP = (ease - 0.45) / 0.55;

                // Vertical ascending pillar of light through each hero
                let colGrad = ctx.createLinearGradient(h.x, 830, h.x, 720);
                colGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
                colGrad.addColorStop(0.5, `rgba(56, 189, 248, ${absorbP * 0.45})`);
                colGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
                ctx.fillStyle = colGrad;
                ctx.fillRect(h.x - 22, 720, 44, 110);

                // Expanding shockwave rings
                ctx.strokeStyle = `rgba(0, 229, 255, ${1 - absorbP * 0.6})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(h.x, h.y, 15 + absorbP * 35, 0, Math.PI * 2);
                ctx.stroke();

                // Bright heart core
                ctx.fillStyle = "#ffffff";
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.arc(h.x, h.y, 6 * absorbP, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    ctx.restore();
}

// Screen-Space Overlay Rendering (Flash & Iconic Black Screen Card)
function drawAncientRitualScreen() {
    if (!storyRitual.active) return;

    // 1. Full-screen Blinding Cyan-White Flash
    if (storyRitual.phase === 'FLASH' && storyRitual.cyanFlashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(56, 189, 248, ${storyRitual.cyanFlashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = `rgba(255, 255, 255, ${storyRitual.cyanFlashAlpha * 0.85})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    // 2. Iconic Black Screen Presentation Card (matches sketch!)
    if (storyRitual.phase === 'BLACK_SCREEN') {
        ctx.save();
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Solid pitch black background
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let cx = canvas.width / 2;
        let cy = canvas.height / 2 - 25;

        // Draw floating diagonal glowing thread filament
        ctx.save();
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 24;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";

        let fx1 = cx - 24, fy1 = cy + 32;
        let fx2 = cx + 24, fy2 = cy - 65;

        ctx.beginPath();
        ctx.moveTo(fx1, fy1);
        ctx.lineTo(fx2, fy2);
        ctx.stroke();

        // Delicate wavy harmonic filament winding around the line
        ctx.shadowBlur = 10;
        ctx.strokeStyle = "rgba(224, 242, 254, 0.9)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        let steps = 40;
        for (let i = 0; i <= steps; i++) {
            let p = i / steps;
            let px = fx1 + (fx2 - fx1) * p;
            let py = fy1 + (fy2 - fy1) * p;
            let wave = Math.sin(Date.now() * 0.007 + p * 14) * 3.8;
            let perpX = -(fy2 - fy1) / 95;
            let perpY = (fx2 - fx1) / 95;
            let wx = px + perpX * wave;
            let wy = py + perpY * wave;
            if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();

        // Below filament: text "получена голубая сила"
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 23px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.fillText("получена голубая сила", cx, cy + 90);
        ctx.restore();

        // Subtle advance hint
        if (storyRitual.blackScreenTimer > 40) {
            ctx.save();
            let hintAlpha = 0.4 + 0.4 * Math.sin(Date.now() * 0.006);
            ctx.fillStyle = `rgba(148, 163, 184, ${hintAlpha})`;
            ctx.font = "12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("[ Пробел / Нажмите для продолжения ] ▶", cx, cy + 130);
            ctx.restore();
        }

        ctx.restore();
    }
}

function drawAncientRitual() {
    drawAncientRitualScreen();
}

// --- CHAMBER OF ANCIENT POWER (POST-TRIALS REWARD ROOM) ---
// Dark masonry bricks, 2 heraldic crest shields, white floor line, chest with glowing cyan orb, Тётя figure
function drawChamberOfAncientPower() {
    let roomX1 = 6295;
    let roomX2 = 7680;
    let floorY = STORY_CONFIG.LOWER_FLOOR; // 850
    let ceilingY = 430;

    ctx.save();

    // 1. Chamber Background & Dark Brick Wall
    ctx.fillStyle = "#080c16";
    ctx.fillRect(roomX1, ceilingY, roomX2 - roomX1, floorY - ceilingY);

    ctx.strokeStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 1.5;
    let bH = 34;
    let bW = 72;
    for (let by = ceilingY; by < floorY; by += bH) {
        let rowIdx = Math.floor((by - ceilingY) / bH);
        let xOffset = (rowIdx % 2 === 1) ? (bW / 2) : 0;
        ctx.beginPath();
        ctx.moveTo(roomX1, by);
        ctx.lineTo(roomX2, by);
        ctx.stroke();
        for (let bx = roomX1 + xOffset; bx < roomX2; bx += bW) {
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx, by + bH);
            ctx.stroke();
        }
    }

    // 2. Two Large Stone Heraldic Crest Shields on the wall (from Timur's sketch!)
    function drawHeraldicShield(sx, sy, sw, sh) {
        ctx.save();
        ctx.fillStyle = "#243042";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#020617";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(sx - sw / 2, sy);
        ctx.lineTo(sx - sw / 2 + 12, sy);
        ctx.lineTo(sx - sw / 2 + 12, sy - 6);
        ctx.lineTo(sx + sw / 2 - 12, sy - 6);
        ctx.lineTo(sx + sw / 2 - 12, sy);
        ctx.lineTo(sx + sw / 2, sy);
        ctx.lineTo(sx + sw / 2, sy + sh * 0.58);
        ctx.quadraticCurveTo(sx + sw / 2, sy + sh, sx, sy + sh);
        ctx.quadraticCurveTo(sx - sw / 2, sy + sh, sx - sw / 2, sy + sh * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(100, 116, 139, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    }

    drawHeraldicShield(6600, 520, 115, 145);
    drawHeraldicShield(7340, 520, 115, 145);

    // 3. Chamber Ceiling & Solid Boundaries
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(roomX1, ceilingY, roomX2 - roomX1, 20);
    ctx.fillRect(roomX2, ceilingY, 40, floorY - ceilingY + 50);

    // 4. Solid Floor & White Glowing Floor Line (matching Timur's drawing!)
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(roomX1, floorY, roomX2 - roomX1, 55);

    ctx.save();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(roomX1, floorY);
    ctx.lineTo(roomX2, floorY);
    ctx.stroke();
    ctx.restore();

    // 5. Open Ancient Chest with Glowing Light-Blue / Cyan Orb (at X = 6920, Y = 818)
    let cx = 6920;
    let cy = floorY - 32;
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 64, 32, 4);
    ctx.fill();
    ctx.stroke();

    // Chest metallic bands
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy);
    ctx.lineTo(cx + 16, cy + 32);
    ctx.moveTo(cx + 48, cy);
    ctx.lineTo(cx + 48, cy + 32);
    ctx.stroke();

    // Open chest lid
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy);
    ctx.lineTo(cx + 6, cy - 18);
    ctx.lineTo(cx + 70, cy - 18);
    ctx.lineTo(cx + 66, cy);
    ctx.fillStyle = "#334155";
    ctx.fill();
    ctx.stroke();

    // Pulsating Glowing Cyan Orb inside (disappears once taken by the ritual!)
    let chestHasPower = !storyState.bluePowerUnlocked && (!storyRitual.active || storyRitual.phase === 'GESTURE' || storyRitual.timer < 90);
    if (chestHasPower) {
        let pulse = 0.75 + 0.25 * Math.sin(Date.now() * 0.005);
        if (storyRitual.active && storyRitual.phase === 'GESTURE') {
            pulse = 0.85 + 0.35 * Math.sin(storyRitual.timer * 0.25);
        }
        let orbGrad = ctx.createRadialGradient(cx + 32, cy - 2, 2, cx + 32, cy - 2, 28 * pulse);
        orbGrad.addColorStop(0, "#ffffff");
        orbGrad.addColorStop(0.35, "rgba(56, 189, 248, 0.95)");
        orbGrad.addColorStop(0.7, "rgba(0, 229, 255, 0.45)");
        orbGrad.addColorStop(1, "rgba(15, 23, 42, 0)");

        ctx.fillStyle = orbGrad;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(cx + 32, cy - 2, 28 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Rising energy sparkles from chest
        ctx.fillStyle = "#bae6fd";
        for (let i = 0; i < 4; i++) {
            let spY = cy - ((Date.now() * 0.04 + i * 22) % 65);
            let spX = cx + 32 + Math.sin(Date.now() * 0.006 + i * 2) * 12;
            ctx.beginPath();
            ctx.arc(spX, spY, 1.8, 0, Math.PI * 2);
            ctx.fill();
        }
    } else {
        // Open chest is now empty (the blue power was divided and granted to the heroes!)
        ctx.fillStyle = "#070b12";
        ctx.fillRect(cx + 6, cy + 4, 52, 24);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx + 6, cy + 4, 52, 24);
    }
    ctx.restore();

    // 6. Тётя (White stylized elegant figure matching sketch at X = 7060, Y = 800)
    let tx = 7060;
    let ty = floorY - 50;
    ctx.save();
    let bob = Math.sin(Date.now() * 0.003) * 2;
    ctx.shadowColor = "#bae6fd";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.fillStyle = "#ffffff";

    // Head
    ctx.beginPath();
    ctx.arc(tx, ty - 22 + bob, 11, 0, Math.PI * 2);
    ctx.fill();

    // Torso & Robe
    ctx.beginPath();
    ctx.moveTo(tx, ty - 11 + bob);
    ctx.lineTo(tx, ty + 20 + bob);
    ctx.stroke();

    // Dynamic arms: animated during the Ancient Power ritual!
    let leftArmX = tx - 18, leftArmY = ty + 4 + bob;
    let rightArmX = tx + 12, rightArmY = ty + 8 + bob;

    if (storyRitual.active && storyRitual.phase !== 'IDLE' && storyRitual.phase !== 'BLACK_SCREEN') {
        let rt = storyRitual.timer;
        if (storyRitual.phase === 'GESTURE' || storyRitual.phase === 'THREAD_RISE') {
            // Both hands raised towards chest to summon the power
            leftArmX = tx - 32; leftArmY = ty - 16 + Math.sin(rt * 0.1) * 3;
            rightArmX = tx - 24; rightArmY = ty - 22 + Math.cos(rt * 0.1) * 3;
        } else if (storyRitual.phase === 'THREAD_DANCE') {
            // Weaving hands in mystical circles in the air
            leftArmX = tx - 28 + Math.cos(rt * 0.08) * 10;
            leftArmY = ty - 16 + Math.sin(rt * 0.08) * 10;
            rightArmX = tx - 20 + Math.sin(rt * 0.08) * 10;
            rightArmY = ty - 22 + Math.cos(rt * 0.08) * 10;
        } else if (storyRitual.phase === 'THREAD_SPLIT') {
            // Hands thrust wide apart to divide the thread into 3
            leftArmX = tx - 36; leftArmY = ty - 24;
            rightArmX = tx + 20; rightArmY = ty - 24;
        } else if (storyRitual.phase === 'INFUSE') {
            // Both arms thrust forward directing the power into the 3 heroes
            leftArmX = tx - 38; leftArmY = ty - 10;
            rightArmX = tx - 32; rightArmY = ty - 4;
        }

        // Glowing cyan magical auras around Тётя's palms
        ctx.save();
        let hg1 = ctx.createRadialGradient(leftArmX, leftArmY, 1, leftArmX, leftArmY, 13);
        hg1.addColorStop(0, "#ffffff");
        hg1.addColorStop(0.45, "rgba(56, 189, 248, 0.95)");
        hg1.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = hg1;
        ctx.beginPath();
        ctx.arc(leftArmX, leftArmY, 13, 0, Math.PI * 2);
        ctx.fill();

        let hg2 = ctx.createRadialGradient(rightArmX, rightArmY, 1, rightArmX, rightArmY, 13);
        hg2.addColorStop(0, "#ffffff");
        hg2.addColorStop(0.45, "rgba(56, 189, 248, 0.95)");
        hg2.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = hg2;
        ctx.beginPath();
        ctx.arc(rightArmX, rightArmY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Arms
    ctx.beginPath();
    ctx.moveTo(tx, ty - 4 + bob);
    ctx.lineTo(leftArmX, leftArmY);
    ctx.moveTo(tx, ty - 4 + bob);
    ctx.lineTo(rightArmX, rightArmY);
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(tx, ty + 20 + bob);
    ctx.lineTo(tx - 10, floorY);
    ctx.moveTo(tx, ty + 20 + bob);
    ctx.lineTo(tx + 10, floorY);
    ctx.stroke();

    // Name badge above head
    ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f8fafc";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.fillText("⚜️ Тётя", tx, ty - 40 + bob);

    // Interactive talk prompt when near Тётя after the ritual
    if (storyState.bluePowerUnlocked && storyState.nearTetya && !storyDialogue.active && (!storyRitual || !storyRitual.active)) {
        let bobPrompt = Math.sin(Date.now() * 0.007) * 3;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(tx - 70, ty - 78 + bobPrompt, 140, 26, 13);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e0f2fe";
        ctx.font = "bold 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillText("💬 [E / Вверх] Поговорить", tx, ty - 61 + bobPrompt);
        ctx.restore();
    }
    ctx.restore();

    // 7. Sacred Return Portal at X = 7520 (active once blue power unlocked)
    if (storyState.bluePowerUnlocked) {
        let ptx = 7520;
        let pty = floorY;
        ctx.save();
        let portGrad = ctx.createLinearGradient(ptx, pty - 160, ptx, pty);
        portGrad.addColorStop(0, "rgba(56, 189, 248, 0.65)");
        portGrad.addColorStop(0.5, "rgba(0, 229, 255, 0.35)");
        portGrad.addColorStop(1, "rgba(15, 23, 42, 0.1)");
        ctx.fillStyle = portGrad;
        ctx.fillRect(ptx - 26, pty - 160, 52, 160);

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 16;
        ctx.strokeRect(ptx - 28, pty - 165, 56, 165);

        ctx.fillStyle = "#e0f2fe";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⛩️ В СВЯТИЛИЩЕ", ptx, pty - 175);
        ctx.font = "bold 10px sans-serif";
        ctx.fillStyle = "#86efac";
        ctx.fillText("«Шагните для возврата»", ptx, pty - 80);
        ctx.restore();
    }

    ctx.restore();
}

function mapStoryControlsToKeysObj(schemeObj) {
    let res = {};
    if (schemeObj && typeof schemeObj === 'object') {
        for (let k in schemeObj) {
            if (schemeObj[k]) res[k] = [schemeObj[k]];
        }
    }
    return res;
}

function getStoryP1Keys() {
    let p1Keys = mapStoryControlsToKeysObj(userControls ? userControls.SCHEME_1 : DEFAULT_CONTROLS.SCHEME_1);
    if (p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER') {
        p1Keys = mapStoryControlsToKeysObj(userControls ? userControls.SCHEME_2 : DEFAULT_CONTROLS.SCHEME_2);
    } else if (p1InputType === 'DUO_KEYBOARD_P1') {
        let duo1 = (userControls && userControls.DUO_KEYBOARD && userControls.DUO_KEYBOARD.p1) || DEFAULT_CONTROLS.DUO_KEYBOARD.p1;
        p1Keys = mapStoryControlsToKeysObj(duo1);
    }
    return p1Keys;
}

function getStoryP2Keys() {
    let p2Keys = mapStoryControlsToKeysObj(userControls ? userControls.SCHEME_2 : DEFAULT_CONTROLS.SCHEME_2);
    if (p2InputType === 'KEYBOARD_1' || p2InputType === 'KEYBOARD_SILK') {
        p2Keys = mapStoryControlsToKeysObj(userControls ? userControls.SCHEME_1 : DEFAULT_CONTROLS.SCHEME_1);
    } else if (p2InputType === 'DUO_KEYBOARD_P2') {
        let duo2 = (userControls && userControls.DUO_KEYBOARD && userControls.DUO_KEYBOARD.p2) || DEFAULT_CONTROLS.DUO_KEYBOARD.p2;
        p2Keys = mapStoryControlsToKeysObj(duo2);
    }
    return p2Keys;
}

function spawnStoryCompanionHero(heroType, spawnX, spawnY) {
    // Prevent duplicate heroes in Story Mode!
    if (players.some(pl => pl.type === heroType)) return;

    let role = storyState.heroAssignments[heroType] || 'AI';
    if (heroType === 'AIR' && (window.storyPlayerCount === 2) && !players.some(pl => !pl.isAi && pl.id === 2)) {
        role = 'P2';
        storyState.heroAssignments.AIR = 'P2';
    }

    let isHumanP2 = (role === 'P2' && window.storyPlayerCount === 2);
    let keysObj = isHumanP2 ? getStoryP2Keys() : getStoryP1Keys();
    let inputType = isHumanP2 ? (p2InputType || 'KEYBOARD_2') : 'AI';
    let newId = players.length + 1;

    let comp = createPlayer(newId, heroType, keysObj, inputType, spawnX);
    comp.isAi = !isHumanP2;
    comp.maxHp = 5;
    comp.hp = 5;
    comp.purpleHp = 0;
    comp.stance = 'LIGHT';
    comp.x = spawnX;
    comp.y = spawnY;
    comp.lastSafeX = spawnX;
    comp.lastSafeY = spawnY;
    comp.vx = 0;
    comp.vy = 0;
    if (heroType === 'AIR') {
        // Timur: "у воздуха из доступного только прыжок (выше чутка чем у остальных) и ходьба"
        comp.jumpPower = -11.9;
    }
    applyBadgesToPlayer(comp, true);
    players.push(comp);
}

// Rebuild party order and control assignments when changed on Bench via [Space]
function getStoryMaxHp() {
    let masksObj = (storyState && storyState.collectedMasks && typeof storyState.collectedMasks === 'object') ? storyState.collectedMasks : {};
    let extraMasks = Object.keys(masksObj).length;
    // pk_mxbtpdes_974 is the custom mask in the exact same Room 4 secret alcove as mireHpShardCollected — don't double-count!
    let shardBonus = (storyState && storyState.mireHpShardCollected && !masksObj['pk_mxbtpdes_974']) ? 1 : 0;
    return 5 + shardBonus + extraMasks;
}
window.getStoryMaxHp = getStoryMaxHp;

function isStoryBenchWithFire(benchId) {
    // All 3 main Story Benches (Forest, Underground, Gloomy Mire Arena) have campfires -> instant 100% restore + save!
    return benchId === 1 || benchId === 2 || benchId === 3;
}
window.isStoryBenchWithFire = isStoryBenchWithFire;

function syncStoryHealCapToPartySize(fillFullCharges = false) {
    if (typeof storyState === 'undefined' || !storyState) return;
    if (!storyState.healUnlocked) return;
    let maxPts = (typeof getStoryMaxHealPoints === 'function')
        ? getStoryMaxHealPoints()
        : (8 + Math.max(1, (players ? players.filter(Boolean).length : 1)) * 4);
    let curTotal = Math.floor(sharedHeals || 0) * 8 + (sharedHitCount || 0);
    if (fillFullCharges) {
        let fullChargesPts = Math.floor(maxPts / 8) * 8;
        curTotal = Math.max(curTotal, fullChargesPts);
    }
    curTotal = Math.min(maxPts, curTotal);
    sharedHeals = Math.floor(curTotal / 8);
    sharedHitCount = curTotal % 8;
    maxSharedHeals = Math.ceil(maxPts / 8);
}
window.syncStoryHealCapToPartySize = syncStoryHealCapToPartySize;

function rebuildStoryPartyFromAssignments(anchorX, anchorFloorY) {
    let unlocked = ['WATER'];
    if (storyState.airMet) unlocked.push('AIR');
    if (storyState.earthMet) unlocked.push('EARTH');

    // Find P1 hero (must be human, default WATER)
    let p1Hero = unlocked.find(h => storyState.heroAssignments[h] === 'P1') || 'WATER';
    let orderedHeroes = [p1Hero];
    for (let h of unlocked) {
        if (h !== p1Hero) orderedHeroes.push(h);
    }

    let oldStances = {};
    let oldEnergies = Object.assign({}, storyState.savedHeroEnergies || {});
    for (let pl of players) {
        if (!pl) continue;
        oldStances[pl.type] = pl.stance || 'LIGHT';
        if (pl.energy !== undefined) oldEnergies[pl.type] = pl.energy;
    }
    storyState.savedHeroEnergies = oldEnergies;

    players = [];
    let spawnedCount = 0;
    orderedHeroes.forEach((hType, idx) => {
        let role = storyState.heroAssignments[hType] || (idx === 0 ? 'P1' : 'AI');
        if (role === 'NONE') return; // Герой отключен и не следует за командой!
        let isP1 = (role === 'P1');
        let isP2 = (role === 'P2' && window.storyPlayerCount === 2);
        let keysObj = isP1 ? getStoryP1Keys() : (isP2 ? getStoryP2Keys() : getStoryP1Keys());
        let inType = isP1 ? p1InputType : (isP2 ? (p2InputType || 'KEYBOARD_2') : 'AI');

        let pl = createPlayer(spawnedCount + 1, hType, keysObj, inType, anchorX - 18 + spawnedCount * 22);
        pl.isAi = !(isP1 || isP2);
        let storyMaxHp = (typeof getStoryMaxHp === 'function') ? getStoryMaxHp() : 5;
        pl.maxHp = storyMaxHp;
        pl.hp = storyMaxHp;
        pl.purpleHp = 0;
        if (typeof window.applyStoryQiEnergyToPlayer === 'function') {
            pl.energy = (oldEnergies[hType] !== undefined) ? oldEnergies[hType] : undefined;
            window.applyStoryQiEnergyToPlayer(pl, false);
        } else {
            pl.maxEnergy = 100;
            pl.energy = (oldEnergies[hType] !== undefined) ? oldEnergies[hType] : 100;
        }
        let dThresh = (pl.demonThreshold !== undefined) ? pl.demonThreshold : 33;
        pl.lightWeaponActive = false;
        pl.stance = (hType === 'WATER')
            ? (storyState.bluePowerUnlocked ? ((pl.energy < dThresh) ? (oldStances.WATER || 'DEMON') : 'LIGHT') : (oldStances.WATER || 'LIGHT'))
            : 'LIGHT';
        pl.abilities = { top: 'shuriken', mid: 'shuriken', bot: 'shuriken' };
        pl.x = anchorX - 18 + spawnedCount * 22;
        pl.y = anchorFloorY - 24;
        pl.lastSafeX = pl.x;
        pl.lastSafeY = pl.y;
        pl.vx = 0;
        pl.vy = 0;
        if (hType === 'AIR') pl.jumpPower = -11.9;
        applyBadgesToPlayer(pl, true);
        players.push(pl);
        spawnedCount++;
    });
    syncStoryHealCapToPartySize(false);
}

// Initialize decorative elements for Forest
function initForestScenery() {
    // 1. Stars in night sky
    storyState.stars = [];
    for (let i = 0; i < 110; i++) {
        storyState.stars.push({
            x: Math.random() * STORY_CONFIG.ARENA_W,
            y: -260 + Math.random() * (STORY_CONFIG.FLOOR + 140),
            size: 0.8 + Math.random() * 1.8,
            alpha: 0.3 + Math.random() * 0.7,
            twinkleSpeed: 0.02 + Math.random() * 0.04
        });
    }

    // 2. Interactive grass blades across the world
    initStoryGrassBlades();

    // 2b. Spawn starting location enemies
    spawnStoryWorldEnemies();

    // 3. Drifting leaves blown by wind (green & autumn emerald)
    storyState.leaves = [];
    for (let i = 0; i < 38; i++) {
        storyState.leaves.push({
            x: Math.random() * STORY_CONFIG.ARENA_W,
            y: -220 + Math.random() * (STORY_CONFIG.FLOOR + 220),
            vx: 0.8 + Math.random() * 1.4,
            vy: 0.2 + Math.random() * 0.5,
            size: 4 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: 0.02 + Math.random() * 0.04,
            color: (Math.random() > 0.5) ? "#22c55e" : (Math.random() > 0.5 ? "#10b981" : "#84cc16")
        });
    }

    // 4. Campfire flame particles
    storyState.campfireFlames = [];

    // 5. Far & Mid Evergreen Fir Trees (Silksong Distant "Елки" Parallax Scenery)
    storyState.farFirTrees = [];
    let farX = -400;
    while (farX < 4500) {
        let h = 85 + (Math.sin(farX * 0.05) * 20) + (Math.random() * 25);
        let w = 26 + (Math.sin(farX * 0.03) * 6) + (Math.random() * 8);
        let tiers = 3 + Math.floor(Math.random() * 2);
        storyState.farFirTrees.push({
            worldX: farX,
            baseY: STORY_CONFIG.FLOOR - 2,
            h: h,
            w: w,
            tiers: tiers
        });
        farX += 50 + Math.random() * 35;
    }

    storyState.midFirTrees = [];
    let midX = -350;
    while (midX < 4450) {
        let h = 145 + (Math.sin(midX * 0.04) * 35) + (Math.random() * 30);
        let w = 48 + (Math.sin(midX * 0.03) * 12) + (Math.random() * 12);
        let tiers = 4 + Math.floor(Math.random() * 3);
        storyState.midFirTrees.push({
            worldX: midX,
            baseY: STORY_CONFIG.FLOOR + 2,
            h: h,
            w: w,
            tiers: tiers
        });
        midX += 80 + Math.random() * 50;
    }

    // 6. Ambient Bioluminescent Spores & Fireflies (Silksong Living Atmosphere)
    initStoryAmbientSpores();
}

// --- AMBIENT SPORES & FIREFLIES INITIALIZATION ---
function initStoryAmbientSpores() {
    storyState.ambientSpores = [];
    const clusters = [
        { count: 20, minX: -200, maxX: 3200, minY: 100, maxY: 345, type: 'FOREST' },
        { count: 14, minX: 3250, maxX: 3750, minY: 150, maxY: 345, type: 'FIREFLY' },
        { count: 16, minX: 3820, maxX: 4450, minY: 80,  maxY: 435, type: 'WATER' },
        { count: 18, minX: -400, maxX: 2400, minY: 700, maxY: 845, type: 'CAVERN' },
        { count: 14, minX: 1080, maxX: 2400, minY: 1250, maxY: 1950, type: 'DEEP_CAVERN' }
    ];

    clusters.forEach(cl => {
        for (let i = 0; i < cl.count; i++) {
            let startX = cl.minX + Math.random() * (cl.maxX - cl.minX);
            let startY = cl.minY + Math.random() * (cl.maxY - cl.minY);
            storyState.ambientSpores.push({
                worldX: startX,
                worldY: startY,
                baseX: startX,
                baseY: startY,
                r: 1.5 + Math.random() * 1.8,
                phaseX: Math.random() * Math.PI * 2,
                phaseY: Math.random() * Math.PI * 2,
                pulsePhase: Math.random() * Math.PI * 2,
                speedX: 0.0007 + Math.random() * 0.0011,
                speedY: 0.0011 + Math.random() * 0.0015,
                ampX: 16 + Math.random() * 26,
                ampY: 10 + Math.random() * 18,
                type: cl.type
            });
        }
    });
}

// --- INTERACTIVE WORLD & GRASS SYSTEM (Silksong-Style Foliage) ---
function initStoryGrassBlades() {
    storyState.grassBlades = [];
    storyState.cutGrassParticles = [];

    // Helper to generate a row of grass along a ledge/floor
    function addGrassLine(x1, x2, y, step = 14) {
        for (let x = x1; x <= x2; x += step) {
            let h = 13 + Math.sin(x * 0.12) * 7 + Math.random() * 6;
            storyState.grassBlades.push({
                x: Math.round(x + (Math.random() * 4 - 2)),
                y: y,
                h: h,
                maxH: h,
                lean: (Math.random() - 0.5) * 3,
                springVx: 0,
                phase: Math.random() * Math.PI * 2,
                cut: false,
                color: (Math.random() > 0.45) ? "#22c55e" : ((Math.random() > 0.5) ? "#15803d" : "#4ade80")
            });
        }
    }

    // 1. Forest Floor 1 (0..3820, Y = 350)
    addGrassLine(10, 3810, STORY_CONFIG.FLOOR, 12);

    // 2. Room 1 Top Tier / Bench 2 corridor (entire tier from shaft at -470 to shaft drop at 2430, Y = 850)
    addGrassLine(-470, 2430, 850, 13);

    // 3. Room 1 Middle Tier: left floor (1200..1670), right floor (1970..2370), Plat 3 (1720..1910, Y = 1350)
    addGrassLine(1210, 1670, 1400, 15);
    addGrassLine(1970, 2370, 1400, 15);
    addGrassLine(1725, 1915, 1350, 13);

    // 4. Room 1 Bottom Tier (1050..2310, Y = 1950)
    addGrassLine(1050, 2310, 1950, 14);

    // 5. Room 2 Bottom Floor (1320..2360, Y = 3320) and Central Chamber Roof (1670..2310, Y = 2880)
    addGrassLine(1320, 2360, 3320, 15);
    addGrassLine(1670, 2310, 2880, 14);
}
window.initStoryGrassBlades = initStoryGrassBlades;

function regrowStoryGrass() {
    if (!storyState.grassBlades || storyState.grassBlades.length === 0) {
        initStoryGrassBlades();
        return;
    }
    for (let g of storyState.grassBlades) {
        g.cut = false;
        g.h = g.maxH;
        g.springVx = 0;
        g.lean = (Math.random() - 0.5) * 3;
    }
    storyState.cutGrassParticles = [];
}
window.regrowStoryGrass = regrowStoryGrass;

// --- STARTING LOCATION ENEMIES (Мховички, Шёлковые Мошки, Споровые Плевуны) ---
function spawnStoryWorldEnemies() {
    // 1. Moss Crawlers (Мховички - патрульные жучки)
    storyState.mossCrawlers = [
        // Room 1 Middle Tier Platform 3 over center spikes
        { id: 'mc_1', x: 1820, y: 1350 - 24, w: 36, h: 24, startX: 1740, endX: 1890, vx: 0.5, hp: 2, maxHp: 2, facingRight: true, hitTimer: 0 },
        // Room 1 Top Tier far right edge (leaving Bench 2 campfire peaceful!)
        { id: 'mc_top', x: 1780, y: 850 - 24, w: 34, h: 22, startX: 1680, endX: 1940, vx: 0.6, hp: 2, maxHp: 2, facingRight: true, hitTimer: 0 },
        // Room 1 Bottom Tier left side
        { id: 'mc_bot1', x: 1280, y: 1950 - 24, w: 36, h: 24, startX: 1120, endX: 1440, vx: 0.55, hp: 2, maxHp: 2, facingRight: false, hitTimer: 0 },
        // Room 1 Bottom Tier right side
        { id: 'mc_bot2', x: 1920, y: 1950 - 24, w: 36, h: 24, startX: 1800, endX: 2160, vx: 0.5, hp: 2, maxHp: 2, facingRight: true, hitTimer: 0 },
        // Room 2 Bottom Floor (Monolith)
        { id: 'mc_r2', x: 1830, y: 3320 - 24, w: 36, h: 24, startX: 1660, endX: 2160, vx: 0.55, hp: 2, maxHp: 2, facingRight: true, hitTimer: 0 }
    ];

    // 2. Silk Flies / Moths (Шёлковые мошки - парят в воздухе над пропастями, служат трамплинами для пого-прыжка!)
    storyState.silkFlies = [
        // Room 1 Middle Tier over center spikes (пого-отскок через яму)
        { id: 'sf_1', x: 1820, baseY: 1240, y: 1240, w: 34, h: 26, hp: 1, maxHp: 1, hitTimer: 0, phase: 0, bobSpeed: 0.05, bobAmp: 18, facingRight: true },
        // Room 1 Shaft 2 left drop-off
        { id: 'sf_2', x: 1180, baseY: 1620, y: 1620, w: 34, h: 26, hp: 1, maxHp: 1, hitTimer: 0, phase: 1.5, bobSpeed: 0.045, bobAmp: 16, facingRight: false },
        // Room 2 over entrance spike pit (Monolith)
        { id: 'sf_3', x: 1260, baseY: 3160, y: 3160, w: 34, h: 26, hp: 1, maxHp: 1, hitTimer: 0, phase: 0.8, bobSpeed: 0.05, bobAmp: 20, facingRight: true },
        // Room 1 Bottom Tier high steps leading to secret room
        { id: 'sf_4', x: 1760, baseY: 1780, y: 1780, w: 34, h: 26, hp: 1, maxHp: 1, hitTimer: 0, phase: 2.2, bobSpeed: 0.04, bobAmp: 15, facingRight: true }
    ];

    // 3. Spore Spitters (Споровые плевуны - плюются отбиваемыми спорами, можно делать пого)
    storyState.sporeSpitters = [
        // Room 1 Bottom Tier
        { id: 'spit_1', x: 1540, y: 1950 - 28, w: 38, h: 28, hp: 3, maxHp: 3, shootTimer: 90, hitTimer: 0, facingRight: false },
        // Room 2 Central Chamber (Monolith)
        { id: 'spit_2', x: 1930, y: 3060 - 28, w: 38, h: 28, hp: 3, maxHp: 3, shootTimer: 130, hitTimer: 0, facingRight: false }
    ];

    storyState.sporeProjectiles = [];
}
window.spawnStoryWorldEnemies = spawnStoryWorldEnemies;

// --- WATER POND INTERACTIVE EFFECTS (Всплески, круги на воде, брызги) ---
function createWaterSplash(x, y, vy) {
    if (!storyState.waterDrops) storyState.waterDrops = [];
    if (!storyState.waterRipples) storyState.waterRipples = [];

    let count = Math.min(18, Math.max(8, Math.floor(Math.abs(vy || 3) * 3)));
    for (let i = 0; i < count; i++) {
        let angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        let spd = 2.5 + Math.random() * (Math.abs(vy || 3) * 0.9);
        storyState.waterDrops.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 4,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            r: 2 + Math.random() * 2.5,
            alpha: 0.9,
            life: 25 + Math.random() * 15
        });
    }

    storyState.waterRipples.push({
        x: x,
        y: y,
        rx: 6,
        ry: 2.2,
        maxRx: 42,
        alpha: 0.85,
        timer: 30
    });
    storyState.waterRipples.push({
        x: x,
        y: y,
        rx: 2,
        ry: 1.0,
        maxRx: 24,
        alpha: 0.95,
        timer: 20
    });
}
window.createWaterSplash = createWaterSplash;

function addWaterSwimmingRipple(x, y, vx) {
    if (!storyState.waterRipples) storyState.waterRipples = [];
    if (!storyState.waterDrops) storyState.waterDrops = [];

    storyState.waterRipples.push({
        x: x,
        y: y,
        rx: 4,
        ry: 1.6,
        maxRx: 26,
        alpha: 0.75,
        timer: 22
    });

    for (let k = 0; k < 2; k++) {
        storyState.waterDrops.push({
            x: x - Math.sign(vx || 1) * 10 + (Math.random() - 0.5) * 6,
            y: y - 2,
            vx: -Math.sign(vx || 1) * (1.2 + Math.random() * 1.5),
            vy: -1.2 - Math.random() * 1.5,
            r: 1.5 + Math.random() * 1.5,
            alpha: 0.8,
            life: 18
        });
    }
}
window.addWaterSwimmingRipple = addWaterSwimmingRipple;

function createWaterExitSplash(x, y, vy) {
    if (!storyState.waterDrops) storyState.waterDrops = [];
    if (typeof playSound === 'function') playSound('waterSplash');

    for (let i = 0; i < 10; i++) {
        storyState.waterDrops.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: -3 - Math.random() * 4,
            r: 2 + Math.random() * 2,
            alpha: 0.85,
            life: 24
        });
    }
}
window.createWaterExitSplash = createWaterExitSplash;

function checkStoryWaterAttackHitbox(swordHitbox, pl) {
    if (!swordHitbox) return;
    let waterY = 356;
    let pondX1 = STORY_CONFIG.POND_X1 || 3820;
    let pondX2 = STORY_CONFIG.POND_X2 || 4500;
    if (swordHitbox.x + swordHitbox.width > pondX1 && swordHitbox.x < pondX2 &&
        swordHitbox.y <= waterY + 14 && swordHitbox.y + swordHitbox.height >= waterY - 8) {
        let hitX = Math.max(pondX1, Math.min(pondX2, swordHitbox.x + swordHitbox.width / 2));
        createWaterSplash(hitX, waterY, 5);
        if (typeof playSound === 'function') playSound('waterSplash');
    }
}
window.checkStoryWaterAttackHitbox = checkStoryWaterAttackHitbox;

function checkStoryGrassSlashHitbox(swordHitbox, pl) {
    if (!swordHitbox || !storyState.grassBlades) return;
    let cutAny = false;
    for (let g of storyState.grassBlades) {
        if (g.cut) continue;
        let gy = g.y !== undefined ? g.y : STORY_CONFIG.FLOOR;
        if (g.x >= swordHitbox.x && g.x <= swordHitbox.x + swordHitbox.width &&
            gy >= swordHitbox.y && gy - g.h <= swordHitbox.y + swordHitbox.height) {
            g.cut = true;
            g.h = 4;
            g.springVx = (pl.facingRight ? 7 : -7);
            cutAny = true;

            if (!storyState.cutGrassParticles) storyState.cutGrassParticles = [];
            for (let p = 0; p < 4; p++) {
                storyState.cutGrassParticles.push({
                    x: g.x,
                    y: gy - g.maxH * 0.5,
                    vx: (pl.facingRight ? 1 : -1) * (1.8 + Math.random() * 3.5) + (Math.random() - 0.5) * 2,
                    vy: -2.5 - Math.random() * 3.5,
                    rot: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.4,
                    len: 5 + Math.random() * 6,
                    color: g.color,
                    alpha: 1.0,
                    life: 35
                });
            }
        }
    }
    if (cutAny) {
        if (typeof playSound === 'function') playSound('leaf');
    }
}
window.checkStoryGrassSlashHitbox = checkStoryGrassSlashHitbox;

// Start Prologue Session
function initStoryPrologue(slotData) {
    window.isStoryMode = true;
    storyState.active = true;
    storyState.slotNum = slotData ? (slotData.slot || 1) : 1;
    storyState.title1Alpha = 0.0;
    storyState.title2Alpha = 0.0;
    storyState.lightningTimer = 0;
    storyState.flashAlpha = 0.0;
    storyState.guardian = null;
    storyState.restMenuOpen = false;
    storyState.backpackOpen = false;
    storyState.heroSelectOpen = false;
    storyState.airDialogueTimer = 0;
    storyState.earthDialogueTimer = 0;

    initForestScenery();

    // Setup 3-Tier Arena & Platforms
    ARENA_W = STORY_CONFIG.ARENA_W;
    ARENA_H = STORY_CONFIG.ARENA_H;
    FLOOR = STORY_CONFIG.FLOOR;
    camY = 0;

    // Reset game params BEFORE player creation and THEN set up Story platforms
    players = [];
    resetGameParams();
    setupStoryPlatforms();
    storyState.bluePowerUnlocked = !!(slotData && slotData.bluePowerUnlocked);
    storyState.guardianDefeated = !!(slotData && (slotData.guardianDefeated || slotData.bluePowerUnlocked || slotData.checkpointId === 'bench_2_underground' || slotData.checkpointId === 'forest_bench_campfire'));
    if (slotData && slotData.explored) {
        storyState.explored = Object.assign({ startForest: true }, slotData.explored);
    }
    sharedHeals = storyState.bluePowerUnlocked ? 3 : 0;
    maxSharedHeals = storyState.bluePowerUnlocked ? 3 : 0;
    sharedHealPoints = storyState.bluePowerUnlocked ? 12 : 0;

    let playerCount = window.storyPlayerCount || 1;
    numPlayers = playerCount;
    p1HeroSelection = 'WATER';

    let p1Keys = getStoryP1Keys();

    let isSavedAtBench3 = slotData && slotData.checkpointId === 'bench_3_mire';
    let isSavedAtBench2 = slotData && slotData.checkpointId === 'bench_2_underground';
    let isSavedAtBench1 = slotData && (slotData.checkpointId === 'forest_bench_campfire' || slotData.checkpointId === 'bench_campfire');

    if (slotData) {
        storyState.mireArenaCleared = !!slotData.mireArenaCleared;
        storyState.mireKeyCollected = !!slotData.mireKeyCollected;
        storyState.mireLockUnlocked = !!slotData.mireLockUnlocked;
        storyState.mireTitleFirstVisitDone = !!(slotData.mireTitleFirstVisitDone || isSavedAtBench3);
        storyState.mireHpSecretWallBroken = !!slotData.mireHpSecretWallBroken;
        storyState.mireHpShardCollected = !!slotData.mireHpShardCollected;
        storyState.mireSecretWallBroken = !!slotData.mireSecretWallBroken;
        storyState.mireBadgesCollected = !!slotData.mireBadgesCollected;
        storyState.castleGateUnlocked = !!slotData.castleGateUnlocked;
        storyState.mireBossDefeated = !!slotData.mireBossDefeated;
        storyState.mirePurified = !!slotData.mirePurified;
        storyState.spokeToStranger = !!slotData.spokeToStranger;
        storyState.waterRainBuffActive = !!slotData.waterRainBuffActive;
        storyState.healUnlocked = !!slotData.healUnlocked;
        storyState.healMaster = slotData.healMaster || null;
        storyState.unlockedCustomWalls = (slotData.unlockedCustomWalls && typeof slotData.unlockedCustomWalls === 'object') ? Object.assign({}, slotData.unlockedCustomWalls) : {};
        storyState.collectedMasks = (slotData.collectedMasks && typeof slotData.collectedMasks === 'object') ? Object.assign({}, slotData.collectedMasks) : {};
        storyState.customKeys = (slotData.customKeys && typeof slotData.customKeys === 'object') ? Object.assign({}, slotData.customKeys) : {};
        storyState.collectedPickups = (slotData.collectedPickups && typeof slotData.collectedPickups === 'object') ? Object.assign({}, slotData.collectedPickups) : {};
        if (storyState.mireLockUnlocked) {
            let pHole = (typeof platforms !== 'undefined' && Array.isArray(platforms)) ? platforms.find(p => p && p.isMireHoleBlock) : null;
            if (pHole) pHole.solid = false;
        }
        storyState.savedHeroEnergies = (slotData.savedHeroEnergies && typeof slotData.savedHeroEnergies === 'object') ? Object.assign({}, slotData.savedHeroEnergies) : {};
        storyState.allyMood = (slotData.allyMood && typeof slotData.allyMood === 'object') ? JSON.parse(JSON.stringify(slotData.allyMood)) : null;
        storyState.bossFightHistory = (slotData.bossFightHistory && typeof slotData.bossFightHistory === 'object') ? JSON.parse(JSON.stringify(slotData.bossFightHistory)) : null;
        storyState.mireBossFighters = Array.isArray(slotData.mireBossFighters) ? slotData.mireBossFighters.slice() : [];
        if (storyState.healUnlocked) {
            sharedHeals = (slotData.sharedHeals !== undefined) ? slotData.sharedHeals : 2;
            sharedHitCount = (slotData.sharedHitCount !== undefined) ? slotData.sharedHitCount : 0;
            maxSharedHeals = 3;
        }
    } else {
        storyState.mireLockUnlocked = false;
        storyState.mireTitleFirstVisitDone = false;
        storyState.collectedMasks = {};
        storyState.customKeys = {};
        storyState.collectedPickups = {};
        storyState.savedHeroEnergies = {};
        storyState.allyMood = null;
        storyState.bossFightHistory = null;
    }

    // Sync STORY_PICKUPS so collected masks/keys never respawn in this save
    if (Array.isArray(window.STORY_PICKUPS)) {
        for (let pk of window.STORY_PICKUPS) {
            if (!pk) continue;
            if (!slotData) {
                pk.collected = false;
                continue;
            }
            let kid = pk.keyId || pk.id || '';
            let alreadyPicked = !!(storyState.collectedPickups && storyState.collectedPickups[pk.id]);
            if (pk.kind === 'mask' && storyState.collectedMasks && storyState.collectedMasks[pk.id]) {
                alreadyPicked = true;
            } else if (pk.kind === 'key') {
                let hasKeyInState = !!(storyState.customKeys && storyState.customKeys[kid]);
                if (kid === 'key_qwah' || kid === 'mire_key') {
                    hasKeyInState = hasKeyInState || !!storyState.mireKeyCollected || !!(storyState.customKeys && (storyState.customKeys['key_qwah'] || storyState.customKeys['mire_key']));
                    if (storyState.mireLockUnlocked) {
                        alreadyPicked = true;
                    } else if (!hasKeyInState) {
                        // Anti-softlock: lock is still closed and player does not own the key -> keep key on ledge!
                        alreadyPicked = false;
                        if (storyState.collectedPickups) delete storyState.collectedPickups[pk.id];
                    } else {
                        alreadyPicked = true;
                        // Ensure key is visible in backpack if owned
                        if (Array.isArray(storyState.backpack) && !storyState.backpack.some(it => it && (it.id === 'key_qwah' || it.id === 'mire_key'))) {
                            addStoryBackpackItem({
                                id: 'key_qwah',
                                name: pk.name || 'Золотой Ключ',
                                icon: '🔑',
                                desc: 'Открывает древний замок в Мрачной топи.'
                            });
                        }
                    }
                } else if (hasKeyInState) {
                    alreadyPicked = true;
                }
            }
            pk.collected = alreadyPicked;
        }
    }

    storyState.heroAssignments = (slotData && slotData.heroAssignments) ? Object.assign({}, slotData.heroAssignments) : {
        WATER: 'P1',
        AIR: (playerCount === 2 ? 'P2' : 'AI'),
        EARTH: 'AI'
    };
    if (playerCount === 1 && storyState.heroAssignments.AIR === 'P2') storyState.heroAssignments.AIR = 'AI';
    if (playerCount === 1 && storyState.heroAssignments.EARTH === 'P2') storyState.heroAssignments.EARTH = 'AI';

    if (isSavedAtBench3 || isSavedAtBench2 || isSavedAtBench1) {
        let bId = isSavedAtBench3 ? 3 : (isSavedAtBench2 ? 2 : 1);
        let bx = (bId === 3) ? STORY_CONFIG.BENCH_3_X : ((bId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X);
        let by = (bId === 3) ? STORY_CONFIG.BENCH_3_Y : ((bId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR);
        storyState.currentRoom = (bId === 3) ? 3 : 1;

        storyState.activeBenchId = bId;
        storyState.step = 'BENCH_REST';
        storyState.stepTimer = 0;
        storyState.blackAlpha = 0.0;
        storyState.altarActive = false;
        storyState.jumpUnlocked = true;
        storyState.attackUnlocked = true;
        storyState.comboUnlocked = true;
        storyState.stanceUnlocked = true;
        storyState.isLyingDown = false;
        storyState.guardianDefeated = true;
        storyState.waterDropBonusDmg = 0.5;
        storyState.airMet = !!(slotData.airMet || isSavedAtBench2 || isSavedAtBench3);
        storyState.earthMet = !!(slotData.earthMet || isSavedAtBench2 || isSavedAtBench3);
        let maxPartyHp = getStoryMaxHp();
        storyState.checkpoint = { x: bx - 10, y: by, stance: slotData.currentStance || 'LIGHT', hp: maxPartyHp, benchId: bId };

        rebuildStoryPartyFromAssignments(bx, by);
        if (players[0] && slotData.currentStance) {
            players[0].stance = slotData.currentStance;
        }

        if (bId === 3) {
            camX = bx - GAME_WIDTH / 2;
            camY = by - GAME_HEIGHT / 2;
        } else {
            camX = Math.max(-480, Math.min(STORY_CONFIG.ARENA_W - GAME_WIDTH, bx - GAME_WIDTH * 0.35));
            camY = Math.max(-320, Math.min(560, by - 350));
        }
    } else {
        // FRESH PROLOGUE START (Lying down in the night forest at x = 120)
        storyState.activeBenchId = 1;
        storyState.step = 'DARK_FADE';
        storyState.stepTimer = 0;
        storyState.blackAlpha = 1.0;
        storyState.altarActive = true;
        storyState.jumpUnlocked = false;
        storyState.attackUnlocked = false;
        storyState.comboUnlocked = false;
        storyState.stanceUnlocked = false;
        storyState.isLyingDown = true;
        storyState.guardianDefeated = false;
        storyState.waterDropBonusDmg = 0;
        storyState.airMet = false;
        storyState.earthMet = false;
        storyState.checkpoint = { x: STORY_CONFIG.START_X, y: STORY_CONFIG.FLOOR, stance: 'LIGHT', hp: 5, benchId: 0 };

        let p1 = createPlayer(1, 'WATER', p1Keys, p1InputType, STORY_CONFIG.START_X);
        p1.maxHp = 5;
        p1.hp = 5;
        p1.purpleHp = 0;
        p1.stance = 'LIGHT';
        p1.abilities = { top: 'shuriken', mid: 'shuriken', bot: 'shuriken' };
        p1.x = STORY_CONFIG.START_X;
        p1.y = STORY_CONFIG.FLOOR - 14;
        p1.lastSafeX = p1.x;
        p1.lastSafeY = p1.y;
        p1.vx = 0;
        p1.vy = 0;
        applyBadgesToPlayer(p1, true);
        players.push(p1);

        camX = 0;
        camY = 0;
    }

    // Restore Metroidvania progression, backpack items, abilities, and broken walls from saved slot
    if (slotData) {
        if (slotData.backpack && Array.isArray(slotData.backpack)) {
            storyState.backpack = slotData.backpack.map(it => Object.assign({}, it));
        }
        // If player owns the Mire/Golden Key and the lock is still closed, ensure it is visible in Backpack
        if (!storyState.mireLockUnlocked && (storyState.mireKeyCollected || (storyState.customKeys && (storyState.customKeys['key_qwah'] || storyState.customKeys['mire_key'])))) {
            if (!Array.isArray(storyState.backpack)) storyState.backpack = [];
            if (!storyState.backpack.some(it => it && (it.id === 'key_qwah' || it.id === 'mire_key'))) {
                storyState.backpack.push({
                    id: 'key_qwah',
                    name: 'Золотой Ключ',
                    icon: '🔑',
                    desc: 'Открывает древний замок в Мрачной топи.'
                });
            }
        }
        if (slotData.dashUnlocked) {
            storyState.dashUnlocked = true;
            storyState.dashMaster = slotData.dashMaster || 'WATER';
        }
        if (slotData.dashScrollCollected) storyState.dashScrollCollected = true;
        // Restore Trials cleared flag so Dash Scroll & Catacombs always work after loading a save!
        if (storyState.bluePowerUnlocked && typeof storyTrials !== 'undefined' && storyTrials) {
            storyTrials.trialsCleared = true;
            storyTrials.active = false;
            if (!storyTrials.stage || storyTrials.stage < 5) storyTrials.stage = 5;
        }
        // Anti-softlock: if Dash Scroll was already picked up but Dash isn't unlocked and scroll isn't in backpack, restore it!
        if (storyState.dashScrollCollected && !storyState.dashUnlocked) {
            if (!Array.isArray(storyState.backpack)) storyState.backpack = [];
            if (!storyState.backpack.some(it => it && it.id === 'dash_scroll')) {
                storyState.backpack.push({
                    id: 'dash_scroll',
                    name: 'Свиток Рывка',
                    icon: '📜',
                    isScroll: true,
                    desc: 'Энергетический свиток света. Активируйте на скамейке у костра!'
                });
            }
        }
        if (slotData.flaskDewCollected) storyState.flaskDewCollected = true;
        if (slotData.room1VinesBroken) storyState.room1VinesBroken = true;
        if (slotData.room1SecretWallBroken) storyState.room1SecretWallBroken = true;
        if (slotData.room2OneWayBroken) storyState.room2OneWayBroken = true;
        setupStoryPlatforms(); // Refresh platform solidities with restored broken wall flags!
    }

    // Boss of arena is deactivated during story
    boss.hp = 0;
    boss.maxHp = 10;
    boss.x = -9999;
    boss.y = -9999;
    boss.state = "INACTIVE";

    // Setup touch UI visibility
    updateStoryTouchUIVisibility();
}
window.initStoryPrologue = initStoryPrologue;
window.launchStoryPrologue = initStoryPrologue;

// Configure Mobile Touch Controls based on unlocked abilities
function updateStoryTouchUIVisibility() {
    let mobUi = document.getElementById("mobile-ui");
    if (!mobUi || p1InputType !== 'TOUCH') return;

    mobUi.style.display = "flex";
    let btnJmp = document.getElementById("m-jmp");
    let btnAtk = document.getElementById("m-atk");
    let btnSpec = document.getElementById("m-spec");
    let btnStance = document.getElementById("m-stance");
    let btnDash = document.getElementById("m-dash");
    let btnHeal = document.getElementById("m-heal");
    let btnLight = document.getElementById("m-light");

    let btnBackpack = document.getElementById("m-backpack");
    let btnHeroSelect = document.getElementById("m-hero-select");

    if (btnJmp) btnJmp.style.display = storyState.jumpUnlocked ? "flex" : "none";
    if (btnAtk) btnAtk.style.display = storyState.attackUnlocked ? "flex" : "none";
    if (btnSpec) btnSpec.style.display = storyState.comboUnlocked ? "flex" : "none";
    if (btnStance) btnStance.style.display = storyState.stanceUnlocked ? "flex" : "none";
    if (btnDash) btnDash.style.display = storyState.dashUnlocked ? "flex" : "none";
    if (btnHeal) btnHeal.style.display = (storyState.scrollRitual && storyState.scrollRitual.stage === 'PROMPT_HEAL') ? "flex" : (storyState.healUnlocked ? "flex" : "none");
    if (btnLight) btnLight.style.display = secretMode ? "flex" : "none";
    if (btnBackpack) btnBackpack.style.display = (storyState.activeBenchId >= 1 || (storyState.backpack && storyState.backpack.length > 0) || storyState.earthMet) ? "flex" : "none";
    if (btnHeroSelect) btnHeroSelect.style.display = (storyState.airMet || storyState.earthMet || storyState.step === 'BENCH_REST') ? "flex" : "none";
    if (typeof window.updateMobileCarrotButtonVisibility === 'function') window.updateMobileCarrotButtonVisibility();
}

// Get player-friendly control hint depending on selected layout
// Get player-friendly control hint depending on selected layout
function getControlPrompt(actionType) {
    let isTouch = (p1InputType === 'TOUCH');
    let isShooter = (p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER');
    let isGamepad = (p1InputType === 'GAMEPAD');

    if (actionType === 'MOVE') {
        if (isTouch) return "Двигайте джойстик для перемещения";
        if (isShooter) return "Клавиши [A] / [D] — движение";
        if (isGamepad) return "Стик / D-Pad — движение";
        return "Стрелочки [←] [→] — движение";
    }
    if (actionType === 'JUMP') {
        if (isTouch) return "Кнопка [JMP] — прыжок";
        if (isShooter) return "Клавиша [Пробел] — прыжок";
        if (isGamepad) return "Кнопка [A] — прыжок";
        return "Клавиша [Z] — прыжок";
    }
    if (actionType === 'ATTACK') {
        if (isTouch) return "Нажмите [ATK] — атака демоническим клинком";
        if (isShooter) return "Нажмите [ЛКМ] — атака демоническим клинком";
        if (isGamepad) return "Нажмите [X] — атака демоническим клинком";
        return "Нажмите [X] для атаки демоническим клинком";
    }
    if (actionType === 'COMBO') {
        if (isTouch) return "Комбо: [ATK] + [SPEC] — Водяная Капля";
        if (isShooter) return "Комбо: [ЛКМ] + [ПКМ] — Водяная Капля";
        if (isGamepad) return "Комбо: [X] + [RB] — Водяная Капля";
        return "Комбо: [X] + [F] — Водяная Капля";
    }
    if (actionType === 'STANCE') {
        if (isTouch) return "Нажмите [S], чтобы скрыть демона и вернуть Свет";
        if (isShooter) return "Нажмите [R], чтобы скрыть демона и вернуть Свет";
        if (isGamepad) return "Нажмите [LB], чтобы скрыть демона и вернуть Свет";
        return "Нажмите [S], чтобы скрыть демона и вернуть Свет";
    }
    return "";
}

function getDownPrompt() {
    let isTouch = (p1InputType === 'TOUCH');
    let isShooter = (p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER');
    let isGamepad = (p1InputType === 'GAMEPAD');
    if (isTouch) return "Джойстик [Вниз]";
    if (isShooter) return "Клавиша [S]";
    if (isGamepad) return "D-Pad [Вниз]";
    return "Стрелочка [↓]";
}

// Safe helper to check key inputs without throwing if undefined or non-array
function checkKeyInput(keysObj, prop) {
    if (!keysObj || !keysObj[prop]) return false;
    let val = keysObj[prop];
    if (typeof isKeyPressed === 'function') {
        return isKeyPressed(val);
    }
    if (typeof val === 'string') return !!keys[val];
    if (Array.isArray(val)) return val.some(k => !!keys[k]);
    return false;
}

// Safe helper to clear key inputs without throwing if undefined or non-array
function clearKeyInput(keysObj, prop) {
    if (!keysObj || !keysObj[prop]) return;
    let val = keysObj[prop];
    if (typeof val === 'string') {
        keys[val] = false;
    } else if (Array.isArray(val)) {
        for (let k of val) {
            if (k) keys[k] = false;
        }
    }
}

// Trigger Altar Lightning Strike with dramatic suspense
function triggerAltarLightning(p1) {
    if (storyState.step === 'LIGHTNING_WINDUP' || storyState.step === 'LIGHTNING' || storyState.step.startsWith('TITLE')) return;
    storyState.step = 'LIGHTNING_WINDUP';
    storyState.stepTimer = 0;
    p1.vx = 0;
    p1.vy = 0;
    if (typeof playSound === 'function') playSound('wind');
}

// Main Story Mode Update Loop
function updateStoryMode() {
    if (!storyState.active) return;
    let p1 = players[0];
    if (!p1) return;

    storyState.stepTimer++;

    // Update universal dialogue and cutscene state
    updateStoryDialogue();
    updateAncientRitual();

    // Track exploration for the Metroidvania Fog of War Map
    if (!storyState.explored) storyState.explored = { startForest: true };
    let curPx = p1.x;
    let curPy = p1.y;
    if (curPy > 200 && curPy < 500) {
        if (curPx < 1400) storyState.explored.startForest = true;
        if (curPx >= 1400 && curPx < 2600) storyState.explored.altar = true;
        if (curPx >= 2600 && curPx < 3820) storyState.explored.bench1 = true;
        if (curPx >= 3820) storyState.explored.pond = true;
    } else if (curPy < 120) {
        storyState.explored.upperTier = true;
        if (curPx >= 1400 && curPx <= 2200) storyState.explored.airZone = true;
    } else if (curPy >= 500) {
        if (curPx < 200) storyState.explored.cliffShaft = true;
        if (curPx >= 200 && curPx < 900) storyState.explored.lowerTier = true;
        if (curPx >= 900 && curPx < 1350) storyState.explored.earthZone = true;
        if (curPx >= 1350 && curPx < 1700) storyState.explored.bench2 = true;
        if (curPx >= 1700 && curPx < 2500) storyState.explored.trialsGates = true;
        if (curPx >= 4780 && curPx <= 6300) storyState.explored.trialsArena = true;
        if (curPx > 6300) storyState.explored.rewardRoom = true;
    }
    if (typeof storyTrials !== 'undefined' && storyTrials.active) {
        storyState.explored.trialsArena = true;
    }

    // Freeze players if dialogue or ritual cutscene is running
    if (storyDialogue.active || (storyRitual.active && storyRitual.phase !== 'IDLE')) {
        for (let pl of players) {
            if (pl) {
                pl.vx = 0;
                pl.moving = false;
            }
        }
    }

    // Check [S] key press to hide Demon and return to Light after Guardian is defeated
    // (Checked FIRST before ability key clearing so it responds instantly!)
    if (storyState.step === 'GUARDIAN_DEFEATED') {
        let stanceKey = (p1.keys && p1.keys.stance) ? p1.keys.stance : ((p1InputType === 'KEYBOARD_2' || p1InputType === 'KEYBOARD_SHOOTER') ? 'KeyR' : 'KeyS');
        let sPressed = isKeyPressed(stanceKey) || 
                       (typeof touchInputs !== 'undefined' && touchInputs && (touchInputs.stance || touchInputs['S']));
        if (sPressed) {
            p1.stance = 'LIGHT';
            storyState.stanceUnlocked = true;
            storyState.step = 'GO_TO_BENCH';
            storyState.stepTimer = 0;
            updateStoryTouchUIVisibility();
            if (typeof playSound === 'function') playSound('lightChime');
            if (typeof triggerShake === 'function') triggerShake(3, 8);
        }
    }

    // Update Guardian Vine Barrier Retraction (Blocks path to Bench 1 until Guardian defeated + 2 seconds)
    if (storyState.guardianDefeated) {
        if (storyState.guardianVineTimer > 0) {
            storyState.guardianVineTimer--;
            if (storyState.guardianVineTimer === 0) {
                storyState.guardianVineRetracting = true;
                if (typeof playSound === 'function') {
                    playSound('parry');
                    playSound('lightChime');
                }
                if (typeof triggerShake === 'function') triggerShake(2, 8);
            }
        } else if (storyState.guardianVineRetracting && (storyState.guardianVineProgress || 0) < 1.0) {
            storyState.guardianVineProgress = (storyState.guardianVineProgress || 0) + 0.02;
            if (storyState.guardianVineProgress >= 1.0) {
                storyState.guardianVineProgress = 1.0;
                storyState.guardianVineRetracting = false;
            }
            // Spawn leaf and moss particles drifting as vines pull back
            if (!storyState.guardianVineParticles) storyState.guardianVineParticles = [];
            for (let i = 0; i < 3; i++) {
                let prog = storyState.guardianVineProgress;
                let isTop = Math.random() < 0.5;
                let py = isTop 
                    ? STORY_CONFIG.UPPER_FLOOR + (187 * (1 - prog))
                    : STORY_CONFIG.FLOOR - (187 * (1 - prog));
                storyState.guardianVineParticles.push({
                    x: 3380 + Math.random() * 32,
                    y: py + (Math.random() - 0.5) * 10,
                    vx: (Math.random() - 0.5) * 2.5,
                    vy: isTop ? -(0.5 + Math.random() * 2) : (0.5 + Math.random() * 2),
                    size: 2 + Math.random() * 3,
                    alpha: 1.0,
                    color: Math.random() < 0.6 ? '#4ade80' : (Math.random() < 0.5 ? '#22c55e' : '#86efac'),
                    life: 30 + Math.random() * 25
                });
            }
            // Open platform when 70% retracted
            if (storyState.guardianVineProgress >= 0.7) {
                let vPlat = platforms.find(p => p && p.isGuardianVineBarrier);
                if (vPlat) vPlat.solid = false;
            }
        }
    }

    // Update Vine Retraction Particles
    if (storyState.guardianVineParticles && storyState.guardianVineParticles.length > 0) {
        for (let i = storyState.guardianVineParticles.length - 1; i >= 0; i--) {
            let pt = storyState.guardianVineParticles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.alpha -= 0.03;
            pt.life--;
            if (pt.alpha <= 0 || pt.life <= 0) {
                storyState.guardianVineParticles.splice(i, 1);
            }
        }
    }

    // 1. Filter Player Controls based on progressive unlock
    if (storyState.isLyingDown) {
        p1.vx = 0;
        p1.vy = 0;
        p1.y = STORY_CONFIG.FLOOR - 14;
        // Wake up when pressing horizontal move or jump
        let movePressed = (p1.keys && (isKeyPressed(p1.keys.left) || isKeyPressed(p1.keys.right))) || 
                          keys['ArrowLeft'] || keys['ArrowRight'] || keys['KeyA'] || keys['KeyD'] ||
                          (typeof touchInputs !== 'undefined' && touchInputs && (touchInputs.left || touchInputs.right));
        if (storyState.jumpUnlocked && ((p1.keys && isKeyPressed(p1.keys.jump)) || keys['KeyZ'] || keys['Space'] || (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.jump))) {
            movePressed = true;
        }
        if (movePressed) {
            storyState.isLyingDown = false;
            p1.y = STORY_CONFIG.FLOOR - 50;
        }
    }

    // Progressive ability locks for Player 1 during prologue (handled per-player in updatePlayer)
    if (!storyState.jumpUnlocked) {
        clearKeyInput(p1.keys, 'jump');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.jump = false;
    }
    if (!storyState.attackUnlocked) {
        clearKeyInput(p1.keys, 'attack');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.atk = false;
    }
    if (!storyState.comboUnlocked) {
        clearKeyInput(p1.keys, 'special');
        clearKeyInput(p1.keys, 'dagger');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.spec = false;
    }
    if (!storyState.stanceUnlocked) {
        clearKeyInput(p1.keys, 'stance');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.stance = false;
    }
    if (!storyState.dashUnlocked) {
        clearKeyInput(p1.keys, 'dash');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.dash = false;
    }
    if (!storyState.healUnlocked) {
        clearKeyInput(p1.keys, 'heal');
        if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.heal = false;
    }

    // 2. State Machine Transitions (deliberate, slow, cinematic pacing)
    switch (storyState.step) {
        case 'DARK_FADE':
            // Very smooth fade-in over 180 frames (3.0 seconds)
            storyState.blackAlpha = Math.max(0, 1.0 - (storyState.stepTimer / 180));
            if (storyState.stepTimer >= 180) {
                storyState.blackAlpha = 0;
                storyState.step = 'WALK_PROMPT';
                storyState.stepTimer = 0;
            }
            break;

        case 'WALK_PROMPT':
            // Generous walking exploration time: 600 frames (10 seconds) or when player has explored forward (x > 650)
            if (storyState.stepTimer >= 600 || p1.x > 650) {
                storyState.jumpUnlocked = true;
                updateStoryTouchUIVisibility();
                storyState.step = 'JUMP_PROMPT';
                storyState.stepTimer = 0;
                if (typeof playSound === 'function') playSound('lightChime');
            }
            break;

        case 'JUMP_PROMPT':
            // Generous jumping exploration time: 450 frames (7.5 seconds) or when player has explored forward (x > 1200)
            if (storyState.stepTimer >= 450 || p1.x > 1200) {
                storyState.step = 'SEEK_ALTAR';
                storyState.stepTimer = 0;
            }
            if (Math.abs(p1.x - STORY_CONFIG.ALTAR_X) < 70) {
                triggerAltarLightning(p1);
            }
            break;

        case 'SEEK_ALTAR':
            // When approaching altar at x = 2000
            if (Math.abs(p1.x - STORY_CONFIG.ALTAR_X) < 70) {
                triggerAltarLightning(p1);
            }
            break;

        case 'LIGHTNING_WINDUP':
            p1.vx = 0;
            p1.vy = 0;
            storyState.altarPulse = (storyState.stepTimer / 50);
            if (storyState.stepTimer >= 50) {
                storyState.step = 'LIGHTNING';
                storyState.stepTimer = 0;
                storyState.lightningTimer = 60;
                storyState.flashAlpha = 1.0;
                if (typeof screenShake !== 'undefined') {
                    screenShake.timer = 55;
                    screenShake.mag = 26;
                }
                if (typeof playSound === 'function') playSound('parry');
            }
            break;

        case 'LIGHTNING':
            storyState.flashAlpha = Math.max(0, storyState.flashAlpha - 0.02);
            if (storyState.stepTimer >= 60) {
                storyState.step = 'TITLE_PAUSE';
                storyState.stepTimer = 0;
                storyState.blackAlpha = 1.0;
            }
            break;

        case 'TITLE_PAUSE':
            // Deep suspenseful black pause: 90 frames (1.5 seconds)
            if (storyState.stepTimer >= 90) {
                storyState.step = 'TITLE_1';
                storyState.stepTimer = 0;
                storyState.title1Alpha = 0.0;
            }
            break;

        case 'TITLE_1':
            // Smooth slow fade-in over 70 frames, then held until 160 frames (2.7 seconds)
            storyState.title1Alpha = Math.min(1.0, storyState.stepTimer / 70);
            if (storyState.stepTimer >= 160) {
                storyState.step = 'TITLE_2';
                storyState.stepTimer = 0;
                storyState.title2Alpha = 1.0;
                if (typeof screenShake !== 'undefined') {
                    screenShake.timer = 20;
                    screenShake.mag = 12;
                }
                if (typeof playSound === 'function') playSound('parry');
            }
            break;

        case 'TITLE_2':
            // Hold both titles suspended in the void for a full 3.0 seconds (180 frames)
            if (storyState.stepTimer >= 180) {
                storyState.step = 'TITLE_FADE';
                storyState.stepTimer = 0;
            }
            break;

        case 'TITLE_FADE':
            // Very slow, respectful fade out over 120 frames (2.0 seconds)
            storyState.title1Alpha = Math.max(0, storyState.title1Alpha - 0.015);
            storyState.title2Alpha = Math.max(0, storyState.title2Alpha - 0.015);
            storyState.blackAlpha = Math.max(0, storyState.blackAlpha - 0.015);

            if (storyState.title1Alpha <= 0 && storyState.title2Alpha <= 0 && storyState.blackAlpha <= 0) {
                storyState.blackAlpha = 0;
                storyState.step = 'WAKE_DEMON';
                storyState.stepTimer = 0;
                storyState.altarActive = false; // Violet glow extinguished
                p1.stance = 'DEMON'; // Awaken in Demon Stance!
                p1.hp = 5;
                p1.maxHp = 5;
                p1.purpleHp = 0; // Pure 5 base HP with demonic purple styling, no extra phantom purple masks!
                storyState.attackUnlocked = true;
                storyState.comboUnlocked = true;
                storyState.checkpoint = { x: STORY_CONFIG.ALTAR_X - 20, stance: 'DEMON', hp: 5 };
                updateStoryTouchUIVisibility();
                if (typeof playSound === 'function') playSound('demonRoar');
            }
            break;

        case 'WAKE_DEMON':
            // Generous practice window in Demon form: 500 frames (8.3 seconds)
            // Player walks, jumps, slashes with [X] in demon form, realizes they got the Demon!
            if (storyState.stepTimer >= 500) {
                storyState.step = 'SPAWN_GUARDIAN';
                storyState.stepTimer = 0;
                spawnWaterGuardian();
            }
            break;

        case 'SPAWN_GUARDIAN':
            if (storyState.guardian) {
                updateWaterGuardian();
                if (storyState.stepTimer >= 120) {
                    storyState.step = 'GUARDIAN_FIGHT';
                    storyState.stepTimer = 0;
                    storyState.comboUnlocked = true;
                    updateStoryTouchUIVisibility();
                }
            }
            break;

        case 'GUARDIAN_FIGHT':
            if (storyState.guardian) {
                updateWaterGuardian();
                if (storyState.guardian.hp <= 0) {
                    storyState.guardian = null;
                    storyState.guardianDefeated = true;
                    storyState.waterDropBonusDmg = 0.5; // Timur: "после победы над тем боссом вода наносит атакой воды на 0.5 больше урона"
                    storyState.step = 'GUARDIAN_DEFEATED';
                    storyState.stepTimer = 0;
                    storyState.guardianVineTimer = 120; // 2 seconds delay before vines retract!
                    storyState.guardianVineProgress = 0;
                    storyState.guardianVineRetracting = false;
                    if (typeof playSound === 'function') playSound('parry');
                }
            }
            break;

        case 'GUARDIAN_DEFEATED':
            // Handled at top of updateStoryMode when S is pressed
            break;

        case 'GO_TO_BENCH': {
            // 0. DEMON WITNESS RULE:
            // - If Water is ALONE and nobody except Demons sees him, he CAN enter Demon form!
            // - If ANY non-demon (party companion, NPC, or non-demon creature) sees Demon Water -> counts as DEATH!
            let waterPl = players.find(pl => pl && pl.type === 'WATER' && pl.hp > 0);
            storyState.demonAuraTimer = 0;
            if (waterPl && waterPl.stance === 'DEMON') {
                let witnessReason = "";
                let witnessQuote = "";

                // 1) Active party companions walking with Water
                let activeCompanions = players.filter(ally => ally && ally.id !== waterPl.id && ally.hp > 0);
                let nearAirNpc = (!storyState.airMet && waterPl.y < 80 && Math.abs(waterPl.x - STORY_CONFIG.AIR_NPC_X) < 380);
                let nearEarthNpc = (!storyState.earthMet && waterPl.y > 550 && waterPl.y < 1000 && Math.abs(waterPl.x - STORY_CONFIG.EARTH_NPC_X) < 380);
                let nearTetya = (storyState.inTrials || (Math.abs(waterPl.x - 6890) < 420 && Math.abs(waterPl.y - 790) < 250));
                let nearStranger = (storyState.currentRoom === 3 && Math.abs(waterPl.x - 3100) < 340 && Math.abs(waterPl.y - 3670) < 210);
                let nearCustomNpc = Array.isArray(window.STORY_NPCS) && window.STORY_NPCS.some(n =>
                    n && n.kind !== 'tablet' && !n.isDemon && Math.abs(waterPl.x - n.x) < 340 && Math.abs(waterPl.y - n.y) < 190
                );

                if (activeCompanions.length > 0 || nearAirNpc || nearEarthNpc) {
                    witnessReason = "Союзники увидели ваш облик Демона!";
                    if (activeCompanions.some(a => a.type === 'EARTH') || nearEarthNpc) {
                        witnessQuote = "🌿 «Стой... Ты что, ДЕМОН?!»";
                    } else {
                        witnessQuote = "💨 «Подожди... Ты же ДЕМОН?!»";
                    }
                } else if (nearTetya || nearStranger || nearCustomNpc) {
                    witnessReason = "Жители мира заметили ваш облик Демона!";
                } else {
                    // 2) Non-demon creatures within line of sight (Demons do NOT count!)
                    const inSight = (ex, ey) => Math.abs(waterPl.x - ex) < 330 && Math.abs(waterPl.y - ey) < 170;
                    let seenByCreature =
                        ((storyState.mossCrawlers || []).some(e => e && e.hp > 0 && inSight(e.x, e.y))) ||
                        ((storyState.silkFlies || []).some(e => e && e.hp > 0 && inSight(e.x, e.y))) ||
                        ((storyState.sporeSpitters || []).some(e => e && e.hp > 0 && inSight(e.x, e.y))) ||
                        ((storyState.mireArenaEnemies || []).some(e => e && e.hp > 0 && e.type !== 'DEMON' && inSight(e.x, e.y))) ||
                        ((window.STORY_CUSTOM_ENEMIES || []).some(e => e && !e.dead && !e.isDemon && inSight(e.x, e.y)));
                    if (seenByCreature) {
                        witnessReason = "Обитатели мира заметили облик Демона!";
                    }
                }

                if (witnessReason) {
                    storyState.step = 'DEMON_EXPOSED';
                    storyState.stepTimer = 0;
                    storyState.exposedReason = witnessReason;
                    storyState.exposedQuote = witnessQuote;
                    if (typeof screenShake !== 'undefined') { screenShake.timer = 35; screenShake.mag = 16; }
                    if (typeof playSound === 'function') playSound('parry');
                    break;
                }
            }

            // 1. Check if ANY player in the party sits on Bench 1 (3600, 350) or Bench 2 (1450, 850)
            // Timur: "если хоть один садится на скамейку - то все садятся"
            if (storyState.stepTimer > 22) {
                for (let pl of players) {
                    if (!pl || pl.isAi) continue;
                    let downPressed = (pl.keys && isKeyPressed(pl.keys.down)) ||
                                      (pl.id === 1 && (keys['ArrowDown'] || (p1InputType === 'KEYBOARD_2' && keys['KeyS']) || (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down))) ||
                                      (pl.id === 2 && (keys['KeyS'] || keys['ArrowDown']));
                    if (!downPressed) continue;

                    if (Math.abs(pl.x - STORY_CONFIG.BENCH_X) < 85 && Math.abs(pl.y - (STORY_CONFIG.FLOOR - 50)) < 75) {
                        restAtCampfire(1);
                        break;
                    }
                    if (Math.abs(pl.x - STORY_CONFIG.BENCH_2_X) < 85 && Math.abs(pl.y - (STORY_CONFIG.BENCH_2_Y - 50)) < 85) {
                        restAtCampfire(2);
                        break;
                    }
                }
            }

            // 2. Check encounter with AIR (💨) on the Upper Tier (X = 1800, Y = -25)
            // Timur: "если дойти до какого то места на том верхнем полу то там ты встретишь воздуха, который скажет 'хей, дружище пошли вместе'"
            if (!storyState.airMet) {
                for (let pl of players) {
                    if (pl && pl.y < 30 && Math.abs(pl.x - STORY_CONFIG.AIR_NPC_X) < 115) {
                        storyState.airMet = true;
                        storyState.airDialogueTimer = 0;
                        spawnStoryCompanionHero('AIR', STORY_CONFIG.AIR_NPC_X, STORY_CONFIG.AIR_NPC_Y - 50);
                        startStoryDialogue([
                            { speaker: 'AIR', name: 'Воздух', text: 'Хей, дружище, пошли вместе!' }
                        ], () => {
                            if (typeof playSound === 'function') playSound('lightChime');
                        });
                        break;
                    }
                }
            }

            // 3. When dropping down the Left Cliff Shaft (X < -60) to the Lower Underground Tier (Y > 680),
            // make sure any companion (P2 or AI) drops down together with the leader!
            if (storyState.airMet && p1.y > 620) {
                for (let i = 1; i < players.length; i++) {
                    let comp = players[i];
                    if (comp && comp.y < 200) {
                        comp.x = -240 + i * 35;
                        comp.y = 360;
                        comp.vx = 0;
                        comp.vy = 4;
                    }
                }
            }

            // 4. Check encounter with EARTH (🌿) on the Lower Underground Tier (X = 1100, Y = 850)
            // Timur: "когда они падают и доходят до какого то момента справа то земля им говорит 'вы чего так долго? я вас уже заждалась' и они идут вместе"
            if (!storyState.earthMet) {
                for (let pl of players) {
                    if (pl && pl.y > 650 && Math.abs(pl.x - STORY_CONFIG.EARTH_NPC_X) < 125) {
                        storyState.earthMet = true;
                        storyState.earthDialogueTimer = 0;
                        spawnStoryCompanionHero('EARTH', STORY_CONFIG.EARTH_NPC_X, STORY_CONFIG.EARTH_NPC_Y - 50);
                        startStoryDialogue([
                            { speaker: 'EARTH', name: 'Земля', text: 'Вы чего так долго? Я вас уже заждалась!' }
                        ], () => {
                            if (typeof playSound === 'function') playSound('lightChime');
                        });
                        break;
                    }
                }
            }

            // 5. Standing near Gate of the Trials at X = 1850, Y = 850 (strictly at the portal door only)
            if (!storyState.inTrials && (!storyTrials || !storyTrials.trialsCleared)) {
                let p1 = players[0];
                let nearGate = p1 && (p1.y >= 750 && p1.y <= 855) && (Math.abs((p1.x + p1.width / 2) - 1878) <= 45);
                storyState.nearTrialsGate = !!nearGate;
                if (nearGate && storyState.airMet && storyState.earthMet) {
                    let kDown = checkKeyInput(p1.keys, 'down') || keys['ArrowDown'] || keys['KeyS'] || (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down);
                    if (kDown) {
                        clearKeyInput(p1.keys, 'down');
                        keys['ArrowDown'] = false;
                        keys['KeyS'] = false;
                        if (typeof enterStoryTrialsViaGate === 'function') {
                            enterStoryTrialsViaGate();
                        }
                    }
                }
            } else {
                storyState.nearTrialsGate = false;
            }

            if (storyTrials.trialsCleared && !storyState.bluePowerUnlocked && !storyRitual.active && !storyDialogue.active && p1 && p1.x >= 6680 && p1.x <= 7720 && p1.y > 600 && p1.y < 900) {
                storyState.tetyaSceneStarted = true;
                let earthPl = players.find(pl => pl && pl.type === 'EARTH');
                let airPl = players.find(pl => pl && pl.type === 'AIR');
                let waterPl = players[0];

                if (earthPl) { earthPl.x = 6730; earthPl.y = 800; earthPl.vx = 0; earthPl.facingRight = true; }
                if (airPl) { airPl.x = 6790; airPl.y = 800; airPl.vx = 0; airPl.facingRight = true; }
                if (waterPl) { waterPl.x = 6850; waterPl.y = 800; waterPl.vx = 0; waterPl.facingRight = true; }

                startStoryDialogue([
                    { speaker: 'TETYA', name: 'Тётя', text: 'Вы выстояли перед испытательным демоном. Немногим удавалось дойти до этого зала... Вы доказали, что умеете прикрывать спины друг друга.' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'В этом сундуке хранится древняя светлая сила и именно она является противоположностью силе демона.' },
                    { speaker: 'AIR', name: 'Воздух', text: 'Ого! Она буквально светится чистой энергией!' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'Именно так. И из-за того что она противоположна силе демона, носитель этой силы сможет наносить огромный урон демонам.' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'Поэтому мы искали людей что смогут носить ее и уничтожать демонов.' },
                    { speaker: 'WATER', name: 'Вода', text: 'Стоп стоп! А почему именно мы?' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'Не зависимо от вашего возраста, вы показали самый большой результат на испытанях и теперь нам нужна ваша сила.' },
                    { speaker: 'EARTH', name: 'Земля', text: 'Что-то звучит слишком нечестно, тут должен быть подвох...' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'И да совсем забыла, эта сила является "связанной", потому что на самом деле это одна единая сила, он мы разделим ее на несколько кусочков, на несколько человек...' },
                    { speaker: 'TETYA', name: 'Тётя', text: '...и это значит что если один носитель ее погибнет или будет находится в предсмертном состоянии, то эта сила попытается его спасти, но пока пытается это сделать может сама разорваться и погубить всех остальных. А может и спасти его, но только самой этой силы может уже не остаться.' },
                    { speaker: 'TETYA', name: 'Тётя', text: 'И сейчас вы получите ее...' }
                ], () => {
                    startAncientRitualCutscene();
                });
            }

            // 7. Return portal at X = 7520 in Chamber of Ancient Power
            if (storyState.bluePowerUnlocked && p1 && p1.x >= 7480 && p1.x <= 7720 && p1.y > 600 && p1.y < 900) {
                if (typeof playSound === 'function') playSound('lightChime');
                if (typeof playSound === 'function') playSound('parry');
                if (typeof triggerShake === 'function') triggerShake(5, 10);
                flashAlpha = 0.5;
                storyTrials.active = false;
                storyState.inTrials = false;

                // Place party seated at Bench 2 (X = 1450, Y = 850)
                storyState.activeBenchId = 2;
                storyState.checkpoint = { x: 1450, y: 850, benchId: 2, stance: 'LIGHT' };
                storyState.step = 'BENCH_REST';
                storyState.stepTimer = 0;
                let bx = STORY_CONFIG.BENCH_2_X;
                let by = STORY_CONFIG.BENCH_2_Y;
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (pl) {
                        pl.x = bx + (idx === 0 ? 0 : (idx === 1 ? -32 : 32));
                        pl.y = by - 10;
                        pl.vx = 0;
                        pl.vy = 0;
                        pl.hp = pl.maxHp || 5;
                        pl.isDowned = false;
                    }
                }
                camX = bx - GAME_WIDTH / 2;
                camY = 470;
            }

            // 7b. Interactive conversation with Тётя in Chamber of Ancient Power
            if (storyState.bluePowerUnlocked && !storyDialogue.active && (!storyRitual || !storyRitual.active)) {
                let nearTetya = p1 && Math.abs(p1.x - 7060) < 65 && p1.y > 600;
                storyState.nearTetya = nearTetya;

                if (nearTetya) {
                    let ePressed = isKeyPressed(['KeyE', 'KeyУ', 'KeyW', 'KeyЦ', 'ArrowUp']) || 
                                   (typeof touchInputs !== 'undefined' && touchInputs && (touchInputs.up || touchInputs.atk));
                    
                    if (ePressed && !p1.prevTetyaTalkKey) {
                        p1.prevTetyaTalkKey = true;
                        triggerTetyaFollowupDialogue();
                    } else if (!ePressed) {
                        p1.prevTetyaTalkKey = false;
                    }
                }
            }

            // 8. Update Trials engine if active
            if (typeof storyTrials !== 'undefined' && storyTrials.active) {
                updateStoryTrials();
            }
            break;
        }

        case 'DEMON_EXPOSED': {
            for (let pl of players) {
                if (pl) { pl.vx = 0; pl.vy = 0; }
            }
            if (storyState.stepTimer >= 55) {
                // Counts as true DEATH! Fade out and respawn at the last checkpoint bench
                storyState.demonAuraTimer = 0;
                storyState.exposedQuote = "";
                storyState.step = 'DEATH_FADE_OUT';
                storyState.deathTimer = 0;
                storyState.deathFadeAlpha = 0.08;
                if (typeof playSound === 'function') playSound('defeat');
            }
            break;
        }

        case 'BENCH_REST': {
            if (storyState.stepTimer <= 2) {
                if (typeof window.onStoryBenchRestBirthday === 'function') window.onStoryBenchRestBirthday();
                if (typeof window.onStoryBenchRestNewYear === 'function') window.onStoryBenchRestNewYear();
            }
            let cb = storyState.activeCustomBench;
            let bId = storyState.activeBenchId || 1;
            let bx = cb ? cb.x : ((bId === 3) ? STORY_CONFIG.BENCH_3_X : ((bId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X));
            let by = cb ? cb.y : ((bId === 3) ? STORY_CONFIG.BENCH_3_Y : ((bId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR));
            if (!cb && bId === 3) storyState.currentRoom = 3;

            // Keep all party members seated peacefully on the bench
            // On a bench WITH fire: 100% instant restore; on a bench WITHOUT fire: +1% Energy every 0.05s (+1/3 per frame at 60 FPS)!
            let hasFire = cb ? (cb.hasFire !== false) : isStoryBenchWithFire(bId);
            for (let idx = 0; idx < players.length; idx++) {
                let pl = players[idx];
                if (!pl) continue;
                pl.vx = 0;
                pl.vy = 0;
                pl.x = bx - 22 + idx * 20;
                pl.y = by - 24;
                pl.lightWeaponActive = false;
                pl.weaponSummonTimer = 0;
                if (hasFire) {
                    if (typeof restoreStoryEnergy === 'function') restoreStoryEnergy(pl, 100);
                } else {
                    if (typeof restoreStoryEnergy === 'function') restoreStoryEnergy(pl, 1.0 / 3.0);
                }
            }

            // If dying fade-out was active, gradually clear the blackness on the bench
            if (storyState.deathFadeAlpha > 0) {
                storyState.deathFadeAlpha = Math.max(0, storyState.deathFadeAlpha - 0.025);
                if (storyState.deathFadeAlpha > 0.25) {
                    break;
                }
            }

            // If Backpack [Tab] or Hero Select [Space] modal is open, check Gamepad B to close
            if (storyState.backpackOpen || storyState.heroSelectOpen || storyState.restMenuOpen) {
                if (typeof navigator !== 'undefined' && navigator.getGamepads) {
                    let gps = navigator.getGamepads();
                    if (gps && gps[0] && gps[0].buttons && gps[0].buttons[1] && gps[0].buttons[1].pressed) {
                        if (storyState.heroSelectOpen) closeStoryHeroSelectModal();
                        if (storyState.backpackOpen) closeStoryBackpackModal();
                    }
                }
                break;
            }

            // Debounce so sitting down key does not immediately stand the party back up!
            if (storyState.stepTimer > 28) {
                // Check [Tab] -> Open Backpack & Map
                if (keys['Tab']) {
                    keys['Tab'] = false;
                    openStoryBackpackModal();
                    break;
                }
                // Check [Space] -> Open Hero Selection
                if (keys['Space']) {
                    keys['Space'] = false;
                    openStoryHeroSelectModal();
                    break;
                }

                let standUp = false;
                for (let k in keys) {
                    if (keys[k] === true && k !== 'Escape' && k !== 'Tab' && k !== 'Space') {
                        standUp = true;
                        break;
                    }
                }
                if (!standUp && typeof touchInputs !== 'undefined' && touchInputs) {
                    for (let tk in touchInputs) {
                        if (touchInputs[tk] === true) {
                            standUp = true;
                            break;
                        }
                    }
                }
                if (!standUp && typeof navigator !== 'undefined' && navigator.getGamepads) {
                    let gps = navigator.getGamepads();
                    if (gps && gps[0]) {
                        let gp = gps[0];
                        // Gamepad mappings at Bench:
                        // Button 8 (Select / Back / Share / View): Open Backpack & Map
                        // Button 3 (Y / Triangle) or Button 2 (X / Square): Open Hero Selection
                        // Button 0 (A / Cross), Button 1 (B / Circle) or Left Stick: Stand Up
                        let btnBackpack = gp.buttons && gp.buttons[8] && gp.buttons[8].pressed;
                        let btnHero = gp.buttons && ((gp.buttons[3] && gp.buttons[3].pressed) || (gp.buttons[2] && gp.buttons[2].pressed));
                        let btnStand = gp.buttons && ((gp.buttons[0] && gp.buttons[0].pressed) || (gp.buttons[1] && gp.buttons[1].pressed));

                        if (btnBackpack) {
                            openStoryBackpackModal();
                            break;
                        }
                        if (btnHero) {
                            openStoryHeroSelectModal();
                            break;
                        }
                        if (btnStand) {
                            standUp = true;
                        }
                        if (gp.axes && gp.axes.some(a => Math.abs(a) > 0.45)) standUp = true;
                    }
                }

                if (standUp) {
                    for (let k in keys) keys[k] = false;
                    if (typeof touchInputs !== 'undefined' && touchInputs) {
                        for (let tk in touchInputs) touchInputs[tk] = false;
                    }
                    storyState.step = 'GO_TO_BENCH';
                    storyState.stepTimer = 0;
                    for (let idx = 0; idx < players.length; idx++) {
                        let pl = players[idx];
                        if (!pl) continue;
                        pl.x = bx - 45 - idx * 28;
                        pl.y = by - 50;
                        pl.vx = 0;
                        pl.vy = 0;
                    }
                    if (typeof playSound === 'function') playSound('jump');
                }
            }
            break;
        }

        case 'SCROLL_RITUAL': {
            updateStoryScrollRitual();
            break;
        }

        case 'DEATH_FADE_OUT': {
            updateStoryDeathFadeOut();
            break;
        }
    }

    if (storyState.airDialogueTimer > 0) storyState.airDialogueTimer--;
    if (storyState.earthDialogueTimer > 0) storyState.earthDialogueTimer--;

    // Lock controls during cutscenes
    if (storyState.step === 'LIGHTNING_WINDUP' || storyState.step === 'LIGHTNING' || storyState.step.startsWith('TITLE') || storyState.step === 'SCROLL_RITUAL') {
        p1.vx = 0;
        p1.vy = 0;
        clearKeyInput(p1.keys, 'left');
        clearKeyInput(p1.keys, 'right');
        if (typeof touchInputs !== 'undefined' && touchInputs) {
            touchInputs.left = false;
            touchInputs.right = false;
        }
    }

    // 3. Update Normal Player Physics & Actions (skip when sitting on bench, ritual, death, or room transitioning)
    if (storyState.step !== 'BENCH_REST' && storyState.step !== 'SCROLL_RITUAL' && storyState.step !== 'DEATH_FADE_OUT' && !storyState.roomTransitioning) {
        updatePlayers();
    }
    if (typeof updateProjectiles === 'function') {
        updateProjectiles();
    }
    if (typeof window.updateSmartAiSystem === 'function') {
        window.updateSmartAiSystem('STORY');
    }

    // 4. Update Forest Atmospheric Effects
    updateForestAtmosphere();

    // 4b. Update Room 1 & 2 Gameplay Systems (Spikes, Crawlers, Breakable Walls, Pickups, Transitions)
    updateStoryGameplayEntities();

    // 5. Smooth 2D Camera Tracking (X and Y across all 3 tiers & Rooms!)
    let focusX = p1.x;
    let focusY = p1.y;
    if (players.length > 1 && !players[1].isAi) {
        // In 2P Local mode, bias camera towards P1 while keeping P2 comfortable
        focusX = p1.x * 0.65 + players[1].x * 0.35;
        focusY = p1.y * 0.65 + players[1].y * 0.35;
    }
    let minCamX = (focusX < 40 || focusY > 420) ? -480 : 0;
    let targetCamX = Math.max(minCamX, Math.min(STORY_CONFIG.ARENA_W - GAME_WIDTH, focusX - GAME_WIDTH * 0.46));
    let targetCamY = 0;

    if (storyState.currentRoom === 5 || (focusY >= 4520 && focusX >= 1400 && focusX <= 2450)) {
        // Room 5 (Boss Arena): Fixed full-screen camera (1000x400) directly below Room 3 lock
        targetCamX = 1420;
        targetCamY = 4530;
    } else if (storyState.currentRoom === 4 || (focusX >= 3360 && focusY >= 3200)) {
        // Room 4 (Rail Parkour): Right of Room 3 (X: 3370..4960, Y: 3220..4025)
        targetCamX = Math.max(3370, Math.min(4960 - GAME_WIDTH, focusX - GAME_WIDTH * 0.5));
        targetCamY = Math.max(3220, Math.min(4040 - GAME_HEIGHT, focusY - GAME_HEIGHT * 0.52));
    } else if (storyState.currentRoom === 3 || (focusY >= 3340 && focusY < 4520 && focusX < 3360)) {
        // Room 3 (Gloomy Mire): Directly below Room 2 (X: 1330..3370, Y: 3340..4550)
        targetCamX = Math.max(1330, Math.min(3370 - GAME_WIDTH, focusX - GAME_WIDTH * 0.5));
        targetCamY = Math.max(3340, Math.min(4560 - GAME_HEIGHT, focusY - GAME_HEIGHT * 0.52));
    } else if (storyState.currentRoom === 2 || (focusY >= 2000 && focusY < 3340 && focusX >= 1100 && focusX <= 2650)) {
        // Room 2 (Scroll Cavern): Directly below Room 1 (X: 1150..2560, Y: 2000..3380)
        targetCamX = Math.max(1150, Math.min(2560 - GAME_WIDTH, focusX - GAME_WIDTH * 0.5));
        targetCamY = Math.max(2000, Math.min(3400 - GAME_HEIGHT, focusY - GAME_HEIGHT * 0.52));
    } else if (focusY < 160) {
        targetCamY = Math.max(-280, focusY - 220);
    } else if (focusX >= 1040 && focusX <= 2600 && focusY > 500 && focusY < 2000) {
        // Room 1 (3-Tier Cavern): X: 1040..2480, Y: 850..2020
        targetCamX = Math.max(1040, Math.min(2480 - GAME_WIDTH, focusX - GAME_WIDTH * 0.46));
        targetCamY = Math.max(500, Math.min(1650, focusY - GAME_HEIGHT * 0.52));
    } else if (focusY > 410 && focusY < 1050 && focusX < 4800) {
        // Lower Underground Bench 2 & corridor
        targetCamY = Math.max(0, Math.min(500, focusY - GAME_HEIGHT * 0.52));
    } else {
        targetCamY = 0;
    }

    // When inside Trials or Chamber of Ancient Power (Y < 1100 so Room 4 never clashes!)
    if ((typeof storyTrials !== 'undefined' && storyTrials.active) || (focusX >= 4780 && focusX < 8000 && focusY < 1100)) {
        let focusHero = (players[0] && players[0].hp > 0) ? players[0] : (players.find(pl => pl && pl.hp > 0) || { x: 5550 });
        let targetX = focusHero.x || 5550;

        // Cinematic center framing during dialogue with Тётя or the Ancient Ritual
        if ((typeof storyDialogue !== 'undefined' && storyDialogue.active && focusX > 6400) || 
            (typeof storyRitual !== 'undefined' && storyRitual.active && storyRitual.phase !== 'IDLE')) {
            targetX = 6890;
        }

        targetCamX = Math.max(4800, Math.min(7720 - GAME_WIDTH, targetX - GAME_WIDTH * 0.5));
        targetCamY = 470;
    }

    // Silky smooth camera lerp (0.08 / 0.07): completely eliminates harsh snapping!
    let lerpX = 0.08;
    let lerpY = 0.07;
    camX += (targetCamX - camX) * lerpX;
    camY += (targetCamY - camY) * lerpY;

    // 6. Party Wipe / Death Respawn: If ANY hero dies, the party wipes and wakes up on the bench!
    if (storyState.step !== 'DEATH_FADE_OUT' && storyState.step !== 'BENCH_REST' && storyState.step !== 'SCROLL_RITUAL') {
        let anyDead = players.some(pl => pl && (pl.hp <= 0 || pl.isDowned));
        if (anyDead && players.length > 0) {
            storyState.step = 'DEATH_FADE_OUT';
            storyState.deathTimer = 0;
            storyState.deathFadeAlpha = 0.05;
            for (let pl of players) {
                if (pl) {
                    pl.vx = 0;
                    pl.vy = 0;
                }
            }
            if (typeof playSound === 'function') playSound('defeat');
        }
    }
}
window.updateStoryMode = updateStoryMode;

// Water Guardian Mini-Boss
function spawnWaterGuardian() {
    storyState.guardian = {
        x: STORY_CONFIG.ALTAR_X + 260,
        y: STORY_CONFIG.FLOOR - 72,
        w: 46,
        h: 72,
        hp: 10,
        maxHp: 10,
        facingRight: false,
        state: 'INTRO',
        timer: 120,
        dialogue: null,
        dialogueTimer: 0,
        waterProjectiles: [],
        hitFlash: 0
    };
    if (typeof playSound === 'function') playSound('shuriken');
    startStoryDialogue([
        { speaker: 'GUARDIAN', name: 'Страж Алтаря', text: 'Я чувствую скверну... Я должен уничтожить демона!' }
    ]);
}

function updateWaterGuardian() {
    let g = storyState.guardian;
    if (!g) return;
    let p = players[0];
    if (!p) return;

    if (g.hitFlash > 0) g.hitFlash--;
    if (g.dialogueTimer > 0) g.dialogueTimer--;

    g.facingRight = (p.x > g.x);
    g.timer--;

    // Update projectiles
    if (g.waterProjectiles) {
        for (let i = g.waterProjectiles.length - 1; i >= 0; i--) {
            let pr = g.waterProjectiles[i];
            pr.x += pr.vx;
            pr.y += pr.vy;
            pr.life--;
            if (Math.abs(pr.x - (p.x + 15)) < 22 && Math.abs(pr.y - (p.y + 25)) < 32 && p.invuln <= 0) {
                p.hp = Math.max(0, p.hp - 1);
                p.invuln = 45;
                if (typeof triggerVibration === 'function') triggerVibration('damage');
                g.waterProjectiles.splice(i, 1);
                continue;
            }
            if (pr.life <= 0 || pr.x < 0 || pr.x > STORY_CONFIG.ARENA_W) {
                g.waterProjectiles.splice(i, 1);
            }
        }
    }

    // Check hit by player attacks
    if (p.attackTimer > 0 && Math.abs((p.x + (p.facingRight ? 35 : -35)) - g.x) < 64 && Math.abs(p.y - g.y) < 75) {
        if (g.hitFlash <= 0) {
            g.hp -= (p.stance === 'DEMON' ? 2 : 1);
            g.hitFlash = 15;
            g.x += (p.facingRight ? 20 : -20);
            if (typeof playSound === 'function') playSound('hit');
            if (typeof triggerVibration === 'function') triggerVibration('hit');
        }
    }

    // Check hit by player projectiles/daggers (X+F combo)
    if (typeof playerDaggers !== 'undefined' && playerDaggers.length > 0) {
        for (let i = playerDaggers.length - 1; i >= 0; i--) {
            let pd = playerDaggers[i];
            if (Math.abs(pd.x - g.x) < 45 && Math.abs(pd.y - (g.y + 35)) < 55) {
                g.hp -= 2.5 + (storyState.waterDropBonusDmg || 0);
                g.hitFlash = 15;
                if (typeof playSound === 'function') playSound('hit');
                playerDaggers.splice(i, 1);
            }
        }
    }

    if (g.state === 'INTRO') {
        if (g.timer <= 0) {
            g.state = 'PAUSE';
            g.timer = 60;
        }
        return;
    }

    // Guardian Combat State Machine
    if (g.timer <= 0) {
        let dist = Math.abs(p.x - g.x);
        if (g.state === 'PAUSE') {
            if (dist > 300) {
                g.state = 'TELEPORT';
                g.timer = 40;
            } else if (dist > 140) {
                g.state = 'WALK';
                g.timer = 80;
            } else {
                g.state = 'SLASH_WARN';
                g.timer = 30;
            }
        } else if (g.state === 'WALK') {
            g.state = 'SLASH_WARN';
            g.timer = 30;
        } else if (g.state === 'SLASH_WARN') {
            g.state = 'SLASH';
            g.timer = 20;
            if (dist < 65 && p.invuln <= 0) {
                p.hp = Math.max(0, p.hp - 1);
                p.invuln = 45;
                if (typeof triggerVibration === 'function') triggerVibration('damage');
            }
        } else if (g.state === 'SLASH') {
            g.state = 'SHOOT';
            g.timer = 30;
            let dir = g.facingRight ? 1 : -1;
            g.waterProjectiles.push({ x: g.x, y: g.y + 20, vx: dir * 4.5, vy: -0.5, life: 120 });
            g.waterProjectiles.push({ x: g.x, y: g.y + 35, vx: dir * 5.2, vy: 0.5, life: 120 });
        } else if (g.state === 'SHOOT') {
            g.state = 'PAUSE';
            g.timer = 90;
        } else if (g.state === 'TELEPORT') {
            let offset = (p.facingRight ? -80 : 80);
            g.x = Math.max(STORY_CONFIG.ALTAR_X - 100, Math.min(STORY_CONFIG.ALTAR_X + 450, p.x + offset));
            g.state = 'PAUSE';
            g.timer = 50;
        }
    }

    if (g.state === 'WALK') {
        let dir = (p.x > g.x) ? 1 : -1;
        g.x += dir * 1.8;
    }
}

function respawnPlayerAtStoryCheckpoint() {
    let cpX = storyState.checkpoint.x || STORY_CONFIG.START_X;
    let cpY = storyState.checkpoint.y || STORY_CONFIG.FLOOR;

    if (typeof storyTrials !== 'undefined') {
        storyTrials.active = false;
        storyTrials.warnings = 0;
    }
    storyState.inTrials = false;
    storyState.mireArenaActive = false;
    storyState.mireArenaGatesSolid = false;
    storyState.mireArenaEnemies = [];
    storyState.mireBoss = null;
    storyState.mireBossTriggered = false;
    storyState.healBonding = false;
    if (storyState.healRitualStage === 'PROMPT_HEAL') {
        storyState.healRitualStage = 'PROMPT_ATTACK';
        storyState.healRitualHeroId = null;
    }
    if (typeof platforms !== 'undefined') {
        platforms.filter(p => p && (p.isMireArenaGate || p.isMireBossSeal)).forEach(p => p.solid = false);
    }

    // When blue power is unlocked or bench is active, respawn seated peacefully at the campfire bench!
    if (storyState.bluePowerUnlocked || storyState.activeBenchId || storyState.earthMet || (storyState.checkpoint && storyState.checkpoint.benchId)) {
        let bId = (storyState.checkpoint && storyState.checkpoint.benchId) || storyState.activeBenchId || (storyState.earthMet ? 2 : 1);
        storyState.activeBenchId = bId;
        storyState.step = 'BENCH_REST';
        storyState.stepTimer = 0;
        storyState.mossCrawlerDefeated = false;
        spawnStoryWorldEnemies();
        regrowStoryGrass();
        storyState.currentRoom = (bId === 3) ? 3 : 1;
        let bx = (bId === 3) ? STORY_CONFIG.BENCH_3_X : ((bId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X);
        let by = (bId === 3) ? STORY_CONFIG.BENCH_3_Y : ((bId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR);
        storyState.checkpoint = { x: bx, y: by, benchId: bId, stance: 'LIGHT' };
        let maxPartyHp = getStoryMaxHp();
        for (let idx = 0; idx < players.length; idx++) {
            let pl = players[idx];
            if (!pl) continue;
            pl.x = bx + (idx === 0 ? 0 : (idx === 1 ? -32 : 32));
            pl.y = by - 10;
            pl.vx = 0;
            pl.vy = 0;
            pl.hp = maxPartyHp;
            pl.maxHp = maxPartyHp;
            pl.isDowned = false;
            pl.downedTimer = 0;
            pl.invuln = 60;
            pl.waterDropActive = false;
            pl.waterDrop = null;
            pl.lightWeaponActive = false;
            pl.weaponSummonTimer = 0;
            pl.abyssShieldReady = true;
            if (typeof restoreStoryEnergy === 'function') restoreStoryEnergy(pl, 100);
            else pl.energy = pl.maxEnergy || 100;
            if (pl.type === 'WATER') {
                pl.stance = 'LIGHT';
            }
        }
        storyState.savedHeroEnergies = { WATER: 100, AIR: 100, EARTH: 100 };
        if (storyState.healUnlocked) {
            syncStoryHealCapToPartySize(true);
        }
        camX = bx - GAME_WIDTH / 2;
        camY = (bId === 3) ? (by - GAME_HEIGHT / 2) : ((by > 500) ? 470 : 0);
        return;
    }

    for (let idx = 0; idx < players.length; idx++) {
        let pl = players[idx];
        if (!pl) continue;
        pl.hp = 5;
        pl.maxHp = 5;
        pl.isDowned = false;
        pl.downedTimer = 0;
        pl.x = cpX - idx * 25;
        pl.y = cpY - 50;
        pl.lastSafeX = pl.x;
        pl.lastSafeY = pl.y;
        pl.vx = 0;
        pl.vy = 0;
        pl.invuln = 60;
        pl.lightWeaponActive = false;
        pl.energy = 100;
        if (pl.type === 'WATER') {
            pl.stance = storyState.checkpoint.stance || 'LIGHT';
        }
    }

    if (storyState.guardian) {
        storyState.guardian.hp = storyState.guardian.maxHp;
        storyState.guardian.x = STORY_CONFIG.ALTAR_X + 260;
        storyState.guardian.y = STORY_CONFIG.FLOOR - 72;
        storyState.guardian.state = 'PAUSE';
        storyState.guardian.timer = 60;
    }
}

// Rest at Campfire / Fireless Bench (Group Sit for all party members!)
// Custom editor benches can be passed as second argument: { id, x, y, hasFire }
function restAtCampfire(benchId = 1, customBench = null) {
    let p = players[0];
    if (!p) return;

    storyState.activeCustomBench = customBench || null;
    let hasFire = customBench ? (customBench.hasFire !== false) : isStoryBenchWithFire(benchId);
    let bx = customBench ? customBench.x : ((benchId === 3) ? STORY_CONFIG.BENCH_3_X : ((benchId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X));
    let by = customBench ? customBench.y : ((benchId === 3) ? STORY_CONFIG.BENCH_3_Y : ((benchId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR));
    if (!customBench) {
        storyState.currentRoom = (benchId === 3) ? 3 : 1;
    }

    storyState.restMenuOpen = false;
    storyState.backpackOpen = false;
    storyState.heroSelectOpen = false;
    storyState.step = 'BENCH_REST';
    storyState.stepTimer = 0;
    spawnStoryWorldEnemies();
    regrowStoryGrass();
    if (typeof window.resetCustomWorldOnBench === 'function') window.resetCustomWorldOnBench();
    if (typeof window.onStoryBenchRestStartAi === 'function') window.onStoryBenchRestStartAi(bx, by, hasFire);

    let maxPartyHp = getStoryMaxHp();
    for (let idx = 0; idx < players.length; idx++) {
        let pl = players[idx];
        if (!pl) continue;
        let finalMax = Math.max(maxPartyHp, pl.maxHp || 5);
        pl.hp = finalMax;
        pl.maxHp = finalMax;
        pl.purpleHp = 0;
        pl.isDowned = false;
        pl.downedTimer = 0;
        pl.vx = 0;
        pl.vy = 0;
        pl.x = bx - 22 + idx * 20;
        pl.y = by - 24;
        pl.lightWeaponActive = false;
        pl.weaponSummonTimer = 0;
        pl.abyssShieldReady = true;
        // Bench WITH fire restores 100% Energy immediately; Bench WITHOUT fire restores 1% per 0.05s while seated!
        if (hasFire) {
            if (typeof restoreStoryEnergy === 'function') restoreStoryEnergy(pl, 100);
            else pl.energy = pl.maxEnergy || 100;
        }
    }
    if (hasFire) {
        storyState.savedHeroEnergies = { WATER: 100, AIR: 100, EARTH: 100 };
    }

    if (storyState.healUnlocked) {
        syncStoryHealCapToPartySize(true);
    } else {
        sharedHeals = storyState.bluePowerUnlocked ? 1 : 0;
        maxSharedHeals = storyState.bluePowerUnlocked ? 2 : 0;
        sharedHealPoints = storyState.bluePowerUnlocked ? 8 : 0;
    }

    // ONLY benches WITH fire save checkpoint & progress! Fireless benches only restore HP & Energy.
    if (hasFire) {
        storyState.activeBenchId = customBench ? (customBench.id || 'custom_fire') : benchId;
        storyState.checkpoint = {
            x: bx - 10,
            y: by,
            stance: p.stance || 'LIGHT',
            hp: maxPartyHp,
            benchId: storyState.activeBenchId,
            room: storyState.currentRoom
        };
        autoSaveStoryProgress();
    }
    if (typeof playSound === 'function') playSound('lightChime');
}
window.restAtCampfire = restAtCampfire;

function autoSaveStoryProgress() {
    if (!window.isStoryMode || !storyState.active) return;
    let p = players[0] || { type: 'WATER', stance: 'LIGHT' };
    let curUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : 'guest';
    let bId = storyState.activeBenchId || (storyState.currentRoom === 2 ? 2 : 1);
    let unlockedHeroes = ['WATER'];
    if (storyState.airMet) unlockedHeroes.push('AIR');
    if (storyState.earthMet) unlockedHeroes.push('EARTH');

    let savedEnergies = Object.assign({}, storyState.savedHeroEnergies || {});
    for (let pl of players) {
        if (pl && pl.type && pl.energy !== undefined) {
            savedEnergies[pl.type] = Math.round(pl.energy * 10) / 10;
        }
    }
    storyState.savedHeroEnergies = savedEnergies;

    let slotData = {
        slot: storyState.slotNum || 1,
        location: (bId === 3) ? "Мрачная топь (Костер на Арене)" : ((bId === 2) ? "Лес (Костер у Врат Испытаний)" : "Лес (Костер у опушки)"),
        locationSub: (bId === 3) ? "Мрачные топи и древний замок" : ((bId === 2) ? "Отряд в сборе: Вода 💧, Воздух 💨, Земля 🌿" : "Отдых у теплого огня"),
        hero: p.type || "WATER",
        maxHp: getStoryMaxHp(),
        currentHp: getStoryMaxHp(),
        demonUnlocked: true,
        stealthUnlocked: true,
        waterDropBonusDmg: storyState.waterDropBonusDmg || 0.5,
        guardianDefeated: !!storyState.guardianDefeated,
        airMet: !!storyState.airMet,
        earthMet: !!storyState.earthMet,
        bluePowerUnlocked: !!storyState.bluePowerUnlocked,
        explored: storyState.explored,
        unlockedHeroes: unlockedHeroes,
        heroAssignments: storyState.heroAssignments,
        currentStance: p.stance || "LIGHT",
        checkpointId: (bId === 3) ? "bench_3_mire" : ((bId === 2) ? "bench_2_underground" : "forest_bench_campfire"),
        backpack: (storyState.backpack || []).map(it => Object.assign({}, it)),
        dashUnlocked: !!storyState.dashUnlocked,
        dashMaster: storyState.dashMaster || null,
        dashScrollCollected: !!storyState.dashScrollCollected,
        flaskDewCollected: !!storyState.flaskDewCollected,
        room1VinesBroken: !!storyState.room1VinesBroken,
        room1SecretWallBroken: !!storyState.room1SecretWallBroken,
        room2OneWayBroken: !!storyState.room2OneWayBroken,
        mireArenaCleared: !!storyState.mireArenaCleared,
        mireKeyCollected: !!storyState.mireKeyCollected,
        mireLockUnlocked: !!storyState.mireLockUnlocked,
        mireTitleFirstVisitDone: !!storyState.mireTitleFirstVisitDone,
        mireHpSecretWallBroken: !!storyState.mireHpSecretWallBroken,
        mireHpShardCollected: !!storyState.mireHpShardCollected,
        mireSecretWallBroken: !!storyState.mireSecretWallBroken,
        mireBadgesCollected: !!storyState.mireBadgesCollected,
        castleGateUnlocked: !!storyState.castleGateUnlocked,
        mireBossDefeated: !!storyState.mireBossDefeated,
        mirePurified: !!storyState.mirePurified,
        spokeToStranger: !!storyState.spokeToStranger,
        waterRainBuffActive: !!storyState.waterRainBuffActive,
        healUnlocked: !!storyState.healUnlocked,
        healMaster: storyState.healMaster || null,
        savedHeroEnergies: Object.assign({}, storyState.savedHeroEnergies || {}),
        sharedHeals: Math.floor(sharedHeals || 0),
        sharedHitCount: Math.floor(sharedHitCount || 0),
        unlockedCustomWalls: Object.assign({}, storyState.unlockedCustomWalls || {}),
        collectedMasks: Object.assign({}, storyState.collectedMasks || {}),
        customKeys: Object.assign({}, storyState.customKeys || {}),
        collectedPickups: Object.assign({}, storyState.collectedPickups || {}),
        allyMood: storyState.allyMood ? JSON.parse(JSON.stringify(storyState.allyMood)) : null,
        bossFightHistory: storyState.bossFightHistory ? JSON.parse(JSON.stringify(storyState.bossFightHistory)) : null,
        mireBossFighters: Array.isArray(storyState.mireBossFighters) ? storyState.mireBossFighters.slice() : [],
        updatedAt: Date.now(),
        version: GAME_VERSION
    };
    if (typeof saveStorySlot === 'function') {
        saveStorySlot(storyState.slotNum || 1, slotData, curUser);
    }
}
window.autoSaveStoryProgress = autoSaveStoryProgress;

function closeCampfireModal() {
    storyState.restMenuOpen = false;
    storyState.step = 'GO_TO_BENCH';
    let modal = document.getElementById("story-campfire-modal");
    if (modal) modal.style.display = "none";
}
window.closeCampfireModal = closeCampfireModal;

// --- [Tab] BACKPACK & 3-TIER MAP MODAL ---
function openStoryBackpackModal() {
    if (!storyState.active) return;
    // Auto-clean any legacy duplicate items (e.g. duplicate keys) by id!
    if (Array.isArray(storyState.backpack) && storyState.backpack.length > 1) {
        let seenIds = {};
        storyState.backpack = storyState.backpack.filter(it => {
            if (!it) return false;
            if (!it.id) return true;
            if (seenIds[it.id]) return false;
            seenIds[it.id] = true;
            return true;
        });
    }
    storyState.backpackOpen = true;
    let modal = document.getElementById('story-backpack-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    // Render 3-Tier Map with Fog of War & Visual Marker Badges (Timur's request)
    let mapEl = document.getElementById('story-map-diagram');
    if (mapEl) {
        let p = players[0] || { x: STORY_CONFIG.BENCH_X, y: STORY_CONFIG.FLOOR };
        let exp = storyState.explored || { startForest: true };

        // Convert world (x, y) into % coordinates on diagram
        let markerLeft = Math.max(5, Math.min(95, ((p.x + 500) / 7600) * 100));
        let markerTop = 50;
        if (p.y < 120) markerTop = 18;
        else if (p.y > 500) markerTop = 82;

        function makeMarker(icon, label, leftPct, topPct, color, isVisible) {
            if (!isVisible) return '';
            return `
                <div title="${label}" style="position: absolute; left: ${leftPct}%; top: ${topPct}%; transform: translate(-50%, -50%); display: inline-flex; align-items: center; gap: 4px; background: rgba(11, 18, 33, 0.94); border: 1.5px solid ${color}; border-radius: 12px; padding: 2px 7px; box-shadow: 0 0 10px ${color}55; white-space: nowrap; z-index: 6; font-size: 10px; font-weight: bold; color: #f8fafc; cursor: default;">
                    <span style="font-size: 13px;">${icon}</span>
                    <span>${label}</span>
                </div>
            `;
        }

        let upperExplored = !!(exp.upperTier || exp.airZone);
        let lowerExplored = !!(exp.lowerTier || exp.earthZone || exp.bench2 || exp.trialsGates || exp.trialsArena || exp.rewardRoom);

        mapEl.innerHTML = `
            <!-- 1. Upper Tier (Floor 2: Y = -25) -->
            ${upperExplored ? `
                <div style="position: absolute; left: 10%; right: 14%; top: 22%; height: 8px; background: linear-gradient(90deg, #15803d, #22c55e); border-radius: 4px; box-shadow: 0 0 8px rgba(34,197,94,0.4);"></div>
                ${makeMarker('💨', 'Воздух ' + (storyState.airMet ? '✓' : '?'), 48, 12, '#facc15', exp.airZone)}
                ${makeMarker('⬇️', 'Спуск', 15, 12, '#38bdf8', exp.upperTier && exp.cliffShaft)}
            ` : `
                <div style="position: absolute; left: 8%; right: 10%; top: 6%; height: 26%; background: radial-gradient(circle, rgba(15, 23, 42, 0.92) 0%, rgba(3, 7, 18, 0.98) 100%); border: 1px dashed rgba(56,189,248,0.25); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #475569; font-weight: bold; font-size: 10.5px; z-index: 4;">
                    🌫️ Неизведанный верхний ярус
                </div>
            `}

            <!-- 2. Middle Tier (Floor 1: Y = 350) -->
            <div style="position: absolute; left: 12%; right: 16%; top: 52%; height: 8px; background: #334155; border-top: 2px solid #22c55e; border-radius: 4px;"></div>
            ${makeMarker('🌲', 'Лес', 16, 40, '#94a3b8', exp.startForest)}
            ${makeMarker('⚡', 'Алтарь', 44, 40, '#c084fc', exp.altar)}
            ${makeMarker('🔥', 'Костёр 1', 72, 40, '#fbbf24', exp.bench1)}

            <!-- Pond & Platforms -->
            ${exp.pond ? `
                <div style="position: absolute; right: 3%; width: 13%; top: 53%; height: 18px; background: rgba(14, 165, 233, 0.45); border: 1px solid #38bdf8; border-radius: 0 0 6px 6px; text-align: center; color: #bae6fd; font-size: 9.5px; line-height: 16px;">💧 Вода</div>
                <div style="position: absolute; right: 10%; top: 43%; width: 26px; height: 5px; background: #22c55e; border-radius: 3px;"></div>
                <div style="position: absolute; right: 5%; top: 34%; width: 26px; height: 5px; background: #22c55e; border-radius: 3px;"></div>
                <div style="position: absolute; right: 10%; top: 26%; width: 26px; height: 5px; background: #22c55e; border-radius: 3px;"></div>
                ${makeMarker('💧', 'Озеро', 89, 40, '#38bdf8', true)}
            ` : `
                <div style="position: absolute; right: 2%; width: 18%; top: 38%; height: 24%; background: rgba(8, 14, 26, 0.94); border: 1px dashed rgba(56,189,248,0.2); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: #475569; font-size: 9.5px; z-index: 4;">🌫️ Озеро</div>
            `}

            <!-- Left Cliff Shaft -->
            ${(exp.cliffShaft || lowerExplored) ? `
                <div style="position: absolute; left: 4%; width: 6%; top: 22%; height: 64%; border-left: 2px dashed rgba(56,189,248,0.4); border-right: 2px dashed rgba(56,189,248,0.4);"></div>
            ` : ''}

            <!-- 3. Lower Underground Tier (Floor 3: Y = 850) -->
            ${lowerExplored ? `
                <div style="position: absolute; left: 4%; right: 12%; top: 85%; height: 9px; background: #1e293b; border-top: 2px solid #4ade80; border-radius: 4px;"></div>
                ${makeMarker('🕳️', 'Спуск', 12, 72, '#94a3b8', exp.cliffShaft || exp.lowerTier)}
                ${makeMarker('🌿', 'Земля ' + (storyState.earthMet ? '✓' : '?'), 30, 72, '#4ade80', exp.earthZone)}
                ${makeMarker('🔥', 'Костёр 2', 54, 72, '#fbbf24', exp.bench2)}
                ${makeMarker('⛩️', 'Врата', 74, 72, '#f87171', exp.trialsGates)}
                ${makeMarker('⚔️', 'Арена', 86, 72, '#eab308', exp.trialsArena)}
                ${makeMarker('⚜️', 'Зал Силы', 94, 72, '#00e5ff', exp.rewardRoom)}
            ` : `
                <div style="position: absolute; left: 4%; right: 4%; top: 68%; height: 28%; background: radial-gradient(circle, rgba(15, 23, 42, 0.92) 0%, rgba(3, 7, 18, 0.98) 100%); border: 1px dashed rgba(74,222,128,0.25); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #475569; font-weight: bold; font-size: 10.5px; z-index: 4;">
                    🌫️ Неизведанные глубины подземелья
                </div>
            `}

            <!-- Live Player Position Marker -->
            <div style="position: absolute; left: ${markerLeft}%; top: ${markerTop}%; transform: translate(-50%, -50%); background: #00ffcc; color: #020617; font-weight: 900; padding: 2px 7px; border-radius: 12px; font-size: 10px; box-shadow: 0 0 14px #00ffcc; white-space: nowrap; z-index: 10; border: 1.5px solid #ffffff;">
                📍 ВЫ ЗДЕСЬ
            </div>
        `;
    }

    // Render 6-Slot Backpack Grid & Unlocked Abilities
    let itemsEl = document.getElementById('story-backpack-items');
    if (itemsEl) {
        let slotsHtml = '';
        let maxSlots = storyState.backpackSlots || 6;
        let bp = storyState.backpack || [];
        let leadP = players[0] || { x: 0, y: 0 };
        let isNearBench1 = Math.abs(leadP.x - STORY_CONFIG.BENCH_X) < 140 && Math.abs(leadP.y - STORY_CONFIG.FLOOR) < 80;
        let isNearBench2 = Math.abs(leadP.x - STORY_CONFIG.BENCH_2_X) < 140 && Math.abs(leadP.y - STORY_CONFIG.BENCH_2_Y) < 80;
        let isAtBench = (storyState.step === 'BENCH_REST') || isNearBench1 || isNearBench2;

        for (let s = 0; s < maxSlots; s++) {
            let item = bp[s];
            if (item) {
                if (item.id === 'flask_dew') {
                    slotsHtml += `
                        <div style="background: rgba(15, 23, 42, 0.9); border: 2px solid #22c55e; box-shadow: 0 0 14px rgba(34, 197, 94, 0.25); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                                <div style="font-weight: 900; color: #4ade80; font-size: 13.5px; margin-bottom: 4px;">🧪 ${item.name}</div>
                                <div style="font-size: 11px; color: #cbd5e1; line-height: 1.35;">${item.desc}</div>
                            </div>
                            <button onclick="useStoryBackpackDewFlask()" style="margin-top: 10px; padding: 6px 10px; font-size: 11.5px; font-weight: 800; background: rgba(34, 197, 94, 0.2); border: 1.5px solid #22c55e; border-radius: 8px; color: #86efac; cursor: pointer;">
                                ✓ ВЫПИТЬ РОСУ (+2 ❤️)
                            </button>
                        </div>
                    `;
                } else if (item.id === 'festive_carrot') {
                    let cQty = item.count || 1;
                    slotsHtml += `
                        <div style="background: linear-gradient(145deg, rgba(67, 20, 7, 0.94), rgba(124, 45, 18, 0.88)); border: 2px solid #f97316; box-shadow: 0 0 16px rgba(249, 115, 22, 0.35); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                                <div style="font-weight: 900; color: #fed7aa; font-size: 13.5px; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center;">
                                    <span>🥕 ${item.name}</span>
                                    <span style="background: rgba(249,115,22,0.35); border: 1px solid #fb923c; color: #fef08a; padding: 1px 7px; border-radius: 999px; font-size: 11px;">×${cQty}</span>
                                </div>
                                <div style="font-size: 11px; color: #ffedd5; line-height: 1.35;">${item.desc || 'Съешьте для +1 оранжевого доп. ХП и 2 фейерверков по бокам!'}</div>
                            </div>
                            <button onclick="eatFestiveCarrot(true)" style="margin-top: 10px; padding: 6px 10px; font-size: 11.5px; font-weight: 900; background: linear-gradient(90deg, rgba(234, 88, 12, 0.45), rgba(249, 115, 22, 0.55)); border: 1.5px solid #fb923c; border-radius: 8px; color: #fef3c7; cursor: pointer;">
                                🥕 СЪЕСТЬ (+1 🧡 + 🎆×2)
                            </button>
                        </div>
                    `;
                } else if (item.id === 'dash_scroll') {
                    let trialsCleared = (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared);
                    let actionBtn = !trialsCleared
                        ? `<div style="margin-top: 10px; padding: 7px 10px; font-size: 11px; text-align: center; color: #fca5a5; background: rgba(239, 68, 68, 0.12); border: 1px dashed rgba(239, 68, 68, 0.4); border-radius: 8px;">
                                🔒 Свиток запечатан. Сначала пройдите Испытания Зала!
                           </div>`
                        : (isAtBench
                            ? `<button onclick="openStoryScrollHeroModal()" style="margin-top: 10px; padding: 6px 10px; font-size: 11.5px; font-weight: 900; background: linear-gradient(90deg, rgba(0, 229, 255, 0.25), rgba(56, 189, 248, 0.35)); border: 1.5px solid #00e5ff; border-radius: 8px; color: #e0f2fe; cursor: pointer; box-shadow: 0 0 10px rgba(0,229,255,0.4);">
                                    ⚡ ВОНЗИТЬ ОРУЖИЕ У КОСТРА
                               </button>`
                            : `<div style="margin-top: 10px; padding: 7px 10px; font-size: 11px; text-align: center; color: #fca5a5; background: rgba(239, 68, 68, 0.12); border: 1px dashed rgba(239, 68, 68, 0.4); border-radius: 8px;">
                                    🔥 Применить свиток можно только у костра на скамейке
                               </div>`);
                    slotsHtml += `
                        <div style="background: rgba(15, 23, 42, 0.95); border: 2px solid #00e5ff; box-shadow: 0 0 16px rgba(0, 229, 255, 0.35); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                                <div style="font-weight: 900; color: #00e5ff; font-size: 13.5px; margin-bottom: 4px;">📜 ${item.name}</div>
                                <div style="font-size: 11px; color: #e0f2fe; line-height: 1.35;">${item.desc}</div>
                            </div>
                            ${actionBtn}
                        </div>
                    `;
                } else {
                    slotsHtml += `
                        <div style="background: rgba(15, 23, 42, 0.85); border: 1.5px solid #38bdf8; border-radius: 12px; padding: 12px;">
                            <div style="font-weight: 900; color: #38bdf8; font-size: 13px;">${item.icon || '📦'} ${item.name}</div>
                            <div style="font-size: 11px; color: #cbd5e1; margin-top: 4px;">${item.desc || ''}</div>
                        </div>
                    `;
                }
            } else {
                slotsHtml += `
                    <div style="background: rgba(15, 23, 42, 0.5); border: 1.5px dashed rgba(56, 189, 248, 0.25); border-radius: 12px; padding: 16px 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 75px; color: #64748b; font-size: 11px; font-weight: 700;">
                        <span>📦 Ячейка ${s + 1}</span>
                        <span style="font-size: 10px; color: #475569; margin-top: 3px;">[Пусто]</span>
                    </div>
                `;
            }
        }

        let dashCard = '';
        if (storyState.dashUnlocked) {
            let mHero = storyState.dashMaster || 'WATER';
            let mName = (mHero === 'WATER' ? '💧 Вода (Урон во время рывка -0.5)' : (mHero === 'AIR' ? '💨 Воздух (Воздушная волна)' : '🌿 Земля (Теневой рывок за спину)'));
            dashCard = `
                <div style="background: rgba(15, 23, 42, 0.85); border: 1.5px solid #facc15; box-shadow: 0 0 14px rgba(250, 204, 21, 0.3); border-radius: 10px; padding: 10px 12px;">
                    <div style="font-weight: 900; color: #facc15; font-size: 13px; margin-bottom: 4px;">💨 Рывок [Клавиша C]</div>
                    <div style="font-size: 11.5px; color: #fef08a; line-height: 1.4;">Стремительный рывок вперед с лазурным шлейфом (+20% скорости и дальности).<br>⭐ <b>Мастер:</b> ${mName}</div>
                </div>
            `;
        }

        let bonusText = storyState.waterDropBonusDmg > 0
            ? `<span style="color: #4ade80; font-weight: bold;">+0.5 урона (Усилено после Стража!)</span>`
            : `<span style="color: #94a3b8;">Базовый урон</span>`;
        let bluePowerCard = storyState.bluePowerUnlocked ? `
            <div style="background: rgba(15, 23, 42, 0.85); border: 1.5px solid #00e5ff; box-shadow: 0 0 14px rgba(0, 229, 255, 0.35); border-radius: 10px; padding: 10px 12px;">
                <div style="font-weight: 900; color: #00e5ff; font-size: 13px; margin-bottom: 4px;">⚜️ Голубая Сила [Связь Команды]</div>
                <div style="font-size: 11.5px; color: #e0f2fe; line-height: 1.4;">Древняя светлая сила, противоположная демону. Связывает троих героев воедино (+3 общих исцеления команды).</div>
            </div>
        ` : '';

        itemsEl.innerHTML = `
            <div style="grid-column: 1 / -1; margin-bottom: 6px;">
                <div style="font-size: 13px; font-weight: 900; color: #38bdf8; margin-bottom: 8px;">🎒 СЛОТЫ В РЮКЗАКЕ (6 МЕСТ):</div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                    ${slotsHtml}
                </div>
            </div>
            <div style="grid-column: 1 / -1; font-size: 13px; font-weight: 900; color: #a855f7; margin-top: 10px; margin-bottom: 6px;">✨ РАЗБЛОКИРОВАННЫЕ СПОСОБНОСТИ:</div>
            <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid #38bdf8; border-radius: 10px; padding: 10px 12px;">
                <div style="font-weight: 900; color: #38bdf8; font-size: 13px; margin-bottom: 4px;">💧 Водяная Капля [X + F]</div>
                <div style="font-size: 11.5px; color: #cbd5e1; line-height: 1.4;">Скрытная водяная атака (не раскрывает Демона). Статус: ${bonusText}</div>
            </div>
            <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid #c084fc; border-radius: 10px; padding: 10px 12px;">
                <div style="font-weight: 900; color: #c084fc; font-size: 13px; margin-bottom: 4px;">😈 Сила Демона [S]</div>
                <div style="font-size: 11.5px; color: #cbd5e1; line-height: 1.4;">Короткий сокрушительный удар в форме Демона. Скрывайте силу при союзниках!</div>
            </div>
            <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid #4ade80; border-radius: 10px; padding: 10px 12px;">
                <div style="font-weight: 900; color: #4ade80; font-size: 13px; margin-bottom: 4px;">🤝 Спасение союзников [A]</div>
                <div style="font-size: 11.5px; color: #cbd5e1; line-height: 1.4;">Тяжело раненый ждёт 10 сек. Подойдите вплотную и нажмите [A], чтобы отдать 1 HP.</div>
            </div>
            ${dashCard}
            ${bluePowerCard}
        `;
    }
}
window.openStoryBackpackModal = openStoryBackpackModal;

function closeStoryBackpackModal() {
    storyState.backpackOpen = false;
    let modal = document.getElementById('story-backpack-modal');
    if (modal) modal.style.display = 'none';
}
window.closeStoryBackpackModal = closeStoryBackpackModal;

function addStoryBackpackItem(item) {
    if (!item) return false;
    if (!storyState.backpack) storyState.backpack = [];
    if (item.id && storyState.backpack.some(it => it && it.id === item.id)) {
        return true; // Already in backpack — never duplicate!
    }
    if (storyState.backpack.length >= (storyState.backpackSlots || 6)) {
        return false;
    }
    storyState.backpack.push(item);
    autoSaveStoryProgress();
    return true;
}
window.addStoryBackpackItem = addStoryBackpackItem;

function useStoryBackpackDewFlask() {
    if (!storyState.backpack) return;
    let idx = storyState.backpack.findIndex(it => it && it.id === 'flask_dew');
    if (idx === -1) return;
    storyState.backpack.splice(idx, 1);
    autoSaveStoryProgress();
    for (let pl of players) {
        if (pl) {
            pl.hp = Math.min(pl.maxHp || 5, pl.hp + 2);
            pl.isDowned = false;
        }
    }
    if (typeof playSound === 'function') playSound('lightChime');
    if (typeof playSound === 'function') playSound('absorb');
    flashAlpha = 0.4;
    openStoryBackpackModal();
}
window.useStoryBackpackDewFlask = useStoryBackpackDewFlask;

function openStoryScrollHeroModal() {
    let trialsCleared = (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared);
    if (!trialsCleared) {
        showStoryHeroWarning("Свиток молчит. Сначала необходимо пройти Испытания Зала!");
        return;
    }
    let leadP = players[0] || { x: 0, y: 0 };
    let isNearBench1 = Math.abs(leadP.x - STORY_CONFIG.BENCH_X) < 140 && Math.abs(leadP.y - STORY_CONFIG.FLOOR) < 80;
    let isNearBench2 = Math.abs(leadP.x - STORY_CONFIG.BENCH_2_X) < 140 && Math.abs(leadP.y - STORY_CONFIG.BENCH_2_Y) < 80;
    let isAtBench = (storyState.step === 'BENCH_REST') || isNearBench1 || isNearBench2;
    if (!isAtBench) {
        showStoryHeroWarning("Свиток можно изучить только у костра на скамейке!");
        return;
    }
    let modal = document.getElementById('story-scroll-hero-modal');
    if (modal) modal.style.display = 'flex';
}
window.openStoryScrollHeroModal = openStoryScrollHeroModal;

function closeStoryScrollHeroModal() {
    let modal = document.getElementById('story-scroll-hero-modal');
    if (modal) modal.style.display = 'none';
}
window.closeStoryScrollHeroModal = closeStoryScrollHeroModal;

function selectScrollHeroForRitual(heroType) {
    closeStoryScrollHeroModal();
    closeStoryBackpackModal();
    startScrollRitualCutscene(heroType);
}
window.selectScrollHeroForRitual = selectScrollHeroForRitual;

function startScrollRitualCutscene(heroType) {
    let bx = STORY_CONFIG.BENCH_2_X;
    let by = STORY_CONFIG.BENCH_2_Y;
    storyState.step = 'SCROLL_RITUAL';
    storyState.stepTimer = 0;
    storyState.scrollRitual = {
        active: true,
        stage: 'PROMPT_ATTACK',
        hero: heroType,
        timer: 0,
        stuckWeapon: false,
        flashTimer: 0
    };

    let chosenPl = players.find(pl => pl && pl.type === heroType) || players[0];
    let companions = players.filter(pl => pl && pl !== chosenPl);

    if (chosenPl) {
        chosenPl.x = 1465;
        chosenPl.y = by - 50;
        chosenPl.vx = 0;
        chosenPl.vy = 0;
        chosenPl.facingRight = true;
    }
    if (companions[0]) {
        companions[0].x = 1410;
        companions[0].y = by - 50;
        companions[0].vx = 0;
        companions[0].vy = 0;
        companions[0].facingRight = true;
    }
    if (companions[1]) {
        companions[1].x = 1555;
        companions[1].y = by - 50;
        companions[1].vx = 0;
        companions[1].vy = 0;
        companions[1].facingRight = false;
    }

    camX = 1485 - GAME_WIDTH / 2;
    camY = 470;
}
window.startScrollRitualCutscene = startScrollRitualCutscene;

function finishScrollRitual() {
    if (storyState.scrollRitual) {
        storyState.scrollRitual.active = false;
        storyState.scrollRitual = null;
    }
    storyState.activeBenchId = 2;
    storyState.step = 'BENCH_REST';
    storyState.stepTimer = 0;
    let bx = STORY_CONFIG.BENCH_2_X;
    let by = STORY_CONFIG.BENCH_2_Y;
    for (let idx = 0; idx < players.length; idx++) {
        let pl = players[idx];
        if (pl) {
            pl.x = bx - 22 + idx * 20;
            pl.y = by - 24;
            pl.vx = 0;
            pl.vy = 0;
            pl.hp = 5;
            pl.isDowned = false;
        }
    }
    if (typeof playSound === 'function') playSound('lightChime');
    autoSaveStoryProgress();
}
window.finishScrollRitual = finishScrollRitual;

// --- [Space] BENCH HERO SELECTION MODAL ---
// Rules:
// 1. No duplicates ("нельзя брать повторки")
// 2. At least one human player must play on WATER ("пока что хотя бы один игрок должен играть на воде")
// 3. Right-side checkmarks (✓) for AI companion control ("для второго ИИ появятся галочки справа")
function openStoryHeroSelectModal() {
    if (!storyState.active) return;
    storyState.heroSelectOpen = true;
    let modal = document.getElementById('story-hero-select-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    renderStoryHeroSelectList();
}
window.openStoryHeroSelectModal = openStoryHeroSelectModal;

function closeStoryHeroSelectModal() {
    storyState.heroSelectOpen = false;
    let modal = document.getElementById('story-hero-select-modal');
    if (modal) modal.style.display = 'none';

    let bId = storyState.activeBenchId || 1;
    let bx = (bId === 3) ? STORY_CONFIG.BENCH_3_X : ((bId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X);
    let by = (bId === 3) ? STORY_CONFIG.BENCH_3_Y : ((bId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR);
    if (storyState.step !== 'BENCH_REST' && players[0]) {
        bx = players[0].x;
        by = players[0].y + (players[0].height || 50);
    }
    rebuildStoryPartyFromAssignments(bx, by);
}
window.closeStoryHeroSelectModal = closeStoryHeroSelectModal;

function showStoryHeroWarning(msg) {
    let warnEl = document.getElementById('story-hero-select-warning');
    if (!warnEl) return;
    warnEl.innerText = "⚠️ " + msg;
    warnEl.style.display = 'block';
}

function assignStoryHeroRole(heroType, targetRole) {
    let is2P = (window.storyPlayerCount === 2);
    let next = Object.assign({}, storyState.heroAssignments);
    let wasAlreadyNone = (next[heroType] === 'NONE');

    if (targetRole === 'NONE') {
        if (!storyState.bluePowerUnlocked) {
            showStoryHeroWarning("Оставлять героев (выбрать «Никто») можно только после получения Голубой Силы!");
            return;
        }
        if (next[heroType] === 'P1') {
            showStoryHeroWarning("Основной герой (Игрок 1) не может быть отключён!");
            return;
        }
        if (!wasAlreadyNone && typeof window.checkStoryAllyDisableProtest === 'function') {
            let protest = window.checkStoryAllyDisableProtest(heroType);
            if (protest && protest.blocked) {
                showStoryHeroWarning(protest.reason || "Союзник протестует и отказывается оставаться!");
                renderStoryHeroSelectList();
                return;
            }
        }
        next[heroType] = 'NONE';
    } else if (targetRole === 'P1' || targetRole === 'P2') {
        // Swap roles with whichever hero currently holds targetRole so there are never duplicates!
        let prevHolder = Object.keys(next).find(h => next[h] === targetRole);
        let oldRoleOfClicked = next[heroType] || 'AI';
        next[heroType] = targetRole;
        if (prevHolder && prevHolder !== heroType) {
            next[prevHolder] = (oldRoleOfClicked === 'NONE') ? 'AI' : oldRoleOfClicked;
        }
    } else if (targetRole === 'AI') {
        next[heroType] = 'AI';
    }

    // Rule check: At least one human player (P1 or P2) MUST play as WATER!
    let waterRole = next['WATER'];
    let isWaterHuman = (waterRole === 'P1') || (is2P && waterRole === 'P2');
    if (!isWaterHuman) {
        showStoryHeroWarning("Пока что хотя бы один игрок должен играть на Воде 💧!");
        return;
    }

    // Ensure P1 is always assigned to one unlocked hero
    let unlocked = ['WATER'];
    if (storyState.airMet) unlocked.push('AIR');
    if (storyState.earthMet) unlocked.push('EARTH');
    if (!unlocked.some(h => next[h] === 'P1')) {
        next['WATER'] = 'P1';
    }

    let warnEl = document.getElementById('story-hero-select-warning');
    if (warnEl) warnEl.style.display = 'none';

    storyState.heroAssignments = next;
    if (targetRole === 'NONE' && !wasAlreadyNone && typeof window.onStoryAllyDisabledConfirmed === 'function') {
        window.onStoryAllyDisabledConfirmed(heroType);
    }
    renderStoryHeroSelectList();
}
window.assignStoryHeroRole = assignStoryHeroRole;

function renderStoryHeroSelectList() {
    let listEl = document.getElementById('story-hero-select-list');
    if (!listEl) return;

    let is2P = (window.storyPlayerCount === 2);
    let hasBlue = !!storyState.bluePowerUnlocked;
    let heroesMeta = [
        {
            id: 'WATER',
            name: 'Вода 💧',
            unlocked: true,
            desc: hasBlue
                ? 'Меч Твёрдого Света [S] (1.5%/удар) • Капелька [F] (10%) • Порог Демона (<33%)'
                : 'Капелька воды [F] (КД 1.5с) • Проклятие Демона',
            color: '#38bdf8'
        },
        {
            id: 'AIR',
            name: 'Воздух 💨',
            unlocked: !!storyState.airMet,
            desc: hasBlue
                ? 'Ловушка с грузиками [X] (4%) • Поток ветра [F] (5%, 0.5 ур. + отброс) • Высокий прыжок'
                : 'Ловушка с грузиками [X] • Поток ветра [F] (0.5 ур. + отброс) • Высокий прыжок',
            color: '#e2e8f0'
        },
        {
            id: 'EARTH',
            name: 'Земля 🌿',
            unlocked: !!storyState.earthMet,
            desc: hasBlue
                ? '2 коротких кинжала света [S] (0.75%/удар) • Сверхбыстрая серия и рывок-кувырок'
                : '2 быстрых кинжала [X] • Высокая скорость и кувырок назад',
            color: '#4ade80'
        }
    ];

    let html = '';
    for (let h of heroesMeta) {
        if (!h.unlocked) {
            html += `
                <div style="background: rgba(15, 23, 42, 0.5); border: 1px dashed #334155; border-radius: 10px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; opacity: 0.6;">
                    <div style="text-align: left;">
                        <div style="font-size: 15px; font-weight: 800; color: #64748b;">🔒 ${h.name}</div>
                        <div style="font-size: 11px; color: #475569;">Герой ещё не встречен в сюжете</div>
                    </div>
                </div>
            `;
            continue;
        }

        let curRole = storyState.heroAssignments[h.id] || 'AI';
        let isP1 = (curRole === 'P1');
        let isP2 = (is2P && curRole === 'P2');
        let isNone = (curRole === 'NONE');
        let isAI = (!isP1 && !isP2 && !isNone);
        let moodInfo = (typeof window.getStoryAllyMoodInfo === 'function')
            ? window.getStoryAllyMoodInfo(h.id)
            : { isLocked: false, lockRemainingSec: 0, lastProtestLine: '' };
        let protestQuoteHtml = (moodInfo.lastProtestLine && (isNone || moodInfo.isLocked))
            ? `<div style="margin-top: 4px; font-size: 11.5px; color: #fde047; font-style: italic;">💬 «${moodInfo.lastProtestLine}»</div>`
            : '';

        html += `
            <div style="background: rgba(15, 23, 42, 0.9); border: 1.5px solid ${h.color}; border-radius: 12px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
                <div style="text-align: left; flex: 1; min-width: 170px;">
                    <div style="font-size: 16px; font-weight: 900; color: ${h.color};">${h.name}</div>
                    <div style="font-size: 11px; color: #94a3b8;">${h.desc}</div>
                    ${protestQuoteHtml}
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button class="menu-btn" style="margin: 0; padding: 7px 11px; font-size: 11.5px; border-color: ${isP1 ? '#00ffcc' : '#475569'}; color: ${isP1 ? '#00ffcc' : '#94a3b8'}; background: ${isP1 ? 'rgba(0,255,204,0.18)' : 'rgba(255,255,255,0.04)'};" onclick="assignStoryHeroRole('${h.id}', 'P1')">
                        ${isP1 ? '✓ ' : ''}ИГРОК 1
                    </button>
                    ${is2P ? `
                    <button class="menu-btn" style="margin: 0; padding: 7px 11px; font-size: 11.5px; border-color: ${isP2 ? '#ffaa00' : '#475569'}; color: ${isP2 ? '#ffaa00' : '#94a3b8'}; background: ${isP2 ? 'rgba(255,170,0,0.18)' : 'rgba(255,255,255,0.04)'};" onclick="assignStoryHeroRole('${h.id}', 'P2')">
                        ${isP2 ? '✓ ' : ''}ИГРОК 2
                    </button>
                    ` : ''}
                    <div onclick="assignStoryHeroRole('${h.id}', 'AI')" title="Управление ИИ" style="cursor: pointer; display: flex; align-items: center; gap: 6px; padding: 6px 11px; border-radius: 8px; border: 1.5px solid ${isAI ? '#a855f7' : '#475569'}; background: ${isAI ? 'rgba(168,85,247,0.22)' : 'rgba(255,255,255,0.04)'}; color: ${isAI ? '#e9d5ff' : '#64748b'}; font-size: 12px; font-weight: 800; user-select: none;">
                        <span>ИИ</span>
                        <span style="display: inline-flex; width: 18px; height: 18px; border-radius: 4px; border: 1.5px solid ${isAI ? '#c084fc' : '#475569'}; align-items: center; justify-content: center; background: ${isAI ? '#9333ea' : 'transparent'}; color: #fff; font-size: 12px;">
                            ${isAI ? '✓' : ''}
                        </span>
                    </div>
                    ${(storyState.bluePowerUnlocked && !isP1) ? `
                    <button class="menu-btn" style="margin: 0; padding: 7px 11px; font-size: 11.5px; border-color: ${moodInfo.isLocked ? '#f59e0b' : (isNone ? '#ef4444' : '#475569')}; color: ${moodInfo.isLocked ? '#fde68a' : (isNone ? '#fca5a5' : '#94a3b8')}; background: ${moodInfo.isLocked ? 'rgba(245,158,11,0.22)' : (isNone ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.04)')}; font-weight: 800;" onclick="assignStoryHeroRole('${h.id}', 'NONE')" title="${moodInfo.isLocked ? 'Союзник протестует и отказывается оставаться!' : 'Герой останется отдыхать и не пойдёт за вами'}">
                        ${moodInfo.isLocked ? `🔒 Не уйдёт (${moodInfo.lockRemainingSec}с)` : `${isNone ? '✓ ' : ''}💤 Никто`}
                    </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    listEl.innerHTML = html;
}
window.renderStoryHeroSelectList = renderStoryHeroSelectList;

// Global keyboard listener for [Tab] and [Space] while resting on a bench
if (typeof window !== 'undefined' && !window._storyBenchKeysBound) {
    window._storyBenchKeysBound = true;
    window.addEventListener('keydown', (e) => {
        if (!window.isStoryMode || !storyState.active) return;

        // Dialogue advancement
        if (storyDialogue.active) {
            if (e.code === 'KeyX' || e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyF') {
                e.preventDefault();
                e.stopPropagation();
                advanceStoryDialogue();
                return;
            }
        }

        // Ritual black screen card dismissal
        if (storyRitual.active && storyRitual.phase === 'BLACK_SCREEN' && storyRitual.blackScreenTimer > 40) {
            if (e.code === 'KeyX' || e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                finishAncientRitual();
                return;
            }
        }

        // Heal Ritual Announcement card dismissal
        if (storyState.healRitualStage === 'ANNOUNCEMENT') {
            e.preventDefault();
            e.stopPropagation();
            storyState.healRitualStage = 'DONE';
            autoSaveStoryProgress();
            return;
        }

        // Energy Scroll Ritual key progression (accepts [A], [Q], [F], Cyrillic 'а'/'ф', [Space], [Enter], or any action key)
        if (storyState.step === 'SCROLL_RITUAL' && storyState.scrollRitual) {
            let r = storyState.scrollRitual;
            if (r.stage === 'PROMPT_ATTACK' && r.timer > 5) {
                e.preventDefault();
                e.stopPropagation();
                r.stuckWeapon = true;
                r.stage = 'PROMPT_HEAL';
                r.timer = 0;
                updateStoryTouchUIVisibility();
                if (typeof playSound === 'function') {
                    playSound('slash');
                    playSound('parry');
                }
                if (typeof triggerShake === 'function') triggerShake(6, 12);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: 1500, y: 848, timer: 20, isWhite: true, r: 40 });
                }
                return;
            } else if (r.stage === 'PROMPT_HEAL' && r.timer > 5) {
                e.preventDefault();
                e.stopPropagation();
                r.stage = 'LIGHT_ERUPTION';
                r.timer = 0;
                flashAlpha = 1.0;
                updateStoryTouchUIVisibility();
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('absorb');
                }
                if (typeof triggerShake === 'function') triggerShake(8, 16);
                return;
            } else if (r.stage === 'ANNOUNCEMENT' && r.timer > 10) {
                e.preventDefault();
                e.stopPropagation();
                finishScrollRitual();
                return;
            }
        }

        const p1Scheme = (typeof p1InputType !== 'undefined' && p1InputType === 'KEYBOARD_2')
            ? (userControls && userControls.SCHEME_2)
            : (userControls && userControls.SCHEME_1);
        const backpackCode = (p1Scheme && p1Scheme.backpack) ? p1Scheme.backpack : 'Tab';
        const squadCode = (p1Scheme && p1Scheme.squad) ? p1Scheme.squad : 'Space';

        if (e.code === backpackCode || e.code === 'Tab') {
            e.preventDefault();
            if (storyState.backpackOpen) closeStoryBackpackModal();
            else {
                if (storyState.heroSelectOpen) closeStoryHeroSelectModal();
                openStoryBackpackModal();
            }
            return;
        }

        if (e.code === squadCode || (e.code === 'Space' && squadCode === 'Space')) {
            e.preventDefault();
            if (typeof window.handleStorySquadButtonPress === 'function') {
                window.handleStorySquadButtonPress();
            } else {
                let canOpenSpace = (storyState.step === 'BENCH_REST') || (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared);
                if (!canOpenSpace) return;
                if (storyState.heroSelectOpen) closeStoryHeroSelectModal();
                else {
                    if (storyState.backpackOpen) closeStoryBackpackModal();
                    openStoryHeroSelectModal();
                }
            }
            return;
        }
    });
}

// Update Forest Weather & Leaves
function updateForestAtmosphere() {
    let wind = Math.sin(Date.now() * 0.002) * 0.8;
    for (let leaf of storyState.leaves) {
        leaf.x += leaf.vx + wind;
        leaf.y += leaf.vy + Math.sin(Date.now() * 0.003 + leaf.x) * 0.3;
        leaf.rot += leaf.rotSpeed;
        if (leaf.x > STORY_CONFIG.ARENA_W + 50) {
            leaf.x = -50;
            leaf.y = -200 + Math.random() * (STORY_CONFIG.FLOOR + 200);
        }
        if (leaf.y > STORY_CONFIG.FLOOR + 20) {
            leaf.y = -220;
            leaf.x = Math.random() * STORY_CONFIG.ARENA_W;
        }
    }

    // Campfire sparks from logs at Bench 1 (3600, 350) and Bench 2 (1450, 850)
    if (!storyState.campfireFlames) storyState.campfireFlames = [];
    if (Math.random() < 0.45) {
        storyState.campfireFlames.push({
            x: STORY_CONFIG.BENCH_X + 65 + (Math.random() * 16 - 8),
            y: STORY_CONFIG.FLOOR - 12,
            vx: (Math.random() - 0.5) * 0.9 + 0.3,
            vy: -1.2 - Math.random() * 1.8,
            life: 35 + Math.random() * 25,
            maxLife: 60,
            color: (Math.random() > 0.6) ? "#f59e0b" : (Math.random() > 0.3 ? "#ef4444" : "#fbbf24")
        });
        storyState.campfireFlames.push({
            x: STORY_CONFIG.BENCH_2_X + 65 + (Math.random() * 16 - 8),
            y: STORY_CONFIG.BENCH_2_Y - 12,
            vx: (Math.random() - 0.5) * 0.9 + 0.3,
            vy: -1.2 - Math.random() * 1.8,
            life: 35 + Math.random() * 25,
            maxLife: 60,
            color: (Math.random() > 0.6) ? "#f59e0b" : (Math.random() > 0.3 ? "#ef4444" : "#fbbf24")
        });
    }
    for (let i = storyState.campfireFlames.length - 1; i >= 0; i--) {
        let f = storyState.campfireFlames[i];
        f.x += f.vx;
        f.y += f.vy;
        f.life--;
        if (f.life <= 0) storyState.campfireFlames.splice(i, 1);
    }

    // Ambient Bioluminescent Spores & Fireflies gentle drift
    if (storyState.ambientSpores && storyState.ambientSpores.length > 0) {
        let t = Date.now();
        for (let sp of storyState.ambientSpores) {
            sp.worldX = sp.baseX + Math.sin(t * sp.speedX + sp.phaseX) * sp.ampX;
            sp.worldY = sp.baseY + Math.cos(t * sp.speedY + sp.phaseY) * sp.ampY;
        }
    }
}

// --- RENDERING 3-TIER STORY WORLD ---
function drawStoryMode() {
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Screen Shake if active
    if (typeof screenShake !== 'undefined' && screenShake.timer > 0) {
        let sx = (Math.random() - 0.5) * screenShake.mag;
        let sy = (Math.random() - 0.5) * screenShake.mag;
        ctx.translate(sx, sy);
        screenShake.timer--;
    }

    // Translate 2D Camera
    ctx.translate(-camX, -camY);

    // 1. Silksong Multi-Stop Smooth Biome Gradient (Deep, cohesive, atmospheric realm)
    let target0 = [10, 16, 28]; // Zenith (Top)
    let target1 = [16, 28, 44]; // Mid-sky
    let target2 = [20, 38, 48]; // Horizon mist
    let target3 = [11, 22, 26]; // Treeline / Ground base

    const curRm = (typeof storyState !== 'undefined' && storyState) ? (storyState.currentRoom || 1) : 1;
    if (curRm >= 3 || camY >= 3280) {
        // Gloomy Mire / Monolith / Boss (Rooms 3-5): Cold Abyssal Slate (NO green)
        target0 = [8, 12, 18];
        target1 = [13, 19, 30];
        target2 = [18, 26, 40];
        target3 = [10, 14, 22];
    } else if (camY >= 780) {
        // Underground Mossy Grotto (Room 1 & Room 2): Clear, Lush Emerald-Teal Moss Cavern!
        target0 = [14, 30, 27];
        target1 = [21, 48, 40];
        target2 = [28, 66, 52];
        target3 = [15, 34, 28];
    } else if (camY >= 400) {
        // Underground Cavern & Trials: Clear Twilight Mossy Slate
        target0 = [14, 22, 30];
        target1 = [22, 36, 44];
        target2 = [28, 52, 54];
        target3 = [16, 28, 32];
    } else if (camX >= 3600) {
        // Water Pond & Sacred Shore: Deep Sapphire to Bioluminescent Cyan
        target0 = [10, 18, 34];
        target1 = [14, 34, 60];
        target2 = [18, 62, 84];
        target3 = [14, 48, 66];
    } else {
        // Surface Forest / Grove: Midnight Celestial Indigo to Pine Twilight Mist
        target0 = [10, 16, 28];
        target1 = [16, 28, 44];
        target2 = [20, 38, 48];
        target3 = [11, 22, 26];
    }

    if (!storyState.bgStops) {
        storyState.bgStops = [
            [...target0],
            [...target1],
            [...target2],
            [...target3]
        ];
    }

    let allTargets = [target0, target1, target2, target3];
    for (let s = 0; s < 4; s++) {
        for (let c = 0; c < 3; c++) {
            storyState.bgStops[s][c] += (allTargets[s][c] - storyState.bgStops[s][c]) * 0.05;
        }
    }

    let c0 = `rgb(${Math.round(storyState.bgStops[0][0])}, ${Math.round(storyState.bgStops[0][1])}, ${Math.round(storyState.bgStops[0][2])})`;
    let c1 = `rgb(${Math.round(storyState.bgStops[1][0])}, ${Math.round(storyState.bgStops[1][1])}, ${Math.round(storyState.bgStops[1][2])})`;
    let c2 = `rgb(${Math.round(storyState.bgStops[2][0])}, ${Math.round(storyState.bgStops[2][1])}, ${Math.round(storyState.bgStops[2][2])})`;
    let c3 = `rgb(${Math.round(storyState.bgStops[3][0])}, ${Math.round(storyState.bgStops[3][1])}, ${Math.round(storyState.bgStops[3][2])})`;

    let skyGrad = ctx.createLinearGradient(camX, camY, camX, camY + GAME_HEIGHT);
    skyGrad.addColorStop(0.00, c0);
    skyGrad.addColorStop(0.35, c1);
    skyGrad.addColorStop(0.70, c2);
    skyGrad.addColorStop(1.00, c3);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(camX, camY, GAME_WIDTH, GAME_HEIGHT);

    // 2. Stars (visible in upper & middle sky)
    if (camY < 260) {
        ctx.save();
        for (let s of storyState.stars) {
            let a = s.alpha + Math.sin(Date.now() * s.twinkleSpeed) * 0.25;
            ctx.fillStyle = `rgba(240, 248, 255, ${Math.max(0.1, a)})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 3. The Moon
        let moonX = camX + 420;
        let moonY = camY * 0.4 + 85;
        ctx.save();
        let moonGlow = ctx.createRadialGradient(moonX, moonY, 15, moonX, moonY, 110);
        moonGlow.addColorStop(0, "rgba(224, 242, 254, 0.45)");
        moonGlow.addColorStop(0.5, "rgba(186, 230, 253, 0.15)");
        moonGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f8fafc";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 3B. Pro Hand-Painted Mossy & Cave Parallax Backdrop
    if (typeof window.drawProWorldBackdrop === 'function') {
        window.drawProWorldBackdrop(ctx, camX, camY);
    }

    // 4. Distant Fir/Pine Trees ("Елки") Silhouette with 3D Depth & Horizon Mist
    drawForestFirTrees(camX, camY);

    // 5. Render 3-Tier World Geometry (v91.0 High-Res Procedural Textures):
    // 5a. Middle Tier Ground (X: 0..3820, Y: 350..490)
    let forestFloorPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'mossStone') : null;
    ctx.fillStyle = forestFloorPat || "#070b14";
    ctx.fillRect(0, STORY_CONFIG.FLOOR, 3820, 130);
    ctx.fillStyle = "rgba(4, 8, 16, 0.32)";
    ctx.fillRect(0, STORY_CONFIG.FLOOR, 3820, 130);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, STORY_CONFIG.FLOOR);
    ctx.lineTo(3820, STORY_CONFIG.FLOOR);
    ctx.stroke();

    // Left Wall of Floor 1 (X = -42..0, Y = 0..398)
    let wallPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'obsidianWall') : null;
    ctx.fillStyle = wallPat || "#0f172a";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.fillRect(-42, 0, 42, 398);
    ctx.strokeRect(-42, 0, 42, 398);

    // 5b. Water Pond right of Bench 1 (X: 3820..4500, Y: 355..445)
    drawStoryWaterPond();

    // 5b-2. Map Editor Custom Background Zones (behind platforms)
    if (typeof window.drawCustomBackgrounds === 'function') {
        window.drawCustomBackgrounds();
    }

    // 5c. Mossy Platforms & Upper Tier Roof (Floor 2: X = -150..3820, Y = -25)
    drawStoryMossyPlatformsAndRoof();

    // 5d. Left Cliff Shaft & Lower Underground Tier (Floor 3: X = -480..3200, Y = 850)
    drawStoryUndergroundTier();

    // 5d-2. v91.0 Persistent Attack & Explosion Decals (scorch craters, cracks & slash scars on world surfaces)
    if (typeof drawGfxDecals === 'function') {
        drawGfxDecals(ctx);
    }

    // 5e. Guardian Vine Barrier (X = 3380, Y = -25..350) - Blocks path to Bench 1 until Guardian defeated + 2s
    drawStoryGuardianVineBarrier();

    // 5f. Catacombs Ancient Sealed Gate (X = 1960..2440, Y = 840) - Blocks descent to Room 1 & Dash until Trials cleared!
    drawStoryCatacombsGate();

    // 5e. Wet Floor Specular Sheen & Shallow Glistening Puddles (Silksong atmospheric damp floor)
    drawStoryWetFloorAndPuddles();

    // 5g. Ambient Ground Mist (Silksong rolling fog above grass, pond & catacombs)
    drawStoryGroundMist(camX, camY);

    // 6. Interactive Cuttable Grass Blades & Flying Cut Leaf Particles
    drawStoryGrassBlades();

    // 6b. Rich Environment Assets (Animated Blue Flowers, Swaying Plants 1..3, Comp Plants, Boulders, Slimes)
    drawStoryEnvironmentAssets();

    // 7. Ancient Altar with Violet Light (at x = 2000, y = 350)
    drawStoryAltar(STORY_CONFIG.ALTAR_X);

    // 8. Campfire & Resting Benches (Bench 1 at 3600,350 and Bench 2 at 1450,850)
    drawStoryCampfireAndBench(STORY_CONFIG.BENCH_X, STORY_CONFIG.FLOOR);
    drawStoryCampfireAndBench(STORY_CONFIG.BENCH_2_X, STORY_CONFIG.BENCH_2_Y);

    // 8b. Gates of the Trials at X = 1850, Y = 850
    drawStoryTrialsGate(STORY_CONFIG.TRIALS_GATE_X, STORY_CONFIG.TRIALS_GATE_Y);

    // 8c. Waiting NPCs (Air 💨 before meeting, Earth 🌿 before meeting) & Dialogue Bubbles
    drawStoryAirAndEarthNPCs();

    // 9. Water Guardian Mini-Boss
    if (storyState.guardian) {
        drawStoryGuardianObj(storyState.guardian);
    }

    // 9b. The 4-Stage Trials Arena (Logic Maze, Mannequins, Targets, Demon Boss)
    drawStoryTrials();

    // 9c. Chamber of Ancient Power (Post-Trials Reward Room with Chest and Тётя)
    drawChamberOfAncientPower();

    // 10. Players, Glowing Wisps & Natural Bench Life
    let p = players[0];
    if (p) {
        if (storyState.isLyingDown) {
            drawLyingWaterPlayer(p.x, STORY_CONFIG.FLOOR);
        } else if (storyState.step === 'BENCH_REST') {
            let cb = storyState.activeCustomBench;
            let bId = storyState.activeBenchId || 1;
            let bx = cb ? cb.x : ((bId === 3) ? STORY_CONFIG.BENCH_3_X : ((bId === 2) ? STORY_CONFIG.BENCH_2_X : STORY_CONFIG.BENCH_X));
            let by = cb ? cb.y : ((bId === 3) ? STORY_CONFIG.BENCH_3_Y : ((bId === 2) ? STORY_CONFIG.BENCH_2_Y : STORY_CONFIG.FLOOR));
            if (typeof window.drawStoryBenchPartyAndBystanders === 'function') {
                window.drawStoryBenchPartyAndBystanders(ctx, bx, by);
            } else {
                drawSittingPartyOnBench(bx, by);
            }
            if (typeof window.drawAiSpeechBubbles === 'function') {
                window.drawAiSpeechBubbles(ctx);
            }
        } else {
            for (let pl of players) {
                if (pl) drawPlayer(pl);
            }
            if (typeof window.drawStoryCompanionWisps === 'function') {
                window.drawStoryCompanionWisps(ctx);
            }
            if (typeof window.drawAiSpeechBubbles === 'function') {
                window.drawAiSpeechBubbles(ctx);
            }
        }
    }

    // 10b. Ancient Power Ritual Animation in World Space (thread rising, waving, splitting in 3, infusing heroes)
    drawAncientRitualWorld();

    // 10c. Air Traps Projectiles in Story Mode
    if (typeof airTraps !== 'undefined' && airTraps.length > 0) {
        for (let t of airTraps) {
            ctx.save();
            ctx.translate(t.x, t.y);
            let rot = Date.now() / 50;
            ctx.rotate(rot);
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
            ctx.restore();
        }
    }

    // 11. Flying Forest Leaves
    ctx.save();
    for (let l of storyState.leaves) {
        if (l.x < camX - 20 || l.x > camX + GAME_WIDTH + 20) continue;
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size, l.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    ctx.restore();

    // 11b. Universal Water Drops & Surface Ripples (ambient drips, splashes, ripples)
    drawStoryWaterDropsAndRipples();

    // 11c. Ambient Bioluminescent Fireflies & Forest Spores (Peaceful drifting motes)
    drawStoryAmbientParticles(camX, camY);

    // 11d. v92.1 Custom World Pickups/Enemies, Editable Portals/Transitions & Impact Particles
    if (typeof window.drawCustomWorldObjects === 'function') {
        window.drawCustomWorldObjects();
    }
    if (typeof window.drawWorldSystemsWorld === 'function') {
        window.drawWorldSystemsWorld(ctx);
    }
    if (typeof window.drawCustomTransitions === 'function') {
        window.drawCustomTransitions(ctx);
    }
    if (typeof drawGfxParticles === 'function') {
        drawGfxParticles(ctx);
    }
    if (typeof window.drawProWorldProps === 'function') {
        window.drawProWorldProps(ctx, camX, camY);
    }
    if (typeof window.renderSilksongWorldDetails === 'function') {
        window.renderSilksongWorldDetails(ctx, camX, camY);
    }
    if (typeof window.updateAndDrawStoryCarrotBushes === 'function') {
        window.updateAndDrawStoryCarrotBushes(ctx);
    }
    if (typeof window.updateAndDrawStoryNewYearWorld === 'function') {
        window.updateAndDrawStoryNewYearWorld(ctx, camX, camY);
    }
    if (typeof window.updateAndDrawCarrotTrails === 'function') {
        window.updateAndDrawCarrotTrails(ctx);
    }
    if (typeof window.updateAndDrawCarrotFireworks === 'function') {
        window.updateAndDrawCarrotFireworks(ctx);
    }
    if (window.CPP_ENGINE && typeof window.CPP_ENGINE.stepAndDraw === 'function') {
        window.CPP_ENGINE.stepAndDraw(ctx, camX, camY);
    }

    // 12. Lightning Strike VFX
    if (storyState.step === 'LIGHTNING' && storyState.lightningTimer > 0) {
        drawVioletLightning(STORY_CONFIG.ALTAR_X);
    }

    // Reset translate for screen-space HUD, foreground, and titles
    ctx.restore();

    // 12a. Cinematic Foreground Layer (Parallax Pine Boughs, Weeping Vines & Cavern Stalactites)
    drawStoryForeground(camX, camY);
    if (typeof window.renderSilksongForeground === 'function') {
        window.renderSilksongForeground(ctx, camX, camY);
    }

    // 12b. Dynamic Atmospheric Lighting (Silksong Two-Pass Lightmap)
    if (typeof renderDynamicLighting === 'function') {
        renderDynamicLighting('STORY');
    }

    // 12b-2. Weather overlay, Custom Boss HP Bar, Collected Keys HUD & Map Button
    if (typeof window.drawStoryNewYearWeatherHUD === 'function') {
        window.drawStoryNewYearWeatherHUD(ctx);
    }
    if (typeof window.drawWorldSystemsHUD === 'function') {
        window.drawWorldSystemsHUD(ctx);
    }

    // 12c. Smooth Fade Overlay for Editor-Configured Transitions
    if (typeof window.drawCustomTransitionFade === 'function') {
        window.drawCustomTransitionFade(ctx);
    }

    // 13. Full Screen Violet Flash
    if (storyState.flashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(168, 85, 247, ${storyState.flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    // 13b. Full Screen Blinding Cyan Flash for Ancient Blue Power Ritual
    if (typeof storyRitual !== 'undefined' && storyRitual.cyanFlashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(56, 189, 248, ${storyRitual.cyanFlashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = `rgba(255, 255, 255, ${storyRitual.cyanFlashAlpha * 0.85})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    // 14. Black Screen & Cinematic Titles
    if (storyState.blackAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${storyState.blackAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (storyState.title1Alpha > 0) {
            ctx.textAlign = "center";
            ctx.fillStyle = `rgba(255, 255, 255, ${storyState.title1Alpha})`;
            ctx.font = "bold 24px 'Segoe UI', Arial, sans-serif";
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 15;
            ctx.fillText("Сила демона получена", canvas.width / 2, canvas.height / 2 - 20);
        }

        if (storyState.title2Alpha > 0) {
            ctx.textAlign = "center";
            ctx.fillStyle = `rgba(239, 68, 68, ${storyState.title2Alpha})`;
            ctx.font = "900 28px 'Segoe UI', Arial, sans-serif";
            ctx.shadowColor = "#ef4444";
            ctx.shadowBlur = 20;
            ctx.fillText("Скрывайте это", canvas.width / 2, canvas.height / 2 + 30);
        }
        ctx.restore();
    }

    // 15. Health Masks (Lives)
    if (!storyState.step.startsWith('TITLE') && !storyState.step.startsWith('LIGHTNING') && storyState.blackAlpha < 0.8 && typeof drawMasks === 'function') {
        drawMasks();
    }

    // 16. Screen-Space Story HUD & Objective Prompts
    drawStoryScreenHUD();

    // 17. Room Transitions, Death Blackout, & Scroll Ritual UI Overlays
    drawStoryOverlaysAndRitualUI();
}
window.drawStoryMode = drawStoryMode;

// --- SCREEN-SPACE OVERLAYS (DEATH, TRANSITION, SCROLL RITUAL) ---
function drawStoryOverlaysAndRitualUI() {
    if (!ctx || !canvas) return;

    // 0. Hazard Vignette Flash (Metroidvania hazard respawn shadow pulse)
    if (storyState.hazardFlash > 0) {
        ctx.save();
        let a = (storyState.hazardFlash / 16) * 0.65;
        let grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 70, canvas.width / 2, canvas.height / 2, canvas.width * 0.7);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1, `rgba(0, 0, 0, ${a})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        storyState.hazardFlash--;
    }

    // 1. Full Screen Black Fade for Room Transitions (Room 1 <-> Room 2)
    if (storyState.roomFadeAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1.0, storyState.roomFadeAlpha)})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    // 2. Full Screen Black Fade for Death & Bench Respawn
    if (storyState.deathFadeAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1.0, storyState.deathFadeAlpha)})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // When deep in blackness, show the whisper of the campfire
        if (storyState.deathFadeAlpha > 0.65) {
            let textAlpha = Math.min(1.0, (storyState.deathFadeAlpha - 0.65) / 0.35);
            ctx.textAlign = "center";
            ctx.fillStyle = `rgba(251, 191, 36, ${textAlpha * 0.95})`;
            ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 18;
            ctx.fillText("🔥 Огонь костра возвращает силы...", canvas.width / 2, canvas.height / 2);
        }
        ctx.restore();
    }

    // 3. Energy Scroll Ritual UI Prompts & Cards
    if (storyState.step === 'SCROLL_RITUAL' && storyState.scrollRitual) {
        let r = storyState.scrollRitual;
        let heroTitle = (r.hero === 'WATER') ? 'Вода 💧' : (r.hero === 'AIR') ? 'Воздух 💨' : 'Земля 🌿';
        let heroColor = (r.hero === 'WATER') ? '#38bdf8' : (r.hero === 'AIR') ? '#facc15' : '#4ade80';
        let isTouch = (typeof p1InputType !== 'undefined' && p1InputType === 'TOUCH');

        if (r.stage === 'PROMPT_ATTACK') {
            r._promptTick = (r._promptTick || 0) + 1;
            if (typeof window.drawSilksongActionPrompt === 'function') {
                window.drawSilksongActionPrompt(ctx, 'attack', 'вонзить', r._promptTick, 55);
            }
        } else if (r.stage === 'PROMPT_HEAL') {
            r._healPromptTick = (r._healPromptTick || 0) + 1;
            if (typeof window.drawSilksongActionPrompt === 'function') {
                window.drawSilksongActionPrompt(ctx, 'heal', 'влить', r._healPromptTick, 55);
            }
        } else if (r.stage === 'ANNOUNCEMENT') {
            ctx.save();
            // Dim world background
            ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            let cw = Math.min(590, canvas.width - 32);
            let ch = 350;
            let cx = canvas.width / 2 - cw / 2;
            let cy = canvas.height / 2 - ch / 2;

            let grad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
            grad.addColorStop(0, "#0f172a");
            grad.addColorStop(1, "#020617");
            ctx.fillStyle = grad;
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.roundRect(cx, cy, cw, ch, 18);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            ctx.textAlign = "center";

            // Title
            ctx.fillStyle = "#00e5ff";
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 16;
            ctx.font = "900 24px 'Segoe UI', Arial, sans-serif";
            ctx.fillText("⚡ РЫВОК ПОЛУЧЕН! ⚡", canvas.width / 2, cy + 42);
            ctx.shadowBlur = 0;

            // Button prompt
            ctx.fillStyle = "#fef08a";
            ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
            ctx.fillText("Кнопка [C] — Рывок (уклонение и стремительное движение)", canvas.width / 2, cy + 72);

            // Divider
            ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx + 30, cy + 92);
            ctx.lineTo(cx + cw - 30, cy + 92);
            ctx.stroke();

            // Master Hero
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "bold 15px sans-serif";
            ctx.fillText(`Мастер Свитка: ${heroTitle}`, canvas.width / 2, cy + 122);

            ctx.fillStyle = "#94a3b8";
            ctx.font = "13px sans-serif";
            ctx.fillText("✦ Бонус мастера: +20% к дальности и скорости рывка", canvas.width / 2, cy + 148);

            // Hero-specific perk box
            let perkBoxY = cy + 172;
            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.strokeStyle = heroColor;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(cx + 25, perkBoxY, cw - 50, 80, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = heroColor;
            ctx.font = "bold 14px sans-serif";
            if (r.hero === 'WATER') {
                ctx.fillText("💧 Особый навык Мастера Воды:", canvas.width / 2, perkBoxY + 30);
                ctx.fillStyle = "#ffffff";
                ctx.font = "13px sans-serif";
                ctx.fillText("Во время рывка получаемый урон уменьшается на 0.5!", canvas.width / 2, perkBoxY + 54);
            } else if (r.hero === 'AIR') {
                ctx.fillText("💨 Особый навык Мастера Воздуха:", canvas.width / 2, perkBoxY + 30);
                ctx.fillStyle = "#ffffff";
                ctx.font = "13px sans-serif";
                ctx.fillText("Выпускает мощную воздушную волну вперед, отталкивая врагов!", canvas.width / 2, perkBoxY + 54);
            } else {
                ctx.fillText("🌿 Особый навык Мастера Земли:", canvas.width / 2, perkBoxY + 30);
                ctx.fillStyle = "#ffffff";
                ctx.font = "13px sans-serif";
                ctx.fillText("При рывке к врагу совершает теневой шаг за его спину!", canvas.width / 2, perkBoxY + 54);
            }

            // Dismiss prompt
            let pulseCont = 0.7 + 0.3 * Math.sin(Date.now() * 0.007);
            ctx.fillStyle = `rgba(254, 240, 138, ${pulseCont})`;
            ctx.font = "bold 13px sans-serif";
            ctx.fillText("[Пробел] / [Enter] / [Клик] — Продолжить приключение", canvas.width / 2, cy + ch - 22);

            ctx.restore();
        }
    }

    // 4. Secret Room Discovery Banner
    if (storyState.secretRoomAnnounce > 0) {
        storyState.secretRoomAnnounce--;
        ctx.save();
        let bw = Math.min(540, canvas.width - 40);
        let bh = 44;
        let bx = canvas.width / 2 - bw / 2;
        let by = 90;
        ctx.fillStyle = "rgba(10, 24, 18, 0.95)";
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#22c55e";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 10);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#86efac";
        ctx.font = "900 16px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✨ СЕКРЕТНАЯ КОМНАТА ОБНАРУЖЕНА! ✨", canvas.width / 2, by + 27);
        ctx.restore();
    }


    // 5. Metroidvania Location Title Card when entering Room 2 (Scroll Cavern)
    if (storyState.room2BannerTimer > 0) {
        storyState.room2BannerTimer--;
        let t = storyState.room2BannerTimer;
        let alpha = 1.0;
        if (t > 190) {
            alpha = (220 - t) / 30; // Smooth fade-in
        } else if (t < 40) {
            alpha = t / 40; // Smooth fade-out
        }
        ctx.save();
        ctx.textAlign = "center";

        let cy = 110;
        // Subtle dark translucent background vignette behind title
        let grad = ctx.createRadialGradient(canvas.width / 2, cy, 20, canvas.width / 2, cy, 260);
        grad.addColorStop(0, `rgba(3, 7, 18, ${alpha * 0.7})`);
        grad.addColorStop(1, "rgba(3, 7, 18, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(canvas.width / 2 - 280, cy - 50, 560, 100);

        // Elegant ornamental divider lines
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.65})`;
        ctx.lineWidth = 1.2;
        // Left line
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 - 190, cy - 14);
        ctx.lineTo(canvas.width / 2 - 50, cy - 14);
        ctx.stroke();
        // Right line
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 + 50, cy - 14);
        ctx.lineTo(canvas.width / 2 + 190, cy - 14);
        ctx.stroke();

        // Center heraldic diamond
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, cy - 18);
        ctx.lineTo(canvas.width / 2 + 5, cy - 14);
        ctx.lineTo(canvas.width / 2, cy - 10);
        ctx.lineTo(canvas.width / 2 - 5, cy - 14);
        ctx.closePath();
        ctx.fill();

        // Main Location Title
        ctx.font = "bold 22px 'Trajan Pro', 'Cinzel', 'Times New Roman', serif, sans-serif";
        ctx.fillStyle = `rgba(240, 249, 255, ${alpha * 0.95})`;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.fillText("ПЕЩЕРА ДРЕВНЕГО СВИТКА", canvas.width / 2, cy + 12);
        ctx.shadowBlur = 0;

        // Subtitle
        ctx.font = "italic 13px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = `rgba(148, 163, 184, ${alpha * 0.85})`;
        ctx.fillText("— Покинутые глубины святилища —", canvas.width / 2, cy + 34);

        ctx.restore();
    }
}
window.drawStoryOverlaysAndRitualUI = drawStoryOverlaysAndRitualUI;

// --- RENDERING: INTERACTIVE CUTTABLE GRASS & PARTICLES ---
function drawStoryGrassBlades() {
    if (!ctx || !storyState.grassBlades) return;
    ctx.save();
    let t = Date.now() * 0.003;

    // 1. Living & cut grass blades
    for (let g of storyState.grassBlades) {
        let gy = g.y !== undefined ? g.y : STORY_CONFIG.FLOOR;
        if (g.x < camX - 40 || g.x > camX + GAME_WIDTH + 40 || gy < camY - 50 || gy > camY + GAME_HEIGHT + 50) continue;

        if (g.cut) {
            // Cut stub: short 4px stem with cut angle
            ctx.strokeStyle = "#166534";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(g.x, gy);
            ctx.lineTo(g.x + (g.lean * 0.2), gy - 4);
            ctx.stroke();

            // Light sap dot on cut tip
            ctx.fillStyle = "#86efac";
            ctx.fillRect(g.x + (g.lean * 0.2) - 0.75, gy - 5, 1.5, 1.5);
        } else {
            // Swaying living grass blade
            let windLean = Math.sin(t + g.phase) * 4.5 + g.lean;
            ctx.strokeStyle = g.color;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(g.x, gy);
            ctx.quadraticCurveTo(g.x + windLean * 0.45, gy - g.h * 0.52, g.x + windLean, gy - g.h);
            ctx.stroke();
        }
    }

    // 2. Flying cut grass particles (падающие срезанные травинки)
    if (storyState.cutGrassParticles && storyState.cutGrassParticles.length > 0) {
        for (let p of storyState.cutGrassParticles) {
            if (p.x < camX - 30 || p.x > camX + GAME_WIDTH + 30) continue;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color || "#22c55e";
            ctx.lineWidth = 1.6;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.beginPath();
            ctx.moveTo(-p.len / 2, 0);
            ctx.quadraticCurveTo(0, -2, p.len / 2, 0);
            ctx.stroke();
            ctx.restore();
        }
    }

    ctx.restore();
}
window.drawStoryGrassBlades = drawStoryGrassBlades;

// --- RENDERING: SILK FLIES & SPORE SPITTERS ---
function drawStorySilkFlies() {
    if (!ctx || !storyState.silkFlies) return;
    let t = Date.now();
    for (let sf of storyState.silkFlies) {
        if (sf.x < camX - 60 || sf.x > camX + GAME_WIDTH + 60) continue;
        ctx.save();
        ctx.translate(sf.x + sf.w / 2, sf.y + sf.h / 2);
        if (!sf.facingRight) ctx.scale(-1, 1);

        let flash = (sf.hitTimer > 0);

        // Soft silk luminescence aura
        ctx.shadowColor = flash ? "#ffffff" : "#38bdf8";
        ctx.shadowBlur = flash ? 16 : 10;

        // Translucent buzzing wings
        let wingFlap = Math.sin(t * 0.045) * 0.7;
        ctx.fillStyle = flash ? "rgba(255,255,255,0.9)" : "rgba(186, 230, 253, 0.65)";
        ctx.beginPath();
        ctx.ellipse(-2, -9 + wingFlap * 2, 11, 4 + Math.abs(wingFlap) * 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(3, -8 - wingFlap * 2, 10, 4 + Math.abs(wingFlap) * 3, 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Silk Abdomen
        let bodyGrad = ctx.createRadialGradient(2, 2, 2, 0, 0, 10);
        bodyGrad.addColorStop(0, flash ? "#ffffff" : "#7dd3fc");
        bodyGrad.addColorStop(1, flash ? "#ffffff" : "#0284c7");
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(0, 2, 8, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Dark chitin head & antennae
        ctx.fillStyle = flash ? "#ffffff" : "#0f172a";
        ctx.beginPath();
        ctx.arc(6, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Antennae
        ctx.strokeStyle = flash ? "#ffffff" : "#38bdf8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(8, -6); ctx.lineTo(13, -11);
        ctx.moveTo(6, -7); ctx.lineTo(9, -13);
        ctx.stroke();

        // Shiny purple-red bead eye
        ctx.fillStyle = flash ? "#ffffff" : "#f43f5e";
        ctx.beginPath();
        ctx.arc(8, -4, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
window.drawStorySilkFlies = drawStorySilkFlies;

function drawStorySporeSpitters() {
    if (!ctx || !storyState.sporeSpitters) return;
    for (let sp of storyState.sporeSpitters) {
        if (sp.x < camX - 60 || sp.x > camX + GAME_WIDTH + 60) continue;
        ctx.save();
        ctx.translate(sp.x + sp.w / 2, sp.y + sp.h / 2);
        if (!sp.facingRight) ctx.scale(-1, 1);

        let flash = (sp.hitTimer > 0);
        let swell = (sp.shootTimer <= 30) ? Math.sin((30 - sp.shootTimer) * 0.3) * 3.5 : 0;

        // Bulbous mossy body
        ctx.fillStyle = flash ? "#ffffff" : "#166534";
        ctx.strokeStyle = "#14532d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 14 + swell * 0.5, 12 + swell, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing spore throat opening
        let throatGlow = (sp.shootTimer <= 30) ? "#f59e0b" : "#4ade80";
        ctx.fillStyle = flash ? "#ffffff" : throatGlow;
        ctx.shadowColor = throatGlow;
        ctx.shadowBlur = (sp.shootTimer <= 30) ? 14 : 5;
        ctx.beginPath();
        ctx.ellipse(8 + swell, -1, 5 + swell * 0.6, 6 + swell * 0.6, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Grounding roots
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-12, 10, 24, 4);

        ctx.restore();
    }

    // Flying Spore Projectiles
    if (storyState.sporeProjectiles && storyState.sporeProjectiles.length > 0) {
        for (let spr of storyState.sporeProjectiles) {
            if (spr.x < camX - 40 || spr.x > camX + GAME_WIDTH + 40) continue;
            ctx.save();
            ctx.translate(spr.x, spr.y);
            let glow = spr.isReflected ? "#38bdf8" : "#fbbf24";
            ctx.shadowColor = glow;
            ctx.shadowBlur = 10;
            ctx.fillStyle = spr.isReflected ? "#e0f2fe" : "#fef08a";
            ctx.beginPath();
            ctx.arc(0, 0, spr.r, 0, Math.PI * 2);
            ctx.fill();

            // Inner core
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, spr.r * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
}
window.drawStorySporeSpitters = drawStorySporeSpitters;

// Draw Swimmable Water Pond right of Bench 1 (X: 3820..4500, Y: 355..445)
function drawStoryWaterPond() {
    ctx.save();
    let x1 = STORY_CONFIG.POND_X1;
    let x2 = STORY_CONFIG.POND_X2;
    let w = x2 - x1;
    let waterTop = STORY_CONFIG.FLOOR + 6;
    let waterBot = 445;

    // Deep water gradient
    let wGrad = ctx.createLinearGradient(x1, waterTop, x1, waterBot);
    wGrad.addColorStop(0, "rgba(14, 165, 233, 0.58)");
    wGrad.addColorStop(0.6, "rgba(2, 132, 199, 0.78)");
    wGrad.addColorStop(1, "rgba(12, 74, 110, 0.95)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(x1, waterTop, w, waterBot - waterTop);

    // Animated shimmering surface waves
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let t = Date.now() * 0.005;
    for (let x = x1; x <= x2; x += 16) {
        let wy = waterTop + Math.sin(t + x * 0.04) * 3;
        if (x === x1) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Pond stone basin floor, left stone shore bank, & right cliff wall
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x1 - 24, STORY_CONFIG.FLOOR, 26, waterBot - STORY_CONFIG.FLOOR + 45);
    ctx.fillRect(x1, waterBot, w, 45);
    ctx.fillRect(x2, -380, 60, 870);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.strokeRect(x1 - 24, STORY_CONFIG.FLOOR, 24, waterBot - STORY_CONFIG.FLOOR + 45);
    ctx.strokeRect(x2, -380, 60, 870);
    ctx.restore();
}

// Draw Damp Floor Sheen (Слегка влажный камень с мягким бликом, без луж)
function drawStoryWetFloor() {
    if (!ctx) return;
    ctx.save();

    // Specular Horizontal Sheen along main stone floors (damp glistening rock)
    // Floor 1 sheen (X: 0..3820, Y = 350)
    let f1Sheen = ctx.createLinearGradient(0, STORY_CONFIG.FLOOR - 2, 0, STORY_CONFIG.FLOOR + 5);
    f1Sheen.addColorStop(0, "rgba(186, 230, 253, 0.13)");
    f1Sheen.addColorStop(0.5, "rgba(56, 189, 248, 0.05)");
    f1Sheen.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = f1Sheen;
    ctx.fillRect(0, STORY_CONFIG.FLOOR - 1, 3820, 6);

    // Floor 3 (Underground Lower Tier) sheen (X: -480..1960, Y = 850)
    let f3Sheen = ctx.createLinearGradient(0, STORY_CONFIG.LOWER_FLOOR - 2, 0, STORY_CONFIG.LOWER_FLOOR + 5);
    f3Sheen.addColorStop(0, "rgba(186, 230, 253, 0.15)");
    f3Sheen.addColorStop(0.5, "rgba(56, 189, 248, 0.06)");
    f3Sheen.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = f3Sheen;
    ctx.fillRect(-480, STORY_CONFIG.LOWER_FLOOR - 1, 2440, 6);

    // Room 1 Bottom Floor sheen
    ctx.fillRect(1040, 1950 - 1, 1280, 5);

    // Room 2 Floor sheen (Monolith)
    ctx.fillRect(1150, 3320 - 1, 1220, 5);

    ctx.restore();
}
window.drawStoryWetFloor = drawStoryWetFloor;
window.drawStoryWetFloorAndPuddles = drawStoryWetFloor;

// Draw Universal Water Droplets & Ripples (All world tiers, rooms, pond & splashes)
function drawStoryWaterDropsAndRipples() {
    if (!ctx) return;
    ctx.save();

    // 1. Water Ripples on pond and damp stone
    if (storyState.waterRipples && storyState.waterRipples.length > 0) {
        for (let r of storyState.waterRipples) {
            if (r.x < camX - 60 || r.x > camX + GAME_WIDTH + 60) continue;
            ctx.save();
            ctx.strokeStyle = "rgba(186, 230, 253, " + Math.max(0, r.alpha) + ")";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    // 2. Splash Droplets (брызги от бега, приземлений, плавания)
    if (storyState.waterDrops && storyState.waterDrops.length > 0) {
        for (let d of storyState.waterDrops) {
            if (d.x < camX - 40 || d.x > camX + GAME_WIDTH + 40) continue;
            ctx.save();
            ctx.fillStyle = "rgba(224, 242, 254, " + Math.max(0, d.alpha) + ")";
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 4;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    ctx.restore();
}
window.drawStoryWaterDropsAndRipples = drawStoryWaterDropsAndRipples;

// Update Water Simulation (physics, collisions with floors/platforms/pond, and movement splashes)
function updateStoryWaterSystem() {
    if (!storyState.waterRipples) storyState.waterRipples = [];
    if (!storyState.waterDrops) storyState.waterDrops = [];

    // 1. Ripples Physics & Decay
    for (let i = storyState.waterRipples.length - 1; i >= 0; i--) {
        let r = storyState.waterRipples[i];
        r.rx += (r.rxSpd || 1.15);
        r.ry += (r.rySpd || 0.40);
        r.alpha -= (r.fadeSpd || 0.034);
        if (r.alpha <= 0 || r.timer-- <= 0 || (r.maxRx && r.rx >= r.maxRx)) {
            storyState.waterRipples.splice(i, 1);
        }
    }

    // 2. Splash Droplets Physics, Collision & Splats
    let pX1 = STORY_CONFIG.POND_X1 || 3820;
    let pX2 = STORY_CONFIG.POND_X2 || 4500;
    let plats = platforms || [];

    for (let i = storyState.waterDrops.length - 1; i >= 0; i--) {
        let d = storyState.waterDrops[i];
        d.x += (d.vx || 0);
        d.y += d.vy;
        d.vy += 0.28; // Water gravity
        d.alpha -= 0.024;

        let hitSurface = false;
        let hitY = 0;

        // Check Water Pond surface
        if (d.x >= pX1 && d.x <= pX2 && d.vy > 0 && d.y >= 356 && d.y <= 445) {
            hitSurface = true;
            hitY = 356;
            storyState.waterRipples.push({
                x: d.x,
                y: 356,
                rx: 3,
                ry: 1.2,
                maxRx: 16,
                alpha: 0.75,
                timer: 18
            });
        }

        // Check platforms and floors collision
        if (!hitSurface && d.vy > 0) {
            for (let plat of plats) {
                if (plat.solid && d.x >= plat.x && d.x <= plat.x + plat.w && d.y >= plat.y && d.y <= plat.y + 14) {
                    hitSurface = true;
                    hitY = plat.y;
                    storyState.waterRipples.push({
                        x: d.x,
                        y: hitY,
                        rx: 2.2,
                        ry: 0.8,
                        maxRx: 9 + Math.random() * 5,
                        alpha: 0.60,
                        timer: 14
                    });
                    if (d.vy > 2.8) {
                        for (let s = 0; s < 2; s++) {
                            storyState.waterDrops.push({
                                x: d.x + (Math.random() - 0.5) * 4,
                                y: hitY - 1,
                                vx: (Math.random() - 0.5) * 1.6,
                                vy: -0.7 - Math.random() * 1.1,
                                r: 1.0 + Math.random() * 0.6,
                                alpha: 0.65,
                                life: 10 + Math.random() * 6
                            });
                        }
                    }
                    break;
                }
            }
        }

        if (hitSurface || d.alpha <= 0 || d.life-- <= 0 || d.y > 2200) {
            storyState.waterDrops.splice(i, 1);
        }
    }
}
window.updateStoryWaterSystem = updateStoryWaterSystem;

// Draw Organic Mossy Earth Ledges and Cavern Floors
function drawStoryMossyPlatformsAndRoof() {
    if (!platforms) return;
    ctx.save();
    let now = Date.now();
    let mossPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'mossStone') : null;
    let rockPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'rockSlate') : null;
    for (let plat of platforms) {
        if (!plat.mossy) continue;
        if (plat.isRoom3 || plat.isRoom4 || plat.isRoom5) continue;
        if (plat.x + plat.w < camX - 160 || plat.x > camX + GAME_WIDTH + 160) continue;
        if (typeof window.drawProPlatform === 'function' && window.drawProPlatform(ctx, plat)) continue;

        if (plat.w < 200) {
            // --- FLOATING SOLID MOSSY ROCK LEDGES (High-Res Layered Slate Texture) ---
            ctx.fillStyle = mossPat || "#131f2b";
            ctx.beginPath();
            ctx.roundRect(plat.x, plat.y + 4, plat.w, plat.h - 4, [0, 0, 8, 8]);
            ctx.fill();

            // Subtle underside depth shadow
            let rGrad = ctx.createLinearGradient(plat.x, plat.y + 4, plat.x, plat.y + plat.h);
            rGrad.addColorStop(0, "rgba(255, 255, 255, 0.06)");
            rGrad.addColorStop(0.55, "rgba(0, 0, 0, 0.12)");
            rGrad.addColorStop(1, "rgba(2, 6, 14, 0.65)");
            ctx.fillStyle = rGrad;
            ctx.fill();

            // Slate stone edge outline
            ctx.strokeStyle = "rgba(100, 140, 180, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // 2. Thick organic velvety moss cushion on top
            ctx.fillStyle = "#14532d";
            ctx.beginPath();
            ctx.roundRect(plat.x - 2, plat.y, plat.w + 4, 7, 4);
            ctx.fill();

            // Lush emerald moss crest with soft glow
            ctx.fillStyle = "#22c55e";
            ctx.shadowColor = "#16a34a";
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.roundRect(plat.x, plat.y, plat.w, 3, [3, 3, 0, 0]);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Waving tiny grass fronds along the ledge surface
            ctx.fillStyle = "#4ade80";
            for (let gx = plat.x + 8; gx < plat.x + plat.w - 6; gx += 16) {
                let lean = Math.sin(now / 400 + gx * 0.1) * 2;
                ctx.beginPath();
                ctx.moveTo(gx, plat.y);
                ctx.lineTo(gx + lean, plat.y - 4);
                ctx.lineTo(gx + 2, plat.y);
                ctx.fill();
            }
        } else {
            // --- WIDE CAVERN CEILINGS & FLOORS (High-Res Layered Rock Texture) ---
            ctx.fillStyle = rockPat || "#070c16";
            ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
            ctx.fillStyle = "rgba(4, 8, 16, 0.28)";
            ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 1.8;
            ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

            // Emerald grass turf along the surface
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(plat.x, plat.y);
            ctx.lineTo(plat.x + plat.w, plat.y);
            ctx.stroke();

            // Soft grass tufts waving on ground
            ctx.fillStyle = "#4ade80";
            for (let gx = plat.x + 15; gx < plat.x + plat.w - 15; gx += 32) {
                let lean = Math.sin(now / 450 + gx * 0.08) * 2;
                ctx.beginPath();
                ctx.moveTo(gx, plat.y);
                ctx.lineTo(gx + lean, plat.y - 4.5);
                ctx.lineTo(gx + 2.5, plat.y);
                ctx.fill();
            }
        }
    }

    // Also render non-mossy Room 2 walls/ceilings and editor-created or custom-colored platforms
    let wallPatR2 = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'obsidianWall') : null;
    for (let plat of platforms) {
        if (plat.mossy || plat.isRoom3 || plat.isRoom4 || plat.isRoom5) continue;
        if (plat.isOneWayWall) continue;
        if (!plat.isRoom2 && !plat.isEditorAdded && !plat.customColor && !plat.isVineWall && !(plat.lockType && plat.lockType !== 'none')) continue;
        if (plat.x + plat.w < camX - 150 || plat.x > camX + GAME_WIDTH + 150) continue;
        if (typeof window.drawProPlatform === 'function' && window.drawProPlatform(ctx, plat)) continue;

        ctx.fillStyle = plat.customColor || (plat.canJumpThrough ? "rgba(56, 189, 248, 0.35)" : (plat.isWall ? (wallPatR2 || "#090f1d") : "#1e293b"));
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h || 24);
        ctx.strokeStyle = plat.canJumpThrough ? "#38bdf8" : "#334155";
        ctx.lineWidth = 2;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h || 24);
        if (plat.canJumpThrough) {
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(plat.x, plat.y, plat.w, 4);
        }
    }
    ctx.restore();
}

// Draw Left Cliff Shaft and Lower Underground Tier (Floor 3 at Y = 850)
function drawStoryUndergroundTier() {
    ctx.save();
    let now = Date.now();

    // Far-left shaft wall (X = -520..-480)
    ctx.fillStyle = "#090f1d";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.fillRect(-520, -380, 40, 1290);
    ctx.strokeRect(-520, -380, 40, 1290);

    // Ceiling rock of the underground cavern (under Floor 1, X = -40..3200, Y = 480..540)
    ctx.fillStyle = "#060a14";
    ctx.fillRect(-40, 480, 3240, 55);
    ctx.strokeStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(-40, 535);
    ctx.lineTo(3200, 535);
    ctx.stroke();

    // Lower Underground Floor 3 (X = -480..1960, Y = 850) - Bench 2 & Trials Gate Corridor
    // Continuous solid rock foundation extending from X = -480 to 1960 and Y = 850 down to 960!
    ctx.fillStyle = "#080f1a";
    ctx.fillRect(-480, STORY_CONFIG.LOWER_FLOOR, 2440, 110);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-480, STORY_CONFIG.LOWER_FLOOR);
    ctx.lineTo(1960, STORY_CONFIG.LOWER_FLOOR);
    ctx.stroke();

    // Natural stone cliff edge at X = 1960, Y = 850..960
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1960, STORY_CONFIG.LOWER_FLOOR);
    ctx.lineTo(1960, 960);
    ctx.stroke();



    // --- ROOM 1 BOUNDARY WALLS ---
    // Outer Left Boundary Wall of Middle & Bottom Tier (X = 1040, Y = 960..2020)
    ctx.fillStyle = "#060a14";
    ctx.fillRect(1040, 960, 40, 1060);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(1040, 960, 40, 1060);

    // Outer Right Boundary Wall of Room 1 (X = 2440, Y = 850..2020)
    ctx.fillRect(2440, 850, 40, 1170);
    ctx.strokeRect(2440, 850, 40, 1170);

    // Middle Tier Cavern Ceiling line at Y = 960 (X = 1040..1960) with hanging moss vines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1040, 960);
    ctx.lineTo(1960, 960);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    for (let vx = 1100; vx < 1940; vx += 36) {
        let vh = 10 + ((vx * 11) % 16);
        let sway = Math.sin(now / 500 + vx * 0.05) * 4;
        ctx.strokeStyle = "#15803d";
        ctx.beginPath();
        ctx.moveTo(vx, 960);
        ctx.quadraticCurveTo(vx + sway * 0.5, 960 + vh * 0.5, vx + sway, 960 + vh);
        ctx.stroke();
    }

    // --- MIDDLE TIER FLOOR (Y = 1400: Screen-Height Cavern!) ---
    // Left solid floor section (X: 1200..1680)
    ctx.fillStyle = "#080f1a";
    ctx.fillRect(1200, 1400, 480, 45);
    // Right solid floor section (X: 1960..2380)
    ctx.fillRect(1960, 1400, 420, 45);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(1200, 1400); ctx.lineTo(1680, 1400);
    ctx.moveTo(1960, 1400); ctx.lineTo(2380, 1400);
    ctx.stroke();

    // --- DIVIDER 2 (Middle Tier underside: X = 1040..2440, Y = 1445..1500) ---
    ctx.fillStyle = "#070c17";
    ctx.fillRect(1040, 1445, 1400, 55);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(1040, 1445, 1400, 55);

    // Secret Room Ceiling rock (X: 2120..2460, Y: 1500..1524)
    ctx.fillStyle = "#070c17";
    ctx.fillRect(2120, 1500, 340, 24);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(2120, 1500, 340, 24);

    // Secret Room Floor rock (X: 2120..2460, Y: 1650..1680)
    ctx.fillStyle = "#080f1a";
    ctx.fillRect(2120, 1650, 340, 30);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(2120, 1650, 340, 30);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(2120, 1650); ctx.lineTo(2460, 1650);
    ctx.stroke();

    // Weeping moss tendrils under Middle Tier (Y = 1500)
    for (let vx = 1120; vx < 2100; vx += 38) {
        let vh = 9 + ((vx * 13) % 15);
        let sway = Math.sin(now / 520 + vx * 0.06) * 3;
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(vx, 1500);
        ctx.quadraticCurveTo(vx + sway * 0.5, 1500 + vh * 0.5, vx + sway, 1500 + vh);
        ctx.stroke();
    }

    // --- BOTTOM TIER FLOOR OF ROOM 1 (Y = 1950: X = 1120..2320) ---
    ctx.fillStyle = "#080f1a";
    ctx.fillRect(1120, 1950, 1200, 80);
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(1120, 1950);
    ctx.lineTo(2320, 1950);
    ctx.stroke();

    // Atmospheric Abyss Pit Opening in Room 1 (X = 2320..2440, Y = 1950..2150)
    let pitGrad = ctx.createLinearGradient(2380, 1950, 2380, 2150);
    pitGrad.addColorStop(0, "rgba(56, 189, 248, 0.35)");
    pitGrad.addColorStop(0.3, "rgba(3, 7, 18, 0.85)");
    pitGrad.addColorStop(1, "#020617");
    ctx.fillStyle = pitGrad;
    ctx.fillRect(2320, 1950, 120, 200);

    // Downward air current wisps showing the shaft descends into the depths
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
        let wx = 2335 + i * 26;
        let wy = 1950 + ((now / 15 + i * 40) % 150);
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx, wy + 22);
        ctx.stroke();
    }
    // Subtle blue downward particles inside the pit
    ctx.fillStyle = "#38bdf8";
    for (let i = 0; i < 4; i++) {
        let px = 2335 + ((i * 37 + now / 25) % 90);
        let py = 1960 + ((i * 45 + now / 18) % 130);
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
    }

    // --- ROOM 2 ATMOSPHERE (MONOLITH: X: 1150..2560, Y: 2000..3380) ---
    // Subtle ancient runic carvings on the vertical drop shaft walls (X = 2300..2324 and 2440..2464, Y = 2000..2220)
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.5;
    for (let sy = 2030; sy < 2210; sy += 32) {
        ctx.beginPath();
        ctx.moveTo(2304, sy); ctx.lineTo(2320, sy + 14);
        ctx.moveTo(2444, sy); ctx.lineTo(2460, sy + 14);
        ctx.stroke();
    }

    // Weeping moss hanging from Room 2 ceiling (Y = 2250, X = 1220..2280)
    for (let cx = 1220; cx < 2280; cx += 42) {
        let vh = 8 + ((cx * 13) % 16);
        let sway = Math.sin(now / 520 + cx * 0.06) * 3;
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, 2250);
        ctx.quadraticCurveTo(cx + sway * 0.5, 2250 + vh * 0.5, cx + sway, 2250 + vh);
        ctx.stroke();
    }

    // Radiant celestial light beam pouring down from the ceiling shaft (X = 2324..2440, Y = 2000..2640)
    let shaftBeam = ctx.createLinearGradient(2382, 2000, 2382, 2640);
    shaftBeam.addColorStop(0, "rgba(56, 189, 248, 0.36)");
    shaftBeam.addColorStop(0.35, "rgba(56, 189, 248, 0.16)");
    shaftBeam.addColorStop(0.85, "rgba(56, 189, 248, 0.04)");
    shaftBeam.addColorStop(1, "transparent");
    ctx.fillStyle = shaftBeam;
    ctx.beginPath();
    ctx.moveTo(2324, 2000);
    ctx.lineTo(2440, 2000);
    ctx.lineTo(2490, 2640);
    ctx.lineTo(2274, 2640);
    ctx.closePath();
    ctx.fill();

    // Floating light motes drifting gently in the shaft beam
    ctx.fillStyle = "rgba(186, 230, 253, 0.8)";
    for (let i = 0; i < 7; i++) {
        let mx = 2330 + ((i * 31 + now / 24) % 110);
        let my = 2020 + ((i * 89 + now / 18) % 580);
        let r = 1.2 + (i % 3) * 0.7;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();

    // Draw Room 1, 2, 3, and 4 details
    drawStoryRoom1AndRoom2World();
    drawStoryMireWorld();
}

// --- SPIKES DEFINITIONS ACROSS MONOLITH ROOMS 1, 2, 3, 4 ---
let STORY_SPIKES = [
    // Room 1 Middle Tier far-right sunken pit
    { x: 2380, y: 1392, w: 100, h: 26 },
    // Room 1 Middle Tier center sunken pit
    { x: 1680, y: 1392, w: 280, h: 26 },
    // Room 1 Bottom Tier far-left corner sunken pit
    { x: 1040, y: 1942, w: 80, h: 26 },
    // Room 2 Bottom Floor far-left corner sunken pit (Monolith: Y = 3310)
    { x: 1200, y: 3310, w: 120, h: 26 },
    // Room 3 (Мрачная топь): шипы под развилкой платформ (Monolith: X = 2470, Y = 4250)
    { x: 2470, y: 4250, w: 880, h: 56 },
    // Room 4 (Паркур за ключом): дно в шипах (Monolith: X = 3410, Y = 3930)
    { x: 3410, y: 3930, w: 1500, h: 58 }
];
window.STORY_SPIKES = STORY_SPIKES;
window._ORIGINAL_STORY_SPIKES = STORY_SPIKES.map(s => Object.assign({}, s));

function isPositionNearSpikes(x, y, w, h) {
    let pw = w || 30;
    let ph = h || 45;
    // Safe floating rock ledge over center spike pit (X: 1710..1930, Y <= 1355)
    if (x + pw > 1710 && x < 1930 && y + ph <= 1355) return false;
    // 1. Spikes danger zone buffer (at least 35px away horizontally from spike pit opening)
    for (let sp of STORY_SPIKES) {
        if (Math.abs(sp.x - x) > 1600 || Math.abs(sp.y - y) > 400) continue;
        let bufX = 35;
        if (x + pw > sp.x - bufX && x < sp.x + sp.w + bufX &&
            y + ph > sp.y - 15 && y < sp.y + sp.h + 24) {
            return true;
        }
    }
    // 2. Drop shafts (Room 1 bottom pit)
    if (x + pw > 2290 && x < 2480 && y + ph > 1920 && y < 2050) return true;
    return false;
}
window.isPositionNearSpikes = isPositionNearSpikes;

function handleStoryHazardDamage(pl) {
    if (!pl || pl.isAi) return;
    if (pl.hazardCooldown > 0) return;
    pl.hazardCooldown = 30;

    // 1. Deal 1 hazard damage (classical metroidvania penalty)
    damagePlayer(1, pl, false, true);

    // 2. If this damage dropped HP to 0, let the party wipe / bench rest take over
    if (pl.hp <= 0) return;

    // 3. Classical Metroidvania Hazard Respawn (Monolith Coordinates)
    let cr = (storyState && storyState.currentRoom) || 1;
    let defX = STORY_CONFIG.BENCH_2_X;
    let defY = STORY_CONFIG.BENCH_2_Y - (pl.height || 45);

    if (cr === 5 || (pl.y >= 4520 && pl.x >= 1400 && pl.x <= 2450)) {
        defX = 1520;
        defY = 4890 - (pl.height || 45);
    } else if (cr === 4 || (pl.x >= 3360 && pl.y >= 3200)) {
        defX = 3480;
        defY = 3840 - (pl.height || 45);
    } else if (cr === 3 || (pl.y >= 3340 && pl.y < 4520 && pl.x < 3360)) {
        if (pl.y < 3680) {
            defX = 1850;
            defY = 3610 - (pl.height || 45);
        } else if (pl.y < 4000) {
            defX = STORY_CONFIG.BENCH_3_X; // 1520
            defY = STORY_CONFIG.BENCH_3_Y - (pl.height || 45); // 3940
        } else {
            defX = 1560;
            defY = 4270 - (pl.height || 45);
        }
    } else if (cr === 2 || (pl.y >= 2000 && pl.y < 3340)) {
        defX = 1800;
        defY = 3320 - (pl.height || 45);
    } else if (pl.y > 900 && pl.y < 1550) {
        defX = (pl.x > 1850 ? 2120 : 1550);
        defY = 1400 - (pl.height || 45);
    } else if (pl.y >= 1550 && pl.y < 2050) {
        defX = 1400;
        defY = 1950 - (pl.height || 45);
    }

    let respawnX = (pl.lastSafeX !== undefined && pl.lastSafeX !== null) ? pl.lastSafeX : defX;
    let respawnY = (pl.lastSafeY !== undefined && pl.lastSafeY !== null) ? pl.lastSafeY : defY;

    // Strict boundary checks per room (Monolith): NEVER allow respawning across room boundaries!
    if (cr === 5 && (respawnX < 1430 || respawnX > 2400 || respawnY < 4520)) { respawnX = defX; respawnY = defY; }
    if (cr === 4 && (respawnX < 3370 || respawnX > 4940 || respawnY < 3200)) { respawnX = defX; respawnY = defY; }
    if (cr === 3 && (respawnX < 1330 || respawnX > 3370 || respawnY < 3340 || respawnY > 4520)) { respawnX = defX; respawnY = defY; }
    if (cr === 2 && (respawnX < 1150 || respawnX > 2560 || respawnY < 2000 || respawnY > 3350)) { respawnX = defX; respawnY = defY; }
    if (cr === 1 && respawnY > 2020) { respawnX = defX; respawnY = defY; }

    // Double-check: ensure respawn coordinates are NOT in/near any spike
    if (isPositionNearSpikes(respawnX, respawnY, pl.width, pl.height)) {
        respawnX = defX;
        respawnY = defY;
    }

    pl.x = respawnX;
    pl.y = respawnY;
    pl.vx = 0;
    pl.vy = 0;
    pl.invuln = 90; // 1.5 seconds generous invulnerability window
    storyState.hazardFlash = 16; // Visual dark vignette pulse

    // Audio & particles
    if (typeof playSound === 'function') {
        playSound('hitPlayer');
        playSound('shuriken');
    }
    if (typeof triggerShake === 'function') triggerShake(6, 12);
    if (typeof voidExplosions !== 'undefined') {
        voidExplosions.push({ x: respawnX + (pl.width || 30) / 2, y: respawnY + (pl.height || 45) / 2, timer: 18, isWhite: true, r: 35 });
    }

    // Safely relocate AI companions to hero's safe ground
    for (let comp of players) {
        if (!comp || comp === pl) continue;
        comp.x = respawnX + (comp.type === 'AIR' ? -35 : 35);
        comp.y = respawnY;
        comp.vx = 0;
        comp.vy = 0;
        comp.invuln = 90;
    }
}
window.handleStoryHazardDamage = handleStoryHazardDamage;

let airDashWaves = [];

function triggerAirDashWave(player) {
    let dir = player.facingRight ? 1 : -1;
    airDashWaves.push({
        x: player.facingRight ? player.x + player.width + 10 : player.x - 35,
        y: player.y + player.height / 2 - 18,
        dir: dir,
        speed: 15,
        timer: 20,
        w: 36,
        h: 36
    });
    if (typeof playSound === 'function') playSound('bladeSpin');
    if (typeof applyPhysicsPushToLeaves === 'function') {
        applyPhysicsPushToLeaves(player.x, player.y, 14);
    }
}
window.triggerAirDashWave = triggerAirDashWave;

function triggerEarthBehindBackDash(player) {
    let target = null;
    let minDist = 320;
    let dir = player.facingRight ? 1 : -1;

    // Check boss in arena
    if (typeof boss !== 'undefined' && boss && boss.hp > 0 && !boss.state.startsWith('CINEMATIC')) {
        let dist = (boss.x - player.x) * dir;
        if (dist > 15 && dist < minDist) {
            target = { x: boss.x, y: boss.y, w: boss.width, h: boss.height };
        }
    }
    // Check moss crawlers
    if (!target && storyState.mossCrawlers) {
        for (let mc of storyState.mossCrawlers) {
            let dist = (mc.x - player.x) * dir;
            if (dist > 15 && dist < minDist) {
                minDist = dist;
                target = mc;
            }
        }
    }

    if (target) {
        player.shadowStepCooldown = 90;
        let behindX = player.facingRight ? target.x + target.w + 14 : target.x - player.width - 14;
        player.x = behindX;
        player.y = target.y - 6;
        player.facingRight = (target.x > player.x);
        if (typeof playSound === 'function') playSound('teleport');
        if (typeof triggerShake === 'function') triggerShake(4, 8);
        if (typeof voidExplosions !== 'undefined') {
            voidExplosions.push({ x: player.x + 15, y: player.y + 20, timer: 14, isWhite: false, r: 35 });
        }
    }
}
window.triggerEarthBehindBackDash = triggerEarthBehindBackDash;

function updateStoryGameplayEntities() {
    if (!storyState.active) return;

    // 1. Air Dash Wave Projectiles update
    for (let i = airDashWaves.length - 1; i >= 0; i--) {
        let w = airDashWaves[i];
        w.x += w.dir * w.speed;
        w.timer--;

        // Push / damage Moss Crawlers & Silk Flies
        if (storyState.mossCrawlers) {
            for (let mc of storyState.mossCrawlers) {
                if (rectIntersect(w, { x: mc.x, y: mc.y, width: mc.w, height: mc.h })) {
                    mc.hp -= 1.0;
                    mc.hitTimer = 14;
                    mc.vx = w.dir * 3.5;
                    if (typeof playSound === 'function') playSound('bladeSpin');
                }
            }
        }
        if (storyState.silkFlies) {
            for (let sf of storyState.silkFlies) {
                if (rectIntersect(w, { x: sf.x, y: sf.y, width: sf.w, height: sf.h })) {
                    sf.hp -= 1.0;
                    sf.hitTimer = 14;
                    if (typeof playSound === 'function') playSound('bladeSpin');
                }
            }
        }
        // Wave cuts grass along its flight path!
        if (typeof checkStoryGrassSlashHitbox === 'function') {
            checkStoryGrassSlashHitbox({ x: w.x, y: w.y - 10, width: w.w || 30, height: (w.h || 30) + 20 }, { facingRight: w.dir > 0 });
        }

        if (w.timer <= 0) {
            airDashWaves.splice(i, 1);
        }
    }

    // 2. Spikes & Safe Ground Tracking (Classic Metroidvania Hazard System)
    for (let pl of players) {
        if (!pl || pl.isDowned) continue;

        if (pl.hazardCooldown > 0) pl.hazardCooldown--;

        // Solid, non-hazardous, NON-MOVING ground updates the last safe position
        let onMovingPlat = false;
        if (typeof platforms !== 'undefined' && platforms) {
            let feetY = pl.y + (pl.height || 45);
            for (let pt of platforms) {
                if (pt.isMireRailPlatform && Math.abs(pt.y - feetY) < 8 && pl.x + (pl.width || 30) > pt.x && pl.x < pt.x + pt.w) {
                    onMovingPlat = true;
                    break;
                }
            }
        }
        if (pl.onGround && !onMovingPlat && !isPositionNearSpikes(pl.x, pl.y, pl.width, pl.height)) {
            pl.lastSafeX = pl.x;
            pl.lastSafeY = pl.y;
        }

        // Only human player triggers hazard damage (AI companions follow safely)
        if (!pl.isAi && (!pl.lastSpikePogoTimer || pl.lastSpikePogoTimer <= 0) && (!pl.hazardCooldown || pl.hazardCooldown <= 0)) {
            let inSpike = false;
            for (let sp of STORY_SPIKES) {
                // Inset hazard hitbox so standing right on solid floor edge never falsely triggers spike damage!
                let spBox = {
                    x: sp.x + 8,
                    y: sp.y + 12,
                    width: Math.max(10, sp.w - 16),
                    height: Math.max(10, sp.h - 12)
                };
                if (rectIntersect(pl, spBox)) {
                    inSpike = true;
                    break;
                }
            }
            if (inSpike) {
                handleStoryHazardDamage(pl);
            }
        }
    }

    // 3. Interactive Grass Physics & Reaction to Players Walking
    if (storyState.grassBlades && storyState.grassBlades.length > 0) {
        for (let g of storyState.grassBlades) {
            let gy = g.y !== undefined ? g.y : STORY_CONFIG.FLOOR;
            // Spring oscillation returning to neutral
            g.springVx += -g.lean * 0.14;
            g.springVx *= 0.84;
            g.lean += g.springVx;
            g.lean = Math.max(-14, Math.min(14, g.lean));

            // React to passing players
            if (!g.cut) {
                for (let pl of players) {
                    if (!pl) continue;
                    if (Math.abs(pl.x + pl.width / 2 - g.x) < 20 && Math.abs(pl.y + pl.height - gy) < 14) {
                        let pushDir = Math.sign(pl.vx) || (pl.facingRight ? 1 : -1);
                        g.springVx += pushDir * (Math.abs(pl.vx) * 0.35 + 1.2);
                    }
                }
            }
        }
    }

    // 3b. Cut Grass Particles Update
    if (storyState.cutGrassParticles && storyState.cutGrassParticles.length > 0) {
        for (let idx = storyState.cutGrassParticles.length - 1; idx >= 0; idx--) {
            let p = storyState.cutGrassParticles[idx];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22; // gentle fluttering gravity
            p.rot += p.rotSpeed;
            p.alpha -= 0.025;
            if (p.alpha <= 0 || p.life-- <= 0) {
                storyState.cutGrassParticles.splice(idx, 1);
            }
        }
    }

    // 3c. Water System Update (Pond, ambient ceiling drips, shallow puddles & splash droplets)
    updateStoryWaterSystem();

    // 3d. Ensure all world enemies exist
    if (!storyState.mossCrawlers) {
        spawnStoryWorldEnemies();
    }

    // 3e. Moss Crawlers (Мховички) Update & Pogo Bounce
    for (let i = storyState.mossCrawlers.length - 1; i >= 0; i--) {
        let mc = storyState.mossCrawlers[i];
        if (!mc) continue;
        if (mc.hitTimer > 0) mc.hitTimer--;
        mc.x += mc.vx;
        if (mc.x > mc.endX) { mc.vx = -Math.abs(mc.vx); mc.facingRight = false; }
        else if (mc.x < mc.startX) { mc.vx = Math.abs(mc.vx); mc.facingRight = true; }

        let mcBox = { x: mc.x, y: mc.y, width: mc.w, height: mc.h };

        // Contact with player: 1 damage
        for (let pl of players) {
            if (pl && !pl.isDowned && pl.invuln <= 0 && rectIntersect(pl, mcBox)) {
                damagePlayer(1, pl, false, false);
                pl.vx = mc.facingRight ? 4.5 : -4.5;
            }
        }

        // Hit by player melee attacks
        for (let pl of players) {
            if (!pl || pl.attackTimer <= 0) continue;
            let atkRange = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 80));
            let isDownAtk = (pl.keys && (checkKeyInput(pl.keys, 'down') || pl.keys.down || isKeyPressed(pl.keys.down))) || (pl.attackType === 'DOWN');
            let isUpAtk = (pl.keys && (checkKeyInput(pl.keys, 'up') || pl.keys.up || isKeyPressed(pl.keys.up))) || (pl.attackType === 'UP');
            let atkBox = {
                x: isDownAtk || isUpAtk ? pl.x - (pl.isUnarmedStrike ? 10 : 25) : (pl.facingRight ? pl.x - 6 : pl.x - atkRange),
                y: isDownAtk ? pl.y + 12 : (isUpAtk ? pl.y - atkRange : pl.y - 12),
                width: isDownAtk || isUpAtk ? pl.width + (pl.isUnarmedStrike ? 20 : 50) : atkRange + (pl.isUnarmedStrike ? 16 : 30),
                height: isDownAtk || isUpAtk ? atkRange + 22 : pl.height + 28
            };
            if (rectIntersect(atkBox, mcBox) && mc.hitTimer <= 0) {
                mc.hp -= (pl.isUnarmedStrike ? 0.33 : 1.0);
                mc.hitTimer = 16;
                grantStoryTeamHealHit();
                // POGO BOUNCE if hitting from above!
                if (isDownAtk || pl.y + pl.height <= mc.y + 18) {
                    if (typeof triggerPlayerPogoBounce === 'function') {
                        triggerPlayerPogoBounce(pl, mc.y + 4);
                    } else {
                        pl.vy = -16.0;
                        pl.jumps = 1;
                        pl.airDashed = false;
                    }
                } else {
                    if (typeof playSound === 'function') playSound(pl.isUnarmedStrike ? 'step' : 'slash');
                    if (typeof triggerShake === 'function') triggerShake(pl.isUnarmedStrike ? 2 : 4, 6);
                }
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: mc.x + mc.w/2, y: mc.y + mc.h/2, timer: 16, isWhite: true, r: pl.isUnarmedStrike ? 18 : 30 });
                }
                break;
            }
        }

        // Hit by Air Traps
        if (typeof airTraps !== 'undefined' && airTraps.length > 0) {
            for (let at of airTraps) {
                if (rectIntersect({ x: at.x - 10, y: at.y - 10, width: 20, height: 20 }, mcBox) && mc.hitTimer <= 0) {
                    mc.hp -= 1.0;
                    mc.hitTimer = 14;
                    if (typeof playSound === 'function') playSound('bladeSpin');
                    break;
                }
            }
        }

        // Death: Enemy dies until resting at a bench!
        if (mc.hp <= 0) {
            if (typeof playSound === 'function') {
                playSound('rockCrit');
                playSound('parry');
            }
            if (typeof triggerShake === 'function') triggerShake(7, 12);
            if (typeof voidExplosions !== 'undefined') {
                voidExplosions.push({ x: mc.x + mc.w/2, y: mc.y + mc.h/2, timer: 24, isWhite: false, isOrange: true, r: 42 });
            }
            storyState.mossCrawlers.splice(i, 1);
        }
    }

    // 3f. Silk Moths / Flies (Шёлковые мошки - парят в воздухе, служат для пого-прыжка!)
    if (storyState.silkFlies && storyState.silkFlies.length > 0) {
        let nowTime = Date.now();
        for (let i = storyState.silkFlies.length - 1; i >= 0; i--) {
            let sf = storyState.silkFlies[i];
            if (!sf) continue;
            if (sf.hitTimer > 0) sf.hitTimer--;
            sf.y = sf.baseY + Math.sin(nowTime * (sf.bobSpeed || 0.05) + sf.phase) * (sf.bobAmp || 18);
            sf.x += Math.sin(nowTime * 0.002 + sf.phase * 2) * 0.25;

            let sfBox = { x: sf.x - 4, y: sf.y - 4, width: sf.w + 8, height: sf.h + 8 };

            // Touch player: 1 damage
            for (let pl of players) {
                if (pl && !pl.isDowned && pl.invuln <= 0 && rectIntersect(pl, sfBox)) {
                    damagePlayer(1, pl, false, false);
                    pl.vx = (pl.x < sf.x) ? -4 : 4;
                }
            }

            // Hit by player attacks: down-attack causes massive pogo boost!
            for (let pl of players) {
                if (!pl || pl.attackTimer <= 0) continue;
                let atkRange = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 80));
                let isDownAtk = (pl.keys && (checkKeyInput(pl.keys, 'down') || pl.keys.down || isKeyPressed(pl.keys.down))) || (pl.attackType === 'DOWN');
                let isUpAtk = (pl.keys && (checkKeyInput(pl.keys, 'up') || pl.keys.up || isKeyPressed(pl.keys.up))) || (pl.attackType === 'UP');
                let atkBox = {
                    x: isDownAtk || isUpAtk ? pl.x - (pl.isUnarmedStrike ? 10 : 25) : (pl.facingRight ? pl.x - 6 : pl.x - atkRange),
                    y: isDownAtk ? pl.y + 12 : (isUpAtk ? pl.y - atkRange : pl.y - 12),
                    width: isDownAtk || isUpAtk ? pl.width + (pl.isUnarmedStrike ? 20 : 50) : atkRange + (pl.isUnarmedStrike ? 16 : 30),
                    height: isDownAtk || isUpAtk ? atkRange + 22 : pl.height + 28
                };
                if (rectIntersect(atkBox, sfBox) && sf.hitTimer <= 0) {
                    sf.hp -= (pl.isUnarmedStrike ? 0.33 : 1.0);
                    sf.hitTimer = 16;
                    grantStoryTeamHealHit();
                    // SILKSONG POGO BOUNCE!
                    if (isDownAtk || pl.y + pl.height <= sf.y + 18) {
                        if (typeof triggerPlayerPogoBounce === 'function') {
                            triggerPlayerPogoBounce(pl, sf.y + 4);
                        } else {
                            pl.vy = -16.0;
                            pl.jumps = 1;
                            pl.airDashed = false;
                        }
                    } else {
                        if (typeof playSound === 'function') playSound(pl.isUnarmedStrike ? 'step' : 'slash');
                        if (typeof triggerShake === 'function') triggerShake(pl.isUnarmedStrike ? 2 : 4, 6);
                    }
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: sf.x + sf.w/2, y: sf.y + sf.h/2, timer: 14, isWhite: true, r: pl.isUnarmedStrike ? 18 : 28 });
                    }
                    break;
                }
            }

            // Death
            if (sf.hp <= 0) {
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('shuriken');
                }
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: sf.x + sf.w/2, y: sf.y + sf.h/2, timer: 20, isWhite: true, isOrange: false, r: 35 });
                }
                storyState.silkFlies.splice(i, 1);
            }
        }
    }

    // 3g. Spore Spitters & Spore Projectiles (Споровые плевуны)
    if (storyState.sporeSpitters && storyState.sporeSpitters.length > 0) {
        let pLeader = players[0] || { x: 0, y: 0 };
        for (let i = storyState.sporeSpitters.length - 1; i >= 0; i--) {
            let sp = storyState.sporeSpitters[i];
            if (!sp) continue;
            if (sp.hitTimer > 0) sp.hitTimer--;

            // Face closest player
            sp.facingRight = (pLeader.x > sp.x);

            // Shooting cycle
            if (sp.shootTimer > 0) {
                sp.shootTimer--;
                if (sp.shootTimer === 0) {
                    sp.shootTimer = 160 + Math.floor(Math.random() * 40);
                    // Spawn spore projectile flying toward leader!
                    let dir = sp.facingRight ? 1 : -1;
                    if (!storyState.sporeProjectiles) storyState.sporeProjectiles = [];
                    storyState.sporeProjectiles.push({
                        x: sp.x + (sp.facingRight ? sp.w + 6 : -6),
                        y: sp.y + 8,
                        vx: dir * 3.8,
                        vy: -0.6,
                        r: 7,
                        isReflected: false,
                        timer: 160
                    });
                    if (typeof playSound === 'function') playSound('step');
                }
            }

            let spBox = { x: sp.x, y: sp.y, width: sp.w, height: sp.h };

            // Touch player: 1 damage
            for (let pl of players) {
                if (pl && !pl.isDowned && pl.invuln <= 0 && rectIntersect(pl, spBox)) {
                    damagePlayer(1, pl, false, false);
                    pl.vx = sp.facingRight ? 4 : -4;
                }
            }

            // Hit by player melee attacks (supports pogo bounce!)
            for (let pl of players) {
                if (!pl || pl.attackTimer <= 0) continue;
                let atkRange = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 80));
                let isDownAtk = (pl.keys && (checkKeyInput(pl.keys, 'down') || pl.keys.down || isKeyPressed(pl.keys.down))) || (pl.attackType === 'DOWN');
                let isUpAtk = (pl.keys && (checkKeyInput(pl.keys, 'up') || pl.keys.up || isKeyPressed(pl.keys.up))) || (pl.attackType === 'UP');
                let atkBox = {
                    x: isDownAtk || isUpAtk ? pl.x - (pl.isUnarmedStrike ? 10 : 25) : (pl.facingRight ? pl.x - 6 : pl.x - atkRange),
                    y: isDownAtk ? pl.y + 12 : (isUpAtk ? pl.y - atkRange : pl.y - 12),
                    width: isDownAtk || isUpAtk ? pl.width + (pl.isUnarmedStrike ? 20 : 50) : atkRange + (pl.isUnarmedStrike ? 16 : 30),
                    height: isDownAtk || isUpAtk ? atkRange + 22 : pl.height + 28
                };
                if (rectIntersect(atkBox, spBox) && sp.hitTimer <= 0) {
                    sp.hp -= (pl.isUnarmedStrike ? 0.33 : 1.0);
                    sp.hitTimer = 16;
                    grantStoryTeamHealHit();
                    if (isDownAtk || pl.y + pl.height <= sp.y + 18) {
                        if (typeof triggerPlayerPogoBounce === 'function') {
                            triggerPlayerPogoBounce(pl, sp.y + 4);
                        } else {
                            pl.vy = -16.0;
                            pl.jumps = 1;
                            pl.airDashed = false;
                        }
                    } else {
                        if (typeof playSound === 'function') playSound(pl.isUnarmedStrike ? 'step' : 'slash');
                        if (typeof triggerShake === 'function') triggerShake(pl.isUnarmedStrike ? 2 : 4, 6);
                    }
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: sp.x + sp.w/2, y: sp.y + sp.h/2, timer: 16, isWhite: true, r: pl.isUnarmedStrike ? 18 : 32 });
                    }
                    break;
                }
            }

            // Death
            if (sp.hp <= 0) {
                if (typeof playSound === 'function') {
                    playSound('rockCrit');
                    playSound('parry');
                }
                if (typeof triggerShake === 'function') triggerShake(7, 12);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: sp.x + sp.w/2, y: sp.y + sp.h/2, timer: 24, isWhite: false, isOrange: true, r: 44 });
                }
                storyState.sporeSpitters.splice(i, 1);
            }
        }
    }

    // 3h. Spore Projectiles Update & Blade Deflection!
    if (storyState.sporeProjectiles && storyState.sporeProjectiles.length > 0) {
        for (let i = storyState.sporeProjectiles.length - 1; i >= 0; i--) {
            let spr = storyState.sporeProjectiles[i];
            spr.x += spr.vx;
            spr.y += spr.vy;
            let sprBox = { x: spr.x - spr.r, y: spr.y - spr.r, width: spr.r * 2, height: spr.r * 2 };

            let destroyed = false;

            // Check blade deflection by player melee attacks!
            for (let pl of players) {
                if (!pl || pl.attackTimer <= 0 || pl.isUnarmedStrike) continue;
                let atkRange = (pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 80);
                let isDownAtk = (pl.keys && (checkKeyInput(pl.keys, 'down') || pl.keys.down || isKeyPressed(pl.keys.down))) || (pl.attackType === 'DOWN');
                let isUpAtk = (pl.keys && (checkKeyInput(pl.keys, 'up') || pl.keys.up || isKeyPressed(pl.keys.up))) || (pl.attackType === 'UP');
                let atkBox = {
                    x: isDownAtk || isUpAtk ? pl.x - 25 : (pl.facingRight ? pl.x - 10 : pl.x - atkRange),
                    y: isDownAtk ? pl.y + 12 : (isUpAtk ? pl.y - atkRange : pl.y - 15),
                    width: isDownAtk || isUpAtk ? pl.width + 50 : atkRange + 30,
                    height: isDownAtk || isUpAtk ? atkRange + 25 : pl.height + 35
                };
                if (rectIntersect(atkBox, sprBox) && !spr.isReflected) {
                    // SILK DEFLECT!
                    spr.isReflected = true;
                    spr.vx = (pl.facingRight ? 1 : -1) * 7.5;
                    spr.vy = -1.2;
                    if (isDownAtk) {
                        triggerPlayerPogoBounce(pl, spr.y);
                    }
                    if (typeof playSound === 'function') {
                        playSound('parry');
                        playSound('clash');
                    }
                    if (typeof triggerShake === 'function') triggerShake(3, 6);
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: spr.x, y: spr.y, timer: 12, isWhite: true, r: 24 });
                    }
                    break;
                }
            }

            // If reflected: can damage spitters and moss crawlers!
            if (spr.isReflected) {
                if (storyState.sporeSpitters) {
                    for (let sp of storyState.sporeSpitters) {
                        if (rectIntersect({ x: sp.x, y: sp.y, width: sp.w, height: sp.h }, sprBox)) {
                            sp.hp -= 2.0;
                            sp.hitTimer = 16;
                            destroyed = true;
                            if (typeof playSound === 'function') playSound('rockCrit');
                            break;
                        }
                    }
                }
            } else {
                // If unreflected: hits player
                for (let pl of players) {
                    if (pl && !pl.isDowned && pl.invuln <= 0 && rectIntersect(pl, sprBox)) {
                        damagePlayer(1, pl, false, false);
                        destroyed = true;
                        break;
                    }
                }
            }

            if (spr.timer-- <= 0 || destroyed) {
                storyState.sporeProjectiles.splice(i, 1);
            }
        }
    }

    // 3b. Guardian Vine Barrier before Bench 1 (X = 3380, Y = -25..350) - Unbreakable!
    let gvPlat = platforms.find(p => p && p.isGuardianVineBarrier);
    if (gvPlat && gvPlat.solid) {
        let gvBox = { x: 3360, y: -25, width: 70, height: 375 };
        for (let pl of players) {
            if (pl && pl.attackTimer > 0 && (!pl.prevGvHitTime || Date.now() - pl.prevGvHitTime > 300)) {
                let atkRange = pl.atkRange || 75;
                let atkBox = {
                    x: pl.facingRight ? pl.x + pl.width : pl.x - atkRange,
                    y: pl.y,
                    width: atkRange,
                    height: pl.height
                };
                if (rectIntersect(atkBox, gvBox)) {
                    pl.prevGvHitTime = Date.now();
                    if (typeof playSound === 'function') playSound('parry');
                    if (typeof triggerShake === 'function') triggerShake(2, 6);
                    if (!storyState.guardianVineParticles) storyState.guardianVineParticles = [];
                    for (let k = 0; k < 6; k++) {
                        storyState.guardianVineParticles.push({
                            x: 3380 + (Math.random() - 0.5) * 16,
                            y: pl.y + pl.height / 2 + (Math.random() - 0.5) * 20,
                            vx: (pl.facingRight ? -1 : 1) * (1 + Math.random() * 3),
                            vy: (Math.random() - 0.5) * 3,
                            size: 2.5 + Math.random() * 2.5,
                            alpha: 1.0,
                            color: Math.random() < 0.6 ? '#4ade80' : '#86efac',
                            life: 25 + Math.random() * 15
                        });
                    }
                }
            }
        }
    }

    // 4. Room 1 Vine Barrier (Sketch 1 Red Arrow 🌿: X = 1420, Y = 960..1400)
    if (!storyState.room1VinesBroken) {
        let vBox = { x: 1410, y: 960, width: 50, height: 440 };
        for (let pl of players) {
            if (pl && pl.attackTimer > 0) {
                let atkRange = pl.atkRange || 75;
                let atkBox = {
                    x: pl.facingRight ? pl.x + pl.width : pl.x - atkRange,
                    y: pl.y,
                    width: atkRange,
                    height: pl.height
                };
                if (rectIntersect(atkBox, vBox)) {
                    storyState.room1VinesBroken = true;
                    let vPlat = platforms.find(p => p.isVineBarrier);
                    if (vPlat) vPlat.solid = false;
                    autoSaveStoryProgress();
                    if (typeof playSound === 'function') {
                        playSound('slash');
                        playSound('bladeSpin');
                    }
                    if (typeof triggerShake === 'function') triggerShake(5, 10);
                    break;
                }
            }
        }
    }

    // 5. Room 1 Secret Wall (Sketch 1 Pink Arrow 🧱: X = 2120, Y = 1520..1650)
    if (!storyState.room1SecretWallBroken) {
        let wBox = { x: 2110, y: 1520, width: 55, height: 130 };
        for (let pl of players) {
            if (pl && pl.attackTimer > 0) {
                let atkRange = pl.atkRange || 75;
                let atkBox = {
                    x: pl.facingRight ? pl.x + pl.width : pl.x - atkRange,
                    y: pl.y,
                    width: atkRange,
                    height: pl.height
                };
                if (rectIntersect(atkBox, wBox) && (!pl.prevWallHitTime || Date.now() - pl.prevWallHitTime > 300)) {
                    pl.prevWallHitTime = Date.now();
                    storyState.room1SecretWallHp = (storyState.room1SecretWallHp || 2) - 1;
                    if (typeof playSound === 'function') playSound('parry');
                    if (typeof triggerShake === 'function') triggerShake(5, 10);
                    if (storyState.room1SecretWallHp <= 0) {
                        storyState.room1SecretWallBroken = true;
                        storyState.secretRoomAnnounce = 160;
                        let wPlat = platforms.find(p => p.isSecretWall);
                        if (wPlat) wPlat.solid = false;
                        autoSaveStoryProgress();
                        if (typeof playSound === 'function') {
                            playSound('groundSlam');
                            playSound('lightChime');
                        }
                        if (typeof triggerShake === 'function') triggerShake(8, 16);
                        if (typeof voidExplosions !== 'undefined') {
                            voidExplosions.push({ x: 2125, y: 1585, timer: 25, isWhite: true, r: 40 });
                        }
                    }
                    break;
                }
            }
        }
    }

    // 6. Room 2 Shortcut Wall (Monolith: X = 1660, Y = 2880..3060)
    if (!storyState.room2OneWayBroken) {
        let owBox = { x: 1630, y: 2880, width: 70, height: 180 };
        for (let pl of players) {
            if (pl && pl.attackTimer > 0) {
                let atkRange = pl.atkRange || 75;
                let atkBox = {
                    x: pl.facingRight ? pl.x + pl.width : pl.x - atkRange,
                    y: pl.y,
                    width: atkRange,
                    height: pl.height
                };
                if (rectIntersect(atkBox, owBox) && (!pl.prevOneWayHitTime || Date.now() - pl.prevOneWayHitTime > 250)) {
                    pl.prevOneWayHitTime = Date.now();
                    storyState.room2OneWayWallHp = 0;
                    storyState.room2OneWayBroken = true;
                    let owPlat = platforms.find(p => p.isOneWayWall);
                    if (owPlat) owPlat.solid = false;
                    autoSaveStoryProgress();
                    if (typeof playSound === 'function') playSound('groundSlam');
                    if (typeof triggerShake === 'function') triggerShake(8, 16);
                    if (typeof showStoryBanner === 'function') showStoryBanner("💥 Проход открыт!");
                    break;
                }
            }
        }
    }

    // 7. Dew Flask pickup on pedestal inside Secret Room (X = 2300, Y = 1600)
    if (!storyState.flaskDewCollected && storyState.room1SecretWallBroken) {
        let fBox = { x: 2280, y: 1570, width: 45, height: 50 };
        for (let pl of players) {
            if (pl && rectIntersect(pl, fBox)) {
                storyState.flaskDewCollected = true;
                addStoryBackpackItem({
                    id: 'flask_dew',
                    name: 'Флакон с «Росой»',
                    icon: '🧪',
                    count: 1,
                    desc: 'Восстанавливает 2 ❤️ всей команде при использовании.'
                });
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('absorb');
                }
                flashAlpha = 0.5;
                break;
            }
        }
    }

    // 8. Dash Scroll pickup in Room 2 central tunnel (Monolith: X = 1930, Y = 3000)
    let trialsClearedForScroll = typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared;
    if (!storyState.dashScrollCollected && trialsClearedForScroll) {
        let sBox = { x: 1910, y: 2980, width: 50, height: 50 };
        for (let pl of players) {
            if (pl && rectIntersect(pl, sBox)) {
                storyState.dashScrollCollected = true;
                addStoryBackpackItem({
                    id: 'dash_scroll',
                    name: 'Свиток Рывка',
                    icon: '📜',
                    isScroll: true,
                    desc: 'Энергетический свиток света. Активируйте на скамейке у костра!'
                });
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('parry');
                }
                flashAlpha = 0.6;
                break;
            }
        }
    }

    // 9. Room Transitions & Portals (100% Configurable & Transparent via Map Editor!)
    let p1 = players[0];
    if (typeof window.updateCustomTransitions === 'function') {
        window.updateCustomTransitions();
    } else if (p1 && !storyState.roomTransitioning) {
        if (storyState.currentRoom === 1 && p1.x >= 2310 && p1.x <= 2450 && p1.y >= 1935) {
            startStoryRoomTransition(2);
        } else if (storyState.currentRoom === 2 && p1.x >= 2370 && p1.y >= 3300) {
            startStoryRoomTransition(3);
        } else if (storyState.currentRoom === 3 && p1.x >= 3290 && p1.facingRight && p1.y >= 3700 && p1.y <= 3850) {
            startStoryRoomTransition(4);
        } else if (storyState.currentRoom === 4 && p1.x <= 3425 && !p1.facingRight && p1.y >= 3700 && p1.y <= 3850) {
            startStoryRoomTransition(3);
        } else if (storyState.currentRoom === 3 && storyState.mireLockUnlocked && p1.x >= 1850 && p1.x <= 2010 && p1.y >= 4460) {
            startStoryRoomTransition(5);
        } else if (storyState.currentRoom === 5 && storyState.mireBossDefeated && p1.x >= 1840 && p1.x <= 2000 && p1.y <= 4565) {
            startStoryRoomTransition(3);
        }
    }
    if (storyState.roomTransitioning) {
        updateStoryRoomTransitionStep();
    }

    // 9b. Auto-sync currentRoom by hero coordinates so Mire Boss (Room 5), Monolith (Room 4), and Stranger (Room 3) ALWAYS work!
    if (p1 && !storyState.roomTransitioning) {
        let prevRm = storyState.currentRoom;
        if (p1.y >= 4525 && p1.x >= 1380 && p1.x <= 2460) {
            if (storyState.currentRoom !== 5) storyState.currentRoom = 5;
        } else if (p1.x >= 3365 && p1.y >= 3200 && p1.y < 4520) {
            if (storyState.currentRoom !== 4) storyState.currentRoom = 4;
        } else if (p1.y >= 3340 && p1.y < 4520 && p1.x >= 1300 && p1.x < 3365) {
            if (storyState.currentRoom !== 3) {
                storyState.currentRoom = 3;
                if (prevRm !== 3 && prevRm !== 4 && prevRm !== 5) {
                    if (typeof triggerMireLocationTitle === 'function') triggerMireLocationTitle();
                }
            }
        }
    }

    // 10. Update Gloomy Mire Systems (Monolith Room 3, Room 4 & Room 5: Y >= 3200)
    if (storyState.currentRoom === 3 || storyState.currentRoom === 4 || storyState.currentRoom === 5 || (p1 && p1.y >= 3200)) {
        updateStoryMire();
    }

    // 11. Update Map Editor Custom Pickups (Keys, HP, Masks), Custom Enemies/Bosses, NPCs, Weather & Map Discovery
    if (typeof window.updateCustomWorldObjects === 'function') {
        window.updateCustomWorldObjects();
    }
    if (typeof window.updateWorldSystems === 'function') {
        window.updateWorldSystems();
    }
}

function updateStoryScrollRitual() {
    let r = storyState.scrollRitual;
    if (!r) {
        storyState.step = 'BENCH_REST';
        return;
    }
    r.timer++;

    for (let pl of players) {
        if (pl) { pl.vx = 0; pl.vy = 0; }
    }

    let pLeader = players[0];
    let atkPressed = (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'attack')) ||
        keys['KeyX'] || keys['KeyZ'] || keys['Space'] || keys['Enter'] ||
        keys['KeyF'] || keys['KeyE'] || keys['ч'] || keys['я'] ||
        (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.atk);

    let healPressed = (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'heal')) ||
        keys['KeyA'] || keys['KeyF'] || keys['KeyQ'] || keys['KeyE'] || keys['Space'] || keys['Enter'] ||
        keys['KeyZ'] || keys['KeyX'] || keys['KeyC'] ||
        keys['а'] || keys['А'] || keys['ф'] || keys['Ф'] || keys['й'] || keys['у'] ||
        (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.heal);

    if (r.stage === 'PROMPT_ATTACK') {
        if (atkPressed && r.timer > 5) {
            if (pLeader && pLeader.keys) clearKeyInput(pLeader.keys, 'attack');
            keys['KeyX'] = false;
            keys['Space'] = false;
            keys['Enter'] = false;
            if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.atk = false;

            r.stuckWeapon = true;
            r.stage = 'PROMPT_HEAL';
            r.timer = 0;
            if (typeof playSound === 'function') {
                playSound('slash');
                playSound('parry');
            }
            if (typeof triggerShake === 'function') triggerShake(6, 12);
            if (typeof voidExplosions !== 'undefined') {
                voidExplosions.push({ x: 1500, y: 848, timer: 20, isWhite: true, r: 40 });
            }
        }
    } else if (r.stage === 'PROMPT_HEAL') {
        if (healPressed && r.timer > 5) {
            if (pLeader && pLeader.keys) clearKeyInput(pLeader.keys, 'heal');
            keys['KeyA'] = false;
            keys['KeyF'] = false;
            keys['KeyQ'] = false;
            keys['KeyE'] = false;
            keys['Space'] = false;
            keys['Enter'] = false;
            keys['а'] = false;
            keys['А'] = false;
            keys['ф'] = false;
            keys['Ф'] = false;
            if (typeof touchInputs !== 'undefined' && touchInputs) touchInputs.heal = false;

            r.stage = 'LIGHT_ERUPTION';
            r.timer = 0;
            flashAlpha = 1.0;
            if (typeof playSound === 'function') {
                playSound('lightChime');
                playSound('absorb');
            }
            if (typeof triggerShake === 'function') triggerShake(8, 16);
        }
    } else if (r.stage === 'LIGHT_ERUPTION') {
        if (r.timer >= 80) {
            r.stage = 'ANNOUNCEMENT';
            r.timer = 0;
            storyState.dashUnlocked = true;
            storyState.dashMaster = r.hero;
            if (typeof window.syncAllStoryPlayersQi === 'function') window.syncAllStoryPlayersQi(true);
            if (storyState.backpack) {
                let idx = storyState.backpack.findIndex(it => it && it.id === 'dash_scroll');
                if (idx !== -1) storyState.backpack.splice(idx, 1);
            }
            updateStoryTouchUIVisibility();
            if (typeof playSound === 'function') playSound('lightChime');
        }
    } else if (r.stage === 'ANNOUNCEMENT') {
        if (r.timer > 30) {
            let confirmKey = isKeyPressed(['Space', 'Enter', 'KeyZ', 'KeyX', 'KeyC', 'Escape']) || 
                             (typeof touchInputs !== 'undefined' && touchInputs && (touchInputs.jump || touchInputs.atk || touchInputs.dash));
            if (confirmKey) {
                finishScrollRitual();
            }
        }
    }
}

function updateStoryDeathFadeOut() {
    storyState.deathTimer = (storyState.deathTimer || 0) + 1;
    storyState.deathFadeAlpha = Math.min(1.0, (storyState.deathFadeAlpha || 0) + 0.045);

    for (let pl of players) {
        if (pl) { pl.vx = 0; pl.vy = 0; }
    }

    if (storyState.deathFadeAlpha >= 1.0) {
        if (storyState.deathTimer >= 36) {
            respawnPlayerAtStoryCheckpoint();
            storyState.deathTimer = 0;
            storyState.step = 'BENCH_REST';
            storyState.stepTimer = 0;
            storyState.deathFadeAlpha = 0;
            if (typeof playSound === 'function') playSound('lightChime');
        }
    }
}

function startStoryRoomTransition(targetRoom) {
    storyState.roomTransitioning = true;
    storyState.prevRoom = storyState.currentRoom;
    storyState.targetRoom = targetRoom;
    storyState.roomFadeTimer = 0;
    storyState.roomFadeAlpha = 0.05;
    for (let pl of players) {
        if (pl) { pl.vx = 0; pl.vy = 0; }
    }
}
window.startStoryRoomTransition = startStoryRoomTransition;

function triggerMireLocationTitle() {
    if (!storyState.mireTitleFirstVisitDone) {
        storyState.mireTitleTimer = 220;
    } else {
        storyState.mireTitleTimer = 160;
    }
}
window.triggerMireLocationTitle = triggerMireLocationTitle;

function updateStoryRoomTransitionStep() {
    storyState.roomFadeTimer = (storyState.roomFadeTimer || 0) + 1;
    if (storyState.roomFadeTimer <= 16) {
        storyState.roomFadeAlpha = Math.min(1.0, storyState.roomFadeTimer / 16);
    } else if (storyState.roomFadeTimer === 17) {
        let fromRoom = storyState.prevRoom || 1;
        if (storyState.targetRoom === 3) {
            // Gloomy Mire (Room 3 - Monolith)
            storyState.currentRoom = 3;
            if (fromRoom === 5) {
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (!pl) continue;
                    pl.x = 1810 - idx * 24;
                    pl.y = 4510 - (pl.height || 45);
                    pl.vx = 0; pl.vy = 0;
                    pl.facingRight = false;
                    pl.invuln = 60;
                    pl.isDowned = false;
                    pl.lastSafeX = pl.x;
                    pl.lastSafeY = pl.y;
                }
                camX = 1810 - GAME_WIDTH / 2;
                camY = 4510 - GAME_HEIGHT / 2;
            } else if (fromRoom === 4) {
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (!pl) continue;
                    pl.x = 3260 - idx * 22;
                    pl.y = 3840 - (pl.height || 45);
                    pl.vx = 0; pl.vy = 0;
                    pl.facingRight = false;
                    pl.invuln = 60;
                    pl.isDowned = false;
                    pl.lastSafeX = pl.x;
                    pl.lastSafeY = pl.y;
                }
                camX = 3260 - GAME_WIDTH / 2;
                camY = 3840 - GAME_HEIGHT / 2;
            } else {
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (!pl) continue;
                    pl.x = 2300 - idx * 24;
                    pl.y = 3610 - (pl.height || 45);
                    pl.vx = 0; pl.vy = 0;
                    pl.facingRight = false;
                    pl.invuln = 60;
                    pl.isDowned = false;
                    pl.lastSafeX = pl.x;
                    pl.lastSafeY = pl.y;
                }
                camX = 2300 - GAME_WIDTH / 2;
                camY = 3610 - GAME_HEIGHT / 2;
            }
            if (fromRoom !== 3 && fromRoom !== 4 && fromRoom !== 5) {
                triggerMireLocationTitle();
            }
            if (typeof playSound === 'function') playSound('step');
        } else if (storyState.targetRoom === 4) {
            // Mire Rail Parkour (Room 4 - Monolith)
            storyState.currentRoom = 4;
            for (let idx = 0; idx < players.length; idx++) {
                let pl = players[idx];
                if (!pl) continue;
                pl.x = 3460 + idx * 22;
                pl.y = 3840 - (pl.height || 45);
                pl.vx = 0; pl.vy = 0;
                pl.facingRight = true;
                pl.invuln = 60;
                pl.isDowned = false;
                pl.lastSafeX = pl.x;
                pl.lastSafeY = pl.y;
            }
            camX = 3460 - GAME_WIDTH / 2;
            camY = 3840 - GAME_HEIGHT / 2;
            if (typeof playSound === 'function') playSound('step');
        } else if (storyState.targetRoom === 5) {
            // Room 5: Full-screen Boss Arena (1000x400 Monolith: X: 1420..2420, Y: 4530..4930)
            storyState.currentRoom = 5;
            for (let idx = 0; idx < players.length; idx++) {
                let pl = players[idx];
                if (!pl) continue;
                pl.x = 1920 + idx * 20;
                pl.y = 4600;
                pl.vx = 0; pl.vy = 2;
                pl.facingRight = true;
                pl.invuln = 60;
                pl.isDowned = false;
                pl.lastSafeX = pl.x;
                pl.lastSafeY = 4890 - (pl.height || 45);
            }
            camX = 1420;
            camY = 4530;
            storyState.mireBossTriggered = false;
            storyState.mireBoss = null;
            if (typeof playSound === 'function') playSound('groundSlam');
        } else if (storyState.targetRoom === 2) {
            storyState.currentRoom = 2;
            if (fromRoom === 3) {
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (!pl) continue;
                    pl.x = 2320 - idx * 22;
                    pl.y = 3320 - (pl.height || 45);
                    pl.vx = 0; pl.vy = 0;
                    pl.facingRight = false;
                    pl.invuln = 60;
                    pl.isDowned = false;
                    pl.lastSafeX = pl.x;
                    pl.lastSafeY = pl.y;
                }
                camX = 2320 - GAME_WIDTH / 2;
                camY = 3320 - GAME_HEIGHT / 2;
                if (typeof playSound === 'function') playSound('step');
            } else {
                // Drop down into Room 2 from the top ceiling shaft (Monolith X: 2380, Y: 2170)
                for (let idx = 0; idx < players.length; idx++) {
                    let pl = players[idx];
                    if (!pl) continue;
                    pl.x = 2380 - idx * 22;
                    pl.y = 2170;
                    pl.vx = 0;
                    pl.vy = 5;
                    pl.invuln = 90;
                    pl.isDowned = false;
                    pl.lastSafeX = pl.x;
                    pl.lastSafeY = 2640 - pl.height;
                }
                camX = 2380 - GAME_WIDTH / 2;
                camY = 2100;
                if (typeof playSound === 'function') playSound('fall');
            }
        } else {
            // Metroidvania seamless corridor return: enter Room 1 Bottom Tier from connecting shaft!
            storyState.currentRoom = 1;
            for (let idx = 0; idx < players.length; idx++) {
                let pl = players[idx];
                if (!pl) continue;
                pl.x = 2220 + (idx === 0 ? 0 : (idx === 1 ? -28 : 28));
                pl.y = 1950 - (pl.height || 45);
                pl.vx = 0;
                pl.vy = 0;
                pl.facingRight = false; // facing left into the room towards climbing shafts
                pl.invuln = 60;
                pl.isDowned = false;
                pl.downedTimer = 0;
                pl.lastSafeX = pl.x;
                pl.lastSafeY = pl.y;
            }
            camX = 2220 - GAME_WIDTH / 2;
            camY = 1950 - GAME_HEIGHT / 2;
            if (typeof playSound === 'function') playSound('step');
        }
    } else if (storyState.roomFadeTimer <= 34) {
        storyState.roomFadeAlpha = Math.max(0, 1.0 - (storyState.roomFadeTimer - 17) / 17);
    } else {
        storyState.roomTransitioning = false;
        storyState.roomFadeAlpha = 0;
    }
}

function drawStoryRoom1AndRoom2World() {
    if (!ctx) return;
    ctx.save();

    // 1. Spikes rendering (Sunken pits with jagged obsidian stalagmites matching sketches!)
    for (let sp of STORY_SPIKES) {
        if (sp.x + sp.w < camX - 100 || sp.x > camX + GAME_WIDTH + 100) continue;
        // Sunken dark pit trough
        ctx.fillStyle = "#030712";
        ctx.fillRect(sp.x - 2, sp.y, sp.w + 4, sp.h + 8);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sp.x - 2, sp.y, sp.w + 4, sp.h + 8);

        // Jagged crystal obsidian thorns
        let toothW = 12;
        let count = Math.floor(sp.w / toothW);
        for (let t = 0; t < count; t++) {
            let tx = sp.x + t * toothW;
            let tipH = 15 + ((t * 7) % 5);
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.moveTo(tx, sp.y + sp.h);
            ctx.lineTo(tx + toothW / 2, sp.y - tipH);
            ctx.lineTo(tx + toothW, sp.y + sp.h);
            ctx.closePath();
            ctx.fill();

            // Gleaming silver sharp spine
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(tx, sp.y + sp.h);
            ctx.lineTo(tx + toothW / 2, sp.y - tipH);
            ctx.stroke();

            // Dangerous ruby gleam on tip
            ctx.fillStyle = "#f43f5e";
            ctx.beginPath();
            ctx.arc(tx + toothW / 2, sp.y - tipH + 2, 1.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 2. Room 1 Vine Barrier (Sketch 1 Red Arrow 🌿: X = 1420, Y = 960..1400)
    if (!storyState.room1VinesBroken) {
        let vx = 1420, vy = 960, vw = 30, vh = 440;
        ctx.save();
        ctx.fillStyle = "rgba(10, 40, 20, 0.95)";
        ctx.fillRect(vx, vy, vw, vh);

        // Twisted winding jungle ivy strands
        for (let i = 0; i < 6; i++) {
            let lx = vx + 3 + i * 5;
            ctx.strokeStyle = (i % 2 === 0) ? "#15803d" : "#22c55e";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(lx, vy);
            for (let y = vy; y <= vy + vh; y += 24) {
                let sway = Math.sin(Date.now() / 250 + i * 1.5 + y * 0.05) * 4;
                ctx.lineTo(lx + sway, y);
            }
            ctx.stroke();
        }

        // Hanging moss leaves
        ctx.fillStyle = "#4ade80";
        for (let y = vy + 15; y < vy + vh - 10; y += 28) {
            ctx.beginPath();
            ctx.ellipse(vx + 6, y, 6, 3, 0.4, 0, Math.PI * 2);
            ctx.ellipse(vx + 22, y + 12, 6, 3, -0.4, 0, Math.PI * 2);
            ctx.fill();
        }

        // Crimson spores drifting from vines (matching red arrow!)
        let t = Date.now() / 200;
        ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
        for (let s = 0; s < 4; s++) {
            let sx = vx + 15 + Math.sin(t + s * 2) * 8;
            let sy = vy + 20 + ((t * 24 + s * 45) % (vh - 30));
            ctx.beginPath();
            ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 2b. PITCH-BLACK DARKNESS SHROUD BEHIND VINES (Cannot see through walls/vines!)
        ctx.save();
        ctx.fillStyle = "#020617";
        ctx.fillRect(1040, 960, 380, 480); // Pitch black covering area behind vines (X: 1040..1420, Y: 960..1440)
        ctx.restore();
    }

    // 3. Room 1 Secret Wall & Secret Room (Sketch 1 Pink Arrow 🧱: X = 2120, Y = 1520..1650)
    if (!storyState.room1SecretWallBroken) {
        let wx = 2120, wy = 1520, ww = 30, wh = 130;
        ctx.save();
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeRect(wx, wy, ww, wh);

        // Deep jagged stone fissures
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(wx + 8, wy);
        ctx.lineTo(wx + 20, wy + 35);
        ctx.lineTo(wx + 10, wy + 70);
        ctx.lineTo(wx + 22, wy + wh);
        ctx.moveTo(wx + 20, wy + 35);
        ctx.lineTo(wx + 28, wy + 55);
        ctx.stroke();

        // Glowing rose/pink crystal veins in the cracks (matching pink arrow!)
        let glowPulse = 0.55 + 0.35 * Math.sin(Date.now() / 260);
        ctx.strokeStyle = `rgba(244, 114, 182, ${glowPulse})`;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#f472b6";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(wx + 8, wy + 2);
        ctx.lineTo(wx + 20, wy + 35);
        ctx.lineTo(wx + 10, wy + 70);
        ctx.lineTo(wx + 22, wy + wh - 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();

        // 3b. PITCH-BLACK DARKNESS SHROUD INSIDE SECRET ROOM (Cannot see through secret wall!)
        ctx.save();
        ctx.fillStyle = "#020617";
        ctx.fillRect(2120, 1495, 360, 180); // Pitch black covering secret room X: 2120..2480, Y: 1495..1675
        ctx.restore();
    } else {
        // Shattered stone rubble at wall base
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(2120, 1640, 18, 10);
        ctx.fillRect(2135, 1643, 14, 7);
    }

    // 4. Room 1 Secret Room Pedestal & Dew Flask Pickup (inside Secret Room at X = 2300, Y = 1600)
    if (storyState.room1SecretWallBroken) {
        // Ancient carved pedestal in center of Secret Room
        ctx.save();
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(2282, 1622, 36, 28, [4, 4, 0, 0]);
        ctx.fill();
        ctx.stroke();

        // Glowing emerald crystal cluster hanging from Secret Room ceiling
        ctx.fillStyle = "#22c55e";
        ctx.shadowColor = "#4ade80";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(2340, 1524); ctx.lineTo(2346, 1542); ctx.lineTo(2352, 1524);
        ctx.moveTo(2350, 1524); ctx.lineTo(2358, 1548); ctx.lineTo(2364, 1524);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();

        // Dew Flask resting on pedestal
        if (!storyState.flaskDewCollected) {
            let fx = 2300, fy = 1604 + Math.sin(Date.now() / 250) * 3;
            ctx.save();
            ctx.shadowColor = "#4ade80";
            ctx.shadowBlur = 16;
            ctx.fillStyle = "#22c55e";
            ctx.beginPath();
            ctx.roundRect(fx - 10, fy - 14, 20, 22, 6);
            ctx.fill();
            ctx.fillStyle = "#fef08a";
            ctx.fillRect(fx - 4, fy - 20, 8, 6);
            ctx.restore();
        }
    }

    // 5. Room 2 Chamber Entrance Archway & Shortcut Passage (Monolith: X = 1655, Y = 2880..3060)
    let owx = 1655, owy = 2880, oww = 38, owh = 180;
    ctx.save();
    // Ancient stone portal frame pillars
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.0;
    ctx.fillRect(owx - 4, owy, 10, owh);
    ctx.fillRect(owx + oww - 6, owy, 10, owh);
    ctx.strokeRect(owx - 4, owy, 10, owh);
    ctx.strokeRect(owx + oww - 6, owy, 10, owh);

    if (!storyState.room2OneWayBroken) {
        // Unbroken: Massive visible cracked ancient stone slab with glowing fissures
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(owx + 6, owy, oww - 12, owh);
        ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(owx + 12, owy + 20); ctx.lineTo(owx + 22, owy + 70);
        ctx.lineTo(owx + 10, owy + 115); ctx.lineTo(owx + 24, owy + 160);
        ctx.stroke();
        ctx.shadowBlur = 0;
    } else {
        // Broken: Open portal with crumbling stone debris and rubble at the threshold
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.2;
        // Rubble stone chunks on floor
        ctx.beginPath();
        ctx.roundRect(owx - 2, owy + owh - 10, 14, 10, 2);
        ctx.roundRect(owx + 16, owy + owh - 7, 10, 7, 2);
        ctx.roundRect(owx + oww - 4, owy + owh - 12, 12, 12, 3);
        ctx.fill();
        ctx.stroke();

        // Soft emerald moss creeping onto rubble
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(owx - 1, owy + owh - 11, 8, 2);
        ctx.fillRect(owx + 18, owy + owh - 8, 6, 2);
    }

    // Chamber ambient teal glow (revealing the interior, NO black shroud!)
    let chamberGlow = ctx.createLinearGradient(owx, owy + 90, owx + 300, owy + 90);
    chamberGlow.addColorStop(0, "rgba(56, 189, 248, 0.08)");
    chamberGlow.addColorStop(1, "transparent");
    ctx.fillStyle = chamberGlow;
    ctx.fillRect(owx + 10, owy + 10, 600, 160);
    ctx.restore();

    // 6. Room 2 Dash Scroll Pickup (Monolith: X = 1930, Y = 3000)
    if (!storyState.dashScrollCollected) {
        let sx = 1930, sy = 3000 + Math.sin(Date.now() / 200) * 5;
        let trialsCleared = typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared;
        ctx.save();
        if (trialsCleared) {
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 22;

            ctx.strokeStyle = "rgba(0, 229, 255, 0.7)";
            ctx.lineWidth = 2;
            let rot = Date.now() / 200;
            ctx.beginPath();
            ctx.arc(sx, sy, 22, rot, rot + Math.PI * 1.3);
            ctx.stroke();

            ctx.fillStyle = "#fef08a";
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(sx - 14, sy - 9, 28, 18, 4);
            ctx.fill();
            ctx.stroke();
        } else {
            // Dormant sealed scroll under runic barrier
            ctx.fillStyle = "rgba(168, 85, 247, 0.18)";
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, 26, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#94a3b8";
            ctx.fillRect(sx - 12, sy - 8, 24, 16);
        }
        ctx.restore();
    }

    // 7. Moss Crawlers (Мховички)
    if (storyState.mossCrawlers) {
        for (let mc of storyState.mossCrawlers) {
            ctx.save();
            ctx.translate(mc.x + mc.w / 2, mc.y + mc.h / 2);
            if (!mc.facingRight) ctx.scale(-1, 1);

            let flash = (mc.hitTimer > 0);
            ctx.fillStyle = flash ? "#ffffff" : "#15803d";
            ctx.strokeStyle = "#166534";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -2, 16, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = flash ? "#ffffff" : "#4ade80";
            ctx.beginPath();
            ctx.arc(-5, -12, 4, 0, Math.PI * 2);
            ctx.arc(4, -13, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#f43f5e";
            ctx.beginPath();
            ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = flash ? "#ffffff" : "#1e293b";
            ctx.fillRect(-14, -2, 28, 10);

            let legWalk = Math.sin(Date.now() / 80) * 3;
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, 8); ctx.lineTo(-12 + legWalk, 13);
            ctx.moveTo(-2, 8); ctx.lineTo(-2 - legWalk, 13);
            ctx.moveTo(6, 8); ctx.lineTo(6 + legWalk, 13);
            ctx.moveTo(12, 8); ctx.lineTo(14 - legWalk, 13);
            ctx.stroke();

            ctx.fillStyle = "#020617";
            ctx.beginPath();
            ctx.arc(9, 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(10, 1.2, 1, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }

    // 7b. Silk Flies (Шёлковые мошки - парят над пропастями для пого-прыжков)
    drawStorySilkFlies();

    // 7c. Spore Spitters & Spore Projectiles (Споровые плевуны)
    drawStorySporeSpitters();

    // 7d. Interactive Grass & Falling Leaves in Room 1 and Room 2
    drawStoryGrassBlades();

    // 8. Air Dash Waves
    for (let w of airDashWaves) {
        ctx.save();
        ctx.translate(w.x + w.w / 2, w.y + w.h / 2);
        if (w.dir < 0) ctx.scale(-1, 1);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.fillStyle = "rgba(125, 211, 252, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, 16, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    // 9. Scroll Ritual in World Space
    if (storyState.step === 'SCROLL_RITUAL' && storyState.scrollRitual) {
        let r = storyState.scrollRitual;
        let rx = 1500, ry = 848;

        ctx.save();
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rx - 15, ry - 6, 30, 14, 4);
        ctx.fill();
        ctx.stroke();

        if (r.stuckWeapon) {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate(-0.4);
            let wColor = (r.hero === 'WATER' ? '#38bdf8' : (r.hero === 'AIR' ? '#facc15' : '#4ade80'));
            ctx.strokeStyle = wColor;
            ctx.lineWidth = 3.5;
            ctx.shadowColor = wColor;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -32);
            ctx.stroke();

            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-6, -26);
            ctx.lineTo(6, -26);
            ctx.moveTo(0, -26);
            ctx.lineTo(0, -36);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = "#00e5ff";
            for (let i = 0; i < 4; i++) {
                let spX = rx + Math.sin(Date.now() / 60 + i) * 14;
                let spY = ry - 10 - ((Date.now() / 40 + i * 20) % 25);
                ctx.beginPath();
                ctx.arc(spX, spY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        if (r.stage === 'LIGHT_ERUPTION') {
            for (let pl of players) {
                if (!pl) continue;
                ctx.strokeStyle = "rgba(0, 229, 255, 0.8)";
                ctx.lineWidth = 3;
                ctx.shadowColor = "#00e5ff";
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.moveTo(rx, ry);
                ctx.lineTo(pl.x + pl.width / 2, pl.y + pl.height / 2);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    ctx.restore();
}

// =========================================================================
// --- GLOOMY MIRE (МРАЧНАЯ ТОПЬ - ROOM 3 & ROOM 4) COMPLETE SYSTEM ---
// =========================================================================

function grantStoryTeamHealHit() {
    if (typeof storyState === 'undefined' || !storyState.healUnlocked) return;
    let maxPts = (typeof getStoryMaxHealPoints === 'function') ? getStoryMaxHealPoints() : 12;
    let curTotal = Math.floor(sharedHeals || 0) * 8 + (sharedHitCount || 0);
    if (curTotal >= maxPts) {
        sharedHeals = Math.floor(maxPts / 8);
        sharedHitCount = maxPts % 8;
        maxSharedHeals = Math.ceil(maxPts / 8);
        return;
    }
    curTotal = Math.min(maxPts, curTotal + 1);
    let prevWhole = Math.floor(sharedHeals || 0);
    sharedHeals = Math.floor(curTotal / 8);
    sharedHitCount = curTotal % 8;
    maxSharedHeals = Math.ceil(maxPts / 8);
    if (sharedHeals > prevWhole && typeof playSound === 'function') playSound('leaf');
}
window.grantStoryTeamHealHit = grantStoryTeamHealHit;

function triggerStoryAzureWave(x, y) {
    storyState.azureWaveActive = true;
    storyState.azureWaveX = x;
    storyState.azureWaveY = y;
    storyState.azureWaveRadius = 15;
    storyState.azureWaveTimer = 45;
    storyState.azureWaveHitMap = {};
    if (typeof playSound === 'function') playSound('waterDrop');
}
window.triggerStoryAzureWave = triggerStoryAzureWave;

function triggerRageThornsBurst(player) {
    if (!player) return;
    if (typeof playSound === 'function') playSound('slash');
    if (typeof triggerShake === 'function') triggerShake(4, 8);
    if (typeof voidExplosions !== 'undefined') {
        voidExplosions.push({ x: player.x + player.width / 2, y: player.y + player.height / 2, timer: 18, isWhite: false, isOrange: false, r: 45 });
    }
    let px = player.x + player.width / 2;
    let py = player.y + player.height / 2;
    if (storyState.mireArenaEnemies) {
        for (let en of storyState.mireArenaEnemies) {
            if (Math.hypot(en.x + en.w / 2 - px, en.y + en.h / 2 - py) <= 110) {
                en.hp -= 1.0;
                en.hitTimer = 15;
                grantStoryTeamHealHit();
            }
        }
    }
    if (storyState.castleEnemies) {
        for (let en of storyState.castleEnemies) {
            if (Math.hypot(en.x + en.w / 2 - px, en.y + en.h / 2 - py) <= 110) {
                en.hp -= 1.0;
                en.hitTimer = 15;
                grantStoryTeamHealHit();
            }
        }
    }
    if (storyState.mireBoss) {
        let b = storyState.mireBoss;
        if (Math.hypot(b.x + b.w / 2 - px, b.y + b.h / 2 - py) <= 110) {
            b.hp -= 1.0;
            b.hitTimer = 15;
            grantStoryTeamHealHit();
        }
    }
}
window.triggerRageThornsBurst = triggerRageThornsBurst;

function updateStoryMire() {
    if (!storyState.active) return;

    // 1. Rain and Splashes simulation in Gloomy Mire (Monolith X: 1330..4950, Y: 3250..4520)
    if (!storyState.mireRainDrops || storyState.mireRainDrops.length < 80) {
        storyState.mireRainDrops = [];
        for (let i = 0; i < 80; i++) {
            storyState.mireRainDrops.push({
                x: 1330 + Math.random() * 3620,
                y: 3250 + Math.random() * 1260,
                vx: -2.8 + Math.random() * 0.6,
                vy: 14 + Math.random() * 4,
                len: 12 + Math.random() * 8,
                alpha: 0.35 + Math.random() * 0.4
            });
        }
    }
    if (!storyState.mireRainSplashes) storyState.mireRainSplashes = [];

    for (let d of storyState.mireRainDrops) {
        d.x += d.vx;
        d.y += d.vy;
        let groundY = (d.x < 3360) ? 4510 : 3990;
        if (d.y >= groundY || (d.y > 3925 && d.y < 3955 && d.x >= 1360 && d.x <= 2400)) {
            if (storyState.mireRainSplashes.length < 120) {
                storyState.mireRainSplashes.push({
                    x: d.x,
                    y: d.y,
                    vx: (Math.random() - 0.5) * 3,
                    vy: -(1.5 + Math.random() * 2.5),
                    life: 8 + Math.random() * 6
                });
            }
            d.y = 3250 + Math.random() * 140;
            d.x = 1330 + Math.random() * 3620;
        }
    }

    for (let i = storyState.mireRainSplashes.length - 1; i >= 0; i--) {
        let sp = storyState.mireRainSplashes[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life--;
        if (sp.life <= 0) storyState.mireRainSplashes.splice(i, 1);
    }

    // 2. Room 4 Horizontal Rail Platform Movement (Monolith X: 3720..4050, Y = 3860)
    if (!storyState.mireRailPlatformX || storyState.mireRailPlatformX > 4500) {
        storyState.mireRailPlatformX = 3820;
    }
    storyState.mireRailPlatformX = storyState.mireRailPlatformX + (storyState.mireRailPlatformVx || 1.8);
    if (storyState.mireRailPlatformX <= 3720) {
        storyState.mireRailPlatformX = 3720;
        storyState.mireRailPlatformVx = Math.abs(storyState.mireRailPlatformVx || 1.8);
    } else if (storyState.mireRailPlatformX >= 4050) {
        storyState.mireRailPlatformX = 4050;
        storyState.mireRailPlatformVx = -Math.abs(storyState.mireRailPlatformVx || 1.8);
    }
    let rPlat = platforms.find(p => p.isMireRailPlatform);
    if (rPlat) {
        rPlat.x = storyState.mireRailPlatformX;
        for (let pl of players) {
            if (pl && pl.hp > 0 && pl.y + pl.height >= rPlat.y - 4 && pl.y + pl.height <= rPlat.y + 8 && pl.x + pl.width >= rPlat.x && pl.x <= rPlat.x + rPlat.w) {
                pl.x += storyState.mireRailPlatformVx;
            }
        }
    }

    // 3. Room 4 Vertical Rail Spike Balls & Down-Attack Pogo (Monolith Y: 3280..3800)
    if (!storyState.mireRailSpikeBall1Y || storyState.mireRailSpikeBall1Y < 3200) storyState.mireRailSpikeBall1Y = 3480;
    storyState.mireRailSpikeBall1Y += (storyState.mireRailSpikeBall1Vy || 2.2);
    if (storyState.mireRailSpikeBall1Y <= 3440) storyState.mireRailSpikeBall1Vy = 2.2;
    else if (storyState.mireRailSpikeBall1Y >= 3800) storyState.mireRailSpikeBall1Vy = -2.2;

    if (!storyState.mireRailSpikeBall2Y || storyState.mireRailSpikeBall2Y < 3200) storyState.mireRailSpikeBall2Y = 3300;
    storyState.mireRailSpikeBall2Y += (storyState.mireRailSpikeBall2Vy || 1.8);
    if (storyState.mireRailSpikeBall2Y <= 3280) storyState.mireRailSpikeBall2Vy = 1.8;
    else if (storyState.mireRailSpikeBall2Y >= 3600) storyState.mireRailSpikeBall2Vy = -1.8;

    let spikeBalls = [
        { x: 4650, y: storyState.mireRailSpikeBall1Y },
        { x: 4220, y: storyState.mireRailSpikeBall2Y }
    ];

    for (let pl of players) {
        if (!pl || pl.hp <= 0 || pl.isDowned) continue;
        for (let sb of spikeBalls) {
            let dist = Math.hypot(pl.x + pl.width / 2 - sb.x, pl.y + pl.height / 2 - sb.y);
            if (dist < 36) {
                let isDownAtk = (pl.attackTimer > 0) && ((pl.keys && checkKeyInput(pl.keys, 'down')) || pl.attackType === 'DOWN' || pl.attackType === 'DIVE' || pl.attackType === 'SUPER_POGO' || pl.vy > 0);
                if (isDownAtk && pl.y + pl.height <= sb.y + 18) {
                    // SILKSONG POGO BOUNCE!
                    if (typeof triggerPlayerPogoBounce === 'function') {
                        triggerPlayerPogoBounce(pl, sb.y, true);
                    } else {
                        pl.vy = -18.5;
                        pl.jumps = 1;
                        pl.airDashed = false;
                    }
                    if (typeof playSound === 'function') {
                        playSound('parry');
                        playSound('clash');
                    }
                    if (typeof triggerShake === 'function') triggerShake(6, 12);
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: sb.x, y: sb.y, timer: 14, isWhite: true, r: 35 });
                    }
                    break;
                } else if (pl.invuln <= 0) {
                    damagePlayer(1, pl, false, false);
                    pl.vx = (pl.x < sb.x ? -6 : 6);
                    pl.vy = -6;
                    break;
                }
            }
        }
    }

    // 4. Room 4 Castle Key Pickup (Monolith: 3570, 3485 on ledge 3400..3660, Y=3510)
    // Skip duplicate hardcoded key if Timur already placed a custom key pickup on this ledge!
    let hasCustomKeyAtR4Ledge = Array.isArray(window.STORY_PICKUPS) && window.STORY_PICKUPS.some(pk =>
        pk && !pk.collected && pk.kind === 'key' && Math.abs((pk.x || 0) - 3555) < 90 && Math.abs((pk.y || 0) - 3480) < 90
    );
    if (!storyState.mireKeyCollected && !storyState.mireLockUnlocked && !hasCustomKeyAtR4Ledge) {
        let keyBox = { x: 3540, y: 3450, width: 60, height: 60 };
        for (let pl of players) {
            if (pl && rectIntersect(pl, keyBox)) {
                storyState.mireKeyCollected = true;
                if (!storyState.customKeys) storyState.customKeys = {};
                storyState.customKeys['mire_key'] = true;
                storyState.customKeys['key_qwah'] = true;
                addStoryBackpackItem({
                    id: 'mire_key',
                    name: 'Ключ от Замка',
                    icon: '🔑',
                    desc: 'Старинный ключ от замка в Мрачной топи. Открывает спуск к боссу.'
                });
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('parry');
                }
                if (typeof showStoryBanner === 'function') showStoryBanner("🔑 Получен Ключ от Замка! (Добавлен в инвентарь)");
                autoSaveStoryProgress();
                break;
            }
        }
    }

    // 5. Room 4 Breakable Wall beside Castle Key (Monolith: X = 3490, Y = 3340..3510)
    if (!storyState.mireHpSecretWallBroken) {
        let hpWallBox = { x: 3470, y: 3340, width: 55, height: 170 };
        for (let pl of players) {
            if (!pl || pl.hp <= 0 || pl.attackTimer <= 0) continue;
            let reachBox = {
                x: pl.facingRight ? pl.x : pl.x - 70,
                y: pl.y - 15,
                width: pl.width + 70,
                height: pl.height + 30
            };
            if (rectIntersect(reachBox, hpWallBox) && (!pl.prevHpWallHit || Date.now() - pl.prevHpWallHit > 250)) {
                pl.prevHpWallHit = Date.now();
                storyState.mireHpSecretWallHp = (storyState.mireHpSecretWallHp || 3) - 1;
                if (typeof playSound === 'function') playSound('rockCrit');
                if (typeof triggerShake === 'function') triggerShake(4, 7);
                if (storyState.mireHpSecretWallHp <= 0) {
                    storyState.mireHpSecretWallBroken = true;
                    let pWall = platforms.find(p => p.isMireHpSecretWall);
                    if (pWall) pWall.solid = false;
                    if (typeof playSound === 'function') playSound('groundSlam');
                    if (typeof triggerShake === 'function') triggerShake(8, 14);
                    if (typeof showStoryBanner === 'function') showStoryBanner("💥 Стена тайника разрушена!");
                    autoSaveStoryProgress();
                }
                break;
            }
        }
    }

    // 6. Room 4 Life Shard Pickup (+1 max HP, ⚪) in secret alcove (Monolith: X = 3440, Y = 3465)
    let hasCustomMaskAtR4Alcove = Array.isArray(window.STORY_PICKUPS) && window.STORY_PICKUPS.some(pk =>
        pk && pk.kind === 'mask' && Math.abs((pk.x || 0) - 3440) < 100 && Math.abs((pk.y || 0) - 3420) < 120
    );
    if (storyState.mireHpSecretWallBroken && !storyState.mireHpShardCollected && !hasCustomMaskAtR4Alcove) {
        let shardBox = { x: 3405, y: 3415, width: 80, height: 95 };
        for (let pl of players) {
            if (pl && rectIntersect(pl, shardBox)) {
                storyState.mireHpShardCollected = true;
                for (let hero of players) {
                    if (hero) {
                        hero.maxHp = 6;
                        hero.hp = 6;
                    }
                }
                addStoryBackpackItem({
                    id: 'life_shard',
                    name: 'Осколок Жизни',
                    icon: '⚪',
                    desc: 'Древний артефакт. Увеличивает максимальное здоровье до 6 ❤️.'
                });
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('absorb');
                }
                flashAlpha = 0.6;
                if (typeof showStoryBanner === 'function') showStoryBanner("⚪ НАЙДЕН ОСКОЛОК ЖИЗНИ! Макс. HP: 5 ❤️ ➔ 6 ❤️");
                autoSaveStoryProgress();
                break;
            }
        }
    }

    // 7. Middle Tier Arena (Monolith Room 3, X = 1550..2300, Y = 3940)
    if (!storyState.mireArenaCleared) {
        let pLeader = players[0];
        if (!storyState.mireArenaActive && pLeader && pLeader.x >= 1600 && pLeader.x <= 2200 && pLeader.y >= 3840 && pLeader.y <= 3950) {
            storyState.mireArenaActive = true;
            storyState.mireArenaGatesSolid = true;
            platforms.filter(p => p.isMireArenaGate).forEach(p => p.solid = true);
            storyState.mireArenaWave = 1;
            storyState.mireArenaEnemies = [
                { type: 'CRAWLER', x: 1680, y: 3915, w: 32, h: 25, hp: 3, maxHp: 3, vx: 1.5, dir: 1, timer: 0 },
                { type: 'CRAWLER', x: 1920, y: 3915, w: 32, h: 25, hp: 3, maxHp: 3, vx: -1.5, dir: -1, timer: 20 },
                { type: 'CRAWLER', x: 2140, y: 3915, w: 32, h: 25, hp: 3, maxHp: 3, vx: -1.5, dir: -1, timer: 40 }
            ];
            if (typeof playSound === 'function') playSound('groundSlam');
            if (typeof triggerShake === 'function') triggerShake(8, 14);
            if (typeof showStoryBanner === 'function') showStoryBanner("⚔️ ВРАТА ЗАПЕРТЫ! Защищайтесь!");
        }

        if (storyState.mireArenaActive && storyState.mireArenaEnemies) {
            for (let i = storyState.mireArenaEnemies.length - 1; i >= 0; i--) {
                let en = storyState.mireArenaEnemies[i];
                en.timer = (en.timer || 0) + 1;
                if (en.hitTimer > 0) en.hitTimer--;

                if (en.type === 'CRAWLER') {
                    en.x += en.vx;
                    if (en.x <= 1580) { en.x = 1580; en.vx = Math.abs(en.vx); en.dir = 1; }
                    else if (en.x >= 2260) { en.x = 2260; en.vx = -Math.abs(en.vx); en.dir = -1; }
                } else if (en.type === 'DEMON') {
                    en.x += en.vx;
                    en.y += Math.sin(en.timer * 0.05) * 0.8;
                    if (en.x <= 1620) { en.x = 1620; en.vx = Math.abs(en.vx); en.dir = 1; }
                    else if (en.x >= 2230) { en.x = 2230; en.vx = -Math.abs(en.vx); en.dir = -1; }
                    // Acid spit
                    en.shootTimer = (en.shootTimer || 60) - 1;
                    if (en.shootTimer <= 0) {
                        en.shootTimer = 90 + Math.random() * 40;
                        if (!en.spitProjectiles) en.spitProjectiles = [];
                        en.spitProjectiles.push({ x: en.x + en.w / 2, y: en.y + en.h, vx: (Math.random() - 0.5) * 1.5, vy: 3.5, life: 60 });
                        if (typeof playSound === 'function') playSound('drop');
                    }
                    if (en.spitProjectiles) {
                        for (let sIdx = en.spitProjectiles.length - 1; sIdx >= 0; sIdx--) {
                            let sp = en.spitProjectiles[sIdx];
                            sp.x += sp.vx;
                            sp.y += sp.vy;
                            sp.life--;
                            if (typeof platforms !== 'undefined' && Array.isArray(platforms)) {
                                let spBox = { x: sp.x - 4, y: sp.y - 4, width: 8, height: 8 };
                                for (let plat of platforms) {
                                    if (!plat || !plat.solid) continue;
                                    if (rectIntersect(spBox, { x: plat.x, y: plat.y, width: plat.w, height: plat.h || 20 })) {
                                        sp.life = 0;
                                        break;
                                    }
                                }
                            }
                            if (sp.life > 0) {
                                for (let pl of players) {
                                    if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, { x: sp.x - 4, y: sp.y - 4, width: 8, height: 8 })) {
                                        damagePlayer(1, pl, false, false);
                                        sp.life = 0;
                                        break;
                                    }
                                }
                            }
                            if (sp.life <= 0) en.spitProjectiles.splice(sIdx, 1);
                        }
                    }
                }

                // Check damage from players
                for (let pl of players) {
                    if (pl && pl.attackTimer > 0 && (!en.hitTimer || en.hitTimer <= 0)) {
                        let hw = pl.width || 30, hh = pl.height || 45;
                        let reach = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 75));
                        let isDown = (pl.attackType === 'DOWN' || pl.attackType === 'DIVE' || pl.attackType === 'SUPER_POGO');
                        let atkBox = isDown
                            ? { x: pl.x - (pl.isUnarmedStrike ? 8 : 16), y: pl.y + hh * 0.35, width: hw + (pl.isUnarmedStrike ? 16 : 32), height: reach + 18 }
                            : { x: pl.facingRight ? pl.x + hw * 0.25 : pl.x - reach, y: pl.y - 10, width: reach + hw * 0.75, height: hh + 20 };
                        if (rectIntersect(atkBox, { x: en.x, y: en.y, width: en.w, height: en.h })) {
                            en.hp -= (pl.isUnarmedStrike ? 0.33 : (pl.dmgMulti || 1.0));
                            en.hitTimer = 16;
                            grantStoryTeamHealHit();
                            if (isDown && typeof triggerPlayerPogoBounce === 'function') {
                                triggerPlayerPogoBounce(pl, en.y, true);
                            }
                            if (typeof playSound === 'function') playSound(pl.isUnarmedStrike ? 'step' : 'slash');
                            if (typeof triggerShake === 'function') triggerShake(pl.isUnarmedStrike ? 2 : 3, 6);
                            if (typeof voidExplosions !== 'undefined') {
                                voidExplosions.push({ x: en.x + en.w / 2, y: en.y + en.h / 2, timer: 14, isWhite: true, r: pl.isUnarmedStrike ? 16 : 25 });
                            }
                        }
                    }
                    // Enemy collision hurts player
                    if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, { x: en.x, y: en.y, width: en.w, height: en.h })) {
                        damagePlayer(1, pl, false, false);
                    }
                }

                if (en.hp <= 0) {
                    if (typeof playSound === 'function') playSound('lightChime');
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: en.x + en.w / 2, y: en.y + en.h / 2, timer: 20, isWhite: false, r: 35 });
                    }
                    storyState.mireArenaEnemies.splice(i, 1);
                }
            }

            if (storyState.mireArenaEnemies.length === 0) {
                if (storyState.mireArenaWave === 1) {
                    storyState.mireArenaWave = 2;
                    storyState.mireArenaEnemies = [
                        { type: 'DEMON', x: 1720, y: 3820, w: 34, h: 30, hp: 4, maxHp: 4, vx: 2.0, dir: 1, shootTimer: 50, spitProjectiles: [] },
                        { type: 'DEMON', x: 2120, y: 3820, w: 34, h: 30, hp: 4, maxHp: 4, vx: -2.0, dir: -1, shootTimer: 80, spitProjectiles: [] }
                    ];
                    if (typeof playSound === 'function') playSound('screech');
                    if (typeof showStoryBanner === 'function') showStoryBanner("⚠️ Вторая волна: Болотные Демоны!");
                } else {
                    storyState.mireArenaActive = false;
                    storyState.mireArenaCleared = true;
                    storyState.mireArenaGatesSolid = false;
                    platforms.filter(p => p.isMireArenaGate).forEach(p => p.solid = false);
                    if (typeof playSound === 'function') {
                        playSound('groundSlam');
                        playSound('lightChime');
                    }
                    if (typeof triggerShake === 'function') triggerShake(6, 12);
                    if (typeof showStoryBanner === 'function') showStoryBanner("⚔️ Арена зачищена! Открыта скамейка отдыха.");
                    autoSaveStoryProgress();
                }
            }
        }
    }

    // 8. Bench 3 Resting Check (Monolith: X = 1520, Y = 3940)
    if (storyState.mireArenaCleared) {
        for (let pl of players) {
            if (pl && Math.abs(pl.x - STORY_CONFIG.BENCH_3_X) < 85 && Math.abs(pl.y - (STORY_CONFIG.BENCH_3_Y - 50)) < 85) {
                let restPressed = isKeyPressed(['KeyE', 'KeyУ', 'KeyW', 'KeyЦ', 'ArrowUp', 'KeyX', 'Space']) ||
                                  (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.jump);
                if (restPressed && storyState.step !== 'BENCH_REST') {
                    restAtCampfire(3);
                    break;
                }
            }
        }
    }

    // 9. Stranger Interaction under Canopy (Monolith: X = 3020, Y = 3590) — ALWAYS present in Room 3!
    {
        let pLeader = players[0];
        if (pLeader && Math.abs(pLeader.x - 3020) < 130 && Math.abs(pLeader.y - (3590 - 45)) < 110 && !storyDialogue.active) {
            let talkPressed = keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || keys['ы'] || keys['Ы'] ||
                              (pLeader.keys && checkKeyInput(pLeader.keys, 'down')) ||
                              (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down);
            if (talkPressed) {
                if (!storyState.spokeToStranger) {
                    startStoryDialogue([
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Проваливай отсюда, путник, здесь только сырость и... Постой. Погоди-ка секунду...' },
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Стоп... Ты ведь маг Воды?!' },
                        { speaker: 'WATER', name: 'Вода 💧', text: 'О чем ты?' },
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Посмотри вокруг! Здесь повсюду вечный ливень, потоки и сырость. В этих топях твоя стихия ВЕЗДЕ. Это значит, что здесь у тебя есть особая сила, которой нет у других... а особенно у демонов' },
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Кажется что ваше намерение — уничтожать демонов, не так ли?' },
                        { speaker: 'EARTH', name: 'Земля 🌿', text: 'Все верно' },
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Тогда вам надо найти замок внизу под топью — там засел один демон. Ключ от него спрятан в Монолите справа.' }
                    ], () => {
                        storyState.spokeToStranger = true;
                        storyState.waterRainBuffActive = true;
                        if (typeof showStoryBanner === 'function') showStoryBanner("💧 Магия Воды усилена вечным ливнем Мрачной топи!");
                        autoSaveStoryProgress();
                    });
                } else if (storyState.mireBossDefeated) {
                    startStoryDialogue([
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Невероятно... ты и правда одолел Теневого Ловчего в глубине замка!' },
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'Смотри — воды Топи очистились. Впереди вас ждут ещё более опасные земли. Удачи, путники.' }
                    ]);
                } else {
                    startStoryDialogue([
                        { speaker: 'STRANGER', name: 'Незнакомец', text: 'За замком внизу находится один демон — всем было бы лучше, если бы его одолели.' }
                    ]);
                }
            }
        }
    }

    // 10. Water Mage Rain Buff & Charged Strike
    if (storyState.waterRainBuffActive || storyState.currentRoom === 3 || storyState.currentRoom === 4) {
        let waterP = players.find(p => p && p.type === 'WATER' && p.hp > 0);
        if (waterP) {
            storyState.waterDropBonusTimer = (storyState.waterDropBonusTimer || 0) + 1;
            if (storyState.waterDropBonusTimer >= 60) {
                storyState.waterDropBonusTimer = 0;
                storyState.waterDropBonusDmg = Math.min(2.5, (storyState.waterDropBonusDmg || 0.5) + 0.25);
            }

            let atkHeld = (waterP.keys && checkKeyInput(waterP.keys, 'attack')) ||
                          keys['KeyX'] || (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.atk);
            if (atkHeld) {
                waterP.waterChargeTimer = (waterP.waterChargeTimer || 0) + 1;
            } else {
                if (waterP.waterChargeTimer >= 22) {
                    if (!storyState.waterSlashes) storyState.waterSlashes = [];
                    storyState.waterSlashes.push({
                        x: waterP.x + (waterP.facingRight ? waterP.width : -30),
                        y: waterP.y + 12,
                        vx: (waterP.facingRight ? 1 : -1) * 9.5,
                        maxDist: 220,
                        traveled: 0,
                        dmg: 2.5
                    });
                    if (typeof playSound === 'function') playSound('slash');
                    if (typeof triggerShake === 'function') triggerShake(4, 7);
                }
                waterP.waterChargeTimer = 0;
            }
        }
    }

    // Update Water Slashes
    if (storyState.waterSlashes) {
        for (let i = storyState.waterSlashes.length - 1; i >= 0; i--) {
            let ws = storyState.waterSlashes[i];
            ws.x += ws.vx;
            ws.traveled += Math.abs(ws.vx);

            let wsBox = { x: ws.x - 12, y: ws.y - 14, width: 24, height: 28 };
            if (storyState.mireArenaEnemies) {
                for (let en of storyState.mireArenaEnemies) {
                    if (rectIntersect(wsBox, { x: en.x, y: en.y, width: en.w, height: en.h })) {
                        en.hp -= ws.dmg;
                        en.hitTimer = 16;
                        grantStoryTeamHealHit();
                        if (typeof playSound === 'function') playSound('slash');
                    }
                }
            }
            if (storyState.mireBoss) {
                let b = storyState.mireBoss;
                if (rectIntersect(wsBox, { x: b.x, y: b.y, width: b.w, height: b.h })) {
                    b.hp -= ws.dmg;
                    b.hitTimer = 16;
                    grantStoryTeamHealHit();
                    if (typeof playSound === 'function') playSound('slash');
                }
            }
            if (ws.traveled >= ws.maxDist) storyState.waterSlashes.splice(i, 1);
        }
    }

    // 11. Secret Cracked Wall under Arena (Monolith Room 3: X = 1490, Y = 4070..4270)
    if (!storyState.mireSecretWallBroken) {
        let secWallBox = { x: 1470, y: 4070, width: 55, height: 200 };
        for (let pl of players) {
            if (!pl || pl.hp <= 0 || pl.attackTimer <= 0) continue;
            let reachBox = {
                x: pl.facingRight ? pl.x : pl.x - 70,
                y: pl.y - 15,
                width: pl.width + 70,
                height: pl.height + 30
            };
            if (rectIntersect(reachBox, secWallBox) && (!pl.prevSecWallHit || Date.now() - pl.prevSecWallHit > 250)) {
                pl.prevSecWallHit = Date.now();
                storyState.mireSecretWallHp = (storyState.mireSecretWallHp || 3) - 1;
                if (typeof playSound === 'function') playSound('rockCrit');
                if (typeof triggerShake === 'function') triggerShake(4, 7);
                if (storyState.mireSecretWallHp <= 0) {
                    storyState.mireSecretWallBroken = true;
                    let pSec = platforms.find(p => p.isMireSecretWall);
                    if (pSec) pSec.solid = false;
                    if (typeof playSound === 'function') playSound('groundSlam');
                    if (typeof triggerShake === 'function') triggerShake(8, 14);
                    if (typeof showStoryBanner === 'function') showStoryBanner("💥 Треснувшая стена тайника разрушена!");
                    autoSaveStoryProgress();
                }
                break;
            }
        }
    }

    // 12. Sign Items Altar: 🔷 «Щит Бездны» and 🔘 «Шипы Ярости» (Monolith: X = 1410, Y = 4270)
    if (storyState.mireSecretWallBroken && !storyState.mireBadgesCollected) {
        let altarBox = { x: 1385, y: 4230, width: 55, height: 45 };
        for (let pl of players) {
            if (pl && rectIntersect(pl, altarBox)) {
                storyState.mireBadgesCollected = true;
                for (let hero of players) {
                    if (hero) {
                        hero.hasAbyssShield = true;
                        hero.abyssShieldReady = true;
                        hero.hasRageThorns = true;
                    }
                }
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('absorb');
                }
                flashAlpha = 0.6;
                if (typeof showStoryBanner === 'function') {
                    showStoryBanner("🔷 Получен «Щит Бездны» и 🔘 «Шипы Ярости» (предметы на знак)!");
                }
                autoSaveStoryProgress();
                break;
            }
        }
    }

    // 13. Ancient Floor Lock Mechanism (Monolith Room 3: X = 1850..2000, center 1925, Y = 4510)
    if (storyState.currentRoom === 3) {
        let lockX = 1925;
        let lockY = 4510;
        let pLeader = players[0];
        let isNearLock = pLeader && Math.abs(pLeader.x - lockX) < 95 && Math.abs(pLeader.y - (lockY - (pLeader.height || 45))) < 70;

        let downPressed = (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'down')) ||
                          keys['ArrowDown'] || keys['KeyS'] || keys['ы'] || keys['Ы'] ||
                          (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.down);
        let leftPressed = (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'left')) ||
                          keys['ArrowLeft'] || keys['KeyA'] || keys['ф'] || keys['Ф'] ||
                          (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.left);
        let rightPressed = (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'right')) ||
                           keys['ArrowRight'] || keys['KeyD'] || keys['в'] || keys['В'] ||
                           (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.right);
        let confirmPressed = (pLeader && pLeader.keys && (checkKeyInput(pLeader.keys, 'jump') || checkKeyInput(pLeader.keys, 'attack'))) ||
                             keys['Space'] || keys['Enter'] || keys['KeyZ'] || keys['KeyX'] || keys['KeyC'] || keys['KeyE'] ||
                             (typeof touchInputs !== 'undefined' && touchInputs && (touchInputs.jump || touchInputs.atk));

        if (!storyState.mireLockUnlocked) {
            if (!storyState.mireLockInspectState || storyState.mireLockInspectState === 'NONE') {
                if (isNearLock && downPressed) {
                    storyState.mireLockInspectState = 'LOCKED_MSG';
                    storyState.mireLockTimer = 0;
                    if (typeof playSound === 'function') playSound('select');
                }
            } else if (storyState.mireLockInspectState === 'LOCKED_MSG') {
                if (pLeader) pLeader.vx = 0;
                storyState.mireLockTimer = (storyState.mireLockTimer || 0) + 1;
                let anyKey = confirmPressed || downPressed || leftPressed || rightPressed;
                if (storyState.mireLockTimer > 12 && anyKey) {
                    let hasAnyMireKey = !!storyState.mireKeyCollected ||
                        (typeof window.hasStoryKey === 'function' && (window.hasStoryKey('mire_key') || window.hasStoryKey('key_qwah')));
                    if (hasAnyMireKey) {
                        storyState.mireLockInspectState = 'CONFIRM_PROMPT';
                        storyState.mireLockChoice = 'YES';
                        storyState.mireLockTimer = 0;
                        if (typeof playSound === 'function') playSound('select');
                    } else {
                        storyState.mireLockInspectState = 'NONE';
                    }
                }
            } else if (storyState.mireLockInspectState === 'CONFIRM_PROMPT') {
                if (pLeader) pLeader.vx = 0;
                storyState.mireLockTimer = (storyState.mireLockTimer || 0) + 1;
                if (leftPressed) {
                    if (storyState.mireLockChoice !== 'YES') {
                        storyState.mireLockChoice = 'YES';
                        if (typeof playSound === 'function') playSound('step');
                    }
                } else if (rightPressed) {
                    if (storyState.mireLockChoice !== 'NO') {
                        storyState.mireLockChoice = 'NO';
                        if (typeof playSound === 'function') playSound('step');
                    }
                }
                if (storyState.mireLockTimer > 12 && confirmPressed) {
                    if (storyState.mireLockChoice === 'YES') {
                        storyState.mireLockUnlocked = true;
                        storyState.mireLockInspectState = 'NONE';
                        if (Array.isArray(storyState.backpack)) {
                            storyState.backpack = storyState.backpack.filter(it => it && it.id !== 'key_qwah' && it.id !== 'mire_key');
                        }
                        if (storyState.customKeys) {
                            delete storyState.customKeys['key_qwah'];
                            delete storyState.customKeys['mire_key'];
                        }
                        let pHole = platforms.find(p => p.isMireHoleBlock);
                        if (pHole) pHole.solid = false;
                        if (typeof playSound === 'function') {
                            playSound('groundSlam');
                            playSound('parry');
                            playSound('lightChime');
                        }
                        if (typeof triggerShake === 'function') triggerShake(10, 20);
                        flashAlpha = 0.6;
                        if (typeof showStoryBanner === 'function') {
                            showStoryBanner("💥 Древний замок открыт! В полу образовался проход к Боссу.");
                        }
                        autoSaveStoryProgress();
                    } else {
                        storyState.mireLockInspectState = 'NONE';
                        if (typeof playSound === 'function') playSound('step');
                    }
                }
            }
        }
    }

    // 14. Room 5 Full-Screen Boss Arena: «Теневой Ловчий» (40 HP, Demon Boss)
    // Boss spawns reliably on the opposite side of the arena from the player so he NEVER drops on their head!
    if (storyState.currentRoom === 5 && !storyState.mireBossDefeated) {
        if (!storyState.mireBossTriggered && !storyState.mireBoss) {
            let pLead = players[0];
            let inArena = pLead && (pLead.x >= 1450 && pLead.x <= 2380 && pLead.y >= 4600);
            if (inArena) {
                let spawnX = (pLead.x < 1920) ? 2180 : 1620;
                let partySize = Math.max(1, (typeof players !== 'undefined' && Array.isArray(players)) ? players.filter(pl => pl && pl.hp > 0).length : 1);
                let hpScale = 1 + (partySize - 1) * 0.20; // 1 hero = 100%, 2 heroes = 120%, 3 heroes = 140%
                let baseMaxHp = 35;
                let scaledMaxHp = Math.round(baseMaxHp * hpScale);
                storyState.mireBossTriggered = true;
                storyState.mireBoss = {
                    name: "Теневой Ловчий",
                    isDemon: true,
                    hp: scaledMaxHp,
                    maxHp: scaledMaxHp,
                    phase2Hp: Math.round(14 * hpScale),
                    stun1Hp: Math.round(20 * hpScale),
                    stun2Hp: Math.round(7 * hpScale),
                    partyScalePct: Math.round(hpScale * 100),
                    x: spawnX,
                    y: 4510,
                    w: 52,
                    h: 78,
                    vx: 0,
                    vy: 14,
                    facingRight: (pLead.x > spawnX),
                    phase: 1,
                    phase2Triggered: false,
                    stun1Triggered: false,
                    stun2Triggered: false,
                    state: 'INTRO_DROP',
                    stateTimer: 60,
                    invuln: 55,
                    hitTimer: 0,
                    animTick: 0,
                    quills: [],
                    waves: []
                };
                if (typeof playSound === 'function') {
                    playSound('screech');
                    playSound('darkScythe');
                }
                if (typeof playMireBossMusic === 'function') playMireBossMusic();
                if (typeof triggerShake === 'function') triggerShake(10, 25);
            }
        }
    }

    // Enforce Room 5 Boss Arena Lockdown while boss is active (cannot leave arena during boss fight!)
    if (storyState.currentRoom === 5) {
        let bossLockActive = !storyState.mireBossDefeated && !!(storyState.mireBoss || storyState.mireBossTriggered);
        if (typeof platforms !== 'undefined' && Array.isArray(platforms)) {
            let sealPlat = platforms.find(p => p && p.isMireBossSeal);
            if (!sealPlat && bossLockActive) {
                sealPlat = {
                    x: 1840, y: 4530, w: 160, h: 26,
                    solid: true, isCeiling: true, isRoom5: true, isMireBossSeal: true
                };
                platforms.push(sealPlat);
            }
            if (sealPlat) {
                sealPlat.solid = bossLockActive;
            }
        }
        if (bossLockActive) {
            for (let pl of players) {
                if (!pl || pl.hp <= 0) continue;
                let pw = pl.width || 30;
                if (pl.x < 1452) { pl.x = 1452; if (pl.vx < 0) pl.vx = 0; }
                if (pl.x + pw > 2388) { pl.x = 2388 - pw; if (pl.vx > 0) pl.vx = 0; }
                if (pl.y < 4558) { pl.y = 4558; if (pl.vy < 0) pl.vy = 0; }
            }
        }
    }

    if (storyState.currentRoom === 5 && storyState.mireBoss) {
        let b = storyState.mireBoss;
        const FLOOR_BOSS_Y = 4890 - b.h; // 4812
        b.stateTimer = (b.stateTimer || 60) - 1;
        b.animTick = (b.animTick || 0) + 1;
        if (b.hitTimer > 0) b.hitTimer--;
        if (b.invuln > 0) b.invuln--;

        // Phase 2 dramatic transition (scaled proportionally with party size, wait if currently staggered)
        let p2Threshold = (b.phase2Hp !== undefined) ? b.phase2Hp : 14;
        if (!b.phase2Triggered && b.hp <= p2Threshold && b.state !== 'INTRO_DROP' && b.state !== 'INTRO_ROAR' && b.state !== 'STUNNED') {
            b.phase = 2;
            b.phase2Triggered = true;
            b.state = 'PHASE2_ROAR';
            b.stateTimer = 46;
            b.vx = 0;
            b.vy = 0;
            b.y = Math.min(FLOOR_BOSS_Y, b.y);
            if (typeof playSound === 'function') {
                playSound('screech');
                playSound('groundSlam');
            }
            if (typeof triggerShake === 'function') triggerShake(11, 24);
            if (typeof voidExplosions !== 'undefined') {
                voidExplosions.push({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, timer: 28, isWhite: false, isOrange: false, r: 95 });
            }
        }

        let targetP = players.find(p => p && p.hp > 0 && Math.abs(p.x - b.x) < 900) || players[0];
        let bCenterX = b.x + b.w * 0.5;
        let pCenterX = targetP ? (targetP.x + (targetP.width || 30) * 0.5) : 1920;
        let distX = Math.abs(pCenterX - bCenterX);
        let dirToP = (pCenterX >= bCenterX) ? 1 : -1;

        if (b.state === 'INTRO_DROP') {
            b.y += b.vy;
            b.vy = Math.min(20, b.vy + 0.9);
            if (b.y >= FLOOR_BOSS_Y) {
                b.y = FLOOR_BOSS_Y;
                b.vy = 0;
                b.state = 'INTRO_ROAR';
                b.stateTimer = 44;
                if (typeof playSound === 'function') {
                    playSound('groundSlam');
                    playSound('screech');
                }
                if (typeof triggerShake === 'function') triggerShake(10, 20);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: bCenterX, y: 4890, timer: 24, isWhite: false, isOrange: false, r: 58 });
                }
            }
        } else if (b.state === 'INTRO_ROAR') {
            b.vx = 0;
            b.facingRight = (dirToP > 0);
            if (b.stateTimer <= 0) {
                b.state = 'STALK';
                b.stateTimer = 32;
                b.invuln = 0;
            }
        } else if (b.state === 'PHASE2_ROAR') {
            b.vx = 0;
            b.y += (FLOOR_BOSS_Y - b.y) * 0.18;
            b.facingRight = (dirToP > 0);
            // Gentle wind pushback during roar so player sees the power surge clearly
            for (let pl of players) {
                if (!pl || pl.hp <= 0) continue;
                let dx = (pl.x + 15) - bCenterX;
                if (Math.abs(dx) < 150) {
                    pl.vx += (dx >= 0 ? 1.4 : -1.4);
                }
            }
            if (b.stateTimer <= 0) {
                b.y = FLOOR_BOSS_Y;
                b.state = 'TELEGRAPH_SLAM_LEAP';
                b.stateTimer = 18;
            }
        } else if (b.state === 'STALK') {
            b.y = FLOOR_BOSS_Y;
            b.facingRight = (dirToP > 0);
            b.vx = dirToP * (b.phase === 2 ? 3.5 : 2.65);
            b.x += b.vx;
            if (b.x <= 1458) b.x = 1458;
            if (b.x >= 2330) b.x = 2330;

            // React immediately if player crowds too close, or pick next telegraphed attack when stalk ends
            let closeCrowd = (distX < 105 && b.stateTimer < 22);
            if (b.stateTimer <= 0 || closeCrowd) {
                let r = Math.random();
                if (distX < 120 && r < 0.58) {
                    b.state = 'TELEGRAPH_CLEAVE';
                    b.stateTimer = (b.phase === 2 ? 20 : 25);
                    b.vx = 0;
                    if (typeof playSound === 'function') playSound('darkScythe');
                } else if (r < 0.42) {
                    b.state = 'TELEGRAPH_LUNGE';
                    b.stateTimer = (b.phase === 2 ? 22 : 28);
                    b.dashDir = dirToP;
                    b.facingRight = (dirToP > 0);
                    b.vx = 0;
                    if (typeof playSound === 'function') playSound('darkScythe');
                } else if (r < 0.74) {
                    b.state = 'TELEGRAPH_SLAM_LEAP';
                    b.stateTimer = 16;
                    b.vx = 0;
                } else {
                    b.state = 'LEAP_VOLLEY';
                    b.stateTimer = 38;
                    let retreatDir = (bCenterX < 1650) ? 1 : ((bCenterX > 2190) ? -1 : -dirToP);
                    b.vx = retreatDir * 6.8;
                    b.vy = -10.8;
                    b.facingRight = (dirToP > 0);
                    if (typeof playSound === 'function') playSound('jump');
                }
            }
        } else if (b.state === 'TELEGRAPH_LUNGE') {
            // Coils backward slightly before lunging with glaive lowered
            b.vx = -b.dashDir * 0.8;
            b.x = Math.max(1458, Math.min(2330, b.x + b.vx));
            if (b.stateTimer <= 0) {
                b.state = 'LUNGE';
                b.stateTimer = 21;
                b.vx = b.dashDir * (b.phase === 2 ? 16.2 : 14.8);
                if (typeof playSound === 'function') playSound('bladeSpin');
            }
        } else if (b.state === 'LUNGE') {
            b.x += b.vx;
            // Extended glaive tip hitbox ahead of boss during lunge
            let glaiveBox = {
                x: b.dashDir > 0 ? b.x + b.w * 0.4 : b.x - 44,
                y: b.y + 18,
                width: b.w * 0.6 + 44,
                height: b.h - 26
            };
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, glaiveBox)) {
                    damagePlayer(1, pl, false, false);
                    pl.vx = b.dashDir * 7.5;
                    pl.vy = -4.2;
                }
            }
            if (b.stateTimer <= 0 || b.x <= 1458 || b.x >= 2330) {
                b.x = Math.max(1458, Math.min(2330, b.x));
                if (b.phase === 2 && !b.didSecondLunge) {
                    b.didSecondLunge = true;
                    b.dashDir = dirToP;
                    b.facingRight = (b.dashDir > 0);
                    b.state = 'TELEGRAPH_LUNGE';
                    b.stateTimer = 15;
                    b.vx = 0;
                } else {
                    b.didSecondLunge = false;
                    b.state = 'RECOVER';
                    b.stateTimer = (b.phase === 2 ? 22 : 28);
                    b.vx = b.dashDir * 3.5;
                }
            }
        } else if (b.state === 'TELEGRAPH_CLEAVE') {
            b.vx = 0;
            b.facingRight = (dirToP > 0);
            if (b.stateTimer <= 0) {
                b.state = 'CLEAVE';
                b.stateTimer = 14;
                b.vx = dirToP * 4.5;
                if (typeof playSound === 'function') {
                    playSound('slash');
                    playSound('bladeSpin');
                }
            }
        } else if (b.state === 'CLEAVE') {
            b.x = Math.max(1458, Math.min(2330, b.x + b.vx));
            b.vx *= 0.88;
            // Wide sweeping crescent cleave around boss
            let cleaveBox = { x: b.x - 42, y: b.y - 10, width: b.w + 84, height: b.h + 14 };
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, cleaveBox)) {
                    damagePlayer(1, pl, false, false);
                    pl.vx = ((pl.x + 15 >= bCenterX) ? 1 : -1) * 8;
                    pl.vy = -4.5;
                }
            }
            if (b.stateTimer <= 0) {
                b.state = 'RECOVER';
                b.stateTimer = (b.phase === 2 ? 20 : 25);
                b.vx = 0;
            }
        } else if (b.state === 'TELEGRAPH_SLAM_LEAP') {
            b.vx = 0;
            if (b.stateTimer <= 0) {
                b.state = 'SLAM_AIR_TRACK';
                b.stateTimer = 24;
                b.vy = -14.2;
                let aimX = Math.max(1520, Math.min(2290, pCenterX - b.w * 0.5));
                b.vx = (aimX - b.x) / 24;
                if (typeof playSound === 'function') playSound('jump');
            }
        } else if (b.state === 'SLAM_AIR_TRACK') {
            b.x = Math.max(1458, Math.min(2330, b.x + b.vx));
            b.y += b.vy;
            b.vy += 0.58;
            if (b.y < 4575) { b.y = 4575; b.vy = 0; }
            if (b.stateTimer <= 0) {
                // Suspend menacingly in mid-air pointing glaive straight down!
                b.state = 'TELEGRAPH_DIVE';
                b.stateTimer = (b.phase === 2 ? 16 : 21);
                b.vx = 0;
                b.vy = 0;
                if (typeof playSound === 'function') playSound('screech');
            }
        } else if (b.state === 'TELEGRAPH_DIVE') {
            b.vx = 0;
            b.vy = 0;
            if (b.stateTimer <= 0) {
                b.state = 'DIVE_SLAM';
                b.stateTimer = 40;
                b.vy = 18.5;
            }
        } else if (b.state === 'DIVE_SLAM') {
            b.y += b.vy;
            if (b.y >= FLOOR_BOSS_Y) {
                b.y = FLOOR_BOSS_Y;
                b.vy = 0;
                b.state = 'RECOVER';
                b.stateTimer = (b.phase === 2 ? 24 : 30);
                if (typeof playSound === 'function') playSound('groundSlam');
                if (typeof triggerShake === 'function') triggerShake(9, 16);
                // Spawn 2 ground shadow waves rushing left & right along the floor (jump over them!)
                if (!b.waves) b.waves = [];
                let wSpd = (b.phase === 2) ? 8.8 : 7.0;
                b.waves.push({ x: bCenterX - 18, y: 4890, vx: -wSpd, w: 28, h: 30, life: 95 });
                b.waves.push({ x: bCenterX + 18, y: 4890, vx: wSpd, w: 28, h: 30, life: 95 });
            }
        } else if (b.state === 'LEAP_VOLLEY') {
            b.x = Math.max(1458, Math.min(2330, b.x + b.vx));
            b.y += b.vy;
            b.vy += 0.52;
            b.facingRight = (dirToP > 0);
            if (b.stateTimer === 21) {
                if (!b.quills) b.quills = [];
                let ox = b.x + b.w * 0.5;
                let oy = b.y + 34;
                let baseAng = Math.atan2(((targetP ? targetP.y + 22 : 4860) - oy), (pCenterX - ox));
                let spreadCount = (b.phase === 2) ? 5 : 3;
                let half = (spreadCount - 1) * 0.5;
                for (let k = 0; k < spreadCount; k++) {
                    let ang = baseAng + (k - half) * 0.21;
                    let spd = (b.phase === 2) ? 8.2 : 7.0;
                    b.quills.push({ x: ox, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 85 });
                }
                if (typeof playSound === 'function') playSound('shuriken');
            }
            if (b.y >= FLOOR_BOSS_Y && b.vy >= 0) {
                b.y = FLOOR_BOSS_Y;
                b.vy = 0;
                b.vx = 0;
                b.state = 'STALK';
                b.stateTimer = 28;
            }
        } else if (b.state === 'RECOVER') {
            b.x = Math.max(1458, Math.min(2330, b.x + (b.vx || 0)));
            b.vx = (b.vx || 0) * 0.78;
            b.y = FLOOR_BOSS_Y;
            if (b.stateTimer <= 0) {
                b.vx = 0;
                b.state = 'STALK';
                b.stateTimer = (b.phase === 2 ? 26 : 36);
            }
        } else if (b.state === 'STUNNED') {
            // Staggered for 5 seconds (300 frames): can take damage & still deals contact damage!
            b.vx = (b.vx || 0) * 0.8;
            b.x = Math.max(1458, Math.min(2330, b.x + b.vx));
            if (b.y < FLOOR_BOSS_Y) {
                b.vy = Math.min(18, (b.vy || 0) + 0.85);
                b.y = Math.min(FLOOR_BOSS_Y, b.y + b.vy);
            } else {
                b.y = FLOOR_BOSS_Y;
                b.vy = 0;
            }
            if (b.stateTimer <= 0) {
                b.vx = 0;
                b.state = 'STALK';
                b.stateTimer = 24;
            }
        }

        // --- CONTACT ("ENTRY") DAMAGE WHEN TOUCHING BOSS BODY ---
        if (b.state !== 'INTRO_DROP' && b.state !== 'INTRO_ROAR' && b.state !== 'PHASE2_ROAR') {
            let bodyHitbox = { x: b.x + 8, y: b.y + 8, width: b.w - 16, height: b.h - 10 };
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0 && !pl.isDowned && rectIntersect(pl, bodyHitbox)) {
                    damagePlayer(1, pl, false, false);
                    let pushDir = ((pl.x + (pl.width || 30) * 0.5) < (b.x + b.w * 0.5)) ? -1 : 1;
                    pl.vx = pushDir * 7.2;
                    pl.vy = -4.5;
                }
            }
        }

        // Update Shadow Daggers (Quills)
        if (b.quills) {
            for (let qIdx = b.quills.length - 1; qIdx >= 0; qIdx--) {
                let q = b.quills[qIdx];
                q.x += q.vx;
                q.y += q.vy;
                q.life--;
                let hitObstacle = (q.y >= 4890 || q.x <= 1445 || q.x >= 2395);
                if (!hitObstacle && typeof platforms !== 'undefined' && Array.isArray(platforms)) {
                    let qBox = { x: q.x - 5, y: q.y - 5, width: 10, height: 10 };
                    for (let plat of platforms) {
                        if (!plat || !plat.solid) continue;
                        let platBox = { x: plat.x, y: plat.y, width: plat.w, height: plat.h || 20 };
                        if (rectIntersect(qBox, platBox)) {
                            hitObstacle = true;
                            break;
                        }
                    }
                }
                if (hitObstacle) {
                    q.life = 0;
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: q.x, y: q.y, timer: 10, isWhite: false, isOrange: false, r: 16 });
                    }
                }
                if (q.life > 0) {
                    for (let pl of players) {
                        if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, { x: q.x - 6, y: q.y - 6, width: 12, height: 12 })) {
                            damagePlayer(1, pl, false, false);
                            q.life = 0;
                            break;
                        }
                    }
                }
                if (q.life <= 0) b.quills.splice(qIdx, 1);
            }
        }

        // Update Ground Shadow Shockwaves
        if (b.waves) {
            for (let wIdx = b.waves.length - 1; wIdx >= 0; wIdx--) {
                let wv = b.waves[wIdx];
                wv.x += wv.vx;
                wv.life--;
                if (wv.x <= 1445 || wv.x >= 2390) wv.life = 0;
                let wBox = { x: wv.x - wv.w * 0.5, y: wv.y - wv.h, width: wv.w, height: wv.h };
                for (let pl of players) {
                    if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pl, wBox)) {
                        damagePlayer(1, pl, false, false);
                        pl.vy = -5.2;
                        break;
                    }
                }
                if (wv.life <= 0) b.waves.splice(wIdx, 1);
            }
        }

        // Damage Boss from Players (Real Sword Hitbox + Pogo Bounce + Demon-Slayer Damage!)
        let bBox = { x: b.x, y: b.y, width: b.w, height: b.h };
        for (let pl of players) {
            if (!pl || pl.hp <= 0 || pl.isDowned) continue;
            if (pl.attackTimer > 0 && (!b.hitTimer || b.hitTimer <= 0) && b.invuln <= 0) {
                let hw = pl.width || 30, hh = pl.height || 45;
                let reach = pl.isUnarmedStrike ? 28 : ((pl.type === 'WATER' && pl.stance === 'DEMON') ? 55 : (pl.atkRange || 72));
                let isDown = (pl.attackType === 'DOWN' || pl.attackType === 'DIVE' || pl.attackType === 'SUPER_POGO');
                let atkBox = isDown
                    ? { x: pl.x - (pl.isUnarmedStrike ? 8 : 18), y: pl.y + hh * 0.35, width: hw + (pl.isUnarmedStrike ? 16 : 36), height: hh + (pl.isUnarmedStrike ? 24 : 48) }
                    : { x: pl.facingRight ? pl.x + hw * 0.35 : pl.x - reach, y: pl.y - 10, width: reach + hw * 0.65, height: hh + 20 };
                if (rectIntersect(atkBox, bBox)) {
                    if (pl.isUnarmedStrike) {
                        b.hp -= 0.33;
                    } else {
                        let isBlue = !!storyState.bluePowerUnlocked;
                        let dmg = 1.0;
                        if (pl.type === 'EARTH') {
                            let isSprint = (pl.attackType === 'EARTH_SPRINT_STRIKE');
                            dmg = isBlue ? (isSprint ? 1.5 : 1.0) : (isSprint ? 0.75 : 0.6);
                        } else if (pl.type === 'AIR') {
                            dmg = isBlue ? 1.35 : 0.8;
                        } else if (pl.type === 'WATER') {
                            dmg = (isBlue ? 1.25 : 0.8) + (storyState.waterRainBuffActive ? 0.35 : 0);
                        }
                        b.hp -= dmg * (pl.dmgMulti || 1.0);
                    }
                    b.hitTimer = 13;
                    grantStoryTeamHealHit();
                    if (isDown && typeof triggerPlayerPogoBounce === 'function') {
                        triggerPlayerPogoBounce(pl, b.y, true);
                    }
                    if (typeof playSound === 'function') playSound(pl.isUnarmedStrike ? 'step' : 'hitBoss');
                    if (typeof triggerShake === 'function') triggerShake(pl.isUnarmedStrike ? 2 : 4, 7);
                    if (typeof voidExplosions !== 'undefined') {
                        voidExplosions.push({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.45, timer: 14, isWhite: true, r: pl.isUnarmedStrike ? 20 : 34 });
                    }

                    // Stagger thresholds scaled with party size (5 seconds = 300 frames each, with bright flash!)
                    let triggeredStun = false;
                    let s1Hp = (b.stun1Hp !== undefined) ? b.stun1Hp : 20;
                    let s2Hp = (b.stun2Hp !== undefined) ? b.stun2Hp : 7;
                    if (!b.stun1Triggered && b.hp <= s1Hp && b.hp > 0) {
                        b.stun1Triggered = true;
                        triggeredStun = true;
                    } else if (!b.stun2Triggered && b.hp <= s2Hp && b.hp > 0) {
                        b.stun2Triggered = true;
                        triggeredStun = true;
                    }
                    if (triggeredStun) {
                        b.state = 'STUNNED';
                        b.stateTimer = 300; // 5 seconds
                        b.vx = ((b.x + b.w * 0.5) >= (pl.x + (pl.width || 30) * 0.5) ? 1 : -1) * 4.5;
                        b.vy = -3.0;
                        flashAlpha = 0.72;
                        if (typeof triggerShake === 'function') triggerShake(9, 16);
                        if (typeof playSound === 'function') {
                            playSound('parry');
                            playSound('groundSlam');
                        }
                        if (typeof voidExplosions !== 'undefined') {
                            voidExplosions.push({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.45, timer: 24, isWhite: true, r: 78 });
                        }
                    }
                }
            }
        }

        // Boss Defeat Check — Scroll drops strictly from X: 1918, Y: 4720!
        if (b.hp <= 0) {
            storyState.mireBossFighters = (typeof players !== 'undefined' && Array.isArray(players))
                ? [...new Set(players.filter(pl => pl && pl.hp > 0).map(pl => pl.type))]
                : ['WATER'];
            storyState.mireBoss = null;
            storyState.mireBossDefeated = true;
            if (typeof window.syncAllStoryPlayersQi === 'function') window.syncAllStoryPlayersQi(true);
            storyState.mirePurified = true;
            storyState.mireScrollHealDropped = true;
            storyState.mireScrollHealX = 1918;
            storyState.mireScrollHealY = 4720;
            storyState.mireScrollSettled = false;
            storyState.healRitualStage = 'PROMPT_ATTACK';
            storyState.healRitualHeroId = null;
            storyState.healStabGlow = 0;
            storyState.healBonding = false;
            storyState.healPromptTimer = 0;
            if (typeof platforms !== 'undefined' && Array.isArray(platforms)) {
                let sealPlat = platforms.find(p => p && p.isMireBossSeal);
                if (sealPlat) sealPlat.solid = false;
            }
            if (typeof spawnImpactParticles === 'function') {
                spawnImpactParticles(1920, 4544, { count: 22, color: '#7dd3fc', coreColor: '#ffffff', speed: 4.5, dirY: 1.4, kind: 'spark' });
            }
            if (typeof stopMireBossMusic === 'function') stopMireBossMusic();
            if (typeof playSound === 'function') {
                playSound('screech');
                playSound('lightChime');
                playSound('parry');
            }
            if (typeof triggerShake === 'function') triggerShake(10, 22);
            flashAlpha = 0.85;
            autoSaveStoryProgress();
        }
    }

    // 15. Heal Scroll Descent from exact (X: 1918, Y: 4720) & Interactive Weapon-Stab Bonding Ritual
    if (storyState.currentRoom === 5 && storyState.mireBossDefeated && !storyState.healUnlocked && !storyState.mireScrollHealDropped) {
        storyState.mireScrollHealDropped = true;
        storyState.mireScrollHealX = 1918;
        storyState.mireScrollHealY = 4720;
        storyState.mireScrollSettled = false;
        storyState.healRitualStage = 'PROMPT_ATTACK';
        storyState.healRitualHeroId = null;
        storyState.healStabGlow = 0;
        storyState.healBonding = false;
        storyState.healPromptTimer = 0;
    }
    if (storyState.currentRoom === 5 && storyState.mireScrollHealDropped && !storyState.healUnlocked) {
        storyState.mireScrollHealX = 1918;
        const SCROLL_TARGET_Y = 4856; // Hovers low enough for any hero's blade to plunge straight into it from floor 4890
        if (!storyState.mireScrollSettled) {
            if (storyState.mireScrollHealY < SCROLL_TARGET_Y) {
                storyState.mireScrollHealY = Math.min(SCROLL_TARGET_Y, storyState.mireScrollHealY + 1.45);
            } else {
                storyState.mireScrollSettled = true;
            }
        } else {
            let bobAmp = (storyState.healRitualStage === 'PROMPT_HEAL') ? 1.2 : 4.0;
            storyState.mireScrollHealY = SCROLL_TARGET_Y + Math.sin(Date.now() / 320) * bobAmp;
            storyState.healPromptTimer = (storyState.healPromptTimer || 0) + 1;
        }

        let scrollBox = { x: 1918 - 54, y: storyState.mireScrollHealY - 40, width: 108, height: 80 };

        if (storyState.healRitualStage === 'PROMPT_ATTACK') {
            for (let pl of players) {
                if (!pl || pl.hp <= 0 || pl.isDowned) continue;
                let atkPressed = (pl.attackTimer > 0) ||
                    (pl.keys && typeof checkKeyInput === 'function' && checkKeyInput(pl.keys, 'attack'));
                if (atkPressed && rectIntersect(pl, scrollBox)) {
                    let plCenterX = pl.x + (pl.width || 30) * 0.5;
                    let side = (plCenterX <= 1918) ? -1 : 1;
                    storyState.healMaster = pl.type;
                    storyState.healRitualHeroId = pl.id;
                    storyState.healRitualSide = side;
                    storyState.healRitualStage = 'PROMPT_HEAL';
                    storyState.healHoldTimer = 0;
                    storyState.healBonding = false;
                    storyState.healStabGlow = 0.08;
                    storyState.healPromptTimer = 0; // Reset so 'связаться' fades in smoothly after stab!

                    // Lock stabbing hero beside the scroll holding the embedded sword hilt
                    pl.x = (side === -1) ? (1918 - 16 - (pl.width || 30)) : (1918 + 16);
                    pl.y = 4890 - (pl.height || 45);
                    pl.facingRight = (side === -1);
                    pl.vx = 0;
                    pl.vy = 0;
                    pl.attackTimer = 0;
                    pl.holdingScrollWeapon = true;

                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(1918, storyState.mireScrollHealY, { count: 16, color: '#7dd3fc', coreColor: '#ffffff', speed: 3.8, dirY: -1.5, kind: 'spark' });
                    }
                    if (typeof playSound === 'function') {
                        playSound('slash');
                        playSound('parry');
                        playSound('lightChime');
                    }
                    if (typeof triggerShake === 'function') triggerShake(5, 10);
                    break;
                }
            }
        } else if (storyState.healRitualStage === 'PROMPT_HEAL') {
            if (!storyState.mireScrollSettled) {
                storyState.healPromptTimer = (storyState.healPromptTimer || 0) + 1;
            }
            // Build intense scroll glow once weapon is embedded
            storyState.healStabGlow = Math.min(1.0, (storyState.healStabGlow || 0) + 0.035);

            // Keep stabbing hero cleanly anchored beside scroll holding the sword hilt
            let stabHero = players.find(pl => pl && pl.id === storyState.healRitualHeroId) || players[0];
            if (stabHero) {
                let side = storyState.healRitualSide || -1;
                let targetX = (side === -1) ? (1918 - 16 - (stabHero.width || 30)) : (1918 + 16);
                let targetY = 4890 - (stabHero.height || 45);
                stabHero.x += (targetX - stabHero.x) * 0.25;
                stabHero.y = targetY;
                stabHero.facingRight = (side === -1);
                stabHero.vx = 0;
                stabHero.vy = 0;
                stabHero.holdingScrollWeapon = true;
            }

            let pLeader = players[0];
            let gpHeal = false;
            if (typeof getGamepadInput === 'function') {
                let g0 = getGamepadInput(0);
                let g1 = getGamepadInput(1);
                if ((g0 && g0.heal) || (g1 && g1.heal)) gpHeal = true;
            }
            let healKey = (stabHero && stabHero.keys && checkKeyInput(stabHero.keys, 'heal')) ||
                          (pLeader && pLeader.keys && checkKeyInput(pLeader.keys, 'heal')) ||
                          keys['KeyA'] || keys['KeyQ'] || keys['a'] || keys['A'] || keys['q'] || keys['Q'] ||
                          keys['ф'] || keys['Ф'] || keys['й'] || keys['Й'] ||
                          gpHeal || (typeof touchInputs !== 'undefined' && touchInputs && touchInputs.heal);

            // Single press OR hold of the Heal key ('A связаться') initiates & completes the bond cleanly!
            if (healKey && !storyState.healBonding) {
                storyState.healBonding = true;
                if (typeof playSound === 'function') playSound('absorb');
            }
            if (storyState.healBonding) {
                storyState.healHoldTimer = (storyState.healHoldTimer || 0) + (healKey ? 1.35 : 1.0);
                if (storyState.healHoldTimer >= 30) {
                    flashAlpha = 1.0;
                    storyState.healUnlocked = true;
                    storyState.healBonding = false;
                    storyState.healRitualHeroId = null;
                    if (typeof window.syncAllStoryPlayersQi === 'function') window.syncAllStoryPlayersQi(true);
                    for (let pl of players) { if (pl) pl.holdingScrollWeapon = false; }
                    if (stabHero && typeof restoreStoryEnergy === 'function') {
                        restoreStoryEnergy(stabHero, 40);
                    }
                    syncStoryHealCapToPartySize(true);
                    storyState.healRitualStage = 'ANNOUNCEMENT';
                    addStoryBackpackItem({
                        id: 'scroll_heal',
                        name: 'Свиток Исцеления',
                        icon: '⚜️',
                        desc: 'Древний свиток из Болотного Замка. Позволяет исцеляться в любой момент и восполнять Энергию (+33%, Мастер +40%).'
                    });
                    if (typeof spawnImpactParticles === 'function') {
                        spawnImpactParticles(1918, storyState.mireScrollHealY, { count: 28, color: '#e0f2fe', coreColor: '#ffffff', speed: 5.2, dirY: -2.0, kind: 'spark' });
                    }
                    if (typeof playSound === 'function') {
                        playSound('lightChime');
                        playSound('absorb');
                    }
                    if (typeof triggerShake === 'function') triggerShake(8, 16);
                    autoSaveStoryProgress();
                }
            }
        }
    }

    // 16. Azure Wave Expansion (Deals 0.5 dmg to demons only, slight knockback)
    if (storyState.azureWaveActive) {
        storyState.azureWaveRadius = (storyState.azureWaveRadius || 15) + 3.5;
        storyState.azureWaveTimer = (storyState.azureWaveTimer || 45) - 1;
        let r = storyState.azureWaveRadius;
        let wx = storyState.azureWaveX;
        let wy = storyState.azureWaveY;

        // Check demons
        if (storyState.mireArenaEnemies) {
            for (let en of storyState.mireArenaEnemies) {
                if (en.type === 'DEMON' && !storyState.azureWaveHitMap[en.x]) {
                    if (Math.hypot(en.x + en.w / 2 - wx, en.y + en.h / 2 - wy) <= r) {
                        storyState.azureWaveHitMap[en.x] = true;
                        en.hp -= 0.5;
                        en.vx += (en.x > wx ? 2.5 : -2.5);
                        en.hitTimer = 12;
                    }
                }
            }
        }
        if (storyState.mireBoss) {
            let b = storyState.mireBoss;
            if (!storyState.azureWaveHitMap['boss']) {
                if (Math.hypot(b.x + b.w / 2 - wx, b.y + b.h / 2 - wy) <= r) {
                    storyState.azureWaveHitMap['boss'] = true;
                    b.hp -= 0.5;
                    b.hitTimer = 12;
                }
            }
        }
        if (storyState.azureWaveTimer <= 0 || storyState.azureWaveRadius >= 130) {
            storyState.azureWaveActive = false;
        }
    }
}
window.updateStoryMire = updateStoryMire;

function drawStoryMireWorld() {
    if (!ctx) return;
    if (typeof storyState === 'undefined' || !storyState) return;
    if (storyState.currentRoom !== 3 && storyState.currentRoom !== 4 && storyState.currentRoom !== 5) return;
    ctx.save();

    let now = Date.now();
    let isPurified = !!storyState.mirePurified;

    // =========================================================================
    // 1. LAYERED PARALLAX BACKGROUND & FOG
    // =========================================================================
    if (storyState.currentRoom === 5) {
        // --- ROOM 5: FULL-SCREEN BOSS ARENA BACKGROUND (Monolith 1000x400 at 1420, 4530) ---
        let arenaBg = ctx.createLinearGradient(1420, 4530, 1420, 4930);
        arenaBg.addColorStop(0, "#020710");
        arenaBg.addColorStop(0.5, "#040e1b");
        arenaBg.addColorStop(1, "#071728");
        ctx.fillStyle = arenaBg;
        ctx.fillRect(1420, 4530, GAME_WIDTH, GAME_HEIGHT);

        // Ancient Gothic Arch Engravings in the arena backdrop
        ctx.save();
        ctx.strokeStyle = "rgba(14, 116, 144, 0.18)";
        ctx.lineWidth = 2.5;
        for (let archX of [1620, 1920, 2220]) {
            ctx.beginPath();
            ctx.moveTo(archX - 60, 4890);
            ctx.lineTo(archX - 60, 4650);
            ctx.quadraticCurveTo(archX, 4590, archX + 60, 4650);
            ctx.lineTo(archX + 60, 4890);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(archX, 4660, 20, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();

        // Center Arena Void Rune & Eerie Mist Cue before boss appears
        if (!storyState.mireBossTriggered && !storyState.mireBossDefeated) {
            ctx.save();
            let cPulse = Math.sin(now / 300) * 4;
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 14;
            ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(1920, 4888, 48 + cPulse, 10, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Whispering ethereal particles rising towards ceiling
            ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
            for (let wi = 0; wi < 4; wi++) {
                let wx = 1900 + ((now * 0.03 + wi * 28) % 40);
                let wy = 4880 - ((now * 0.06 + wi * 35) % 55);
                ctx.beginPath();
                ctx.arc(wx, wy, 2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        // Atmospheric drifting mist across arena floor
        ctx.save();
        ctx.fillStyle = "rgba(56, 189, 248, 0.04)";
        let mistWave = Math.sin(now / 400) * 8;
        ctx.fillRect(1420, 4860 + mistWave, GAME_WIDTH, 40);
        ctx.restore();

    } else {
        // --- ROOM 3 & ROOM 4: GLOOMY MIRE CAVERN BACKDROP (MONOLITH Y: 3150..4650) ---
        let bgGrad = ctx.createLinearGradient(camX, 3150, camX, 4650);
        if (isPurified) {
            bgGrad.addColorStop(0, "#03141f");
            bgGrad.addColorStop(0.35, "#06283d");
            bgGrad.addColorStop(0.7, "#083344");
            bgGrad.addColorStop(1, "#0c4a6e");
        } else {
            bgGrad.addColorStop(0, "#03080e");
            bgGrad.addColorStop(0.35, "#050f18");
            bgGrad.addColorStop(0.7, "#07141f");
            bgGrad.addColorStop(1, "#081622");
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(camX - 20, 3150, GAME_WIDTH + 40, 1550);

        // Parallax Layer: Ancient ruined castle turrets & weeping willows
        ctx.save();
        let paraX = (camX - 1330) * 0.22;
        ctx.fillStyle = isPurified ? "rgba(8, 51, 68, 0.45)" : "rgba(4, 16, 26, 0.7)";
        for (let ts of [1650, 2250, 2900, 3500, 4150, 4750]) {
            let sx = ts - paraX;
            if (sx < camX - 120 || sx > camX + GAME_WIDTH + 120) continue;
            ctx.beginPath();
            ctx.moveTo(sx, 4050);
            ctx.lineTo(sx + 35, 3620);
            ctx.lineTo(sx + 70, 4050);
            ctx.fill();
            ctx.fillStyle = isPurified ? "rgba(56, 189, 248, 0.35)" : "rgba(14, 116, 144, 0.2)";
            ctx.fillRect(sx + 28, 3740, 14, 28);
            ctx.fillStyle = isPurified ? "rgba(8, 51, 68, 0.45)" : "rgba(4, 16, 26, 0.7)";
        }

        // Weeping willow silhouettes
        for (let wx = 1450; wx <= 4900; wx += 520) {
            let tx = wx - paraX;
            if (tx < camX - 100 || tx > camX + GAME_WIDTH + 100) continue;
            ctx.beginPath();
            ctx.moveTo(tx, 4250);
            ctx.quadraticCurveTo(tx - 25, 3880, tx - 10, 3720);
            ctx.quadraticCurveTo(tx + 40, 3860, tx + 18, 4250);
            ctx.fill();
            ctx.strokeStyle = isPurified ? "rgba(14, 116, 144, 0.3)" : "rgba(8, 47, 54, 0.4)";
            ctx.lineWidth = 2.0;
            for (let b = -30; b <= 30; b += 20) {
                let sway = Math.sin(now / 800 + (tx + b) * 0.05) * 6;
                ctx.beginPath();
                ctx.moveTo(tx + b * 0.8, 3740);
                ctx.quadraticCurveTo(tx + b * 1.2 + sway, 3860, tx + b + sway * 1.5, 4000);
                ctx.stroke();
            }
        }
        ctx.restore();

        // Subtle cold atmospheric mist banks
        ctx.save();
        let mistCol = isPurified ? "rgba(56, 189, 248, 0.05)" : "rgba(14, 116, 144, 0.04)";
        for (let m = 0; m < 3; m++) {
            let mY = 3650 + m * 270;
            let mOffset = (now * 0.03 + m * 300) % 1200;
            ctx.fillStyle = mistCol;
            ctx.beginPath();
            for (let mx = camX - 100; mx <= camX + GAME_WIDTH + 100; mx += 80) {
                let my = mY + Math.sin((mx + mOffset) * 0.008) * 18;
                if (mx === camX - 100) ctx.moveTo(mx, my);
                else ctx.lineTo(mx, my);
            }
            ctx.lineTo(camX + GAME_WIDTH + 100, mY + 55);
            ctx.lineTo(camX - 100, mY + 55);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // 1B. Map Editor Custom Background Zones (rendered behind Room 3/4/5 platforms)
    if (typeof window.drawCustomBackgrounds === 'function') {
        window.drawCustomBackgrounds();
    }

    // =========================================================================
    // 2. SOLID PLATFORMS & LEDGES RENDERING (Clean, Visible, Respects mossy!)
    // =========================================================================
    let mireWallPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, 'obsidianWall') : null;
    let mireRockPat = (typeof getHighResPattern === 'function') ? getHighResPattern(ctx, storyState.currentRoom === 5 ? 'arenaStone' : 'rockSlate') : null;
    for (let plat of platforms) {
        if (storyState.currentRoom === 3 && !plat.isRoom3) continue;
        if (storyState.currentRoom === 4 && !plat.isRoom4) continue;
        if (storyState.currentRoom === 5 && !plat.isRoom5) continue;
        if (plat.x + plat.w < camX - 100 || plat.x > camX + GAME_WIDTH + 100) continue;
        if (plat.isMireHoleBlock && storyState.mireLockUnlocked) continue; // Open hole!
        if (plat.isMireBossSeal) continue; // Drawn as bespoke Silksong iron/shadow seal barrier
        if (typeof window.drawProPlatform === 'function' && window.drawProPlatform(ctx, plat)) continue;

        let pw = plat.w;
        let ph = plat.h || 24;

        if (plat.customColor) {
            ctx.fillStyle = plat.customColor;
            ctx.fillRect(plat.x, plat.y, pw, ph);
            ctx.strokeStyle = plat.canJumpThrough ? "#38bdf8" : "rgba(255,255,255,0.4)";
            ctx.lineWidth = 2;
            ctx.strokeRect(plat.x, plat.y, pw, ph);
            continue;
        }

        if (plat.isWall) {
            ctx.fillStyle = mireWallPat || "#060c18";
            ctx.fillRect(plat.x, plat.y, pw, ph);
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 2.0;
            ctx.strokeRect(plat.x, plat.y, pw, ph);
            continue;
        }

        if (plat.isCeiling) {
            ctx.fillStyle = mireWallPat || "#070e1b";
            ctx.fillRect(plat.x, plat.y, pw, ph);
            ctx.strokeStyle = "#263854";
            ctx.lineWidth = 2.0;
            ctx.strokeRect(plat.x, plat.y, pw, ph);
            ctx.fillStyle = "#0b162a";
            for (let sx = plat.x + 24; sx < plat.x + pw - 20; sx += 48) {
                let sH = 8 + ((sx * 7) % 16);
                ctx.beginPath();
                ctx.moveTo(sx - 7, plat.y + ph);
                ctx.lineTo(sx, plat.y + ph + sH);
                ctx.lineTo(sx + 7, plat.y + ph);
                ctx.closePath();
                ctx.fill();
            }
            continue;
        }

        // Rich High-Res Chiseled Stone Body (Silksong Obsidian & Deep Slate!)
        ctx.fillStyle = mireRockPat || "#182638";
        ctx.fillRect(plat.x, plat.y + 2, pw, ph - 2);
        let platGrad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + ph);
        platGrad.addColorStop(0, "rgba(56, 189, 248, 0.08)");
        platGrad.addColorStop(0.5, "rgba(0, 0, 0, 0.12)");
        platGrad.addColorStop(1, "rgba(4, 8, 16, 0.62)");
        ctx.fillStyle = platGrad;
        ctx.fillRect(plat.x, plat.y + 2, pw, ph - 2);

        // Crisp inner slate bevel & outer border
        ctx.strokeStyle = plat.mossy === false ? "rgba(148, 163, 184, 0.42)" : "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x, plat.y + 2, pw, ph - 2);

        if (plat.mossy === true && !plat.isRoom3 && !plat.isRoom4 && !plat.isRoom5) {
            // Luminous moss / ancient azure rim when mossy is explicitly enabled outside Mire
            ctx.fillStyle = isPurified ? "#0284c7" : "#047857";
            ctx.fillRect(plat.x, plat.y, pw, 5);

            ctx.strokeStyle = isPurified ? "#38bdf8" : "#34d399";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(plat.x, plat.y);
            ctx.lineTo(plat.x + pw, plat.y);
            ctx.stroke();

            ctx.fillStyle = isPurified ? "#e0f2fe" : "#a7f3d0";
            for (let fx = plat.x + 8; fx < plat.x + pw - 6; fx += 22) {
                let fSway = Math.sin(now / 450 + fx * 0.12) * 2;
                ctx.beginPath();
                ctx.moveTo(fx, plat.y);
                ctx.lineTo(fx + fSway, plat.y - 4.5);
                ctx.lineTo(fx + 3, plat.y);
                ctx.fill();
            }
        } else {
            // Clean carved dark-slate stone top rim (Timur's mossy: false style!)
            ctx.fillStyle = isPurified ? "#0369a1" : "#1e293b";
            ctx.fillRect(plat.x, plat.y, pw, 4);
            ctx.strokeStyle = isPurified ? "#38bdf8" : "#64748b";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(plat.x, plat.y);
            ctx.lineTo(plat.x + pw, plat.y);
            ctx.stroke();
        }
    }

    // =========================================================================
    // 2B. VISIBLE SPIKES IN ROOM 3, ROOM 4 & ROOM 5 (Monolith Coordinates)
    // =========================================================================
    if (typeof STORY_SPIKES !== 'undefined') {
        for (let sp of STORY_SPIKES) {
            if (sp.x + sp.w < camX - 100 || sp.x > camX + GAME_WIDTH + 100) continue;
            if (storyState.currentRoom === 3 && (sp.y < 3340 || sp.y > 4520 || sp.x >= 3370)) continue;
            if (storyState.currentRoom === 4 && (sp.x < 3370 || sp.y < 3200)) continue;
            if (storyState.currentRoom === 5 && sp.y < 4520) continue;

            // Sunken dark iron trough
            ctx.fillStyle = "#020617";
            ctx.fillRect(sp.x - 2, sp.y, sp.w + 4, sp.h + 8);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2.0;
            ctx.strokeRect(sp.x - 2, sp.y, sp.w + 4, sp.h + 8);

            // Razor-sharp metallic obsidian spikes
            let toothW = 14;
            let count = Math.floor(sp.w / toothW);
            for (let t = 0; t < count; t++) {
                let tx = sp.x + t * toothW;
                let tipH = 18 + ((t * 7) % 6);
                ctx.fillStyle = "#0f172a";
                ctx.beginPath();
                ctx.moveTo(tx, sp.y + sp.h);
                ctx.lineTo(tx + toothW / 2, sp.y - tipH);
                ctx.lineTo(tx + toothW, sp.y + sp.h);
                ctx.closePath();
                ctx.fill();

                // Gleaming silver spine
                ctx.strokeStyle = "#f8fafc";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(tx, sp.y + sp.h);
                ctx.lineTo(tx + toothW / 2, sp.y - tipH);
                ctx.stroke();

                // Glowing dangerous crimson-ruby tip (100% visible hazard!)
                ctx.save();
                ctx.fillStyle = "#f43f5e";
                ctx.shadowColor = "#f43f5e";
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(tx + toothW / 2, sp.y - tipH + 2, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    // =========================================================================
    // 3. CONTINUOUS SILVER RAIN & SPLASHES
    // =========================================================================
    if (storyState.mireRainDrops) {
        ctx.strokeStyle = isPurified ? "rgba(186, 230, 253, 0.65)" : "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let d of storyState.mireRainDrops) {
            if (d.x < camX - 50 || d.x > camX + GAME_WIDTH + 50) continue;
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + d.vx * 1.5, d.y + d.len);
        }
        ctx.stroke();
    }

    if (storyState.mireRainSplashes) {
        ctx.fillStyle = isPurified ? "#38bdf8" : "#94a3b8";
        for (let sp of storyState.mireRainSplashes) {
            if (sp.x < camX - 50 || sp.x > camX + GAME_WIDTH + 50) continue;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 1.6, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // =========================================================================
    // 4. WATER TRANSFORMATION: Shallow Mire Stream along Room 3 Floor (Monolith)
    // =========================================================================
    if (storyState.currentRoom === 3) {
        let mireWaterColor = isPurified ? "rgba(6, 182, 212, 0.55)" : "rgba(13, 33, 27, 0.65)";
        ctx.fillStyle = mireWaterColor;
        ctx.fillRect(2010, 4504, 1340, 10);

        ctx.strokeStyle = isPurified ? "#38bdf8" : "#22c55e";
        ctx.lineWidth = isPurified ? 2.5 : 1.5;
        ctx.beginPath();
        for (let wx = 2010; wx <= 3350; wx += 20) {
            let waveY = 4504 + Math.sin(now / 220 + wx * 0.04) * (isPurified ? 2.5 : 1.5);
            if (wx === 2010) ctx.moveTo(wx, waveY);
            else ctx.lineTo(wx, waveY);
        }
        ctx.stroke();

        for (let lx = 2060; lx <= 3310; lx += 180) {
            if (lx < camX - 40 || lx > camX + GAME_WIDTH + 40) continue;
            let padBob = Math.sin(now / 320 + lx * 0.05) * 1.5;
            ctx.fillStyle = isPurified ? "#0284c7" : "#065f46";
            ctx.beginPath();
            ctx.ellipse(lx, 4505 + padBob, 11, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            if (isPurified) {
                ctx.fillStyle = "#e0f2fe";
                ctx.beginPath();
                ctx.arc(lx, 4502 + padBob, 3.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#fbbf24";
                ctx.beginPath();
                ctx.arc(lx, 4502 + padBob, 1.6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // =========================================================================
    // 5. ROOM 4 RAILS, MOVING PLATFORM, SPIKE BALLS, KEY & SECRET SHARD (MONOLITH)
    // =========================================================================
    if (storyState.currentRoom === 4) {
        // Horizontal Rail Track (Monolith Y = 3870, X: 3720..4180)
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(3720, 3870);
        ctx.lineTo(4180, 3870);
        ctx.stroke();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        for (let rx = 3720; rx <= 4180; rx += 25) {
            ctx.beginPath();
            ctx.moveTo(rx, 3865);
            ctx.lineTo(rx, 3875);
            ctx.stroke();
        }

        // Moving Rail Platform (X: mireRailPlatformX, Y: 3860, W: 130, H: 20)
        let rpX = storyState.mireRailPlatformX || 3820;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(rpX, 3860, 130, 20);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.strokeRect(rpX, 3860, 130, 20);
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(rpX + 16, 3880, 6, 0, Math.PI * 2);
        ctx.arc(rpX + 114, 3880, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Vertical Rail Spike Balls (Monolith X = 4650 & 4220)
        let ballTracks = [
            { x: 4650, y1: 3440, y2: 3800, ballY: storyState.mireRailSpikeBall1Y || 3480 },
            { x: 4220, y1: 3280, y2: 3600, ballY: storyState.mireRailSpikeBall2Y || 3300 }
        ];
        for (let bt of ballTracks) {
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bt.x, bt.y1);
            ctx.lineTo(bt.x, bt.y2);
            ctx.stroke();

            let by = bt.ballY;
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(bt.x, by, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 2;
            ctx.stroke();

            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
                let sx1 = bt.x + Math.cos(a) * 16;
                let sy1 = by + Math.sin(a) * 16;
                let sx2 = bt.x + Math.cos(a) * 26;
                let sy2 = by + Math.sin(a) * 26;
                ctx.beginPath();
                ctx.moveTo(sx1, sy1);
                ctx.lineTo(sx2, sy2);
                ctx.stroke();
            }
        }

        // Room 4 Castle Key on Ledge (Monolith: 3570, 3485) — skip if custom key already placed here!
        let hasCustomR4KeyDraw = Array.isArray(window.STORY_PICKUPS) && window.STORY_PICKUPS.some(pk =>
            pk && !pk.collected && pk.kind === 'key' && Math.abs((pk.x || 0) - 3555) < 90 && Math.abs((pk.y || 0) - 3480) < 90
        );
        if (!storyState.mireKeyCollected && !storyState.mireLockUnlocked && !hasCustomR4KeyDraw) {
            let ky = 3485 + Math.sin(now / 200) * 4;
            ctx.save();
            ctx.shadowColor = "#facc15";
            ctx.shadowBlur = 15;
            ctx.fillStyle = "#facc15";
            ctx.strokeStyle = "#ca8a04";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(3570, ky - 6, 8, 0, Math.PI * 2);
            ctx.rect(3568, ky - 2, 4, 16);
            ctx.rect(3572, ky + 8, 5, 3);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Room 4 Breakable Wall (3490, 3340) & Life Shard (3440, 3465)
        if (!storyState.mireHpSecretWallBroken) {
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(3490, 3340, 26, 170);
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(3490, 3340, 26, 170);
            ctx.strokeStyle = "#94a3b8";
            ctx.beginPath();
            ctx.moveTo(3496, 3370); ctx.lineTo(3508, 3430); ctx.lineTo(3500, 3480);
            ctx.stroke();
        } else if (!storyState.mireHpShardCollected && !(Array.isArray(window.STORY_PICKUPS) && window.STORY_PICKUPS.some(pk => pk && pk.kind === 'mask' && Math.abs((pk.x || 0) - 3440) < 100 && Math.abs((pk.y || 0) - 3420) < 120))) {
            let ly = 3465 + Math.sin(now / 250) * 4;
            ctx.save();
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 20;
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(3440, ly, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(3440, ly, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // =========================================================================
    // 6. ROOM 3: ARENA GATES, BENCH 3, STRANGER, SECRET PEDESTAL & ANCIENT LOCK
    // =========================================================================
    if (storyState.currentRoom === 3) {
        // Arena Gates (Monolith Room 3: X = 1550 and X = 2300, Y = 3710..3940)
        let gateDrop = storyState.mireArenaGatesSolid ? 230 : 25;
        for (let gx of [1550, 2300]) {
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(gx, 3710, 26, gateDrop);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.strokeRect(gx, 3710, 26, gateDrop);
            ctx.strokeStyle = "#64748b";
            ctx.beginPath();
            ctx.moveTo(gx + 8, 3710); ctx.lineTo(gx + 8, 3710 + gateDrop);
            ctx.moveTo(gx + 18, 3710); ctx.lineTo(gx + 18, 3710 + gateDrop);
            ctx.stroke();
        }

        // Bench 3 Campfire on Arena (Monolith: X = 1520, Y = 3940)
        if (storyState.mireArenaCleared) {
            drawStoryCampfireAndBench(STORY_CONFIG.BENCH_3_X, STORY_CONFIG.BENCH_3_Y, true);
        }

        // Glowing Staircase Signpost Lantern pointing up-right to the Stranger (X = 2810, Y = 3720)
        {
            ctx.save();
            ctx.fillStyle = "#475569";
            ctx.fillRect(2808, 3682, 4, 38);
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(2798, 3688); ctx.lineTo(2824, 3688); ctx.lineTo(2832, 3695); ctx.lineTo(2824, 3702); ctx.lineTo(2798, 3702);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            let lg = ctx.createRadialGradient(2810, 3680, 2, 2810, 3680, 38);
            lg.addColorStop(0, "rgba(250, 204, 21, 0.55)");
            lg.addColorStop(1, "rgba(250, 204, 21, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(2810, 3680, 38, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fef08a";
            ctx.beginPath(); ctx.arc(2810, 3680, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }

        // Stranger NPC under Canopy (Monolith Room 3: X = 3020, Y = 3590) — clean, zero floating boxes!
        {
            ctx.save();
            let lanternGlow = ctx.createRadialGradient(3040, 3495, 8, 3040, 3530, 150);
            lanternGlow.addColorStop(0, "rgba(250, 204, 21, 0.36)");
            lanternGlow.addColorStop(0.5, "rgba(56, 189, 248, 0.14)");
            lanternGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
            ctx.fillStyle = lanternGlow;
            ctx.beginPath();
            ctx.arc(3040, 3530, 150, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#334155";
            ctx.fillRect(2960, 3460, 160, 12);
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 2;
            ctx.strokeRect(2960, 3460, 160, 12);
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(2975, 3472, 8, 118);
            ctx.fillRect(3105, 3472, 8, 118);

            let lSway = Math.sin(now / 420) * 2.5;
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(3040, 3472); ctx.lineTo(3040 + lSway, 3490); ctx.stroke();
            ctx.shadowColor = "#facc15"; ctx.shadowBlur = 16;
            ctx.fillStyle = "#fef08a";
            ctx.beginPath(); ctx.arc(3040 + lSway, 3494, 6, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;

            let sx = 3020;
            let sy = 3590;
            let breathe = Math.sin(now / 360) * 1.2;
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(sx + 16, sy); ctx.lineTo(sx + 19, sy - 54); ctx.stroke();
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath(); ctx.arc(sx + 19, sy - 56, 3.5, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = "#1e3a5f";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx - 15, sy);
            ctx.lineTo(sx - 10, sy - 38 + breathe);
            ctx.lineTo(sx + 10, sy - 38 + breathe);
            ctx.lineTo(sx + 14, sy);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(sx, sy - 42 + breathe, 11, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 10;
            ctx.fillStyle = "#00e5ff";
            ctx.beginPath();
            ctx.arc(sx - 4, sy - 42 + breathe, 2.2, 0, Math.PI * 2);
            ctx.arc(sx + 3, sy - 42 + breathe, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            if (typeof window.drawSantaHat === 'function') {
                window.drawSantaHat(ctx, sx, sy - 50 + breathe, { facingRight: false, scale: 0.94 });
            }
            ctx.restore();

            let pLeader = players[0];
            if (pLeader && Math.abs(pLeader.x - sx) < 115 && Math.abs(pLeader.y - sy) < 95 && !storyDialogue.active) {
                storyState._strangerNearTick = (storyState._strangerNearTick || 0) + 1;
                window._PENDING_SILKSONG_PROMPT = {
                    actionId: 'down',
                    word: 'говорить',
                    elapsed: storyState._strangerNearTick,
                    delay: 35
                };
            } else {
                storyState._strangerNearTick = 0;
            }
        }

        // Secret Wall & Sign Items Pedestal under Arena (Monolith: Wall 1490, 4070..4270; Pedestal 1410, 4270)
        if (!storyState.mireSecretWallBroken) {
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(1490, 4070, 26, 200);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(1490, 4070, 26, 200);
            ctx.strokeStyle = "#94a3b8";
            ctx.beginPath();
            ctx.moveTo(1496, 4100); ctx.lineTo(1508, 4165); ctx.lineTo(1498, 4235);
            ctx.stroke();
        } else if (!storyState.mireBadgesCollected) {
            let px = 1410;
            let py = 4270;
            ctx.fillStyle = "#334155";
            ctx.fillRect(px - 20, py - 25, 40, 25);
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 2;
            ctx.strokeRect(px - 20, py - 25, 40, 25);

            ctx.save();
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 12;
            ctx.fillStyle = "#00e5ff";
            ctx.beginPath();
            ctx.arc(px - 10, py - 35, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.shadowColor = "#94a3b8";
            ctx.shadowBlur = 10;
            ctx.fillStyle = "#cbd5e1";
            ctx.beginPath();
            ctx.arc(px + 10, py - 35, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 6B. ROOM 3 ANCIENT LOCK & BOSS CHASM HOLE (Monolith: X = 1850..2000, center 1925, Y = 4510)
        let lockX = 1925;
        let lockY = 4510;

        if (!storyState.mireLockUnlocked) {
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(1850, 4510, 150, 35);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.strokeRect(1850, 4510, 150, 35);

            ctx.fillStyle = "#334155";
            ctx.fillRect(1870, 4510, 12, 35);
            ctx.fillRect(1968, 4510, 12, 35);
            ctx.fillStyle = "#94a3b8";
            for (let rx of [1876, 1974]) {
                ctx.beginPath();
                ctx.arc(rx, 4518, 2.2, 0, Math.PI * 2);
                ctx.arc(rx, 4536, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.save();
            ctx.shadowColor = "#facc15";
            ctx.shadowBlur = 8;
            ctx.fillStyle = "#ca8a04";
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(lockX - 12, lockY - 10, 24, 18, 4);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(lockX, lockY - 10, 8, Math.PI, 0);
            ctx.stroke();

            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(lockX, lockY - 4, 3, 0, Math.PI * 2);
            ctx.rect(lockX - 1.5, lockY - 3, 3, 6);
            ctx.fill();
            ctx.restore();

            let pLeader = players[0];
            let isNearLock = pLeader && Math.abs(pLeader.x - lockX) < 95 && Math.abs(pLeader.y - lockY) < 75;
            if (isNearLock && (!storyState.mireLockInspectState || storyState.mireLockInspectState === 'NONE')) {
                storyState._lockNearTick = (storyState._lockNearTick || 0) + 1;
                window._PENDING_SILKSONG_PROMPT = {
                    actionId: 'down',
                    word: 'осмотреть',
                    elapsed: storyState._lockNearTick,
                    delay: 35
                };
            } else {
                storyState._lockNearTick = 0;
            }
        } else {
            let holeGrad = ctx.createLinearGradient(lockX, 4510, lockX, 4560);
            holeGrad.addColorStop(0, "#020617");
            holeGrad.addColorStop(1, "#000000");
            ctx.fillStyle = holeGrad;
            ctx.fillRect(1850, 4510, 150, 50);

            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(1850, 4510);
            ctx.lineTo(1850, 4560);
            ctx.moveTo(2000, 4510);
            ctx.lineTo(2000, 4560);
            ctx.stroke();

            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 1.8;
            for (let cx of [1858, 1992]) {
                ctx.beginPath();
                ctx.moveTo(cx, 4510);
                ctx.lineTo(cx, 4524);
                ctx.lineTo(cx + (cx < lockX ? 3 : -3), 4536);
                ctx.stroke();
            }

            ctx.save();
            ctx.fillStyle = "rgba(56, 189, 248, 0.4)";
            for (let mi = 0; mi < 6; mi++) {
                let mx = 1865 + ((now * 0.04 + mi * 23) % 120);
                let my = 4545 - ((now * 0.05 + mi * 23) % 45);
                ctx.beginPath();
                ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    // =========================================================================
    // 6C. ROOM 5 BOSS ARENA ARCHITECTURE (MONOLITH: X: 1420..2420, Y: 4530..4930)
    // =========================================================================
    if (storyState.currentRoom === 5) {
        ctx.save();
        ctx.fillStyle = "#0c1829";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.moveTo(1640, 4780);
        ctx.lineTo(1610, 4780);
        ctx.quadraticCurveTo(1490, 4810, 1450, 4880);
        ctx.lineTo(1450, 4860);
        ctx.quadraticCurveTo(1510, 4800, 1640, 4780);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(2200, 4780);
        ctx.lineTo(2230, 4780);
        ctx.quadraticCurveTo(2320, 4810, 2390, 4880);
        ctx.lineTo(2390, 4860);
        ctx.quadraticCurveTo(2300, 4800, 2200, 4780);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1e293b";
        ctx.fillRect(1450, 4780, 24, 18);
        ctx.fillRect(2366, 4780, 24, 18);
        ctx.restore();

        let torches = [
            { x: 1462, y: 4630 },
            { x: 1462, y: 4790 },
            { x: 2378, y: 4630 },
            { x: 2378, y: 4790 },
            { x: 1780, y: 4610 },
            { x: 2060, y: 4610 }
        ];
        ctx.save();
        for (let t of torches) {
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.rect(t.x - 4, t.y, 8, 12);
            ctx.fill();
            ctx.stroke();

            let fBob = Math.sin(now * 0.015 + t.x) * 2;
            let fGlow = 10 + Math.sin(now * 0.02 + t.y) * 4;
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = fGlow;
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.ellipse(t.x, t.y - 6 + fBob, 5, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath();
            ctx.ellipse(t.x, t.y - 4 + fBob, 2.5, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // Ceiling Gap Light Shaft & rising light motes when boss is defeated (zero ugly button/label!)
        ctx.save();
        let shaftGrad = ctx.createLinearGradient(1920, 4530, 1920, 4890);
        shaftGrad.addColorStop(0, storyState.mireBossDefeated ? "rgba(56, 189, 248, 0.24)" : "rgba(56, 189, 248, 0.12)");
        shaftGrad.addColorStop(0.6, "rgba(56, 189, 248, 0.05)");
        shaftGrad.addColorStop(1, "rgba(56, 189, 248, 0.0)");
        ctx.fillStyle = shaftGrad;
        ctx.beginPath();
        ctx.moveTo(1840, 4530);
        ctx.lineTo(2000, 4530);
        ctx.lineTo(2080, 4890);
        ctx.lineTo(1760, 4890);
        ctx.closePath();
        ctx.fill();

        if (!storyState.mireBossDefeated && (storyState.mireBoss || storyState.mireBossTriggered)) {
            // Sealed iron & void barrier blocking exit during boss fight
            let sealPulse = 0.55 + 0.35 * Math.sin(now * 0.008);
            ctx.fillStyle = "rgba(15, 10, 28, 0.92)";
            ctx.fillRect(1840, 4530, 160, 24);
            ctx.strokeStyle = `rgba(168, 85, 247, ${sealPulse})`;
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 12;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(1840, 4554);
            ctx.lineTo(2000, 4554);
            ctx.stroke();

            // Wrought-iron vertical spikes & bars sealing the shaft
            ctx.shadowBlur = 0;
            for (let bx = 1852; bx <= 1988; bx += 22) {
                ctx.fillStyle = "#1e1b2e";
                ctx.fillRect(bx - 3, 4530, 6, 26);
                ctx.fillStyle = "#64748b";
                ctx.beginPath();
                ctx.moveTo(bx - 4, 4554);
                ctx.lineTo(bx, 4565);
                ctx.lineTo(bx + 4, 4554);
                ctx.closePath();
                ctx.fill();
            }
        } else if (storyState.mireBossDefeated) {
            ctx.fillStyle = "rgba(186, 230, 253, 0.65)";
            for (let ui = 0; ui < 8; ui++) {
                let ux = 1852 + ((ui * 19 + Math.sin(now * 0.002 + ui) * 8) % 136);
                let uy = 4630 - ((now * 0.05 + ui * 18) % 95);
                ctx.beginPath();
                ctx.arc(ux, uy, 2.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    // =========================================================================
    // 7. ARENA ENEMIES RENDERING (Crawlers and Flying Swamp Demons)
    // =========================================================================
    if (storyState.mireArenaEnemies && storyState.mireArenaEnemies.length > 0) {
        for (let en of storyState.mireArenaEnemies) {
            if (en.x < camX - 60 || en.x > camX + GAME_WIDTH + 60) continue;

            if (en.type === 'CRAWLER') {
                // --- БОЛОТНЫЙ ПОЛЗУН (SWAMP CRAWLER) ---
                let cw = en.w || 36;
                let ch = en.h || 26;
                let cx = en.x;
                let cy = en.y;

                ctx.save();
                // 1. Scuttling legs (6 animated jointed legs)
                let legCycle = Math.sin(now * 0.02 + en.x * 0.1);
                ctx.strokeStyle = (en.hitTimer > 0) ? "#ffffff" : "#064e3b";
                ctx.lineWidth = 2.0;
                for (let li = 0; li < 3; li++) {
                    let legOffset = li * 9 + 5;
                    let lAngle = legCycle * (li % 2 === 0 ? 1 : -1) * 0.4;
                    // Left leg
                    ctx.beginPath();
                    ctx.moveTo(cx + legOffset, cy + ch - 4);
                    ctx.lineTo(cx + legOffset - 6 + lAngle * 5, cy + ch + 4);
                    ctx.lineTo(cx + legOffset - 10 + lAngle * 6, cy + ch + 7);
                    ctx.stroke();
                    // Right leg
                    ctx.beginPath();
                    ctx.moveTo(cx + legOffset, cy + ch - 4);
                    ctx.lineTo(cx + legOffset + 6 - lAngle * 5, cy + ch + 4);
                    ctx.lineTo(cx + legOffset + 10 - lAngle * 6, cy + ch + 7);
                    ctx.stroke();
                }

                // 2. Chitinous segmented carapace (Emerald-Jade tones)
                ctx.fillStyle = (en.hitTimer > 0) ? "#ffffff" : "#047857";
                ctx.strokeStyle = (en.hitTimer > 0) ? "#38bdf8" : "#022c22";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.roundRect(cx, cy, cw, ch - 4, [10, 10, 4, 4]);
                ctx.fill();
                ctx.stroke();

                // 3. Jagged spine thorns along the back
                ctx.fillStyle = (en.hitTimer > 0) ? "#ffffff" : "#065f46";
                for (let ti = 0; ti < 4; ti++) {
                    let tx = cx + ti * 8 + 4;
                    ctx.beginPath();
                    ctx.moveTo(tx, cy);
                    ctx.lineTo(tx + 4, cy - 6);
                    ctx.lineTo(tx + 8, cy);
                    ctx.fill();
                }

                // 4. Glowing bioluminescent jade spots
                ctx.fillStyle = "#34d399";
                ctx.shadowColor = "#34d399";
                ctx.shadowBlur = 6;
                ctx.beginPath();
                ctx.arc(cx + 10, cy + 8, 2.5, 0, Math.PI * 2);
                ctx.arc(cx + 20, cy + 7, 3, 0, Math.PI * 2);
                ctx.arc(cx + 28, cy + 9, 2.2, 0, Math.PI * 2);
                ctx.fill();

                // 5. Head & glowing amber eyes
                let headX = (en.dir > 0) ? cx + cw - 4 : cx - 4;
                ctx.fillStyle = (en.hitTimer > 0) ? "#ffffff" : "#064e3b";
                ctx.beginPath();
                ctx.arc(headX + 4, cy + 12, 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.shadowColor = "#fbbf24";
                ctx.shadowBlur = 8;
                ctx.fillStyle = "#fbbf24";
                let eyeOffsetX = (en.dir > 0) ? headX + 5 : headX + 1;
                ctx.beginPath();
                ctx.arc(eyeOffsetX, cy + 10, 2, 0, Math.PI * 2);
                ctx.arc(eyeOffsetX, cy + 14, 1.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

            } else if (en.type === 'DEMON') {
                // --- БОЛОТНЫЙ ДЕМОН (FLYING SWAMP DEMON) ---
                let dw = en.w || 34;
                let dh = en.h || 30;
                let dx = en.x;
                let dy = en.y;

                ctx.save();
                let wingAngle = Math.sin(now * 0.025 + dx * 0.1) * 0.7;
                ctx.fillStyle = "rgba(147, 51, 234, 0.45)";
                ctx.strokeStyle = "#c084fc";
                ctx.lineWidth = 1.5;

                ctx.beginPath();
                ctx.moveTo(dx + 10, dy + 10);
                ctx.quadraticCurveTo(dx - 18, dy - 8 + wingAngle * 18, dx - 8, dy + 20 + wingAngle * 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(dx + dw - 10, dy + 10);
                ctx.quadraticCurveTo(dx + dw + 18, dy - 8 - wingAngle * 18, dx + dw + 8, dy + 20 - wingAngle * 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = (en.hitTimer > 0) ? "#ffffff" : "#1e1b4b";
                ctx.strokeStyle = (en.hitTimer > 0) ? "#ec4899" : "#6b21a8";
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.roundRect(dx + 4, dy + 4, dw - 8, dh - 8, 8);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = (en.hitTimer > 0) ? "#ffffff" : "#0f172a";
                ctx.strokeStyle = "#c084fc";
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(dx + 8, dy + 6);
                ctx.quadraticCurveTo(dx + 4, dy - 8, dx + 2, dy - 12);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(dx + dw - 8, dy + 6);
                ctx.quadraticCurveTo(dx + dw - 4, dy - 8, dx + dw - 2, dy - 12);
                ctx.stroke();

                ctx.shadowColor = "#f43f5e";
                ctx.shadowBlur = 10;
                ctx.fillStyle = "#fde047";
                let eyeDir = (en.dir > 0) ? 3 : -3;
                ctx.beginPath();
                ctx.arc(dx + dw / 2 - 4 + eyeDir, dy + 12, 2.5, 0, Math.PI * 2);
                ctx.arc(dx + dw / 2 + 4 + eyeDir, dy + 12, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                if (en.spitProjectiles && en.spitProjectiles.length > 0) {
                    ctx.save();
                    ctx.shadowColor = "#22c55e";
                    ctx.shadowBlur = 12;
                    ctx.fillStyle = "#4ade80";
                    for (let sp of en.spitProjectiles) {
                        ctx.beginPath();
                        ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = "#86efac";
                        ctx.beginPath();
                        ctx.arc(sp.x, sp.y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                }
            }
        }
    }

    // =========================================================================
    // 8. CASTLE BOSS: «ТЕНЕВОЙ ЛОВЧИЙ» — BESPOKE SILKSONG / HOLLOW KNIGHT MODEL
    // =========================================================================
    if (storyState.mireBoss) {
        let b = storyState.mireBoss;
        let bx = b.x;
        let by = b.y;
        let bw = b.w || 52;
        let bh = b.h || 78;
        let cx = bx + bw * 0.5;
        let cy = by + bh * 0.5;
        let isPhase2 = (b.phase === 2);
        let flash = (b.hitTimer > 0);
        let dir = b.facingRight ? 1 : -1;
        let accent = isPhase2 ? "#fb7185" : "#38bdf8";
        let deepGlow = isPhase2 ? "#e11d48" : "#0284c7";

        // --- A) CLEAR VISUAL ATTACK TELEGRAPHS IN WORLD SPACE ---
        ctx.save();
        if (b.state === 'STUNNED') {
            if (typeof window.drawBossStunDizziness === 'function') {
                window.drawBossStunDizziness(ctx, cx, by - 16);
            }
        } else if (b.state === 'TELEGRAPH_LUNGE') {
            let tAlpha = 0.25 + 0.35 * Math.sin(now * 0.03);
            let lg = ctx.createLinearGradient(cx, by + bh - 12, cx + (b.dashDir || dir) * 320, by + bh - 12);
            lg.addColorStop(0, isPhase2 ? `rgba(251, 113, 133, ${tAlpha})` : `rgba(56, 189, 248, ${tAlpha})`);
            lg.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.strokeStyle = lg;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, by + bh - 18);
            ctx.lineTo(cx + (b.dashDir || dir) * 320, by + bh - 18);
            ctx.stroke();
        } else if (b.state === 'TELEGRAPH_CLEAVE') {
            let prog = Math.max(0, Math.min(1, 1 - (b.stateTimer || 0) / 24));
            let ringR = 98 - prog * 34;
            ctx.strokeStyle = isPhase2 ? `rgba(251, 113, 133, ${0.25 + prog * 0.55})` : `rgba(56, 189, 248, ${0.25 + prog * 0.55})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
        } else if (b.state === 'TELEGRAPH_DIVE') {
            let dg = ctx.createLinearGradient(cx, by + bh, cx, 4890);
            dg.addColorStop(0, isPhase2 ? "rgba(251, 113, 133, 0.55)" : "rgba(56, 189, 248, 0.55)");
            dg.addColorStop(1, "rgba(0, 0, 0, 0.08)");
            ctx.strokeStyle = dg;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx, by + bh * 0.5);
            ctx.lineTo(cx, 4890);
            ctx.stroke();
        }
        ctx.restore();

        // --- B) HAND-CRAFTED SILKSONG HUNTER ANATOMY ---
        ctx.save();
        ctx.translate(cx, by + bh); // Origin at feet center (0, 0), top of head near -78

        let crouch = 0;
        let bodyLean = 0;
        if (b.state === 'TELEGRAPH_LUNGE') { crouch = 10; bodyLean = -dir * 0.18; }
        else if (b.state === 'LUNGE') { crouch = 6; bodyLean = (b.dashDir || dir) * 0.32; }
        else if (b.state === 'TELEGRAPH_CLEAVE') { crouch = 5; bodyLean = -dir * 0.12; }
        else if (b.state === 'RECOVER') { crouch = 8; bodyLean = dir * 0.14; }
        else if (b.state === 'INTRO_ROAR' || b.state === 'PHASE2_ROAR') { crouch = -3; }

        let floorDist = Math.max(0, 4890 - (by + bh));
        if (floorDist < 160) {
            ctx.save();
            ctx.globalAlpha = Math.max(0.1, 0.55 - floorDist / 260);
            ctx.fillStyle = "#020617";
            ctx.beginPath();
            ctx.ellipse(0, floorDist, 28 - floorDist * 0.08, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.rotate(bodyLean);

        // 1. Articulated insectoid knight legs
        let walkPhase = (b.state === 'STALK') ? Math.sin(now * 0.014) * 9 : 0;
        let airborne = (by + bh < 4882);
        ctx.strokeStyle = flash ? "#ffffff" : "#0f172a";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-dir * 5, -28 + crouch);
        if (airborne) {
            ctx.lineTo(-dir * 12, -16);
            ctx.lineTo(-dir * 6, -6);
        } else {
            ctx.lineTo(-dir * 11 - walkPhase * 0.5, -14 + crouch * 0.5);
            ctx.lineTo(-dir * 9 - walkPhase, 0);
        }
        ctx.stroke();
        ctx.strokeStyle = flash ? "#ffffff" : "#1e293b";
        ctx.beginPath();
        ctx.moveTo(dir * 5, -28 + crouch);
        if (airborne) {
            ctx.lineTo(dir * 13, -18);
            ctx.lineTo(dir * 7, -7);
        } else {
            ctx.lineTo(dir * 12 + walkPhase * 0.5, -14 + crouch * 0.5);
            ctx.lineTo(dir * 11 + walkPhase, 0);
        }
        ctx.stroke();

        // 2. Multi-layered tattered shadow cloak (7 living void feathers/ribbons)
        let windPush = Math.max(-26, Math.min(26, -(b.vx || 0) * 2.1));
        for (let ci = 0; ci < 7; ci++) {
            let spread = (ci - 3) * 5.2;
            let wave = Math.sin(now * 0.008 + ci * 0.85) * (isPhase2 ? 7 : 4.5);
            let tipX = -dir * (14 + ci * 2.2) + spread + windPush + wave;
            let tipY = -4 + (ci % 2 === 0 ? 3 : -3) + crouch * 0.3;
            ctx.fillStyle = flash ? "#ffffff" : (ci % 2 === 0 ? (isPhase2 ? "#1f0924" : "#081121") : (isPhase2 ? "#31103a" : "#0f1d36"));
            ctx.strokeStyle = flash ? "#bae6fd" : (isPhase2 ? "rgba(244, 63, 94, 0.45)" : "rgba(56, 189, 248, 0.35)");
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(-dir * 3 + spread * 0.25, -52 + crouch);
            ctx.quadraticCurveTo(tipX * 0.65, -26 + crouch * 0.6, tipX, tipY);
            ctx.quadraticCurveTo(tipX * 0.4 + dir * 4, -22 + crouch * 0.5, dir * 3 + spread * 0.2, -48 + crouch);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // 3. Slender armored chitin thorax & shoulder pauldrons
        ctx.fillStyle = flash ? "#ffffff" : "#0b1324";
        ctx.strokeStyle = flash ? "#ffffff" : "#475569";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, -52 + crouch);
        ctx.lineTo(10, -52 + crouch);
        ctx.lineTo(7, -27 + crouch);
        ctx.lineTo(-7, -27 + crouch);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = flash ? "#ffffff" : "#1e293b";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(-9, -51 + crouch, 7, 4.5, -0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(9, -51 + crouch, 7, 4.5, 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // 4. Sculpted Pale-Bone Horned Mask (True Hollow Knight / Silksong vessel-hunter silhouette!)
        ctx.save();
        ctx.translate(dir * 2, -62 + crouch);
        if (dir < 0) ctx.scale(-1, 1);

        ctx.fillStyle = flash ? "#ffffff" : "#cbd5e1";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-5, -6);
        ctx.bezierCurveTo(-18, -20, -22, -32, -11, -38);
        ctx.bezierCurveTo(-15, -28, -11, -17, -1, -7);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = flash ? "#ffffff" : "#f1f5f9";
        ctx.beginPath();
        ctx.moveTo(4, -7);
        ctx.bezierCurveTo(-4, -24, -4, -35, 7, -40);
        ctx.bezierCurveTo(1, -30, 3, -18, 9, -6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        let maskGrad = ctx.createLinearGradient(-10, -10, 11, 10);
        maskGrad.addColorStop(0, flash ? "#ffffff" : "#94a3b8");
        maskGrad.addColorStop(0.45, flash ? "#ffffff" : "#e2e8f0");
        maskGrad.addColorStop(1, flash ? "#ffffff" : "#ffffff");
        ctx.fillStyle = maskGrad;
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.quadraticCurveTo(2, -13, 10, -6);
        ctx.quadraticCurveTo(13, 2, 7, 11);
        ctx.lineTo(1, 13);
        ctx.lineTo(-6, 9);
        ctx.quadraticCurveTo(-11, 1, -8, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(4, -9);
        ctx.lineTo(2, -3);
        ctx.lineTo(4, 5);
        ctx.stroke();

        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.ellipse(5.5, 0, 4.2, 2.5, -0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = accent;
        ctx.shadowBlur = 14;
        ctx.fillStyle = isPhase2 ? "#ffe4e6" : "#e0f2fe";
        ctx.beginPath();
        ctx.ellipse(6, 0, 3.0, 1.5, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
        if (typeof window.drawSantaHat === 'function') {
            window.drawSantaHat(ctx, dir * 2, -71 + crouch, {
                facingRight: dir > 0,
                vx: b.vx || 0,
                vy: b.vy || 0,
                scale: 1.06
            });
        }

        // 5. Giant Curved Shadow Glaive (Dynamic pose per combat state!)
        ctx.save();
        ctx.translate(dir * 8, -42 + crouch);
        let glaiveAngle = dir > 0 ? 0.25 : (Math.PI - 0.25);
        if (b.state === 'TELEGRAPH_LUNGE') {
            glaiveAngle = dir > 0 ? -2.35 : (Math.PI + 2.35);
        } else if (b.state === 'LUNGE') {
            glaiveAngle = (b.dashDir || dir) > 0 ? 0.04 : Math.PI - 0.04;
        } else if (b.state === 'TELEGRAPH_CLEAVE') {
            glaiveAngle = dir > 0 ? -1.45 : (Math.PI + 1.45);
        } else if (b.state === 'CLEAVE') {
            let spin = (14 - (b.stateTimer || 0)) * 0.42 * dir;
            glaiveAngle = (dir > 0 ? -1.4 : Math.PI + 1.4) + spin;
        } else if (b.state === 'TELEGRAPH_DIVE' || b.state === 'DIVE_SLAM') {
            glaiveAngle = Math.PI * 0.5;
        } else if (b.state === 'RECOVER') {
            glaiveAngle = dir > 0 ? 0.65 : (Math.PI - 0.65);
        }
        ctx.rotate(glaiveAngle);

        ctx.strokeStyle = flash ? "#ffffff" : "#334155";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(30, 0);
        ctx.stroke();

        ctx.shadowColor = deepGlow;
        ctx.shadowBlur = (b.state === 'LUNGE' || b.state === 'CLEAVE' || b.state === 'DIVE_SLAM') ? 18 : 8;
        ctx.fillStyle = flash ? "#ffffff" : "#e2e8f0";
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(22, -2);
        ctx.quadraticCurveTo(42, -9, 56, 2);
        ctx.quadraticCurveTo(40, 6, 24, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();

        if (b.state === 'CLEAVE' || b.state === 'LUNGE') {
            ctx.save();
            ctx.translate(0, -40 + crouch);
            ctx.strokeStyle = isPhase2 ? "rgba(251, 113, 133, 0.78)" : "rgba(125, 211, 252, 0.78)";
            ctx.shadowColor = accent;
            ctx.shadowBlur = 16;
            ctx.lineWidth = (b.state === 'CLEAVE') ? 7 : 5;
            ctx.beginPath();
            if (b.state === 'CLEAVE') {
                ctx.arc(0, 0, 66, -Math.PI * 0.85, Math.PI * 0.25);
            } else {
                let ld = (b.dashDir || dir);
                if (ld < 0) ctx.scale(-1, 1);
                ctx.moveTo(-10, -6);
                ctx.lineTo(68, 0);
                ctx.lineTo(-10, 6);
            }
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();

        // --- C) ELONGATED SHADOW DAGGERS & GROUND SHOCKWAVE SPIKES ---
        if (b.quills && b.quills.length > 0) {
            ctx.save();
            ctx.shadowColor = accent;
            ctx.shadowBlur = 12;
            for (let q of b.quills) {
                let qAng = Math.atan2(q.vy, q.vx);
                ctx.save();
                ctx.translate(q.x, q.y);
                ctx.rotate(qAng);
                ctx.fillStyle = "#f8fafc";
                ctx.strokeStyle = accent;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(11, 0);
                ctx.lineTo(-7, -3.2);
                ctx.lineTo(-4, 0);
                ctx.lineTo(-7, 3.2);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
            ctx.restore();
        }

        if (b.waves && b.waves.length > 0) {
            ctx.save();
            ctx.shadowColor = accent;
            ctx.shadowBlur = 14;
            for (let wv of b.waves) {
                let wDir = wv.vx >= 0 ? 1 : -1;
                ctx.fillStyle = isPhase2 ? "#1f0924" : "#081426";
                ctx.strokeStyle = accent;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(wv.x - 14, wv.y);
                ctx.lineTo(wv.x + wDir * 8, wv.y - wv.h);
                ctx.lineTo(wv.x + 14, wv.y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
            ctx.restore();
        }

        // --- D) ELEGANT SILKSONG BOSS HEALTH BAR ---
        if (typeof window.drawElegantSilksongBossBar === 'function') {
            window.drawElegantSilksongBossBar(ctx, "ТЕНЕВОЙ ЛОВЧИЙ", b.hp, b.maxHp, isPhase2);
        }
    }

    // =========================================================================
    // 9. HEAL SCROLL DESCENT FROM EXACT (1918, 4720), GLOW ON STAB & 'СВЯЗАТЬСЯ'
    // =========================================================================
    if (storyState.mireScrollHealDropped && !storyState.healUnlocked) {
        let hx = storyState.mireScrollHealX || 1918;
        let hy = storyState.mireScrollHealY || 4720;
        let originY = 4700;
        let isStabbed = (storyState.healRitualStage === 'PROMPT_HEAL');
        let stabGlow = isStabbed ? Math.min(1, storyState.healStabGlow || 1) : 0;
        let bondProg = isStabbed ? Math.min(1.0, (storyState.healHoldTimer || 0) / 30) : 0;
        let pulse = 0.5 + 0.5 * Math.sin(now * 0.008);

        ctx.save();
        ctx.shadowColor = isStabbed ? "#e0f2fe" : "#38bdf8";
        ctx.shadowBlur = isStabbed ? (28 + pulse * 16 + bondProg * 20) : 22;

        // Vertical beam from (1918, 4700)
        let beamGrad = ctx.createLinearGradient(hx, originY, hx, hy + 24);
        beamGrad.addColorStop(0, `rgba(125, 211, 252, ${0.04 + stabGlow * 0.14})`);
        beamGrad.addColorStop(0.5, `rgba(186, 230, 253, ${0.22 + stabGlow * 0.30})`);
        beamGrad.addColorStop(1, "rgba(125, 211, 252, 0.0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(hx - (20 + stabGlow * 12), originY, (40 + stabGlow * 24), Math.max(24, hy - originY + 26));

        // Intense radiant halo + rotating rays + floating motes once weapon is stabbed into the scroll!
        if (isStabbed && stabGlow > 0.02) {
            let haloR = 46 + pulse * 14 + bondProg * 28;
            let haloGrad = ctx.createRadialGradient(hx, hy, 4, hx, hy, haloR);
            haloGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.72 + bondProg * 0.25) * stabGlow})`);
            haloGrad.addColorStop(0.35, `rgba(125, 211, 252, ${(0.48 + pulse * 0.2) * stabGlow})`);
            haloGrad.addColorStop(0.75, `rgba(56, 189, 248, ${0.16 * stabGlow})`);
            haloGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(hx, hy, haloR, 0, Math.PI * 2);
            ctx.fill();

            // Soft rotating light rays radiating from the glowing scroll
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(now * 0.0007);
            ctx.strokeStyle = `rgba(224, 242, 254, ${(0.28 + pulse * 0.22) * stabGlow})`;
            ctx.lineWidth = 1.6;
            for (let ri = 0; ri < 8; ri++) {
                let ra = (ri * Math.PI) / 4;
                let rLen = 28 + (ri % 2) * 14 + pulse * 6 + bondProg * 16;
                ctx.beginPath();
                ctx.moveTo(Math.cos(ra) * 10, Math.sin(ra) * 10);
                ctx.lineTo(Math.cos(ra) * rLen, Math.sin(ra) * rLen);
                ctx.stroke();
            }
            ctx.restore();

            // Rising luminous runic sparks around scroll & embedded blade
            ctx.fillStyle = "#e0f2fe";
            for (let si = 0; si < 7; si++) {
                let spAng = now * 0.003 + si * 1.1;
                let spX = hx + Math.cos(spAng) * (16 + (si % 3) * 7);
                let spY = hy + 6 - ((now * 0.045 + si * 19) % 42);
                ctx.globalAlpha = (0.45 + 0.45 * Math.sin(spAng)) * stabGlow;
                ctx.beginPath();
                ctx.arc(spX, spY, 1.8 + (si % 2) * 0.7, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        if (isStabbed && (storyState.healHoldTimer || 0) > 0) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + bondProg * 0.55})`;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(hx, hy, 50 * (1 - bondProg * 0.72), 0, Math.PI * 2);
            ctx.stroke();
        }

        // Scroll body (illuminates warmly & brightly when stabbed)
        ctx.fillStyle = isStabbed ? "#fffbeb" : "#fef3c7";
        ctx.strokeStyle = isStabbed ? "#e0f2fe" : "#7dd3fc";
        ctx.lineWidth = isStabbed ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.roundRect(hx - 14, hy - 10, 28, 20, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isStabbed ? "#f8fafc" : "#e2e8f0";
        ctx.fillRect(hx - 16, hy - 12, 3.5, 24);
        ctx.fillRect(hx + 12.5, hy - 12, 3.5, 24);

        ctx.fillStyle = isStabbed ? "#38bdf8" : "#0284c7";
        ctx.beginPath();
        ctx.arc(hx, hy, isStabbed ? 5.2 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx, hy, isStabbed ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (typeof window.drawSilksongActionPrompt === 'function') {
            let elapsed = storyState.healPromptTimer || 0;
            if (storyState.healRitualStage === 'PROMPT_ATTACK') {
                window.drawSilksongActionPrompt(ctx, 'attack', 'вонзить', elapsed, 60);
            } else if (storyState.healRitualStage === 'PROMPT_HEAL') {
                window.drawSilksongActionPrompt(ctx, 'heal', 'связаться', elapsed, 32);
            }
        }
    }

    // 10. Azure Wave Render
    if (storyState.azureWaveActive) {
        ctx.save();
        ctx.strokeStyle = "rgba(0, 229, 255, 0.75)";
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(storyState.azureWaveX, storyState.azureWaveY, storyState.azureWaveRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // 11. Water Slashes Render
    if (storyState.waterSlashes && storyState.waterSlashes.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 14;
        for (let ws of storyState.waterSlashes) {
            ctx.beginPath();
            ctx.arc(ws.x, ws.y, 16, -Math.PI / 3, Math.PI / 3);
            ctx.stroke();
        }
        ctx.restore();
    }

    // =========================================================================
    // 12. LOCK DIALOGUE & CONFIRMATION OVERLAY (Screen Coordinates)
    // =========================================================================
    if (storyState.mireLockInspectState && storyState.mireLockInspectState !== 'NONE') {
        ctx.save();
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        let boxW = 560;
        let boxH = 110;
        let boxX = (GAME_WIDTH - boxW) / 2;
        let boxY = GAME_HEIGHT - boxH - 45;

        // Translucent dark glass box
        ctx.fillStyle = "rgba(7, 12, 23, 0.94)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 14);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;

        if (storyState.mireLockInspectState === 'LOCKED_MSG') {
            // Pill header
            let badgeW = 90;
            let badgeH = 24;
            let badgeX = GAME_WIDTH / 2 - badgeW / 2;
            let badgeY = boxY - badgeH / 2;
            ctx.fillStyle = "#020617";
            ctx.strokeStyle = "#facc15";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#facc15";
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🔒 ЗАМОК", GAME_WIDTH / 2, badgeY + 16);

            // Speech text
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 15px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("«Замок открывается ключом.»", GAME_WIDTH / 2, boxY + 48);

            // Prompt hint
            ctx.fillStyle = "#94a3b8";
            ctx.font = "12px sans-serif";
            ctx.fillText("[X] / [Любая клавиша] Продолжить", GAME_WIDTH / 2, boxY + 84);

        } else if (storyState.mireLockInspectState === 'CONFIRM_PROMPT') {
            // Pill header
            let badgeW = 150;
            let badgeH = 24;
            let badgeX = GAME_WIDTH / 2 - badgeW / 2;
            let badgeY = boxY - badgeH / 2;
            ctx.fillStyle = "#020617";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#38bdf8";
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🗝️ СТАРИННЫЙ КЛЮЧ", GAME_WIDTH / 2, badgeY + 16);

            // Question
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 15px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Вставить ключ?", GAME_WIDTH / 2, boxY + 38);

            // Options: ДА / НЕТ
            let isYes = (storyState.mireLockChoice === 'YES');
            let optY = boxY + 74;

            // Option YES button
            ctx.fillStyle = isYes ? "#facc15" : "rgba(30, 41, 59, 0.8)";
            ctx.strokeStyle = isYes ? "#ffffff" : "#475569";
            ctx.lineWidth = isYes ? 2 : 1;
            ctx.beginPath();
            ctx.roundRect(GAME_WIDTH / 2 - 110, optY - 16, 80, 26, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isYes ? "#0f172a" : "#cbd5e1";
            ctx.font = isYes ? "bold 13px sans-serif" : "13px sans-serif";
            ctx.fillText(isYes ? "▶ ДА ◀" : "ДА", GAME_WIDTH / 2 - 70, optY + 1);

            // Option NO button
            let isNo = !isYes;
            ctx.fillStyle = isNo ? "#f43f5e" : "rgba(30, 41, 59, 0.8)";
            ctx.strokeStyle = isNo ? "#ffffff" : "#475569";
            ctx.lineWidth = isNo ? 2 : 1;
            ctx.beginPath();
            ctx.roundRect(GAME_WIDTH / 2 + 30, optY - 16, 80, 26, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isNo ? "#ffffff" : "#cbd5e1";
            ctx.font = isNo ? "bold 13px sans-serif" : "13px sans-serif";
            ctx.fillText(isNo ? "▶ НЕТ ◀" : "НЕТ", GAME_WIDTH / 2 + 70, optY + 1);

            // Tip
            ctx.fillStyle = "#64748b";
            ctx.font = "10.5px sans-serif";
            ctx.fillText("[◄ / ►] Выбор     [X] Подтвердить", GAME_WIDTH / 2, boxY + boxH - 6);
        }
        ctx.restore();
    }

    ctx.restore();
}
window.drawStoryMireWorld = drawStoryMireWorld;

// Title Banner «МРАЧНАЯ ТОПЬ» (First visit: center large; Subsequent: bottom-left clean)
function drawStoryLocationTitle() {
    if (!storyState.mireTitleTimer || storyState.mireTitleTimer <= 0) return;
    storyState.mireTitleTimer--;

    ctx.save();
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let alpha = 1.0;
    if (!storyState.mireTitleFirstVisitDone) {
        if (storyState.mireTitleTimer > 170) alpha = (220 - storyState.mireTitleTimer) / 50;
        else if (storyState.mireTitleTimer < 50) alpha = storyState.mireTitleTimer / 50;
        if (storyState.mireTitleTimer === 1) {
            storyState.mireTitleFirstVisitDone = true;
            if (typeof autoSaveStoryProgress === 'function') autoSaveStoryProgress();
        }

        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        let cx = canvas.width / 2;
        let cy = canvas.height * 0.38;

        ctx.font = "bold 42px 'Cinzel', 'Trajan Pro', Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 24;
        ctx.fillStyle = "#f8fafc";
        ctx.fillText("МРАЧНАЯ ТОПЬ", cx, cy);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#38bdf8";
        ctx.strokeText("МРАЧНАЯ ТОПЬ", cx, cy);
    } else {
        if (storyState.mireTitleTimer > 130) alpha = (160 - storyState.mireTitleTimer) / 30;
        else if (storyState.mireTitleTimer < 30) alpha = storyState.mireTitleTimer / 30;

        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        let bx = 32;
        let by = canvas.height - 35;

        ctx.font = "bold 15px 'Cinzel', 'Trajan Pro', Georgia, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText("МРАЧНАЯ ТОПЬ", bx, by);
    }
    ctx.restore();
}
window.drawStoryLocationTitle = drawStoryLocationTitle;

// Announcement Card when Heal is Unlocked
function drawStoryHealAnnouncement() {
    if (storyState.healRitualStage !== 'ANNOUNCEMENT') return;

    ctx.save();
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let cw = canvas.width;
    let ch = canvas.height;

    // Dark backdrop
    ctx.fillStyle = "rgba(3, 7, 18, 0.88)";
    ctx.fillRect(0, 0, cw, ch);

    let cardW = Math.min(680, cw - 40);
    let cardH = 360;
    let cx = cw / 2 - cardW / 2;
    let cy = ch / 2 - cardH / 2;

    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, cardH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";

    // Header
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px 'Cinzel', Georgia, serif";
    ctx.fillText("✨ ДРЕВНЕЕ ЗНАНИЕ: ИСЦЕЛЕНИЕ ✨", cw / 2, cy + 42);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 12.5px sans-serif";
    ctx.fillText("Команда получила 3 заряда хила. 8 ударов по врагам = +1 заряд.", cw / 2, cy + 72);

    // Baseline stats
    ctx.textAlign = "left";
    let leftX = cx + 36;
    ctx.font = "12.5px sans-serif";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("💧 Вода: 2.5 HP (на 20% быстрее в воде и Топи)", leftX, cy + 115);
    ctx.fillText("💨 Воздух: 2.0 HP (на 15% быстрее, отталкивание врагов в конце)", leftX, cy + 142);
    ctx.fillText("🌿 Земля: 2.0 HP (на 20% быстрее на земле)", leftX, cy + 169);

    // Heal Master Perk
    let m = storyState.healMaster || 'WATER';
    let mName = (m === 'WATER' ? 'Маг Воды 💧' : (m === 'AIR' ? 'Маг Воздуха 💨' : 'Маг Земли 🌿'));
    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 13.5px sans-serif";
    ctx.fillText(`⚜️ МАСТЕР ИСЦЕЛЕНИЯ: ${mName}`, leftX, cy + 208);

    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("• Лазурная волна после исцеления (0.5 урона демонам, легкое отталкивание)", leftX, cy + 232);
    ctx.fillText("• Скорость исцеления на 10% быстрее; возврат очков при сбивании!", leftX, cy + 254);

    if (m === 'WATER') {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText("• Вода: 3.0 HP, 50% шанс исцелить союзников на +1 HP, в воде/Топи на 30% быстрее!", leftX, cy + 276);
    } else if (m === 'EARTH') {
        ctx.fillStyle = "#86efac";
        ctx.fillText("• Земля: 2.5 HP, на земле на 30% быстрее, при сбивании возвращает 2 очка!", leftX, cy + 276);
    } else if (m === 'AIR') {
        ctx.fillStyle = "#fef08a";
        ctx.fillText("• Воздух: 2.5 HP, барьер ветра непрерывно отталкивает врагов весь хил, на 30% быстрее!", leftX, cy + 276);
    }

    // Dismiss Prompt
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("[Нажмите любую клавишу или коснитесь экрана для продолжения]", cw / 2, cy + cardH - 24);

    ctx.restore();
}
window.drawStoryHealAnnouncement = drawStoryHealAnnouncement;

// Draw Air (💨) and Earth (🌿) waiting NPCs & Speech Bubbles
function drawStoryAirAndEarthNPCs() {
    ctx.save();
    let bob = Math.sin(Date.now() * 0.005) * 3;

    // 1. Air NPC on Upper Tier (X = 1800, Y = -25) before meeting
    if (!storyState.airMet) {
        let ax = STORY_CONFIG.AIR_NPC_X;
        let ay = STORY_CONFIG.AIR_NPC_Y;
        if (!window.storyAirNpcDummy) {
            window.storyAirNpcDummy = createPlayer(-91, 'AIR', {}, 'AI', ax);
            window.storyAirNpcDummy.facingRight = false;
            window.storyAirNpcDummy.stance = 'LIGHT';
            window.storyAirNpcDummy.hp = 5;
            window.storyAirNpcDummy.maxHp = 5;
        }
        window.storyAirNpcDummy.x = ax - 15;
        window.storyAirNpcDummy.y = ay - 50;
        window.storyAirNpcDummy.onGround = true;
        window.storyAirNpcDummy.vx = Math.sin(Date.now() * 0.002) * 0.15;
        drawPlayer(window.storyAirNpcDummy);
    }

    // 2. Earth NPC on Lower Underground Tier (X = 1100, Y = 850) before meeting
    if (!storyState.earthMet) {
        let ex = STORY_CONFIG.EARTH_NPC_X;
        let ey = STORY_CONFIG.EARTH_NPC_Y;
        if (!window.storyEarthNpcDummy) {
            window.storyEarthNpcDummy = createPlayer(-92, 'EARTH', {}, 'AI', ex);
            window.storyEarthNpcDummy.facingRight = true;
            window.storyEarthNpcDummy.stance = 'LIGHT';
            window.storyEarthNpcDummy.hp = 5;
            window.storyEarthNpcDummy.maxHp = 5;
        }
        window.storyEarthNpcDummy.x = ex - 15;
        window.storyEarthNpcDummy.y = ey - 50;
        window.storyEarthNpcDummy.onGround = true;
        drawPlayer(window.storyEarthNpcDummy);
    }

    ctx.restore();
}

// Draw Ancient Gates of the Trials at X = 1850, Y = 850
function drawStoryTrialsGate(gx, floorY) {
    ctx.save();
    let runesActive = (storyState.airMet && storyState.earthMet);
    if (runesActive) {
        let portalGrad = ctx.createLinearGradient(gx, floorY - 260, gx, floorY);
        portalGrad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
        portalGrad.addColorStop(0.5, "rgba(147, 51, 234, 0.35)");
        portalGrad.addColorStop(1, "rgba(15, 23, 42, 0.15)");
        ctx.fillStyle = portalGrad;
        ctx.fillRect(gx - 4, floorY - 260, 64, 260);

        ctx.fillStyle = "#38bdf8";
        let t = Date.now() * 0.003;
        for (let i = 0; i < 4; i++) {
            let py = floorY - 40 - ((Date.now() * 0.06 + i * 55) % 200);
            let px = gx + 28 + Math.sin(t + i) * 18;
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = runesActive ? "#f59e0b" : "#475569";
    ctx.lineWidth = 2.5;
    ctx.fillRect(gx - 26, floorY - 260, 24, 260);
    ctx.strokeRect(gx - 26, floorY - 260, 24, 260);
    ctx.fillRect(gx + 58, floorY - 260, 24, 260);
    ctx.strokeRect(gx + 58, floorY - 260, 24, 260);
    ctx.fillRect(gx - 32, floorY - 280, 120, 26);
    ctx.strokeRect(gx - 32, floorY - 280, 120, 26);

    if (!storyState.inTrials && (!storyTrials || !storyTrials.trialsCleared) && storyState.nearTrialsGate && runesActive) {
        storyState._trialsGateTick = (storyState._trialsGateTick || 0) + 1;
        window._PENDING_SILKSONG_PROMPT = {
            actionId: 'down',
            word: 'войти',
            elapsed: storyState._trialsGateTick,
            delay: 30
        };
    } else {
        storyState._trialsGateTick = 0;
    }
    ctx.restore();
}

// Render single conical fir tree ("елка") with layered needle foliage tiers
function drawSingleFirTree(ctx, x, baseY, h, w, tiers, color) {
    let trunkH = Math.max(10, h * 0.16);
    let trunkW = Math.max(5, w * 0.16);

    // Trunk
    ctx.fillStyle = "#050810";
    ctx.fillRect(x - trunkW / 2, baseY - trunkH, trunkW, trunkH);

    // Needle foliage tiers from top to bottom
    ctx.fillStyle = color;
    let foliageH = h - trunkH;
    let tierH = foliageH / tiers;
    let overlap = tierH * 0.35;

    for (let i = 0; i < tiers; i++) {
        let tProgress = (i + 1) / tiers; // 0..1
        let curTierW = w * (0.35 + 0.65 * tProgress);
        let curTopY = (baseY - h) + i * (tierH - overlap * 0.4);
        let curBotY = curTopY + tierH + overlap;

        ctx.beginPath();
        // Top peak
        ctx.moveTo(x, curTopY);
        // Right side with gentle outward slope
        ctx.lineTo(x + curTierW / 2, curBotY);
        // Bottom scalloped curve
        ctx.quadraticCurveTo(x, curBotY - 3, x - curTierW / 2, curBotY);
        // Left side back to peak
        ctx.closePath();
        ctx.fill();
    }
}

// Draw Distant Forest Fir Trees ("Елки") Silhouette with 3D Depth & Horizon Mist
function drawForestFirTrees(cx, cy) {
    if (cy > 400) return; // Underground, trees are not visible

    ctx.save();
    // 1. Far Fir Trees Layer (Parallax 0.18 - giving grand distant scale)
    let farTrees = storyState.farFirTrees || [];
    let farColor = "rgba(18, 30, 46, 0.58)";
    for (let t of farTrees) {
        let screenX = t.worldX - (cx * 0.18);
        if (screenX < -60 || screenX > GAME_WIDTH + 60) continue;
        drawSingleFirTree(ctx, screenX + cx, t.baseY, t.h, t.w, t.tiers, farColor);
    }

    // 2. Distant Horizon Mountain & Forest Mist (Separates far trees from mid trees)
    let mistGrad = ctx.createLinearGradient(0, STORY_CONFIG.FLOOR - 140, 0, STORY_CONFIG.FLOOR);
    mistGrad.addColorStop(0, "rgba(20, 36, 52, 0)");
    mistGrad.addColorStop(0.4, "rgba(22, 42, 58, 0.25)");
    mistGrad.addColorStop(1, "rgba(12, 22, 32, 0.55)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(cx - 20, STORY_CONFIG.FLOOR - 140, GAME_WIDTH + 40, 140);

    // 3. Mid Fir Trees Layer (Parallax 0.38 - closer evergreen ridgeline)
    let midTrees = storyState.midFirTrees || [];
    let midColor = "rgba(9, 15, 24, 0.88)";
    for (let t of midTrees) {
        let screenX = t.worldX - (cx * 0.38);
        if (screenX < -80 || screenX > GAME_WIDTH + 80) continue;
        drawSingleFirTree(ctx, screenX + cx, t.baseY, t.h, t.w, t.tiers, midColor);
    }
    ctx.restore();
}

// Backward-compatible alias
function drawForestTrees(cx) {
    drawForestFirTrees(cx, typeof camY !== 'undefined' ? camY : 0);
}

// ==========================================
// 1. AMBIENT GROUND MIST (Silksong Rolling Atmospheric Fog)
// ==========================================
function drawStoryGroundMist(cx, cy) {
    let vLeft = cx - 40;
    let vRight = cx + GAME_WIDTH + 40;
    let t = Date.now() * 0.001;

    ctx.save();

    // A. Forest Surface Mist (Floor 1: Y = 350, between X = -300..3850)
    if (cy <= 380 && cy >= -150) {
        let mistBaseY = STORY_CONFIG.FLOOR; // 350
        let mistH = 65;
        let startX = Math.max(-300, vLeft);
        let endX = Math.min(3850, vRight);

        if (startX < endX) {
            let grad = ctx.createLinearGradient(0, mistBaseY, 0, mistBaseY - mistH);
            grad.addColorStop(0, "rgba(14, 26, 42, 0.28)");
            grad.addColorStop(0.5, "rgba(22, 44, 68, 0.15)");
            grad.addColorStop(1, "rgba(30, 60, 90, 0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(startX, mistBaseY + 6);

            let step = 35;
            for (let x = startX; x <= endX; x += step) {
                let wave = Math.sin(x * 0.012 + t * 0.7) * 8 + Math.cos(x * 0.025 - t * 0.5) * 5;
                ctx.lineTo(x, mistBaseY - mistH + wave);
            }
            ctx.lineTo(endX, mistBaseY - mistH);
            ctx.lineTo(endX, mistBaseY + 6);
            ctx.closePath();
            ctx.fill();
        }
    }

    // B. Sacred Pond Vapors (X = 3850..4500, Y = 445..470)
    if (cy <= 480 && cy >= 100 && vRight >= 3850 && vLeft <= 4500) {
        let pondX1 = Math.max(3850, vLeft);
        let pondX2 = Math.min(4500, vRight);
        let pondY = 445;
        let pGrad = ctx.createLinearGradient(0, pondY + 10, 0, pondY - 45);
        pGrad.addColorStop(0, "rgba(34, 211, 238, 0.20)");
        pGrad.addColorStop(0.6, "rgba(56, 189, 248, 0.08)");
        pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(pondX1, pondY + 10);
        for (let x = pondX1; x <= pondX2; x += 30) {
            let w = Math.sin(x * 0.02 + t * 1.1) * 6 + Math.sin(x * 0.045 - t * 0.9) * 4;
            ctx.lineTo(x, pondY - 40 + w);
        }
        ctx.lineTo(pondX2, pondY + 10);
        ctx.closePath();
        ctx.fill();
    }

    // C. Floor 3 Subterranean Mist (Y = 850, X = -400..2440)
    if (cy >= 450 && cy <= 890 && vRight >= -400 && vLeft <= 2440) {
        let lowX1 = Math.max(-400, vLeft);
        let lowX2 = Math.min(2440, vRight);
        let lowY = STORY_CONFIG.LOWER_FLOOR; // 850
        let cGrad = ctx.createLinearGradient(0, lowY, 0, lowY - 55);
        cGrad.addColorStop(0, "rgba(45, 20, 65, 0.22)");
        cGrad.addColorStop(0.5, "rgba(65, 30, 95, 0.10)");
        cGrad.addColorStop(1, "rgba(80, 40, 120, 0)");

        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.moveTo(lowX1, lowY + 4);
        for (let x = lowX1; x <= lowX2; x += 35) {
            let w = Math.sin(x * 0.015 - t * 0.6) * 7 + Math.cos(x * 0.03 + t * 0.4) * 4;
            ctx.lineTo(x, lowY - 50 + w);
        }
        ctx.lineTo(lowX2, lowY + 4);
        ctx.closePath();
        ctx.fill();
    }

    // D. Deep Caverns Slate Mist (Y = 1400 and Y = 1950)
    if (cy >= 950) {
        let caveFloors = [1400, 1950];
        for (let fy of caveFloors) {
            if (cy <= fy + 50 && cy >= fy - 450) {
                let cLeft = Math.max(1050, vLeft);
                let cRight = Math.min(2450, vRight);
                if (cLeft < cRight) {
                    let dGrad = ctx.createLinearGradient(0, fy, 0, fy - 45);
                    dGrad.addColorStop(0, "rgba(15, 23, 42, 0.26)");
                    dGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
                    ctx.fillStyle = dGrad;
                    ctx.beginPath();
                    ctx.moveTo(cLeft, fy + 4);
                    for (let x = cLeft; x <= cRight; x += 40) {
                        let w = Math.sin(x * 0.018 + t * 0.5) * 5;
                        ctx.lineTo(x, fy - 40 + w);
                    }
                    ctx.lineTo(cRight, fy + 4);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
    }

    ctx.restore();
}

// ==========================================
// 2. AMBIENT BIOLUMINESCENT PARTICLES (Spores & Fireflies)
// ==========================================
function drawStoryAmbientParticles(cx, cy) {
    if (!storyState.ambientSpores || storyState.ambientSpores.length === 0) return;

    let vLeft = cx - 20;
    let vRight = cx + GAME_WIDTH + 20;
    let vTop = cy - 20;
    let vBottom = cy + GAME_HEIGHT + 20;
    let now = Date.now();

    ctx.save();
    for (let sp of storyState.ambientSpores) {
        if (sp.worldX < vLeft || sp.worldX > vRight || sp.worldY < vTop || sp.worldY > vBottom) continue;

        let pulse = Math.sin(now * 0.003 + sp.pulsePhase) * 0.35 + 0.65;
        let r = sp.r;
        let x = sp.worldX;
        let y = sp.worldY;

        let haloColor, coreColor;
        switch (sp.type) {
            case 'FIREFLY':
                haloColor = `rgba(245, 158, 11, ${0.45 * pulse})`;
                coreColor = "#fef08a";
                r *= 1.15;
                break;
            case 'WATER':
                haloColor = `rgba(34, 211, 238, ${0.40 * pulse})`;
                coreColor = "#cffafe";
                break;
            case 'CAVERN':
            case 'DEEP_CAVERN':
                haloColor = `rgba(192, 132, 252, ${0.38 * pulse})`;
                coreColor = "#f5d0fe";
                break;
            case 'FOREST':
            default:
                haloColor = `rgba(74, 222, 128, ${0.35 * pulse})`;
                coreColor = "#bbf7d0";
                break;
        }

        // Outer soft glow halo
        ctx.beginPath();
        ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = haloColor;
        ctx.fill();

        // Inner bright spore core
        ctx.beginPath();
        ctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = coreColor;
        ctx.fill();
    }
    ctx.restore();
}

// ==========================================
// 3. CINEMATIC FOREGROUND PARALLAX (Pine Boughs, Weeping Lichens & Stalactites)
// ==========================================
function drawStoryForeground(cx, cy) {
    ctx.save();

    let fgParallaxX = -((cx * 0.14) % 360);
    let now = Date.now();

    if (cy < 500) {
        // --- SURFACE FOREST FOREGROUND: Silksong Corner Pine Boughs & Weeping Lichens ---
        let branchColor = "#04070c";
        let foliageColor = "#080e15";
        let mossHighlight = "rgba(22, 101, 52, 0.45)";

        // 1. TOP-LEFT CORNER PINE BOUGH (Sweeps inward from top left)
        ctx.save();
        ctx.translate(fgParallaxX * 0.45, 0);

        // Main sweeping branch
        ctx.beginPath();
        ctx.moveTo(-30, -15);
        ctx.bezierCurveTo(45, 12, 130, 42, 210, 68);
        ctx.bezierCurveTo(150, 48, 70, 20, -30, 5);
        ctx.closePath();
        ctx.fillStyle = branchColor;
        ctx.fill();

        // Evergreen pine needle fans along top-left branch
        let needleFansTL = [
            { x: 35,  y: 16, r: 38, rot: 0.35 },
            { x: 95,  y: 35, r: 34, rot: 0.50 },
            { x: 155, y: 53, r: 30, rot: 0.65 },
            { x: 210, y: 68, r: 24, rot: 0.85 }
        ];
        for (let fan of needleFansTL) {
            ctx.fillStyle = foliageColor;
            ctx.beginPath();
            ctx.arc(fan.x, fan.y, fan.r, fan.rot - 0.7, fan.rot + 0.7);
            ctx.lineTo(fan.x, fan.y);
            ctx.closePath();
            ctx.fill();

            // Moss tint on top edge
            ctx.strokeStyle = mossHighlight;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(fan.x, fan.y, fan.r * 0.95, fan.rot - 0.45, fan.rot + 0.2);
            ctx.stroke();
        }

        // Weeping moss lichen tendrils swaying softly from top-left bough
        let tendrilsTL = [
            { x: 65,  baseY: 28, len: 45, speed: 0.0012, phase: 0.2 },
            { x: 120, baseY: 44, len: 58, speed: 0.0010, phase: 1.4 },
            { x: 175, baseY: 58, len: 38, speed: 0.0014, phase: 2.8 }
        ];
        for (let td of tendrilsTL) {
            let sway = Math.sin(now * td.speed + td.phase) * 5;
            ctx.strokeStyle = "rgba(10, 24, 20, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(td.x, td.baseY);
            ctx.quadraticCurveTo(td.x + sway * 0.5, td.baseY + td.len * 0.5, td.x + sway, td.baseY + td.len);
            ctx.stroke();

            // Lichen tip drop
            ctx.fillStyle = "rgba(34, 197, 94, 0.4)";
            ctx.beginPath();
            ctx.arc(td.x + sway, td.baseY + td.len, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 2. TOP-RIGHT CORNER PINE BOUGH (Sweeps inward from top right)
        ctx.save();
        ctx.translate(GAME_WIDTH + fgParallaxX * 0.45, 0);

        // Main sweeping branch from right
        ctx.beginPath();
        ctx.moveTo(30, -15);
        ctx.bezierCurveTo(-45, 10, -120, 36, -195, 60);
        ctx.bezierCurveTo(-135, 42, -65, 18, 30, 5);
        ctx.closePath();
        ctx.fillStyle = branchColor;
        ctx.fill();

        // Needle fans
        let needleFansTR = [
            { x: -35,  y: 14, r: 36, rot: Math.PI - 0.35 },
            { x: -90,  y: 30, r: 32, rot: Math.PI - 0.50 },
            { x: -145, y: 48, r: 28, rot: Math.PI - 0.65 },
            { x: -195, y: 60, r: 22, rot: Math.PI - 0.80 }
        ];
        for (let fan of needleFansTR) {
            ctx.fillStyle = foliageColor;
            ctx.beginPath();
            ctx.arc(fan.x, fan.y, fan.r, fan.rot - 0.7, fan.rot + 0.7);
            ctx.lineTo(fan.x, fan.y);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = mossHighlight;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(fan.x, fan.y, fan.r * 0.95, fan.rot - 0.2, fan.rot + 0.45);
            ctx.stroke();
        }

        // Weeping moss tendrils on right
        let tendrilsTR = [
            { x: -60,  baseY: 24, len: 42, speed: 0.0011, phase: 0.8 },
            { x: -115, baseY: 38, len: 52, speed: 0.0013, phase: 2.1 },
            { x: -165, baseY: 52, len: 34, speed: 0.0009, phase: 3.5 }
        ];
        for (let td of tendrilsTR) {
            let sway = Math.sin(now * td.speed + td.phase) * 5;
            ctx.strokeStyle = "rgba(10, 24, 20, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(td.x, td.baseY);
            ctx.quadraticCurveTo(td.x + sway * 0.5, td.baseY + td.len * 0.5, td.x + sway, td.baseY + td.len);
            ctx.stroke();

            ctx.fillStyle = "rgba(34, 197, 94, 0.4)";
            ctx.beginPath();
            ctx.arc(td.x + sway, td.baseY + td.len, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 3. SUBTLE TOP-EDGE VINE CANOPY (Very short, 15-20px down from top, frames screen cinema-style)
        ctx.save();
        let topVines = [
            { relX: 0.32, len: 18, phase: 0.5 },
            { relX: 0.48, len: 24, phase: 1.8 },
            { relX: 0.64, len: 20, phase: 3.1 }
        ];
        for (let tv of topVines) {
            let vx = GAME_WIDTH * tv.relX + (fgParallaxX * 0.3);
            let sway = Math.sin(now * 0.0012 + tv.phase) * 3;
            ctx.strokeStyle = "rgba(6, 14, 18, 0.75)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(vx, 0);
            ctx.quadraticCurveTo(vx + sway * 0.5, tv.len * 0.6, vx + sway, tv.len);
            ctx.stroke();

            ctx.fillStyle = "rgba(22, 101, 52, 0.5)";
            ctx.beginPath();
            ctx.arc(vx + sway, tv.len, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    ctx.restore();
}

// Draw Guardian Vine Barrier blocking path to Bench 1 (X = 3380, Y = -25..350)
function drawStoryGuardianVineBarrier() {
    let bx = 3380;
    let topY = STORY_CONFIG.UPPER_FLOOR; // -25
    let botY = STORY_CONFIG.FLOOR; // 350
    let fullH = botY - topY; // 375
    let halfH = fullH / 2; // 187.5
    let prog = storyState.guardianVineProgress || 0;

    ctx.save();

    // 1. Draw Retraction Leaves & Moss Particles
    if (storyState.guardianVineParticles && storyState.guardianVineParticles.length > 0) {
        for (let pt of storyState.guardianVineParticles) {
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = Math.max(0, pt.alpha);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (prog >= 1.0) {
        // Fully retracted: draw subtle ancient mossy roots clinging harmlessly to ceiling and floor
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.moveTo(bx - 10, topY);
        ctx.quadraticCurveTo(bx + 16, topY + 28, bx + 42, topY);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(bx - 10, botY);
        ctx.quadraticCurveTo(bx + 16, botY - 26, bx + 42, botY);
        ctx.fill();
        ctx.restore();
        return;
    }

    // While closed or retracting:
    let curTopLen = halfH * (1 - prog);
    let curTopEndY = topY + curTopLen;

    let curBotLen = halfH * (1 - prog);
    let curBotStartY = botY - curBotLen;

    // Vine tendril stalks (4 interwoven twisting strands)
    let strandOffsets = [-8, 0, 10, 20];
    for (let s = 0; s < strandOffsets.length; s++) {
        let ox = bx + strandOffsets[s];

        // TOP STRAND
        if (curTopLen > 5) {
            ctx.strokeStyle = (s % 2 === 0) ? "#14532d" : "#0f291e";
            ctx.lineWidth = 6 + (s % 3);
            ctx.beginPath();
            ctx.moveTo(ox, topY);
            let ctrlX = ox + Math.sin(s * 1.5) * 14;
            ctx.quadraticCurveTo(ctrlX, (topY + curTopEndY) / 2, ox + Math.sin(s * 2.2) * 8, curTopEndY);
            ctx.stroke();

            // Emerald moss highlight
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Curled spiral tip when retracting
            if (prog > 0.05) {
                ctx.fillStyle = "#86efac";
                ctx.beginPath();
                ctx.arc(ox + Math.sin(s * 2.2) * 8, curTopEndY - 2, 4.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // BOTTOM STRAND
        if (curBotLen > 5) {
            ctx.strokeStyle = (s % 2 === 0) ? "#0f291e" : "#14532d";
            ctx.lineWidth = 6 + (s % 3);
            ctx.beginPath();
            ctx.moveTo(ox, botY);
            let ctrlX = ox - Math.sin(s * 1.5) * 14;
            ctx.quadraticCurveTo(ctrlX, (botY + curBotStartY) / 2, ox - Math.sin(s * 2.2) * 8, curBotStartY);
            ctx.stroke();

            // Emerald moss highlight
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Curled spiral tip when retracting
            if (prog > 0.05) {
                ctx.fillStyle = "#86efac";
                ctx.beginPath();
                ctx.arc(ox - Math.sin(s * 2.2) * 8, curBotStartY + 2, 4.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // Foliage clusters along the barrier
    ctx.fillStyle = "#15803d";
    let leafStep = 32;
    for (let ly = topY + 15; ly < curTopEndY - 10; ly += leafStep) {
        ctx.beginPath();
        ctx.ellipse(bx + 16 + Math.sin(ly * 0.1) * 12, ly, 7, 4, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }
    for (let ly = curBotStartY + 10; ly < botY - 15; ly += leafStep) {
        ctx.beginPath();
        ctx.ellipse(bx + 16 - Math.sin(ly * 0.1) * 12, ly, 7, 4, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Glowing guardian thorny barrier aura when closed
    if (prog === 0 && !storyState.guardianDefeated) {
        let pulse = Math.sin(Date.now() * 0.005) * 0.15 + 0.25;
        ctx.fillStyle = `rgba(34, 197, 94, ${pulse * 0.35})`;
        ctx.fillRect(bx - 12, topY, 56, fullH);
    }

    ctx.restore();
}

// Draw Catacombs Ancient Sealed Gate (Blocks Shaft 1 at X = 1960..2440, Y = 840 until Trials cleared!)
// Draw Catacombs Shaft 1 Entrance (X = 1960..2440, Y = 850)
function drawStoryCatacombsGate() {
    let gx = 1960;
    let gy = STORY_CONFIG.LOWER_FLOOR;
    let gw = 480;
    let gh = 65;

    // До получения Голубой Силы: "там просто пол, без ничего"
    if (!storyState.bluePowerUnlocked) {
        ctx.save();
        // Ровная основа каменного пола
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 3;
        ctx.strokeRect(gx, gy, gw, gh);

        // Сплошной слой сочного зеленого мха
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(gx, gy, gw, 5);

        // Травинки на полу, плавно сливающиеся с окружением
        for (let x = gx + 10; x < gx + gw - 10; x += 24) {
            ctx.beginPath();
            ctx.moveTo(x, gy);
            ctx.lineTo(x + 3, gy - 6);
            ctx.lineTo(x + 6, gy);
            ctx.fillStyle = "#22c55e";
            ctx.fill();
        }
        ctx.restore();
        return;
    }

    // После получения Голубой Силы: открытый спуск в катакомбы (Шахта 1)
    ctx.save();
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    // Левый откос открытого прохода
    ctx.fillRect(gx - 20, gy, 35, 30);
    ctx.strokeRect(gx - 20, gy, 35, 30);
    // Правый откос открытого прохода
    ctx.fillRect(gx + gw - 15, gy, 35, 30);
    ctx.strokeRect(gx + gw - 15, gy, 35, 30);

    // Мягкое небесно-голубое свечение открытой силы
    let glow = Math.sin(Date.now() * 0.003) * 0.2 + 0.8;
    ctx.fillStyle = `rgba(56, 189, 248, ${glow * 0.9})`;
    ctx.font = "bold 11.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ ПУТЬ В КАТАКОМБЫ ОТКРЫТ ↓", gx + gw / 2, gy - 12);
    ctx.restore();
}

// Draw Water lying down on grass
function drawLyingWaterPlayer(px, floorY) {
    ctx.save();
    ctx.translate(px, floorY - 14);
    ctx.fillStyle = "#2255cc";
    ctx.beginPath();
    ctx.roundRect(0, 0, 48, 14, 6);
    ctx.fill();

    ctx.fillStyle = "#00e5ff";
    ctx.beginPath();
    ctx.arc(6, 7, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// Draw ALL unlocked party members sitting together on the wooden bench by the campfire!
function drawSittingPartyOnBench(bx, floorY) {
    let count = players.length;
    for (let idx = 0; idx < count; idx++) {
        let pl = players[idx];
        if (!pl) continue;
        let offsetX = (count === 1) ? -10 : (-26 + idx * 22);
        if (pl.type === 'WATER') {
            drawSittingWaterPlayer(bx + offsetX + 10, floorY, pl.stance);
        } else {
            drawSittingCompanionOnBench(bx + offsetX, floorY, pl.type);
        }
    }
}

function drawSittingCompanionOnBench(sitX, floorY, heroType) {
    ctx.save();
    let breathe = Math.sin(Date.now() * 0.003 + (heroType === 'AIR' ? 1 : 2)) * 1.2;
    let sitY = floorY - 24;
    let isAir = (heroType === 'AIR');
    let cloakColor = isAir ? "#64748b" : "#15803d";
    let headColor  = isAir ? "#f1f5f9" : "#4ade80";
    let trimColor  = isAir ? "#38bdf8" : "#86efac";

    ctx.fillStyle = cloakColor;
    ctx.beginPath();
    ctx.roundRect(sitX - 9, sitY - 20 + breathe, 22, 20, [7, 7, 4, 4]);
    ctx.fill();

    ctx.fillStyle = headColor;
    ctx.shadowColor = trimColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(sitX + 2, sitY - 26 + breathe, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// Draw Water sitting comfortably on the wooden bench by the campfire
function drawSittingWaterPlayer(bx, floorY, stance) {
    ctx.save();
    let isDemon = (stance === 'DEMON');
    let breathe = Math.sin(Date.now() * 0.003) * 1.2;
    let sitX = bx - 10;
    let sitY = floorY - 24;

    let firePulse = 0.5 + 0.3 * Math.sin(Date.now() * 0.009);
    let fireGlow = ctx.createRadialGradient(sitX + 15, sitY - 10, 4, sitX + 15, sitY - 10, 36);
    fireGlow.addColorStop(0, `rgba(245, 158, 11, ${firePulse * 0.45})`);
    fireGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(sitX + 15, sitY - 10, 36, 0, Math.PI * 2);
    ctx.fill();

    let cloakColor = isDemon ? "#25003b" : "#2255cc";
    let trimColor = isDemon ? "#c084fc" : "#00ffff";
    let bodyColor = isDemon ? "#3a0055" : "#00e5ff";

    ctx.fillStyle = cloakColor;
    ctx.beginPath();
    ctx.roundRect(sitX - 10, sitY - 20 + breathe, 26, 20, [8, 8, 4, 4]);
    ctx.fill();

    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sitX - 8, sitY + breathe);
    ctx.lineTo(sitX + 14, sitY + breathe);
    ctx.stroke();

    ctx.fillStyle = isDemon ? "#1a0026" : "#172554";
    ctx.beginPath();
    ctx.roundRect(sitX + 2, sitY + 2, 7, 10, 3);
    ctx.roundRect(sitX + 9, sitY + 2, 7, 10, 3);
    ctx.fill();

    ctx.fillStyle = bodyColor;
    ctx.shadowColor = trimColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(sitX + 6, sitY - 26 + breathe, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(sitX + 1, sitY - 32 + breathe);
    ctx.lineTo(sitX + 8, sitY - 37 + breathe);
    ctx.lineTo(sitX + 12, sitY - 29 + breathe);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isDemon ? "#f3e8ff" : "#ffffff";
    ctx.beginPath();
    ctx.ellipse(sitX + 9, sitY - 26 + breathe, 2, 1, 0.2, 0, Math.PI * 2);
    ctx.fill();

    if (isDemon) {
        ctx.strokeStyle = "rgba(192, 132, 252, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sitX + 3, sitY - 34 + breathe);
        ctx.lineTo(sitX, sitY - 41 + breathe);
        ctx.moveTo(sitX + 9, sitY - 34 + breathe);
        ctx.lineTo(sitX + 12, sitY - 42 + breathe);
        ctx.stroke();
    }

    ctx.restore();
}

// Draw Ancient Altar
function drawStoryAltar(ax) {
    ctx.save();
    let floorY = STORY_CONFIG.FLOOR;

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ax - 40, floorY - 14, 80, 14, 3);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(ax - 28, floorY - 32, 56, 18, 4);
    ctx.fill();
    ctx.stroke();

    if (storyState.altarActive) {
        let t = Date.now() * 0.004;
        let isWindup = (storyState.step === 'LIGHTNING_WINDUP');
        let pulse = isWindup ? (0.85 + 0.45 * Math.sin(Date.now() * 0.04)) : (0.5 + 0.3 * Math.sin(t));
        let glowRadius = isWindup ? 110 : 75;
        let grad = ctx.createRadialGradient(ax, floorY - 55, 6, ax, floorY - 55, glowRadius);
        grad.addColorStop(0, `rgba(216, 180, 254, ${pulse * 0.95})`);
        grad.addColorStop(0.5, `rgba(168, 85, 247, ${pulse * 0.5})`);
        grad.addColorStop(1, "rgba(88, 28, 135, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ax, floorY - 55, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        let relicY = floorY - 55 + (isWindup ? (Math.random() * 4 - 2) : (Math.sin(t * 1.5) * 6));
        ctx.fillStyle = isWindup ? "#f3e8ff" : "#c084fc";
        ctx.shadowColor = "#d8b4fe";
        ctx.shadowBlur = isWindup ? 30 : 18;
        ctx.beginPath();
        ctx.moveTo(ax, relicY - 14);
        ctx.lineTo(ax + 10, relicY);
        ctx.lineTo(ax, relicY + 14);
        ctx.lineTo(ax - 10, relicY);
        ctx.closePath();
        ctx.fill();

        if (isWindup) {
            ctx.strokeStyle = "rgba(233, 213, 255, 0.8)";
            ctx.lineWidth = 1.5;
            for (let s = 0; s < 3; s++) {
                let sx = ax + (Math.random() - 0.5) * 40;
                let sy = relicY + (Math.random() - 0.5) * 35;
                ctx.beginPath();
                ctx.moveTo(ax, relicY);
                ctx.lineTo(sx, sy);
                ctx.stroke();
            }
        }
    } else {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(ax, floorY - 40, 8, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// Draw Violet Lightning Strike
function drawVioletLightning(targetX) {
    ctx.save();
    let startY = 0;
    let endY = STORY_CONFIG.FLOOR;
    let curX = targetX + (Math.random() * 20 - 10);

    ctx.strokeStyle = "rgba(192, 132, 252, 0.45)";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(curX, startY);
    for (let y = startY; y < endY; y += 30) {
        curX += (Math.random() - 0.5) * 35;
        ctx.lineTo(curX, y);
    }
    ctx.lineTo(targetX, endY);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.shadowColor = "#c084fc";
    ctx.shadowBlur = 25;
    ctx.stroke();
    ctx.restore();
}

// Draw Water Guardian Mini-Boss (Unique, majestic elemental titan appearance)
function drawStoryGuardianObj(g) {
    if (!ctx) return;
    ctx.save();
    let gx = g.x;
    let gy = g.y;
    let gh = g.h || 72;
    let gw = g.w || 46;
    let feetY = gy + gh;
    let dir = g.facingRight ? 1 : -1;
    let now = Date.now();
    let t = now * 0.003;

    // 1. Water Ripple & Fluid Ground Aura
    ctx.save();
    let auraGrad = ctx.createRadialGradient(gx, feetY - 2, 4, gx, feetY - 2, 42);
    auraGrad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
    auraGrad.addColorStop(0.5, "rgba(2, 132, 199, 0.25)");
    auraGrad.addColorStop(1, "rgba(2, 132, 199, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(gx, feetY - 2, 44 + Math.sin(t * 1.5) * 3, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Small water ripples expanding
    let ripR = ((now * 0.04) % 36);
    let ripAlpha = Math.max(0, 1 - ripR / 36) * 0.5;
    ctx.strokeStyle = `rgba(56, 189, 248, ${ripAlpha})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(gx, feetY - 2, ripR, ripR * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 2. Flowing Elemental Water Cloak / Tendrils (waves behind body)
    ctx.save();
    let cloakGrad = ctx.createLinearGradient(gx, gy + 18, gx, feetY);
    cloakGrad.addColorStop(0, "rgba(14, 165, 233, 0.85)");
    cloakGrad.addColorStop(0.5, "rgba(3, 105, 161, 0.65)");
    cloakGrad.addColorStop(1, "rgba(2, 132, 199, 0.2)");
    ctx.fillStyle = cloakGrad;

    let waveOffset1 = Math.sin(t * 2.2) * 8;
    let waveOffset2 = Math.cos(t * 1.8) * 10;
    ctx.beginPath();
    let cAnchorX = gx - dir * 10;
    let cAnchorY = gy + 22;
    ctx.moveTo(cAnchorX, cAnchorY);
    ctx.quadraticCurveTo(cAnchorX - dir * 26 + waveOffset1, gy + 45, cAnchorX - dir * 32 + waveOffset2, feetY);
    ctx.lineTo(cAnchorX - dir * 14 + waveOffset2 * 0.5, feetY);
    ctx.quadraticCurveTo(cAnchorX - dir * 8 + waveOffset1 * 0.5, gy + 45, cAnchorX + dir * 6, cAnchorY + 6);
    ctx.closePath();
    ctx.fill();

    // Ethereal water cape highlights
    ctx.strokeStyle = "rgba(186, 230, 253, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cAnchorX, cAnchorY);
    ctx.quadraticCurveTo(cAnchorX - dir * 26 + waveOffset1, gy + 45, cAnchorX - dir * 32 + waveOffset2, feetY);
    ctx.stroke();
    ctx.restore();

    // 3. Heavy Oceanic Armored Legs & Greaves
    ctx.save();
    ctx.fillStyle = "#0c4a6e";
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2;

    // Left leg
    ctx.beginPath();
    ctx.roundRect(gx - 16, gy + 45, 12, 27, 4);
    ctx.fill();
    ctx.stroke();
    // Right leg
    ctx.beginPath();
    ctx.roundRect(gx + 4, gy + 45, 12, 27, 4);
    ctx.fill();
    ctx.stroke();

    // Spiked armored greaves / boots
    ctx.fillStyle = "#075985";
    ctx.fillRect(gx - 18, feetY - 8, 16, 8);
    ctx.fillRect(gx + 2, feetY - 8, 16, 8);
    // Cyan knee runes
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(gx - 14, gy + 48, 8, 3);
    ctx.fillRect(gx + 6, gy + 48, 8, 3);
    ctx.restore();

    // 4. Massive Knightly Chestplate & Luminous Water Core
    ctx.save();
    let bodyGrad = ctx.createLinearGradient(gx - 20, gy + 16, gx + 20, gy + 46);
    bodyGrad.addColorStop(0, "#082f49");
    bodyGrad.addColorStop(0.5, "#0369a1");
    bodyGrad.addColorStop(1, "#075985");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(gx - 20, gy + 16, 40, 32, 6);
    ctx.fill();
    ctx.stroke();

    // Armored belt
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(gx - 18, gy + 42, 36, 6);
    ctx.strokeStyle = "#38bdf8";
    ctx.strokeRect(gx - 18, gy + 42, 36, 6);

    // Glowing Central Water Droplet Core (Heart)
    let coreGrad = ctx.createRadialGradient(gx, gy + 28, 1, gx, gy + 28, 9);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.4, "#38bdf8");
    coreGrad.addColorStop(1, "rgba(2, 132, 199, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(gx, gy + 28, 8, 0, Math.PI * 2);
    ctx.fill();

    // Water core droplet symbol
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.moveTo(gx, gy + 23);
    ctx.quadraticCurveTo(gx + 5, gy + 28, gx, gy + 32);
    ctx.quadraticCurveTo(gx - 5, gy + 28, gx, gy + 23);
    ctx.fill();
    ctx.restore();

    // 5. Crystalline Spiked Pauldrons (Shoulders)
    ctx.save();
    ctx.fillStyle = "#075985";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    // Back shoulder
    let sBackX = gx - dir * 18;
    ctx.beginPath();
    ctx.moveTo(sBackX, gy + 20);
    ctx.lineTo(sBackX - dir * 10, gy + 10);
    ctx.lineTo(sBackX, gy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front shoulder
    let sFrontX = gx + dir * 18;
    ctx.beginPath();
    ctx.moveTo(sFrontX, gy + 20);
    ctx.lineTo(sFrontX + dir * 12, gy + 8);
    ctx.lineTo(sFrontX, gy + 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Water Elemental Helm & Magnificent Antler-like Water Horns
    ctx.save();
    let helmX = gx;
    let helmY = gy + 10;

    // Horns (4 grand curved fluid ice-horns sweeping back and up!)
    let hornGrad = ctx.createLinearGradient(helmX, helmY, helmX - dir * 30, helmY - 30);
    hornGrad.addColorStop(0, "#0284c7");
    hornGrad.addColorStop(0.6, "#38bdf8");
    hornGrad.addColorStop(1, "#e0f2fe");
    ctx.strokeStyle = hornGrad;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    // Primary Upper Horn
    ctx.beginPath();
    ctx.moveTo(helmX - dir * 3, helmY - 6);
    ctx.quadraticCurveTo(helmX - dir * 16, helmY - 24, helmX - dir * 28 + Math.sin(t * 2) * 2, helmY - 26);
    ctx.stroke();

    // Secondary Lower Horn
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(helmX - dir * 6, helmY);
    ctx.quadraticCurveTo(helmX - dir * 20, helmY - 10, helmX - dir * 26 + Math.cos(t * 2) * 2, helmY - 14);
    ctx.stroke();

    // Front Crest Horn
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(helmX + dir * 6, helmY - 8);
    ctx.quadraticCurveTo(helmX + dir * 4, helmY - 18, helmX - dir * 12, helmY - 22);
    ctx.stroke();

    // Helm skull base
    ctx.fillStyle = "#0c4a6e";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(helmX, helmY, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Horizontal Visor Slit
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(helmX - 9 + dir * 2, helmY - 2, 14, 5);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 12;
    ctx.fillRect(helmX - 7 + dir * 3, helmY - 1, 10, 3);
    // Ethereal eye light beam trail
    ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(helmX + dir * 6, helmY);
    ctx.lineTo(helmX + dir * 18, helmY - 2 + Math.sin(t * 3) * 1.5);
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (typeof window.drawSantaHat === 'function') {
        window.drawSantaHat(ctx, helmX, helmY - 9, { facingRight: dir > 0, scale: 1.05 });
    }
    ctx.restore();

    // 7. Ancient Crystalline Water Glaive / Great Halberd
    ctx.save();
    let wX = gx + dir * 22;
    let wY = gy + 28;
    let isAttacking = (g.state === 'SLASH' || g.state === 'SLASH_WARN');

    if (g.state === 'SLASH_WARN') {
        // Windup telegraph: bright cyan rotating aura and water ring
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        let arcStart = dir > 0 ? -1.0 : Math.PI - 0.4;
        let arcEnd = dir > 0 ? 0.4 : Math.PI + 1.0;
        ctx.arc(gx, gy + 32, 60, arcStart, arcEnd);
        ctx.stroke();

        ctx.fillStyle = "rgba(56, 189, 248, 0.15)";
        ctx.beginPath();
        ctx.moveTo(gx, gy + 32);
        ctx.arc(gx, gy + 32, 60, arcStart, arcEnd);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // Halberd Shaft
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (g.state === 'SLASH') {
        ctx.moveTo(wX - dir * 10, wY + 28);
        ctx.lineTo(wX + dir * 32, wY - 28);
    } else {
        ctx.moveTo(wX, wY + 36);
        ctx.lineTo(wX, wY - 42);
    }
    ctx.stroke();

    // Halberd Crescent Water Blade
    let tipX = (g.state === 'SLASH') ? (wX + dir * 32) : wX;
    let tipY = (g.state === 'SLASH') ? (wY - 28) : (wY - 42);

    let bGrad = ctx.createRadialGradient(tipX, tipY, 4, tipX, tipY, 32);
    bGrad.addColorStop(0, "#ffffff");
    bGrad.addColorStop(0.35, "#38bdf8");
    bGrad.addColorStop(0.75, "#0284c7");
    bGrad.addColorStop(1, "rgba(2, 132, 199, 0)");

    ctx.fillStyle = bGrad;
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = isAttacking ? 22 : 10;

    ctx.beginPath();
    ctx.moveTo(tipX, tipY - 22);
    ctx.quadraticCurveTo(tipX + dir * 26, tipY, tipX, tipY + 18);
    ctx.quadraticCurveTo(tipX + dir * 8, tipY, tipX, tipY - 22);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Dynamic water slash wave particle arc when slashing!
    if (g.state === 'SLASH') {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(gx, gy + 30, 56, dir > 0 ? -0.8 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.8);
        ctx.stroke();
    }
    ctx.restore();

    // 8. Hit Flash Effect (translucent cyan-white silhouette on damage)
    if (g.hitFlash > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.roundRect(gx - gw / 2 - 4, gy - 6, gw + 8, gh + 10, 10);
        ctx.fill();
        ctx.restore();
    }

    // 9. Majestic Water Projectiles (Dual Swirling Hydro-Spheres)
    if (g.waterProjectiles) {
        for (let pr of g.waterProjectiles) {
            ctx.save();
            let prGrad = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 10);
            prGrad.addColorStop(0, "#ffffff");
            prGrad.addColorStop(0.4, "#38bdf8");
            prGrad.addColorStop(1, "rgba(2, 132, 199, 0)");
            ctx.fillStyle = prGrad;
            ctx.shadowColor = "#00ffff";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, 9, 0, Math.PI * 2);
            ctx.fill();

            // Swirling water orbit ring
            ctx.strokeStyle = "rgba(224, 242, 254, 0.8)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(pr.x, pr.y, 12, 5, t * 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    // 10. Elegant Silksong Boss Health Bar (at bottom of screen, no overhead bar!)
    if (typeof window.drawElegantSilksongBossBar === 'function' && g.hp > 0) {
        window.drawElegantSilksongBossBar(ctx, "ХРАНИТЕЛЬ ГЛУБИН", g.hp, g.maxHp, false);
    }

    // 11. Dialogue Bubble
    if (g.dialogueTimer > 0 && g.dialogue) {
        ctx.save();
        ctx.font = "bold 12px sans-serif";
        let bw = ctx.measureText(g.dialogue).width + 32;
        let bX = gx - bw / 2;
        let bY = gy - 74;

        ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.8;
        ctx.shadowColor = "#0284c7";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(bX, bY, bw, 26, 6);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = "#e0f2fe";
        ctx.textAlign = "center";
        ctx.fillText(g.dialogue, gx, bY + 17);
        ctx.restore();
    }

    ctx.restore();
}

// Draw Campfire and Resting Bench at any (bx, floorY) — supports benches WITH fire and fireless benches
function drawStoryCampfireAndBench(bx, floorY = STORY_CONFIG.FLOOR, hasFire = true) {
    ctx.save();

    // 1. Cozy Wooden Bench (weathered slate-oak when fireless in rain)
    ctx.fillStyle = hasFire ? "#78350f" : "#334155";
    ctx.strokeStyle = hasFire ? "#b45309" : "#64748b";
    ctx.lineWidth = 2;
    ctx.fillRect(bx - 42, floorY - 24, 84, 7);
    ctx.fillRect(bx - 42, floorY - 42, 84, 7);
    ctx.fillRect(bx - 38, floorY - 24, 6, 24);
    ctx.fillRect(bx + 32, floorY - 24, 6, 24);
    ctx.fillRect(bx - 38, floorY - 42, 6, 18);
    ctx.fillRect(bx + 32, floorY - 42, 6, 18);

    if (hasFire) {
        // 2. Campfire with Stones & Wood Logs
        let fx = bx + 65;
        ctx.fillStyle = "#334155";
        for (let i = -16; i <= 16; i += 8) {
            ctx.beginPath();
            ctx.arc(fx + i, floorY - 3, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(fx - 14, floorY - 2); ctx.lineTo(fx + 14, floorY - 12);
        ctx.moveTo(fx + 14, floorY - 2); ctx.lineTo(fx - 14, floorY - 12);
        ctx.stroke();

        // Fire Glow
        let firePulse = 0.6 + 0.3 * Math.sin(Date.now() * 0.008);
        let fGrad = ctx.createRadialGradient(fx, floorY - 18, 5, fx, floorY - 18, 65);
        fGrad.addColorStop(0, `rgba(245, 158, 11, ${firePulse * 0.8})`);
        fGrad.addColorStop(0.5, `rgba(239, 68, 68, ${firePulse * 0.4})`);
        fGrad.addColorStop(1, "rgba(180, 83, 9, 0)");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(fx, floorY - 18, 65, 0, Math.PI * 2);
        ctx.fill();

        // Campfire Spark Particles
        for (let spark of storyState.campfireFlames) {
            if (Math.abs(spark.y - floorY) > 120) continue;
            ctx.fillStyle = spark.color;
            ctx.beginPath();
            ctx.arc(spark.x, spark.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

// Draw Screen-Space Story Prompts and Objectives ("Таблички")
function drawStoryScreenHUD() {
    if (storyState.step === 'LIGHTNING_WINDUP' || storyState.step === 'LIGHTNING' || storyState.step.startsWith('TITLE')) return;

    // Render DEMON_EXPOSED full-screen death overlay if a non-demon witnessed Water's Demon form!
    if (storyState.step === 'DEMON_EXPOSED') {
        ctx.save();
        ctx.fillStyle = "rgba(18, 4, 28, 0.88)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = "center";
        if (storyState.exposedQuote) {
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
            ctx.fillText(storyState.exposedQuote, canvas.width / 2, canvas.height / 2 - 48);
        }
        ctx.fillStyle = "#c084fc";
        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 22;
        ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
        ctx.fillText("⚠️ ОБЛИК ДЕМОНА РАСКРЫТ ⚠️", canvas.width / 2, canvas.height / 2 - 6);

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(storyState.exposedReason || "Кто-то кроме Демона увидел истинный облик Воды!", canvas.width / 2, canvas.height / 2 + 28);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px 'Segoe UI', Arial, sans-serif";
        ctx.fillText("Раскрытие тайны равносильно гибели...", canvas.width / 2, canvas.height / 2 + 56);
        ctx.restore();
        return;
    }

    let p = players[0];
    let inTrialsCombat = !!(typeof storyTrials !== 'undefined' && storyTrials && storyTrials.active && !storyTrials.trialsCleared);
    let inTrialsGlobal = (typeof storyState !== 'undefined' && storyState.inTrials) || (typeof storyTrials !== 'undefined' && storyTrials.active);
    let getKeyLbl = (typeof window.getCleanBoundKeyLabel === 'function')
        ? window.getCleanBoundKeyLabel
        : (id => ({ attack: 'X', special: 'F', stance: 'S' }[id] || String(id).toUpperCase()));

    // 1. Post-Tetya Solid-Light Weapon Prompt (shown right after Tetya explains Energy & Blue Power!)
    let showSolidLightPrompt = !!(
        storyState.bluePowerUnlocked &&
        storyState.solidLightPromptActive &&
        (!storyDialogue || !storyDialogue.active) &&
        (!storyRitual || !storyRitual.active) &&
        storyState.step !== 'BENCH_REST'
    );
    if (showSolidLightPrompt && typeof window.drawSilksongCustomPrompt === 'function') {
        storyState.solidLightPromptTick = (storyState.solidLightPromptTick || 0) + 1;
        let kS = getKeyLbl('stance');
        let kX = getKeyLbl('attack');
        if (!storyState.solidLightWeaponSummonedOnce) {
            window.drawSilksongCustomPrompt(ctx, [
                { text: 'Оружие из твёрдого света: зажмите ' },
                { text: kS, isKey: true, color: '#38bdf8' }
            ], storyState.solidLightPromptTick, 20);
        } else {
            storyState._solidLightSheatheTick = (storyState._solidLightSheatheTick || 0) + 1;
            if (storyState._solidLightSheatheTick <= 360) {
                window.drawSilksongCustomPrompt(ctx, [
                    { text: kS, isKey: true, color: '#38bdf8' },
                    { text: '  убрать оружие (экономия энергии)' }
                ], storyState._solidLightSheatheTick, 10);
            } else {
                storyState.solidLightPromptActive = false;
            }
        }
    } else if (inTrialsCombat && storyTrials.stage === 1 && storyTrials.stageTimer < 360 && typeof window.drawSilksongActionPrompt === 'function') {
        // 2. Trials Stage 1: teach [X] attack with Trial weapon
        window.drawSilksongActionPrompt(ctx, 'attack', 'атака', storyTrials.stageTimer, 35);
    } else if (!inTrialsGlobal && typeof window.drawSilksongActionPrompt === 'function') {
        let actId = null;
        let word = null;
        let delay = 75;
        let isDemonDualPrompt = false;

        if (storyState.step === 'BENCH_REST') {
            actId = 'TAB';
            word = 'рюкзак';
            delay = 45;
        } else if (!storyState.earthMet) {
            switch (storyState.step) {
                case 'WALK_PROMPT':
                    actId = 'right';
                    word = storyState.isLyingDown ? 'встать' : 'идти';
                    delay = 65;
                    break;
                case 'JUMP_PROMPT':
                    actId = 'jump';
                    word = 'прыжок';
                    delay = 65;
                    break;
                case 'WAKE_DEMON':
                case 'GUARDIAN_FIGHT':
                    actId = 'attack';
                    word = 'удар+капелька';
                    delay = 55;
                    isDemonDualPrompt = true;
                    break;
                case 'GUARDIAN_DEFEATED':
                    actId = 'stance';
                    word = 'скрыть';
                    delay = 65;
                    break;
                case 'GO_TO_BENCH':
                    if (p && Math.abs(p.x - STORY_CONFIG.BENCH_X) < 85 && Math.abs(p.y - (STORY_CONFIG.FLOOR - 50)) < 75) {
                        actId = 'down';
                        word = 'отдых';
                        delay = 35;
                    }
                    break;
            }
        } else if (p && storyState.step !== 'BENCH_REST') {
            // Subtle bench prompt at any of the 3 campfires
            let nearB1 = Math.abs(p.x - STORY_CONFIG.BENCH_X) < 80 && Math.abs(p.y - (STORY_CONFIG.FLOOR - 50)) < 75;
            let nearB2 = Math.abs(p.x - STORY_CONFIG.BENCH_2_X) < 80 && Math.abs(p.y - (STORY_CONFIG.BENCH_2_Y - 50)) < 75;
            let nearB3 = storyState.mireArenaCleared && Math.abs(p.x - STORY_CONFIG.BENCH_3_X) < 80 && Math.abs(p.y - (STORY_CONFIG.BENCH_3_Y - 50)) < 75;
            if (nearB1 || nearB2 || nearB3) {
                actId = 'down';
                word = 'отдых';
                delay = 35;
            }
        }

        const promptKey = actId ? (actId + ':' + word) : '';
        if (promptKey) {
            if (storyState._hudPromptKey !== promptKey) {
                storyState._hudPromptKey = promptKey;
                storyState._hudPromptTick = 0;
            }
            storyState._hudPromptTick = (storyState._hudPromptTick || 0) + 1;
            if (isDemonDualPrompt && typeof window.drawSilksongCustomPrompt === 'function') {
                let kX = getKeyLbl('attack');
                let kF = getKeyLbl('special');
                window.drawSilksongCustomPrompt(ctx, [
                    { text: kX, isKey: true },
                    { text: '  удар     •     ' },
                    { text: kF, isKey: true, color: '#38bdf8' },
                    { text: '  капелька' }
                ], storyState._hudPromptTick, delay);
            } else {
                window.drawSilksongActionPrompt(ctx, actId, word, storyState._hudPromptTick, delay);
            }
        } else {
            storyState._hudPromptKey = '';
            storyState._hudPromptTick = 0;
        }
    }

    // Universal Story Dialogue & Ancient Ritual Cutscene on top of screen
    drawAncientRitual();
    drawStoryDialogue();
    if (typeof window.drawAiCinematicDialogueBar === 'function') {
        window.drawAiCinematicDialogueBar(ctx);
    }
    drawStoryLocationTitle();
    drawStoryHealAnnouncement();
}

// Click/Tap on the prompt banner during BENCH_REST or Dialogue advancing
if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', (e) => {
        if (!storyState.active) return;

        // Dismiss Heal Announcement card on tap
        if (storyState.healRitualStage === 'ANNOUNCEMENT') {
            storyState.healRitualStage = 'DONE';
            autoSaveStoryProgress();
            return;
        }

        // Advance dialogue on screen tap
        if (storyDialogue.active) {
            advanceStoryDialogue();
            return;
        }

        // Dismiss ritual black screen card on tap
        if (storyRitual.active && storyRitual.phase === 'BLACK_SCREEN' && storyRitual.blackScreenTimer > 40) {
            finishAncientRitual();
            return;
        }

        // Advance / finish Energy Scroll Ritual on tap
        if (storyState.step === 'SCROLL_RITUAL' && storyState.scrollRitual) {
            let r = storyState.scrollRitual;
            if (r.stage === 'PROMPT_ATTACK' && r.timer > 15) {
                r.stuckWeapon = true;
                r.stage = 'PROMPT_HEAL';
                r.timer = 0;
                updateStoryTouchUIVisibility();
                if (typeof playSound === 'function') {
                    playSound('slash');
                    playSound('parry');
                }
                if (typeof triggerShake === 'function') triggerShake(6, 12);
                if (typeof voidExplosions !== 'undefined') {
                    voidExplosions.push({ x: 1500, y: 848, timer: 20, isWhite: true, r: 40 });
                }
                return;
            } else if (r.stage === 'PROMPT_HEAL' && r.timer > 15) {
                r.stage = 'LIGHT_ERUPTION';
                r.timer = 0;
                flashAlpha = 1.0;
                updateStoryTouchUIVisibility();
                if (typeof playSound === 'function') {
                    playSound('lightChime');
                    playSound('absorb');
                }
                if (typeof triggerShake === 'function') triggerShake(8, 16);
                return;
            } else if (r.stage === 'ANNOUNCEMENT' && r.timer > 20) {
                finishScrollRitual();
                return;
            }
        }

        if (storyState.step !== 'BENCH_REST' || storyState.stepTimer <= 25) return;
        if (storyState.backpackOpen || storyState.heroSelectOpen) return;
        if (!canvas) return;
        let rect = canvas.getBoundingClientRect();
        let scaleX = canvas.width / rect.width;
        let scaleY = canvas.height / rect.height;
        let canvasX = (e.clientX - rect.left) * scaleX;
        let canvasY = (e.clientY - rect.top) * scaleY;

        let bannerW = Math.min(760, canvas.width - 28);
        let by = canvas.height - 42;
        let bx = canvas.width / 2 - bannerW / 2;

        if (canvasY >= by && canvasY <= by + 34) {
            // Tap on Left section (Рюкзак)
            if (canvasX >= bx && canvasX < canvas.width / 2 - 40) {
                openStoryBackpackModal();
                return;
            }
            // Tap on Center section (Отряд / Выбор героев)
            if (canvasX >= canvas.width / 2 - 40 && canvasX < canvas.width / 2 + 180) {
                openStoryHeroSelectModal();
                return;
            }
            // Tap on Right section (Меню)
            if (canvasX >= canvas.width / 2 + 180 && canvasX <= bx + bannerW + 15) {
                if (typeof returnFromStoryToMenu === 'function') {
                    returnFromStoryToMenu();
                }
                return;
            }
        }
    });
}

// ============================================================================
// --- RICH ENVIRONMENT ASSETS (FLOWERS, PLANTS, BOULDERS, SLIMES) ---
// ============================================================================
function drawStoryEnvironmentAssets() {
    if (!ctx) return;
    let now = Date.now();

    // 1. Blue Flowers along Floor 1 (Y = 350) and over pond platforms
    let flFrames = (typeof externalGameAssets !== 'undefined' && externalGameAssets.blueFlowers) ? externalGameAssets.blueFlowers : [];
    if (flFrames.length > 0) {
        let flowerCoords = [
            { x: 180, y: STORY_CONFIG.FLOOR - 32 },
            { x: 480, y: STORY_CONFIG.FLOOR - 32 },
            { x: 880, y: STORY_CONFIG.FLOOR - 32 },
            { x: 1320, y: STORY_CONFIG.FLOOR - 32 },
            { x: 1750, y: STORY_CONFIG.FLOOR - 32 },
            { x: 2280, y: STORY_CONFIG.FLOOR - 32 },
            { x: 2750, y: STORY_CONFIG.FLOOR - 32 },
            { x: 3350, y: STORY_CONFIG.FLOOR - 32 },
            { x: 3680, y: STORY_CONFIG.FLOOR - 32 },
            { x: 3980, y: 265 - 32 },
            { x: 4230, y: 165 - 32 },
            { x: 3970, y: 65 - 32 }
        ];
        flowerCoords.forEach((fc, idx) => {
            if (fc.x + 36 < camX || fc.x > camX + GAME_WIDTH) return;
            let fIdx = Math.floor(now / 120 + idx * 2) % flFrames.length;
            let img = flFrames[fIdx];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, fc.x, fc.y, 34, 34);
            }
        });
    }

    // 2. Animated Plants (Plant 1, 2, 3) along Roof / Upper Tier (Floor 2: Y = -25) and Floor 1
    let p1 = (typeof externalGameAssets !== 'undefined' && externalGameAssets.plants1) ? externalGameAssets.plants1 : [];
    let p2 = (typeof externalGameAssets !== 'undefined' && externalGameAssets.plants2) ? externalGameAssets.plants2 : [];
    let p3 = (typeof externalGameAssets !== 'undefined' && externalGameAssets.plants3) ? externalGameAssets.plants3 : [];
    let plantSpecs = [
        { frames: p1, x: 220, y: STORY_CONFIG.UPPER_FLOOR - 48, w: 46, h: 48, spd: 140 },
        { frames: p2, x: 740, y: STORY_CONFIG.UPPER_FLOOR - 50, w: 48, h: 50, spd: 130 },
        { frames: p3, x: 1380, y: STORY_CONFIG.UPPER_FLOOR - 46, w: 44, h: 46, spd: 150 },
        { frames: p1, x: 2150, y: STORY_CONFIG.UPPER_FLOOR - 48, w: 46, h: 48, spd: 140 },
        { frames: p2, x: 2890, y: STORY_CONFIG.UPPER_FLOOR - 50, w: 48, h: 50, spd: 130 },
        { frames: p3, x: 3450, y: STORY_CONFIG.UPPER_FLOOR - 46, w: 44, h: 46, spd: 150 },
        { frames: p1, x: 620, y: STORY_CONFIG.FLOOR - 44, w: 42, h: 44, spd: 130 },
        { frames: p2, x: 1560, y: STORY_CONFIG.FLOOR - 46, w: 44, h: 46, spd: 145 },
        { frames: p3, x: 3120, y: STORY_CONFIG.FLOOR - 44, w: 42, h: 44, spd: 135 }
    ];
    plantSpecs.forEach((ps, idx) => {
        if (ps.x + ps.w < camX || ps.x > camX + GAME_WIDTH) return;
        if (ps.frames && ps.frames.length > 0) {
            let fIdx = Math.floor(now / ps.spd + idx * 3) % ps.frames.length;
            let img = ps.frames[fIdx];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, ps.x, ps.y, ps.w, ps.h);
            }
        }
    });

    // 3. Animated Comp Plants in Underground Cavern & Trials Hall
    let compFrames = (typeof externalGameAssets !== 'undefined' && externalGameAssets.compPlants) ? externalGameAssets.compPlants : [];
    if (compFrames.length > 0) {
        let compCoords = [
            { x: 380, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 },
            { x: 890, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 },
            { x: 1380, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 },
            { x: 1680, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 },
            { x: 2040, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 },
            { x: 2950, y: STORY_CONFIG.LOWER_FLOOR - 52, w: 50, h: 52 }
        ];
        compCoords.forEach((cp, idx) => {
            if (cp.x + cp.w < camX || cp.x > camX + GAME_WIDTH) return;
            let fIdx = Math.floor(now / 110 + idx * 2) % compFrames.length;
            let img = compFrames[fIdx];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, cp.x, cp.y, cp.w, cp.h);
            }
        });
    }

    // 4. Cave Boulders (Floor 3 and cliff base)
    let bldrs = (typeof externalGameAssets !== 'undefined' && externalGameAssets.boulders) ? externalGameAssets.boulders : [];
    if (bldrs.length > 0) {
        let boulderCoords = [
            { imgIdx: 0, x: -440, y: STORY_CONFIG.LOWER_FLOOR - 44, w: 60, h: 44 },
            { imgIdx: 1, x: -210, y: STORY_CONFIG.LOWER_FLOOR - 40, w: 55, h: 40 },
            { imgIdx: 2, x: 240, y: STORY_CONFIG.LOWER_FLOOR - 48, w: 64, h: 48 },
            { imgIdx: 0, x: 760, y: STORY_CONFIG.LOWER_FLOOR - 42, w: 58, h: 42 },
            { imgIdx: 1, x: 1280, y: STORY_CONFIG.LOWER_FLOOR - 44, w: 60, h: 44 },
            { imgIdx: 2, x: 1720, y: STORY_CONFIG.LOWER_FLOOR - 46, w: 62, h: 46 },
            { imgIdx: 0, x: 2110, y: STORY_CONFIG.LOWER_FLOOR - 44, w: 60, h: 44 },
            { imgIdx: 1, x: 2980, y: STORY_CONFIG.LOWER_FLOOR - 44, w: 60, h: 44 }
        ];
        boulderCoords.forEach(b => {
            if (b.x + b.w < camX || b.x > camX + GAME_WIDTH) return;
            let img = bldrs[b.imgIdx];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, b.x, b.y, b.w, b.h);
            }
        });
    }

    // 5. Animated Slimes in Cavern & Pond
    let slimes = (typeof externalGameAssets !== 'undefined' && externalGameAssets.slimes) ? externalGameAssets.slimes : [];
    if (slimes.length > 0) {
        let slimeCoords = [
            { x: -90, y: STORY_CONFIG.LOWER_FLOOR - 28, w: 32, h: 28 },
            { x: 520, y: STORY_CONFIG.LOWER_FLOOR - 28, w: 32, h: 28 },
            { x: 4360, y: 445 - 28, w: 32, h: 28 }
        ];
        slimeCoords.forEach((sl, idx) => {
            if (sl.x + sl.w < camX || sl.x > camX + GAME_WIDTH) return;
            let fIdx = Math.floor(now / 120 + idx * 3) % slimes.length;
            let img = slimes[fIdx];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, sl.x, sl.y, sl.w, sl.h);
            }
        });
    }
}

// ============================================================================
// --- 4-STAGE TRIALS SYSTEM (ЗАЛ ИСПЫТАНИЙ) ---
// ============================================================================
let storyTrials = {
    active: false,
    state: 'IDLE', // 'IDLE', 'WAITING_FOR_CENTER', 'IN_STAGE'
    stage: 0, // 0 = not started, 1 = mannequins, 2 = maze, 3 = targets, 4 = demon boss, 5 = cleared
    warnings: 0, // 0..3
    stageTimer: 0,
    centerReadyTimer: 0,
    inCenterCount: 0,
    announcement: "",
    announcementTimer: 0,
    announcementColor: "#38bdf8",
    noticeText: "",
    noticeTimer: 0,
    warningRestarting: false,
    stageStartHp: {},
    // Stage 1 & 2
    mannequins: [],
    // Stage 2
    mazeWallBroken: false,
    mazeTargetHit: false,
    mazeDropGuide: null,
    // Stage 3
    targets: [],
    targetTimer: 600,
    // Stage 4
    demon: null,
    trialsCleared: false,
    particles: []
};

function showStoryTrialNotice(text) {
    storyTrials.noticeText = text;
    storyTrials.noticeTimer = 110;
}

function enterStoryTrialsViaGate() {
    if (storyTrials.active) return;
    playSound('lightChime');
    playSound('parry');
    triggerShake(6, 12);
    flashAlpha = 0.6;

    // Teleport party into the expanded arena chamber (X = 4800..6300, Y = 470..870)
    if (players[0]) {
        players[0].x = 4960; players[0].y = 850 - 50;
        players[0].vx = 0; players[0].vy = 0;
        players[0].lastSafeX = 4960; players[0].lastSafeY = 800;
        players[0].facingRight = true;
    }
    if (players[1]) {
        players[1].x = 4900; players[1].y = 850 - 50;
        players[1].vx = 0; players[1].vy = 0;
        players[1].lastSafeX = 4900; players[1].lastSafeY = 800;
        players[1].facingRight = true;
    }
    if (players[2]) {
        players[2].x = 4840; players[2].y = 850 - 50;
        players[2].vx = 0; players[2].vy = 0;
        players[2].lastSafeX = 4840; players[2].lastSafeY = 800;
        players[2].facingRight = true;
    }

    camX = 4800;
    camY = 470;

    storyState.inTrials = true;
    storyState.guardianDefeated = true;
    storyState.comboUnlocked = true;
    storyState.currentRoom = 0;
    storyTrials.active = true;
    storyTrials.state = 'WAITING_FOR_CENTER';
    storyTrials.stage = 0;
    storyTrials.warnings = 0;
    storyTrials.trialsCleared = false;
    storyTrials.introTimer = 0;
    storyTrials.centerReadyTimer = 0;
    storyTrials.inCenterCount = 0;
    storyState.trialsWeaponGranted = true;
    for (let pl of players) {
        if (pl) { pl.waterDropActive = false; pl.waterDrop = null; }
    }
    platforms.filter(p => p.isTrialsArenaWall).forEach(p => p.solid = true);

    // Ensure maze platforms are inactive initially
    let mb1 = platforms.find(p => p.isMazeBase1);
    let mb2 = platforms.find(p => p.isMazeBase2);
    let mr = platforms.find(p => p.isMazeRoof);
    if (mb1) mb1.solid = false;
    if (mb2) mb2.solid = false;
    if (mr) mr.solid = false;

    storyTrials.announcement = "";
    storyTrials.announcementTimer = 0;
}
window.enterStoryTrialsViaGate = enterStoryTrialsViaGate;

function startStoryTrials() {
    enterStoryTrialsViaGate();
}

function startStoryTrialsStage(stageNum, isRestart) {
    storyTrials.stage = stageNum;
    storyTrials.state = 'IN_STAGE';
    storyTrials.stageTimer = 0;
    storyTrials.warningRestarting = false;

    if (!isRestart) {
        for (let pl of players) {
            if (pl) storyTrials.stageStartHp[pl.id] = pl.hp;
        }
    }

    // Toggle Maze platforms solid ONLY in Stage 2!
    let mb1 = platforms.find(p => p.isMazeBase1);
    let mb2 = platforms.find(p => p.isMazeBase2);
    let mr = platforms.find(p => p.isMazeRoof);
    if (mb1) mb1.solid = (stageNum === 2);
    if (mb2) mb2.solid = (stageNum === 2);
    if (mr) mr.solid = (stageNum === 2);

    if (stageNum === 1) {
        storyTrials.announcement = "ЭТАП 1: ТРЕНИРОВОЧНЫЕ МАНЕКЕНЫ";
        storyTrials.announcementColor = "#38bdf8";
        storyTrials.announcementTimer = 180;
        storyTrials.mannequins = [
            { id: 1, x: 5750, y: 850, vx: 0, vy: 0, hp: 5, maxHp: 5, width: 30, height: 50, facingRight: false, state: 'WALK', strikeTimer: 0, strikeCooldown: 50, hitFlash: 0 },
            { id: 2, x: 6100, y: 850, vx: 0, vy: 0, hp: 5, maxHp: 5, width: 30, height: 50, facingRight: false, state: 'WALK', strikeTimer: 0, strikeCooldown: 70, hitFlash: 0 }
        ];
    } else if (stageNum === 2) {
        storyTrials.announcement = "ЭТАП 2: ЛАБИРИНТ И МИШЕНЬ";
        storyTrials.announcementColor = "#38bdf8";
        storyTrials.announcementTimer = 180;
        storyTrials.mazeWallBroken = false;
        storyTrials.mazeTargetHit = false;
        storyTrials.mazeDropGuide = null;
        playSound('breakStone');
        triggerShake(5, 8);
        for (let k = 0; k < 15; k++) {
            storyTrials.particles.push({
                x: 5550 + (Math.random() - 0.5) * 200,
                y: 530 + Math.random() * 50,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3,
                color: "#64748b",
                size: 3 + Math.random() * 3,
                timer: 40
            });
        }
        storyTrials.mannequins = [
            { id: 3, x: 6050, y: 850, vx: 0, vy: 0, hp: 5, maxHp: 5, width: 30, height: 50, facingRight: false, state: 'WALK', strikeTimer: 0, strikeCooldown: 50, hitFlash: 0 }
        ];
    } else if (stageNum === 3) {
        storyTrials.announcement = "ЭТАП 3: СКОРОСТНЫЕ МИШЕНИ (10 СЕКУНД)";
        storyTrials.announcementColor = "#f59e0b";
        storyTrials.announcementTimer = 180;
        storyTrials.targetTimer = 600; // 10 sec @ 60 FPS
        storyTrials.targets = [
            { id: 1, x: 4920, y: 815, r: 16, hp: 1 },
            { id: 2, x: 5050, y: 690, r: 16, hp: 1 },
            { id: 3, x: 5550, y: 495, r: 16, hp: 1 },
            { id: 4, x: 6050, y: 690, r: 16, hp: 1 },
            { id: 5, x: 6180, y: 815, r: 16, hp: 1 }
        ];
    } else if (stageNum === 4) {
        storyTrials.announcement = "ЭТАП 4: ИСПЫТАТЕЛЬНЫЙ ДЕМОН";
        storyTrials.announcementColor = "#c084fc";
        storyTrials.announcementTimer = 200;
        storyTrials.demon = {
            x: 6050,
            y: 850 - 80,
            vx: 0,
            vy: 0,
            width: 50,
            height: 80,
            hp: 10,
            maxHp: 10,
            facingRight: false,
            state: 'STAND', // STAND, WALK, WINDUP_LEAP, LEAP, SLAM, RECOVER, WINDUP_POWER, POWER_WAVE, TELEPORT_OUT, TELEPORT_IN
            stateTimer: 60,
            attackCooldown: 170,
            teleportCooldown: 140,
            teleportTargetX: 6050,
            tiedTimer: 0,
            interruptedTimer: 0,
            hitFlash: 0,
            shockwaves: [],
            powerWaves: []
        };
    }
}

function triggerStoryTrialWarning(reason) {
    if (storyTrials.warningRestarting) return;
    storyTrials.warningRestarting = true;
    storyTrials.warnings++;
    playSound('damage');
    triggerShake(10, 16);

    if (storyTrials.warnings >= 3) {
        storyTrials.announcement = "💀 ПРОВАЛ ИСПЫТАНИЙ (3/3 предупреждений)!";
        storyTrials.announcementColor = "#ef4444";
        storyTrials.announcementTimer = 220;
        setTimeout(() => {
            storyTrials.warnings = 0;
            storyTrials.active = false;
            storyState.inTrials = false;
            storyState.trialsStage = 0;
            storyState.trialsGateY = 220;
            let gp = platforms.find(p => p.isTrialsGate);
            if (gp) gp.y = 220;
            respawnPlayerAtStoryCheckpoint();
            storyTrials.warningRestarting = false;
        }, 2200);
    } else {
        storyTrials.announcement = `⚠️ ПРЕДУПРЕЖДЕНИЕ (${storyTrials.warnings}/3)! ${reason} Перезапуск этапа...`;
        storyTrials.announcementColor = "#f59e0b";
        storyTrials.announcementTimer = 180;
        setTimeout(() => {
            for (let pl of players) {
                if (pl) {
                    let saved = storyTrials.stageStartHp[pl.id] || 3;
                    pl.hp = Math.max(2.5, saved);
                    pl.isDowned = false;
                    pl.invuln = 60;
                }
            }
            startStoryTrialsStage(storyTrials.stage, true);
        }, 1800);
    }
}

function completeStoryTrialsStage() {
    playSound('heal');
    playSound('lightChime');
    triggerShake(5, 10);

    // Timur: "зато после каждого выполеного этапа им востонавливают по одному хп каждому"
    for (let pl of players) {
        if (pl) pl.hp = Math.min(pl.maxHp, pl.hp + 1.0);
    }

    let st = storyTrials.stage;
    storyTrials.announcement = `✨ ЭТАП ${st} ПРОЙДЕН! +1 HP ВСЕМ ГЕРОЯМ 💚`;
    storyTrials.announcementColor = "#4ade80";
    storyTrials.announcementTimer = 180;

    if (st === 2) {
        // Retract maze platforms when Stage 2 is cleared!
        let mb1 = platforms.find(p => p.isMazeBase1);
        let mb2 = platforms.find(p => p.isMazeBase2);
        let mr = platforms.find(p => p.isMazeRoof);
        if (mb1) mb1.solid = false;
        if (mb2) mb2.solid = false;
        if (mr) mr.solid = false;
    }

    if (st < 4) {
        setTimeout(() => {
            if (storyTrials.active) {
                startStoryTrialsStage(st + 1, false);
            }
        }, 2200);
    } else {
        storyTrials.stage = 5;
        storyTrials.trialsCleared = true;
        storyTrials.announcement = "🏆 ДЕМОН ПОВЕРЖЕН! ПРОХОД В ДРЕВНИЙ ЗАЛ СИЛЫ ОТКРЫТ! ▶";
        storyTrials.announcementColor = "#38bdf8";
        storyTrials.announcementTimer = 320;
        playSound('bladeSpin');
        playSound('lightChime');
        platforms.filter(p => p.isTrialsArenaWall && p.x > 6000).forEach(p => { p.solid = false; p.isWall = false; });
    }
}

function updateStoryTrials() {
    if (!storyTrials.active) return;
    storyTrials.stageTimer++;

    // Ensure passage to Chamber of Ancient Power remains open
    if (storyTrials.trialsCleared) {
        platforms.filter(p => p.isTrialsArenaWall && p.x > 6000).forEach(p => { p.solid = false; p.isWall = false; });
    }

    if (storyTrials.announcementTimer > 0) storyTrials.announcementTimer--;
    if (storyTrials.noticeTimer > 0) storyTrials.noticeTimer--;

    // 0. Waiting for party to step into the central runic arena (X = 5550, Y = 850)
    if (storyTrials.state === 'WAITING_FOR_CENTER') {
        storyTrials.introTimer = (storyTrials.introTimer || 0) + 1;
        let livingHeroes = players.filter(pl => pl && pl.hp > 0);
        let leader = players[0];
        let leaderInCenter = leader && Math.abs(leader.x - 5550) < 180 && leader.y >= 750;
        let inCenterCount = livingHeroes.filter(pl => Math.abs(pl.x - 5550) < 180 && pl.y >= 750).length;
        storyTrials.inCenterCount = inCenterCount;

        let readyToStart = (leaderInCenter && (inCenterCount >= Math.min(2, livingHeroes.length))) || (storyTrials.introTimer >= 40) || (leader && leader.x >= 5300);
        if (readyToStart) {
            storyTrials.centerReadyTimer = (storyTrials.centerReadyTimer || 0) + 1;
            if (storyTrials.centerReadyTimer >= 10) {
                storyTrials.centerReadyTimer = 0;
                storyTrials.state = 'IN_STAGE';
                storyState.trialsWeaponGranted = true;
                playSound('lightChime');
                playSound('slash');
                triggerShake(8, 14);
                for (let k = 0; k < 25; k++) {
                    storyTrials.particles.push({
                        x: 5500 + (Math.random() - 0.5) * 80, y: 845,
                        vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 7 - 2,
                        color: Math.random() < 0.5 ? "#fde047" : "#38bdf8",
                        size: 3 + Math.random() * 4, timer: 45
                    });
                }
                startStoryTrialsStage(1, false);
            }
        } else {
            storyTrials.centerReadyTimer = 0;
        }
        return;
    }

    // 1. Check Warning Rule: "если хп опустится до 1 у кого то то этот этап испытания придется переходить заново"
    if (!storyTrials.warningRestarting && storyTrials.stage >= 1 && storyTrials.stage <= 4) {
        for (let pl of players) {
            if (pl && pl.hp <= 1.0) {
                triggerStoryTrialWarning(`Герой ${pl.type} при смерти (HP <= 1)!`);
                return;
            }
        }
    }

    // 2. Update Particles (debris, sparks)
    for (let i = storyTrials.particles.length - 1; i >= 0; i--) {
        let pt = storyTrials.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.35;
        pt.timer--;
        if (pt.timer <= 0) storyTrials.particles.splice(i, 1);
    }

    // 3. Update Mannequins (Stage 1 & Stage 2)
    for (let i = storyTrials.mannequins.length - 1; i >= 0; i--) {
        let m = storyTrials.mannequins[i];
        if (m.hitFlash > 0) m.hitFlash--;

        // Find nearest living player
        let nearestPl = null;
        let minDist = 999999;
        for (let pl of players) {
            if (pl && pl.hp > 0 && !pl.isDowned) {
                let d = Math.hypot(pl.x - m.x, pl.y - (m.y - 25));
                if (d < minDist) { minDist = d; nearestPl = pl; }
            }
        }

        if (nearestPl) {
            m.facingRight = (nearestPl.x > m.x);
        }

        if (m.state === 'WALK') {
            if (nearestPl) {
                m.vx = m.facingRight ? 1.6 : -1.6;
                m.x += m.vx;
                // Keep mannequin on floor
                m.x = Math.max(4850, Math.min(6250, m.x));

                if (m.strikeCooldown > 0) m.strikeCooldown--;
                if (minDist <= 65 && m.strikeCooldown <= 0) {
                    m.state = 'WINDUP';
                    m.strikeTimer = 28;
                    m.vx = 0;
                }
            }

            // Contact Damage (входной урон: 1)
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0) {
                    let mBox = { x: m.x - 15, y: m.y - 50, width: 30, height: 50 };
                    let plBox = { x: pl.x, y: pl.y, width: pl.width, height: pl.height };
                    if (rectIntersect(mBox, plBox)) {
                        takeDamage(pl, 1.0, true, true);
                        pl.invuln = 45;
                        pl.vx = m.facingRight ? 6 : -6;
                        pl.vy = -3;
                        triggerVibration('damage');
                    }
                }
            }
        } else if (m.state === 'WINDUP') {
            m.strikeTimer--;
            if (m.strikeTimer <= 0) {
                m.state = 'STRIKE';
                m.strikeTimer = 16;
                playSound('slash');
                triggerShake(3, 6);

                // Demonic strike forward hitbox (1 damage)
                let slashBox = {
                    x: m.facingRight ? m.x : m.x - 70,
                    y: m.y - 45,
                    width: 70,
                    height: 45
                };
                for (let pl of players) {
                    if (pl && pl.hp > 0 && pl.invuln <= 0) {
                        let plBox = { x: pl.x, y: pl.y, width: pl.width, height: pl.height };
                        if (rectIntersect(slashBox, plBox)) {
                            takeDamage(pl, 1.0, true, true);
                            pl.invuln = 45;
                            pl.vx = m.facingRight ? 9 : -9;
                            pl.vy = -4;
                            triggerVibration('damage');
                        }
                    }
                }
            }
        } else if (m.state === 'STRIKE') {
            m.strikeTimer--;
            if (m.strikeTimer <= 0) {
                m.state = 'WALK';
                m.strikeCooldown = 70;
            }
        } else if (m.state === 'TIED') {
            m.vx = 0;
            m.strikeTimer--;
            if (m.strikeTimer <= 0) {
                m.state = 'WALK';
                m.strikeCooldown = 40;
            }
        }

        if (m.hp <= 0) {
            playSound('bladeSpin');
            triggerShake(6, 10);
            for (let k = 0; k < 12; k++) {
                storyTrials.particles.push({
                    x: m.x,
                    y: m.y - 25,
                    vx: (Math.random() - 0.5) * 8,
                    vy: -Math.random() * 8,
                    color: Math.random() < 0.5 ? "#78350f" : "#6b21a8",
                    size: 4 + Math.random() * 4,
                    timer: 35
                });
            }
            storyTrials.mannequins.splice(i, 1);
        }
    }

    // Check Stage 1 Clear
    if (storyTrials.stage === 1 && storyTrials.mannequins.length === 0 && !storyTrials.warningRestarting) {
        completeStoryTrialsStage();
    }

    // 4. Update Stage 2 (Maze + Droplet Guide + Mannequin)
    if (storyTrials.stage === 2) {
        // Guided water droplet through maze channel
        if (storyTrials.mazeDropGuide) {
            let dg = storyTrials.mazeDropGuide;
            let currentPt = dg.points[dg.idx];
            if (currentPt && dg.drop) {
                let dx = currentPt.x - dg.drop.x;
                let dy = currentPt.y - dg.drop.y;
                let dist = Math.hypot(dx, dy);
                if (dist < 8) {
                    dg.idx++;
                    if (dg.idx >= dg.points.length) {
                        // Reached Target!
                        storyTrials.mazeTargetHit = true;
                        playSound('lightChime');
                        playSound('bladeSpin');
                        triggerShake(8, 14);
                        // Retract maze platforms so nobody is obstructed
                        let mb1 = platforms.find(p => p.isMazeBase1);
                        let mb2 = platforms.find(p => p.isMazeBase2);
                        let mr = platforms.find(p => p.isMazeRoof);
                        if (mb1) mb1.solid = false;
                        if (mb2) mb2.solid = false;
                        if (mr) mr.solid = false;
                        for (let k = 0; k < 18; k++) {
                            storyTrials.particles.push({
                                x: 5550,
                                y: 565,
                                vx: (Math.random() - 0.5) * 8,
                                vy: (Math.random() - 0.5) * 8,
                                color: Math.random() < 0.5 ? "#fde047" : "#38bdf8",
                                size: 4 + Math.random() * 4,
                                timer: 45
                            });
                        }
                        if (dg.owner) {
                            dg.owner.waterDropActive = false;
                            dg.owner.waterDrop = null;
                        }
                        storyTrials.mazeDropGuide = null;
                    }
                } else {
                    dg.drop.x += (dx / dist) * 7.5;
                    dg.drop.y += (dy / dist) * 7.5;
                }
            }
        }

        // Check Stage 2 Clear
        if (storyTrials.mazeTargetHit && storyTrials.mannequins.length === 0 && !storyTrials.warningRestarting) {
            completeStoryTrialsStage();
        }
    }

    // 5. Update Stage 3 (Targets with 10s Timer)
    if (storyTrials.stage === 3 && !storyTrials.warningRestarting) {
        storyTrials.targetTimer--;
        if (storyTrials.targetTimer === 180 || storyTrials.targetTimer === 120 || storyTrials.targetTimer === 60) {
            playSound('step');
        }

        if (storyTrials.targets.length === 0) {
            completeStoryTrialsStage();
        } else if (storyTrials.targetTimer <= 0) {
            triggerStoryTrialWarning("Время вышло! Не успели уничтожить 5 мишеней!");
        }
    }

    // 6. Update Stage 4 (Trials Demon Boss)
    if (storyTrials.stage === 4 && storyTrials.demon && !storyTrials.warningRestarting) {
        let d = storyTrials.demon;
        if (d.hitFlash > 0) d.hitFlash--;

        let nearestPl = null;
        let minDist = 999999;
        for (let pl of players) {
            if (pl && pl.hp > 0 && !pl.isDowned) {
                let dist = Math.hypot(pl.x - d.x, pl.y - (d.y - 40));
                if (dist < minDist) { minDist = dist; nearestPl = pl; }
            }
        }

        if (nearestPl) {
            d.facingRight = (nearestPl.x > d.x);
        }

        // Boss Contact Damage (входной урон: 1.0, отключен во время телепортации)
        if (d.state !== 'TELEPORT_OUT' && d.state !== 'TELEPORT_IN') {
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0) {
                    let dBox = { x: d.x - 30, y: d.y, width: 60, height: 85 };
                    let plBox = { x: pl.x, y: pl.y, width: pl.width, height: pl.height };
                    if (rectIntersect(dBox, plBox)) {
                        takeDamage(pl, 1.0, true, true);
                        pl.invuln = 45;
                        pl.vx = d.facingRight ? 9 : -9;
                        pl.vy = -4;
                        triggerVibration('damage');
                    }
                }
            }
        }

        // Boss Shockwaves (Attack 1 ground slam shockwave: 1.5 damage)
        for (let i = d.shockwaves.length - 1; i >= 0; i--) {
            let sw = d.shockwaves[i];
            sw.x += sw.vx;
            sw.timer--;
            let swBox = { x: sw.x - 25, y: 850 - 40, width: 50, height: 40 };
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(swBox, pl)) {
                    takeDamage(pl, 1.5, true, true);
                    pl.invuln = 45;
                    pl.vy = -8;
                    triggerVibration('damage');
                }
            }
            if (sw.timer <= 0 || sw.x < 4800 || sw.x > 6300) {
                d.shockwaves.splice(i, 1);
            }
        }

        // Boss Power Waves (Attack 2 demonic power wave: 1.5 damage)
        for (let i = d.powerWaves.length - 1; i >= 0; i--) {
            let pw = d.powerWaves[i];
            pw.x += pw.vx;
            pw.y += pw.vy;
            pw.timer--;
            let pwBox = { x: pw.x - 18, y: pw.y - 18, width: 36, height: 36 };
            for (let pl of players) {
                if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(pwBox, pl)) {
                    takeDamage(pl, 1.5, true, true);
                    pl.invuln = 45;
                    triggerVibration('damage');
                }
            }
            if (pw.timer <= 0 || pw.x < 4800 || pw.x > 6300) {
                d.powerWaves.splice(i, 1);
            }
        }

        if (d.hitFlash > 0) d.hitFlash--;
        if (d.attackCooldown > 0) d.attackCooldown--;
        if (d.teleportCooldown > 0) d.teleportCooldown--;
        if (d.interruptedTimer > 0) d.interruptedTimer--;

        if (d.tiedTimer > 0) {
            d.tiedTimer--;
            d.vx = 0;
            // Bound by air trap: completely immobilized and vulnerable!
        } else if (d.state === 'STAND') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                d.state = 'WALK';
                d.stateTimer = 55 + Math.floor(Math.random() * 25);
            }
        } else if (d.state === 'RECOVER') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                d.state = 'STAND';
                d.stateTimer = 40 + Math.floor(Math.random() * 20);
                d.vx = 0;
            }
        } else if (d.state === 'WALK') {
            if (nearestPl) {
                d.vx = d.facingRight ? 1.1 : -1.1; // Slow, heavy giant walk speed
                d.x += d.vx;
                d.x = Math.max(4850, Math.min(6250, d.x));
            }
            d.stateTimer--;

            // 1. Demonic Teleportation (repositioning & flanking)
            let atEdge = (d.x < 4940 || d.x > 6180);
            if ((d.teleportCooldown <= 0 || atEdge) && Math.random() < 0.35 && nearestPl) {
                d.teleportCooldown = 220 + Math.floor(Math.random() * 60);
                d.state = 'TELEPORT_OUT';
                d.stateTimer = 26;
                d.vx = 0;
                let flankDir = (nearestPl.x > 5500) ? -1 : 1;
                d.teleportTargetX = Math.max(4920, Math.min(6200, nearestPl.x + flankDir * 240));
                playSound('heatIgnite');
                triggerShake(4, 7);
            } else if (d.attackCooldown <= 0 && nearestPl) {
                d.attackCooldown = 160 + Math.floor(Math.random() * 25); // 160-185 frames cooldown
                // Alternate between Leap Attack and Demon Power Wave
                if (Math.random() < 0.5) {
                    d.state = 'WINDUP_LEAP';
                    d.stateTimer = 48; // Leap windup: 48 frames (~0.8s)
                    d.vx = 0;
                } else {
                    d.state = 'WINDUP_POWER';
                    d.stateTimer = 44;
                    d.vx = 0;
                }
            } else if (d.stateTimer <= 0) {
                // Regular pause between walks: stand still menacingly
                d.state = 'STAND';
                d.stateTimer = 50 + Math.floor(Math.random() * 25);
                d.vx = 0;
            }
        } else if (d.state === 'TELEPORT_OUT') {
            d.vx = 0;
            d.stateTimer--;
            if (Math.random() < 0.45) {
                storyTrials.particles.push({
                    x: d.x + (Math.random() - 0.5) * 35,
                    y: d.y + Math.random() * 70,
                    vx: (Math.random() - 0.5) * 3,
                    vy: -Math.random() * 4 - 2,
                    color: Math.random() < 0.5 ? "#7e22ce" : "#e11d48",
                    size: 3.5 + Math.random() * 3,
                    timer: 24
                });
            }
            if (d.stateTimer <= 0) {
                d.state = 'TELEPORT_IN';
                d.stateTimer = 30;
                playSound('heatIgnite');
            }
        } else if (d.state === 'TELEPORT_IN') {
            d.vx = 0;
            d.stateTimer--;
            if (Math.random() < 0.6) {
                storyTrials.particles.push({
                    x: d.teleportTargetX + (Math.random() - 0.5) * 45,
                    y: (850 - 80) + Math.random() * 70,
                    vx: (Math.random() - 0.5) * 2,
                    vy: -Math.random() * 3 - 1,
                    color: Math.random() < 0.5 ? "#c084fc" : "#f43f5e",
                    size: 3 + Math.random() * 3,
                    timer: 20
                });
            }
            if (d.stateTimer <= 0) {
                d.x = d.teleportTargetX;
                d.y = 850 - 80;
                d.state = 'STAND';
                d.stateTimer = 38; // Brief recovery after appearing
                playSound('breakStone');
                playSound('slash');
                triggerShake(6, 12);
                for (let k = 0; k < 16; k++) {
                    storyTrials.particles.push({
                        x: d.x + (Math.random() - 0.5) * 40,
                        y: d.y + 40 + (Math.random() - 0.5) * 40,
                        vx: (Math.random() - 0.5) * 8,
                        vy: -Math.random() * 6 - 1,
                        color: Math.random() < 0.5 ? "#a855f7" : "#ef4444",
                        size: 4 + Math.random() * 3,
                        timer: 25
                    });
                }
            }
        } else if (d.state === 'WINDUP_LEAP') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                d.state = 'LEAP';
                d.vy = -16;
                let dir = (nearestPl && nearestPl.x > d.x) ? 1 : -1;
                d.vx = dir * 6.5;
                playSound('jump');
            }
        } else if (d.state === 'LEAP') {
            d.x += d.vx;
            d.y += d.vy;
            d.vy += 0.85;
            if (d.vy > 2) d.vy += 0.4; // Fast fall slam

            if (d.y >= 850 - 80) {
                d.y = 850 - 80;
                d.vy = 0;
                d.vx = 0;
                d.state = 'SLAM';
                d.stateTimer = 25;
                playSound('breakStone');
                playSound('slash');
                triggerShake(9, 15);

                // 1.5 damage slam under boss
                let slamBox = { x: d.x - 40, y: 850 - 50, width: 80, height: 50 };
                for (let pl of players) {
                    if (pl && pl.hp > 0 && pl.invuln <= 0 && rectIntersect(slamBox, pl)) {
                        takeDamage(pl, 1.5, true, true);
                        pl.invuln = 45;
                        pl.vy = -7;
                    }
                }

                // Shockwaves racing left and right at reduced speed 4.5
                d.shockwaves.push({ x: d.x - 20, vx: -4.5, timer: 100 });
                d.shockwaves.push({ x: d.x + 20, vx: 4.5, timer: 100 });
            }
        } else if (d.state === 'SLAM') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                // Extended vulnerable recovery after heavy ground slam!
                d.state = 'RECOVER';
                d.stateTimer = 65;
                d.vx = 0;
            }
        } else if (d.state === 'WINDUP_POWER') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                d.state = 'POWER_WAVE';
                d.stateTimer = 25;
                playSound('heatIgnite');
                triggerShake(6, 12);
                let pDir = d.facingRight ? 1 : -1;
                d.powerWaves.push({ x: d.x + pDir * 30, y: 850 - 45, vx: pDir * 7.5, vy: 0, timer: 85 });
                d.powerWaves.push({ x: d.x + pDir * 30, y: 850 - 75, vx: pDir * 6.5, vy: -0.6, timer: 85 });
            }
        } else if (d.state === 'POWER_WAVE') {
            d.vx = 0;
            d.stateTimer--;
            if (d.stateTimer <= 0) {
                // Extended vulnerable recovery after power wave!
                d.state = 'RECOVER';
                d.stateTimer = 50;
                d.vx = 0;
            }
        }

        if (d.hp <= 0) {
            completeStoryTrialsStage();
            storyTrials.demon = null;
        }
    }
}

// Melee attack hitbox against trial entities
function checkStoryTrialHitbox(swordHitbox, attacker) {
    if (!storyTrials.active) return;

    let isBlue = (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked);
    let normalDmg = 0.75;
    let demonDmg = 0.75;
    if (attacker.type === 'EARTH') {
        normalDmg = isBlue ? ((attacker.attackType === 'EARTH_SPRINT_STRIKE') ? 1.25 : 0.75) : ((attacker.attackType === 'EARTH_SPRINT_STRIKE') ? 0.75 : 0.5);
        demonDmg = isBlue ? ((attacker.attackType === 'EARTH_SPRINT_STRIKE') ? 1.5 : 1.0) : ((attacker.attackType === 'EARTH_SPRINT_STRIKE') ? 0.75 : 0.5);
    } else if (attacker.type === 'AIR') {
        normalDmg = isBlue ? 1.0 : 0.75;
        demonDmg = isBlue ? 1.35 : 0.75;
    } else if (attacker.type === 'WATER') {
        normalDmg = isBlue ? 1.0 : 0.75;
        demonDmg = isBlue ? 1.2 : 0.75;
    }

    // 1. Mannequins
    for (let m of storyTrials.mannequins) {
        let mBox = { x: m.x - 18, y: m.y - 50, width: 36, height: 50 };
        if (rectIntersect(swordHitbox, mBox)) {
            m.hp -= normalDmg;
            m.hitFlash = 16;
            m.vx = (attacker.x < m.x ? 5 : -5);
            playSound('hitBoss');
            triggerShake(3, 6);
            if (attacker.attackType === 'DOWN') {
                attacker.vy = -14;
                attacker.jumps = 1;
            }
        }
    }

    // 2. Stage 2: Breakable Wall below maze entrance
    if (storyTrials.stage === 2 && !storyTrials.mazeWallBroken) {
        let wallBox = { x: 5510, y: 700, width: 80, height: 35 };
        if (rectIntersect(swordHitbox, wallBox)) {
            storyTrials.mazeWallBroken = true;
            playSound('breakStone');
            triggerShake(6, 10);
            for (let k = 0; k < 18; k++) {
                storyTrials.particles.push({
                    x: 5550,
                    y: 720,
                    vx: (Math.random() - 0.5) * 8,
                    vy: -Math.random() * 7,
                    color: Math.random() < 0.5 ? "#64748b" : "#94a3b8",
                    size: 4 + Math.random() * 4,
                    timer: 35
                });
            }
        }
    }

    // 2b. Stage 2: Direct hit on Maze Target once wall is broken
    if (storyTrials.stage === 2 && storyTrials.mazeWallBroken && !storyTrials.mazeTargetHit) {
        let tBox = { x: 5550 - 22, y: 565 - 22, width: 44, height: 44 };
        if (rectIntersect(swordHitbox, tBox)) {
            storyTrials.mazeTargetHit = true;
            playSound('bladeSpin');
            playSound('parry');
            playSound('lightChime');
            triggerShake(7, 12);
            let mb1 = platforms.find(p => p.isMazeBase1);
            let mb2 = platforms.find(p => p.isMazeBase2);
            let mr = platforms.find(p => p.isMazeRoof);
            if (mb1) mb1.solid = false;
            if (mb2) mb2.solid = false;
            if (mr) mr.solid = false;
        }
    }

    // 3. Stage 3: Targets
    if (storyTrials.stage === 3) {
        for (let i = storyTrials.targets.length - 1; i >= 0; i--) {
            let trg = storyTrials.targets[i];
            let tBox = { x: trg.x - trg.r, y: trg.y - trg.r, width: trg.r * 2, height: trg.r * 2 };
            if (rectIntersect(swordHitbox, tBox)) {
                playSound('bladeSpin');
                playSound('parry');
                triggerShake(4, 7);
                for (let k = 0; k < 12; k++) {
                    storyTrials.particles.push({
                        x: trg.x,
                        y: trg.y,
                        vx: (Math.random() - 0.5) * 8,
                        vy: (Math.random() - 0.5) * 8,
                        color: Math.random() < 0.5 ? "#ef4444" : "#ffffff",
                        size: 3 + Math.random() * 3,
                        timer: 25
                    });
                }
                storyTrials.targets.splice(i, 1);
            }
        }
    }

    // 4. Stage 4: Trials Demon Boss
    if (storyTrials.stage === 4 && storyTrials.demon) {
        let d = storyTrials.demon;
        let dBox = { x: d.x - 30, y: d.y, width: 60, height: 85 };
        if (rectIntersect(swordHitbox, dBox)) {
            d.hp -= demonDmg;
            d.hitFlash = 16;
            playSound('hitBoss');
            triggerShake(4, 8);
            if (attacker.attackType === 'DOWN') {
                attacker.vy = -14;
                attacker.jumps = 1;
            }
        }
    }
}

// Water droplet collision with trial elements
function checkStoryTrialWaterDropHit(drop, p, hitBox) {
    if (!storyTrials.active) return false;

    // Stage 2: Breakable wall hit by water drop
    if (storyTrials.stage === 2 && !storyTrials.mazeWallBroken) {
        let wallBox = { x: 5510, y: 700, width: 80, height: 35 };
        if (rectIntersect(hitBox, wallBox)) {
            storyTrials.mazeWallBroken = true;
            playSound('breakStone');
            playSound('waterSplash');
            triggerShake(6, 10);
            return true;
        }
    }

    // Stage 2: Entrance to the maze channel (only after wall broken) or direct target hit
    if (storyTrials.stage === 2 && storyTrials.mazeWallBroken && !storyTrials.mazeTargetHit) {
        let directTBox = { x: 5550 - 20, y: 565 - 20, width: 40, height: 40 };
        if (rectIntersect(hitBox, directTBox)) {
            storyTrials.mazeTargetHit = true;
            playSound('bladeSpin');
            playSound('parry');
            playSound('lightChime');
            triggerShake(7, 12);
            let mb1 = platforms.find(p => p.isMazeBase1);
            let mb2 = platforms.find(p => p.isMazeBase2);
            let mr = platforms.find(p => p.isMazeRoof);
            if (mb1) mb1.solid = false;
            if (mb2) mb2.solid = false;
            if (mr) mr.solid = false;
            return true;
        }
        if (drop.x >= 5510 && drop.x <= 5590 && drop.y >= 695 && drop.y <= 745) {
            storyTrials.mazeDropGuide = {
                drop: drop,
                owner: p,
                idx: 0,
                points: [
                    { x: 5550, y: 715 },
                    { x: 5550, y: 685 },
                    { x: 5470, y: 685 },
                    { x: 5470, y: 620 },
                    { x: 5630, y: 620 },
                    { x: 5630, y: 565 },
                    { x: 5550, y: 565 }
                ]
            };
            playSound('waterSplash');
            return false; // keep drop alive as it follows guided channel
        }
    }

    // Mannequins
    for (let m of storyTrials.mannequins) {
        let mBox = { x: m.x - 18, y: m.y - 50, width: 36, height: 50 };
        if (rectIntersect(hitBox, mBox)) {
            m.hp -= 0.75;
            m.hitFlash = 16;
            playSound('hitBoss');
            playSound('waterSplash');
            return true;
        }
    }

    // Stage 3: Targets
    if (storyTrials.stage === 3) {
        for (let i = storyTrials.targets.length - 1; i >= 0; i--) {
            let trg = storyTrials.targets[i];
            let tBox = { x: trg.x - trg.r, y: trg.y - trg.r, width: trg.r * 2, height: trg.r * 2 };
            if (rectIntersect(hitBox, tBox)) {
                playSound('bladeSpin');
                storyTrials.targets.splice(i, 1);
                return true;
            }
        }
    }

    // Stage 4: Trials Demon Boss
    if (storyTrials.stage === 4 && storyTrials.demon) {
        let d = storyTrials.demon;
        let dBox = { x: d.x - 30, y: d.y, width: 60, height: 85 };
        if (rectIntersect(hitBox, dBox)) {
            let isBlue = (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked);
            d.hp -= isBlue ? 1.2 : 0.75;
            d.hitFlash = 16;
            playSound('hitBoss');
            playSound('waterSplash');
            return true;
        }
    }

    return false;
}

// Air trap / projectile collision with trial elements
function checkStoryTrialProjectileHit(proj, type) {
    if (!storyTrials.active) return false;
    let pBox = { x: proj.x - 8, y: proj.y - 8, width: 16, height: 16 };

    // Stage 2: Breakable wall hit by Air trap
    if (storyTrials.stage === 2 && !storyTrials.mazeWallBroken) {
        let wallBox = { x: 5510, y: 700, width: 80, height: 35 };
        if (rectIntersect(pBox, wallBox)) {
            storyTrials.mazeWallBroken = true;
            playSound('breakStone');
            playSound('trap');
            triggerShake(6, 10);
            return true;
        }
    }

    // Stage 2: Maze Target hit by Air trap once wall is broken
    if (storyTrials.stage === 2 && storyTrials.mazeWallBroken && !storyTrials.mazeTargetHit) {
        let tBox = { x: 5550 - 20, y: 565 - 20, width: 40, height: 40 };
        if (rectIntersect(pBox, tBox)) {
            storyTrials.mazeTargetHit = true;
            playSound('bladeSpin');
            playSound('parry');
            playSound('lightChime');
            triggerShake(7, 12);
            let mb1 = platforms.find(p => p.isMazeBase1);
            let mb2 = platforms.find(p => p.isMazeBase2);
            let mr = platforms.find(p => p.isMazeRoof);
            if (mb1) mb1.solid = false;
            if (mb2) mb2.solid = false;
            if (mr) mr.solid = false;
            return true;
        }
    }

    for (let m of storyTrials.mannequins) {
        let mBox = { x: m.x - 18, y: m.y - 50, width: 36, height: 50 };
        if (rectIntersect(pBox, mBox)) {
            let isBlue = (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked);
            m.hp -= isBlue ? 1.0 : 0.75;
            m.hitFlash = 16;
            // BIND THE MANNEQUIN WITH AIR TRAP!
            m.state = 'TIED';
            m.strikeTimer = 85;
            m.tiedTimer = 85;
            m.vx = 0;
            playSound('hitBoss');
            playSound('trap');
            for (let k = 0; k < 8; k++) {
                storyTrials.particles.push({
                    x: m.x,
                    y: m.y - 25,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    color: "#00ffff",
                    size: 3 + Math.random() * 3,
                    timer: 24
                });
            }
            return true;
        }
    }

    if (storyTrials.stage === 3) {
        for (let i = storyTrials.targets.length - 1; i >= 0; i--) {
            let trg = storyTrials.targets[i];
            let tBox = { x: trg.x - trg.r, y: trg.y - trg.r, width: trg.r * 2, height: trg.r * 2 };
            if (rectIntersect(pBox, tBox)) {
                playSound('bladeSpin');
                storyTrials.targets.splice(i, 1);
                return true;
            }
        }
    }

    if (storyTrials.stage === 4 && storyTrials.demon) {
        let d = storyTrials.demon;

        // 1. Air trap dispels Demon shockwaves on contact!
        for (let i = d.shockwaves.length - 1; i >= 0; i--) {
            let sw = d.shockwaves[i];
            let swBox = { x: sw.x - 25, y: 850 - 40, width: 50, height: 40 };
            if (rectIntersect(pBox, swBox)) {
                d.shockwaves.splice(i, 1);
                playSound('parry');
                playSound('trap');
                triggerShake(3, 6);
                for (let k = 0; k < 10; k++) {
                    storyTrials.particles.push({
                        x: sw.x,
                        y: 850 - 20,
                        vx: (Math.random() - 0.5) * 6,
                        vy: -Math.random() * 4 - 1,
                        color: "#00ffff",
                        size: 3 + Math.random() * 3,
                        timer: 22
                    });
                }
                return true;
            }
        }

        // 2. Air trap hits Demon: INTERRUPTS WINDUP & BINDS!
        let dBox = { x: d.x - 30, y: d.y, width: 60, height: 85 };
        if (rectIntersect(pBox, dBox) && d.state !== 'TELEPORT_IN') {
            let isBlue = (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked);
            d.hp -= isBlue ? 1.35 : 0.75;
            d.hitFlash = 16;

            // INTERRUPT ATTACK / TELEPORT WINDUP!
            let wasWindingUp = (d.state === 'WINDUP_LEAP' || d.state === 'WINDUP_POWER' || d.state === 'TELEPORT_OUT');
            if (wasWindingUp) {
                d.state = 'STAND';
                d.stateTimer = 90;
                d.vx = 0;
                d.interruptedTimer = 60; // Triggers "💨 ЗАМАХ СБИТ ЛОВУШКОЙ!" notification
                playSound('parry');
                triggerShake(7, 12);
            }

            d.tiedTimer = 90; // Bind Demon for 90 frames (1.5 seconds)!
            playSound('hitBoss');
            playSound('trap');
            for (let k = 0; k < 12; k++) {
                storyTrials.particles.push({
                    x: d.x,
                    y: d.y + 40,
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8,
                    color: "#00ffff",
                    size: 3.5 + Math.random() * 3,
                    timer: 28
                });
            }
            return true;
        }
    }

    return false;
}

// Find closest trial enemy or target for companion targeting
function getNearestStoryTrialTarget(p) {
    if (!storyTrials.active) return null;

    if (storyTrials.stage === 1) {
        let closest = null, minD = 999999;
        for (let m of storyTrials.mannequins) {
            let d = Math.hypot(m.x - p.x, (m.y - 25) - p.y);
            if (d < minD) { minD = d; closest = { x: m.x, y: m.y - 25 }; }
        }
        return closest;
    }

    if (storyTrials.stage === 2) {
        if (p.type === 'EARTH' && !storyTrials.mazeWallBroken) {
            return { x: 5550, y: 720 };
        }
        if (storyTrials.mannequins.length > 0) {
            let m = storyTrials.mannequins[0];
            return { x: m.x, y: m.y - 25 };
        }
        return { x: 5550, y: 565 };
    }

    if (storyTrials.stage === 3) {
        let closest = null, minD = 999999;
        for (let trg of storyTrials.targets) {
            let d = Math.hypot(trg.x - p.x, trg.y - p.y);
            if (d < minD) { minD = d; closest = trg; }
        }
        return closest;
    }

    if (storyTrials.stage === 4 && storyTrials.demon) {
        return { x: storyTrials.demon.x, y: storyTrials.demon.y + 40 };
    }

    return null;
}

// Smart & Adaptive Companion AI during Trials (Learns from damage, dodges windups, uses ledges & traps)
function runStoryTrialsCompanionAI(p, inp, requestJump) {
    if (!storyTrials || !storyTrials.active) return inp;

    if (!p.trialAi) {
        p.trialAi = {
            attackCooldown: 0,
            jumpCooldown: 0,
            dodgeCooldown: 0,
            caution: 0,         // Increments on taking damage (0..5)
            lastHp: p.hp,
            evadeTimer: 0,
            preferredLedge: (p.type === 'AIR') ? (Math.random() < 0.5 ? 5180 : 5680) : null
        };
    }
    let st = p.trialAi;
    if (st.attackCooldown > 0) st.attackCooldown--;
    if (st.jumpCooldown > 0) st.jumpCooldown--;
    if (st.dodgeCooldown > 0) st.dodgeCooldown--;
    if (st.evadeTimer > 0) st.evadeTimer--;

    // Adaptive Learning from mistakes: when companion takes damage, caution increases!
    if (p.hp < st.lastHp) {
        st.caution = Math.min(5, st.caution + 1);
        st.evadeTimer = 32; // Immediate reactive disengagement
        st.lastHp = p.hp;
    } else {
        st.lastHp = p.hp;
    }

    // 0. Active Party Entry into Arena: Bots boldly advance forward towards the center!
    if (storyTrials.state === 'WAITING_FOR_CENTER') {
        let leader = players[0];
        let targetX = (p === players[1]) ? 5510 : 5590;
        if (leader && leader.x > 5300) {
            targetX = (p === players[1]) ? (leader.x - 35) : (leader.x + 35);
        }
        let dx = targetX - p.x;
        if (Math.abs(dx) > 12) {
            if (dx > 0) inp.right = true; else inp.left = true;
        }
        return inp;
    }

    // Freeze companion controls during story dialogue or ritual cutscenes
    if (typeof storyDialogue !== 'undefined' && storyDialogue.active) {
        return inp;
    }
    if (typeof storyRitual !== 'undefined' && storyRitual.active && storyRitual.phase !== 'IDLE') {
        return inp;
    }

    // 0.5. TRIALS CLEARED: AI Companions follow Leader into the Chamber of Ancient Power!
    if (storyTrials.trialsCleared) {
        let leader = players.find(pl => !pl.isAi && pl.hp > 0 && !pl.isDowned) || players[0];
        if (leader) {
            let offset = (p.type === 'AIR') ? -65 : -125;
            if (!leader.facingRight) offset = -offset;
            let targetX = leader.x + offset;

            // If leader moves towards or through the right archway (>= 6180), guide companions smoothly through archway!
            if (leader.x >= 6180 && p.x < 6260) {
                targetX = Math.max(targetX, 6340);
            }

            let dx = targetX - p.x;
            let dist = Math.abs(dx);

            if (dist > 25) {
                if (dx > 0) inp.right = true;
                else inp.left = true;

                // Dash / sprint when falling behind
                if (dist > 140 && st.dodgeCooldown <= 0) {
                    inp.dash = true;
                    st.dodgeCooldown = 28;
                }
            } else {
                p.facingRight = leader.facingRight;
            }

            // Jump / climb logic
            let dy = leader.y - p.y;
            if (dy < -35 && p.onGround && st.jumpCooldown <= 0) {
                requestJump(15);
                st.jumpCooldown = 26;
            } else if (Math.abs(p.vx) < 0.25 && dist > 40 && p.onGround && st.jumpCooldown <= 0) {
                requestJump(14);
                st.jumpCooldown = 25;
            }

            // Anti-stuck repositioning: if leader is well into the Chamber (x > 6380) and companion is stuck far behind in arena
            if (leader.x > 6380 && p.x < 6220) {
                p.x = leader.x - (p.type === 'AIR' ? 70 : 130);
                p.y = 800;
                p.vx = 0;
                p.vy = 0;
            }
        }
        return inp;
    }

    // 1. Revive downed ally if possible (only if safe)
    let downedAlly = players.find(pl => pl && pl.id !== p.id && pl.isDowned && pl.hp > 0);
    if (downedAlly && p.hp > 1.0) {
        let dx = downedAlly.x - p.x;
        if (Math.abs(dx) > 20) {
            if (dx > 0) inp.right = true; else inp.left = true;
        } else {
            inp.heal = true;
        }
        return inp;
    }

    // 2. Stage 2: Earth Companion breaks the bottom maze wall!
    if (storyTrials.stage === 2 && p.type === 'EARTH' && !storyTrials.mazeWallBroken) {
        let targetX = 5550;
        let dx = targetX - p.x;
        if (Math.abs(dx) > 22) {
            if (dx > 0) inp.right = true; else inp.left = true;
        } else {
            if (p.onGround && st.jumpCooldown <= 0) {
                requestJump(15);
                st.jumpCooldown = 28;
            }
            inp.up = true;
            if (st.attackCooldown <= 0) {
                inp.attack = true;
                st.attackCooldown = 18;
            }
        }
        return inp;
    }

    // 3. Stage 4: Dodge Demon Boss Leap / Shockwaves
    if (storyTrials.stage === 4 && storyTrials.demon) {
        let d = storyTrials.demon;
        // Boss leaping: immediately dash sideways out of danger!
        if (d.state === 'LEAP' && Math.abs(d.x - p.x) < 160) {
            inp.dash = true;
            if (p.x < d.x) inp.left = true; else inp.right = true;
            return inp;
        }
        // Jump over shockwaves with precision
        for (let sw of d.shockwaves) {
            if (Math.abs(sw.x - p.x) < 80 && st.jumpCooldown <= 0 && p.onGround) {
                requestJump(13);
                st.jumpCooldown = 24;
                break;
            }
        }
    }

    // 4. INTELLIGENT REACTION TO ENEMY WINDUP (⚠️ Замах!)
    // If ANY enemy within 130px is preparing a forward strike, companions react smartly!
    let windingEnemy = storyTrials.mannequins.find(m => m.hp > 0 && m.state === 'WINDUP' && Math.abs(m.x - p.x) < 130);
    if (windingEnemy) {
        let facingMe = (windingEnemy.facingRight && p.x > windingEnemy.x) || (!windingEnemy.facingRight && p.x < windingEnemy.x);
        let dist = Math.abs(windingEnemy.x - p.x);

        if (p.type === 'EARTH') {
            if (facingMe && dist < 85) {
                // If Earth is close (< 45px) with forward momentum: acrobatic vault over enemy!
                if (dist < 45 && p.onGround && st.jumpCooldown <= 0) {
                    requestJump(15);
                    st.jumpCooldown = 28;
                    // Move forward over their head to land behind them!
                    if (windingEnemy.facingRight) inp.right = true; else inp.left = true;
                    return inp;
                } else {
                    // Backstep / dash away out of the 70px slash reach!
                    inp.dash = true;
                    if (windingEnemy.x > p.x) inp.left = true; else inp.right = true;
                    return inp;
                }
            }
        } else if (p.type === 'AIR') {
            // Air skirmisher: immediately disengage to safe distance or elevated ledges!
            if (windingEnemy.x > p.x) inp.left = true; else inp.right = true;
            if (p.onGround && st.jumpCooldown <= 0 && Math.abs(p.y - 800) < 60) {
                requestJump(14);
                st.jumpCooldown = 26;
            }
            // Air throws a binding trap directly at the winding-up enemy to stop the strike!
            if (st.attackCooldown <= 0) {
                inp.attack = true;
                st.attackCooldown = 18;
            }
            return inp;
        }
    }

    // 5. LOW-HP SURVIVAL PROTOCOL (Ensures companion NEVER drops to 1 HP to trigger restart!)
    let isLowHp = (p.hp <= 2.0);
    if (isLowHp) {
        let nearestThreat = storyTrials.mannequins.find(m => m.hp > 0 && Math.abs(m.x - p.x) < 95 && m.state !== 'TIED');
        if (nearestThreat) {
            // Priority: Retreat away and maintain safety!
            inp.dash = true;
            if (nearestThreat.x > p.x) inp.left = true; else inp.right = true;
            if (p.onGround && st.jumpCooldown <= 0) {
                requestJump(13);
                st.jumpCooldown = 24;
            }
            return inp;
        }
    }

    // 6. TACTICAL COMBAT & POSITIONING
    let tiedMannequin = storyTrials.mannequins.find(m => m.hp > 0 && m.state === 'TIED');

    if (p.type === 'AIR') {
        // --- AIR HERO: High-Ground Specialist & Trap Trapper ---
        // Seeks elevated combat ledges (x: 4960 or 5960, y: 720) to rain down traps from safety!
        let targetLedgeX = 5050; // Primary safe high ground for Air!
        let onLedge = (p.y <= 730 && (p.x >= 4940 && p.x <= 5160));

        // IN STAGE 2: "воздух которому туда не надо"!
        // Air stays on the safe perimeter ledge/flank and NEVER pushes into the maze!
        if (storyTrials.stage === 2) {
            if (!onLedge && p.onGround && st.jumpCooldown <= 0) {
                let dxL = targetLedgeX - p.x;
                if (Math.abs(dxL) > 20) {
                    if (dxL > 0) inp.right = true; else inp.left = true;
                } else {
                    requestJump(15);
                    st.jumpCooldown = 32;
                }
            }
            // Air snipes at any enemies from distance up to 650px away
            let airTgt = getNearestStoryTrialTarget(p);
            if (airTgt) {
                let dx = airTgt.x - p.x;
                let dist = Math.hypot(dx, airTgt.y - p.y);
                if (dist <= 650 && st.attackCooldown <= 0) {
                    inp.attack = true;
                    st.attackCooldown = 60 + Math.floor(Math.random() * 15);
                }
            }
            return inp;
        }

        // IN STAGE 4: Dedicated Boss Support & Snipe Positioning
        if (storyTrials.stage === 4 && storyTrials.demon) {
            let d = storyTrials.demon;
            let dx = d.x - p.x;
            let dy = d.y - p.y;
            let dist = Math.hypot(dx, dy);

            // If Demon gets too close (< 180px), Air disengages!
            if (dist < 180) {
                inp.dash = true;
                if (dx > 0) inp.left = true; else inp.right = true;
                if (p.onGround && st.jumpCooldown <= 0) {
                    requestJump(15);
                    st.jumpCooldown = 28;
                }
            } else if (dist > 380) {
                // Move towards Demon to stay in optimal sniping distance!
                if (dx > 0) inp.right = true; else inp.left = true;
            } else {
                // In sweet spot (180..380px): strafe and perform high aero-hops!
                if (p.onGround && Math.random() < 0.08 && st.jumpCooldown <= 0) {
                    requestJump(14);
                    st.jumpCooldown = 32;
                }
            }

            // Rapid-fire binding traps: Air relentlessly peppers the Demon!
            if (dist <= 650 && st.attackCooldown <= 0) {
                inp.attack = true;
                st.attackCooldown = 60 + Math.floor(Math.random() * 15);
            }
            return inp;
        }

        // Other stages: Seek high ground and rain down traps
        if (!onLedge && p.onGround && st.jumpCooldown <= 0 && storyTrials.mannequins.length > 0) {
            let dxL = targetLedgeX - p.x;
            if (Math.abs(dxL) > 20) {
                if (dxL > 0) inp.right = true; else inp.left = true;
            } else {
                requestJump(15);
                st.jumpCooldown = 32;
            }
        }

        let untied = storyTrials.mannequins.find(m => m.hp > 0 && m.state !== 'TIED');
        let airTgt = untied ? { x: untied.x, y: untied.y - 25 } : getNearestStoryTrialTarget(p);

        if (airTgt) {
            let dx = airTgt.x - p.x;
            let dist = Math.hypot(dx, airTgt.y - p.y);

            // Maintain safe distance (180..380px)
            if (dist > 380) {
                if (dx > 0) inp.right = true; else inp.left = true;
            } else if (dist < 130 && !onLedge) {
                if (dx > 0) inp.left = true; else inp.right = true;
            }

            // Throw binding wind trap up to 600px away!
            if (dist <= 600 && st.attackCooldown <= 0) {
                inp.attack = true;
                st.attackCooldown = 20 + Math.floor(Math.random() * 8);
            }
        }

    } else {
        // --- EARTH / MELEE HERO: Agile Dual-Dagger Punisher ---
        if (storyTrials.stage === 4 && storyTrials.demon) {
            let d = storyTrials.demon;
            let dx = d.x - p.x;
            let dist = Math.abs(dx);
            let isDemonTied = (d.tiedTimer > 0);
            let isDemonVulnerable = (d.state === 'RECOVER' || d.state === 'STAND' || isDemonTied);

            if (isDemonVulnerable) {
                // Punish window! Charge in aggressively!
                if (dist > 35) {
                    if (dx > 0) inp.right = true; else inp.left = true;
                    if (dist > 80) inp.dash = true; // Sprint strike!
                }
                if (dist <= 80 && st.attackCooldown <= 0) {
                    inp.attack = true;
                    st.attackCooldown = isDemonTied ? 10 : 16;
                }
            } else {
                // Demon is active / dangerous: keep safe spacing (130..190px)!
                if (dist < 130) {
                    if (dx > 0) inp.left = true; else inp.right = true;
                    inp.dash = true;
                } else if (dist > 200) {
                    if (dx > 0) inp.right = true; else inp.left = true;
                }
            }
            return inp;
        }
        let meleeTgt = tiedMannequin ? { x: tiedMannequin.x, y: tiedMannequin.y - 25 } : getNearestStoryTrialTarget(p);

        if (meleeTgt) {
            let dx = meleeTgt.x - p.x;
            let dy = meleeTgt.y - p.y;
            let dist = Math.hypot(dx, dy);

            // Jump to higher ledge if needed
            if (dy < -35 && Math.abs(dx) < 130 && st.jumpCooldown <= 0 && p.onGround) {
                requestJump(14);
                st.jumpCooldown = 30;
            }

            // Close in for melee strike
            let targetRange = tiedMannequin ? 32 : (36 + st.caution * 6);
            if (Math.abs(dx) > targetRange) {
                if (dx > 0) inp.right = true; else inp.left = true;
                if (tiedMannequin && Math.abs(dx) > 70) inp.dash = true; // Sprint to punish bound enemy!
            }

            // Execute rapid double-dagger strikes
            if (dist <= 75 && st.attackCooldown <= 0) {
                inp.attack = true;
                st.attackCooldown = tiedMannequin ? 12 : (18 + Math.floor(Math.random() * 8));
            }
        }
    }

    return inp;
}

// Draw the entire Trials Arena, Maze, Mannequins, Targets, Demon Boss & HUD
function drawStoryTrials() {
    if (!ctx || !storyTrials || !storyTrials.active) return;
    let now = Date.now();

    // 0. Dedicated Ancient Trials Chamber Backdrop (X: 4800..6300, Y = 430..870)
    ctx.save();
    let bgGrad = ctx.createLinearGradient(4800, 430, 4800, 870);
    bgGrad.addColorStop(0, "#080c14");
    bgGrad.addColorStop(0.5, "#0d1322");
    bgGrad.addColorStop(1, "#141c2e");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(4780, 430, 1540, 440);

    // Stone Pillars in background
    ctx.fillStyle = "#162032";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    let pilX = [4850, 5050, 5250, 5450, 5650, 5850, 6050, 6250];
    for (let px of pilX) {
        ctx.fillRect(px - 14, 440, 28, 410);
        ctx.strokeRect(px - 14, 440, 28, 410);
    }

    // Glowing Runic Torches
    let torchX = [4950, 5350, 5750, 6150];
    for (let tx of torchX) {
        ctx.fillStyle = "#78350f";
        ctx.fillRect(tx - 3, 670, 6, 20);
        let fGrad = ctx.createRadialGradient(tx, 665, 2, tx, 665, 28);
        fGrad.addColorStop(0, "rgba(56, 189, 248, 0.7)");
        fGrad.addColorStop(0.5, "rgba(147, 51, 234, 0.3)");
        fGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(tx, 665, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(tx, 665, 5 + Math.sin(now * 0.01 + tx) * 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Chamber Floor & Boundary Walls
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.fillRect(4780, 850, 1540, 50);
    ctx.strokeRect(4780, 850, 1540, 50);
    ctx.fillRect(4780, 430, 1540, 25);
    ctx.strokeRect(4780, 430, 1540, 25);
    ctx.fillRect(4780, 440, 25, 420);
    ctx.strokeRect(4780, 440, 25, 420);
    if (!storyTrials.trialsCleared) {
        ctx.fillRect(6295, 440, 25, 420);
        ctx.strokeRect(6295, 440, 25, 420);
    } else {
        // Grand open archway leading directly into the Chamber of Ancient Power
        let ax = 6295;
        ctx.save();

        // 1. Soft atmospheric light pouring into the corridor
        let lightGrad = ctx.createLinearGradient(ax - 70, 640, ax + 130, 640);
        lightGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        lightGrad.addColorStop(0.35, "rgba(56, 189, 248, 0.08)");
        lightGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.18)");
        lightGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = lightGrad;
        ctx.fillRect(ax - 60, 455, 190, 395);

        // 2. Carved stone archway lintel & upper jambs (overhead only: y = 430..535)
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ax - 20, 430);
        ctx.lineTo(ax + 35, 430);
        ctx.lineTo(ax + 35, 515);
        ctx.quadraticCurveTo(ax + 8, 540, ax - 20, 515);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing runic keystone in the upper arch
        ctx.fillStyle = "#38bdf8";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(ax + 8, 475, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("ᚱ", ax + 8, 479);

        // Arch side pillars above walking height (y: 435..520)
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
        ctx.lineWidth = 1.8;
        ctx.fillRect(ax - 12, 440, 14, 80);
        ctx.strokeRect(ax - 12, 440, 14, 80);

        // Floor threshold marker with soft cyan glow (walkway is wide open!)
        let floorGlow = ctx.createRadialGradient(ax + 10, 850, 4, ax + 10, 850, 65);
        floorGlow.addColorStop(0, "rgba(56, 189, 248, 0.4)");
        floorGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = floorGlow;
        ctx.fillRect(ax - 50, 836, 120, 18);

        // 3. Floating passage guide banner
        let bobY = Math.sin(Date.now() * 0.005) * 4;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✨ ПРОХОД В ЗАЛ СИЛЫ →", ax - 50, 715 + bobY);
        ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
        ctx.font = "11px sans-serif";
        ctx.fillText("Древний сундук ждёт", ax - 50, 733 + bobY);
        ctx.restore();
    }
    ctx.restore();

    // 2. Elevated Arena Battle Ledges
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    // Left ledge: X: 4960..5140, Y: 720
    ctx.fillRect(4960, 720, 180, 18);
    ctx.strokeRect(4960, 720, 180, 18);
    // Right ledge: X: 5960..6140, Y: 720
    ctx.fillRect(5960, 720, 180, 18);
    ctx.strokeRect(5960, 720, 180, 18);
    ctx.restore();

    // 2.5 Central Assembly Circle (X = 5550, Y = 850) - Active when assembling party
    if (storyTrials.state === 'WAITING_FOR_CENTER') {
        ctx.save();
        let cx = 5550, cy = 848;
        let t = now * 0.002;
        let inCount = storyTrials.inCenterCount || 0;
        let readyProg = (storyTrials.centerReadyTimer || 0) / 30; // 0..1

        // Pulsing ground glow
        let glowGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 85);
        glowGrad.addColorStop(0, inCount >= 3 ? "rgba(253, 224, 71, 0.45)" : "rgba(56, 189, 248, 0.35)");
        glowGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 85, 26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Outer rotating runic ring
        ctx.strokeStyle = inCount >= 3 ? "#fde047" : "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = inCount >= 3 ? "#f59e0b" : "#0284c7";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 75, 22, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Inner rune ring
        ctx.beginPath();
        ctx.ellipse(cx, cy, 48, 15, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 3 Ritual Markers around circle for the 3 heroes
        for (let i = 0; i < 3; i++) {
            let ang = t + (i * Math.PI * 2) / 3;
            let rx = cx + Math.cos(ang) * 58;
            let ry = cy + Math.sin(ang) * 18;
            ctx.fillStyle = (i < inCount) ? "#fde047" : "#64748b";
            ctx.beginPath();
            ctx.arc(rx, ry, (i < inCount) ? 5 : 3.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Ready progress ring if charging
        if (readyProg > 0) {
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 80, 24, 0, -Math.PI / 2, -Math.PI / 2 + readyProg * Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }

    // 3. Stage 2: Overhead Logic Maze (X: 5440 .. 5660, Y: 530 .. 720) - ONLY during Stage 2
    if (storyTrials.stage === 2) {
        ctx.save();
        let mLeft = 5440, mRight = 5660, mTop = 530, mBottom = 720;

        // Outer frame
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.fillRect(mLeft, mTop, mRight - mLeft, mBottom - mTop);
        ctx.strokeRect(mLeft, mTop, mRight - mLeft, mBottom - mTop);

        // Internal Maze Stone Walls (creating the channel)
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 6;
        ctx.beginPath();
        // Divider 1 (vertical from roof down)
        ctx.moveTo(5510, mTop); ctx.lineTo(5510, 650);
        // Divider 2 (horizontal across)
        ctx.moveTo(5510, 650); ctx.lineTo(5600, 650);
        // Divider 3 (vertical from bottom up)
        ctx.moveTo(5600, 650); ctx.lineTo(5600, 590);
        // Bottom inner wall
        ctx.moveTo(mLeft, 680); ctx.lineTo(5520, 680);
        ctx.stroke();

        // Bottom Entrance Gap & Breakable Wall
        if (!storyTrials.mazeWallBroken) {
            // Grey Breakable Stone Wall
            ctx.fillStyle = "#64748b";
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2;
            ctx.fillRect(5520, 714, 60, 16);
            ctx.strokeRect(5520, 714, 60, 16);
            // Cracks
            ctx.strokeStyle = "#334155";
            ctx.beginPath();
            ctx.moveTo(5535, 715); ctx.lineTo(5550, 722); ctx.lineTo(5565, 728);
            ctx.stroke();
        } else {
            // Open glowing water channel entrance
            ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
            ctx.fillRect(5520, 716, 60, 14);
        }

        // Bullseye Target at (5550, 565)
        let tgtX = 5550, tgtY = 565;
        ctx.save();
        if (storyTrials.mazeTargetHit) {
            ctx.fillStyle = "#fde047";
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(tgtX, tgtY, 14, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.arc(tgtX, tgtY, 14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(tgtX, tgtY, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.arc(tgtX, tgtY, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
    }

    // 4. Stage 3: 5 Scattered Bullseye Targets
    if (storyTrials.stage === 3) {
        for (let trg of storyTrials.targets) {
            ctx.save();
            let bob = Math.sin(now * 0.005 + trg.id) * 3;
            ctx.fillStyle = "#ef4444";
            ctx.shadowColor = "#ef4444";
            ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(trg.x, trg.y + bob, trg.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(trg.x, trg.y + bob, trg.r * 0.65, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.arc(trg.x, trg.y + bob, trg.r * 0.35, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
    }

    // 5. Training Demonic Mannequins (Articulated Wooden Sparring Dummy with Demon Horns & Target Rune)
    for (let m of storyTrials.mannequins) {
        ctx.save();
        let mx = m.x, my = m.y;
        let dir = m.facingRight ? 1 : -1;
        let walkBob = (m.state === 'WALK') ? Math.sin(now * 0.015 + m.id * 2) * 2.5 : 0;
        let strikeSwing = (m.state === 'STRIKE') ? (m.strikeTimer / 16) : 0;
        let windupTension = (m.state === 'WINDUP') ? (1 - m.strikeTimer / 28) : 0;

        ctx.translate(mx, my + walkBob);

        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wooden stand base (tripod mount)
        ctx.fillStyle = "#3e2723";
        ctx.strokeStyle = "#5d4037";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(10, -8); ctx.lineTo(-10, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Central dark-wood pole / post
        ctx.fillStyle = "#4e342e";
        ctx.fillRect(-5, -38, 10, 30);

        // Heavy carved wooden dummy torso
        let torsoGrad = ctx.createLinearGradient(-14, -48, 14, -18);
        torsoGrad.addColorStop(0, "#5d4037");
        torsoGrad.addColorStop(0.5, "#3e2723");
        torsoGrad.addColorStop(1, "#271c19");
        ctx.fillStyle = torsoGrad;
        ctx.strokeStyle = "#8d6e63";
        ctx.lineWidth = 1.5;
        if (ctx.roundRect) {
            ctx.roundRect(-14, -48, 28, 30, 4);
            ctx.fill(); ctx.stroke();
        } else {
            ctx.fillRect(-14, -48, 28, 30);
            ctx.strokeRect(-14, -48, 28, 30);
        }

        // Iron/Brass reinforcement bands on torso
        ctx.fillStyle = "#b45309";
        ctx.fillRect(-14, -43, 28, 3.5);
        ctx.fillRect(-14, -28, 28, 3.5);

        // Target Runemark on chest (Bullseye)
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(0, -34, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, -34, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(0, -34, 2, 0, Math.PI * 2); ctx.fill();

        // Wooden Sparring Arms holding practice daggers
        let armAngle = (m.state === 'WINDUP') ? (-0.65 * windupTension * dir) : 
                       ((m.state === 'STRIKE') ? (0.85 * strikeSwing * dir) : (dir * 0.15));
        ctx.save();
        ctx.translate(0, -38);
        ctx.rotate(armAngle);
        // Wooden arm beam
        ctx.fillStyle = "#6d4c41";
        ctx.fillRect(dir > 0 ? -4 : -26, -4, 30, 8);
        // Practice blade
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (dir > 0) {
            ctx.moveTo(24, -8); ctx.lineTo(40, 0); ctx.lineTo(24, 8);
        } else {
            ctx.moveTo(-24, -8); ctx.lineTo(-40, 0); ctx.lineTo(-24, 8);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Carved Demonic Training Head / Mask
        ctx.save();
        ctx.translate(0, -56);
        // Wooden head block
        ctx.fillStyle = "#3e2723";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-9, -12, 18, 16);
        ctx.strokeRect(-9, -12, 18, 16);
        // Small demonic horns
        ctx.fillStyle = "#7c3aed";
        ctx.beginPath();
        ctx.moveTo(-7, -12); ctx.lineTo(-12, -22); ctx.lineTo(-3, -12);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(7, -12); ctx.lineTo(12, -22); ctx.lineTo(3, -12);
        ctx.fill();
        // Glowing purple eye slits
        ctx.fillStyle = "#e879f9";
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 8;
        ctx.fillRect(dir > 0 ? 1 : -7, -6, 6, 2.5);
        ctx.restore();

        // Hit flash overlay
        if (m.hitFlash > 0) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.beginPath();
            ctx.arc(0, -32, 26, 0, Math.PI * 2);
            ctx.fill();
        }

        // Windup telegraph
        if (m.state === 'WINDUP') {
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 12;
            ctx.beginPath();
            let startAngle = m.facingRight ? -0.4 : Math.PI - 0.4;
            let endAngle = m.facingRight ? 0.4 : Math.PI + 0.4;
            ctx.arc(0, -30, 50, startAngle, endAngle);
            // Blade tip glint spark (visual telegraph)
            let glintX = m.facingRight ? 45 : -45;
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = "#f43f5e";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(glintX, -30, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Tied / Bound by Air Wind Trap
        if (m.state === 'TIED') {
            ctx.save();
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 2.5;
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 10;
            let tiedTime = now * 0.01;
            for (let ring = 0; ring < 3; ring++) {
                let ry = -42 + ring * 14;
                let rxOff = Math.sin(tiedTime * 4 + ring) * 4;
                ctx.beginPath();
                ctx.ellipse(rxOff, ry, 18, 6, Math.sin(tiedTime * 2 + ring) * 0.3, 0, Math.PI * 2);
                ctx.stroke();
            }
            // Swirling wind particles around dummy
            ctx.fillStyle = "#ffffff";
            for (let wp = 0; wp < 4; wp++) {
                let ang = tiedTime * 6 + (wp * Math.PI / 2);
                let wpx = Math.cos(ang) * 22;
                let wpy = -30 + Math.sin(ang) * 12;
                ctx.beginPath();
                ctx.arc(wpx, wpy, 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        ctx.restore();
    }

    // 6. Stage 4: Trials Demon Boss (Unique Towering Demonic Guardian)
    if (storyTrials.stage === 4 && storyTrials.demon) {
        let d = storyTrials.demon;

        if (d.state !== 'TELEPORT_IN') {
            ctx.save();
            let dx = d.x, dy = d.y;
            let dir = d.facingRight ? 1 : -1;
            let walkBob = (d.state === 'WALK' && (!d.tiedTimer || d.tiedTimer <= 0)) ? Math.sin(now * 0.012) * 2.5 : 0;
            let alpha = (d.state === 'TELEPORT_OUT') ? Math.max(0.12, d.stateTimer / 26) : 1;
            ctx.globalAlpha = alpha;

            ctx.translate(dx, dy + walkBob);

        // Ground shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.beginPath();
        ctx.ellipse(0, 80, 36, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Swirling demonic violet / crimson flame aura
        ctx.save();
        let auraGrad = ctx.createRadialGradient(0, 35, 15, 0, 35, 55);
        auraGrad.addColorStop(0, "rgba(168, 85, 247, 0.4)");
        auraGrad.addColorStop(0.6, "rgba(225, 29, 72, 0.2)");
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 35, 55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Heavy obsidian/crimson armored legs
        ctx.strokeStyle = "#1e1b4b";
        ctx.fillStyle = "#311042";
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-16, 52, 10, 28, 3); else ctx.fillRect(-16, 52, 10, 28);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(6, 52, 10, 28, 3); else ctx.fillRect(6, 52, 10, 28);
        ctx.fill(); ctx.stroke();

        // Massive hulking demonic torso & breastplate
        let chestGrad = ctx.createLinearGradient(-22, 10, 22, 54);
        chestGrad.addColorStop(0, "#4c0519");
        chestGrad.addColorStop(0.5, "#18181b");
        chestGrad.addColorStop(1, "#3b0764");
        ctx.fillStyle = chestGrad;
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-22, 16);
        ctx.lineTo(22, 16);
        ctx.lineTo(16, 54);
        ctx.lineTo(-16, 54);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Demonic core runemark on chest (pulsing crimson heart)
        let coreGlow = 0.6 + Math.sin(now * 0.008) * 0.4;
        ctx.fillStyle = `rgba(244, 63, 94, ${coreGlow})`;
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 32, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Spiked demonic pauldrons (shoulders)
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-22, 16); ctx.lineTo(-32, 6); ctx.lineTo(-24, 2); ctx.lineTo(-18, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(22, 16); ctx.lineTo(32, 6); ctx.lineTo(24, 2); ctx.lineTo(18, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Arms holding dark flame greatsword
        ctx.save();
        let armSwing = (d.state === 'SLAM' || d.state === 'POWER_WAVE') ? 0.8 : (d.state === 'RECOVER' ? 1.3 : (dir * 0.2));
        ctx.translate(dir * 14, 24);
        ctx.rotate(armSwing);
        let bladeLen = 54;
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.lineTo(6, bladeLen); ctx.lineTo(0, bladeLen + 12); ctx.lineTo(-6, bladeLen);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, bladeLen + 6); ctx.stroke();
        ctx.restore();

        // Terrifying horned demon head / skull helm
        ctx.save();
        ctx.translate(0, 4);
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = "#881337";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Sweeping jagged demon horns
        ctx.fillStyle = "#e11d48";
        ctx.strokeStyle = "#4c0519";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.quadraticCurveTo(-22, -24, -28, -32);
        ctx.quadraticCurveTo(-14, -20, -3, -12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(8, -8);
        ctx.quadraticCurveTo(22, -24, 28, -32);
        ctx.quadraticCurveTo(14, -20, 3, -12);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Glowing menacing eye slits
        ctx.fillStyle = "#ef4444";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(dir > 0 ? 3 : -7, -1, 4, 1.8, dir * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (typeof window.drawSantaHat === 'function') {
            window.drawSantaHat(ctx, 0, -11, { facingRight: dir > 0, scale: 1.16 });
        }
        ctx.restore();

        // Hit flash overlay
        if (d.hitFlash > 0) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
            ctx.beginPath();
            ctx.arc(0, 35, 45, 0, Math.PI * 2);
            ctx.fill();
        }

        // Bound by Air Trap Visuals
        if (d.tiedTimer > 0) {
            ctx.save();
            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 3;
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 12;
            let tiedTime = now * 0.01;
            for (let ring = 0; ring < 3; ring++) {
                let ry = 18 + ring * 22;
                let rxOff = Math.sin(tiedTime * 4 + ring) * 6;
                ctx.beginPath();
                ctx.ellipse(rxOff, ry, 34, 10, Math.sin(tiedTime * 2 + ring) * 0.3, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        }

        ctx.restore();
    }

        // Teleport arrival rune telegraph
        if (d.state === 'TELEPORT_IN') {
            let prog = 1 - (d.stateTimer / 30);
            let glowRad = 35 + prog * 15;
            let tGrad = ctx.createRadialGradient(d.teleportTargetX, 850 - 4, 8, d.teleportTargetX, 850 - 4, glowRad);
            tGrad.addColorStop(0, "rgba(192, 132, 252, 0.85)");
            tGrad.addColorStop(0.5, "rgba(225, 29, 72, 0.5)");
            tGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = tGrad;
            ctx.beginPath();
            ctx.ellipse(d.teleportTargetX, 850 - 4, glowRad, 14, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = `rgba(244, 63, 94, ${0.7 + Math.sin(now * 0.02) * 0.3})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(d.teleportTargetX, 850 - 4, glowRad, 14, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 12;
        }

        if (d.interruptedTimer > 0) {
            ctx.save();
            let staggerAngle = now * 0.008;
            for (let s = 0; s < 3; s++) {
                let a = staggerAngle + s * (Math.PI * 2 / 3);
                let sx = d.x + Math.cos(a) * 18;
                let sy = d.y - 40 + Math.sin(a) * 6;
                ctx.fillStyle = "#38bdf8";
                ctx.shadowColor = "#00e5ff";
                ctx.shadowBlur = 8;
                ctx.fillRect(sx - 2, sy - 2, 4, 4);
            }
            ctx.restore();
        }

        if (d.state === 'RECOVER' && Math.random() < 0.25) {
            storyTrials.particles.push({
                x: d.x + (Math.random() - 0.5) * 24,
                y: d.y + 40,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -Math.random() * 2 - 1,
                color: Math.random() < 0.5 ? "#a855f7" : "#ef4444",
                size: 2.5 + Math.random() * 2,
                timer: 20
            });
        }

        if (d.state === 'WINDUP_LEAP') {
            let prog = 1 - (d.stateTimer / 48);
            ctx.save();
            ctx.fillStyle = "rgba(168, 85, 247, 0.4)";
            ctx.shadowColor = "#9333ea";
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.ellipse(d.x, 850 - 2, 28 + prog * 10, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.fillStyle = "#9333ea";
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 12;
        for (let sw of d.shockwaves) {
            ctx.beginPath();
            ctx.arc(sw.x, 850 - 15, 20, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let pw of d.powerWaves) {
            ctx.fillStyle = "#dc2626";
            ctx.shadowColor = "#ef4444";
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(pw.x, pw.y, 16, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 7. Particles
    ctx.save();
    for (let pt of storyTrials.particles) {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // 8. Trials Screen HUD (Minimalist Warnings Dots, Stage 3 Timer & Elegant Boss Bar)
    if (storyTrials.active) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        // Minimalist 3-pip warning indicator (no wordy box!)
        for (let wi = 0; wi < 3; wi++) {
            ctx.beginPath();
            ctx.arc(32 + wi * 16, 56, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = (wi < storyTrials.warnings) ? "#f59e0b" : "rgba(148, 163, 184, 0.25)";
            ctx.fill();
            ctx.strokeStyle = "rgba(226, 232, 240, 0.5)";
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        if (storyTrials.stage === 3) {
            let remSec = Math.max(0, storyTrials.targetTimer / 60).toFixed(1);
            let isUrgent = storyTrials.targetTimer < 180;
            ctx.fillStyle = isUrgent ? "#fca5a5" : "#f8fafc";
            ctx.shadowColor = "rgba(0,0,0,0.9)";
            ctx.shadowBlur = 8;
            ctx.font = "700 18px Georgia, 'Times New Roman', serif";
            ctx.textAlign = "center";
            ctx.fillText(`${remSec}`, canvas.width / 2, 42);
            ctx.shadowBlur = 0;
        }

        if (storyTrials.stage === 4 && storyTrials.demon && typeof window.drawElegantSilksongBossBar === 'function') {
            let d = storyTrials.demon;
            window.drawElegantSilksongBossBar(ctx, "СТРАЖ ИСПЫТАНИЙ", d.hp, d.maxHp, d.hp <= d.maxHp * 0.5);
        }

        // In-game notices (e.g. heal forbidden)
        if (storyTrials.noticeTimer > 0 && storyTrials.noticeText) {
            ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 2;
            let nw = 340;
            ctx.beginPath();
            ctx.roundRect(canvas.width / 2 - nw / 2, canvas.height - 85, nw, 32, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fca5a5";
            ctx.font = "bold 13px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(storyTrials.noticeText, canvas.width / 2, canvas.height - 64);
        }

        // Announcement Banner
        if (storyTrials.announcementTimer > 0 && storyTrials.announcement) {
            let bw = Math.min(680, canvas.width - 32);
            ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
            ctx.strokeStyle = storyTrials.announcementColor;
            ctx.lineWidth = 2.5;
            ctx.shadowColor = storyTrials.announcementColor;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.roundRect(canvas.width / 2 - bw / 2, 98, bw, 42, 10);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = storyTrials.announcementColor;
            ctx.font = "900 16px 'Segoe UI', Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(storyTrials.announcement, canvas.width / 2, 125);
        }
        ctx.restore();
    }
}

// =============================================================================
// STORY MODE MECHANICS HANDBOOK ("СЮЖЕТ: СПРАВОЧНИК" — PURE MECHANICS, NO LORE)
// =============================================================================
let currentStoryHandbookTab = 'ENERGY';

function openStoryHandbookModal(initialTab = 'ENERGY') {
    let modal = document.getElementById('story-handbook-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    selectStoryHandbookTab(initialTab);
}
window.openStoryHandbookModal = openStoryHandbookModal;

function closeStoryHandbookModal() {
    let modal = document.getElementById('story-handbook-modal');
    if (modal) modal.style.display = 'none';
}
window.closeStoryHandbookModal = closeStoryHandbookModal;

function selectStoryHandbookTab(tabId) {
    currentStoryHandbookTab = tabId || 'ENERGY';
    let tabs = document.querySelectorAll('.story-hb-tab-btn');
    tabs.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === currentStoryHandbookTab);
    });
    renderStoryHandbookContent(currentStoryHandbookTab);
}
window.selectStoryHandbookTab = selectStoryHandbookTab;

function renderStoryHandbookContent(tabId) {
    let body = document.getElementById('story-handbook-body');
    if (!body) return;

    const card = (border, title, html) => `
        <div style="background: rgba(10, 18, 36, 0.88); border: 1.5px solid ${border}; border-radius: 12px; padding: 14px 16px; text-align: left;">
            <div style="font-size: 15px; font-weight: 900; color: ${border}; margin-bottom: 8px; letter-spacing: 0.5px;">${title}</div>
            <div style="font-size: 13px; color: #dbeafe; line-height: 1.55;">${html}</div>
        </div>
    `;

    const badge = (text, color = '#38bdf8') =>
        `<span style="display:inline-block; padding: 2px 7px; border-radius: 6px; font-size: 11.5px; font-weight: 800; color: ${color}; background: rgba(15,23,42,0.9); border: 1px solid ${color}; margin: 0 2px;">${text}</span>`;

    if (tabId === 'ENERGY') {
        body.innerHTML = [
            card('#38bdf8', '⚡ Шкала энергии (0% – 100%)', `
                • <b>До получения голубой силы:</b> шкала энергии отсутствует и не мешает игре — все действия не тратят энергию.<br>
                • <b>После получения голубой силы:</b> рядом со здоровьем каждого героя появляется его личная полоска энергии.<br>
                • Если энергии не хватает на оружие, герой переходит на <b>рукопашный удар</b> (<b>0%</b> энергии, урон <b>0.33</b>, малая дальность).
            `),
            card('#7dd3fc', '✨ Оружие из твёрдого света (Вода и Земля)', `
                • <b>Призвать оружие:</b> зажмите ${badge('S', '#38bdf8')} — стоит <b>2%</b> энергии.<br>
                • <b>Убрать оружие:</b> коротко нажмите ${badge('S', '#38bdf8')} — оружие исчезает, расход энергии прекращается.<br>
                • <b>Пассивный расход:</b> пока оружие призвано, оно тратит <b>1% энергии в секунду</b>. При 0% энергии оружие рассеивается само.<br>
                • <b>Совет:</b> всегда убирайте оружие вне боя, чтобы не тратить запас зря.<br>
                • У <b>Воздуха</b> нет оружия света на ${badge('S', '#facc15')} — его ловушка с грузиками всегда готова и не требует поддержания.
            `),
            card('#c084fc', '😈 Порог Демона у Воды (< 33% энергии)', `
                • Нижняя треть шкалы Воды (<b>0% – 33%</b>) подсвечена фиолетовым.<br>
                • Как только энергия Воды падает <b>ниже 33%</b>, пробуждается облик Демона (вместо меча света — демонический кинжал).<br>
                • <b>Успокоение:</b> стойте полностью неподвижно без действий и без оружия <b>4 секунды</b> — облик Демона утихнет.<br>
                • <b>Рецидив:</b> при энергии ниже 33% призыв оружия света или частые рывки/капельки снова пробудят Демона.<br>
                • Восстановление энергии до <b>33% и выше</b> полностью возвращает обычный режим.
            `),
            card('#fbbf24', '🔥 Восстановление энергии', `
                • <b>Скамейка с костром:</b> мгновенно восстанавливает <b>100%</b> энергии всей команде.<br>
                • <b>Скамейка без огня:</b> плавно восстанавливает энергию, пока команда сидит на скамейке.<br>
                • Некоторые боевые действия (например, сфера/рывок мастера) также возвращают часть энергии.
            `)
        ].join('');
    } else if (tabId === 'ATTACKS') {
        body.innerHTML = [
            card('#38bdf8', '💧 Вода — Меч / Демонический кинжал', `
                • <b>Атака ${badge('X', '#38bdf8')}:</b> удар вперёд; ${badge('▲ + X', '#38bdf8')} — удар вверх; ${badge('▼ + X', '#38bdf8')} в воздухе — <b>пого-удар</b> вниз с отскоком от врагов и шипов.<br>
                • <b>Оружие:</b> во время испытания — физический меч; после получения голубой силы — <b>меч из твёрдого света</b> (призыв на ${badge('S', '#38bdf8')}).<br>
                • <b>Расход энергии (после голубой силы):</b> <b>1.5%</b> за удар.
            `),
            card('#4ade80', '🌿 Земля — 2 коротких быстрых кинжала', `
                • <b>Атака ${badge('X', '#4ade80')}:</b> сверхбыстрые парные удары двумя короткими кинжалами.<br>
                • <b>Оружие:</b> во время испытания — парные охотничьи кинжалы; после голубой силы — <b>2 коротких кинжала из твёрдого света</b>.<br>
                • <b>Расход энергии (после голубой силы):</b> <b>0.75%</b> за удар (вдвое дешевле меча Воды!).<br>
                • <b>Комбо ${badge('X + C', '#4ade80')}:</b> выпад с разгоном и акробатический кувырок назад с отскоком от врага.
            `),
            card('#facc15', '💨 Воздух — Ловушка с грузиками', `
                • <b>Атака ${badge('X', '#facc15')}:</b> бросает <b>ловушку с грузиками</b> вперёд (или вверх/вниз с направлением). Связывает врагов и сбивает удалённые цели.<br>
                • <b>Кнопка ${badge('S', '#94a3b8')}:</b> не используется — ловушка бросается напрямую на ${badge('X', '#facc15')} без призыва и без пассивного расхода.<br>
                • <b>Расход энергии (после голубой силы):</b> <b>4%</b> за бросок ловушки.
            `),
            card('#94a3b8', '📊 Сводная таблица расхода энергии (после голубой силы)', `
                <table class="codex-table" style="width:100%; border-collapse: collapse; font-size: 12.5px; margin-top: 4px;">
                    <thead>
                        <tr style="border-bottom: 1px solid rgba(148,163,184,0.3); color: #7dd3fc;">
                            <th style="text-align:left; padding:6px;">Действие</th>
                            <th style="text-align:left; padding:6px;">Клавиша</th>
                            <th style="text-align:right; padding:6px;">Энергия</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Призыв оружия света (Вода / Земля)</td><td style="padding:6px;">Зажать S</td><td style="padding:6px; text-align:right; color:#38bdf8;"><b>2%</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Поддержание оружия света</td><td style="padding:6px;">Активно</td><td style="padding:6px; text-align:right; color:#38bdf8;"><b>1% / сек</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Удар Воды</td><td style="padding:6px;">X</td><td style="padding:6px; text-align:right; color:#38bdf8;"><b>1.5%</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Удар Земли (2 кинжала)</td><td style="padding:6px;">X</td><td style="padding:6px; text-align:right; color:#4ade80;"><b>0.75%</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Бросок ловушки Воздуха</td><td style="padding:6px;">X</td><td style="padding:6px; text-align:right; color:#facc15;"><b>4%</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Поток ветра (Воздух)</td><td style="padding:6px;">F</td><td style="padding:6px; text-align:right; color:#facc15;"><b>5%</b></td></tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);"><td style="padding:6px;">Капелька воды (Вода)</td><td style="padding:6px;">F</td><td style="padding:6px; text-align:right; color:#38bdf8;"><b>10%</b></td></tr>
                        <tr><td style="padding:6px;">Рывок / удержание спринта</td><td style="padding:6px;">C</td><td style="padding:6px; text-align:right; color:#cbd5e1;"><b>2% / 1.5% в сек</b></td></tr>
                    </tbody>
                </table>
            `)
        ].join('');
    } else if (tabId === 'ABILITIES') {
        body.innerHTML = [
            card('#38bdf8', '💧 Капелька воды (Вода — клавиша F)', `
                • Доступна с самого начала после пробуждения силы.<br>
                • Запускает управляемую каплю воды — пока она летит, вы направляете её <b>стрелками</b>, а мир слегка замедляется.<br>
                • <b>Лечение союзника:</b> попадите каплей в раненого союзника (или в себя после короткой задержки), чтобы восстановить <b>+0.5 HP</b>.<br>
                • <b>Урон и головоломки:</b> наносит урон врагам, разрушает треснувшие стены и активирует цели в лабиринте.<br>
                • <b>Перезарядка:</b> <b>1.5 сек</b> (отображается тонкой дугой над головой).<br>
                • <b>Стоимость:</b> <b>0%</b> до голубой силы • <b>10%</b> энергии после голубой силы.
            `),
            card('#facc15', '💨 Поток ветра (Воздух — клавиша F)', `
                • Выпускает мощный направленный <b>поток ветра вперёд</b>.<br>
                • <b>Урон:</b> наносит <b>0.5 урона</b> всем врагам в конусе.<br>
                • <b>Контроль:</b> сильно <b>отбрасывает врагов назад</b> и сдувает вражеские споры/снаряды.<br>
                • <b>Стоимость:</b> <b>0%</b> до голубой силы • <b>5%</b> энергии после голубой силы.
            `),
            card('#00ffcc', '💨 Рывок и Спринт (клавиша C)', `
                • Открывается после активации Свитка Рывка на скамейке.<br>
                • Короткое нажатие ${badge('C', '#00ffcc')} — резкий рывок вперёд (в том числе в воздухе, один раз до касания земли).<br>
                • Удержание ${badge('C', '#00ffcc')} — ускоренный бег.<br>
                • <b>Стоимость (после голубой силы):</b> <b>2%</b> за рывок + <b>1.5% в секунду</b> при удержании бега.<br>
                • Выбранный Мастер свитка получает <b>+20%</b> к скорости и дальности рывка.
            `)
        ].join('');
    } else {
        body.innerHTML = [
            card('#4ade80', '💚 Лечение команды (клавиша A)', `
                • Открывается после получения и активации Свитка Лечения.<br>
                • Попадания по врагам заполняют <b>общую шкалу лечения команды</b> (включая рукопашные удары).<br>
                • Удерживайте ${badge('A', '#4ade80')}, чтобы восстановить здоровье; также можно воскрешать павших союзников рядом на ${badge('A', '#4ade80')}.
            `),
            card('#f59e0b', '🔥 Скамейки, Рюкзак и Смена героев', `
                • Подойдите к скамейке и нажмите ${badge('▼', '#f59e0b')}, чтобы присесть и сохранить прогресс в облако.<br>
                • На скамейке доступны: <b>Рюкзак и Карта</b> (${badge('Tab', '#38bdf8')}) и <b>Выбор героев / ролей ИИ</b> (${badge('Пробел', '#c084fc')}).<br>
                • Костёр у скамейки полностью восстанавливает <b>HP</b> и <b>100% энергии</b> всей команды.
            `),
            card('#f43f5e', '👁️ Правило свидетелей (Облик Демона)', `
                • Вода может находиться в облике Демона только в одиночестве или среди демонов.<br>
                • Если союзники, жители мира или обычные существа увидят Воду в облике Демона — это немедленно засчитывается как поражение и возвращает к последней скамейке.<br>
                • Следите за шкалой энергии Воды, чтобы она не опустилась ниже <b>33%</b> на глазах у команды!
            `)
        ].join('');
    }
}



