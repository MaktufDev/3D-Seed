#include <stdint.h>
#include "generator.h"
#include "biomes.h"
#include "mc.h"

static Generator generator;
static int initialized = 0;

static int version_from_code(int code) {
    switch (code) {
        case 1204: return MC_1_20;
        case 1210: return MC_1_21;
        default: return MC_1_21;
    }
}

int sv_init(uint32_t seed_low, uint32_t seed_high, int version_code) {
    uint64_t seed = ((uint64_t)seed_high << 32) | (uint64_t)seed_low;
    setupGenerator(&generator, version_from_code(version_code), 0);
    applySeed(&generator, DIM_OVERWORLD, seed);
    initialized = 1;
    return 1;
}

int sv_biome_at(int x, int y, int z) {
    if (!initialized) return -1;
    return getBiomeAt(&generator, 1, x, y, z);
}
