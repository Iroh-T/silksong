// ============================================================================
// SILKSONG C++ ENGINE (WebAssembly / Emscripten)
// Co-Dev Playground for Carrots_44444 (Ярослав) & РЫБа (Тимур)
//
// Как это работает:
//   1. Пиши/дописывай любые C++ функции с меткой `extern "C" EMSCRIPTEN_KEEPALIVE`.
//   2. Запушь на GitHub -> GitHub Actions САМ соберёт `sim.wasm` + `sim.js` за ~20 сек!
//      (Или запусти `build_cpp.bat` локально, если установлен Emscripten SDK.)
//   3. Игра автоматически подхватит твой C++ через `cpp_bridge.js`!
// ============================================================================

#include <cmath>
#include <cstdint>
#include <emscripten.h>

namespace {

// --- 1. ФИЗИЧЕСКИЕ ЧАСТИЦЫ С КОЛЛИЗИЯМИ О ПЛАТФОРМЫ И ВИХРЕМ ОТ ИГРОКА ---
constexpr int MAX_PARTICLES = 1500;
constexpr int FLOATS_PER_PARTICLE = 8; // [x, y, vx, vy, life, maxLife, size, colorType]
constexpr int MAX_PLATFORMS = 512;

struct PlatformRect {
    float x, y, w, h;
};

float gParticles[MAX_PARTICLES * FLOATS_PER_PARTICLE];
int   gActiveCount = 0;

PlatformRect gPlatforms[MAX_PLATFORMS];
int          gPlatformCount = 0;

uint32_t gRngState = 0x12345678u;

inline float rand01() {
    // Fast xorshift32 PRNG
    uint32_t x = gRngState;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    gRngState = x;
    return static_cast<float>(x & 0x00FFFFFFu) / static_cast<float>(0x01000000u);
}

// Выходной буфер для ИИ-функции [vx, vy, actionCode]
float gAiOutput[4] = {0.0f, 0.0f, 0.0f, 0.0f};

} // namespace

extern "C" {

// Версия C++ движка (JS проверяет, что WASM реально загрузился)
EMSCRIPTEN_KEEPALIVE
int getEngineVersion() {
    return 100; // v1.00
}

// Сброс всех частиц (при смене комнаты / рестарте)
EMSCRIPTEN_KEEPALIVE
void clearParticles() {
    gActiveCount = 0;
}

// Передача твёрдых платформ из JS в память C++
EMSCRIPTEN_KEEPALIVE
void setPlatformCount(int count) {
    if (count < 0) count = 0;
    if (count > MAX_PLATFORMS) count = MAX_PLATFORMS;
    gPlatformCount = count;
}

EMSCRIPTEN_KEEPALIVE
void setPlatform(int index, float x, float y, float w, float h) {
    if (index < 0 || index >= MAX_PLATFORMS) return;
    gPlatforms[index] = {x, y, w, h};
}

// Спавн залпа физичных частиц:
// colorType: 0 = золотые искры, 1 = шёлковые белые/голубые, 2 = огонь/красные, 3 = лесные споры, 4 = фиолетовая пустота
EMSCRIPTEN_KEEPALIVE
void spawnBurst(float x, float y, int count, float speed, int colorType) {
    if (count <= 0) return;
    for (int i = 0; i < count; ++i) {
        if (gActiveCount >= MAX_PARTICLES) {
            // Перезаписываем случайную старую частицу, если буфер полон
            int slot = static_cast<int>(rand01() * MAX_PARTICLES);
            if (slot >= MAX_PARTICLES) slot = MAX_PARTICLES - 1;
            int base = slot * FLOATS_PER_PARTICLE;
            float angle = rand01() * 6.2831853f;
            float spd = speed * (0.35f + rand01() * 0.85f);
            gParticles[base + 0] = x + (rand01() - 0.5f) * 8.0f;
            gParticles[base + 1] = y + (rand01() - 0.5f) * 8.0f;
            gParticles[base + 2] = std::cos(angle) * spd;
            gParticles[base + 3] = std::sin(angle) * spd - speed * 0.25f;
            float maxL = 0.55f + rand01() * 0.85f;
            gParticles[base + 4] = maxL;
            gParticles[base + 5] = maxL;
            gParticles[base + 6] = 1.6f + rand01() * 2.4f;
            gParticles[base + 7] = static_cast<float>(colorType);
            continue;
        }
        int base = gActiveCount * FLOATS_PER_PARTICLE;
        float angle = rand01() * 6.2831853f;
        float spd = speed * (0.35f + rand01() * 0.85f);
        gParticles[base + 0] = x + (rand01() - 0.5f) * 8.0f;
        gParticles[base + 1] = y + (rand01() - 0.5f) * 8.0f;
        gParticles[base + 2] = std::cos(angle) * spd;
        gParticles[base + 3] = std::sin(angle) * spd - speed * 0.25f;
        float maxL = 0.55f + rand01() * 0.85f;
        gParticles[base + 4] = maxL;
        gParticles[base + 5] = maxL;
        gParticles[base + 6] = 1.6f + rand01() * 2.4f;
        gParticles[base + 7] = static_cast<float>(colorType);
        ++gActiveCount;
    }
}

// Главный шаг симуляции частиц на C++ (вызывается 60 раз в секунду)
EMSCRIPTEN_KEEPALIVE
void stepParticles(float dt, float playerX, float playerY, float playerVx, float playerVy) {
    if (dt <= 0.0f) return;
    if (dt > 0.05f) dt = 0.05f;
    const float frameScale = dt * 60.0f;

    int i = 0;
    while (i < gActiveCount) {
        int base = i * FLOATS_PER_PARTICLE;
        float life = gParticles[base + 4] - dt;
        if (life <= 0.0f) {
            // Быстрое удаление (swap-with-last) за O(1)
            --gActiveCount;
            if (i < gActiveCount) {
                int lastBase = gActiveCount * FLOATS_PER_PARTICLE;
                for (int k = 0; k < FLOATS_PER_PARTICLE; ++k) {
                    gParticles[base + k] = gParticles[lastBase + k];
                }
            }
            continue;
        }

        float x = gParticles[base + 0];
        float y = gParticles[base + 1];
        float vx = gParticles[base + 2];
        float vy = gParticles[base + 3];
        int cType = static_cast<int>(gParticles[base + 7]);

        // Гравитация зависит от типа частицы (споры и огонь легче, искры падают и отскакивают)
        float grav = (cType == 3) ? -0.02f : ((cType == 2) ? -0.05f : 0.16f);
        vy += grav * frameScale;
        vx *= (1.0f - 0.025f * frameScale);
        vy *= (1.0f - 0.015f * frameScale);

        // Реакция на ветер / рывок игрока!
        float dx = x - playerX;
        float dy = y - playerY;
        float distSq = dx * dx + dy * dy;
        if (distSq < 5600.0f && distSq > 4.0f) {
            float dist = std::sqrt(distSq);
            float influence = (1.0f - dist / 75.0f) * 0.22f * frameScale;
            vx += playerVx * influence + (dx / dist) * 0.12f * frameScale;
            vy += playerVy * influence + (dy / dist) * 0.12f * frameScale;
        }

        float nextX = x + vx * frameScale;
        float nextY = y + vy * frameScale;

        // Реальный отскок частиц от твёрдых платформ и стен!
        for (int p = 0; p < gPlatformCount; ++p) {
            const PlatformRect& r = gPlatforms[p];
            if (nextX >= r.x && nextX <= r.x + r.w && nextY >= r.y && nextY <= r.y + r.h) {
                // Определяем, с какой стороны ударились (верх/низ или бок)
                if (y <= r.y + 3.0f && vy > 0.0f) {
                    nextY = r.y - 0.5f;
                    vy = -vy * 0.48f;
                    vx *= 0.80f;
                } else if (y >= r.y + r.h - 3.0f && vy < 0.0f) {
                    nextY = r.y + r.h + 0.5f;
                    vy = -vy * 0.45f;
                } else {
                    vx = -vx * 0.55f;
                    nextX = x;
                }
                break;
            }
        }

        gParticles[base + 0] = nextX;
        gParticles[base + 1] = nextY;
        gParticles[base + 2] = vx;
        gParticles[base + 3] = vy;
        gParticles[base + 4] = life;
        ++i;
    }
}

// Указатель на массив частиц в памяти WASM (JS читает его БЕЗ копирования!)
EMSCRIPTEN_KEEPALIVE
float* getParticleBufferPtr() {
    return gParticles;
}

EMSCRIPTEN_KEEPALIVE
int getActiveParticleCount() {
    return gActiveCount;
}

// ============================================================================
// ПРИМЕР ДЛЯ ЯРОСЛАВА: ИИ-мозг врага/босса на C++
// Принимает координаты врага и игрока -> записывает в gAiOutput [vx, vy, action]
// action: 0 = патруль/подход, 1 = рывок в атаку, 2 = отскок назад
// ============================================================================
EMSCRIPTEN_KEEPALIVE
float* computeEnemyStep(float ex, float ey, float px, float py, float speed, float aggroRange) {
    float dx = px - ex;
    float dy = py - ey;
    float dist = std::sqrt(dx * dx + dy * dy);

    if (dist > aggroRange || dist < 1.0f) {
        gAiOutput[0] = 0.0f;
        gAiOutput[1] = 0.0f;
        gAiOutput[2] = 0.0f;
        return gAiOutput;
    }

    float nx = dx / dist;
    float ny = dy / dist;

    if (dist < 65.0f) {
        // Ближняя дистанция: сигнал на атаку / отскок
        gAiOutput[0] = nx * speed * 1.45f;
        gAiOutput[1] = ny * speed * 0.6f;
        gAiOutput[2] = 1.0f;
    } else {
        // Преследование с плавным выравниванием
        gAiOutput[0] = nx * speed;
        gAiOutput[1] = ny * speed * 0.85f;
        gAiOutput[2] = 0.0f;
    }
    return gAiOutput;
}

} // extern "C"
