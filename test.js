// node test.js
const make = require("./per-item-shipping.js");
let ok = 0, bad = 0;
const is = (name, pass) => { pass ? ok++ : (bad++, console.log("FAILED", name)); };
const priceFor = (r, w) => r.rows.find((x) => w >= x.min - 1e-9 && w <= x.max + 1e-9)?.price;

const mats = make({ weight: 5, first: 40, items: 4 });
is("prices go up by 40", mats.rows.map((r) => r.price).join() === "40,80,120,160");
is("starts at 0", mats.rows[0].min === 0);
is("first item 12, each extra 5", make({ weight: 1, first: 12, extra: 5, items: 3 }).rows.map((r) => r.price).join() === "12,17,22");
is("free shipping is allowed", make({ weight: 1, first: 0, items: 2 }).rows[1].price === 0);
is("stops when packaging makes quantities overlap", make({ weight: 1, packaging: 0.5, first: 5, items: 5 }).complete === false);
for (const wrong of [{ weight: 0, first: 1 }, { weight: 1, first: -1 }, { weight: 1, first: 1, items: 1.5 }, { weight: 1, first: 1, unit: "st" }, { weight: NaN, first: 1 }, { weight: 1 }]) {
  let threw = false; try { make(wrong); } catch { threw = true; }
  is("refuses " + JSON.stringify(wrong), threw);
}
// every quantity must find its own price, whichever way the packaging is counted
let carts = 0;
for (const [unit, weights, packs] of [["kg", [0.05, 0.33, 1, 2.27, 5, 18.4], [0, 0.01, 0.1, 0.45, 2]], ["lb", [0.2, 1.1, 11.02], [0, 0.05, 0.5]], ["oz", [3, 7.5, 40], [0, 0.3, 2]], ["g", [40, 333, 1200], [0, 5, 90]]])
  for (const weight of weights) for (const packaging of packs) {
    const r = make({ weight, packaging, first: 9.95, extra: 4.5, items: 12, unit });
    r.rows.forEach((row, i) => {
      if (i) is("no gap or overlap", Math.abs(row.min - r.rows[i - 1].max - { kg: 0.01, lb: 0.01, oz: 0.1, g: 1 }[unit]) < 1e-6);
      const n = row.items;
      for (const w of [n * weight, n * weight + packaging, n * (weight + packaging)]) { carts++; is(`${n} x ${weight} + ${packaging} ${unit}`, priceFor(r, w) === row.price); }
    });
  }
console.log(`${ok} passed, ${bad} failed (${carts} carts)`);
process.exitCode = bad ? 1 : 0;
