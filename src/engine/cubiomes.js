let enginePromise;
const biomeNames = new Map([
  [0,'Ocean'],[1,'Plains'],[2,'Desert'],[3,'Windswept Hills'],[4,'Forest'],[5,'Taiga'],
  [6,'Swamp'],[7,'River'],[8,'Nether Wastes'],[9,'The End'],[10,'Frozen Ocean'],
  [11,'Frozen River'],[12,'Snowy Plains'],[13,'Mushroom Fields'],[14,'Mushroom Field Shore'],
  [15,'Beach'],[16,'Desert Hills'],[17,'Wooded Hills'],[18,'Taiga Hills'],[21,'Jungle'],
  [23,'Jungle Hills'],[24,'Sparse Jungle'],[27,'Deep Ocean'],[29,'Deep Frozen Ocean'],
  [30,'Deep Cold Ocean'],[31,'Deep Lukewarm Ocean'],[32,'Deep Warm Ocean'],[35,'Savanna'],
  [37,'Wooded Badlands'],[38,'Badlands'],[39,'Wooded Badlands Plateau'],[40,'Badlands Plateau'],
  [44,'Warm Ocean'],[45,'Lukewarm Ocean'],[46,'Cold Ocean'],[47,'Deep Lukewarm Ocean'],
  [48,'Deep Cold Ocean'],[49,'Deep Frozen Ocean'],[174,'Dripstone Caves'],[175,'Lush Caves'],
  [177,'Meadow'],[178,'Grove'],[179,'Snowy Slopes'],[180,'Jagged Peaks'],[181,'Frozen Peaks'],
  [182,'Stony Peaks'],[183,'Deep Dark'],[184,'Mangrove Swamp'],[185,'Cherry Grove'],[186,'Pale Garden']
]);

export function biomeName(id) { return biomeNames.get(id) ?? `Biome ID ${id}`; }

export async function loadCubiomes() {
  if (!enginePromise) {
    const moduleUrl = new URL(`${import.meta.env.BASE_URL}wasm/cubiomes.js`, window.location.origin).href;
    enginePromise = import(/* @vite-ignore */ moduleUrl)
      .then(async mod => {
        const factory = mod.default ?? mod;
        const wasm = await factory();
        return {
          init(seed, version) {
            const n = BigInt.asUintN(64, BigInt(seed));
            const low = Number(n & 0xffffffffn);
            const high = Number((n >> 32n) & 0xffffffffn);
            const code = version.startsWith('1.20') ? 1204 : 1210;
            return wasm._sv_init(low, high, code) === 1;
          },
          biomeAt(x,y,z) { return wasm._sv_biome_at(x,y,z); }
        };
      });
  }
  return enginePromise;
}
