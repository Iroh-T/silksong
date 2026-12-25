// --- AI COMPANION & LIVING NEURAL SYSTEM (v99.2) ---
// Smart Combat, Glowing Elemental Wisps, Personal + Global Learning,
// Groq Neural Dialogue, Teammate Protests, Boss Participation Memory & Bench Life

let aiCompanionConfig = {
    hero: 'WATER',
    personality: 'TACTICIAN', // 'AGGRESSIVE', 'DEFENDER', 'TACTICIAN'
    slots: ['none', 'none', 'none']
};

if (aiCompanionConfig.hero === 'WATER_ROPE') {
    aiCompanionConfig.hero = 'WATER';
}

let aiInternalState = {
    actionTimer: 0,
    currentAction: 'IDLE',
    attackCooldown: 0,
    dashCooldown: 0,
    specCooldown: 0,
    jumpCooldown: 0,
    ultCooldown: 0,
    comboStep: 0,
    comboTimer: 0,
    isChargingConcentration: false,
    concentrateChargeFrames: 0,
    dodgeReactionTimer: 0,
    jumpHoldTimer: 0,
    doubleJumpDelay: 0
};

// ============================================================================
// 1. CHARACTER ENCYCLOPEDIA (STRICT GENDERS, LORE & PERSONALITIES)
// ============================================================================
const AI_NEURAL_CONFIG = {
    workerUrl: 'https://silsong-ai.timurbloggercatt.workers.dev/',
    defaultModel: 'openai/gpt-oss-120b',
    personalStorageKey: 'shelter_ai_personal_brain_v1',
    globalCacheKey: 'shelter_ai_global_brain_cache_v1'
};

const AI_HERO_PROFILES = {
    WATER: {
        id: 'WATER',
        name: 'Вода',
        icon: '💧',
        gender: 'MALE',
        genderRu: 'мальчик / парень (МУЖСКОЙ РОД — всегда говорит о себе: «я видел», «я пошёл», «я готов»)',
        color: '#38bdf8',
        coreColor: '#e0f2fe',
        weapon: 'меч из Твёрдого Света и водная капелька',
        personality: 'Сдержанный, собранный, ответственный лидер отряда. Внутри него скрыто опасное проклятие Демона (если его энергия упадёт ниже 33%, демон вырвется), но НИКТО из союзников об этом не знает — это его строжайшая тайна.'
    },
    WATER_ROPE: {
        id: 'WATER_ROPE',
        name: 'Вода',
        icon: '💧',
        gender: 'MALE',
        genderRu: 'парень (МУЖСКОЙ РОД — всегда говорит о себе в мужском роде)',
        color: '#38bdf8',
        coreColor: '#e0f2fe',
        weapon: 'водный клинок, концентрация прилива и гарпун-трос',
        personality: 'Хладнокровный, точный и решительный боец воды, прикрывающий напарника.'
    },
    EARTH: {
        id: 'EARTH',
        name: 'Земля',
        icon: '🌿',
        gender: 'FEMALE',
        genderRu: 'девочка / девушка (ЖЕНСКИЙ РОД — СТРОГО говорит о себе в женском роде: «я видела», «я пошла», «я готова», «сама справлюсь»!)',
        color: '#4ade80',
        coreColor: '#dcfce7',
        weapon: 'два коротких сверхбыстрых кинжала (после Зала Древней Силы — из Твёрдого Света)',
        personality: 'Живая, смелая, острая на язык, чуть дерзкая и очень боевая девчонка. Обожает скорость и ближний бой, терпеть не может скучать на скамейке или когда её не берут в драку, подкалывает друзей, но горой стоит за команду.'
    },
    AIR: {
        id: 'AIR',
        name: 'Воздух',
        icon: '💨',
        gender: 'MALE',
        genderRu: 'мальчик / парень (МУЖСКОЙ РОД — СТРОГО говорит о себе в мужском роде: «я заметил», «я прыгнул», «я готов»!)',
        color: '#e2e8f0',
        coreColor: '#ffffff',
        weapon: 'метательные ловушки с грузиками и отбрасывающий поток ветра',
        personality: 'Наблюдательный, лёгкий на подъём, ироничный и смекалистый парень. Любит высоту, подмечает малейшие странности и смешные «приколы» игрока (прыжки на месте, кружение), но обижается, если его оставляют без дела. А ещё он просто ОДЕРЖИМ мясом — готов ради него на всё, и без колебаний выбрал бы кусок вкусного жареного мяса вместо какого-нибудь супер древнего меча!'
    },
    FIRE_HALBERD: {
        id: 'FIRE_HALBERD',
        name: 'Огонь с алебардой',
        icon: '🔥',
        gender: 'FEMALE',
        genderRu: 'девушка (ЖЕНСКИЙ РОД — СТРОГО говорит о себе в женском роде: «я сожгла», «я готова», «я видела»!)',
        color: '#fb923c',
        coreColor: '#fef08a',
        weapon: 'тяжёлая пламенная алебарда',
        personality: 'Гордая, бесстрашная, прямолинейная воительница пламени с азартом к серьёзным схваткам.'
    },
    FIRE: {
        id: 'FIRE',
        name: 'Огонь',
        icon: '🔥',
        gender: 'MALE',
        genderRu: 'парень (МУЖСКОЙ РОД — всегда говорит о себе в мужском роде)',
        color: '#f97316',
        coreColor: '#ffedd5',
        weapon: 'огненный меч и пламенное парирование',
        personality: 'Уверенный, горячий и честный мечник, уважающий красивое парирование и смелость.'
    },
    STAMINA: {
        id: 'STAMINA',
        name: 'Фехтовальщик',
        icon: '⚡',
        gender: 'MALE',
        genderRu: 'парень (МУЖСКОЙ РОД — всегда говорит о себе в мужском роде)',
        color: '#facc15',
        coreColor: '#fef9c3',
        weapon: 'металлический меч (не тратит энергию) и парные кинжалы из Твёрдого Света',
        personality: 'Выносливый, техничный мастер клинка с сухим чувством юмора.'
    }
};

function getHeroProfile(heroType) {
    return AI_HERO_PROFILES[heroType] || AI_HERO_PROFILES.WATER;
}

// ============================================================================
// 2. PERSONAL & GLOBAL LEARNING ENGINE (Story Learns -> Battles Apply + Firebase Global)
// ============================================================================
const DEFAULT_PERSONAL_BRAIN = {
    version: 2,
    firstMetAt: Date.now(),
    experienceTicks: 0,      // 1 tick = ~1 second of active observation in Story
    battlesFought: 0,
    bossesDefeated: 0,
    aggression: 0.50,        // 0 = very cautious/ranged, 1 = fearless close-combat rusher
    aerialPogo: 0.30,        // 0 = grounded fighter, 1 = constantly jumping & pogoing
    dashMastery: 0.40,       // 0 = rarely dashes, 1 = frequent dash-dodger
    lowHpRisk: 0.30,         // 0 = heals safely right away, 1 = fights recklessly at <= 1.5 HP
    weaponDiscipline: 0.55,  // 0 = leaves solid-light weapon burning energy, 1 = neatly sheathes out of combat
    antics: {
        idleJumps: 0,
        spinDances: 0,
        airSwings: 0,
        snowmanBreaks: 0,
        victoryJumps: 0,
        benchRests: 0
    },
    // Learned Space/Squad toggle samples: { action: 'HIDE'|'SHOW', x, y, room, isParkour, nearBench, nearNpc, nearEnemy }
    spacePatterns: [],
    // Solo play learning (even when playing completely alone with 0 AI companions!)
    soloStats: {
        soloTicks: 0,
        soloCombatTicks: 0,
        soloAttackCount: 0,
        soloAvgSpacing: 130,
        soloLearnedPace: 0.45 // 0.25 = very patient human pacing, 0.85 = fast aggressive
    }
};

const DEFAULT_GLOBAL_BRAIN = {
    firstBornAt: 1797720000000,
    totalExperienceTicks: 120,
    totalBattles: 12,
    sessionsMerged: 3,
    avgAggression: 0.54,
    avgAerialPogo: 0.38,
    avgDashMastery: 0.46,
    avgLowHpRisk: 0.44,
    commonAntics: {
        idleJumps: 18,
        spinDances: 9,
        airSwings: 14,
        snowmanBreaks: 5,
        victoryJumps: 11
    }
};

let aiNeuralBrain = {
    personal: Object.assign({}, DEFAULT_PERSONAL_BRAIN, { antics: Object.assign({}, DEFAULT_PERSONAL_BRAIN.antics), spacePatterns: [] }),
    global: Object.assign({}, DEFAULT_GLOBAL_BRAIN, { commonAntics: Object.assign({}, DEFAULT_GLOBAL_BRAIN.commonAntics) }),
    pendingGlobalDelta: {
        ticks: 0,
        battles: 0,
        idleJumps: 0,
        spinDances: 0,
        airSwings: 0,
        snowmanBreaks: 0,
        victoryJumps: 0
    },
    lastPersonalSaveAt: 0,
    lastGlobalSyncAt: 0,
    globalLoaded: false,
    // Runtime tracking & antics detection
    obsTickCounter: 0,
    recentJumpTimes: [],
    recentFlipTimes: [],
    recentAirSwingTimes: [],
    lastLeaderFacing: null,
    lastLeaderJumping: false,
    lastLeaderAttackTimer: 0,
    wasInCombat: false,
    postVictoryTimer: 0,
    lastAnticTriggerAt: 0,
    lastNeuralRequestAt: 0,
    neuralInFlight: false,
    recentLines: [],
    organicChatTimer: 420,
    // Manual Space/Squad toggle override: { mode: 'HIDE'|'SHOW', anchorX, anchorY, expiresAt }
    manualWispOverride: null,
    // Full-screen bottom cinematic AI dialogue plaque (non-blocking)
    cinematicDialogue: null, // { speakerType, text, timer, maxTimer, charCount }
    // Active floating speech bubbles: { speakerType, text, timer, maxTimer, isOffline }
    speechBubbles: [],
    // Bench arrangement cache: { bx, by, hasFire, sittingTypes, bystanders, chatTimer }
    benchLayout: null
};
window.aiNeuralBrain = aiNeuralBrain;

function loadAiBrainsFromStorage() {
    try {
        const rawP = localStorage.getItem(AI_NEURAL_CONFIG.personalStorageKey);
        if (rawP) {
            const parsed = JSON.parse(rawP);
            aiNeuralBrain.personal = Object.assign({}, DEFAULT_PERSONAL_BRAIN, parsed, {
                antics: Object.assign({}, DEFAULT_PERSONAL_BRAIN.antics, (parsed && parsed.antics) || {}),
                spacePatterns: Array.isArray(parsed && parsed.spacePatterns) ? parsed.spacePatterns.slice(-60) : []
            });
        }
    } catch (e) {}

    try {
        const rawG = localStorage.getItem(AI_NEURAL_CONFIG.globalCacheKey);
        if (rawG) {
            const parsedG = JSON.parse(rawG);
            aiNeuralBrain.global = Object.assign({}, DEFAULT_GLOBAL_BRAIN, parsedG, {
                commonAntics: Object.assign({}, DEFAULT_GLOBAL_BRAIN.commonAntics, (parsedG && parsedG.commonAntics) || {})
            });
        }
    } catch (e) {}
}

function savePersonalBrainToStorage() {
    try {
        localStorage.setItem(AI_NEURAL_CONFIG.personalStorageKey, JSON.stringify(aiNeuralBrain.personal));
        aiNeuralBrain.lastPersonalSaveAt = Date.now();
    } catch (e) {}
}

async function syncGlobalAiBrainWithFirebase(pushDeltas = false) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const baseUrl = (typeof FIREBASE_URL !== 'undefined' && FIREBASE_URL)
        ? FIREBASE_URL
        : 'https://silksong-shelter-default-rtdb.europe-west1.firebasedatabase.app';
    const url = `${baseUrl}/global_ai_brain_v1.json`;

    try {
        const res = await fetch(url, { method: 'GET' });
        if (!res.ok) return;
        const remote = await res.json();
        let g = Object.assign({}, DEFAULT_GLOBAL_BRAIN, remote || {}, {
            commonAntics: Object.assign({}, DEFAULT_GLOBAL_BRAIN.commonAntics, (remote && remote.commonAntics) || {})
        });
        if (!remote || !remote.firstBornAt) {
            g.firstBornAt = Date.now();
        }

        const d = aiNeuralBrain.pendingGlobalDelta;
        const hasDelta = pushDeltas && (d.ticks > 0 || d.battles > 0 || d.idleJumps > 0 || d.spinDances > 0 || d.airSwings > 0 || d.snowmanBreaks > 0 || d.victoryJumps > 0);

        if (hasDelta || !remote) {
            const p = aiNeuralBrain.personal;
            const w = 0.06; // Gentle global moving average weight per active session sync
            g.totalExperienceTicks = (g.totalExperienceTicks || 0) + d.ticks;
            g.totalBattles = (g.totalBattles || 0) + d.battles;
            g.sessionsMerged = (g.sessionsMerged || 0) + 1;
            g.avgAggression = Number(((1 - w) * (g.avgAggression ?? 0.5) + w * p.aggression).toFixed(4));
            g.avgAerialPogo = Number(((1 - w) * (g.avgAerialPogo ?? 0.35) + w * p.aerialPogo).toFixed(4));
            g.avgDashMastery = Number(((1 - w) * (g.avgDashMastery ?? 0.45) + w * p.dashMastery).toFixed(4));
            g.avgLowHpRisk = Number(((1 - w) * (g.avgLowHpRisk ?? 0.4) + w * p.lowHpRisk).toFixed(4));
            g.commonAntics.idleJumps = (g.commonAntics.idleJumps || 0) + d.idleJumps;
            g.commonAntics.spinDances = (g.commonAntics.spinDances || 0) + d.spinDances;
            g.commonAntics.airSwings = (g.commonAntics.airSwings || 0) + d.airSwings;
            g.commonAntics.snowmanBreaks = (g.commonAntics.snowmanBreaks || 0) + d.snowmanBreaks;
            g.commonAntics.victoryJumps = (g.commonAntics.victoryJumps || 0) + d.victoryJumps;
            g.updatedAt = Date.now();

            // Reset local pending delta before network write
            aiNeuralBrain.pendingGlobalDelta = { ticks: 0, battles: 0, idleJumps: 0, spinDances: 0, airSwings: 0, snowmanBreaks: 0, victoryJumps: 0 };

            await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(g)
            });
        }

        aiNeuralBrain.global = g;
        aiNeuralBrain.globalLoaded = true;
        aiNeuralBrain.lastGlobalSyncAt = Date.now();
        try {
            localStorage.setItem(AI_NEURAL_CONFIG.globalCacheKey, JSON.stringify(g));
        } catch (e) {}
    } catch (e) {
        // Silent offline fallback
    }
}

loadAiBrainsFromStorage();
if (typeof window !== 'undefined') {
    setTimeout(() => { syncGlobalAiBrainWithFirebase(false); }, 1800);
}

// Compute combined AI combat mastery (0.0 -> 1.0) from Personal + Global lifetime existence!
function getAiCombatMasteryLevel() {
    const pTicks = aiNeuralBrain.personal.experienceTicks || 0;
    const gTicks = aiNeuralBrain.global.totalExperienceTicks || 0;
    const ageDays = Math.max(0, (Date.now() - (aiNeuralBrain.global.firstBornAt || Date.now())) / 86400000);
    // Grows smoothly with personal play, global human sessions, and AI lifetime existence
    const raw = (pTicks / 1800) * 0.55 + (gTicks / 12000) * 0.30 + Math.min(0.15, ageDays * 0.015);
    return Math.max(0.12, Math.min(1.0, raw));
}
window.getAiCombatMasteryLevel = getAiCombatMasteryLevel;

// ============================================================================
// 3. STORY WORLD SCANNER (Enemies, Bosses, NPCs, Locations, Boss Participation)
// ============================================================================
function getAllStoryLivingEnemies() {
    if (typeof storyState === 'undefined' || !storyState.active) return [];
    let list = [];
    const pushLiving = (arr, kind) => {
        if (!Array.isArray(arr)) return;
        for (let e of arr) {
            if (!e || e.dead) continue;
            if (e.hp !== undefined && e.hp <= 0) continue;
            list.push({ ref: e, x: e.x || 0, y: e.y || 0, w: e.width || e.w || 32, h: e.height || e.h || 36, kind, isBoss: false });
        }
    };
    pushLiving(storyState.mossCrawlers, 'моховой ползун');
    pushLiving(storyState.silkFlies, 'шёлковая муха');
    pushLiving(storyState.sporeSpitters, 'споровик');
    pushLiving(storyState.mireArenaEnemies, 'тварь арены Топи');
    pushLiving(storyState.castleEnemies, 'страж древнего замка');
    if (typeof window !== 'undefined' && Array.isArray(window.STORY_CUSTOM_ENEMIES)) {
        pushLiving(window.STORY_CUSTOM_ENEMIES, 'враг мира');
    }
    if (storyState.guardian && storyState.guardian.hp > 0) {
        list.push({ ref: storyState.guardian, x: storyState.guardian.x, y: storyState.guardian.y, w: storyState.guardian.width || 44, h: storyState.guardian.height || 64, kind: 'Страж Воды (босс)', isBoss: true, bossKey: 'GUARDIAN' });
    }
    if (typeof storyTrials !== 'undefined' && storyTrials.demon && storyTrials.demon.hp > 0) {
        list.push({ ref: storyTrials.demon, x: storyTrials.demon.x, y: storyTrials.demon.y, w: storyTrials.demon.width || 46, h: storyTrials.demon.height || 68, kind: 'Испытательный Демон (босс)', isBoss: true, bossKey: 'TRIALS_DEMON' });
    }
    if (storyState.mireBoss && storyState.mireBoss.hp > 0) {
        list.push({ ref: storyState.mireBoss, x: storyState.mireBoss.x, y: storyState.mireBoss.y, w: storyState.mireBoss.width || 42, h: storyState.mireBoss.height || 58, kind: 'Теневой Ловчий — Босс Топи', isBoss: true, bossKey: 'MIRE_BOSS' });
    }
    return list;
}

function getNearestStoryEnemy(px, py, maxRangeX = 520, maxRangeY = 270) {
    const all = getAllStoryLivingEnemies();
    let best = null;
    let bestDist = Infinity;
    for (let en of all) {
        const cx = en.x + en.w * 0.5;
        const cy = en.y + en.h * 0.5;
        const dx = Math.abs(cx - px);
        const dy = Math.abs(cy - py);
        const rangeX = en.isBoss ? Math.max(maxRangeX, 780) : maxRangeX;
        const rangeY = en.isBoss ? Math.max(maxRangeY, 420) : maxRangeY;
        if (dx <= rangeX && dy <= rangeY) {
            const d = Math.hypot(dx, dy) - (en.isBoss ? 120 : 0);
            if (d < bestDist) {
                bestDist = d;
                best = en;
            }
        }
    }
    return best;
}

function getNearestStoryEnemyForAim(px, py) {
    const en = getNearestStoryEnemy(px, py, 640, 340);
    if (!en) return null;
    return { x: en.x + en.w * 0.5, y: en.y + en.h * 0.5 };
}
window.getNearestStoryEnemyForAim = getNearestStoryEnemyForAim;

function getNearbyStoryNpcInfo(leader) {
    if (!leader || typeof storyState === 'undefined' || !storyState.active) return null;
    if (typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active) {
        return { id: 'DIALOGUE', name: 'Сюжетный диалог', x: leader.x, y: leader.y };
    }
    // Тётя в Зале Древней Силы (X = 7060, Y = 800)
    if (leader.y > 550 && leader.y < 1050 && Math.abs(leader.x - 7060) < 380) {
        return { id: 'TETYA', name: 'Тётя (женщина, мудрая хранительница Связанной Силы)', x: 7060, y: 800 };
    }
    // Незнакомец под навесом в Мрачной Топи (Room 3: X = 3020, Y = 3590)
    if ((storyState.currentRoom === 3 || leader.y >= 3340) && Math.abs(leader.x - 3020) < 340 && Math.abs(leader.y - 3590) < 220) {
        return { id: 'STRANGER', name: 'Незнакомец под навесом в Мрачной Топи (мужчина)', x: 3020, y: 3590 };
    }
    // До встречи с Воздухом или Землёй
    if (!storyState.airMet && leader.y < 80 && Math.abs(leader.x - STORY_CONFIG.AIR_NPC_X) < 320) {
        return { id: 'AIR_NPC', name: 'Воздух (первая встреча)', x: STORY_CONFIG.AIR_NPC_X, y: STORY_CONFIG.AIR_NPC_Y };
    }
    if (!storyState.earthMet && leader.y > 550 && leader.y < 1000 && Math.abs(leader.x - STORY_CONFIG.EARTH_NPC_X) < 320) {
        return { id: 'EARTH_NPC', name: 'Земля (первая встреча)', x: STORY_CONFIG.EARTH_NPC_X, y: STORY_CONFIG.EARTH_NPC_Y };
    }
    // Кастомные NPC из редактора
    if (Array.isArray(window.STORY_NPCS)) {
        for (let n of window.STORY_NPCS) {
            if (n && n.kind !== 'tablet' && Math.abs(leader.x - n.x) < 300 && Math.abs(leader.y - n.y) < 180) {
                return { id: n.id || 'CUSTOM_NPC', name: n.name || 'Путник', x: n.x, y: n.y };
            }
        }
    }
    return null;
}

function describeCurrentStoryLocation(leader) {
    if (typeof window === 'undefined' || !window.isStoryMode || typeof storyState === 'undefined') {
        const fireMode = !!(typeof isFireBossMode !== 'undefined' && isFireBossMode);
        if (fireMode) return 'Отдельный бой на арене против Босса Огня (мужчина с пламенной рапирой/мечом)';
        if (typeof secretMode !== 'undefined' && secretMode) return 'Отдельный бой в Убежище (L-режим Бездны) против Босса Воздуха (девушка)';
        return 'Отдельный бой в Убежище против Босса Воздуха (девушка — повелительница ветров и клинков)';
    }
    if (storyState.step === 'BENCH_REST') {
        const cb = storyState.activeCustomBench;
        const bId = storyState.activeBenchId || 1;
        const hasFire = cb ? (cb.hasFire !== false) : (typeof isStoryBenchWithFire === 'function' ? isStoryBenchWithFire(bId) : true);
        const fireTxt = hasFire ? 'лавочка с тёплым костром (сохранение и полный отдых)' : 'обычная лавочка без костра (только передышка без сохранения)';
        if (bId === 3 || storyState.currentRoom === 3) return `Мрачная Топь — ${fireTxt}`;
        if (bId === 2) return `Подземный ярус перед Залом Испытаний — ${fireTxt}`;
        return `Древний Лес (Зелёная часть) — ${fireTxt}`;
    }
    if (storyState.inTrials) return `Зал Испытаний (этап ${storyTrials ? storyTrials.stage : '?'})`;
    if (leader && leader.x > 6400 && leader.y > 500 && leader.y < 1050) return 'Зал Древней Силы (комната с сундуком Связанной Силы и Тётей)';
    if (storyState.currentRoom === 5 || (leader && leader.y >= 4520)) return 'Глубинный Древний Замок под Мрачной Топью (логово Теневого Ловчего — Босса Топи)';
    if (storyState.currentRoom === 4) return 'Монолит Мрачной Топи (опасный паркур над шипами и рельсами)';
    if (storyState.currentRoom === 3 || (leader && leader.y >= 3340)) return 'Мрачная Топь (холодная тёмная топь со снегом и дождём 50/50 и скользким льдом)';
    if (storyState.currentRoom === 2 || (leader && leader.y >= 1300)) return 'Глубокие Катакомбы под Лесом';
    if (leader && leader.y > 550) return 'Подземный каменный ярус под Лесом';
    if (leader && leader.y < 40) return 'Верхний ветреный ярус над Лесом';
    return 'Зелёная часть (Древний Лес)';
}

function ensureStoryAiContainers() {
    if (typeof storyState === 'undefined') return;
    if (!storyState.allyMood || typeof storyState.allyMood !== 'object') {
        storyState.allyMood = {
            AIR: { timesExcluded: 0, missedFights: 0, protestLockUntil: 0, lastProtestLine: '' },
            EARTH: { timesExcluded: 0, missedFights: 0, protestLockUntil: 0, lastProtestLine: '' }
        };
    }
    for (let k of ['AIR', 'EARTH']) {
        if (!storyState.allyMood[k]) {
            storyState.allyMood[k] = { timesExcluded: 0, missedFights: 0, protestLockUntil: 0, lastProtestLine: '' };
        }
    }
    if (!storyState.bossFightHistory || typeof storyState.bossFightHistory !== 'object') {
        storyState.bossFightHistory = {
            lastBossId: null,
            lastBossName: null,
            foughtHeroes: [],
            absentHeroes: [],
            discussedAtBench: false,
            activeTrackBossId: null,
            activeTrackParticipants: []
        };
    }
}

function trackStoryBossParticipation() {
    if (typeof storyState === 'undefined' || !storyState.active) return;
    ensureStoryAiContainers();
    const h = storyState.bossFightHistory;

    let activeBossId = null;
    let activeBossName = null;
    if (storyState.guardian && storyState.guardian.hp > 0) {
        activeBossId = 'GUARDIAN';
        activeBossName = 'Страж Воды';
    } else if (typeof storyTrials !== 'undefined' && storyTrials.demon && storyTrials.demon.hp > 0) {
        activeBossId = 'TRIALS_DEMON';
        activeBossName = 'Испытательный Демон';
    } else if (storyState.mireBoss && storyState.mireBoss.hp > 0) {
        activeBossId = 'MIRE_BOSS';
        activeBossName = 'Теневой Ловчий (Босс Мрачной Топи)';
    }

    if (activeBossId) {
        if (h.activeTrackBossId !== activeBossId) {
            h.activeTrackBossId = activeBossId;
            h.activeTrackBossName = activeBossName;
            h.activeTrackParticipants = [];
        }
        for (let pl of players) {
            if (pl && pl.hp > 0 && !h.activeTrackParticipants.includes(pl.type)) {
                h.activeTrackParticipants.push(pl.type);
            }
        }
    } else if (h.activeTrackBossId) {
        // Check if that boss was actually defeated!
        const defeated =
            (h.activeTrackBossId === 'GUARDIAN' && storyState.guardianDefeated) ||
            (h.activeTrackBossId === 'TRIALS_DEMON' && typeof storyTrials !== 'undefined' && storyTrials.stage >= 5) ||
            (h.activeTrackBossId === 'MIRE_BOSS' && storyState.mireBossDefeated);

        if (defeated) {
            const unlocked = ['WATER'];
            if (storyState.airMet) unlocked.push('AIR');
            if (storyState.earthMet) unlocked.push('EARTH');

            const fought = h.activeTrackParticipants.slice();
            const absent = unlocked.filter(u => !fought.includes(u));

            h.lastBossId = h.activeTrackBossId;
            h.lastBossName = h.activeTrackBossName;
            h.foughtHeroes = fought;
            h.absentHeroes = absent;
            h.discussedAtBench = false;

            // Update missedFights mood for excluded allies!
            for (let ab of absent) {
                if (storyState.allyMood[ab]) {
                    storyState.allyMood[ab].missedFights = (storyState.allyMood[ab].missedFights || 0) + 1;
                }
            }
            for (let fg of fought) {
                if (storyState.allyMood[fg]) {
                    storyState.allyMood[fg].missedFights = 0;
                }
            }

            aiNeuralBrain.personal.bossesDefeated = (aiNeuralBrain.personal.bossesDefeated || 0) + 1;
            aiNeuralBrain.postVictoryTimer = 360;
            savePersonalBrainToStorage();
            requestCompanionNeuralLine('BOSS_VICTORY', { bossName: h.lastBossName, foughtHeroes: fought, absentHeroes: absent });
        }
        h.activeTrackBossId = null;
        h.activeTrackParticipants = [];
    }
}

// ============================================================================
// 4. GROQ NEURAL DIALOGUE ENGINE (Rich Full-Lore Context & Strict Offline Silence)
// ============================================================================
function buildStoryProgressSummaryForGroq() {
    const nyActive = (typeof window.isNewYearEventActive === 'function' && window.isNewYearEventActive());
    const nyNote = nyActive
        ? 'Сейчас в мире игры также идёт атмосферный Новогодний ивент (20 декабря — 14 января): повсюду развешаны светящиеся гирлянды, в Лесу падает снег и стоят снеговики, в Топи идёт снег с дождём 50/50 и лёд, а на головах у всех героев и боссов надеты новогодние шапочки!'
        : '';

    if (typeof window === 'undefined' || !window.isStoryMode || typeof storyState === 'undefined' || !storyState.active) {
        return `РЕЖИМ ИГРЫ: Отдельный бой на арене (вне сюжетной кампании), где ИИ-напарник применяет всё, чему научился у игрока в сюжетном режиме. ${nyNote}`.trim();
    }

    let milestones = [];
    milestones.push('Вода очнулся в Древнем Лесу с тайным проклятием внутреннего Демона');
    if (storyState.guardianDefeated) milestones.push('одолел Стража Воды');
    if (storyState.airMet) milestones.push('встретил Воздуха (парня с ловушками) на верхнем ярусе');
    if (storyState.earthMet) milestones.push('встретил Землю (боевую девчонку с двумя кинжалами) в подземелье');
    if (storyState.bluePowerUnlocked) {
        milestones.push('вместе они прошли 4 этапа Зала Испытаний, победили Испытательного Демона и получили от Тёти Древнюю Связанную Светлую Силу и оружие из Твёрдого Света (ТС), питающееся от Энергии (если один погибнет — связь оборвёт жизнь всех; а если у Воды энергия падает ниже 33%, просыпается его тайный Демон, которого НЕЛЬЗЯ показывать союзникам и мирным жителям!)');
    }
    if (storyState.dashUnlocked) milestones.push('добыли Свиток Рывка в Катакомбах');
    if (storyState.mireTitleFirstVisitDone || storyState.currentRoom >= 3) milestones.push('спустились в холодную Мрачную Топь');
    if (storyState.spokeToStranger) milestones.push('поговорили с Незнакомцем под навесом о демоне в замке под топью');
    if (storyState.mireArenaCleared) milestones.push('прошли боевую арену Топи за ключ');
    if (storyState.mireBossDefeated) milestones.push('победили Теневого Ловчего (Босса Мрачной Топи) в древнем замке');
    if (storyState.healUnlocked) milestones.push('связались со Свитком Исцеления и теперь готовятся идти дальше к новым землям');

    return `ПОЛНАЯ СВОДКА СЮЖЕТА И ЛОРА («Убежище»): ${milestones.join(' → ')}. ${nyNote}`.trim();
}

function addAiSpeechBubble(speakerType, text, durationFrames = 290, isOffline = false, showCinematicBar = false) {
    if (!text) return;
    let clean = String(text)
        .replace(/^["«„']+/, '')
        .replace(/["»“']+$/, '')
        .replace(/^(Земля|Воздух|Вода|Огонь|Фехтовальщик)\s*[:—-]\s*/i, '')
        .trim();
    if (!clean) return;
    if (clean.length > 135) clean = clean.slice(0, 132).trim() + '…';

    // Replace existing bubble of same speaker
    aiNeuralBrain.speechBubbles = aiNeuralBrain.speechBubbles.filter(b => b.speakerType !== speakerType);
    aiNeuralBrain.speechBubbles.push({
        speakerType,
        text: clean,
        timer: durationFrames,
        maxTimer: durationFrames,
        isOffline: !!isOffline
    });

    // Full-screen bottom cinematic dialogue plaque (non-blocking, Silksong style) for expressive moments!
    if (showCinematicBar && !isOffline && !(typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active)) {
        aiNeuralBrain.cinematicDialogue = {
            speakerType,
            text: clean,
            timer: Math.max(300, durationFrames + 45),
            maxTimer: Math.max(300, durationFrames + 45),
            charIndex: 0
        };
    }

    if (!isOffline) {
        const spName = getHeroProfile(speakerType).name;
        aiNeuralBrain.recentLines.push(`${spName}: «${clean}»`);
        if (aiNeuralBrain.recentLines.length > 12) aiNeuralBrain.recentLines.shift();
        const lead = (typeof players !== 'undefined' && Array.isArray(players))
            ? (players.find(pl => pl && !pl.isAi) || players[0])
            : null;
        aiNeuralBrain.lastSpeechReaction = {
            speakerName: spName,
            text: clean,
            atTime: Date.now(),
            startX: lead ? Math.round(lead.x) : 0,
            startY: lead ? Math.round(lead.y) : 0,
            jumped: false,
            dashed: false,
            attacked: false,
            healed: false,
            turned: false,
            pressedSpace: false
        };
    }
}
window.addAiSpeechBubble = addAiSpeechBubble;

function pickBestCompanionSpeaker(preferredHeroType = null) {
    if (preferredHeroType) return preferredHeroType;
    if (typeof players === 'undefined' || !Array.isArray(players)) return null;
    const aiCompanions = players.filter(p => p && p.isAi && p.hp > 0);
    if (aiCompanions.length > 0) {
        return aiCompanions[Math.floor(Math.random() * aiCompanions.length)].type;
    }
    // At bench in Story Mode, even an unlocked hero set to 'NONE' (resting near the bench) can ask how things went!
    if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.step === 'BENCH_REST') {
        const restingCandidates = [];
        if (storyState.airMet && storyState.heroAssignments.AIR === 'NONE') restingCandidates.push('AIR');
        if (storyState.earthMet && storyState.heroAssignments.EARTH === 'NONE') restingCandidates.push('EARTH');
        if (restingCandidates.length > 0) {
            return restingCandidates[Math.floor(Math.random() * restingCandidates.length)];
        }
    }
    return null;
}

async function requestCompanionNeuralLine(triggerType, extra = {}) {
    const now = Date.now();
    const isUrgent = (
        triggerType === 'ALLY_PROTEST_EXCLUDE' ||
        triggerType === 'ALLY_REFUSED_DISABLE' ||
        triggerType === 'BENCH_POST_BOSS' ||
        triggerType === 'BOSS_VICTORY' ||
        triggerType === 'SPACE_TOGGLE_HIDE' ||
        triggerType === 'SPACE_TOGGLE_SHOW'
    );
    const minGap = isUrgent ? 1800 : 11500;

    if (!isUrgent && (now - aiNeuralBrain.lastNeuralRequestAt < minGap)) return;
    if (aiNeuralBrain.neuralInFlight && !isUrgent) return;

    const speakerType = pickBestCompanionSpeaker(extra.speakerType || null);
    if (!speakerType) return;
    const speakerProf = getHeroProfile(speakerType);

    // STRICT OFFLINE RULE: without internet, companions stay almost completely silent!
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (triggerType === 'ALLY_REFUSED_DISABLE' || triggerType === 'ALLY_PROTEST_EXCLUDE') {
            addAiSpeechBubble(speakerType, '?!', 120, true, false);
        } else if (triggerType === 'LOW_HP_CLUTCH' && Math.random() < 0.35) {
            addAiSpeechBubble(speakerType, '!', 90, true, false);
        }
        return;
    }

    aiNeuralBrain.lastNeuralRequestAt = now;
    aiNeuralBrain.neuralInFlight = true;

    try {
        const leader = (typeof players !== 'undefined' && Array.isArray(players))
            ? (players.find(pl => pl && !pl.isAi) || players[0])
            : null;
        const leaderProf = getHeroProfile(leader ? leader.type : 'WATER');
        const locationDesc = describeCurrentStoryLocation(leader);
        const storyLore = buildStoryProgressSummaryForGroq();
        const masteryPct = Math.round(getAiCombatMasteryLevel() * 100);
        const pBrain = aiNeuralBrain.personal;
        const gBrain = aiNeuralBrain.global;
        const aiAgeDays = Math.max(1, Math.round((now - (gBrain.firstBornAt || now)) / 86400000) + 1);

        // Build detailed roster state
        let partyStatusLines = [];
        if (typeof players !== 'undefined' && Array.isArray(players)) {
            for (let pl of players) {
                if (!pl) continue;
                const pr = getHeroProfile(pl.type);
                const roleTag = pl.isAi ? (pl.isWispMode ? 'ИИ-спутник (сейчас летает рядом в форме цветного огонька)' : 'ИИ-спутник (сейчас в полном теле рядом)') : 'УПРАВЛЯЕТСЯ ИГРОКОМ';
                const wpnTag = (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.bluePowerUnlocked)
                    ? (pl.lightWeaponActive ? 'оружие ТС в руках' : 'оружие ТС убрано')
                    : 'обычное оружие';
                partyStatusLines.push(`- ${pr.name} (${pr.gender === 'FEMALE' ? 'ДЕВОЧКА/она' : 'ПАРЕНЬ/он'}, ${roleTag}): ХП ${Number(pl.hp || 0).toFixed(1)}/${pl.maxHp || 5}, Энергия ${Math.round(pl.energy ?? 100)}%, ${wpnTag}`);
            }
        }
        if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined') {
            if (storyState.airMet && storyState.heroAssignments.AIR === 'NONE') {
                partyStatusLines.push('- Воздух (ПАРЕНЬ/он): сейчас НЕ взят в поход («Никто» — оставлен отдыхать у лавочки)');
            }
            if (storyState.earthMet && storyState.heroAssignments.EARTH === 'NONE') {
                partyStatusLines.push('- Земля (ДЕВОЧКА/она): сейчас НЕ взята в поход («Никто» — оставлена отдыхать у лавочки)');
            }
        }

        // Boss & Bench participation truth + exact pose (bench / lying near fire / chilling by forest pond!)
        let benchAndBossContext = '';
        if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined') {
            ensureStoryAiContainers();
            const bh = storyState.bossFightHistory;
            if (bh && bh.lastBossName) {
                const speakerFought = bh.foughtHeroes.includes(speakerType);
                const foughtNames = bh.foughtHeroes.map(t => getHeroProfile(t).name).join(', ') || 'никто';
                if (speakerFought) {
                    benchAndBossContext += `\nПАМЯТЬ О ПОСЛЕДНЕМ БОССЕ (${bh.lastBossName}): Ты ЛИЧНО сражался(ась) в этом бою вместе с: ${foughtNames}. Можешь вспоминать бой от первого лица.`;
                } else {
                    benchAndBossContext += `\nСТРОГОЕ ПРАВИЛО ПАМЯТИ О БОССЕ (${bh.lastBossName}): Тебя НЕ БЫЛО в этом бою (тебя оставили, дрались только: ${foughtNames})! КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО говорить так, будто ты видел(а) босса или дрался(ась) с ним (нельзя говорить «он был страшным» и т.п.)! Вместо этого расспроси тех, кто дрался, как прошёл бой, или поворчи/подколи, что тебя не взяли!`;
                }
            }
            if (storyState.step === 'BENCH_REST' && aiNeuralBrain.benchLayout) {
                const lay = aiNeuralBrain.benchLayout;
                const byst = lay.bystanders ? lay.bystanders.find(b => b.type === speakerType) : null;
                let poseDesc = 'сидишь на самой лавочке и отдыхаешь';
                if (byst) {
                    if (byst.pose === 'LIE_FIRE') poseDesc = 'НЕ сидишь на лавочке, а развалился(ась) и лежишь на земле неподалёку от тёплого костра';
                    else if (byst.pose === 'POND_CHILL') poseDesc = 'НЕ сидишь на лавочке, а сидишь/отдыхаешь у самого края лесного озера рядом с водой';
                    else poseDesc = 'НЕ сидишь на лавочке (у тебя полно сил), а просто стоишь и прохаживаешься неподалёку от лавочки';
                }
                benchAndBossContext += `\nПОЛОЖЕНИЕ У ЛАВОЧКИ: Ты сейчас ${poseDesc}.`;
            }
        } else if (typeof boss !== 'undefined' && boss) {
            const fireMode = !!(typeof isFireBossMode !== 'undefined' && isFireBossMode);
            const bossGenderInfo = fireMode
                ? 'Босс Огня (МУЖЧИНА/парень, ХП ' + Math.ceil(boss.hp) + '/' + boss.maxHp + ', фаза ' + boss.phase + ')'
                : 'Босс Воздуха (ДЕВУШКА/женский род — ОНА!, ХП ' + Math.ceil(boss.hp) + '/' + boss.maxHp + ', фаза ' + boss.phase + ')';
            benchAndBossContext += `\nТЕКУЩИЙ ПРОТИВНИК НА АРЕНЕ: ${bossGenderInfo}.`;
        }

        // Summarize player's Space/Squad toggle habits
        const spList = Array.isArray(pBrain.spacePatterns) ? pBrain.spacePatterns : [];
        const hideParkour = spList.filter(s => s.action === 'HIDE' && s.isParkour).length;
        const showFlat = spList.filter(s => s.action === 'SHOW' && !s.isParkour).length;
        const spaceSummary = spList.length > 0
            ? `ПАМЯТЬ НАЖАТИЙ ПРОБЕЛА (скрыть/показать спутников): всего запомнено ${spList.length} нажатий (на паркуре прячет=${hideParkour}, на ровных местах/у лавочки зовёт=${showFlat}).`
            : '';

        const personalStyleSummary =
            `ПЕРСОНАЛЬНОЕ ОБУЧЕНИЕ (стиль ЭТОГО игрока): агрессия ${Math.round(pBrain.aggression * 100)}%, удары в прыжке/пого ${Math.round(pBrain.aerialPogo * 100)}%, рывки ${Math.round(pBrain.dashMastery * 100)}%, риск на малом ХП ${Math.round(pBrain.lowHpRisk * 100)}%, дисциплина убирания оружия ТС ${Math.round(pBrain.weaponDiscipline * 100)}%. Приколы этого игрока: прыжков просто так=${pBrain.antics.idleJumps}, кружений на месте=${pBrain.antics.spinDances}, ударов по воздуху=${pBrain.antics.airSwings}, сломано снеговиков=${pBrain.antics.snowmanBreaks}. ${spaceSummary}`.trim();

        const globalStyleSummary =
            `ГЛОБАЛЬНОЕ ОБУЧЕНИЕ ИИ (опыт всех людей за ${aiAgeDays} дн. существования ИИ, мастерство ИИ ${masteryPct}%, изучено боёв=${gBrain.totalBattles}): в среднем все игроки имеют агрессию ${Math.round((gBrain.avgAggression || 0.5) * 100)}%, пого ${Math.round((gBrain.avgAerialPogo || 0.35) * 100)}%, часто прыгают без причины (${gBrain.commonAntics.idleJumps} раз) и крутятся (${gBrain.commonAntics.spinDances} раз).`;

        const triggerDescriptions = {
            IDLE_JUMPING: `Игрок (${leaderProf.name}) прямо сейчас просто так прыгает на месте несколько раз подряд без всяких врагов (типичный человеческий прикол)!`,
            SPIN_DANCING: `Игрок (${leaderProf.name}) быстро крутится влево-вправо на одном месте без врагов (дурачится / танцует)!`,
            AIR_SWINGING: `Игрок (${leaderProf.name}) машет оружием по пустому воздуху, хотя рядом никого нет!`,
            SNOWMAN_BROKEN: `Игрок (${leaderProf.name}) только что разнёс ударом ни в чём не повинного снеговика!`,
            LOW_HP_CLUTCH: `Опасный момент боя! У игрока (${leaderProf.name}) осталось критически мало здоровья (${leader ? Number(leader.hp).toFixed(1) : 1} ХП), но бой продолжается!`,
            COMBAT_START: `Рядом враг (${extra.enemyName || 'противник'}), отряд вступает в командный бой!`,
            COMBAT_VICTORY: `Схватка с врагами только что закончилась победой, вокруг снова тихо.`,
            BOSS_VICTORY: `Отряд только что одержал победу над боссом: ${extra.bossName || 'Босс'}!`,
            NEAR_NPC: `Отряд подошёл к персонажу: ${extra.npcName || 'житель мира'}.`,
            BENCH_ARRIVAL: `Отряд устроился передохнуть у лавочки.`,
            BENCH_POST_BOSS: `Отряд отдыхает у лавочки после недавней победы над боссом (${extra.bossName || 'Босс'}).`,
            BENCH_IDLE_CHAT: `Спокойная минутка у лавочки: можно перекинуться живой мыслью о пути, погоде, еде или привычках игрока.`,
            ORGANIC_EXPLORE: `Отряд исследует локацию (${locationDesc}). Поделись короткой живой мыслью по обстановке, погоде или действиям игрока.`,
            CALM_WALK: `Отряд спокойно идёт вместе по локации.`,
            SPACE_TOGGLE_HIDE: `Игрок нажал Пробел (кнопку команды), чтобы свернуть спутников в светящиеся точки-огоньки (в районе: ${extra.placeHint || locationDesc}). Коротко отреагируй и запомни это место!`,
            SPACE_TOGGLE_SHOW: `Игрок нажал Пробел (кнопку команды), чтобы позвать спутников обратно в полный рост (в районе: ${extra.placeHint || locationDesc}). Коротко отреагируй!`,
            ALLY_PROTEST_EXCLUDE: `Игрок только что нажал «Никто» в меню отряда и хочет ОСТАВИТЬ ТЕБЯ (${speakerProf.name}) и не брать в бой! Возмутись / запротестуй с характером!`,
            ALLY_REFUSED_DISABLE: `Игрок попытался выключить тебя (${speakerProf.name}) кнопкой «Никто», но ты НАОТРЕЗ ОТКАЗАЛСЯ(АСЬ) уходить и заблокировал(а) кнопку выключения, потому что хочешь в бой!`
        };

        const eventText = triggerDescriptions[triggerType] || extra.customPrompt || 'Скажи короткую живую фразу по моменту.';

        const systemPrompt = [
            `Ты — живой персонаж игры «Убежище» (атмосферный 2D экшен-платформер в духе Hollow Knight: Silksong).`,
            `ТВОЯ РОЛЬ СЕЙЧАС: ${speakerProf.name} ${speakerProf.icon}.`,
            `ТВОЙ ПОЛ (КРИТИЧЕСКИ ВАЖНО!): ${speakerProf.genderRu}. НИКОГДА не путай род глаголов и прилагательных!`,
            `ПОЛ ВСЕХ ПЕРСОНАЖЕЙ МИРА (ЗАПОМНИ СТРОГО):`,
            `- ДЕВОЧКИ / ЖЕНЩИНЫ (ЖЕНСКИЙ РОД — ОНА): Тётя (она), Земля (она), Огонь с алебардой (она), Босс Воздуха (она).`,
            `- МАЛЬЧИКИ / МУЖЧИНЫ (МУЖСКОЙ РОД — ОН): Вода (он), Воздух (он), Огонь-мечник и Босс Огня (он), 4-й герой Фехтовальщик (он), Незнакомец в Топи (он), Страж Воды (он), Испытательный Демон (он), Теневой Ловчий / Босс Топи (он), Хранитель Земли (он).`,
            `ТВОЁ ОРУЖИЕ И ХАРАКТЕР: Оружие — ${speakerProf.weapon}. Характер — ${speakerProf.personality}`,
            storyLore,
            `ТЕКУЩАЯ ЛОКАЦИЯ: ${locationDesc}.`,
            `СОСТАВ И СОСТОЯНИЕ ОТРЯДА:\n${partyStatusLines.join('\n')}`,
            benchAndBossContext,
            personalStyleSummary,
            globalStyleSummary,
            aiNeuralBrain.recentLines.length > 0
                ? `ИСТОРИЯ ВАШЕГО ДИАЛОГА (учитывай, что только что сказали ты и другие участники команды, отвечай связно и не повторяйся!):\n${aiNeuralBrain.recentLines.join('\n')}`
                : '',
            (() => {
                const r = aiNeuralBrain.lastSpeechReaction;
                if (!r || (Date.now() - r.atTime > 45000)) return '';
                let acts = [];
                if (r.pressedSpace) acts.push('нажал(а) Пробел (команда скрыть/показать спутников)');
                if (r.jumped) acts.push('подпрыгнул(а)');
                if (r.dashed) acts.push('сделал(а) рывок');
                if (r.attacked) acts.push('взмахнул(а) оружием');
                if (r.healed) acts.push('подлечился(ась)');
                if (r.turned) acts.push('обернулся(ась) / крутился(ась)');
                const leadNow = (typeof players !== 'undefined' && Array.isArray(players))
                    ? (players.find(pl => pl && !pl.isAi) || players[0])
                    : null;
                const movedDist = leadNow ? Math.round(Math.hypot(leadNow.x - r.startX, leadNow.y - r.startY)) : 0;
                if (movedDist < 28 && acts.length === 0) acts.push('просто промолчал(а) и остался(ась) стоять на месте');
                else if (movedDist >= 140) acts.push(`побежал(а) дальше (${movedDist} px)`);
                return `РЕАКЦИЯ ИГРОКА НА ПОСЛЕДНЮЮ ФРАЗУ (${r.speakerName}: «${r.text}»): ${acts.join(', ')}.`;
            })(),
            `ПРАВИЛА ОТВЕТА:`,
            `1. Ответь ОДНОЙ короткой живой репликой на русском языке (максимум 12–16 слов), без кавычек, без имени в начале и без смайликов.`,
            `2. Говори естественно, по-человечески, с характером своего героя и учётом ситуации/приколов игрока.`,
            `3. НИКОГДА не раскрывай тайну, что внутри Воды есть Демон (союзники об этом НЕ знают!).`
        ].filter(Boolean).join('\n');

        const customUrl = (typeof localStorage !== 'undefined' && localStorage.getItem('shelter_ai_worker_url')) || AI_NEURAL_CONFIG.workerUrl;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 7500);
        const res = await fetch(customUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: AI_NEURAL_CONFIG.defaultModel,
                system: systemPrompt,
                prompt: `СОБЫТИЕ ПРЯМО СЕЙЧАС: ${eventText}\nТвоя короткая реплика от лица персонажа «${speakerProf.name}»:`
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
            const data = await res.json();
            const reply = (data && data.reply) ? String(data.reply).trim() : '';
            if (reply) {
                const useCinematic = (
                    triggerType === 'BENCH_POST_BOSS' ||
                    triggerType === 'BENCH_ARRIVAL' ||
                    triggerType === 'BENCH_IDLE_CHAT' ||
                    triggerType === 'BOSS_VICTORY' ||
                    triggerType === 'NEAR_NPC' ||
                    triggerType === 'ALLY_REFUSED_DISABLE' ||
                    triggerType === 'ALLY_PROTEST_EXCLUDE' ||
                    triggerType === 'ORGANIC_EXPLORE' ||
                    triggerType === 'IDLE_JUMPING' ||
                    triggerType === 'SNOWMAN_BROKEN' ||
                    Math.random() < 0.45
                );
                addAiSpeechBubble(speakerType, reply, 320, false, useCinematic);
                if (typeof storyState !== 'undefined' && storyState.allyMood && storyState.allyMood[speakerType] &&
                    (triggerType === 'ALLY_PROTEST_EXCLUDE' || triggerType === 'ALLY_REFUSED_DISABLE')) {
                    storyState.allyMood[speakerType].lastProtestLine = reply;
                    if (storyState.heroSelectOpen && typeof window.renderStoryHeroSelectList === 'function') {
                        window.renderStoryHeroSelectList();
                    }
                }
                if (triggerType === 'ALLY_REFUSED_DISABLE' || triggerType === 'NEAR_NPC') {
                    const plObj = (typeof players !== 'undefined') ? players.find(x => x && x.type === speakerType && x.isAi) : null;
                    if (plObj) plObj._aiMaterializeHoldTimer = 240;
                }
            }
        }
    } catch (e) {
        if (!window._aiCorsWarnedOnce) {
            window._aiCorsWarnedOnce = true;
            console.warn('[AI] Neural worker unreachable (offline or CORS for file://):', e && e.message ? e.message : e);
        }
    } finally {
        aiNeuralBrain.neuralInFlight = false;
    }
}
window.requestCompanionNeuralLine = requestCompanionNeuralLine;

// ============================================================================
// 5. TEAMMATE PROTEST & TEMPORARY DISABLE-LOCK SYSTEM («Протест союзников»)
// ============================================================================
function checkStoryAllyDisableProtest(heroType) {
    if (typeof storyState === 'undefined' || !storyState.active) return { blocked: false };
    ensureStoryAiContainers();
    const mood = storyState.allyMood[heroType];
    if (!mood) return { blocked: false };
    const prof = getHeroProfile(heroType);
    const now = Date.now();

    // 1. Already locked by active stubborn protest?
    if (mood.protestLockUntil && now < mood.protestLockUntil) {
        const sec = Math.max(1, Math.ceil((mood.protestLockUntil - now) / 1000));
        requestCompanionNeuralLine('ALLY_REFUSED_DISABLE', { speakerType: heroType });
        return {
            blocked: true,
            reason: `${prof.icon} ${prof.name} протестует и наотрез отказывается уходить ещё ${sec} сек.!`
        };
    }

    // 2. Check if combat / boss is happening right around the party right now
    const leader = (typeof players !== 'undefined') ? (players.find(p => p && !p.isAi) || players[0]) : null;
    const nearEnemy = leader ? getNearestStoryEnemy(leader.x, leader.y, 440, 240) : null;
    if (nearEnemy) {
        mood.protestLockUntil = now + 35000;
        requestCompanionNeuralLine('ALLY_REFUSED_DISABLE', { speakerType: heroType });
        return {
            blocked: true,
            reason: `${prof.icon} ${prof.name} отказывается уходить в разгар опасности!`
        };
    }

    // 3. Stubborn protest lock if excluded repeatedly or missed boss fights!
    // Triggers sometimes after >= 2 exclusions or >= 1 missed boss fight (45s cooldown so player isn't softlocked forever)
    const protestChance = Math.min(0.65, (mood.missedFights || 0) * 0.35 + Math.max(0, (mood.timesExcluded || 0) - 1) * 0.18);
    if (protestChance > 0 && Math.random() < protestChance && (!mood._lastLockEndedAt || now - mood._lastLockEndedAt > 60000)) {
        mood.protestLockUntil = now + 40000;
        mood._lastLockEndedAt = now + 40000;
        requestCompanionNeuralLine('ALLY_REFUSED_DISABLE', { speakerType: heroType });
        const verb = (prof.gender === 'FEMALE') ? 'упёрлась и отключила' : 'упёрся и отключил';
        return {
            blocked: true,
            reason: `${prof.icon} ${prof.name} ${verb} кнопку «Никто» — требует взять в бой!`
        };
    }

    return { blocked: false };
}
window.checkStoryAllyDisableProtest = checkStoryAllyDisableProtest;

function onStoryAllyDisabledConfirmed(heroType) {
    if (typeof storyState === 'undefined' || !storyState.active) return;
    ensureStoryAiContainers();
    const mood = storyState.allyMood[heroType];
    if (mood) {
        mood.timesExcluded = (mood.timesExcluded || 0) + 1;
    }
    requestCompanionNeuralLine('ALLY_PROTEST_EXCLUDE', { speakerType: heroType });
}
window.onStoryAllyDisabledConfirmed = onStoryAllyDisabledConfirmed;

function getStoryAllyMoodInfo(heroType) {
    if (typeof storyState === 'undefined' || !storyState.allyMood || !storyState.allyMood[heroType]) {
        return { isLocked: false, lockRemainingSec: 0, lastProtestLine: '' };
    }
    const m = storyState.allyMood[heroType];
    const rem = (m.protestLockUntil && Date.now() < m.protestLockUntil)
        ? Math.ceil((m.protestLockUntil - Date.now()) / 1000)
        : 0;
    return {
        isLocked: rem > 0,
        lockRemainingSec: rem,
        lastProtestLine: m.lastProtestLine || ''
    };
}
window.getStoryAllyMoodInfo = getStoryAllyMoodInfo;

// ============================================================================
// 6. NATURAL BENCH LIFE (Sit, Lie Near Fire, Chill By Forest Pond & Post-Boss Chat)
// ============================================================================
function onStoryBenchRestStartAi(bx, by, hasFire) {
    if (typeof storyState === 'undefined' || !storyState.active) return;
    ensureStoryAiContainers();
    aiNeuralBrain.personal.antics.benchRests = (aiNeuralBrain.personal.antics.benchRests || 0) + 1;

    let sittingTypes = [];
    let bystanders = [];
    let sideToggle = -1;
    let pondSpotUsed = false;
    const isForestBenchWithPond = (typeof STORY_CONFIG !== 'undefined' && Math.abs(bx - STORY_CONFIG.BENCH_X) < 120 && Math.abs(by - STORY_CONFIG.FLOOR) < 60);

    const pickBystanderPlacement = (hType, isExcluded) => {
        // At Forest Bench 1 (X = 3600), the Forest Pond starts at X = 3820!
        if (isForestBenchWithPond && !pondSpotUsed && (hType === 'AIR' || Math.random() < 0.55)) {
            pondSpotUsed = true;
            return {
                type: hType,
                pose: 'POND_CHILL',
                offsetX: (STORY_CONFIG.POND_X1 - 12) - bx, // Right at edge of the forest pond!
                facingRight: true,
                lookTimer: 220,
                isExcludedHero: isExcluded
            };
        }
        const rollPose = Math.random();
        const pose = (hasFire && rollPose < 0.55) ? 'LIE_FIRE' : 'STAND_NEAR';
        const dist = (pose === 'LIE_FIRE')
            ? (sideToggle < 0 ? -(56 + Math.floor(Math.random() * 18)) : (58 + Math.floor(Math.random() * 18)))
            : (sideToggle < 0 ? -(84 + Math.floor(Math.random() * 24)) : (84 + Math.floor(Math.random() * 24)));
        sideToggle *= -1;
        return {
            type: hType,
            pose,
            offsetX: dist,
            facingRight: dist < 0,
            lookTimer: 140 + Math.floor(Math.random() * 160),
            isExcludedHero: isExcluded
        };
    };

    // Inspect active party BEFORE HP/Energy get topped up so we know who actually needs to sit!
    if (typeof players !== 'undefined' && Array.isArray(players)) {
        for (let pl of players) {
            if (!pl) continue;
            if (!pl.isAi) {
                sittingTypes.push(pl.type);
                continue;
            }
            pl.isWispMode = false;
            const hurtOrTired = (pl.hp < (pl.maxHp || 5) * 0.88) || ((pl.energy ?? 100) < 60);
            const wantsToSit = hurtOrTired || (Math.random() < 0.34);
            if (wantsToSit) {
                sittingTypes.push(pl.type);
            } else {
                bystanders.push(pickBystanderPlacement(pl.type, false));
            }
        }
    }

    // Also if an unlocked hero was left behind ('NONE') and we're at a campfire bench, they lounge nearby!
    if (hasFire) {
        const unlocked = [];
        if (storyState.airMet) unlocked.push('AIR');
        if (storyState.earthMet) unlocked.push('EARTH');
        for (let hType of unlocked) {
            if (storyState.heroAssignments[hType] === 'NONE') {
                bystanders.push(pickBystanderPlacement(hType, true));
            }
        }
    }

    aiNeuralBrain.benchLayout = {
        bx,
        by,
        hasFire,
        sittingTypes,
        bystanders,
        chatTimer: 360
    };

    // Trigger post-boss or arrival bench line!
    const bh = storyState.bossFightHistory;
    if (bh && bh.lastBossName && !bh.discussedAtBench) {
        bh.discussedAtBench = true;
        const absentPresent = bh.absentHeroes.find(t =>
            sittingTypes.includes(t) || bystanders.some(b => b.type === t)
        );
        const speaker = absentPresent || pickBestCompanionSpeaker();
        if (speaker) {
            setTimeout(() => {
                requestCompanionNeuralLine('BENCH_POST_BOSS', {
                    speakerType: speaker,
                    bossName: bh.lastBossName
                });
            }, 600);
        }
    } else {
        setTimeout(() => {
            requestCompanionNeuralLine('BENCH_ARRIVAL', {});
        }, 700);
    }
}
window.onStoryBenchRestStartAi = onStoryBenchRestStartAi;

function drawLyingBenchCompanion(c, x, floorY, heroType, facingRight) {
    c.save();
    const now = Date.now();
    const breathe = Math.sin(now * 0.0028 + (heroType === 'AIR' ? 1.2 : 2.5)) * 0.9;
    const isAir = (heroType === 'AIR');
    const cloakColor = isAir ? '#64748b' : '#15803d';
    const headColor = isAir ? '#f1f5f9' : '#4ade80';
    const trimColor = isAir ? '#38bdf8' : '#86efac';
    const dir = facingRight ? 1 : -1;

    // Ground shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.34)';
    c.beginPath();
    c.ellipse(x, floorY - 1, 22, 4.5, 0, 0, Math.PI * 2);
    c.fill();

    // Relaxed reclining body near campfire
    c.fillStyle = cloakColor;
    c.beginPath();
    c.roundRect(x - 20, floorY - 14 + breathe, 38, 12, 6);
    c.fill();

    // Propped-up head looking toward the fire
    const headX = x + dir * 15;
    const headY = floorY - 16 + breathe;
    c.fillStyle = headColor;
    c.shadowColor = trimColor;
    c.shadowBlur = 8;
    c.beginPath();
    c.arc(headX, headY, 8.2, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(headX + dir * 2.8, headY - 0.5, 1.4, 0, Math.PI * 2);
    c.fill();

    if (typeof window.drawFestiveSantaHat === 'function' && typeof window.isNewYearEventActive === 'function' && window.isNewYearEventActive()) {
        window.drawFestiveSantaHat(c, headX, headY - 6, 0.8, facingRight);
    }
    c.restore();
}

function drawPondChillCompanion(c, x, floorY, heroType) {
    c.save();
    const now = Date.now();
    const breathe = Math.sin(now * 0.003 + 0.7) * 1.1;
    const isAir = (heroType === 'AIR');
    const cloakColor = isAir ? '#64748b' : '#15803d';
    const headColor = isAir ? '#f1f5f9' : '#4ade80';
    const trimColor = isAir ? '#38bdf8' : '#86efac';

    // Gentle dangling legs toward the forest pond water
    c.strokeStyle = '#0f172a';
    c.lineWidth = 3;
    c.lineCap = 'round';
    const legSwing = Math.sin(now * 0.004) * 3;
    c.beginPath();
    c.moveTo(x + 4, floorY - 4);
    c.lineTo(x + 12 + legSwing, floorY + 12);
    c.moveTo(x + 8, floorY - 4);
    c.lineTo(x + 16 - legSwing, floorY + 11);
    c.stroke();

    // Seated body at edge of pond
    c.fillStyle = cloakColor;
    c.beginPath();
    c.roundRect(x - 10, floorY - 22 + breathe, 21, 20, [7, 7, 4, 4]);
    c.fill();

    const headX = x + 2;
    const headY = floorY - 28 + breathe;
    c.fillStyle = headColor;
    c.shadowColor = trimColor;
    c.shadowBlur = 9;
    c.beginPath();
    c.arc(headX, headY, 8.5, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    // Gaze toward shimmering pond water
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(headX + 3.2, headY, 1.5, 0, Math.PI * 2);
    c.fill();

    if (typeof window.drawFestiveSantaHat === 'function' && typeof window.isNewYearEventActive === 'function' && window.isNewYearEventActive()) {
        window.drawFestiveSantaHat(c, headX, headY - 6, 0.85, true);
    }
    c.restore();
}

function drawStandingBenchCompanion(c, x, floorY, heroType, facingRight) {
    c.save();
    const now = Date.now();
    const breathe = Math.sin(now * 0.0032 + (heroType === 'AIR' ? 1.4 : 2.7)) * 1.1;
    const isAir = (heroType === 'AIR');
    const cloakColor = isAir ? '#64748b' : '#15803d';
    const bodyColor = isAir ? '#94a3b8' : '#166534';
    const headColor = isAir ? '#f1f5f9' : '#4ade80';
    const trimColor = isAir ? '#38bdf8' : '#86efac';
    const dir = facingRight ? 1 : -1;

    c.fillStyle = 'rgba(0, 0, 0, 0.34)';
    c.beginPath();
    c.ellipse(x, floorY - 1, 13, 4, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#0f172a';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 4, floorY - 15);
    c.lineTo(x - 5, floorY - 2);
    c.moveTo(x + 4, floorY - 15);
    c.lineTo(x + 6 * dir * 0.5 + 3, floorY - 2);
    c.stroke();

    c.fillStyle = bodyColor;
    c.beginPath();
    c.roundRect(x - 10, floorY - 36 + breathe, 20, 23, [7, 7, 3, 3]);
    c.fill();

    c.fillStyle = cloakColor;
    c.beginPath();
    c.moveTo(x - 11, floorY - 34 + breathe);
    c.lineTo(x + 11, floorY - 34 + breathe);
    c.lineTo(x + 13 - dir * 2, floorY - 12 + breathe);
    c.lineTo(x - 13 - dir * 2, floorY - 12 + breathe);
    c.closePath();
    c.fill();

    const headX = x + dir * 1.5;
    const headY = floorY - 43 + breathe;
    c.fillStyle = headColor;
    c.shadowColor = trimColor;
    c.shadowBlur = 9;
    c.beginPath();
    c.arc(headX, headY, 8.8, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(headX + dir * 3.2, headY - 0.5, 1.5, 0, Math.PI * 2);
    c.fill();

    if (typeof window.drawFestiveSantaHat === 'function' && typeof window.isNewYearEventActive === 'function' && window.isNewYearEventActive()) {
        window.drawFestiveSantaHat(c, headX, headY - 6, 0.85, facingRight);
    }

    c.restore();
}

function drawStoryBenchPartyAndBystanders(c, bx, floorY) {
    if (!aiNeuralBrain.benchLayout || Math.abs(aiNeuralBrain.benchLayout.bx - bx) > 25) {
        onStoryBenchRestStartAi(bx, floorY, true);
    }
    const layout = aiNeuralBrain.benchLayout;

    // 1. Sitting members on the bench
    const sittingPlayers = (typeof players !== 'undefined' ? players : []).filter(pl =>
        pl && (!pl.isAi || layout.sittingTypes.includes(pl.type))
    );
    const sCount = sittingPlayers.length;
    for (let idx = 0; idx < sCount; idx++) {
        const pl = sittingPlayers[idx];
        const offsetX = (sCount === 1) ? -10 : (-24 + idx * 22);
        if (pl.type === 'WATER' && typeof drawSittingWaterPlayer === 'function') {
            drawSittingWaterPlayer(bx + offsetX + 10, floorY, pl.stance);
        } else if (typeof drawSittingCompanionOnBench === 'function') {
            drawSittingCompanionOnBench(bx + offsetX, floorY, pl.type);
        }
    }

    // 2. Companions lying near campfire, chilling at the forest pond, or standing nearby!
    if (layout && Array.isArray(layout.bystanders)) {
        for (let b of layout.bystanders) {
            if (b.pose === 'POND_CHILL') {
                drawPondChillCompanion(c, bx + b.offsetX, floorY, b.type);
            } else if (b.pose === 'LIE_FIRE') {
                drawLyingBenchCompanion(c, bx + b.offsetX, floorY, b.type, b.facingRight);
            } else {
                b.lookTimer = (b.lookTimer || 120) - 1;
                if (b.lookTimer <= 0) {
                    b.lookTimer = 140 + Math.floor(Math.random() * 180);
                    b.facingRight = (Math.random() < 0.72) ? (b.offsetX < 0) : (b.offsetX > 0);
                }
                drawStandingBenchCompanion(c, bx + b.offsetX, floorY, b.type, b.facingRight);
            }
        }
    }
}
window.drawStoryBenchPartyAndBystanders = drawStoryBenchPartyAndBystanders;

// ============================================================================
// 7. SPACE / SQUAD TOGGLE + LEARNED PARKOUR/FLAT AUTO-WISPS + AWARENESS
// ============================================================================
function isLeaderNearAnyStoryBench(leader) {
    if (!leader || typeof STORY_CONFIG === 'undefined') return false;
    const benches = [
        { x: STORY_CONFIG.BENCH_X, y: STORY_CONFIG.FLOOR },
        { x: STORY_CONFIG.BENCH_2_X, y: STORY_CONFIG.BENCH_2_Y },
        { x: STORY_CONFIG.BENCH_3_X, y: STORY_CONFIG.BENCH_3_Y }
    ];
    if (Array.isArray(window.STORY_CUSTOM_BENCHES)) {
        for (let cb of window.STORY_CUSTOM_BENCHES) {
            if (cb) benches.push({ x: cb.x, y: cb.y });
        }
    }
    for (let b of benches) {
        if (Math.abs(leader.x - b.x) < 260 && Math.abs(leader.y - b.y) < 150) return true;
    }
    return false;
}

function isLeaderInParkourSituation(leader) {
    if (!leader || typeof storyState === 'undefined') return false;
    // Room 4 (Rail Parkour Monolith) or Mossy Pond climb or Cliff shaft descent or standing on narrow platform / jumping near spikes
    if (storyState.currentRoom === 4) return true;
    if (leader.x >= 3820 && leader.y < 430) return true; // Pond mossy platforms
    if (leader.x < -120 && leader.y > -20 && leader.y < 760) return true; // Left cliff drop shaft
    if (storyState.currentRoom === 2 && leader.y > 1050 && leader.y < 3250) return true; // Deep catacombs parkour
    if (typeof isPositionNearSpikes === 'function' && isPositionNearSpikes(leader.x - 45, leader.y - 20, 120, 90)) return true;
    if (!leader.onGround && Math.abs(leader.vy || 0) > 2.2 && Math.abs(leader.vx || 0) > 2.0) return true;
    return false;
}

function evaluateLearnedWispPreference(leader, ctx) {
    const patterns = (aiNeuralBrain.personal && Array.isArray(aiNeuralBrain.personal.spacePatterns))
        ? aiNeuralBrain.personal.spacePatterns
        : [];
    if (patterns.length === 0) return null; // Not learned yet -> use smart parkour/flat defaults

    const room = (typeof storyState !== 'undefined' && storyState.currentRoom) ? storyState.currentRoom : 1;
    let hideScore = 0;
    let showScore = 0;

    for (let s of patterns) {
        if (!s) continue;
        // 1. Coordinate zone match (strong weight! AI remembers exact areas where player pressed Space)
        if (s.room === room && Math.abs(s.x - leader.x) < 240 && Math.abs(s.y - leader.y) < 150) {
            if (s.action === 'HIDE') hideScore += 2.2;
            else showScore += 2.2;
        }
        // 2. Situation match (parkour vs flat ground / bench / NPC)
        if (s.isParkour === ctx.isParkour && s.nearBench === ctx.nearBench && s.nearEnemy === ctx.inCombatNow) {
            if (s.action === 'HIDE') hideScore += 0.65;
            else showScore += 0.65;
        }
    }

    if (hideScore >= 2.2 && hideScore > showScore + 0.8) return 'HIDE';
    if (showScore >= 2.2 && showScore > hideScore + 0.8) return 'SHOW';
    return null;
}

function toggleStoryAiCompanionsByPlayer() {
    if (typeof players === 'undefined' || !Array.isArray(players)) return;
    const aiList = players.filter(p => p && p.isAi && p.hp > 0 && !p.isDowned);
    if (aiList.length === 0) return;

    const leader = players.find(p => p && !p.isAi) || players[0];
    const currentlyHidden = aiList.every(p => !!p.isWispMode);
    const nextAction = currentlyHidden ? 'SHOW' : 'HIDE';
    const now = Date.now();

    // Immediately apply to all AI companions
    let aiIdx = 0;
    for (let pl of aiList) {
        aiIdx++;
        if (nextAction === 'HIDE') {
            pl.isWispMode = true;
            pl.lightWeaponActive = false;
            pl.weaponSummonTimer = 0;
            pl._wispX = pl.x + (pl.width || 30) * 0.5;
            pl._wispY = pl.y + 18;
            pl._wispTrail = [];
            if (typeof spawnImpactParticles === 'function') {
                const pr = getHeroProfile(pl.type);
                spawnImpactParticles(pl._wispX, pl._wispY, { count: 12, color: pr.color, coreColor: '#ffffff', speed: 2.4 });
            }
        } else {
            pl.isWispMode = false;
            const side = (aiIdx % 2 === 1) ? -1 : 1;
            pl.x = leader ? (leader.x + side * 44) : pl.x;
            pl.y = leader ? leader.y : pl.y;
            pl.vx = 0;
            pl.vy = 0;
            if (typeof spawnImpactParticles === 'function') {
                const pr = getHeroProfile(pl.type);
                spawnImpactParticles(pl.x + 15, pl.y + 24, { count: 14, color: pr.color, coreColor: '#ffffff', speed: 3.0 });
            }
        }
    }
    if (typeof playSound === 'function') playSound('step');

    // Manual override stays active until player presses Space again, moves far away (>520px), or 25 seconds pass
    aiNeuralBrain.manualWispOverride = {
        mode: nextAction,
        anchorX: leader ? leader.x : 0,
        anchorY: leader ? leader.y : 0,
        expiresAt: now + 25000
    };
    if (aiNeuralBrain.lastSpeechReaction) {
        aiNeuralBrain.lastSpeechReaction.pressedSpace = true;
    }

    // Record exact situation & coordinates for Groq + Personal Learning!
    if (leader && typeof storyState !== 'undefined') {
        const nearEnemy = !!getNearestStoryEnemy(leader.x, leader.y, 480, 260);
        const nearNpc = !!getNearbyStoryNpcInfo(leader);
        const nearBench = isLeaderNearAnyStoryBench(leader);
        const isParkour = isLeaderInParkourSituation(leader);

        if (!Array.isArray(aiNeuralBrain.personal.spacePatterns)) {
            aiNeuralBrain.personal.spacePatterns = [];
        }
        aiNeuralBrain.personal.spacePatterns.push({
            action: nextAction,
            x: Math.round(leader.x),
            y: Math.round(leader.y),
            room: storyState.currentRoom || 1,
            isParkour,
            nearBench,
            nearNpc,
            nearEnemy,
            t: now
        });
        if (aiNeuralBrain.personal.spacePatterns.length > 60) {
            aiNeuralBrain.personal.spacePatterns.shift();
        }
        savePersonalBrainToStorage();

        const placeHint = isParkour
            ? 'паркур / сложный участок'
            : (nearEnemy ? 'прямо во время боя (чтобы проскочить/пропустить схватку)' : (nearBench ? 'рядом со скамейкой' : (nearNpc ? 'рядом с NPC' : 'ровная дорога')));
        requestCompanionNeuralLine(nextAction === 'HIDE' ? 'SPACE_TOGGLE_HIDE' : 'SPACE_TOGGLE_SHOW', { placeHint });
    }
}
window.toggleStoryAiCompanionsByPlayer = toggleStoryAiCompanionsByPlayer;

function handleStorySquadButtonPress() {
    if (typeof storyState === 'undefined' || !storyState.active) return;
    // Active NPC dialogue ALWAYS has highest priority over Space toggle
    if (typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active) return;
    // Close modal if already open
    if (storyState.heroSelectOpen) {
        if (typeof closeStoryHeroSelectModal === 'function') closeStoryHeroSelectModal();
        return;
    }
    // At a bench: open Squad / Hero assignment modal!
    if (storyState.step === 'BENCH_REST') {
        if (storyState.backpackOpen && typeof closeStoryBackpackModal === 'function') closeStoryBackpackModal();
        if (typeof openStoryHeroSelectModal === 'function') openStoryHeroSelectModal();
        return;
    }
    // Everywhere else (including mid-combat!): Space / Squad button toggles AI companions Hide (Wisps) <-> Show (Physical)!
    const hasAiAllies = (typeof players !== 'undefined') && players.some(p => p && p.isAi && p.hp > 0);
    if (hasAiAllies) {
        toggleStoryAiCompanionsByPlayer();
    } else if (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.trialsCleared) {
        if (storyState.backpackOpen && typeof closeStoryBackpackModal === 'function') closeStoryBackpackModal();
        if (typeof openStoryHeroSelectModal === 'function') openStoryHeroSelectModal();
    }
}
window.handleStorySquadButtonPress = handleStorySquadButtonPress;

function updateStoryCompanionWispsAndAwareness() {
    if (typeof window === 'undefined' || !window.isStoryMode || typeof storyState === 'undefined' || !storyState.active) return;
    const leader = (typeof players !== 'undefined') ? (players.find(pl => pl && !pl.isAi && pl.hp > 0) || players[0]) : null;
    if (!leader) return;

    const inDialogueActive = (typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active);
    const inSpecialScene =
        storyState.step === 'BENCH_REST' ||
        storyState.step === 'SCROLL_RITUAL' ||
        storyState.step === 'DEATH_FADE_OUT' ||
        storyState.inTrials ||
        (typeof storyRitual !== 'undefined' && storyRitual && storyRitual.active);

    // During BENCH_REST, occasionally trigger relaxed bench chatter
    if (storyState.step === 'BENCH_REST' && aiNeuralBrain.benchLayout) {
        aiNeuralBrain.benchLayout.chatTimer--;
        if (aiNeuralBrain.benchLayout.chatTimer <= 0) {
            aiNeuralBrain.benchLayout.chatTimer = 780 + Math.floor(Math.random() * 480);
            requestCompanionNeuralLine('BENCH_IDLE_CHAT', {});
        }
        return;
    }

    const nearEnemy = getNearestStoryEnemy(leader.x + (leader.width || 30) * 0.5, leader.y + (leader.height || 50) * 0.5, 480, 270);
    const nearNpc = getNearbyStoryNpcInfo(leader);
    const nearBench = isLeaderNearAnyStoryBench(leader);
    const isParkour = isLeaderInParkourSituation(leader);
    const anyDowned = (typeof players !== 'undefined') && players.some(pl => pl && pl.isDowned && pl.hp > 0);
    const bossArenaLocked = !!(storyState.mireArenaActive || storyState.mireBoss || storyState.guardian);

    // Combat state transitions (DO NOT cancel player's Space override!)
    const inCombatNow = !!(nearEnemy || bossArenaLocked);
    if (inCombatNow && !aiNeuralBrain.wasInCombat) {
        aiNeuralBrain.wasInCombat = true;
        aiNeuralBrain.personal.battlesFought = (aiNeuralBrain.personal.battlesFought || 0) + 1;
        aiNeuralBrain.pendingGlobalDelta.battles++;
        if (nearEnemy && nearEnemy.isBoss) {
            requestCompanionNeuralLine('COMBAT_START', { enemyName: nearEnemy.kind });
        } else if (Math.random() < 0.55) {
            requestCompanionNeuralLine('COMBAT_START', { enemyName: nearEnemy ? nearEnemy.kind : 'враги' });
        }
    } else if (!inCombatNow && aiNeuralBrain.wasInCombat) {
        aiNeuralBrain.wasInCombat = false;
        aiNeuralBrain.postVictoryTimer = 210;
        if (Math.random() < 0.55) {
            requestCompanionNeuralLine('COMBAT_VICTORY', {});
        }
    }
    if (aiNeuralBrain.postVictoryTimer > 0) aiNeuralBrain.postVictoryTimer--;

    // Organic exploration remarks so companions feel genuinely alive and talkative!
    aiNeuralBrain.organicChatTimer = (aiNeuralBrain.organicChatTimer || 420) - 1;
    if (aiNeuralBrain.organicChatTimer <= 0) {
        aiNeuralBrain.organicChatTimer = 1150 + Math.floor(Math.random() * 650); // ~19–30 sec
        if (!inSpecialScene && !inCombatNow && players.some(pl => pl && pl.isAi && pl.hp > 0)) {
            requestCompanionNeuralLine('ORGANIC_EXPLORE', {});
        }
    }

    // NPC proximity comment
    if (nearNpc && (!aiNeuralBrain._lastNpcId || aiNeuralBrain._lastNpcId !== nearNpc.id)) {
        aiNeuralBrain._lastNpcId = nearNpc.id;
        if (nearNpc.id === 'TETYA' || nearNpc.id === 'STRANGER') {
            requestCompanionNeuralLine('NEAR_NPC', { npcName: nearNpc.name });
        }
    } else if (!nearNpc) {
        aiNeuralBrain._lastNpcId = null;
    }

    // Check manual Space override expiration (expires after 25s or when moving > 520px away)
    const now = Date.now();
    if (aiNeuralBrain.manualWispOverride) {
        const ov = aiNeuralBrain.manualWispOverride;
        if (now > ov.expiresAt || Math.hypot(leader.x - ov.anchorX, leader.y - ov.anchorY) > 520) {
            aiNeuralBrain.manualWispOverride = null;
        }
    }

    // Autonomous learned preference (from previous Space presses!) OR smart parkour vs flat/bench default!
    const learnedPref = evaluateLearnedWispPreference(leader, { isParkour, nearBench, inCombatNow });

    let aiIdx = 0;
    for (let pl of players) {
        if (!pl || !pl.isAi) continue;
        aiIdx++;
        if (pl._aiMaterializeHoldTimer > 0) pl._aiMaterializeHoldTimer--;

        // Priority: 1. Active NPC dialogue -> 2. Player Space toggle (even mid-combat!) -> 3. Special scenes/combat/NPC -> 4. Learned pattern -> 5. Default
        let shouldBePhysical = false;
        if (inDialogueActive) {
            shouldBePhysical = true;
        } else if (aiNeuralBrain.manualWispOverride) {
            shouldBePhysical = (aiNeuralBrain.manualWispOverride.mode === 'SHOW');
        } else if (inSpecialScene || inCombatNow || !!nearNpc || anyDowned || pl.isDowned || (pl._aiMaterializeHoldTimer > 0)) {
            shouldBePhysical = true;
        } else if (learnedPref !== null) {
            shouldBePhysical = (learnedPref === 'SHOW');
        } else {
            shouldBePhysical = nearBench || !isParkour;
        }

        if (shouldBePhysical) {
            pl._aiParkourHideFrames = 0;
            if (pl.isWispMode) {
                pl.isWispMode = false;
                const side = (aiIdx % 2 === 1) ? -1 : 1;
                pl.x = (pl._wispX !== undefined ? pl._wispX - (pl.width || 30) * 0.5 : leader.x + side * 42);
                pl.y = leader.y;
                pl.vx = 0;
                pl.vy = 0;
                if (typeof spawnImpactParticles === 'function') {
                    const pr = getHeroProfile(pl.type);
                    spawnImpactParticles(pl.x + 15, pl.y + 24, { count: 12, color: pr.color, coreColor: '#ffffff', speed: 2.8 });
                }
            }
        } else {
            pl._aiParkourHideFrames = (pl._aiParkourHideFrames || 0) + 1;
            const hideDelay = aiNeuralBrain.manualWispOverride ? 0 : 28;
            if (!pl.isWispMode && pl._aiParkourHideFrames >= hideDelay) {
                pl.isWispMode = true;
                pl.lightWeaponActive = false;
                pl.weaponSummonTimer = 0;
                pl._wispX = pl.x + (pl.width || 30) * 0.5;
                pl._wispY = pl.y + 18;
                pl._wispTrail = [];
                if (typeof spawnImpactParticles === 'function') {
                    const pr = getHeroProfile(pl.type);
                    spawnImpactParticles(pl._wispX, pl._wispY, { count: 10, color: pr.color, coreColor: '#ffffff', speed: 2.2 });
                }
            }
        }

        // Update smooth orbiting Wisp coordinates around leader
        if (pl.isWispMode) {
            const phase = now * 0.0026 + aiIdx * 2.35;
            const orbitX = Math.cos(phase) * (34 + aiIdx * 10) - (leader.facingRight ? 14 : -14);
            const orbitY = -18 + Math.sin(phase * 1.7) * 11;
            const targetWX = leader.x + (leader.width || 30) * 0.5 + orbitX;
            const targetWY = leader.y + 16 + orbitY;

            if (pl._wispX === undefined || Math.hypot(targetWX - pl._wispX, targetWY - pl._wispY) > 520) {
                pl._wispX = targetWX;
                pl._wispY = targetWY;
                pl._wispTrail = [];
            } else {
                pl._wispX += (targetWX - pl._wispX) * 0.14;
                pl._wispY += (targetWY - pl._wispY) * 0.14;
            }

            if (!Array.isArray(pl._wispTrail)) pl._wispTrail = [];
            pl._wispTrail.unshift({ x: pl._wispX, y: pl._wispY });
            if (pl._wispTrail.length > 11) pl._wispTrail.pop();

            // Keep underlying player anchor safely synced with leader so camera/room transitions never snag
            pl.x = leader.x;
            pl.y = leader.y;
            pl.vx = 0;
            pl.vy = 0;
            pl.onGround = leader.onGround;
            pl.lightWeaponActive = false;
        }
    }
}

function observeHumanPlayerAndAntics(mode) {
    if (typeof players === 'undefined' || !Array.isArray(players) || players.length === 0) return;
    const leader = players.find(pl => pl && !pl.isAi && pl.hp > 0) || players[0];
    if (!leader || leader.isAi) return;

    const now = Date.now();
    const inStory = (mode === 'STORY');
    const nearEnemy = inStory
        ? getNearestStoryEnemy(leader.x, leader.y, 460, 250)
        : ((typeof boss !== 'undefined' && boss && boss.hp > 0) ? { x: boss.x, y: boss.y, isBoss: true } : null);

    // 1. Detect playful human antics (Primarily out of combat!)
    const jumpedJustNow = (!leader.onGround && leader.vy < -5.5 && aiNeuralBrain.lastLeaderJumping === false);
    aiNeuralBrain.lastLeaderJumping = (!leader.onGround && leader.vy < -2.0);
    const turnedJustNow = (aiNeuralBrain.lastLeaderFacing !== null && leader.facingRight !== aiNeuralBrain.lastLeaderFacing);
    const attackedJustNow = ((leader.attackTimer || 0) > (aiNeuralBrain.lastLeaderAttackTimer || 0));

    if (aiNeuralBrain.lastSpeechReaction && (now - aiNeuralBrain.lastSpeechReaction.atTime < 35000)) {
        const rs = aiNeuralBrain.lastSpeechReaction;
        if (jumpedJustNow) rs.jumped = true;
        if (turnedJustNow) rs.turned = true;
        if (attackedJustNow) rs.attacked = true;
        if ((leader.dashTimer || 0) > 0) rs.dashed = true;
        if (leader.isHealing) rs.healed = true;
    }

    if (jumpedJustNow && !nearEnemy && Math.abs(leader.vx || 0) < 2.2) {
        aiNeuralBrain.recentJumpTimes.push(now);
        aiNeuralBrain.recentJumpTimes = aiNeuralBrain.recentJumpTimes.filter(t => now - t < 5500);
        if (aiNeuralBrain.recentJumpTimes.length >= 4 && now - aiNeuralBrain.lastAnticTriggerAt > 16000) {
            aiNeuralBrain.recentJumpTimes = [];
            aiNeuralBrain.lastAnticTriggerAt = now;
            if (aiNeuralBrain.postVictoryTimer > 0) {
                aiNeuralBrain.personal.antics.victoryJumps++;
                aiNeuralBrain.pendingGlobalDelta.victoryJumps++;
            } else {
                aiNeuralBrain.personal.antics.idleJumps++;
                aiNeuralBrain.pendingGlobalDelta.idleJumps++;
            }
            requestCompanionNeuralLine('IDLE_JUMPING', {});
        }
    }

    // Spin-dancing left-right in place
    if (aiNeuralBrain.lastLeaderFacing !== null && leader.facingRight !== aiNeuralBrain.lastLeaderFacing && !nearEnemy) {
        aiNeuralBrain.recentFlipTimes.push(now);
        aiNeuralBrain.recentFlipTimes = aiNeuralBrain.recentFlipTimes.filter(t => now - t < 3200);
        if (aiNeuralBrain.recentFlipTimes.length >= 6 && now - aiNeuralBrain.lastAnticTriggerAt > 16000) {
            aiNeuralBrain.recentFlipTimes = [];
            aiNeuralBrain.lastAnticTriggerAt = now;
            aiNeuralBrain.personal.antics.spinDances++;
            aiNeuralBrain.pendingGlobalDelta.spinDances++;
            requestCompanionNeuralLine('SPIN_DANCING', {});
        }
    }
    aiNeuralBrain.lastLeaderFacing = leader.facingRight;

    // Swinging weapon at empty air
    const startedAttack = ((leader.attackTimer || 0) > (aiNeuralBrain.lastLeaderAttackTimer || 0));
    aiNeuralBrain.lastLeaderAttackTimer = leader.attackTimer || 0;
    if (startedAttack && !nearEnemy) {
        aiNeuralBrain.recentAirSwingTimes.push(now);
        aiNeuralBrain.recentAirSwingTimes = aiNeuralBrain.recentAirSwingTimes.filter(t => now - t < 4500);
        if (aiNeuralBrain.recentAirSwingTimes.length >= 5 && now - aiNeuralBrain.lastAnticTriggerAt > 18000) {
            aiNeuralBrain.recentAirSwingTimes = [];
            aiNeuralBrain.lastAnticTriggerAt = now;
            aiNeuralBrain.personal.antics.airSwings++;
            aiNeuralBrain.pendingGlobalDelta.airSwings++;
            requestCompanionNeuralLine('AIR_SWINGING', {});
        }
    }

    // Low HP clutch moment in combat
    if (nearEnemy && leader.hp > 0 && leader.hp <= 1.5 && now - aiNeuralBrain.lastAnticTriggerAt > 24000) {
        aiNeuralBrain.lastAnticTriggerAt = now;
        requestCompanionNeuralLine('LOW_HP_CLUTCH', {});
    }

    // 2. STORY MODE LEARNING TICK (every 60 frames = ~1 second):
    // Learns player style in Story Mode so AI applies it in Separate Battles & Story Combat!
    if (inStory) {
        aiNeuralBrain.obsTickCounter++;
        if (aiNeuralBrain.obsTickCounter >= 60) {
            aiNeuralBrain.obsTickCounter = 0;
            const p = aiNeuralBrain.personal;
            const alpha = 0.015;

            p.experienceTicks = (p.experienceTicks || 0) + 1;
            aiNeuralBrain.pendingGlobalDelta.ticks++;

            if (nearEnemy) {
                const dist = Math.hypot((nearEnemy.x || 0) - leader.x, (nearEnemy.y || 0) - leader.y);
                const aggrSample = (dist < 105 || (leader.attackTimer || 0) > 0) ? 1.0 : (dist > 230 ? 0.15 : 0.5);
                const aerialSample = (!leader.onGround && ((leader.attackTimer || 0) > 0 || leader.vy < -2)) ? 1.0 : 0.0;
                const dashSample = ((leader.dashTimer || 0) > 0 || (leader.dashCooldown || 0) > 15) ? 1.0 : 0.0;
                const riskSample = (leader.hp <= 1.5 && !leader.isHealing) ? 1.0 : 0.0;

                p.aggression = Number(((1 - alpha) * p.aggression + alpha * aggrSample).toFixed(4));
                p.aerialPogo = Number(((1 - alpha) * p.aerialPogo + alpha * aerialSample).toFixed(4));
                p.dashMastery = Number(((1 - alpha) * p.dashMastery + alpha * dashSample).toFixed(4));
                p.lowHpRisk = Number(((1 - alpha) * p.lowHpRisk + alpha * riskSample).toFixed(4));

                // Solo Play Learning: observes how a solo player paces attacks & spacing when alone!
                const activeAiCount = players.filter(pl => pl && pl.isAi && !pl.isWispMode && pl.hp > 0).length;
                if (activeAiCount === 0) {
                    if (!p.soloStats) {
                        p.soloStats = { soloTicks: 0, soloCombatTicks: 0, soloAttackCount: 0, soloAvgSpacing: 130, soloLearnedPace: 0.45 };
                    }
                    p.soloStats.soloCombatTicks = (p.soloStats.soloCombatTicks || 0) + 1;
                    p.soloStats.soloAvgSpacing = Math.round(p.soloStats.soloAvgSpacing * 0.92 + Math.min(280, Math.max(45, dist)) * 0.08);
                    const rateSample = ((leader.attackTimer || 0) > 0) ? 0.85 : 0.25;
                    p.soloStats.soloLearnedPace = Number((p.soloStats.soloLearnedPace * 0.95 + rateSample * 0.05).toFixed(3));
                }
            } else if (typeof storyState !== 'undefined' && storyState.bluePowerUnlocked) {
                const discSample = leader.lightWeaponActive ? 0.0 : 1.0;
                p.weaponDiscipline = Number(((1 - alpha) * p.weaponDiscipline + alpha * discSample).toFixed(4));
                const activeAiCount = players.filter(pl => pl && pl.isAi && !pl.isWispMode && pl.hp > 0).length;
                if (activeAiCount === 0 && p.soloStats) {
                    p.soloStats.soloTicks = (p.soloStats.soloTicks || 0) + 1;
                }
            }

            if (now - aiNeuralBrain.lastPersonalSaveAt > 15000) {
                savePersonalBrainToStorage();
            }
            if (now - aiNeuralBrain.lastGlobalSyncAt > 75000) {
                syncGlobalAiBrainWithFirebase(true);
            }
        }
    }
}

function notifyAiPlayerAntic(anticType, meta = {}) {
    if (anticType === 'SNOWMAN_BROKEN') {
        aiNeuralBrain.personal.antics.snowmanBreaks = (aiNeuralBrain.personal.antics.snowmanBreaks || 0) + 1;
        aiNeuralBrain.pendingGlobalDelta.snowmanBreaks++;
        savePersonalBrainToStorage();
        requestCompanionNeuralLine('SNOWMAN_BROKEN', meta);
    }
}
window.notifyAiPlayerAntic = notifyAiPlayerAntic;

function updateSmartAiSystem(mode = 'STORY') {
    // Tick down active speech bubbles
    for (let i = aiNeuralBrain.speechBubbles.length - 1; i >= 0; i--) {
        aiNeuralBrain.speechBubbles[i].timer--;
        if (aiNeuralBrain.speechBubbles[i].timer <= 0) {
            aiNeuralBrain.speechBubbles.splice(i, 1);
        }
    }
    // Tick down full-screen bottom cinematic AI dialogue bar
    if (aiNeuralBrain.cinematicDialogue) {
        const cd = aiNeuralBrain.cinematicDialogue;
        cd.timer--;
        if (cd.charIndex < cd.text.length) {
            cd.charIndex = Math.min(cd.text.length, cd.charIndex + 1.4);
        }
        if (cd.timer <= 0) {
            aiNeuralBrain.cinematicDialogue = null;
        }
    }

    if (mode === 'STORY') {
        if (typeof storyState === 'undefined' || !storyState.active) return;
        trackStoryBossParticipation();
        updateStoryCompanionWispsAndAwareness();
        if (storyState.step !== 'BENCH_REST') {
            observeHumanPlayerAndAntics('STORY');
        }
    } else if (mode === 'BATTLE') {
        if (typeof gameState !== 'undefined' && gameState === 'PLAYING') {
            observeHumanPlayerAndAntics('BATTLE');
        }
    }
}
window.updateSmartAiSystem = updateSmartAiSystem;

function drawStoryCompanionWisps(c) {
    if (!c || typeof players === 'undefined' || !Array.isArray(players)) return;
    const now = Date.now();
    for (let pl of players) {
        if (!pl || !pl.isAi || !pl.isWispMode || pl.hp <= 0) continue;
        const wx = pl._wispX;
        const wy = pl._wispY;
        if (wx === undefined || wy === undefined) continue;
        const pr = getHeroProfile(pl.type);
        const pulse = 0.82 + 0.18 * Math.sin(now * 0.008 + pl.id * 1.7);

        c.save();
        // Silky glowing comet trail
        if (Array.isArray(pl._wispTrail)) {
            for (let i = pl._wispTrail.length - 1; i >= 1; i--) {
                const pt = pl._wispTrail[i];
                const tFrac = 1 - i / pl._wispTrail.length;
                c.globalAlpha = tFrac * 0.36;
                c.fillStyle = pr.color;
                c.beginPath();
                c.arc(pt.x, pt.y, 5.2 * tFrac, 0, Math.PI * 2);
                c.fill();
            }
        }

        // Soft outer elemental aura
        c.globalAlpha = 1;
        const grad = c.createRadialGradient(wx, wy, 1, wx, wy, 18 * pulse);
        grad.addColorStop(0, pr.coreColor || '#ffffff');
        grad.addColorStop(0.38, pr.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = grad;
        c.beginPath();
        c.arc(wx, wy, 18 * pulse, 0, Math.PI * 2);
        c.fill();

        // Bright living core dot
        c.fillStyle = '#ffffff';
        c.shadowColor = pr.color;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(wx, wy, 4.2 * pulse, 0, Math.PI * 2);
        c.fill();
        c.restore();
    }
}
window.drawStoryCompanionWisps = drawStoryCompanionWisps;

function getSpeakerWorldAnchor(speakerType) {
    // 1. Bench Rest positioning (sitting on bench or standing nearby!)
    if (typeof window !== 'undefined' && window.isStoryMode && typeof storyState !== 'undefined' && storyState.step === 'BENCH_REST' && aiNeuralBrain.benchLayout) {
        const lay = aiNeuralBrain.benchLayout;
        const byst = lay.bystanders ? lay.bystanders.find(b => b.type === speakerType) : null;
        if (byst) {
            return { x: lay.bx + byst.offsetX, y: lay.by - 58 };
        }
        const sittingPlayers = (typeof players !== 'undefined' ? players : []).filter(pl =>
            pl && (!pl.isAi || lay.sittingTypes.includes(pl.type))
        );
        const sIdx = sittingPlayers.findIndex(pl => pl.type === speakerType);
        if (sIdx >= 0) {
            const offX = (sittingPlayers.length === 1) ? -10 : (-24 + sIdx * 22);
            return { x: lay.bx + offX + 4, y: lay.by - 56 };
        }
    }

    // 2. Active party member (either Wisp or physical body)
    if (typeof players !== 'undefined' && Array.isArray(players)) {
        const pl = players.find(p => p && p.type === speakerType && p.hp > 0);
        if (pl) {
            if (pl.isAi && pl.isWispMode && pl._wispX !== undefined) {
                return { x: pl._wispX, y: pl._wispY - 20 };
            }
            return { x: pl.x + (pl.width || 30) * 0.5, y: pl.y - 18 };
        }
    }
    return null;
}

function wrapSpeechText(c, text, maxWidth) {
    const words = text.split(/\s+/);
    let lines = [];
    let cur = '';
    for (let w of words) {
        const test = cur ? (cur + ' ' + w) : w;
        if (c.measureText(test).width > maxWidth && cur) {
            lines.push(cur);
            cur = w;
        } else {
            cur = test;
        }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
}

function drawAiSpeechBubbles(c) {
    if (!c || aiNeuralBrain.speechBubbles.length === 0) return;

    for (let idx = 0; idx < aiNeuralBrain.speechBubbles.length; idx++) {
        const b = aiNeuralBrain.speechBubbles[idx];
        const anchor = getSpeakerWorldAnchor(b.speakerType);
        if (!anchor) continue;

        const pr = getHeroProfile(b.speakerType);
        const fadeIn = Math.min(1, (b.maxTimer - b.timer) / 14);
        const fadeOut = Math.min(1, b.timer / 24);
        const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
        if (alpha <= 0.02) continue;

        c.save();
        c.globalAlpha = alpha;
        c.font = '600 12px "Segoe UI", Arial, sans-serif';

        const prefix = b.isOffline ? '' : `${pr.icon} `;
        const lines = wrapSpeechText(c, prefix + b.text, 235);
        let maxLineW = 0;
        for (let ln of lines) {
            maxLineW = Math.max(maxLineW, c.measureText(ln).width);
        }

        const padX = 11;
        const padY = 7;
        const lineH = 15;
        const boxW = Math.max(36, maxLineW + padX * 2);
        const boxH = lines.length * lineH + padY * 2 - 2;

        // Keep bubble inside visible camera viewport horizontally
        const viewLeft = (typeof camX !== 'undefined' ? camX : 0) + 12;
        const viewRight = (typeof camX !== 'undefined' ? camX : 0) + (typeof GAME_WIDTH !== 'undefined' ? GAME_WIDTH : 1000) - 12;
        let bx = anchor.x - boxW * 0.5;
        bx = Math.max(viewLeft, Math.min(viewRight - boxW, bx));
        let by = anchor.y - boxH - 8 - idx * (boxH + 8);

        // Dark translucent Silksong speech plaque
        c.fillStyle = 'rgba(10, 16, 30, 0.90)';
        c.strokeStyle = pr.color;
        c.lineWidth = 1.4;
        c.shadowColor = 'rgba(0, 0, 0, 0.55)';
        c.shadowBlur = 8;
        c.beginPath();
        c.roundRect(bx, by, boxW, boxH, 9);
        c.fill();
        c.shadowBlur = 0;
        c.stroke();

        // Pointer triangle toward speaker
        const tipX = Math.max(bx + 10, Math.min(bx + boxW - 10, anchor.x));
        c.fillStyle = 'rgba(10, 16, 30, 0.90)';
        c.beginPath();
        c.moveTo(tipX - 5, by + boxH);
        c.lineTo(tipX + 5, by + boxH);
        c.lineTo(tipX, by + boxH + 6);
        c.closePath();
        c.fill();
        c.strokeStyle = pr.color;
        c.beginPath();
        c.moveTo(tipX - 5, by + boxH);
        c.lineTo(tipX, by + boxH + 6);
        c.lineTo(tipX + 5, by + boxH);
        c.stroke();

        // Crisp dialogue text
        c.fillStyle = '#f8fafc';
        c.textAlign = 'left';
        c.textBaseline = 'top';
        for (let li = 0; li < lines.length; li++) {
            c.fillText(lines[li], bx + padX, by + padY + li * lineH);
        }
        c.restore();
    }
}
window.drawAiSpeechBubbles = drawAiSpeechBubbles;

function drawAiCinematicDialogueBar(c) {
    if (!c || !aiNeuralBrain.cinematicDialogue) return;
    if (typeof storyDialogue !== 'undefined' && storyDialogue && storyDialogue.active) return;

    const cd = aiNeuralBrain.cinematicDialogue;
    const pr = getHeroProfile(cd.speakerType);
    const fadeIn = Math.min(1, (cd.maxTimer - cd.timer) / 14);
    const fadeOut = Math.min(1, cd.timer / 26);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    if (alpha <= 0.02) return;

    const gw = (typeof GAME_WIDTH !== 'undefined') ? GAME_WIDTH : 1000;
    const gh = (typeof GAME_HEIGHT !== 'undefined') ? GAME_HEIGHT : 400;
    const sx = (c.canvas && c.canvas.width) ? (c.canvas.width / gw) : 1;
    const sy = (c.canvas && c.canvas.height) ? (c.canvas.height / gh) : 1;

    c.save();
    c.setTransform(sx, 0, 0, sy, 0, 0);
    c.globalAlpha = alpha;

    // Place slightly above boss bar if boss is active
    const bossBarActive = (typeof storyState !== 'undefined' && (storyState.mireBoss || storyState.guardian)) ||
        (typeof storyTrials !== 'undefined' && storyTrials && storyTrials.stage === 4 && storyTrials.demon);
    const boxW = Math.min(680, gw - 120);
    const boxH = 62;
    const bx = (gw - boxW) * 0.5;
    const by = bossBarActive ? (gh - boxH - 46) : (gh - boxH - 16);

    // Elegant dark atmospheric dialogue frame (matches NPC dialogues!)
    const bgGrad = c.createLinearGradient(bx, by, bx, by + boxH);
    bgGrad.addColorStop(0, 'rgba(11, 18, 34, 0.92)');
    bgGrad.addColorStop(1, 'rgba(6, 10, 22, 0.95)');
    c.fillStyle = bgGrad;
    c.strokeStyle = pr.color;
    c.lineWidth = 1.6;
    c.shadowColor = 'rgba(0, 0, 0, 0.7)';
    c.shadowBlur = 14;
    c.beginPath();
    c.roundRect(bx, by, boxW, boxH, 12);
    c.fill();
    c.shadowBlur = 0;
    c.stroke();

    // Subtle glowing left accent bar
    c.fillStyle = pr.color;
    c.beginPath();
    c.roundRect(bx + 6, by + 10, 4, boxH - 20, 2);
    c.fill();

    // Speaker Name & Emblem
    c.fillStyle = pr.color;
    c.font = '800 13px "Segoe UI", Arial, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'top';
    c.fillText(`${pr.icon} ${pr.name}`, bx + 20, by + 9);

    // Typewriter spoken line
    const visibleText = cd.text.slice(0, Math.floor(cd.charIndex));
    c.fillStyle = '#f8fafc';
    c.font = '500 13.5px "Segoe UI", Arial, sans-serif';
    const lines = wrapSpeechText(c, visibleText, boxW - 38);
    for (let i = 0; i < Math.min(2, lines.length); i++) {
        c.fillText(lines[i], bx + 20, by + 27 + i * 16);
    }

    c.restore();
}
window.drawAiCinematicDialogueBar = drawAiCinematicDialogueBar;

// ============================================================================
// 8. PERSONALITY SETTINGS UI (Separate Battles)
// ============================================================================
function setAiPersonality(pers) {
    if (['AGGRESSIVE', 'DEFENDER', 'TACTICIAN'].includes(pers)) {
        aiCompanionConfig.personality = pers;
        updateAiSettingsUI();
    }
}
window.setAiPersonality = setAiPersonality;

function getAiPersonalityName(pers) {
    if (pers === 'AGGRESSIVE') return '⚔️ Штурмовик (Агрессивный)';
    if (pers === 'DEFENDER') return '🛡️ Телохранитель (Защитник)';
    return '🏹 Тактик (Саппорт)';
}
window.getAiPersonalityName = getAiPersonalityName;

function updateAiSettingsUI() {
    let curPers = (aiCompanionConfig && aiCompanionConfig.personality) ? aiCompanionConfig.personality : 'TACTICIAN';

    let btnTact = document.getElementById('ai-pers-btn-TACTICIAN');
    let btnAggr = document.getElementById('ai-pers-btn-AGGRESSIVE');
    let btnDef = document.getElementById('ai-pers-btn-DEFENDER');
    let descEl = document.getElementById('ai-pers-desc');

    if (btnTact) {
        let isSel = (curPers === 'TACTICIAN');
        btnTact.style.borderColor = isSel ? '#00e5ff' : '#64748b';
        btnTact.style.color = isSel ? '#00e5ff' : '#94a3b8';
        btnTact.style.background = isSel ? 'rgba(0, 229, 255, 0.15)' : 'transparent';
        btnTact.style.boxShadow = isSel ? '0 0 10px rgba(0, 229, 255, 0.3)' : 'none';
    }
    if (btnAggr) {
        let isSel = (curPers === 'AGGRESSIVE');
        btnAggr.style.borderColor = isSel ? '#ff4444' : '#64748b';
        btnAggr.style.color = isSel ? '#ff6666' : '#94a3b8';
        btnAggr.style.background = isSel ? 'rgba(255, 68, 68, 0.15)' : 'transparent';
        btnAggr.style.boxShadow = isSel ? '0 0 10px rgba(255, 68, 68, 0.3)' : 'none';
    }
    if (btnDef) {
        let isSel = (curPers === 'DEFENDER');
        btnDef.style.borderColor = isSel ? '#eab308' : '#64748b';
        btnDef.style.color = isSel ? '#fde047' : '#94a3b8';
        btnDef.style.background = isSel ? 'rgba(234, 179, 8, 0.15)' : 'transparent';
        btnDef.style.boxShadow = isSel ? '0 0 10px rgba(234, 179, 8, 0.3)' : 'none';
    }

    if (descEl) {
        const masteryPct = Math.round(getAiCombatMasteryLevel() * 100);
        const learnNote = ` (Обученность ИИ: ${masteryPct}% • адаптируется под твой стиль из Сюжета)`;
        if (curPers === 'AGGRESSIVE') {
            descEl.innerText = '⚔️ Агрессивно сближается с боссом, проводит серии ударов, комбо и спецприёмы.' + learnNote;
        } else if (curPers === 'DEFENDER') {
            descEl.innerText = '🛡️ Охраняет живого союзника, перехватывает атаки босса и страхует на малом ХП.' + learnNote;
        } else {
            descEl.innerText = '🏹 Держится на умной дистанции, атакует спец-ударами и приоритетно спасает напарника!' + learnNote;
        }
    }
}
window.updateAiSettingsUI = updateAiSettingsUI;

// ============================================================================
// 9. CORE COMBAT & MOVEMENT BRAIN (Story Mode + Adaptive Separate Battles)
// ============================================================================
function isEnemyTelegraphingStrike(enRef) {
    if (!enRef) return false;
    if (enRef.isAttacking || enRef.attackTelegraph > 0 || enRef.windupTimer > 0) return true;
    const st = String(enRef.state || '').toUpperCase();
    return st.includes('WINDUP') || st.includes('ATTACK') || st.includes('LUNGE') ||
           st.includes('CHARGE') || st.includes('SLAM') || st.includes('SWEEP') ||
           st.includes('LEAP') || st.includes('DIVE') || st.includes('SLASH');
}

function runAiCompanion(p) {
    let inp = {
        left: false, right: false, up: false, down: false,
        jump: false, attack: false, heal: false, dash: false,
        special: false, stance: false, light: false, ult: false,
        waterDrop: false
    };

    // If floating as a glowing Wisp out of combat, no physical movement inputs needed!
    if (p && p.isAi && p.isWispMode) {
        return inp;
    }

    if (aiInternalState.doubleJumpDelay > 0) aiInternalState.doubleJumpDelay--;

    if (aiInternalState.jumpHoldTimer > 0) {
        aiInternalState.jumpHoldTimer--;
        inp.jump = true;
    }

    let requestJump = (frames = 14) => {
        inp.jump = true;
        aiInternalState.jumpHoldTimer = frames;
        aiInternalState.doubleJumpDelay = 16;
    };

    let requestDoubleJump = (frames = 14) => {
        inp.jump = true;
        aiInternalState.jumpHoldTimer = frames;
        aiInternalState.doubleJumpDelay = 999;
    };

    if (aiInternalState.attackCooldown > 0) aiInternalState.attackCooldown--;
    if (aiInternalState.dashCooldown > 0) aiInternalState.dashCooldown--;
    if (aiInternalState.specCooldown > 0) aiInternalState.specCooldown--;
    if (aiInternalState.jumpCooldown > 0) aiInternalState.jumpCooldown--;
    if (aiInternalState.ultCooldown > 0) aiInternalState.ultCooldown--;
    if (aiInternalState.comboTimer > 0) aiInternalState.comboTimer--;
    else aiInternalState.comboStep = 0;

    const mastery = getAiCombatMasteryLevel();
    const pStyle = aiNeuralBrain.personal;

    // ========================================================================
    // A. STORY MODE SMART COMBAT & CALM WALKING ALONGSIDE LEADER
    // ========================================================================
    if (typeof window !== 'undefined' && window.isStoryMode) {
        // 0. Dedicated 4-Stage Trials Arena AI
        if (typeof storyState !== 'undefined' && storyState.inTrials && typeof runStoryTrialsCompanionAI === 'function') {
            let res = runStoryTrialsCompanionAI(p, inp, requestJump);
            return res || inp;
        }

        // 1. Revive downed ally first
        let downedAlly = players.find(pl => pl.id !== p.id && pl.isDowned && pl.hp > 0);
        if (downedAlly && p.hp > 0.5) {
            let dxA = (downedAlly.x + downedAlly.width / 2) - (p.x + p.width / 2);
            let dyA = (downedAlly.y + downedAlly.height / 2) - (p.y + p.height / 2);
            if (Math.hypot(dxA, dyA) <= 68) {
                inp.heal = true;
            } else {
                if (dxA > 0) inp.right = true;
                else inp.left = true;
                if (dyA < -35 && (p.onGround || p.inStoryWater)) requestJump(15);
            }
            return inp;
        }

        // 2. Smart Story Combat against ALL Story Enemies & Bosses (Mire Boss, Guardian, Arena, Crawlers, Flies, Spitters, Custom)
        const pMidX = p.x + (p.width || 30) * 0.5;
        const pMidY = p.y + (p.height || 50) * 0.5;
        const leader = players.find(pl => !pl.isAi && !pl.isDowned && pl.hp > 0) || players[0];
        const targetInfo = getNearestStoryEnemy(pMidX, pMidY, 540, 290) ||
            (leader ? getNearestStoryEnemy(leader.x + 15, leader.y + 25, 500, 260) : null);

        if (targetInfo && targetInfo.ref) {
            const en = targetInfo.ref;
            const eX = targetInfo.x + targetInfo.w * 0.5;
            const eY = targetInfo.y + targetInfo.h * 0.5;
            const dxE = eX - pMidX;
            const dyE = eY - pMidY;
            const distE = Math.hypot(dxE, dyE);
            const absDx = Math.abs(dxE);
            const dashUnlocked = (typeof storyState !== 'undefined' && storyState.dashUnlocked);
            const enemyStriking = isEnemyTelegraphingStrike(en);
            const enemyStunned = !!(en.stunned || String(en.state || '').includes('STUN'));

            if (!p._storyCombatCd) p._storyCombatCd = { dash: 0, jump: 0, atk: 0, spec: 0 };
            if (p._storyCombatCd.dash > 0) p._storyCombatCd.dash--;
            if (p._storyCombatCd.jump > 0) p._storyCombatCd.jump--;
            if (p._storyCombatCd.atk > 0) p._storyCombatCd.atk--;
            if (p._storyCombatCd.spec > 0) p._storyCombatCd.spec--;

            // Smart dodge on enemy windup / lunge (scales with learned mastery!)
            const dodgeRadius = 110 + mastery * 30;
            if (enemyStriking && !enemyStunned && distE < dodgeRadius) {
                if (p.type === 'EARTH' && absDx < 75 && p.onGround && p._storyCombatCd.jump <= 0) {
                    // Earth acrobatic vault over striking enemy behind their back!
                    if (dxE > 0) inp.right = true; else inp.left = true;
                    requestJump(14);
                    p._storyCombatCd.jump = 36;
                    return inp;
                }
                if (dashUnlocked && p._storyCombatCd.dash <= 0) {
                    if (dxE > 0) inp.left = true; else inp.right = true;
                    inp.dash = true;
                    p._storyCombatCd.dash = Math.round(44 - mastery * 10);
                    return inp;
                } else if (p.onGround && p._storyCombatCd.jump <= 0) {
                    if (dxE > 0) inp.left = true; else inp.right = true;
                    requestJump(14);
                    p._storyCombatCd.jump = 38;
                    return inp;
                }
            }

            // Human-like pacing learned from player's solo playthroughs!
            const soloPace = (pStyle.soloStats && pStyle.soloStats.soloLearnedPace !== undefined)
                ? Math.max(0.25, Math.min(0.85, pStyle.soloStats.soloLearnedPace))
                : 0.45;
            const paceSlowScale = 1.45 - soloPace * 0.65; // Slower, patient human pacing when solo player is measured
            if (p._storyCombatCd.humanRest === undefined) p._storyCombatCd.humanRest = 0;
            if (p._storyCombatCd.burstCount === undefined) p._storyCombatCd.burstCount = 0;
            if (p._storyCombatCd.humanRest > 0) p._storyCombatCd.humanRest--;

            // Role-specific Story Combat (Human-like Teamwork!)
            if (p.type === 'AIR') {
                // Air (парень с ловушками и ветром): keeps clean mid-range sightline, throws weighted traps at a calm human rhythm!
                const idealMin = targetInfo.isBoss ? 170 : 140;
                const idealMax = 330;
                if (absDx < idealMin && !enemyStunned) {
                    if (dxE > 0) inp.left = true; else inp.right = true;
                    if (absDx < 85 && dashUnlocked && p._storyCombatCd.dash <= 0) {
                        inp.dash = true;
                        p._storyCombatCd.dash = 62;
                    }
                } else if (absDx > idealMax) {
                    if (dxE > 0) inp.right = true; else inp.left = true;
                    if (absDx > 440 && dashUnlocked && p._storyCombatCd.dash <= 0) {
                        inp.dash = true;
                        p._storyCombatCd.dash = 65;
                    }
                }
                if (dyE < -45 && p.onGround && p._storyCombatCd.jump <= 0) {
                    requestJump(16);
                    p._storyCombatCd.jump = 48;
                }
                p.facingRight = (dxE > 0);
                const airCanWind = (!window.isStoryEnergyActive || !window.isStoryEnergyActive() || (p.energy ?? 100) >= 24);
                const trapReady = ((p.attackCooldown || 0) <= 0) && !p.prevAttackKey && p._storyCombatCd.atk <= 0 && p._storyCombatCd.humanRest <= 0;
                if (!targetInfo.isBoss && distE <= 86 && Math.abs(dyE) < 52 && p._storyCombatCd.spec <= 0 && airCanWind) {
                    inp.special = true;
                    p._storyCombatCd.spec = 95;
                } else if (distE <= 540 && trapReady) {
                    inp.attack = true;
                    p._storyCombatCd.atk = Math.round((targetInfo.isBoss ? 115 : 85) * paceSlowScale); // ~1.9–2.6s calm human trap rhythm
                    p._storyCombatCd.humanRest = Math.round((targetInfo.isBoss ? 55 : 30) * paceSlowScale);
                }
                return inp;
            } else if (p.type === 'EARTH') {
                // Earth (девочка с 2 кинжалами): human-like hit-and-run flanker (2 quick hits, then backs off to watch boss!)
                const flankDir = (leader && leader !== p) ? ((leader.x < eX) ? 1 : -1) : (dxE > 0 ? -1 : 1);
                const isTakingBreather = (p._storyCombatCd.humanRest > 0 && !enemyStunned);

                if (isTakingBreather || ((p.energy ?? 100) < 16 && !enemyStunned)) {
                    // Calm human spacing retreat so boss is clearly visible & player takes center stage!
                    const safeSpotX = eX + flankDir * Math.max(135, (pStyle.soloStats ? pStyle.soloStats.soloAvgSpacing : 140));
                    if (pMidX < safeSpotX - 18) inp.right = true;
                    else if (pMidX > safeSpotX + 18) inp.left = true;
                    else p.facingRight = (dxE > 0);
                    return inp;
                }

                const desiredFightX = enemyStunned ? (eX + flankDir * 30) : (eX + flankDir * 48);
                const moveDx = desiredFightX - pMidX;

                if (Math.abs(moveDx) > 20) {
                    if (moveDx > 0) inp.right = true; else inp.left = true;
                    if (Math.abs(moveDx) > 150 && dashUnlocked && p._storyCombatCd.dash <= 0) {
                        inp.dash = true;
                        p._storyCombatCd.dash = 62;
                    }
                }
                if (dyE < -36 && p.onGround && p._storyCombatCd.jump <= 0) {
                    requestJump(14);
                    p._storyCombatCd.jump = 40;
                }
                p.facingRight = (dxE > 0);

                if (!p.onGround && dyE > 24 && absDx < 52 && !p.prevAttackKey && p._storyCombatCd.atk <= 0) {
                    inp.down = true;
                    inp.attack = true;
                    p._storyCombatCd.atk = Math.round(24 * paceSlowScale);
                } else if (distE <= 84 && (p.attackCooldown || 0) <= 0 && !p.prevAttackKey && p._storyCombatCd.atk <= 0) {
                    inp.attack = true;
                    p._storyCombatCd.atk = Math.round((targetInfo.isBoss ? 28 : 20) * paceSlowScale);
                    p._storyCombatCd.burstCount++;
                    // After 2 hits, step back briefly like a real player reading the boss!
                    if (p._storyCombatCd.burstCount >= (enemyStunned ? 4 : 2)) {
                        p._storyCombatCd.burstCount = 0;
                        p._storyCombatCd.humanRest = Math.round((targetInfo.isBoss ? 92 : 48) * paceSlowScale);
                    }
                }
                return inp;
            } else {
                // Water or any other melee/hybrid companion in Story
                if (p._storyCombatCd.humanRest > 0 && !enemyStunned) {
                    if (absDx < 140) {
                        if (dxE > 0) inp.left = true; else inp.right = true;
                    } else {
                        p.facingRight = (dxE > 0);
                    }
                    return inp;
                }
                if (absDx > 60) {
                    if (dxE > 0) inp.right = true; else inp.left = true;
                }
                if (dyE < -38 && p.onGround && p._storyCombatCd.jump <= 0) {
                    requestJump(14);
                    p._storyCombatCd.jump = 40;
                }
                p.facingRight = (dxE > 0);
                if (distE <= 86 && (p.attackCooldown || 0) <= 0 && !p.prevAttackKey && p._storyCombatCd.atk <= 0) {
                    inp.attack = true;
                    p._storyCombatCd.atk = Math.round(32 * paceSlowScale);
                    p._storyCombatCd.burstCount++;
                    if (p._storyCombatCd.burstCount >= 2) {
                        p._storyCombatCd.burstCount = 0;
                        p._storyCombatCd.humanRest = Math.round(85 * paceSlowScale);
                    }
                } else if (distE > 130 && distE < 300 && p._storyCombatCd.spec <= 0 && (p.energy ?? 100) >= 52) {
                    inp.special = true;
                    p._storyCombatCd.spec = 110;
                }
                return inp;
            }
        }

        // 3. CALM, SMOOTH WALKING BESIDE LEADER (when materialized near NPC / post-combat, NO jittery random hops!)
        if (leader && leader !== p) {
            const companionSlotOffset = (p.type === 'AIR') ? -58 : 56;
            const leaderDir = leader.facingRight ? 1 : -1;
            const leaderMoving = Math.abs(leader.vx || 0) > 0.35;
            let desiredX = leaderMoving
                ? (leader.x - leaderDir * Math.abs(companionSlotOffset) * (p.type === 'AIR' ? 1.15 : 0.75))
                : (leader.x + companionSlotOffset);

            // Respect room & cliff safety bounds
            let aiRoom = (typeof storyState !== 'undefined' && storyState.currentRoom) ? storyState.currentRoom : 1;
            if (p.y < 50 && leader.y < 50 && leader.x > -110) {
                desiredX = Math.max(-95, desiredX);
            }
            if (p.y > 600 && p.y <= 920 && leader.x < 1960 && !(typeof storyState !== 'undefined' && storyState.inTrials) && aiRoom === 1) {
                desiredX = Math.min(1820, Math.max(-440, desiredX));
            } else if (aiRoom === 5 || leader.y >= 4520) {
                desiredX = Math.min(2360, Math.max(1460, desiredX));
            } else if (aiRoom === 4 || (leader.x >= 3360 && leader.y >= 3200)) {
                desiredX = Math.min(4900, Math.max(3410, desiredX));
            } else if (aiRoom === 3 || leader.y >= 3340) {
                desiredX = Math.min(3330, Math.max(1370, desiredX));
            } else if (aiRoom === 2 || leader.y >= 2000) {
                desiredX = Math.min(2510, Math.max(1190, desiredX));
            }

            const dxTarget = desiredX - p.x;
            const dyLeader = leader.y - p.y;

            if (Math.abs(dxTarget) > 22) {
                if (dxTarget > 0) inp.right = true;
                else inp.left = true;

                const dashUnlocked = (typeof storyState !== 'undefined' && storyState.dashUnlocked);
                if (dashUnlocked && Math.abs(leader.x - p.x) > 190 && Math.abs(dxTarget) > 120) {
                    inp.dash = true;
                }
            } else {
                // Face NPC if standing near one, otherwise match leader's gaze calmly
                const nearNpc = getNearbyStoryNpcInfo(leader);
                if (nearNpc) {
                    p.facingRight = (nearNpc.x >= p.x);
                } else {
                    p.facingRight = leader.facingRight;
                }
            }

            // Only jump when actually needed to follow height or exit water
            if ((dyLeader < -46 || p.inStoryWater) && (p.onGround || p.inStoryWater)) {
                requestJump(p.type === 'AIR' ? 16 : 14);
            }

            if (Math.abs(leader.x - p.x) > 640 || Math.abs(leader.y - p.y) > 440) {
                p.x = leader.x - leaderDir * 48;
                p.y = leader.y;
                p.vx = 0;
                p.vy = 0;
            }
        }
        return inp;
    }

    // ========================================================================
    // B. SEPARATE BATTLES — APPLIES LEARNED PLAYER PROFILE & GLOBAL MASTERY!
    // ========================================================================
    if (typeof boss === 'undefined' || !boss || gameState !== "PLAYING") {
        return inp;
    }

    // Occasional live neural battle remark in Separate Battles too (non-spammy!)
    if (Math.random() < 0.0008 && boss.hp > 0) {
        requestCompanionNeuralLine('CALM_WALK', {
            customPrompt: `Мы прямо сейчас сражаемся в отдельном бою на арене! У босса осталось ${Math.ceil(boss.hp)}/${boss.maxHp} ХП (фаза ${boss.phase}). Кинь короткую боевую реплику напарнику!`
        });
    }

    // Final tie cinematic
    if (boss.state === "CINEMATIC_TIE_WAIT") {
        let livingHumans = players.filter(pl => !pl.isAi && pl.hp > 0 && !pl.isDowned);
        if (livingHumans.length === 0) {
            let dx = boss.x - p.x;
            if (Math.abs(dx) > 70) {
                if (dx > 0) inp.right = true;
                else inp.left = true;
            } else {
                inp.special = true;
                p.hasPressedTie = true;
            }
        }
        return inp;
    }

    // Check heals available
    let isLimited = (typeof activeChallenges !== 'undefined' && activeChallenges && activeChallenges.limitedHeal);
    let reqHits = (typeof getHitsPerHeal === 'function') ? getHitsPerHeal() : 8;
    let hasHeal = isLimited ? (sharedHealPoints >= reqHits) : (sharedHeals >= 1);
    if (!hasHeal && p.hasHealReserve && !p.healReserveUsed) {
        hasHeal = true;
    }

    let humans = players.filter(pl => pl.id !== p.id && !pl.isAi && pl.hp > 0 && !pl.isDowned);
    let downedTeammates = players.filter(pl => pl.id !== p.id && pl.isDowned && pl.hp > 0);

    let dx = boss.x - p.x;
    let distX = Math.abs(dx);
    let dirToBoss = dx > 0 ? 1 : -1;
    let distY = boss.y - p.y;
    let pCenterX = p.x + p.width / 2;
    let pCenterY = p.y + p.height / 2;

    let onPlatform = false;
    let currentPlat = null;
    if (typeof platforms !== 'undefined' && platforms.length > 0) {
        for (let plat of platforms) {
            if (p.y + p.height <= plat.y + 16 && p.y + p.height >= plat.y - 4 && pCenterX >= plat.x && pCenterX <= plat.x + plat.w) {
                onPlatform = true;
                currentPlat = plat;
                break;
            }
        }
    }

    // --- 1. TOP PRIORITY: REVIVING DOWNED TEAMMATES ---
    if (downedTeammates.length > 0) {
        let canRangedRevive = (p.type === 'WATER' || p.type === 'WATER_ROPE');
        if (canRangedRevive && hasHeal) {
            aiInternalState.isChargingConcentration = false;
            if (distX < 140 && boss.state !== "CINEMATIC_TIE_WAIT" && boss.state !== "DEFEATED") {
                if (dirToBoss > 0) inp.left = true;
                else inp.right = true;
                if (aiInternalState.dashCooldown <= 0 && distX < 90) {
                    inp.dash = true;
                    aiInternalState.dashCooldown = 60;
                }
                return inp;
            } else {
                inp.heal = true;
                return inp;
            }
        } else if (p.hp > 0.5) {
            aiInternalState.isChargingConcentration = false;
            let targetAlly = downedTeammates[0];
            let dAllyX = (targetAlly.x + targetAlly.width / 2) - (p.x + p.width / 2);
            let dAllyY = (targetAlly.y + targetAlly.height / 2) - (p.y + p.height / 2);
            if (Math.hypot(dAllyX, dAllyY) <= 68) {
                inp.heal = true;
            } else {
                if (dAllyX > 0) inp.right = true;
                else inp.left = true;
                if (dAllyY < -35 && aiInternalState.jumpCooldown <= 0) {
                    requestJump(14);
                    aiInternalState.jumpCooldown = 35;
                }
            }
            return inp;
        }
    }

    // --- 2. SMART HEALING (Adapts to player's learned lowHpRisk: saves shared heals if human is reckless & hurt!) ---
    let healAmount = 2.5;
    if (p.type === 'EARTH') healAmount = 2.0;
    else if (p.type === 'FIRE_HALBERD') healAmount = 1.5;
    else if (p.type === 'WATER') healAmount = (p.stance === 'DEMON') ? 1.0 : 3.0;
    else if (p.type === 'FIRE') healAmount = 2.5;
    else if (p.type === 'AIR' || p.type === 'STAMINA') healAmount = 2.5;

    let humanCriticallyLow = humans.some(h => h.hp <= 1.5);
    // If learned profile knows human plays risky at low HP and sharedHeals <= 1, AI holds back non-emergency heal for human!
    let conserveHealForHuman = (humanCriticallyLow && pStyle.lowHpRisk > 0.42 && sharedHeals <= 1 && p.hp > 1.0);

    let missingHp = p.maxHp - p.hp;
    let shouldHeal = !conserveHealForHuman && (missingHp >= healAmount || p.hp <= 1.5) && hasHeal && downedTeammates.length === 0;

    if (shouldHeal) {
        aiInternalState.isChargingConcentration = false;
        if (distX < 160 && boss.state !== "CINEMATIC_TIE_WAIT" && boss.state !== "DEFEATED") {
            if (dirToBoss > 0) inp.left = true;
            else inp.right = true;
            if (aiInternalState.dashCooldown <= 0 && distX < 100) {
                inp.dash = true;
                aiInternalState.dashCooldown = 60;
            }
            return inp;
        } else {
            inp.heal = true;
            return inp;
        }
    }

    if (p.isHealing) {
        inp.heal = true;
        return inp;
    }

    // --- 3. ANTI-PARRY REFLEX ---
    let bossIsParrying = (boss.state === "PARRY_STANCE" || boss.state === "PARRY_COUNTER_WINDUP");
    if (bossIsParrying) {
        inp.attack = false;
        inp.special = false;
        inp.ult = false;
        aiInternalState.isChargingConcentration = false;
        if (distX < 85) {
            if (dirToBoss > 0) inp.left = true;
            else inp.right = true;
            if (aiInternalState.dashCooldown <= 0 && distX < 55) {
                inp.dash = true;
                aiInternalState.dashCooldown = 45;
            }
        }
        return inp;
    }

    // --- 4. PROJECTILE RADAR (Reaction window scales up with Personal + Global Mastery!) ---
    let incomingThreat = null;
    const radarRange = 205 + Math.round(mastery * 45);
    const radarTth = 15 + Math.round(mastery * 6);

    if (typeof blackDaggers !== 'undefined' && blackDaggers.length > 0) {
        for (let d of blackDaggers) {
            if (d.deflected === 1) continue;
            let ddx = pCenterX - d.x;
            let ddy = pCenterY - d.y;
            let dist = Math.hypot(ddx, ddy);
            let dot = ddx * d.vx + ddy * d.vy;
            if (dot > 0 && dist < radarRange) {
                let spd = Math.hypot(d.vx, d.vy) || 1;
                let tth = dist / spd;
                if (tth < radarTth) {
                    incomingThreat = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dist, tth, type: 'DAGGER' };
                    break;
                }
            }
        }
    }

    if (!incomingThreat && typeof airBlades !== 'undefined' && airBlades.length > 0) {
        for (let b of airBlades) {
            if (b.deflected === 1 || b.state !== "SHOOT") continue;
            let bdx = pCenterX - b.x;
            let bdy = pCenterY - b.y;
            let dist = Math.hypot(bdx, bdy);
            let dot = bdx * b.vx + bdy * b.vy;
            if (dot > 0 && dist < radarRange) {
                let spd = Math.hypot(b.vx, b.vy) || 1;
                let tth = dist / spd;
                if (tth < radarTth) {
                    incomingThreat = { x: b.x, y: b.y, vx: b.vx, vy: b.vy, dist, tth, type: 'BLADE' };
                    break;
                }
            }
        }
    }

    if (incomingThreat) {
        aiInternalState.isChargingConcentration = false;
        if (p.type === 'FIRE' && aiInternalState.specCooldown <= 0) {
            inp.special = true;
            aiInternalState.specCooldown = 40;
            return inp;
        }
        if (p.type === 'AIR' && aiInternalState.specCooldown <= 0) {
            inp.special = true;
            aiInternalState.specCooldown = 40;
            return inp;
        }
        if (aiInternalState.dashCooldown <= 0) {
            if (incomingThreat.vx > 0) inp.right = true;
            else inp.left = true;
            inp.dash = true;
            aiInternalState.dashCooldown = Math.round(46 - mastery * 8);
            return inp;
        }
        if (aiInternalState.jumpCooldown <= 0 && (p.onGround || p.y >= FLOOR - 55)) {
            requestJump(14);
            aiInternalState.jumpCooldown = 35;
            return inp;
        }
    }

    // --- 5. BOSS MELEE ATTACK RADAR (Improved by Global & Personal Mastery) ---
    let bossIsAttacking = boss.state.includes("WINDUP") || boss.state === "WIND_FLY" || boss.state === "SCARF_SHOOT"
        || boss.state === "SA1_ACTIVE" || boss.state === "SA1_SLAM" || boss.state === "GREAT_LUNGE_ACTIVE"
        || boss.state === "PARRY_DASH" || boss.state === "HEAL_PUNISH_DASH";

    const meleeDangerDist = 94 + Math.round(mastery * 22);
    if (bossIsAttacking && distX < meleeDangerDist && Math.abs(distY) < 74) {
        aiInternalState.isChargingConcentration = false;
        if (p.type === 'FIRE' && aiInternalState.specCooldown <= 0 && boss.state.includes("WINDUP")) {
            inp.special = true;
            aiInternalState.specCooldown = 52;
            return inp;
        }
        if (dirToBoss > 0) inp.left = true;
        else inp.right = true;
        if (aiInternalState.dashCooldown <= 0) {
            inp.dash = true;
            aiInternalState.dashCooldown = Math.round(48 - mastery * 8);
            return inp;
        } else if (aiInternalState.jumpCooldown <= 0 && (p.onGround || p.y >= FLOOR - 55)) {
            requestJump(14);
            aiInternalState.jumpCooldown = 38;
            return inp;
        }
    }

    // --- 6. HAZARD AVOIDANCE & PLATFORM PARKOUR ---
    let isGooDangerous = typeof abyssGooFloorActive !== 'undefined' && abyssGooFloorActive && !abyssGooSolidified && !(p.type === 'WATER' && p.stance === 'DEMON');
    if (isGooDangerous) {
        if (!onPlatform) {
            let targetPlat = null;
            if (typeof platforms !== 'undefined' && platforms.length > 0) {
                targetPlat = platforms.reduce((closest, cur) => {
                    if (!closest) return cur;
                    let dCur = Math.hypot(pCenterX - (cur.x + cur.w / 2), p.y - cur.y);
                    let dClosest = Math.hypot(pCenterX - (closest.x + closest.w / 2), p.y - closest.y);
                    return dCur < dClosest ? cur : closest;
                }, null);
            }
            if (targetPlat) {
                let platMid = targetPlat.x + targetPlat.w / 2;
                let hDist = platMid - pCenterX;
                if (hDist > 15) inp.right = true;
                else if (hDist < -15) inp.left = true;

                if ((p.y >= targetPlat.y - 15 || p.y >= FLOOR - 75) && aiInternalState.jumpCooldown <= 0) {
                    requestJump(15);
                    aiInternalState.jumpCooldown = 32;
                }
                if (!onPlatform && !p.onGround && p.jumps < p.maxJumps && aiInternalState.doubleJumpDelay === 0 && p.vy >= -2.5) {
                    requestDoubleJump(14);
                }
                if (!onPlatform && !p.onGround && !p.airDashed && Math.abs(hDist) > 50 && p.vy > -1 && aiInternalState.dashCooldown <= 0) {
                    if (hDist > 0) inp.right = true;
                    else inp.left = true;
                    inp.dash = true;
                    aiInternalState.dashCooldown = 40;
                }
            } else {
                if (p.x > 90) inp.left = true;
                if (p.y >= FLOOR - 70 && aiInternalState.jumpCooldown <= 0) {
                    requestJump(15);
                    aiInternalState.jumpCooldown = 35;
                }
            }
            return inp;
        }
    }

    if (typeof voidPuddles !== 'undefined' && voidPuddles.length > 0 && p.y >= FLOOR - 60 && !onPlatform) {
        for (let pud of voidPuddles) {
            let pDist = Math.abs(pCenterX - pud.x);
            if (pDist < pud.r + 30) {
                if (pCenterX < pud.x) inp.left = true;
                else inp.right = true;
                if (aiInternalState.jumpCooldown <= 0 && (p.onGround || p.y >= FLOOR - 55)) {
                    requestJump(14);
                    aiInternalState.jumpCooldown = 40;
                }
                break;
            }
        }
    }

    if (typeof fallingBoulders !== 'undefined' && fallingBoulders.length > 0) {
        for (let b of fallingBoulders) {
            if (b.y < FLOOR - 20 && Math.abs(pCenterX - b.x) < 55) {
                if (pCenterX < b.x) inp.left = true;
                else inp.right = true;
                if (aiInternalState.dashCooldown <= 0) {
                    inp.dash = true;
                    aiInternalState.dashCooldown = 50;
                }
                break;
            }
        }
    }

    let mainPlat = (typeof platforms !== 'undefined' && platforms.length > 0) ? platforms[0] : null;
    let groundSlamDanger = (boss.state === "SA1_SLAM_WINDUP" || boss.state === "SA1_SLAM" || boss.state === "WIND_LINE_WINDUP");
    if (groundSlamDanger && mainPlat && !onPlatform && !boss.state.startsWith("L_CLIMB")) {
        let platCenterX = mainPlat.x + mainPlat.w / 2;
        if (p.x < platCenterX - 20) inp.right = true;
        else if (p.x > platCenterX + 20) inp.left = true;
        if (aiInternalState.jumpCooldown <= 0 && p.y >= FLOOR - 55) {
            requestJump(14);
            aiInternalState.jumpCooldown = 45;
        }
        return inp;
    }

    // Pogo strike (used more often if player taught AI aerial/pogo habits in Story Mode!)
    if ((onPlatform || (!p.onGround && pStyle.aerialPogo > 0.42)) && boss.y > p.y + 32 && distX < 68) {
        inp.down = true;
        inp.attack = true;
        aiInternalState.attackCooldown = 18;
        return inp;
    }

    // L_CLIMB parkour
    if (boss.state.startsWith("L_CLIMB") || boss.phase === 2.5) {
        if (typeof platforms !== 'undefined' && platforms.length > 0) {
            let curNum = currentPlat && currentPlat.num ? currentPlat.num : 0;
            let nextPlat = platforms.find(pl => pl.num === curNum + 1);
            if (!nextPlat) {
                let platsAbove = platforms.filter(pl => pl.y < p.y - 20);
                if (platsAbove.length > 0) {
                    platsAbove.sort((a, b) => b.y - a.y);
                    nextPlat = platsAbove[0];
                }
            }
            if (nextPlat) {
                let nCenterX = nextPlat.x + nextPlat.w / 2;
                let hDist = nCenterX - pCenterX;
                if (hDist > 12) inp.right = true;
                else if (hDist < -12) inp.left = true;

                if ((onPlatform || p.onGround || p.y >= FLOOR - 55) && aiInternalState.jumpCooldown <= 0) {
                    requestJump(15);
                    aiInternalState.jumpCooldown = 30;
                }
                if (!onPlatform && !p.onGround && p.jumps < p.maxJumps && aiInternalState.doubleJumpDelay === 0 && p.vy >= -2.5) {
                    requestDoubleJump(14);
                }
                if (!onPlatform && !p.onGround && !p.airDashed && Math.abs(hDist) > 50 && p.vy > -1 && aiInternalState.dashCooldown <= 0) {
                    if (hDist > 0) inp.right = true;
                    else inp.left = true;
                    inp.dash = true;
                    aiInternalState.dashCooldown = 40;
                }
                return inp;
            }
        }
    }

    if (p.x < 70) inp.right = true;
    else if (p.x > ARENA_W - 70) inp.left = true;

    // --- 7. WATER ROPE HERO MASTERY ---
    if (p.type === 'WATER_ROPE') {
        let bossVulnerable = (boss.state === "VULN_STANCE" || boss.state === "VULN_LATE" || boss.state === "BOSS_STUNNED" || boss.state === "STUN");
        if (bossVulnerable && boss.state !== "TIED" && !p.holdingBossRope && !p.ropeHarpoon && (p.ropeUltAttempts || 0) > 0 && aiInternalState.ultCooldown <= 0) {
            p.facingRight = dirToBoss > 0;
            inp.ult = true;
            aiInternalState.ultCooldown = 120;
            aiInternalState.isChargingConcentration = false;
            return inp;
        }
        if (distX >= 70 && distX <= 220 && !bossIsAttacking && !bossIsParrying && !p.isHealing && !p.holdingBossRope) {
            if (!aiInternalState.isChargingConcentration) {
                aiInternalState.isChargingConcentration = true;
                aiInternalState.concentrateChargeFrames = 0;
            }
        }
        if (aiInternalState.isChargingConcentration) {
            aiInternalState.concentrateChargeFrames++;
            p.facingRight = dirToBoss > 0;
            if (p.concentrateReady || aiInternalState.concentrateChargeFrames >= 62) {
                aiInternalState.isChargingConcentration = false;
                aiInternalState.concentrateChargeFrames = 0;
                aiInternalState.attackCooldown = 35;
                inp.attack = false;
                if (p.onGround || Math.abs(distY) < 50) inp.dash = true;
                else inp.down = true;
                return inp;
            } else {
                inp.attack = true;
                if (distX > 140) {
                    if (dirToBoss > 0) inp.right = true;
                    else inp.left = true;
                }
                return inp;
            }
        }
    }

    // --- 8. ADAPTIVE POSITIONING (Combines Personality + Player's Learned Story Style!) ---
    let pers = p.aiPersonality || aiCompanionConfig.personality || 'TACTICIAN';
    let targetX = boss.x;
    let idealDist = 65;

    // Synergy with human player learned in Story Mode:
    // - If human is very cautious (< 0.38 aggression), AI steps in closer to hold front line.
    // - If human is super aggressive (> 0.65), AI flanks opposite side of the boss for pincer attacks!
    const human = humans.length > 0 ? humans[0] : null;
    const flankOpposite = (human && pStyle.aggression > 0.60);
    const preferredSide = flankOpposite ? ((human.x < boss.x) ? 1 : -1) : -dirToBoss;

    if (pers === 'AGGRESSIVE') {
        idealDist = 52;
        targetX = boss.x + preferredSide * idealDist;
    } else if (pers === 'DEFENDER' && human) {
        let bossDistToHuman = Math.abs(boss.x - human.x);
        if (bossDistToHuman < 165 || human.hp <= 1.5) {
            idealDist = 56;
            targetX = boss.x - dirToBoss * idealDist;
        } else {
            targetX = (human.x + boss.x) / 2;
            idealDist = 88;
        }
    } else {
        // TACTICIAN adapted by Story learning
        const aggrShift = (pStyle.aggression < 0.38) ? -14 : ((pStyle.aggression > 0.68) ? 8 : 0);
        idealDist = ((p.type === 'AIR' || p.type === 'WATER_ROPE') ? 108 : 82) + aggrShift;
        targetX = boss.x + preferredSide * idealDist;
    }
    targetX = Math.max(65, Math.min(ARENA_W - 65, targetX));

    let moveDiff = targetX - p.x;
    if (Math.abs(moveDiff) > 20) {
        if (moveDiff > 0) inp.right = true;
        else inp.left = true;

        if ((pers === 'AGGRESSIVE' || pStyle.dashMastery > 0.58) && Math.abs(moveDiff) > 130 && aiInternalState.dashCooldown <= 0) {
            inp.dash = true;
            aiInternalState.dashCooldown = 60;
        }
    }

    if (boss.y < p.y - 45 && distX < 135 && aiInternalState.jumpCooldown <= 0 && (p.onGround || p.y >= FLOOR - 55)) {
        requestJump(14);
        aiInternalState.jumpCooldown = 42;
    } else if (boss.y < p.y - 40 && distX < 140 && !p.onGround && !onPlatform && p.jumps < p.maxJumps && aiInternalState.doubleJumpDelay === 0 && p.vy >= -2) {
        requestDoubleJump(14);
    }

    // --- 9. ATTACK & SPECIAL ABILITIES BY HERO TYPE (Speed scales subtly with Mastery) ---
    let inMeleeRange = distX <= (p.atkRange ? p.atkRange + 26 : 96);
    const cdScale = 0.84 - mastery * 0.12;

    if (inMeleeRange && !bossIsParrying) {
        p.facingRight = dirToBoss > 0;

        if (aiInternalState.attackCooldown <= 0) {
            inp.attack = true;
            aiInternalState.attackCooldown = Math.max(9, Math.round((p.atkCdBase || 20) * cdScale));
            aiInternalState.comboStep++;
            aiInternalState.comboTimer = 35;
        }

        if (p.type === 'FIRE') {
            if (distX < 80 && aiInternalState.specCooldown <= 0 && Math.random() < 0.38) {
                inp.down = true;
                inp.special = true;
                aiInternalState.specCooldown = 44;
            }
        } else if (p.type === 'FIRE_HALBERD') {
            if (distX >= 80 && distX <= 170 && aiInternalState.specCooldown <= 0) {
                inp.down = true;
                inp.special = true;
                aiInternalState.specCooldown = 72;
            } else if (distX < 80 && aiInternalState.specCooldown <= 0) {
                inp.special = true;
                aiInternalState.specCooldown = 48;
            }
        } else if (p.type === 'EARTH') {
            if (aiInternalState.specCooldown <= 0 && Math.random() < 0.42) {
                inp.special = true;
                aiInternalState.specCooldown = 56;
            }
            if (distX < 60 && Math.random() < (0.24 + pStyle.aerialPogo * 0.18)) {
                requestJump(14);
                inp.special = true;
            }
        } else if (p.type === 'AIR') {
            if ((globalWindMode !== "NONE" || (typeof blackDaggers !== 'undefined' && blackDaggers.length > 0) || boss.state === "CAST_VERTICAL_WIND") && aiInternalState.specCooldown <= 0) {
                inp.special = true;
                aiInternalState.specCooldown = 38;
            }
        } else if (p.type === 'WATER') {
            if (distX > 80 && aiInternalState.specCooldown <= 0) {
                inp.special = true;
                aiInternalState.specCooldown = 48;
            }
        }
    } else {
        if (distX > 90 && distX < 285 && aiInternalState.specCooldown <= 0 && !bossIsParrying) {
            let abList = p.abilities ? Object.values(p.abilities) : [];
            if (abList.includes('shuriken') || p.type === 'WATER' || p.type === 'AIR') {
                inp.special = true;
                aiInternalState.specCooldown = 52;
            }
        }
    }

    return inp;
}
window.runAiCompanion = runAiCompanion;
