// Laytime motoru: yayımlanmış, cevabı belli örneklere karşı test.
// Çalıştır: node --test
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Motoru index.html içinden çıkar (tek dosya kalsın diye kopyalamıyoruz).
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('var Laytime = (() => {');
const endMark = 'return __toCommonJS(laytime_engine_exports);\n})();';
const b = html.indexOf(endMark, a);
assert.ok(a >= 0 && b > a, 'Laytime motoru index.html içinde bulunamadı');
const L = vm.runInNewContext(html.slice(a, b + endMark.length) + '\nLaytime;', {});

const add = (iso, h) => new Date(new Date(iso + 'Z').getTime() + h * 3600e3).toISOString().slice(0, 16);
const near = (got, want, msg) => assert.ok(Math.abs(got - want) <= 0.02, `${msg}: beklenen ${want}, motor ${got}`);
const run = (ports, contract) => L.calculateLaytime(ports, contract);

// Kaynak: https://www.handybulk.com/laytime-calculation-examples-demurrage-despatch-nor-and-charter-party-time-counting/
// [yükleme izin, kullanılan, boşaltma izin, kullanılan (saat), demuraj USD/gün, net armatöre]
const HANDYBULK = [
  [48, 50, 72, 52, 10000, -3333.34],
  [36, 50, 60, 54, 12000, 5500],
  [24, 20, 48, 45, 8000, -1166.67],
  [30, 31, 50, 47, 9000, -187.5],
  [42, 38, 54, 58, 11000, 916.66],
  [60, 52, 72, 61, 10000, -3958.34],
];
HANDYBULK.forEach(([la, lu, da, du, dem, net], i) => {
  test(`HandyBulk örnek ${i + 1}: net ${net} USD`, () => {
    const s = '2026-03-02T08:00';
    const port = (name, role, allowedHours, used) => ({
      name, role, allowedHours, terms: 'RUNNING', norTenderedAt: s, norCondition: 'ATDN',
      completedAt: add(s, used), holidayCalendar: 'NONE',
    });
    const r = run([port('Yükleme', 'load', la, lu), port('Boşaltma', 'discharge', da, du)],
      { demurrageRatePerDay: dem, dispatch: 'HALF_DEM', laytimeMode: 'SEPARATE' });
    near(r.netToOwners, net, 'net');
  });
});

// Kaynak: https://globallawexperts.com/how-to-calculate-laytime-and-demurrage/
// 5 gün SHINC (weather working days değil), NOR 08:00 + 6 saat, perşembe yağmuru saati durdurmaz.
const gle = (completedAt, holiday) => ({
  name: 'Singapur', role: 'discharge', allowedHours: 120, terms: 'SHINC', weatherWorkingDays: false,
  norTenderedAt: '2026-05-05T08:00', norCondition: 'PLUS_6H', completedAt, holidayCalendar: 'NONE',
  events: [
    { type: 'rain', from: '2026-05-08T10:00', to: '2026-05-08T14:00' },
    ...(holiday ? [{ type: 'extra_holiday', from: '2026-05-12T00:00', to: '2026-05-12T08:00' }] : []),
  ],
});
const GLE_CP = { demurrageRatePerDay: 15000, dispatch: 'HALF_DEM', laytimeMode: 'SEPARATE' };

test('GlobalLawExperts örnek 1: tam vaktinde biter, demuraj/despatch yok', () => {
  const r = run([gle('2026-05-10T14:00', false)], GLE_CP);
  assert.strictEqual(r.ports[0].laytimeStartsAt.slice(0, 16), '2026-05-05T14:00');
  near(r.demurrageAmount, 0, 'demuraj');
  near(r.dispatchAmount, 0, 'despatch');
});

test('GlobalLawExperts örnek 2: demurajda tatil saati durdurmaz, 42 saat = 26.250 USD', () => {
  const r = run([gle('2026-05-12T08:00', true)], GLE_CP);
  near(r.demurrageHours, 42, 'demuraj saati');
  near(r.demurrageAmount, 26250, 'demuraj');
});

// Kaynak: https://www.shipfinex.com/post/laytime-calculation-explained-examples-pitfalls
const MON = '2026-05-04T08:00'; // pazartesi
const SF_CP = { demurrageRatePerDay: 8000, dispatch: 'HALF_DEM', laytimeMode: 'SEPARATE' };
const running = (hours) => ({
  name: 'Liman', role: 'load', allowedHours: 240, terms: 'RUNNING', norTenderedAt: MON,
  norCondition: 'ATDN', completedAt: add(MON, hours), holidayCalendar: 'NONE',
});

test('ShipFinex örnek 1: 10 running days, 252 saat, 12 saat demuraj = 4.000 USD', () => {
  const r = run([running(252)], SF_CP);
  near(r.totalUsedHours, 240, 'kullanılan');
  near(r.demurrageHours, 12, 'demuraj saati');
  near(r.demurrageAmount, 4000, 'demuraj');
});

test('ShipFinex örnek 1 varyant: 9 günde biter, despatch 4.000 USD', () => {
  near(run([running(216)], SF_CP).dispatchAmount, 4000, 'despatch');
});

// Kaynak 190 saat diyor ama "iki pazar" düşüyor; pzt 08:00 → sonraki perş 16:00 arasında
// tek pazar (10 Mayıs) var. Doğrusu: 248 − 24 − 4 − 6 = 214 saat, 288 − 214 = 74 saat kalır.
test('ShipFinex örnek 2: 12 WWD, pazar EIU, vinç 4s, yağmur 6s → 214 saat (kaynaktaki hata düzeltildi)', () => {
  const r = run([{
    name: 'Liman', role: 'load', allowedHours: 288, terms: 'SHEX_EIU', weatherWorkingDays: true,
    norTenderedAt: MON, norCondition: 'ATDN', completedAt: add(MON, 248), holidayCalendar: 'NONE',
    weeklyRestDay: 0,
    events: [
      { type: 'breakdown', from: '2026-05-06T10:00', to: '2026-05-06T14:00' },
      { type: 'rain', from: '2026-05-09T10:00', to: '2026-05-09T16:00' },
      { type: 'worked', from: '2026-05-10T00:00', to: '2026-05-11T00:00' },
    ],
  }], SF_CP);
  near(r.totalUsedHours, 214, 'kullanılan');
  near(r.dispatchHours, 74, 'kalan saat');
  near(r.demurrageAmount, 0, 'demuraj');
});
